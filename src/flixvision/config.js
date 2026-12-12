/**
 * Configuration FlixVision (flixvision.xyz).
 *
 * Le site ne sert AUCUNE vidéo lui-même : chaque fiche est un agrégateur qui
 * embarque le lecteur `vidy.st` (source « Vidy ») et, parfois, un MP4 maison
 * (`media.flixvision.xyz`) protégé par un Turnstile — inaccessible depuis
 * QuickJS. Le catalogue réel est donc servi par l'API de vidy :
 *
 *   api.wecollege.net/seed?mediaId={tmdbId}          → graine signée (30 s)
 *   api.wecollege.net/{serveur}/sources?…&seed=…     → sources chiffrées
 *
 * Chaque « serveur » est une source distincte (miroirs, langues) :
 *  - paris   : master HLS multi-audio, FRANÇAIS par défaut → VF
 *  - miami   : 2160/1080/720/480p, audio original (anglais) → VO
 *  - boise   : miroir de miami (CDN /vdb/)
 *  - seattle : playlist média unique
 *  - phoenix : master HLS
 *  - austin  : master HLS (souvent 500 « Sources not found »)
 *
 * Aucun appel TMDB n'est nécessaire : l'API ne lit que tmdbId / mediaType /
 * seasonId / episodeId. C'est ce qui garantit la correspondance exacte
 * saison/épisode (numérotation TMDB, comme le site).
 */

export const PROVIDER_NAME = 'FlixVision';

export const VIDY = {
  API: 'https://api.wecollege.net',
  /** Proxy TMDB public de vidy (métadonnées, non utilisé par défaut) */
  DB: 'https://db.wecollege.net/3',
  /** Origine/Referer exigés par l'API et par les CDN vidéo (sinon 403) */
  ORIGIN: 'https://www.vidy.st',
  REFERER: 'https://www.vidy.st/',
};

export const SITE = {
  BASE_URL: 'https://flixvision.xyz',
  DOMAIN: 'flixvision.xyz',
};

/** UA Chrome complet : un UA court est rejeté (WAF Cloudflare). */
export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

/**
 * Serveurs vidy, dans l'ordre de priorité.
 * `lang` est le code normalisé attendu par les filtres Nuvio ; `label` reste
 * dans le titre pour l'affichage (VF / VO).
 */
export const SOURCES = [
  { id: 'paris', label: 'VF', lang: 'fr', flag: 'VFF', primary: true },
  { id: 'miami', label: 'VO', lang: 'en', flag: 'VO', primary: true },
  { id: 'boise', label: 'VO', lang: 'en', flag: 'VO (miroir)', primary: false },
  { id: 'seattle', label: 'VO', lang: 'en', flag: 'VO (secours)', primary: false },
  { id: 'phoenix', label: 'VO', lang: 'en', flag: 'VO (secours)', primary: false },
  { id: 'austin', label: 'VO', lang: 'en', flag: 'VO (secours)', primary: false },
];

export const TIMEOUTS = {
  SEED: 8000,
  SOURCES: 12000,
  PROVIDER: 40000,
};

/** Budget interne : on rend la main avant le plafond 60 s du plugin. */
export const BUDGET_MS = 36000;

/** Un seed est valide 30 s côté serveur ; on le réutilise un peu moins. */
export const SEED_TTL_MS = 25000;

/** Pause anti-429 entre deux appels `…/sources`. */
export const PROVIDER_GAP_MS = 150;

/** En-têtes exigés par l'API vidy (403 « forbidden » sinon). */
export const API_HEADERS = {
  'User-Agent': USER_AGENT,
  Accept: '*/*',
  'Accept-Language': 'en-US,en;q=0.9',
  Origin: VIDY.ORIGIN,
  Referer: VIDY.REFERER,
  'Sec-Fetch-Dest': 'empty',
  'Sec-Fetch-Mode': 'cors',
  'Sec-Fetch-Site': 'cross-site',
};

/** En-têtes appliqués à la lecture (CDN : Referer obligatoire). */
export const STREAM_HEADERS = {
  'User-Agent': USER_AGENT,
  Referer: VIDY.REFERER,
  Origin: VIDY.ORIGIN,
};
