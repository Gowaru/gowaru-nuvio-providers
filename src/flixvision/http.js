/**
 * HTTP FlixVision / vidy.
 *
 * Deux contraintes ont dicté ce module :
 *  - `api.wecollege.net` renvoie 403 « forbidden » sans Origin/Referer
 *    `https://www.vidy.st` (et 429 « rate_limited » quand on martèle un même
 *    mediaId) → en-têtes complets + cache de graine + message clair ;
 *  - `safeFetch` du repo met les GET en cache : mortel ici, une graine est à
 *    usage unique (30 s) et un cache la rejouerait → fetch brut direct.
 */

import { isAborted } from '../utils/resolvers.js';
import { API_HEADERS, TIMEOUTS, VIDY } from './config.js';

/** Timeout compatible QuickJS : AbortSignal.timeout polyfillé, sinon aucun. */
function timeoutSignal(ms) {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return AbortSignal.timeout(ms);
    }
  } catch (e) {}
  return undefined;
}

/**
 * GET brut avec en-têtes vidy.
 * @returns {Promise<{status:number, text:string}|null>}
 */
export async function request(url, { timeout = TIMEOUTS.SOURCES, signal } = {}) {
  if (isAborted(signal)) return null;
  const controller = typeof AbortController === 'function' ? (() => {
    try { return new AbortController(); } catch (e) { return null; }
  })() : null;
  const signals = [signal, controller && controller.signal, timeoutSignal(timeout)].filter(Boolean);
  // Un seul signal suffit : on privilégie l'annulation externe si présente.
  const effective = signals[0];
  let res;
  try {
    res = await fetch(url, {
      headers: API_HEADERS,
      redirect: 'follow',
      signal: effective,
    });
  } catch (e) {
    if (isAborted(signal)) return null;
    throw new Error(`réseau: ${e && e.message ? e.message : 'pas de réponse'} (${url.slice(0, 90)})`);
  }
  if (!res) throw new Error(`réseau: pas de réponse (${url.slice(0, 90)})`);
  let text = '';
  try {
    text = await res.text();
  } catch (e) {
    text = '';
  }
  return { status: typeof res.status === 'number' ? res.status : 0, text: text || '' };
}

/** Origine API sans slash final. */
export const API_BASE = VIDY.API;
