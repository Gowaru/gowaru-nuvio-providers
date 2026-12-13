/**
 * HTTP 1jour1film.
 *
 * `fetch` brut plutôt que `safeFetch` : les réponses du site dépendent d'un
 * nonce (POST) et celles de SPlayer d'un en-tête `x-player-key` ; un cache GET
 * partagé rejouerait des réponses liées à un autre contexte.
 */

import { isAborted } from '../utils/resolvers.js';
import { API_HEADERS, SITE_HEADERS, TIMEOUTS } from './config.js';

function timeoutSignal(ms) {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return AbortSignal.timeout(ms);
    }
  } catch (e) {}
  return undefined;
}

/**
 * Requête générique.
 * @param {string} url
 * @param {{method?:string, headers?:object, body?:any, timeout?:number, signal?:any}} opts
 * @returns {Promise<{status:number, text:string}|null>}
 */
export async function request(url, opts = {}) {
  const { method = 'GET', headers = {}, body, timeout = TIMEOUTS.PAGE, signal } = opts;
  if (isAborted(signal)) return null;
  const effective = signal || timeoutSignal(timeout);
  let res;
  try {
    res = await fetch(url, { method, headers, body, redirect: 'follow', signal: effective });
  } catch (e) {
    if (isAborted(signal)) return null;
    if (typeof console !== 'undefined') {
      console.log(`[1jour1film] réseau: ${(e && e.message) || 'pas de réponse'} (${url.slice(0, 90)})`);
    }
    return null;
  }
  if (!res) return null;
  let text = '';
  try {
    text = await res.text();
  } catch (e) {
    text = '';
  }
  return { status: typeof res.status === 'number' ? res.status : 0, text: text || '' };
}

/** GET page HTML (site). */
export function getPage(url, opts = {}) {
  return request(url, { ...opts, headers: { ...SITE_HEADERS, ...(opts.headers || {}) } });
}

/** GET JSON (SPlayer, recherche WP). */
export async function getJson(url, opts = {}) {
  const res = await request(url, { ...opts, headers: { ...API_HEADERS, ...(opts.headers || {}) } });
  if (!res || res.status !== 200) return { status: res ? res.status : 0, data: null };
  let data = null;
  try {
    data = JSON.parse(res.text);
  } catch (e) {
    data = null;
  }
  return { status: 200, data };
}

/** POST formulaire (admin-ajax WordPress). */
export function postForm(url, fields, opts = {}) {
  const body = [];
  for (const key of Object.keys(fields)) {
    const value = fields[key];
    if (value == null) continue;
    body.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return request(url, {
    ...opts,
    method: 'POST',
    headers: {
      ...SITE_HEADERS,
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json, text/plain, */*',
      'X-Requested-With': 'XMLHttpRequest',
      ...(opts.headers || {}),
    },
    body: body.join('&'),
  });
}
