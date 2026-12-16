/**
 * ToonAnime configuration (v3.toonanimetv.com)
 *
 * Live findings, 2026-12:
 *  - Astro SSR site, multilingual (`/fr/`, `/en/`, ...), catalog aligned on
 *    AniList (each page exposes `data-anilist-id`).
 *  - No Cloudflare challenge: pages and API answer directly.
 *  - Search: `GET /api/search?q=<title>&lang=fr&titlePref=local` -> JSON
 *    `{items:[{anilistId,title,romaji,format,year,episodes,url,hasVf,hasVostfr}]}`.
 *    This is the source of truth for title / season / movie matching
 *    (slug = last segment of `url`, e.g. `black-clover-x1tna0`).
 *  - Watch page: `/fr/watch/{slug}/episode-{N}`. It carries:
 *      - `<div id="watch-bootstrap" data-groups="[...]">`: JSON (HTML-escaped)
 *        of the language groups. Each group:
 *        {key, category:'sub'|'dub', audioLang, subtitleType, subtitleLangs,
 *         displayLabel, servers:[{id, server, url, kind, referrerPolicy}]}
 *        -> "VOSTFR (Hardsub FR)" (sub, fr) and "VF (Doublage FR)" (dub, fr),
 *           plus a "SUB (Multi-Sous-titres)" group (strm.cx/megaplay).
 *      - `data-watch-ep` on each tile: episode list of the slug
 *        (`data-ep-has-sub`, `data-ep-has-dub` = per-episode availability).
 *  - Trap: on long series (One Piece: 1,180 episodes) the page exceeds 1.5 MB
 *    and the runtime cuts it at 1 MiB. Yet `#watch-bootstrap` is emitted
 *    AFTER `</html>` (i.e. at the end of the response). Fallback: read only
 *    that div through the web reader `r.jina.ai` + `X-Target-Selector:
 *    #watch-bootstrap` (~8 KB fragment).
 *  - Players: embeds can be resolved by the shared resolver (voembed -> HLS,
 *    my.mail.ru -> MP4). streamhide/yourupload are anti-bot portals and are
 *    not resolved: they are tried after the others.
 *  - Site player API (`https://animes-api-production.up.railway.app`,
 *    Anivexa API): `/watch/anikoto/{anilistId}/sub/anikoto-{ep}` returns an
 *    HLS master (often megaplay) + multi-language subtitles. The "sub"
 *    stream has French subtitles (VOSTFR): it is the fallback source when
 *    the FR hardsub is missing. The "dub" stream of that API is an English
 *    dub: it is never used as VF.
 *  - VF only exists when the "VF (Doublage FR)" group is present on the
 *    episode page; the `hasVf` flag from search is global and is not
 *    reliable for a given episode.
 */

export const SITE = {
  BASE_URL: 'https://v3.toonanimetv.com',
  LOCALE: 'fr',
  SEARCH: (query) =>
    'https://v3.toonanimetv.com/api/search?q=' + encodeURIComponent(query) +
    '&lang=fr&titlePref=local',
  WATCH: (slug, episode) =>
    'https://v3.toonanimetv.com/fr/watch/' + slug + '/episode-' + episode,
  ANIME_URL: (slug) => 'https://v3.toonanimetv.com/fr/anime/' + slug,
};

/** Site player API (Anivexa API 2.3) — "sub" source only. */
export const STREAM_API = {
  BASE: 'https://animes-api-production.up.railway.app',
  ANIKOTO: (anilistId, audio, episode) =>
    'https://animes-api-production.up.railway.app/watch/anikoto/' +
    anilistId + '/' + audio + '/anikoto-' + episode,
};

/** Fallback web reader for pages > 1 MiB (targeted fragment). */
export const READER = {
  BASE: 'https://r.jina.ai/',
  SELECTOR: '#watch-bootstrap',
};

export const TIMEOUTS = {
  SEARCH: 8000,
  WATCH: 12000,
  READER: 25000,
  API: 15000,
  STREAM: 7000,
  RESOLVE_BUDGET: 15000,
  BUDGET: 42000,
};

export const LIMITS = {
  MAX_QUERIES: 2,
  MAX_STREAMS: 12,
  MAX_RESOLVE: 4,
  MAX_RESOLVE_TV: 2,
  MAX_PAGE_CACHE: 30,
};

/** Embed resolution order (anti-bot portals last). */
export const HOST_ORDER = [
  'voembed.net', 'my.mail.ru', 'vidmoly', 'sibnet', 'voe.sx',
  'streamhide.to', 'yourupload.com',
];

export const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36';
