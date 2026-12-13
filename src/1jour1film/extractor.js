/**
 * Extracteur 1jour1film.
 *
 * Stratégie (ordre de coût croissant) :
 *  1. SPlayer (1 requête) : master HLS VF indexé par tmdbId → numérotation
 *     saison/épisode exacte, sous-titres FR/EN fournis. C'est le lecteur VF
 *     des épisodes du site ; il répond aussi pour la grande majorité des films.
 *  2. Repli « fiche film » du site (SPlayer 502 sur les nouveautés) : recherche
 *     WordPress → `j1f_get_source` → `cetaitmieuxavant` → hosts directs.
 *
 * Ce qui n'est PAS tenté, faute de pouvoir produire une URL jouable :
 * fluxora/Zenix (gate publicitaire, `{"ok":false,"error":"locked"}`),
 * vidsrc/vidsrc2 (Chiffrement + wasm), vidnext/vidfast/vidnest (agrégateurs
 * sans URL finale côté serveur), jeanpeuplus (SPA à API privée).
 */

import {
  normalizeLanguageCode,
  dedupeStreams,
  isBudgetExhausted,
  verifyPlayableUrl,
} from '../utils/resolvers.js';
import { resolveSplayer } from './splayer.js';
import { resolveSiteMovie } from './site.js';
import { BUDGET_MS, MAX_STREAMS } from './config.js';

function isNumericId(id) {
  return /^\d+$/.test(String(id == null ? '' : id).trim());
}

/**
 * @param {string|number} tmdbId
 * @param {'movie'|'tv'} mediaType
 * @param {number} [season]
 * @param {number} [episode]
 * @param {{signal?:any}} [ctx]
 * @returns {Promise<Array>}
 */
export async function extractStreams(tmdbId, mediaType, season, episode, ctx = {}) {
  if (!isNumericId(tmdbId)) {
    console.log(`[1jour1film] id non numérique ignoré: ${tmdbId}`);
    return [];
  }
  const type = mediaType === 'movie' ? 'movie' : 'tv';
  const id = String(tmdbId).trim();
  const s = type === 'movie' ? 1 : Math.max(1, parseInt(season, 10) || 1);
  const e = type === 'movie' ? 1 : Math.max(1, parseInt(episode, 10) || 1);
  const startTime = Date.now();
  const streams = [];

  // 1) SPlayer : VF, sous-titres, numérotation TMDB.
  try {
    const primary = await resolveSplayer(id, type, s, e, ctx);
    for (const stream of primary) {
      // Une URL annoncée par l'API peut être morte (CDN en panne) : on sonde
      // une fois avant de la proposer, sinon le lecteur reste sur un écran noir.
      const verdict = await verifyPlayableUrl(stream.url, stream.headers, { timeoutMs: 6000 });
      if (verdict === 'dead') {
        console.log(`[1jour1film] SPlayer injouable (${verdict}) → ${stream.url.slice(0, 60)}`);
        continue;
      }
      streams.push(stream);
    }
  } catch (err) {
    console.log(`[1jour1film] SPlayer en échec: ${(err && err.message) || err}`);
  }

  // 2) Repli fiche film uniquement : pour une série, le site réutilise SPlayer.
  if (streams.length === 0 && type === 'movie' && !isBudgetExhausted(startTime, BUDGET_MS)) {
    try {
      const fallback = await resolveSiteMovie(id, ctx);
      streams.push(...fallback);
    } catch (err) {
      console.log(`[1jour1film] repli site en échec: ${(err && err.message) || err}`);
    }
  }

  // Normalisation des champs lus par les filtres de l'app.
  const cleaned = [];
  for (const stream of streams) {
    if (!stream || !stream.url || typeof stream.url !== 'string') continue;
    if (stream.url.includes('[object')) continue;
    cleaned.push({
      ...stream,
      language: normalizeLanguageCode(stream.language || 'fr') || 'fr',
      provider: '1jour1film',
    });
  }

  const final = dedupeStreams(cleaned).slice(0, MAX_STREAMS);
  console.log(
    `[1jour1film] ${type} ${id}${type === 'tv' ? ` S${s}E${e}` : ''} → ${final.length} flux`,
  );
  return final;
}
