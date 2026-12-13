/**
 * Configuration AnimesUltra (nouveau site, `ww.animesultra.space`).
 *
 * Le site a été entièrement réécrit (Next.js). Il n'y a plus de DLE, plus de
 * `/engine/ajax/…`, plus de pages `/anime-vf/`. Tout passe par une API GraphQL
 * publique :
 *
 *   POST https://ww.animesultra.space/v2/api/graphql
 *     animes(search: "titre")                      → catalogue (slug + anilistId)
 *     anime(url: "slug") { seasons { … } }         → toutes les saisons du titre
 *     anime(url: "slug") { episode(episodeNumber) { servers { … } } }
 *
 * Chaque serveur porte sa langue (`vf` / `vostfr`) et une URL d'iframe qu'on
 * résout avec `resolveStream` (Ansembed/Vidmoly, Uqload, Voe, myTV, mail.ru…).
 */

export const SITE = {
  BASE: 'https://ww.animesultra.space',
  GQL: 'https://ww.animesultra.space/v2/api/graphql',
};

export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export const HEADERS = {
  'User-Agent': USER_AGENT,
  Accept: 'application/json, text/plain, */*',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
  'Content-Type': 'application/json',
  Origin: SITE.BASE,
  Referer: `${SITE.BASE}/`,
};

/** En-têtes de lecture : la plupart des CDN n'exigent qu'un Referer neutre. */
export const STREAM_HEADERS = {
  'User-Agent': USER_AGENT,
  Referer: `${SITE.BASE}/`,
};

export const TIMEOUTS = {
  GQL: 10000,
  RESOLVE: 12000,
  PROVIDER: 45000,
};

/** Budget interne : on rend la main avant le plafond 60 s de l'app. */
export const BUDGET_MS = 40000;

/** Nombre de flux directs visés (VF + VOSTFR confondus). */
export const TARGET_STREAMS = 4;

/** Serveurs essayés au maximum, par langue. */
export const MAX_SERVERS_PER_LANG = 4;
