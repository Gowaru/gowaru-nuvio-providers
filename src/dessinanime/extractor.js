/**
 * Extractor DessinAnime (dessinanime.cc) — Next.js App Router + Cloudflare.
 *
 * Chaîne de résolution :
 *  1. `tmdbId` → fiche du site
 *       a. `/sitemap.xml` : index exact `{movie|tv}/{tmdbId}-{slug}` (3 300
 *          fiches, aucune recherche floue → plus de « mauvais épisode ») ;
 *       b. `/api/search?q=` en secours (fiche récente absente du sitemap).
 *  2. Page RSC de la fiche (`/movie/{slug}` ou `/tv/{slug}`) :
 *       - `seasons`  → vérifie que la saison demandée existe VRAIMENT
 *         (sinon abandon propre : plus d'épisode d'une autre saison) ;
 *       - `players`  → liste des lecteurs {id, name, url, direct, language}.
 *  3. Page d'épisode `/tv/{slug}/{saison}/{épisode}` → `players`.
 *  4. Chaîne par lecteur :
 *       `/api/stream?playerId={id}` (relay mp4/HLS + sous-titres) →
 *       URL déjà directe (relay/mp4/m3u8) → résolveur d'embed (dernier recours).
 *
 * Toutes les pages `/movie/*` et `/tv/*` sont derrière un challenge Turnstile :
 * sans cookie `cf_clearance` (réglages du provider) le site renvoie 403 et le
 * provider renvoie 0 flux avec un message explicite dans les logs.
 */

import {
  fetchJson, fetchText, fetchPage, setCurrentSignal, isChallengeError, hasCookie, getUserAgent, resetCfState,
} from './http.js';
import { resolveHostPlayer, hostKind } from './hosts.js';
import {
  SITE, API, TIMEOUTS, LIMITS, DIRECT_HOST_PATTERNS, PLAYER_PRIORITY,
} from './config.js';
import { getTmdbTitles } from '../utils/metadata.js';
import {
  resolveStream, isAborted, isBudgetExhausted, getScraperSettings,
} from '../utils/resolvers.js';
import {
  toStream, normalize, stripSeasonSuffix, countExtraWords, resolveTargetEpisodes,
} from '../utils/dle-extractor.js';
import { createCache } from '../utils/cache.js';

const withCache = createCache('dna', 'DessinAnime', {
  successTtl: 10 * 60_000,
  failureTtl: 60_000,
  maxSize: LIMITS.MAX_PAGE_CACHE,
});

const PROVIDER = 'DessinAnime';
const SITEMAP_TTL = 60 * 60_000; // 1 h : le catalogue bouge lentement

// ─────────────────────────── Payload RSC Next.js ────────────────────────────

/**
 * Concatène les chunks `self.__next_f.push([1,"…"])` d'une page App Router.
 * Réplique duparseur éprouvé de mugiwarastream (échappements JSON inclus).
 */
function extractPushContent(html) {
  const chunks = [];
  let pos = 0;
  const OPEN = 'self.__next_f.push([1,"';
  while (true) {
    const start = html.indexOf(OPEN, pos);
    if (start === -1) break;
    let i = start + OPEN.length;
    let chunk = '';
    let escaped = false;
    while (i < html.length) {
      const ch = html[i];
      if (escaped) {
        if (ch === 'n') chunk += '\n';
        else if (ch === 't') chunk += '\t';
        else if (ch === 'r') chunk += '\r';
        else if (ch === '\\') chunk += '\\';
        else if (ch === '"') chunk += '"';
        else if (ch === '/') chunk += '/';
        else if (ch === 'u') {
          const hex = html.substring(i + 1, i + 5);
          chunk += String.fromCharCode(parseInt(hex, 16));
          i += 4;
        } else chunk += ch;
        escaped = false;
        i++;
        continue;
      }
      if (ch === '\\') { escaped = true; i++; continue; }
      if (ch === '"' && html.substring(i + 1, i + 3) === '])') break;
      chunk += ch;
      i++;
    }
    if (chunk) chunks.push(chunk);
    pos = i + 1;
  }
  return chunks.join('');
}

/** Dés-échappe une portion de flight (JSON sérialisé en chaîne). */
function deescape(text) {
  return text
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
    .replace(/\\\//g, '/')
    .replace(/\\u002F/gi, '/')
    .replace(/\\u003C/gi, '<')
    .replace(/\\u003E/gi, '>');
}

/**
 * Récupère tous les objets JSON d'un payload qui contiennent `marker`
 * (ex. `"players"`). Scan à accolades équilibrées, conscient des chaînes ;
 * les positions du marqueur sont pré-calculées pour rester linéaire.
 *
 * @param {string} text
 * @param {string} marker - fragment JSON recherché (`"players"`)
 * @param {number} [maxLen=400000] - évite de parser un objet géant
 * @returns {Array<object>}
 */
function collectObjects(text, marker, maxLen = 400000) {
  const out = [];
  if (!text || text.indexOf(marker) === -1) return out;

  const marks = [];
  let scan = 0;
  while (true) {
    const p = text.indexOf(marker, scan);
    if (p === -1) break;
    marks.push(p);
    scan = p + marker.length;
  }

  // Recherche binaire : le marqueur doit tomber DANS l'objet [start, end].
  // (Un pointeur monotone échouerait : le marqueur du parent précède les
  // objets imbriqués qui se ferment avant lui.)
  const hasMarkerBetween = (start, end) => {
    let lo = 0;
    let hi = marks.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (marks[mid] >= start) { found = mid; hi = mid - 1; } else { lo = mid + 1; }
    }
    return found !== -1 && marks[found] <= end;
  };

  const stack = [];
  let inStr = false;
  let esc = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '{') { stack.push(i); continue; }
    if (ch !== '}') continue;

    const start = stack.length ? stack.pop() : undefined;
    if (start === undefined) continue;
    if (i - start > maxLen) continue;
    if (!hasMarkerBetween(start, i)) continue;
    try {
      out.push(JSON.parse(text.substring(start, i + 1)));
    } catch (e) { /* fragment non JSON : ignoré */ }
  }
  return out;
}

// ─────────────────────────── Normalisation des données ──────────────────────

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function toNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

/** Réponse du site → liste de lecteurs normalisés, dédupliqués. */
function normalizePlayers(rawPlayers) {
  const order = [];
  const byKey = new Map();
  // Les URL du payload sont échappées (`https:\/\/…`) : on retire les
  // barres obliques inverses pour retrouver une URL exploitable.
  const readUrl = (raw) => (typeof raw.url === 'string' ? raw.url.replace(/\\/g, '').trim() : '');

  for (const raw of asArray(rawPlayers)) {
    if (!raw || typeof raw !== 'object') continue;
    const url = readUrl(raw);
    const id = raw.id != null ? String(raw.id) : '';
    if (!url && !id) continue;

    const key = id ? 'id:' + id : 'url:' + url;
    const entry = byKey.get(key);
    if (!entry) {
      const created = {
        id,
        name: String(raw.name || raw.host || 'SERVEUR').trim(),
        host: String(raw.host || '').trim(),
        url,
        direct: raw.direct === true || raw.direct === 'true',
        language: String(raw.language || '').trim() || 'VF',
        embedId: raw.embedId ? String(raw.embedId) : '',
      };
      byKey.set(key, created);
      order.push(created);
      continue;
    }

    // Le payload expose souvent le même lecteur en plusieurs formes : un
    // résumé (id, host, langue) et la forme complète (url, embedId).
    // On complète l'entrée existante au lieu d'en perdre l'URL.
    if (!entry.url && url) entry.url = url;
    if (!entry.host && raw.host) entry.host = String(raw.host).trim();
    if (!entry.embedId && raw.embedId) entry.embedId = String(raw.embedId);
    if (entry.language === 'VF' && raw.language) {
      const language = String(raw.language).trim();
      if (language) entry.language = language;
    }
    if (entry.name === 'SERVEUR' && (raw.name || raw.host)) {
      entry.name = String(raw.name || raw.host).trim();
    }
    if (raw.direct === true || raw.direct === 'true') entry.direct = true;
  }

  return order.sort((a, b) => playerRank(a) - playerRank(b));
}

function playerRank(player) {
  const label = (player.name + ' ' + player.host).toLowerCase();
  for (let i = 0; i < PLAYER_PRIORITY.length; i++) {
    if (label.indexOf(PLAYER_PRIORITY[i]) !== -1) return i;
  }
  return player.direct ? 0 : PLAYER_PRIORITY.length + 2;
}

/** Saisons du payload → [{seasonNumber, episodes:[{episodeNumber,title}]}] */
function normalizeSeasons(rawSeasons) {
  const seasons = [];
  for (const raw of asArray(rawSeasons)) {
    if (!raw || typeof raw !== 'object') continue;
    const seasonNumber = toNumber(raw.seasonNumber != null ? raw.seasonNumber : raw.number);
    if (seasonNumber <= 0) continue;
    const episodes = [];
    for (const ep of asArray(raw.episodes)) {
      const episodeNumber = toNumber(ep && (ep.episodeNumber != null ? ep.episodeNumber : ep.number));
      if (episodeNumber <= 0) continue;
      episodes.push({ episodeNumber, title: String((ep && ep.title) || '').trim() });
    }
    seasons.push({ seasonNumber, episodes });
  }
  return seasons.sort((a, b) => a.seasonNumber - b.seasonNumber);
}

/**
 * Identité d'une page d'épisode, lue dans son JSON-LD `TVEpisode`.
 * Sert à refuser un épisode qui ne correspond pas à la demande (le hub peut
 * lister des saisons/episodes avec une autre numérotation).
 * @returns {{seasonNumber: number, episodeNumber: number, title: string}|null}
 */
function parseEpisodeMeta(html) {
  const text = String(html || '');
  const blocks = text.match(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || [];
  for (const block of blocks) {
    const json = block.replace(/^[^>]*>/, '').replace(/<\/script>$/i, '').trim();
    let data = null;
    try {
      data = JSON.parse(json);
    } catch (e) {
      continue;
    }
    for (const item of asArray(data)) {
      if (!item || item['@type'] !== 'TVEpisode') continue;
      const season = toNumber(item.partOfSeason && item.partOfSeason.seasonNumber);
      const episode = toNumber(item.episodeNumber);
      if (season > 0 && episode > 0) {
        return { seasonNumber: season, episodeNumber: episode, title: String(item.name || '').trim() };
      }
    }
  }
  return null;
}

/**
 * Analyse une page de fiche / d'épisode : lecteurs, saisons, media.
 * @param {string} html
 * @returns {{players: Array, seasons: Array, media: object|null}}
 */
function parsePage(html) {
  if (!html || html.length < 200) return { players: [], seasons: [], media: null };
  const flight = extractPushContent(html) || html;

  let players = [];
  let seasons = [];
  let media = null;

  const variants = flight.indexOf('\\"') !== -1 ? [flight, deescape(flight)] : [flight];
  for (const text of variants) {
    if (players.length === 0) {
      for (const obj of collectObjects(text, '"players"')) {
        if (Array.isArray(obj.players) && obj.players.length) {
          players = players.concat(obj.players);
        }
      }
    }
    if (seasons.length === 0) {
      for (const obj of collectObjects(text, '"seasons"')) {
        if (Array.isArray(obj.seasons) && obj.seasons.length) {
          seasons = obj.seasons;
          break;
        }
      }
    }
    if (!media) {
      for (const obj of collectObjects(text, '"tmdbId"')) {
        if (obj && obj.tmdbId != null && obj.slug) { media = obj; break; }
      }
    }
    if (players.length && seasons.length && media) break;
  }

  return {
    players: normalizePlayers(players),
    seasons: normalizeSeasons(seasons),
    media,
  };
}

/**
 * Repli HTML : lecteurs « legacy » du template
 *   {"type":"…","sources":[{"label":"VF","source":"https://…"}],"host":"…","iframe_url":"…"}
 * et balise `<video class="art-video" src="…">` (flux direct du relay).
 */
function parseHtmlPlayers(html) {
  const players = [];

  const video = html.match(/<video[^>]*class="[^"]*art-video[^"]*"[^>]*src="([^"]+)"/i) ||
    html.match(/<video[^>]*src="([^"]+)"[^>]*class="[^"]*art-video/i);
  if (video && video[1]) {
    players.push({ id: '', name: 'Direct', host: 'Direct', url: decodeHtmlAttr(video[1]), direct: true, language: 'VF' });
  }

  const blockRe = /"type":"([^"]+)","sources":\[(.*?)\],"host":"([^"]+)"/g;
  let m;
  while ((m = blockRe.exec(html))) {
    const host = m[3];
    const srcRe = /"label":"([^"]+)","source":"([^"]+)"/g;
    let s;
    while ((s = srcRe.exec(m[2]))) {
      const label = s[1];
      const rawUrl = s[2];
      if (!/^https?:\/\//.test(rawUrl)) continue;
      const language = /^\d{3,4}p$/.test(label) ? 'VF' : label;
      players.push({
        id: '',
        name: host,
        host,
        url: rawUrl.replace(/\\\//g, '/'),
        direct: false,
        language,
      });
    }
  }

  const iframeRe = /"iframe_url":"(https:\/\/[^"\\]+)"/g;
  while ((m = iframeRe.exec(html))) {
    const url = m[1].replace(/\\\//g, '/');
    if (players.some((p) => p.url === url)) continue;
    players.push({ id: '', name: hostName(url), host: hostName(url), url, direct: false, language: 'VF' });
  }

  return players;
}

function decodeHtmlAttr(value) {
  return String(value)
    .replace(/&amp;/g, '&')
    .replace(/&#x2F;/g, '/')
    .replace(/\\u002F/gi, '/');
}

function hostName(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'SERVEUR'; }
}

/** Numéros de saisons / épisodes présents dans les liens de la page. */
function scanLinkNumbers(html, basePath) {
  const seasons = new Set();
  const episodes = new Map();
  if (!html || !basePath) return { seasons, episodes };

  const esc = basePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(esc + '/(\\d+)(?:/(\\d+))?', 'g');
  let m;
  while ((m = re.exec(html))) {
    const season = parseInt(m[1], 10);
    if (!season) continue;
    seasons.add(season);
    if (m[2]) {
      const ep = parseInt(m[2], 10);
      if (!ep) continue;
      if (!episodes.has(season)) episodes.set(season, new Set());
      episodes.get(season).add(ep);
    }
  }
  return { seasons, episodes };
}

// ─────────────────────────── Recherche de la fiche ──────────────────────────

function buildQueries(titles) {
  const queries = [];
  const push = (value) => {
    const v = String(value || '').trim();
    if (v.length < 2) return;
    if (queries.some((q) => q.toLowerCase() === v.toLowerCase())) return;
    queries.push(v);
  };
  for (const title of asArray(titles).slice(0, 3)) {
    const cleaned = stripSeasonSuffix(String(title));
    push(cleaned);
    const beforeColon = cleaned.split(':')[0];
    if (beforeColon && beforeColon.length >= 3) push(beforeColon);
  }
  return queries.slice(0, LIMITS.MAX_QUERIES);
}

/**
 * Index exact `tmdbId → chemin` depuis le sitemap du site.
 * Aucune API de recherche n'est nécessaire : le slug contient le TMDB id.
 */
async function getSitemapIndex() {
  return withCache('sitemap', async () => {
    const xml = await fetchText(API.SITEMAP, { timeout: TIMEOUTS.SITEMAP });
    const map = {};
    if (!xml) return map;
    const re = /<loc>https:\/\/dessinanime\.cc\/(movie|tv)\/(\d+)-([^<]+)<\/loc>/g;
    let m;
    while ((m = re.exec(xml))) {
      map[m[1] + ':' + m[2]] = '/' + m[1] + '/' + m[2] + '-' + m[3];
    }
    console.log('[DessinAnime] sitemap: ' + Object.keys(map).length + ' fiches indexées');
    return map;
  }, { successTtl: SITEMAP_TTL, failureTtl: 120_000 });
}

function tmdbFromSlug(slug) {
  const m = String(slug || '').match(/^(\d+)-/);
  return m ? m[1] : '';
}

/** Sélectionne la bonne réponse de /api/search (TMDB id prioritaire). */
function pickSearchResult(results, tmdbId, wantKind, titles) {
  if (!Array.isArray(results) || results.length === 0) return null;
  const wanted = String(tmdbId || '');
  const kind = wantKind === 'movie' ? 'MOVIE' : 'TV';

  // 1. Match exact sur l'id TMDB porté par le slug : zéro ambiguïté.
  for (const item of results) {
    if (!item || !item.slug) continue;
    if (tmdbFromSlug(item.slug) === wanted) return item;
  }

  // 2. Repli titre strict (fiche ancienne sans id TMDB dans le slug).
  let best = null;
  let bestScore = 0;
  for (const item of results) {
    if (!item || !item.slug) continue;
    if (item.mediaType && String(item.mediaType).toUpperCase() !== kind) continue;
    const candidate = normalize(item.title);
    if (!candidate) continue;
    for (const title of asArray(titles)) {
      const q = normalize(stripSeasonSuffix(String(title)));
      if (!q) continue;
      let score = 0;
      if (candidate === q) score = 100;
      else if (candidate.length >= 5 && (candidate.indexOf(q) !== -1 || q.indexOf(candidate) !== -1)) score = 55;
      if (score === 0) continue;
      const extra = countExtraWords(item.title, title);
      score -= Math.min(extra * 20, 40);
      if (score > bestScore) { bestScore = score; best = item; }
    }
  }
  return bestScore >= 55 ? best : null;
}

/**
 * `tmdbId` → chemin de la fiche (`/movie/…` ou `/tv/…`).
 * @returns {Promise<string|null>}
 */
async function resolveMediaPath(tmdbId, kind, titles) {
  const index = await getSitemapIndex();
  const direct = index[kind + ':' + String(tmdbId)];
  if (direct) return direct;

  for (const query of buildQueries(titles)) {
    const results = await fetchJson(API.SEARCH(query), { timeout: TIMEOUTS.SEARCH });
    const hit = pickSearchResult(results, tmdbId, kind, titles);
    if (hit) {
      const mediaType = String(hit.mediaType || kind).toLowerCase();
      const path = '/' + (mediaType === 'movie' ? 'movie' : 'tv') + '/' + hit.slug;
      console.log('[DessinAnime] fiche via /api/search "' + query + '": ' + path);
      return path;
    }
  }
  return null;
}

// ─────────────────────────── Résolution des lecteurs ────────────────────────

function isDirectUrl(url) {
  const u = String(url || '').toLowerCase();
  if (!/^https?:\/\//.test(u)) return false;
  return DIRECT_HOST_PATTERNS.some((p) => u.indexOf(p) !== -1);
}

function qualityFromLabel(label) {
  const m = String(label || '').match(/(\d{3,4})\s*p/i);
  if (!m) return null;
  const height = parseInt(m[1], 10);
  if (height >= 2160) return '4K';
  if (height >= 1080) return '1080p';
  if (height >= 720) return '720p';
  if (height >= 480) return '480p';
  return '360p';
}

/** Meilleure qualité d'une réponse /api/stream. */
function pickQuality(qualities, fallbackUrl) {
  let best = { url: fallbackUrl || '', label: null, height: 0 };
  for (const q of asArray(qualities)) {
    if (!q || !q.url) continue;
    const label = qualityFromLabel(q.label || q.quality || q.url);
    const height = parseInt(String((q.label || '')).replace(/[^\d]/g, ''), 10) || 0;
    if (!label) continue;
    if (height > best.height) best = { url: q.url, label, height };
  }
  return best;
}

/** Sous-titre de /api/stream → {url, language, name} (NuvioMobile). */
function normalizeSubtitle(subtitle) {
  if (!subtitle) return null;
  if (typeof subtitle === 'string') {
    if (!/^https?:\/\//.test(subtitle)) return null;
    return { url: subtitle, language: 'fra', name: 'Français' };
  }
  if (typeof subtitle === 'object') {
    const url = subtitle.url || subtitle.src || subtitle.file || '';
    if (!/^https?:\/\//.test(url)) return null;
    const lang = String(subtitle.language || subtitle.lang || 'fre').toLowerCase();
    return {
      url,
      language: lang.startsWith('fr') ? 'fra' : lang,
      name: subtitle.label || subtitle.name || 'Sous-titres',
    };
  }
  return null;
}

/**
 * Un lecteur → {url, quality, subtitle, type} ou null.
 * Ordre : API relay (le site résout lui-même les hôtes) → URL directe →
 * résolveur d'embed du repo (dernier recours, on ne garde que du jouable).
 */
async function resolvePlayer(player, signal, state) {
  // 1. Le site sert ses propres flux via /api/stream (mp4/HLS + sous-titres).
  if (player.id) {
    const data = await fetchJson(API.STREAM(player.id), { timeout: TIMEOUTS.STREAM, signal });
    if (data && data.url) {
      const best = pickQuality(data.qualities, data.url);
      return {
        url: best.url || data.url,
        quality: best.label || qualityFromLabel(player.name) || 'HD',
        subtitle: normalizeSubtitle(data.subtitle),
        type: data.type || '',
      };
    }
  }

  // 2. URL déjà jouable (relay interne, .mp4/.m3u8).
  if (isDirectUrl(player.url)) {
    return {
      url: player.url,
      quality: qualityFromLabel(player.name) || qualityFromLabel(player.url) || 'HD',
      subtitle: null,
      type: '',
    };
  }

  // 3. Hôtes dédiés (vidzy, vidhide/morencius) : extracteur local rapide,
  //    sans passer par le résolveur partagé (qui échoue sur ces deux-là).
  if (hostKind(player)) {
    try {
      const resolved = await resolveHostPlayer(player, { signal });
      if (resolved && resolved.url) return resolved;
    } catch (e) { /* ignore : hôte muet */ }
    // Ces hôtes ne sont jamais résolus par le résolveur partagé : y aller
    // quand même coûterait ~15 s de timeout par lecteur expiré.
    return null;
  }

  // 4. Embed classique → résolveur partagé, uniquement si le flux devient direct.
  //    Ces résolveurs peuvent prendre ~15 s chacun : on en limite le nombre
  //    pour ne pas épuiser le budget du plugin sur des hôtes muets.
  if (player.url && /^https?:\/\//.test(player.url)) {
    if (state && state.embeds >= LIMITS.MAX_EMBEDS) return null;
    if (state) state.embeds++;
    try {
      const resolved = await resolveStream({
        url: player.url,
        title: '[' + player.language + '] ' + player.name,
        name: PROVIDER + ' ' + player.name,
        language: player.language,
      });
      if (resolved && resolved.isDirect && resolved.url) {
        return {
          url: resolved.url,
          quality: qualityFromLabel(player.name) || resolved.quality || 'HD',
          subtitle: null,
          type: '',
        };
      }
    } catch (e) { /* ignore : embed non résolu */ }
  }

  return null;
}

// ─────────────────────────── Orchestration ──────────────────────────────────

function getPrefs() {
  const s = getScraperSettings() || {};
  const language = s.language === 'vf' || s.language === 'vostfr' ? s.language : 'all';
  return { language };
}

function applyLanguagePref(players, pref) {
  if (pref === 'all') return players;
  const keep = players.filter((p) => {
    const label = (p.language || '').toUpperCase();
    if (pref === 'vostfr') return label.indexOf('VOST') !== -1 || label.indexOf('SUB') !== -1;
    return label.indexOf('VOST') === -1 && (label.indexOf('VF') !== -1 || label === '' || label === 'MULTI');
  });
  return keep.length ? keep : players;
}

function languageRank(language) {
  const l = String(language || '').toUpperCase();
  if (l.indexOf('VOST') !== -1) return 2;
  if (l.indexOf('VF') !== -1) return 0;
  return 1;
}

function buildStream(player, resolved, subType) {
  const quality = resolved.quality && resolved.quality !== 'HD' ? resolved.quality : 'HD';
  const stream = toStream(resolved.url, player.language, PROVIDER, SITE.BASE_URL, {
    quality,
    subType,
    title: '[' + player.language + '] ' + player.name + (quality !== 'HD' ? ' [' + quality + ']' : ''),
  });
  // Le flux est servi par relay.dessinanime.cc : le Referer/Origin doit rester
  // celui du site (le relay vérifie l'origine côté app, pas côté navigateur).
  // Les hôtes dédiés (vidzy, vidhide) imposent leurs propres en-têtes — et
  // surtout PAS l'`Origin` du site, qu'un CDN tiers peut rejeter : leurs
  // en-têtes remplacent alors entièrement ceux du site.
  stream.headers = resolved && resolved.headers
    ? Object.assign({ 'User-Agent': getUserAgent() }, resolved.headers)
    : {
      Referer: SITE.BASE_URL + '/',
      Origin: SITE.BASE_URL,
      'User-Agent': getUserAgent(),
    };
  if (resolved.subtitle) stream.subtitles = [resolved.subtitle];
  return stream;
}

/**
 * Résout une liste de lecteurs en streams jouables, dans la limite du budget.
 */
async function resolvePlayers(players, startTime, budgetMs, signal, subType) {
  const prefs = getPrefs();
  const list = applyLanguagePref(players, prefs.language).slice(0, LIMITS.MAX_PLAYERS);
  const streams = [];
  const seen = new Set();
  const state = { embeds: 0 };

  for (const player of list) {
    if (isAborted(signal)) break;
    if (isBudgetExhausted(startTime, budgetMs - 4000)) {
      console.log('[DessinAnime] budget atteint, arrêt de la résolution');
      break;
    }
    // Vidhide (morencius) répond en ~20 s de TTFB et ses fichiers sont
    // éphémères : on ne le tente que s'il peut apporter LA première source
    // et si le budget le permet encore.
    if (hostKind(player) === 'vidhide' && (streams.length > 0 || isBudgetExhausted(startTime, budgetMs - 25000))) {
      console.log('[DessinAnime] vidhide ignoré (source déjà trouvée ou budget court)');
      continue;
    }
    let resolved = null;
    try {
      resolved = await resolvePlayer(player, signal, state);
    } catch (e) {
      if (isChallengeError(e)) throw e;
      console.log('[DessinAnime] lecteur ' + player.name + ' en échec: ' + (e && e.message));
    }
    if (!resolved || !resolved.url) continue;
    const key = resolved.url;
    if (seen.has(key)) continue;
    seen.add(key);
    streams.push(buildStream(player, resolved, subType));
    if (streams.length >= LIMITS.MAX_STREAMS) break;
  }

  return streams.sort((a, b) => languageRank(a.language) - languageRank(b.language));
}

/**
 * Saison/épisodes à tenter sur le site, en refusant les faux matches.
 *
 * Les listes d'épisodes du hub sont parfois partielles (pagination) : les
 * candidats ne sont jamais filtrés sur ces listes, sinon des épisodes réels
 * sont perdus (ex. Tintin S1E1 absent du payload). C'est la page d'épisode
 * qui garantit la correspondance, via son JSON-LD (parseEpisodeMeta).
 * @returns {{seasonNumber:number, episodes:number[]}|null}
 */
function planEpisodeTargets(siteSeasons, linkNumbers, requestedSeason, targetEpisodes) {
  const usable = siteSeasons.filter((s) => s.episodes.length > 0 || linkNumbers.seasons.has(s.seasonNumber));
  const hasSeason = (n) => usable.some((s) => s.seasonNumber === n) || linkNumbers.seasons.has(n);
  const candidates = Array.from(new Set(targetEpisodes));

  if (hasSeason(requestedSeason)) {
    return { seasonNumber: requestedSeason, episodes: candidates };
  }

  // Numérotation absolue : le site n'expose qu'une seule saison, et TMDB
  // découpe la série en plusieurs saisons (One Piece…). La saison demandée
  // est alors POSTÉRIEURE à la seule saison du site ; on tente avec le
  // numéro ABSOLU (targetEpisodes contient local + absolu). Une saison
  // demandée antérieure à celle du site signifierait au contraire que cette
  // saison manque sur le site : on refuse (sinon mauvais épisode, ex.
  // Hit-Monkey S1E1 servi par la saison 2).
  if (usable.length === 1 && requestedSeason > usable[0].seasonNumber) {
    // L'absolu est toujours supérieur au numéro local : on le tente d'abord,
    // le numéro local n'étant qu'un repli si l'absolu n'existe pas.
    const ordered = candidates.slice().sort((a, b) => b - a);
    return { seasonNumber: usable[0].seasonNumber, episodes: ordered };
  }

  if (usable.length === 0 && !linkNumbers.seasons.size) {
    // Aucune métadonnée exploitable : on tente la saison demandée telle quelle.
    return { seasonNumber: requestedSeason, episodes: candidates };
  }

  console.warn(
    '[DessinAnime] saison ' + requestedSeason + ' absente (site: ' +
    Array.from(new Set(usable.map((s) => s.seasonNumber).concat(Array.from(linkNumbers.seasons)))).join(', ') +
    ') — aucun faux match, abandon propre'
  );
  return null;
}

/**
 * Crochet de test (non utilisé par l'app) : permet de vérifier le parsing du
 * payload RSC, le planning saison/épisode et la construction de streams sans
 * dépendre d'un accès navigateur aux pages protégées.
 */
export const __test = {
  extractPushContent,
  collectObjects,
  parsePage,
  parseEpisodeMeta,
  hostKind,
  resolveHostPlayer,
  parseHtmlPlayers,
  planEpisodeTargets,
  normalizePlayers,
  normalizeSeasons,
  resolveMediaPath,
  resolvePlayer,
  buildStream,
  pickQuality,
  normalizeSubtitle,
};

/**
 * @param {string|number} tmdbId
 * @param {string} mediaType - 'movie' | 'tv' | 'series'
 * @param {number|string} season
 * @param {number|string} episode
 * @param {{signal?: any}} [options]
 * @returns {Promise<Array>} streams
 */
export async function extractStreams(tmdbId, mediaType, season, episode, options = {}) {
  const signal = (options && options.signal) || null;
  if (isAborted(signal)) return [];
  setCurrentSignal(signal);
  // Le runtime peut réutiliser le module entre deux requêtes : un challenge
  // constaté sur l'appel précédent ne doit pas condamner celui-ci.
  resetCfState();

  const startTime = Date.now();
  const budgetMs = TIMEOUTS.PROVIDER;
  const isMovie = mediaType === 'movie';
  const kind = isMovie ? 'movie' : 'tv';

  const titles = await getTmdbTitles(tmdbId, mediaType, { season });
  if (!titles || titles.length === 0) {
    console.warn('[DessinAnime] aucun titre TMDB pour ' + tmdbId);
    return [];
  }

  const path = await resolveMediaPath(tmdbId, kind, titles);
  if (!path) {
    console.warn('[DessinAnime] "' + (titles[0] || '') + '" absent du catalogue');
    return [];
  }
  console.log('[DessinAnime] fiche ' + path);

  try {
    // ─── Film : la page porte directement les lecteurs ─────────────────────
    if (isMovie) {
      const html = await fetchPage(path, { timeout: TIMEOUTS.PAGE, signal });
      const page = parsePage(html || '');
      let players = page.players;
      if (players.length === 0) players = parseHtmlPlayers(html || '');
      if (players.length === 0) {
        console.warn('[DessinAnime] aucun lecteur sur la fiche');
        return [];
      }
      return await resolvePlayers(players, startTime, budgetMs, signal, 'movie');
    }

    // ─── Série : vérifier la saison avant de viser une page d'épisode ──────
    const hubHtml = await fetchPage(path, { timeout: TIMEOUTS.PAGE, signal });
    const hub = parsePage(hubHtml || '');
    const linkNumbers = scanLinkNumbers(hubHtml || '', path);

    const effectiveSeason = Number(titles.effectiveSeason != null ? titles.effectiveSeason : season) || 1;
    const targetEpisodes = await resolveTargetEpisodes(tmdbId, 'tv', effectiveSeason, episode, {
      startTime,
      budgetMs,
    });

    const plan = planEpisodeTargets(hub.seasons, linkNumbers, effectiveSeason, targetEpisodes);
    if (!plan) return [];

    // Le hub porte parfois déjà les lecteurs (fiches mono-saison).
    const tryHubPlayers = async () => {
      if (hub.players.length) return hub.players;
      return parseHtmlPlayers(hubHtml || '');
    };

    for (const ep of plan.episodes) {
      if (isAborted(signal)) return [];
      if (isBudgetExhausted(startTime, budgetMs - 12000)) break;

      const episodePath = path + '/' + plan.seasonNumber + '/' + ep;
      const html = await fetchPage(episodePath, { timeout: TIMEOUTS.PAGE, signal });
      const page = parsePage(html || '');

      // Le JSON-LD de la page dit quel épisode elle sert vraiment : si la
      // numérotation du hub diffère (saison spéciale, absolue…), on refuse
      // plutôt que de renvoyer les flux d'un autre épisode.
      const meta = parseEpisodeMeta(html || '');
      if (meta && (meta.seasonNumber !== plan.seasonNumber || plan.episodes.indexOf(meta.episodeNumber) === -1)) {
        console.log(
          '[DessinAnime] ' + episodePath + ' sert S' + meta.seasonNumber + 'E' + meta.episodeNumber +
          ' ≠ S' + plan.seasonNumber + 'E' + ep + ' — page ignorée'
        );
        continue;
      }

      let players = page.players;
      if (players.length === 0) players = parseHtmlPlayers(html || '');
      if (players.length === 0) players = await tryHubPlayers();
      if (players.length === 0) continue;

      console.log('[DessinAnime] ' + episodePath + ': ' + players.length + ' lecteur(s)');
      const streams = await resolvePlayers(players, startTime, budgetMs, signal, 'tv');
      if (streams.length) return streams;
    }

    // Dernier recours : les lecteurs du hub (certaines fiches y stockent tout).
    const hubPlayers = await tryHubPlayers();
    if (hubPlayers.length) {
      const streams = await resolvePlayers(hubPlayers, startTime, budgetMs, signal, 'tv');
      if (streams.length) return streams;
    }

    console.warn('[DessinAnime] aucun flux jouable pour ' + path + ' S' + plan.seasonNumber + 'E' + plan.episodes[0]);
    return [];
  } catch (e) {
    if (isChallengeError(e)) {
      console.warn(
        '[DessinAnime] pages bloquées par Cloudflare' +
        (hasCookie() ? ' (cookie refusé)' : ' — ajoutez le cookie cf_clearance dans les réglages')
      );
      return [];
    }
    if (isAborted(signal)) return [];
    console.warn('[DessinAnime] erreur: ' + (e && e.message));
    return [];
  }
}
