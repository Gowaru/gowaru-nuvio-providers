/**
 * Configuration Fluneo (myfluneo.eu)
 *
 * Diagnostic live 2026-12 :
 *  - Tout le domaine (pages, /api, /_next/static, /storage) est derrière un
 *    challenge Cloudflare managé (403 `cf-mitigated: challenge`) pour tout
 *    client non-navigateur : un `fetch` direct ne peut JAMAIS lire le site
 *    sans cookie `cf_clearance` valide de l'utilisateur.
 *  - Repli obligatoire : un lecteur web (r.jina.ai) qui exécute le JS et rend
 *    le HTML complet (`X-Return-Format: html`). Le payload RSC (Next.js)
 *    reste dans les `<script>self.__next_f.push([1,"…"])</script>`.
 *  - Site Next.js App Router, une seule saison par slug. Slugs : `dandadan`
 *    (VOSTFR), `dandadan-vf` (VF), `dandadan-2` (S2), `dandadan-2-vf` (S2 VF).
 *  - Épisodes : /anime/{slug}/saison-{S}/episode-{E}. La page épisode rend
 *    l'épisode demandé EN TÊTE du payload : c'est la page à lire (elle donne
 *    aussi tous les autres épisodes de la fiche).
 *  - Chaque enregistrement d'épisode du payload porte :
 *      season_number, episode_number, url (lecteur), embeds_json (parfois
 *      null, parfois absent) → les deux sources doivent être lues.
 *    Le `season_number` de la base est propre à la fiche (toujours 1 sur un
 *    slug `-2`) : il ne correspond PAS à la saison TMDB.
 *  - Les longues séries (One Piece : 1 180 épisodes) font > 1 Mo : le lecteur
 *    du runtime coupe à 1 MiB. L'épisode demandé étant rendu en premier, le
 *    préfixe suffit ; la page fiche, elle, est inutilisable (épisodes après
 *    1,4 Mo).
 *  - Les liens `.mkv` servis sous myfluneo.eu/storage sont derrière le même
 *    challenge Cloudflare → injouables sans navigateur : ils sont ignorés.
 */

export const SITE = {
  BASE_URL: 'https://myfluneo.eu',
  DOMAIN: 'myfluneo.eu',
};

export const READER = {
  // Lecteur web : rend le HTML après exécution du JS (passe le challenge).
  BASE: 'https://r.jina.ai/',
  // true = repli automatique quand le fetch direct est bloqué.
  ENABLED: true,
};

export const TIMEOUTS = {
  PAGE: 12000,           // page directe (avec cookie)
  READER: 25000,         // page via le lecteur web
  STREAM: 7000,          // résolution d'un lecteur
  RESOLVE_BUDGET: 15000, // borne du lot de résolution
  BUDGET: 42000,         // budget global (plugin 60 s Mobile / 120 s TV)
};

export const LIMITS = {
  MAX_SLUG_ATTEMPTS: 12,
  MAX_STREAMS: 12,
  MAX_RESOLVE: 4,
  MAX_RESOLVE_TV: 2,
  MAX_PAGE_CACHE: 40,
};

// Ordre = latence mesurée sur le site : vidmoly ~0,8 s, streamtape ~0,6 s,
// VOE ~3,3 s. Les deux plus rapides d'abord.
export const PLAYER_ORDER = [
  'mytv', 'vidmoly', 'stape', 'streamtape', 'voe', 'sibnet', 'sendvid',
  'filemoon', 'uqload', 'dood', 'oneupload', 'mp4upload', 'ansembed', 'lecteurvideo',
];

export const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36';
