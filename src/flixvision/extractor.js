/**
 * Extracteur FlixVision (flixvision.xyz) → API vidy.st.
 *
 * Le site FlixVision ne sert que des embeds : sa page de lecture contient
 * `https://www.vidy.st/{movie|tv}/{tmdbId}[/{saison}/{episode}]`, lui-même
 * alimenté par `api.wecollege.net`. On attaque donc l'API directement :
 *
 *   1. `/seed?mediaId={tmdbId}`        → graine signée (30 s, usage unique)
 *   2. `/{serveur}/sources?…&seed=…`   → sources chiffrées (base64url)
 *   3. `decryptPayload()`               → { sources:[{quality,url}], subtitles }
 *
 * Avantages mesurés en live :
 *  - numérotation TMDB → l'épisode demandé est exactement celui renvoyé
 *    (le slug du site, lui, peut dériver) ;
 *  - aucune page à parser, aucun Turnstile, aucune IP à convaincre ;
 *  - le serveur `paris` fournit une piste audio FRANÇAISE (VF) en plus de
 *    l'anglaise, ce que la fiche du site n'expose pas toujours.
 */

import { sleep, normalizeLanguageCode, getScraperSettings } from '../utils/resolvers.js';
import { decryptPayload } from './crypto.js';
import { API_BASE, request } from './http.js';
import { BUDGET_MS, PROVIDER_GAP_MS, SEED_TTL_MS, SOURCES, STREAM_HEADERS, TIMEOUTS } from './config.js';

/** Graines en cache (30 s côté serveur, 25 s côté client). */
const seedCache = new Map();

/** Cooldown après un 429 « rate_limited » (quota de /seed par IP). */
const rateLimitedUntil = new Map();

function isNumericId(id) {
  return /^\d+$/.test(String(id == null ? '' : id).trim());
}

/**
 * Graine signée pour un mediaId. Le 429 est mémorisé : inutile de re-marteler.
 * @returns {Promise<string|null>}
 */
export async function getSeed(tmdbId, ctx = {}) {
  const key = String(tmdbId);
  const now = Date.now();
  const cached = seedCache.get(key);
  if (cached && cached.expiresAt > now) return cached.seed;
  if (rateLimitedUntil.get(key) > now) return null;

  const res = await request(`${API_BASE}/seed?mediaId=${encodeURIComponent(key)}`, {
    timeout: TIMEOUTS.SEED,
    signal: ctx.signal,
  });
  if (!res) return null;
  if (res.status === 429) {
    rateLimitedUntil.set(key, now + 5 * 60 * 1000);
    console.log(`[FlixVision] graine rate-limitée pour ${key} (429) — 5 min de pause`);
    return null;
  }
  if (res.status !== 200) {
    console.log(`[FlixVision] /seed ${res.status} pour ${key}`);
    return null;
  }
  let data = null;
  try {
    data = JSON.parse(res.text);
  } catch (e) {
    return null;
  }
  const seed = data && data.seed ? String(data.seed) : '';
  if (!seed) return null;
  const ttl = Number(data.ttlMs) > 0 ? Number(data.ttlMs) : 30000;
  seedCache.set(key, { seed, expiresAt: now + Math.min(ttl - 5000, SEED_TTL_MS) });
  return seed;
}

function buildSourcesUrl(providerId, params, seed) {
  const q = [
    'mediaType=' + encodeURIComponent(params.mediaType),
    'tmdbId=' + encodeURIComponent(params.tmdbId),
    'seasonId=' + encodeURIComponent(params.season),
    'episodeId=' + encodeURIComponent(params.episode),
    'seed=' + encodeURIComponent(seed),
    'title=',
    'year=',
    'imdbId=',
    'totalSeasons=',
  ].join('&');
  return `${API_BASE}/${providerId}/sources?${q}`;
}

/**
 * Interroge un serveur vidy.
 * @returns {Promise<{status:number, data:object|null}>}
 */
export async function fetchServerSource(providerId, params, ctx = {}) {
  let seed = await getSeed(params.tmdbId, ctx);
  if (!seed) return { status: 0, data: null };
  let res = await request(buildSourcesUrl(providerId, params, seed), {
    timeout: TIMEOUTS.SOURCES,
    signal: ctx.signal,
  });
  if (!res) return { status: 0, data: null };

  // 401 = graine expirée/consommée : une seule seconde chance avec une neuve.
  if (res.status === 401) {
    seedCache.delete(String(params.tmdbId));
    seed = await getSeed(params.tmdbId, ctx);
    if (!seed) return { status: 401, data: null };
    res = await request(buildSourcesUrl(providerId, params, seed), {
      timeout: TIMEOUTS.SOURCES,
      signal: ctx.signal,
    });
    if (!res) return { status: 0, data: null };
  }

  if (res.status === 429) {
    rateLimitedUntil.set(String(params.tmdbId), Date.now() + 5 * 60 * 1000);
    console.log(`[FlixVision] ${providerId} rate-limité (429) pour ${params.tmdbId}`);
    return { status: 429, data: null };
  }
  if (res.status !== 200) {
    if (res.status !== 500) console.log(`[FlixVision] ${providerId} HTTP ${res.status}`);
    return { status: res.status, data: null };
  }

  let data = null;
  try {
    data = JSON.parse(decryptPayload(res.text, seed, params.tmdbId));
  } catch (e) {
    console.log(`[FlixVision] ${providerId} déchiffrement impossible: ${e && e.message}`);
    return { status: 200, data: null };
  }
  return { status: 200, data };
}

/** Normalise la qualité renvoyée par l'API (`Auto`, `Auto HLS`, 1080p…). */
function normalizeQuality(quality, url) {
  const raw = String(quality || '').trim();
  const m = /(\d{3,4})\s*p/i.exec(raw);
  if (m) return `${m[1]}p`;
  if (/4k|2160/i.test(raw)) return '2160p';
  return /\d{3,4}p/i.test(url) ? (url.match(/(\d{3,4})p/i) || [])[0] : 'HD';
}

/** Codes ISO-639-2 renvoyés par vidy (`fre`, `eng`…) → codes Nuvio. */
function subtitleLanguage(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (key === 'fre' || key === 'fra' || key === 'french') return 'fr';
  if (key === 'eng' || key === 'english') return 'en';
  return normalizeLanguageCode(raw) || 'Unknown';
}

/** Sous-titres de l'API → format Nuvio (url + langue + en-têtes). */
function buildSubtitles(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const sub of list) {
    const url = sub && (sub.url || sub.file);
    if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) continue;
    const code = subtitleLanguage(sub.language || sub.lang || 'Unknown');
    const key = `${code}|${url}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      url,
      language: code,
      name: `${sub.lang || sub.language || code} (FlixVision)`,
      headers: { ...STREAM_HEADERS },
    });
  }
  return out;
}

/**
 * Certaines fiches listent 20+ sous-titres : on garde FR/EN en priorité puis
 * 4 autres langues au maximum (chaque piste coûte une ligne à l'UI Nuvio).
 */
function capSubtitles(list) {
  const arr = Array.isArray(list) ? list : [];
  const priority = (s) => (s.language === 'fr' ? 0 : s.language === 'en' ? 1 : 2);
  const byLang = new Map();
  for (const s of [...arr].sort((a, b) => priority(a) - priority(b))) {
    if (!byLang.has(s.language)) byLang.set(s.language, s);
  }
  return [...byLang.values()].slice(0, 6);
}

/**
 * Lit un master HLS pour en extraire les pistes de sous-titres (le serveur
 * `paris` en publie en français et en anglais, forcées incluses).
 * @returns {Promise<Array>}
 */
async function masterSubtitles(url, ctx) {
  if (!/\.m3u8(\?|$)/i.test(String(url))) return [];
  const res = await request(url, { timeout: TIMEOUTS.SOURCES, signal: ctx.signal });
  if (!res || res.status !== 200 || res.text.indexOf('EXT-X-MEDIA') === -1) return [];
  const out = [];
  const seenLang = new Set();
  const lines = res.text.split(/\r?\n/);
  for (const line of lines) {
    if (line.indexOf('TYPE=SUBTITLES') === -1) continue;
    // Une seule piste par langue (les masters publient aussi une variante
    // « Forced » qui doublonne l'entrée principale).
    const uri = /URI="([^"]+)"/.exec(line);
    const lang = /LANGUAGE="([^"]+)"/.exec(line);
    const name = /NAME="([^"]+)"/.exec(line);
    if (!uri) continue;
    let sub = uri[1];
    if (!/^https?:\/\//.test(sub)) {
      try {
        sub = new URL(sub, url).toString();
      } catch (e) {
        sub = url.replace(/[^/]*$/, '') + sub;
      }
    }
    const code = subtitleLanguage(lang ? lang[1] : '');
    if (seenLang.has(code)) continue;
    seenLang.add(code);
    out.push({
      url: sub,
      language: code,
      name: name ? name[1] : 'FlixVision',
      headers: { ...STREAM_HEADERS },
    });
  }
  return out;
}

/**
 * Construit les streams Nuvio pour une source vidy.
 * @param {object} server - entrée de SOURCES
 * @param {object} data - réponse déchiffrée
 */
function buildStreams(server, data) {
  const sources = Array.isArray(data && data.sources) ? data.sources : [];
  const subtitles = capSubtitles(buildSubtitles(data && data.subtitles));
  const streams = [];
  for (const src of sources) {
    const url = src && src.url;
    if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) continue;
    const quality = normalizeQuality(src.quality, url);
    streams.push({
      url,
      name: `FlixVision · ${server.flag}`,
      title: server.label,
      quality,
      language: server.lang,
      type: 'hls',
      provider: 'FlixVision',
      headers: { ...STREAM_HEADERS },
      ...(subtitles.length ? { subtitles } : {}),
    });
  }
  return streams;
}

/**
 * Extraction principale.
 * @param {string|number} tmdbId
 * @param {'movie'|'tv'} mediaType
 * @param {number} [season]
 * @param {number} [episode]
 * @param {{signal?:any}} [ctx]
 * @returns {Promise<Array>}
 */
export async function extractStreams(tmdbId, mediaType, season, episode, ctx = {}) {
  if (!isNumericId(tmdbId)) {
    console.log(`[FlixVision] id non numérique ignoré: ${tmdbId}`);
    return [];
  }
  const type = mediaType === 'movie' ? 'movie' : 'tv';
  const params = {
    tmdbId: String(tmdbId).trim(),
    mediaType: type,
    season: type === 'movie' ? 1 : Math.max(1, parseInt(season, 10) || 1),
    episode: type === 'movie' ? 1 : Math.max(1, parseInt(episode, 10) || 1),
  };
  const deadline = Date.now() + BUDGET_MS;
  const streams = [];

  // Réglage optionnel : ne taper que les serveurs de la langue voulue.
  const pref = String((getScraperSettings() || {}).language || 'all').toLowerCase();
  const wanted = SOURCES.filter((s) => (pref === 'vf' ? s.lang === 'fr' : pref === 'vo' ? s.lang === 'en' : true));
  const primary = wanted.filter((s) => s.primary);
  const fallback = wanted.filter((s) => !s.primary);

  // 1) UNE graine pour tous les serveurs (usage unique, 30 s) : la demander
  //    avant le parallélisme évite qu'une requête la consomme et que l'autre
  //    se prenne un 429 « rate_limited ».
  await getSeed(params.tmdbId, ctx);

  const results = primary.length
    ? await Promise.allSettled(primary.map((srv) => fetchServerSource(srv.id, params, ctx)))
    : [];
  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.status !== 'fulfilled' || !r.value || !r.value.data) continue;
    const built = buildStreams(primary[i], r.value.data);
    // Serveur VF : le master HLS publie ses sous-titres français ; NuvioMobile
    // ne les voit pas dans un master distant → on les ajoute explicitement.
    if (primary[i].lang === 'fr') {
      for (const stream of built) {
        const subs = await masterSubtitles(stream.url, ctx);
        if (subs.length) stream.subtitles = (stream.subtitles || []).concat(subs);
      }
    }
    streams.push(...built);
  }

  // 2) Serveurs de secours uniquement si rien n'est sorti.
  if (streams.length === 0) {
    for (const server of fallback) {
      if (Date.now() > deadline) break;
      await sleep(PROVIDER_GAP_MS);
      try {
        const res = await fetchServerSource(server.id, params, ctx);
        if (res && res.data) {
          const built = buildStreams(server, res.data);
          if (built.length) {
            streams.push(...built);
            break;
          }
        }
      } catch (e) {
        console.log(`[FlixVision] ${server.id} en échec: ${e && e.message}`);
      }
    }
  }

  console.log(`[FlixVision] ${type} ${params.tmdbId}${type === 'tv' ? ` S${params.season}E${params.episode}` : ''} → ${streams.length} flux`);
  return streams;
}

/** Exposé pour les tests locaux. */
export const __test = { normalizeQuality, buildSubtitles, buildStreams, buildSourcesUrl };
