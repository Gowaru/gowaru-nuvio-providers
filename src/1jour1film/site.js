/**
 * Chaîne « fiche film » du site 1jour1film.
 *
 *   1. recherche WordPress (`wp-json/dooplay/search`, paramètre `keyword`)
 *      → id de post + URL de la fiche ;
 *   2. fiche → `J1F_POST_ID` + `J1F.nonce` (les URLs des sources ne sont
 *      jamais dans le HTML : elles sortent d'un POST `j1f_get_source`) ;
 *   3. POST `j1f_get_source` (idx 0) → page `cetaitmieuxavant.website` ;
 *   4. page → `VPM_NONCE` puis POST `vpm_get_sources` → hosts réels ;
 *   5. hosts → résolveur dédié (`streamcash`, `vidara`) ou `resolveStream`.
 *
 * Sert uniquement de REPLI : le site n'apporte rien de plus que SPlayer pour
 * les épisodes, et ses autres embeds (fluxora, vidsrc2, vp4) sont inutilisables
 * depuis QuickJS (gate publicitaire, wasm, agrégateurs sans URL finale).
 */

import { resolveStream, withTimeout } from '../utils/resolvers.js';
import { getTmdbTitles } from '../utils/metadata.js';
import { getPage, getJson, postForm, request } from './http.js';
import { CMA, SITE, STREAM_HEADERS, TIMEOUTS, USER_AGENT } from './config.js';

// ─── Petits utilitaires ───────────────────────────────────────────────────

function normTitle(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function b64decode(input) {
  const clean = String(input || '').replace(/\s+/g, '');
  if (!clean) return '';
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  try {
    return atob(padded);
  } catch (e) {
    return '';
  }
}

function absolute(url, base) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  try {
    return new URL(url, base).toString();
  } catch (e) {
    return '';
  }
}

/**
 * Ajoute le contenu des scripts inline `data:text/javascript;base64,…` au
 * HTML : les nonces du thème (dtGonza, J1F) sont dans ces blocs, jamais en
 * clair (autoptimize + LiteSpeed les encodent).
 */
function withInlineScripts(html) {
  const raw = String(html || '');
  const out = [raw];
  const re = /data:text\/javascript;base64,([A-Za-z0-9+/=]{60,})/g;
  let m;
  let guard = 0;
  while ((m = re.exec(raw)) !== null && guard < 20) {
    guard++;
    const decoded = b64decode(m[1]);
    if (decoded) out.push(decoded);
  }
  return out.join('\n');
}

/** Tous les nonces candidats d'une page (recherche + lecteur). */
function extractNonces(html) {
  const text = withInlineScripts(html);
  const out = [];
  const re = /"nonce"\s*:\s*"([A-Za-z0-9]{8,20})"/g;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (!out.includes(m[1])) out.push(m[1]);
  }
  return out;
}

/** Nonces du site, mémorisés 10 min. */
let siteNonces = { list: [], expiresAt: 0 };

async function getSiteNonces(ctx) {
  const now = Date.now();
  if (siteNonces.list.length && siteNonces.expiresAt > now) return siteNonces.list;
  const res = await getPage(`${SITE.BASE_URL}/`, { timeout: TIMEOUTS.PAGE, signal: ctx.signal });
  if (!res || res.status !== 200) return [];
  const list = extractNonces(res.text);
  if (!list.length) return [];
  siteNonces = { list, expiresAt: now + 10 * 60 * 1000 };
  return list;
}

/**
 * Cherche la fiche du site correspondant au titre TMDB.
 * @returns {Promise<{postId:string, url:string}|null>}
 */
async function findPost(titles, mediaType, year, ctx) {
  const nonces = await getSiteNonces(ctx);
  if (!nonces.length) {
    console.log('[1jour1film] nonce du site introuvable');
    return null;
  }
  const wanted = mediaType === 'movie' ? '/films/' : '/tvshows/';
  const seen = new Set();
  let best = null;

  for (const title of titles.slice(0, 3)) {
    if (ctx.signal && ctx.signal.aborted) break;
    const q = encodeURIComponent(String(title));
    let data = null;
    for (const nonce of nonces) {
      const res = await getJson(`${SITE.SEARCH}?keyword=${q}&nonce=${nonce}`, {
        timeout: TIMEOUTS.AJAX,
        signal: ctx.signal,
        headers: { Referer: `${SITE.BASE_URL}/`, Accept: 'application/json' },
      });
      if (res.data && typeof res.data === 'object' && !res.data.error) {
        data = res.data;
        break;
      }
    }
    if (!data) continue;

    for (const key of Object.keys(data)) {
      const item = data[key];
      if (!item || !item.url) continue;
      if (!String(item.url).includes(wanted)) continue;
      if (seen.has(item.url)) continue;
      seen.add(item.url);

      const itemTitle = normTitle(item.title);
      const query = normTitle(title);
      let score = 0;
      if (itemTitle && query && itemTitle === query) score += 60;
      else if (itemTitle && query && (itemTitle.includes(query) || query.includes(itemTitle))) score += 35;
      const itemYear = parseInt(item.extra && item.extra.date, 10) || 0;
      if (year && itemYear === Number(year)) score += 30;
      else if (year && itemYear && Math.abs(itemYear - Number(year)) <= 1) score += 10;
      if (!best || score > best.score) best = { score, postId: String(key), url: item.url };
    }
    if (best && best.score >= 90) break;
  }

  if (!best || best.score < 30) {
    console.log(`[1jour1film] fiche du site introuvable (${titles[0] || '?'})`);
    return null;
  }
  return { postId: best.postId, url: best.url };
}

/**
 * Sources WordPress d'une fiche (`j1f_get_source`, idx 0 = VF).
 *
 * Le nonce attendu est celui de la FICHE, pas celui de la recherche. Charger
 * la fiche coûte un passage Cloudflare (« Just a moment… » dès qu'on n'a pas
 * le bon empreinte TLS) → on demande directement un nonce frais à
 * `j1f_get_nonce`, qui est accepté par `j1f_get_source` (vérifié en live).
 */
async function freshAjaxNonce(ctx) {
  const res = await postForm(SITE.AJAX, { action: 'j1f_get_nonce' }, { timeout: TIMEOUTS.AJAX, signal: ctx.signal });
  if (!res || res.status !== 200) return '';
  try {
    const data = JSON.parse(res.text);
    return data && data.success && data.data && data.data.nonce ? String(data.data.nonce) : '';
  } catch (e) {
    return '';
  }
}

async function getSiteSource(postId, ctx) {
  async function ask(nonce) {
    if (!nonce) return null;
    const res = await postForm(
      SITE.AJAX,
      { action: 'j1f_get_source', nonce, post_id: postId, idx: 0 },
      { timeout: TIMEOUTS.AJAX, signal: ctx.signal },
    );
    if (!res || res.status !== 200) return null;
    let data = null;
    try {
      data = JSON.parse(res.text);
    } catch (e) {
      return null;
    }
    const url = data && data.success && data.data && data.data.url;
    return typeof url === 'string' && /^https?:\/\//.test(url) ? url : null;
  }

  let found = await ask(await freshAjaxNonce(ctx));
  if (!found) found = await ask(await freshAjaxNonce(ctx));
  return found;
}

// ─── Résolveurs de hosts ──────────────────────────────────────────────────

/** `streamcash.to` : le master HLS est dans `window.__PCr` (base64 JSON). */
async function resolveStreamcash(url, ctx) {
  const res = await getPage(url, { timeout: TIMEOUTS.HOST, signal: ctx.signal, headers: { Referer: `${CMA.BASE_URL}/` } });
  if (!res || res.status !== 200) return null;
  const m = /__PCr\s*=\s*['"]([A-Za-z0-9+/=]+)['"]/.exec(res.text);
  if (!m) return null;
  let cfg = null;
  try {
    cfg = JSON.parse(b64decode(m[1]));
  } catch (e) {
    return null;
  }
  const src = cfg && cfg.src;
  if (!src || typeof src !== 'string' || !/^https?:\/\//.test(src)) return null;
  return {
    url: src,
    type: /\.m3u8(\?|$)/i.test(src) ? 'hls' : 'mp4',
    headers: { ...STREAM_HEADERS, Referer: `${CMA.BASE_URL}/` },
  };
}

/** `vidara.to` : POST `/api/stream` { filecode, device, codecs } → streaming_url. */
async function resolveVidara(url, ctx) {
  const m = /vidara\.[a-z]+\/e\/([A-Za-z0-9]+)/i.exec(url);
  if (!m) return null;
  const full = await getPage(url, { timeout: TIMEOUTS.HOST, signal: ctx.signal, headers: { Referer: `${CMA.BASE_URL}/` } });
  if (!full || full.status !== 200) return null;
  const origin = (url.match(/^https?:\/\/[^/]+/) || [''])[0];
  const res = await request(
    `${origin}/api/stream`,
    JSON.stringify({
      filecode: m[1],
      device: 'web',
      codecs: { av1: 'av01.0.09M.10', h265: 'hvc1.1.6.L123.B0' },
    }),
    { method: 'POST', timeout: TIMEOUTS.HOST, signal: ctx.signal, headers: { Referer: url, Origin: origin, 'Content-Type': 'application/json', 'User-Agent': USER_AGENT } },
  );
  if (!res || res.status !== 200) return null;
  let data = null;
  try {
    data = JSON.parse(res.text);
  } catch (e) {
    return null;
  }
  const finalUrl = data && (data.streaming_url || data.stream_url || data.url);
  if (!finalUrl || typeof finalUrl !== 'string' || !/^https?:\/\//.test(finalUrl)) return null;
  return {
    url: finalUrl,
    type: /\.m3u8(\?|$)/i.test(finalUrl) ? 'hls' : 'mp4',
    headers: { ...STREAM_HEADERS, Referer: `${origin}/` },
  };
}

// ─── Chaîne cetaitmieuxavant ──────────────────────────────────────────────

/**
 * Liste les hosts réels d'une page `cetaitmieuxavant.website`.
 * @returns {Promise<Array<{name:string,url:string,type:string}>>}
 */
async function cmaServers(pageUrl, isEpisode, ctx) {
  const res = await getPage(pageUrl, { timeout: TIMEOUTS.PAGE, signal: ctx.signal, headers: { Referer: `${CMA.BASE_URL}/` } });
  if (!res || res.status !== 200) return [];
  const nonce = /VPM_NONCE="([^"]+)"/.exec(res.text);
  const slug = /VPM_SLUG="([^"]+)"/.exec(res.text);
  if (!nonce || !slug) return [];

  const action = isEpisode ? 'vpm_get_episode_sources' : 'vpm_get_sources';
  const post = await postForm(
    CMA.AJAX,
    { action, slug: slug[1], vpm_src_nonce: nonce[1] },
    { timeout: TIMEOUTS.AJAX, signal: ctx.signal, headers: { Referer: pageUrl, Origin: CMA.BASE_URL } },
  );
  if (!post || post.status !== 200) return [];
  let data = null;
  try {
    data = JSON.parse(post.text);
  } catch (e) {
    return [];
  }
  const servers = data && data.success && Array.isArray(data.data.servers) ? data.data.servers : [];
  return servers
    .filter((s) => s && typeof s.url === 'string' && /^https?:\/\//.test(s.url))
    .map((s) => ({ name: s.name || 'Serveur', url: s.url, type: s.type || '' }));
}

/** Un host → flux direct (ou null). */
async function resolveHost(server, ctx) {
  const url = server.url;
  try {
    if (/streamcash\.[a-z]+/i.test(url)) {
      const direct = await resolveStreamcash(url, ctx);
      return direct ? { ...direct, label: server.name, source: 'StreamCash' } : null;
    }
    if (/vidara\.[a-z]+/i.test(url)) {
      const direct = await resolveVidara(url, ctx);
      return direct ? { ...direct, label: server.name, source: 'Vidara' } : null;
    }
    // fluxora : verrouillé (gate publicitaire) → inutile d'insister.
    if (/fluxora\./i.test(url)) return null;
    if (/jeanpeuplus\./i.test(url)) return null;

    const resolved = await withTimeout(
      resolveStream({ url, headers: { ...STREAM_HEADERS, Referer: `${CMA.BASE_URL}/` } }),
      TIMEOUTS.HOST,
      '1jour1film-host',
    );
    if (resolved && resolved.isDirect === true && resolved.url) {
      return {
        url: resolved.url,
        type: resolved.type || (/\.m3u8(\?|$)/i.test(resolved.url) ? 'hls' : 'mp4'),
        headers: { ...(resolved.headers || STREAM_HEADERS) },
        label: server.name,
        source: 'Site',
      };
    }
  } catch (e) {
    console.log(`[1jour1film] host ${url.slice(0, 50)} en échec: ${(e && e.message) || e}`);
  }
  return null;
}

/** Convertit les hosts résolus en streams Nuvio. */
function toStreams(hosts) {
  const out = [];
  for (const host of hosts) {
    if (!host || !host.url) continue;
    out.push({
      url: host.url,
      name: `1jour1film · ${host.source || 'site'}`,
      title: `VF · ${host.label || 'Site'}`,
      quality: 'HD',
      language: 'fr',
      type: host.type === 'hls' ? 'hls' : host.type === 'mp4' ? 'mp4' : undefined,
      provider: '1jour1film',
      headers: { ...STREAM_HEADERS, ...(host.headers || {}) },
    });
  }
  return out;
}

/**
 * Repli complet « fiche film » du site.
 * @returns {Promise<Array>} streams
 */
export async function resolveSiteMovie(tmdbId, ctx = {}) {
  if (typeof getTmdbTitles !== 'function') return [];
  let titles = [];
  try {
    titles = (await getTmdbTitles(tmdbId, 'movie', {})) || [];
  } catch (e) {
    titles = [];
  }
  if (!titles.length) return [];
  const meta = titles._metadata || {};
  const post = await findPost(titles, 'movie', meta.year, ctx);
  if (!post) return [];

  const cmaUrl = await getSiteSource(post.postId, ctx);
  if (!cmaUrl) {
    console.log('[1jour1film] aucune source VF sur la fiche');
    return [];
  }
  const servers = await cmaServers(cmaUrl, false, ctx);
  if (!servers.length) return [];

  const results = await Promise.allSettled(servers.slice(0, 5).map((s) => resolveHost(s, ctx)));
  const hosts = [];
  for (const r of results) {
    if (r.status === 'fulfilled' && r.value) hosts.push(r.value);
  }
  return toStreams(hosts);
}

/** Exposé pour les tests. */
export const __test = { normTitle, b64decode, findPost, cmaServers };
