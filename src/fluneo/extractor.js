/**
 * Extractor Fluneo (myfluneo.eu)
 *
 * Source de vérité = payload RSC Next.js présent dans chaque page rendue
 * (`self.__next_f.push([1,"…"])`). On y lit les enregistrements d'épisode :
 *   { season_number, episode_number, url, embeds_json }
 * `embeds_json` peut être null/absent : `url` porte alors le lecteur (cas de
 * Jujutsu Kaisen, etc.). On fusionne les deux.
 *
 * Corrections de fond (diagnostic 2026-12) :
 *  1. Accès : tout le site est derrière Cloudflare → voir http.js (lecteur web).
 *  2. Champs lecteurs : l'ancien code ne lisait QUE `embeds_json` → 0 flux
 *     dès que le site met le lecteur dans `url`.
 *  3. Saisons : `season_number` de la base est propre à la fiche (toujours 1
 *     sur le slug `-2`) → il ne faut PAS le comparer à la saison TMDB. On
 *     apparie par numéro d'épisode sur le slug de la bonne saison.
 *  4. Page à lire : la page ÉPISODE rend l'épisode demandé en tête du payload
 *     (les longues séries dépassent 1 MiB : seule cette page reste lisible).
 *  5. VF : la page VF a un slug distinct (`-vf`) et un lien de langue sur la
 *     page VOSTFR. On lit les deux langues et on fusionne.
 *  6. Titre : on vérifie le titre/les titres alternatifs de la fiche contre
 *     les titres TMDB pour ne pas servir un autre animé (mauvais slug).
 */

import { fetchHtml, isCfBlocked } from './http.js';
import { SITE, TIMEOUTS, LIMITS, PLAYER_ORDER } from './config.js';
import {
  resolveStream,
  withTimeout,
  isAborted,
  getScraperSettings,
  HAS_NATIVE_TIMERS,
} from '../utils/resolvers.js';
import { resolveSeasonEpisodeInputs, resolveTargetEpisodes, stripSeasonSuffix } from '../utils/dle-extractor.js';

const MAX_ATTEMPTS = LIMITS.MAX_SLUG_ATTEMPTS;

/* ─────────────────────────── Helpers texte ─────────────────────────── */

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function slugify(s) {
  return norm(s)
    .replace(/['’`]/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function compact(s) {
  return norm(s).replace(/[^a-z0-9]/g, '');
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

/* ─────────────────────── Décodage du payload RSC ─────────────────────── */

/**
 * Extrait et décode les chaînes `self.__next_f.push([1,"…"])`.
 * Le JSON.parse du littéral retire l'échappement JS : on obtient le payload
 * RSC où les clés sont `"season_number":1,"episode_number":1,…`.
 */
export function extractFlight(html) {
  const s = String(html || '');
  const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.){1,2000000}")\]/g;
  let m;
  const parts = [];
  let total = 0;
  while ((m = re.exec(s)) !== null) {
    try {
      const str = JSON.parse(m[1]);
      if (typeof str === 'string') { parts.push(str); total += str.length; }
    } catch (e) { /* chunk illisible */ }
    if (total > 1600000) break;
  }
  return parts.join('');
}

/** Lit une chaîne JSON entre guillemets à partir de l'index `start` (quote). */
function readQuoted(s, start) {
  let i = start + 1;
  let out = '';
  while (i < s.length) {
    const c = s[i];
    if (c === '\\') { out += c + (s[i + 1] || ''); i += 2; continue; }
    if (c === '"') return out;
    out += c;
    i++;
  }
  return null;
}

/** Déballe une chaîne JSON échappée (1 à 4 couches). */
export function unwrapJsonString(raw) {
  let cur = String(raw || '');
  for (let i = 0; i < 4; i++) {
    try {
      const parsed = JSON.parse('"' + cur + '"');
      if (typeof parsed !== 'string') return null;
      if (parsed === cur) break;
      cur = parsed;
    } catch (e) { break; }
  }
  return cur;
}

/** Parse une valeur embeds_json → [{ label, url }]. */
export function parseEmbedsJson(raw) {
  if (!raw || raw === 'null') return [];
  let obj = null;
  let cur = String(raw);
  for (let i = 0; i < 4; i++) {
    try { obj = JSON.parse(cur); break; } catch (e) { /* couche suivante */ }
    const un = unwrapJsonString(cur);
    if (un === null || un === cur) break;
    cur = un;
  }
  if (!obj || typeof obj !== 'object') return [];
  return Object.keys(obj)
    .map((label) => ({ label, url: String(obj[label] || '').trim() }))
    .filter((e) => /^https?:\/\//i.test(e.url));
}

function isIgnoredPlayerUrl(url) {
  // Fichiers stockés sur le domaine, derrière le même challenge Cloudflare :
  // le lecteur de l'app ne peut pas les ouvrir (403).
  return /^https?:\/\/(?:[a-z0-9-]+\.)?myfluneo\.eu\/storage\//i.test(url);
}

/**
 * Tous les enregistrements d'épisode du payload (avec ou sans lecteurs).
 * @returns {Array<{season:number|null, episode:number|null, players:Array<{label:string,url:string}>}>}
 */
export function collectEpisodeRecords(html) {
  const flight = extractFlight(html);
  if (!flight) return [];
  const out = [];
  const re = /"season_number":([\d.]+),"episode_number":([\d.]+)/g;
  let m;
  while ((m = re.exec(flight)) !== null) {
    const start = m.index + m[0].length;
    let tail = flight.slice(start, Math.min(flight.length, start + 1500));
    const cut = tail.search(/"season_number":[\d.]+,"episode_number":/);
    if (cut !== -1) tail = tail.slice(0, cut);

    const players = [];
    const ei = tail.indexOf('"embeds_json":"');
    if (ei !== -1) {
      const raw = readQuoted(tail, ei + '"embeds_json":'.length);
      if (raw !== null) {
        const un = unwrapJsonString(raw);
        if (un !== null) {
          for (const p of parseEmbedsJson(un)) {
            if (!isIgnoredPlayerUrl(p.url)) players.push(p);
          }
        }
      }
    }
    const ui = tail.indexOf('"url":"');
    if (ui !== -1) {
      const u = readQuoted(tail, ui + '"url":'.length);
      if (u && /^https?:\/\//i.test(u) && !isIgnoredPlayerUrl(u)) {
        players.push({ label: 'source', url: u });
      }
    }
    const seen = new Set();
    const uniq = players.filter((p) => (seen.has(p.url) ? false : (seen.add(p.url), true)));
    out.push({ season: parseFloat(m[1]), episode: parseFloat(m[2]), players: uniq });
  }
  return out;
}

/** Ancien nom conservé : renvoie les enregistrements qui ont des lecteurs. */
export function collectEpisodeEmbeds(html) {
  return collectEpisodeRecords(html).filter((r) => r.players.length);
}

/* ─────────────────────────── Métadonnées page ─────────────────────────── */

/** Titre/slug/titres alternatifs de la fiche (payload RSC). */
function parseAnimeMeta(flight, slugHint) {
  const meta = { title: '', slug: '', altTitles: [] };
  if (!flight) return meta;
  const re = /"title":"((?:[^"\\]|\\.){1,200})","slug":"([a-z0-9-]+)"/g;
  let m;
  let first = null;
  while ((m = re.exec(flight)) !== null) {
    const cand = { title: unwrapJsonString(m[1]) || m[1], slug: m[2] };
    if (!first) first = cand;
    if (slugHint && (cand.slug === slugHint || slugHint.indexOf(cand.slug) === 0 || cand.slug.indexOf(slugHint) === 0)) {
      meta.title = cand.title;
      meta.slug = cand.slug;
      break;
    }
  }
  if (!meta.title && first) { meta.title = first.title; meta.slug = first.slug; }
  const altRe = /"alternative_titles":"((?:[^"\\]|\\.)*)"/g;
  let a;
  while ((a = altRe.exec(flight)) !== null) {
    const val = unwrapJsonString(a[1]) || a[1];
    for (const t of String(val).split(',')) {
      const tt = t.trim();
      if (tt && meta.altTitles.indexOf(tt) === -1) meta.altTitles.push(tt);
    }
    break;
  }
  return meta;
}

/** Liens internes /anime/... (HTML rendu, quotes éventuellement échappées). */
function parseAnchors(html) {
  const out = [];
  const re = /<a\b[^>]*?href=\\?"\/anime\/([a-z0-9-]+)(?:\/saison-([\d.]+)\/episode-([\d.]+))?\\?"[^>]*>([\s\S]{0,120}?)<\/a>/g;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const text = m[4]
      .replace(/<!--[^>]*?-->/g, ' ')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (!text || text.length > 12) continue;
    out.push({
      slug: m[1],
      season: m[2] ? parseFloat(m[2]) : null,
      episode: m[3] ? parseFloat(m[3]) : null,
      text,
    });
  }
  return out;
}

/** Liens du sélecteur de langue : { vostfr: { slug, season, episode }, vf: {...} }. */
export function parseLanguageSlugs(html) {
  const res = { vostfr: null, vf: null };
  for (const a of parseAnchors(html)) {
    const text = a.text.toUpperCase();
    if (text !== 'VF' && text !== 'VOSTFR') continue;
    const lang = text === 'VF' ? 'vf' : 'vostfr';
    if (res[lang]) continue;
    res[lang] = { slug: a.slug, season: a.season, episode: a.episode };
  }
  return res;
}

/** Liens de saisons : { 2: 'dandadan-2', ... }. */
export function parseSeasonSlugs(html) {
  const res = {};
  for (const a of parseAnchors(html)) {
    const m = a.text.match(/^S\s*(\d+)$/i);
    if (!m) continue;
    const n = parseInt(m[1], 10);
    if (n > 0 && !res[n]) res[n] = a.slug;
  }
  return res;
}

/** Repli : iframe `/embed-player?v=<base64>` → URL de l'hébergeur. */
export function collectIframeEmbeds(html) {
  const out = [];
  const re = /\/embed-player\?v=([A-Za-z0-9+/=%_-]+)/g;
  let m;
  while ((m = re.exec(String(html || ''))) !== null) {
    const raw = m[1].replace(/&amp;/g, '');
    let url = '';
    try { url = atob(decodeURIComponent(raw)); } catch (e) { continue; }
    if (!/^https?:\/\//i.test(url)) continue;
    if (out.some((e) => e.url === url)) continue;
    out.push({ label: 'embed-player', url });
  }
  return out;
}

/** Titre de série depuis <title> : "Dandadan (VF) Streaming…". */
export function parseSeriesTitle(html) {
  const m = String(html || '').match(/<title>([^<]{2,200})<\/title>/i);
  if (!m) return '';
  let t = decodeEntities(m[1])
    .replace(/\s+(?:en\s+)?Streaming\b[\s\S]*$/i, '')
    .replace(/\s+VF\/VOSTFR\b[\s\S]*$/i, '')
    .replace(/\s*\|\s*Fluneo\s*$/i, '')
    .replace(/\s*\((?:VF|VOSTFR)\)\s*$/i, '');
  return t.trim();
}

function parsePage(html, slugHint) {
  const flight = extractFlight(html);
  const records = collectEpisodeRecords(html);
  const meta = parseAnimeMeta(flight, slugHint);
  const pageTitle = parseSeriesTitle(html);
  if (!meta.title && pageTitle) meta.title = pageTitle;
  return {
    records,
    meta,
    pageTitle,
    langs: parseLanguageSlugs(html),
    seasons: parseSeasonSlugs(html),
    iframes: collectIframeEmbeds(html),
  };
}

/** Score de correspondance fiche ↔ titres TMDB (0 = aucun rapport). */
export function titleMatchScore(meta, titles) {
  if (!meta || (!meta.title && (!meta.altTitles || !meta.altTitles.length))) return 0.5; // inconnu → toléré
  const names = [meta.title].concat(meta.altTitles || []).map(compact).filter((n) => n.length >= 2);
  if (!names.length) return 0.5;
  let best = 0;
  for (const raw of (Array.isArray(titles) ? titles : [])) {
    const c = compact(stripSeasonSuffix(raw));
    if (!c || c.length < 2) continue;
    for (const n of names) {
      if (n === c) return 2;
      if (n.indexOf(c) === 0 || c.indexOf(n) === 0) best = Math.max(best, 1.5);
      else if (c.length >= 4 && n.indexOf(c) !== -1) best = Math.max(best, 1.2);
      else if (n.length >= 4 && c.indexOf(n) !== -1) best = Math.max(best, 1.2);
    }
  }
  return best;
}

/* ─────────────────────────── Slugs candidats ─────────────────────────── */

/**
 * Slugs à tester, par langue. `seasonPath` est la saison affichée dans l'URL
 * (`/saison-{seasonPath}/episode-{E}`), pas le `season_number` de la base.
 */
export function buildSlugCandidates(titles, season, isTv) {
  const list = [];
  const seenSlug = new Set();
  const push = (slug, seasonPath, langHint) => {
    if (!slug || slug.length < 2 || seenSlug.has(slug)) return;
    seenSlug.add(slug);
    list.push({ slug, seasonPath, langHint });
  };

  const bases = [];
  const seenBase = new Set();
  const addBase = (b) => {
    if (b && b.length > 1 && !seenBase.has(b)) { seenBase.add(b); bases.push(b); }
  };
  // Ordre = pertinence TMDB : chaque titre donne son slug puis sa variante
  // collée (« Dan Da Dan » → dan-da-dan puis dandadan).
  // Toutes les variantes TMDB (titre localisé, original, alias) : le site
  // utilise souvent le titre romaji/original plutôt que le titre français.
  for (const title of (Array.isArray(titles) ? titles : [])) {
    if (bases.length >= 12) break;
    const base = slugify(stripSeasonSuffix(title));
    addBase(base);
    if (base.indexOf('-') !== -1) addBase(base.replace(/-/g, ''));
  }

  for (const base of bases) {
    if (isTv && season > 1) {
      push(base + '-' + season, season, 'vostfr');
      push(base + '-' + season + '-vf', season, 'vf');
      push(base, season, 'vostfr');
      push(base + '-vf', season, 'vf');
    }
    push(base, isTv && season > 1 ? season : 1, 'vostfr');
    push(base + '-vf', isTv && season > 1 ? season : 1, 'vf');
  }
  return list;
}

function episodeUrl(slug, seasonPath, episodeNum) {
  return SITE.BASE_URL + '/anime/' + slug + '/saison-' + seasonPath + '/episode-' + episodeNum;
}

function animeUrl(slug) {
  return SITE.BASE_URL + '/anime/' + slug;
}

/* ─────────────────────────── Sélection épisode ─────────────────────────── */

function pickEpisode(records, S, E, seasonAuthoritative, isTv) {
  const withPlayers = records.filter((r) => r.players && r.players.length);
  if (!withPlayers.length) return null;
  if (!isTv) {
    const byNum = withPlayers.filter((r) => r.episode === E);
    const exact = byNum.filter((r) => r.season === S);
    return exact[0] || byNum[0] || withPlayers[0];
  }
  const byNum = withPlayers.filter((r) => r.episode === E);
  if (!byNum.length) return null;
  const exact = byNum.filter((r) => r.season === S);
  if (exact.length) return exact[0];
  // `season_number` de la base ≠ saison de l'URL : on accepte si le slug est
  // celui de la saison demandée (ex. jujutsu-kaisen-2 → saison_number 1).
  if (seasonAuthoritative) return byNum[0];
  return byNum[0];
}

/* ─────────────────────────── Joueurs ─────────────────────────── */

/** Étiquette lisible d'un lecteur depuis son URL. */
export function playerLabel(url) {
  const u = String(url || '').toLowerCase();
  if (u.indexOf('vidmoly') !== -1) return 'VidMoly';
  if (u.indexOf('voe') !== -1) return 'VOE';
  if (u.indexOf('streamtape') !== -1 || u.indexOf('stape') !== -1) return 'Streamtape';
  if (u.indexOf('sibnet') !== -1) return 'Sibnet';
  if (u.indexOf('sendvid') !== -1) return 'SendVid';
  if (u.indexOf('filemoon') !== -1 || u.indexOf('moonplayer') !== -1) return 'FileMoon';
  if (u.indexOf('uqload') !== -1) return 'Uqload';
  if (u.indexOf('dood') !== -1) return 'Dood';
  if (u.indexOf('mp4upload') !== -1) return 'MP4Upload';
  if (u.indexOf('oneupload') !== -1) return 'OneUpload';
  if (u.indexOf('ansembed') !== -1) return 'Ansembed';
  if (u.indexOf('mail.ru') !== -1) return 'Mail.ru';
  if (u.indexOf('voembed') !== -1) return 'VoeEmbed';
  const m = u.match(/^https?:\/\/([^/]+)/);
  return m ? m[1].replace(/^www\./, '') : 'Lecteur';
}

function playerRank(entry) {
  const hay = ((entry.label || '') + ' ' + entry.url).toLowerCase();
  for (let i = 0; i < PLAYER_ORDER.length; i++) {
    if (hay.indexOf(PLAYER_ORDER[i]) !== -1) return i;
  }
  return 99;
}

/* ─────────────────────────── Point d'entrée ─────────────────────────── */

function settingsLanguage() {
  const s = getScraperSettings() || {};
  const v = String(s.language || 'all').toLowerCase();
  return (v === 'vf' || v === 'vostfr') ? v : 'all';
}

export async function extractStreams(tmdbId, mediaType, season, episode, { signal } = {}) {
  const start = Date.now();
  const isTv = mediaType === 'tv' || mediaType === 'series';
  const deadline = start + TIMEOUTS.BUDGET;
  const budgetLeft = () => Date.now() < deadline;

  const inputs = await resolveSeasonEpisodeInputs(season, episode, tmdbId, {
    mediaType: isTv ? 'tv' : 'movie',
    startTime: start,
    budgetMs: TIMEOUTS.BUDGET,
  });
  const S = isTv ? inputs.season : 1;
  const E = inputs.episode || 1;

  console.log('[Fluneo] Extraction ' + mediaType + ' ' + tmdbId + (isTv ? ' S' + S + 'E' + E : ''));

  // Titres TMDB (variantes saison incluses)
  let titles = [];
  try {
    const mod = await import('../utils/metadata.js');
    titles = await mod.getTmdbTitles(tmdbId, mediaType, { season: S });
  } catch (e) {
    if (isAborted(signal)) return [];
    console.warn('[Fluneo] Titres TMDB indisponibles: ' + (e && e.message));
  }
  if (!titles || !titles.length) {
    console.warn('[Fluneo] Aucun titre TMDB pour ' + tmdbId);
    return [];
  }

  // Numéros d'épisode à tenter : local puis absolu (longues séries).
  const epNumbers = [E];
  try {
    const targets = await resolveTargetEpisodes(tmdbId, mediaType, isTv ? S : null, E, {
      startTime: start,
      budgetMs: TIMEOUTS.BUDGET,
    });
    for (const n of targets) if (n && epNumbers.indexOf(n) === -1) epNumbers.push(n);
  } catch (e) { /* optionnel */ }

  const wantLang = settingsLanguage();
  const desiredLangs = (!isTv || wantLang === 'all') ? ['vostfr', 'vf'] : [wantLang];
  const candidates = buildSlugCandidates(titles, S, isTv).slice(0, MAX_ATTEMPTS);
  console.log('[Fluneo] Slugs candidats: ' + candidates.map((c) => c.slug).join(', '));

  const tried = new Set();
  const fallbackByLang = new Map(); // page au titre douteux, utilisée en dernier recours

  async function fetchPageInfo(url) {
    try {
      const html = await fetchHtml(url, { signal });
      return parsePage(html, url);
    } catch (e) {
      if (!isAborted(signal)) {
        console.warn('[Fluneo] ' + url.replace(SITE.BASE_URL, '') + ': ' + (e && e.message));
      }
      return null;
    }
  }

  /**
   * Teste un slug : page épisode (épisode en tête du payload) puis, si
   * besoin, page fiche (autres saisons / numérotation absolue).
   */
  async function resolveCandidate(cand, lang) {
    const check = (info) => {
      const score = titleMatchScore(info.meta, titles);
      return score >= 1.2;
    };

    // 1. Page épisode : c'est elle qui rend l'épisode demandé en tête.
    for (const n of epNumbers.slice(0, 3)) {
      if (!budgetLeft() || isAborted(signal)) return null;
      const url = episodeUrl(cand.slug, cand.seasonPath, n);
      const info = await fetchPageInfo(url);
      if (!info) { if (isCfBlocked()) return null; continue; }
      if (!info.records.length && !info.iframes.length) continue; // « Épisode non trouvé »
      if (!check(info)) {
        if (!fallbackByLang.has(lang)) fallbackByLang.set(lang, { cand, info, episode: n });
        console.log('[Fluneo] Titre douteux pour ' + cand.slug + ': "' + (info.meta.title || info.pageTitle || '?') + '"');
        continue;
      }
      const hit = pickEpisode(info.records, S, n, cand.seasonPath === S, isTv);
      if (hit) return { cand, info, episode: n, hit };
      if (info.iframes.length && (!isTv || n === E)) {
        return { cand, info, episode: n, hit: { season: null, episode: n, players: info.iframes } };
      }
    }

    // 2. Page fiche (payload des autres saisons / liste complète).
    if (!budgetLeft() || isAborted(signal)) return null;
    const info = await fetchPageInfo(animeUrl(cand.slug));
    if (!info || (!info.records.length && !info.iframes.length)) return null;
    if (!check(info)) {
      if (!fallbackByLang.has(lang)) fallbackByLang.set(lang, { cand, info, episode: E });
      return null;
    }
    for (const n of epNumbers) {
      const hit = pickEpisode(info.records, S, n, cand.seasonPath === S, isTv);
      if (hit) return { cand, info, episode: n, hit };
    }
    if (info.iframes.length) {
      return { cand, info, episode: E, hit: { season: null, episode: E, players: info.iframes } };
    }
    // Autre saison : ses ancres donnent le slug exact de la saison demandée.
    const altSlug = info.seasons && info.seasons[S];
    if (altSlug && !tried.has(altSlug) && budgetLeft()) {
      tried.add(altSlug);
      const alt = await resolveCandidate({ slug: altSlug, seasonPath: S, langHint: lang }, lang);
      if (alt) return alt;
    }
    return null;
  }

  async function resolveLanguage(lang, hints) {
    const list = [];
    for (const h of (hints || [])) if (h && h.slug) list.push(h);
    for (const c of candidates) if (c.langHint === lang) list.push(c);
    if (!list.length) for (const c of candidates) list.push(c);
    for (const cand of list) {
      if (!budgetLeft() || isAborted(signal)) break;
      if (tried.has(cand.slug)) continue;
      tried.add(cand.slug);
      let res = null;
      try {
        res = await resolveCandidate(cand, lang);
      } catch (e) {
        if (e && e.isChallenge) {
          console.warn('[Fluneo] ' + (e.message || 'Cloudflare'));
          break;
        }
      }
      if (res) return res;
      if (isCfBlocked()) break;
    }
    return null;
  }

  const resolvedByLang = new Map();

  // Première langue (VOSTFR par défaut).
  const firstLang = desiredLangs[0];
  const first = await resolveLanguage(firstLang, []);
  if (first) resolvedByLang.set(firstLang, first);

  // Langue suivante : on utilise les liens de langue / saison de la page lue.
  for (const lang of desiredLangs.slice(1)) {
    const hints = [];
    for (const res of resolvedByLang.values()) {
      const info = res.info;
      const l = info.langs && info.langs[lang];
      if (l && l.slug) hints.push({ slug: l.slug, seasonPath: res.cand.seasonPath, langHint: lang });
      const s = info.seasons && info.seasons[S];
      if (s) hints.push({ slug: s, seasonPath: S, langHint: lang });
    }
    // Même slug avec l'autre langue : le suffixe `-vf` est la convention du site.
    for (const res of resolvedByLang.values()) {
      const slug = res.cand.slug;
      if (slug.slice(-3) !== '-vf') hints.push({ slug: slug + '-vf', seasonPath: res.cand.seasonPath, langHint: lang });
    }
    if (!budgetLeft() || isAborted(signal)) break;
    const r = await resolveLanguage(lang, hints);
    if (r) resolvedByLang.set(lang, r);
  }

  // Dernier recours : page au titre douteux si aucune page fiable.
  for (const lang of desiredLangs) {
    if (resolvedByLang.has(lang)) continue;
    const fb = fallbackByLang.get(lang);
    if (!fb) continue;
    const hit = pickEpisode(fb.info.records, S, fb.episode, true, isTv) ||
      (fb.info.iframes.length ? { season: null, episode: fb.episode, players: fb.info.iframes } : null);
    if (hit) resolvedByLang.set(lang, { cand: fb.cand, info: fb.info, episode: fb.episode, hit });
  }

  if (!resolvedByLang.size) {
    console.warn('[Fluneo] Aucune page exploitable (' +
      (isCfBlocked() ? 'accès bloqué' : 'slugs/épisodes non trouvés') + ')');
    return [];
  }

  const resolvedPages = [];
  for (const [lang, res] of resolvedByLang) {
    resolvedPages.push({
      lang,
      page: res.info,
      embeds: res.hit.players,
      episode: res.episode != null ? res.episode : E,
    });
  }

  const firstPage = resolvedPages[0].page;
  const seriesTitle = (firstPage.meta && firstPage.meta.title) || firstPage.pageTitle || '';

  const jobs = [];
  const seenPlayers = new Set();
  for (const rp of resolvedPages) {
    const sorted = rp.embeds.slice().sort((a, b) => playerRank(a) - playerRank(b));
    for (const emb of sorted) {
      const label = playerLabel(emb.url);
      const key = rp.lang + '|' + emb.url;
      if (seenPlayers.has(key)) continue;
      seenPlayers.add(key);
      jobs.push({ lang: rp.lang, page: rp.page, episode: rp.episode, emb, label });
    }
  }
  console.log('[Fluneo] ' + jobs.length + ' lecteur(s) à résoudre (' +
    Array.from(resolvedByLang.keys()).join('+') + ', ' + tried.size + ' slug(s))');

  const langLabel = (lang) => (lang === 'vf' ? 'VF' : 'VOSTFR');

  // 2 lecteurs par langue au plus (Mobile), 1 sur TV (fetch bloquant).
  const byLangJobs = new Map();
  for (const job of jobs) {
    const arr = byLangJobs.get(job.lang) || [];
    arr.push(job);
    byLangJobs.set(job.lang, arr);
  }
  const perLang = HAS_NATIVE_TIMERS ? 2 : 1;
  const maxResolve = HAS_NATIVE_TIMERS ? LIMITS.MAX_RESOLVE : LIMITS.MAX_RESOLVE_TV;
  const batch = [];
  const spare = [];
  for (const arr of byLangJobs.values()) {
    batch.push(...arr.slice(0, perLang));
    spare.push(...arr.slice(perLang));
  }
  const pending = batch.slice(0, maxResolve);

  const seenStreamUrl = new Set();
  const streams = [];

  const runJob = async (job) => {
    if (signal && isAborted(signal)) return null;
    const resolved = await withTimeout(
      resolveStream({ url: job.emb.url, provider: 'fluneo', headers: { Referer: SITE.BASE_URL + '/' } }),
      TIMEOUTS.STREAM
    );
    if (!resolved || !resolved.url || resolved.isDirect === false) {
      console.log('[Fluneo] Non direct: ' + job.label + ' (' + job.emb.url.slice(0, 70) + ')');
      return null;
    }
    const tag = langLabel(job.lang);
    const ep = job.episode || E;
    const seLabel = isTv ? ' S' + S + 'E' + ep : ' Film';
    return {
      lang: job.lang,
      url: resolved.url,
      headers: resolved.headers || { Referer: SITE.BASE_URL + '/' },
      provider: 'fluneo',
      name: 'Fluneo ' + job.label + ' (' + tag + ')',
      title: '[' + tag + '] ' + job.label + seLabel +
        (seriesTitle ? ' · ' + seriesTitle : ''),
      language: tag,
      type: resolved.type,
      quality: resolved.quality || 'HD',
    };
  };

  const have = new Set();
  const expectedLangs = Array.from(new Set(pending.map((job) => job.lang)));
  const allLangsServed = () => expectedLangs.length > 0 &&
    expectedLangs.every((lang) => have.has(lang));
  let releaseEarly;
  const earlyExit = new Promise((resolve) => { releaseEarly = resolve; });
  let finished = false;
  let cutShort = false;

  const pushStream = (stream) => {
    if (!stream || finished) return;
    const key = stream.lang + '|' + stream.url;
    if (seenStreamUrl.has(key)) return;
    seenStreamUrl.add(key);
    streams.push(stream);
    have.add(stream.lang);
    if (allLangsServed()) releaseEarly();
  };

  const resolveStart = Date.now();
  const runSequential = async (list) => {
    for (const job of list) {
      if (allLangsServed()) { cutShort = true; return; }
      if (Date.now() - resolveStart > TIMEOUTS.RESOLVE_BUDGET) {
        console.log('[Fluneo] Budget résolution épuisé, sortie avec le partiel');
        return;
      }
      pushStream(await runJob(job));
    }
  };

  if (HAS_NATIVE_TIMERS) {
    const settled = Promise.allSettled(
      pending.map((job) => runJob(job).then(pushStream, () => null))
    );
    const winner = await Promise.race([
      settled.then(() => 'settled'),
      earlyExit.then(() => 'early'),
    ]);
    if (winner === 'early') {
      finished = true;
      cutShort = true;
    }
  } else {
    await runSequential(pending);
  }

  if (cutShort) {
    console.log('[Fluneo] Sortie anticipée (1 flux/langue) en ' + (Date.now() - resolveStart) + 'ms');
  }

  // Langues bredouilles : lecteurs de secours.
  const retry = spare.filter((job) => !have.has(job.lang));
  if (retry.length && Date.now() < deadline) {
    console.log('[Fluneo] Repli lecteurs: ' + retry.map((j) => j.label).join(', '));
    if (HAS_NATIVE_TIMERS) {
      await Promise.allSettled(retry.map((job) => runJob(job).then(pushStream)));
    } else {
      await runSequential(retry);
    }
  }

  console.log('[Fluneo] ' + streams.length + ' flux résolus en ' + (Date.now() - start) + 'ms');
  return streams;
}
