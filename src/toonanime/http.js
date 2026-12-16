/**
 * HTTP ToonAnime (v3.toonanimetv.com)
 *
 *  - fetchJson() / searchSite(): site API (`/api/search`).
 *  - fetchWatchHtml(): watch page. If the runtime truncates the body
 *    (1 MiB) or cuts the `data-groups` attribute, we re-read ONLY the
 *    `#watch-bootstrap` div through the web reader (`r.jina.ai` +
 *    `X-Target-Selector`): ~8 KB instead of 1.5 MB for long series.
 *  - fetchStreamApiJson(): site player API (Anivexa API).
 *
 * In-memory cache per run (each getStreams gets a fresh QuickJS context) +
 * single-flight to avoid two identical concurrent requests.
 */

import { isAborted } from '../utils/resolvers.js';
import { SITE, READER, TIMEOUTS, LIMITS, USER_AGENT } from './config.js';

let _currentSignal = null;
export function setCurrentSignal(signal) { _currentSignal = signal; }

const pageCache = new Map();
const inflight = new Map();

function cacheGet(key) {
  const e = pageCache.get(key);
  if (!e) return undefined;
  if (Date.now() - e.ts > 300000) { pageCache.delete(key); return undefined; }
  return e.value;
}

function cacheSet(key, value) {
  if (pageCache.size >= LIMITS.MAX_PAGE_CACHE) {
    let oldest = null, ts = Infinity;
    for (const [k, v] of pageCache) if (v.ts < ts) { ts = v.ts; oldest = k; }
    if (oldest) pageCache.delete(oldest);
  }
  pageCache.set(key, { value, ts: Date.now() });
}

function buildHeaders(accept, referer) {
  return {
    'User-Agent': USER_AGENT,
    'Accept': accept,
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    ...(referer ? { Referer: referer } : {}),
  };
}

async function rawFetch(url, headers, timeout, signal) {
  const opts = { headers, redirect: 'follow' };
  if (signal) {
    opts.signal = signal;
  } else if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' && timeout > 0) {
    opts.signal = AbortSignal.timeout(timeout);
  }
  let res;
  try {
    res = await fetch(url, opts);
  } catch (e) {
    return null;
  }
  if (!res) return null;
  let text = '';
  try { text = await res.text(); } catch (e) { text = ''; }
  return { status: res.status, ok: res.ok, text };
}

/* ─────────────────────────── Generic JSON ─────────────────────────── */

export async function fetchJson(url, options = {}) {
  const key = 'json:' + url;
  const cached = cacheGet(key);
  if (cached !== undefined) return cached;
  if (inflight.has(key)) return inflight.get(key);
  const signal = options.signal || _currentSignal;
  if (isAborted(signal)) return null;
  const pending = (async () => {
    const r = await rawFetch(url, buildHeaders('application/json, text/plain, */*', options.referer), options.timeout || TIMEOUTS.API, signal);
    if (!r || !r.ok || !r.text) return null;
    let data = null;
    try { data = JSON.parse(r.text); } catch (e) { return null; }
    if (data !== null) cacheSet(key, data);
    return data;
  })();
  inflight.set(key, pending);
  try {
    return await pending;
  } finally {
    inflight.delete(key);
  }
}

/** Catalog search: returns items[] (or []). */
export async function searchSite(query, options = {}) {
  const data = await fetchJson(SITE.SEARCH(query), { ...options, timeout: TIMEOUTS.SEARCH });
  return (data && Array.isArray(data.items)) ? data.items : [];
}

/* ─────────────────────────── Watch page ─────────────────────────── */

/** `data-groups` present AND complete (value closed by `"`). */
function hasCompleteGroups(html) {
  const s = String(html || '');
  const i = s.indexOf('data-groups="');
  if (i === -1) return false;
  const end = s.indexOf('"', i + 'data-groups="'.length);
  if (end === -1) return false;
  if (s.slice(i, end).indexOf('[truncated]') !== -1) return false;
  return true;
}

/** Re-reads only the `#watch-bootstrap` div through the web reader. */
async function fetchBootstrapViaReader(url, signal) {
  const base = READER.BASE;
  const target = base.slice(-1) === '/' ? base + url : base + '/' + url;
  const headers = {
    'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    'X-Return-Format': 'html',
    'X-Target-Selector': READER.SELECTOR,
  };
  const r = await rawFetch(target, headers, TIMEOUTS.READER, signal);
  if (!r || !r.ok || !r.text) return '';
  const t = r.text;
  if (!/<html|<div/i.test(t)) return '';
  return t;
}

/**
 * GET the watch page. Targeted web reader fallback if the response is
 * truncated (long series) or if `data-groups` is missing.
 */
export async function fetchWatchHtml(url, signal) {
  const key = 'watch:' + url;
  const cached = cacheGet(key);
  if (cached !== undefined) return cached;
  if (inflight.has(key)) return inflight.get(key);
  if (isAborted(signal)) return '';

  const pending = (async () => {
    const r = await rawFetch(url, buildHeaders('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', SITE.BASE_URL + '/'), TIMEOUTS.WATCH, signal);
    let html = (r && r.text) || '';
    if (!hasCompleteGroups(html)) {
      try {
        const boot = await fetchBootstrapViaReader(url, signal);
        if (boot && hasCompleteGroups(boot)) html = boot;
      } catch (e) { /* keep the direct response */ }
    }
    return html;
  })();
  inflight.set(key, pending);
  try {
    const html = await pending;
    if (html) cacheSet(key, html);
    return html;
  } finally {
    inflight.delete(key);
  }
}
