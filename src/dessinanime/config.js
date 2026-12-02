/**
 * Configuration DessinAnime (dessinanime.cc)
 *
 * Diagnostic live (2026-12) :
 *  ── Ce qui marche SANS Cloudflare ─────────────────────────────────────────
 *  - `/api/search?q=…`      → [{id, slug, title, releaseYear, voteAverage,
 *                              posterPath, mediaType}]  (slug = "{tmdbId}-slug")
 *  - `/api/catalogue?…`     → même forme, filtres (mediaType, channel, …)
 *  - `/api/stream?playerId=N` → {type, url, subtitle, qualities[], fallback}
 *                              URL servie par relay.dessinanime.cc (mp4 ou HLS)
 *  - `/sitemap.xml`         → 3 300+ URLs `/movie/{tmdbId}-…` et `/tv/{tmdbId}-…`
 *  - `/`, `/catalogue`, `/chaines`, `/dessins-animes/*`
 *
 *  ── Pages de contenu et règle WAF ─────────────────────────────────────────
 *  `/movie/*` et `/tv/*` sont protégés par une règle WAF de chemin : la forme
 *  canonique renvoie un challenge Turnstile (403 `cf-mitigated: challenge`),
 *  quel que soit le client (curl, OkHttp, curl_cffi, Chromium headless…).
 *  Une requête `//movie/…` / `//tv/…` (double slash) N'EST PAS matchée par
 *  la règle, et Next.js normalise le chemin : la page réelle est servie.
 *  C'est l'accès nominal (voir fetchPage dans http.js) ; le cookie
 *  `cf_clearance` (+ User-Agent) reste disponible en repli si la règle évolue.
 *
 *  La liste des lecteurs (ids `playerId`, hôtes, langues VF/VOSTFR), la
 *  numérotation des saisons/épisodes et le flux « Direct » (relay .mp4) sont
 *  dans le payload RSC de ces pages. Le flux lui-même est résolu par
 *  `/api/stream?playerId=N` (jamais protégé).
 */

export const SITE = {
  BASE_URL: 'https://dessinanime.cc',
  DOMAIN: 'dessinanime.cc',
  RELAY: 'https://relay.dessinanime.cc',
};

export const API = {
  SEARCH: (query) => `${SITE.BASE_URL}/api/search?q=${encodeURIComponent(query)}`,
  CATALOGUE: (params) => `${SITE.BASE_URL}/api/catalogue${params ? '?' + params : ''}`,
  STREAM: (playerId) => `${SITE.BASE_URL}/api/stream?playerId=${encodeURIComponent(playerId)}`,
  SITEMAP: `${SITE.BASE_URL}/sitemap.xml`,
};

export const TIMEOUTS = {
  SEARCH: 8000,    // /api/search (JSON, rapide)
  SITEMAP: 12000,  // sitemap.xml (≈ 420 Ko)
  PAGE: 12000,     // page film / série / épisode (RSC)
  STREAM: 8000,    // /api/stream?playerId=…
  RESOLVE: 12000,  // résolveur d'embed résiduel (abysscdn, …)
  PROVIDER: 45000, // budget plugin (60 s app, marge sécurité)
};

export const LIMITS = {
  MAX_QUERIES: 4,      // variantes de titres TMDB testées sur /api/search
  MAX_PLAYERS: 8,      // lecteurs résolus par épisode (VF + VOSTFR)
  MAX_STREAMS: 10,     // streams renvoyés à l'app
  MAX_PAGE_CACHE: 24,  // pages HTML gardées en mémoire sur une exécution
  MAX_EMBEDS: 1,       // résolveurs d'embed tentés (lents, 15 s chacun)
};

// Hôtes dont l'URL de page est déjà jouable telle quelle (relay interne).
export const DIRECT_HOST_PATTERNS = [
  'relay.dessinanime.cc',
  '.mp4',
  '.m3u8',
  '.mkv',
  '.webm',
];

// Ordre de résolution des lecteurs : le relay interne (Direct) d'abord
// (instantané), puis les hôtes dont /api/stream répond vite.
export const PLAYER_PRIORITY = ['direct', 'mino', 'panda', 'abysse', 'uqload', 'hydrax', 'vidzy', 'vidhide'];

export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36';
