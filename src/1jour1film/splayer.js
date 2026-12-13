/**
 * Résolveur SPlayer (`fr.splayer.site`).
 *
 * C'est le lecteur VF des ÉPISODES du site et, pour les films, le repli le
 * plus fiable : son API répond en une requête et renvoie directement un master
 * HLS (CDN finepulfe) avec la piste audio française par défaut.
 *
 *   GET /api/v1/movie/{tmdbId}?source=px7r
 *   GET /api/v1/tv/{tmdbId}/{saison}/{episode}?source=px7r
 *   en-tête obligatoire : x-player-key (clé publique du bundle)
 *
 * Réponse : { result, title, sources:[{ url, tracks:[{file,lang,label}] }] }
 *
 * Avantage décisif : l'index est le tmdbId, donc la saison/l'épisode envoyés
 * sont exactement ceux demandés (le slug du site, lui, peut dériver).
 */

import { normalizeLanguageCode } from '../utils/resolvers.js';
import { getJson } from './http.js';
import { SPLAYER, STREAM_HEADERS, TIMEOUTS } from './config.js';

function subtitleLanguage(raw) {
  const key = String(raw || '').trim().toLowerCase();
  if (key === 'fre' || key === 'fra' || key === 'fr' || key === 'french') return 'fr';
  if (key === 'eng' || key === 'en' || key === 'english') return 'en';
  return normalizeLanguageCode(raw) || 'Unknown';
}

/** Une piste par langue, FR d'abord (les tracks publient des doublons). */
function buildSubtitles(tracks) {
  if (!Array.isArray(tracks)) return [];
  const byLang = new Map();
  for (const track of tracks) {
    const url = track && track.file;
    if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) continue;
    const code = subtitleLanguage(track.lang || track.label);
    if (byLang.has(code)) continue;
    byLang.set(code, {
      url,
      language: code,
      name: track.label || code,
      headers: { ...STREAM_HEADERS },
    });
  }
  return [...byLang.values()].sort((a, b) => (a.language === 'fr' ? -1 : b.language === 'fr' ? 1 : 0));
}

/**
 * @param {string} tmdbId
 * @param {'movie'|'tv'} mediaType
 * @param {number} season
 * @param {number} episode
 * @param {{signal?:any}} [ctx]
 * @returns {Promise<Array>} streams Nuvio (0 ou 1)
 */
export async function resolveSplayer(tmdbId, mediaType, season, episode, ctx = {}) {
  const path =
    mediaType === 'movie'
      ? `/v1/movie/${encodeURIComponent(tmdbId)}?source=${SPLAYER.SOURCE}`
      : `/v1/tv/${encodeURIComponent(tmdbId)}/${season}/${episode}?source=${SPLAYER.SOURCE}`;

  const { data } = await getJson(`${SPLAYER.API}${path}`, { timeout: TIMEOUTS.API, signal: ctx.signal });
  const source = data && Array.isArray(data.sources) ? data.sources[0] : null;
  const url = source && source.url;
  if (!url || typeof url !== 'string' || !/^https?:\/\//.test(url)) {
    console.log(`[1jour1film] SPlayer: pas de flux pour ${tmdbId}${mediaType === 'tv' ? ` S${season}E${episode}` : ''}`);
    return [];
  }

  const subtitles = buildSubtitles(source.tracks);
  const stream = {
    url,
    name: '1jour1film · SPlayer',
    title: 'VF',
    quality: /\/\d{3,4}p\//.test(url) ? (url.match(/(\d{3,4})p/) || [])[0] : '720p',
    language: 'fr',
    type: 'hls',
    provider: '1jour1film',
    headers: { ...STREAM_HEADERS },
  };
  if (subtitles.length) stream.subtitles = subtitles;
  return [stream];
}
