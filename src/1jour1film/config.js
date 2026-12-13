/**
 * Configuration 1jour1film (1jour1film1226.cfd).
 *
 * Constat de terrain (2026-12) :
 *  - le site (WordPress/DooPlay) n'héberge AUCUNE vidéo : chaque fiche
 *    assemble des lecteurs tiers ;
 *  - la page film rend 3 embeds (`cetaitmieuxavant.website`, `fluxora.sbs`,
 *    `vidsrc2.ru`) + 4 iframes vp4 (`vidsrc.sh`, `vidnext.pro`, `vidfast.vc`,
 *    `vidnest.fun`) ;
 *  - les fiches saison listent les épisodes et leurs servers ; le lecteur VF
 *    des épisodes est `fr.splayer.site`, celui des films passe par
 *    `cetaitmieuxavant.website` (hosts vidara / jeanpeuplus / streamcash /
 *    lulustream).
 *
 * Chemins vraiment exploitables depuis QuickJS :
 *  1. API SPlayer (`fr.splayer.site/api/v1/...`) : master HLS de finepulfe,
 *     audio FRANÇAIS par défaut + sous-titres FR/EN. Indexé par tmdbId, donc
 *     numérotation saison/épisode exacte.
 *  2. Chaîne « film » du site : page → `j1f_get_source` (nonce) → page
 *     `cetaitmieuxavant` → `vpm_get_sources` → host direct (`streamcash`
 *     publie son master HLS dans `window.__PCr`, `vidara` via `/api/stream`).
 *
 * Hors d'atteinte : fluxora (`COMMON_GATE` : `/api/embed-player/play` répond
 * `locked` sans passage publicitaire), vidsrc/vidsrc2 (Chiffrement + wasm),
 * vidnex/vidfast/vidnest (agrégateurs d'autres agrégateurs, aucune URL finale
 * côté serveur).
 */

export const PROVIDER_NAME = '1jour1film';

export const SITE = {
  BASE_URL: 'https://1jour1film1226.cfd',
  /** Recherche live du thème (paramètre `keyword`, nonce public). */
  SEARCH: 'https://1jour1film1226.cfd/wp-json/dooplay/search/',
  AJAX: 'https://1jour1film1226.cfd/wp-admin/admin-ajax.php',
};

export const SPLAYER = {
  API: 'https://fr.splayer.site/api',
  ORIGIN: 'https://fr.splayer.site',
  /** Clé publique injectée dans le bundle du lecteur (en-tête `x-player-key`). */
  KEY: '419bba48698a2c3709ea018a7316f9f732294bcebd07bd0516c0c2070fcbab73',
  SOURCE: 'px7r',
};

export const CMA = {
  BASE_URL: 'https://cetaitmieuxavant.website',
  AJAX: 'https://cetaitmieuxavant.website/wp-admin/admin-ajax.php',
};

export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export const SITE_HEADERS = {
  'User-Agent': USER_AGENT,
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
  Referer: `${SITE.BASE_URL}/`,
};

export const API_HEADERS = {
  'User-Agent': USER_AGENT,
  Accept: 'application/json',
  Referer: `${SPLAYER.ORIGIN}/`,
  'x-player-key': SPLAYER.KEY,
};

/** En-têtes de lecture : le CDN finepulfe accepte tout, on reste explicite. */
export const STREAM_HEADERS = {
  'User-Agent': USER_AGENT,
  Referer: `${SPLAYER.ORIGIN}/`,
};

export const TIMEOUTS = {
  API: 10000,
  PAGE: 12000,
  AJAX: 10000,
  HOST: 8000,
  PROVIDER: 40000,
};

/** Budget interne : on rend la main bien avant le plafond 60 s du plugin. */
export const BUDGET_MS = 36000;

/** VF d'abord, puis repli site si l'API ne connaît pas le titre. */
export const MAX_STREAMS = 12;
