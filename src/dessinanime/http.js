/**
 * HTTP DessinAnime (dessinanime.cc)
 *
 * Le site est un Next.js App Router derrière Cloudflare :
 *  - les endpoints `/api/*` et `/sitemap.xml` passent sans challenge ;
 *  - la règle WAF qui protège les pages `/movie/*` et `/tv/*` ne matche que
 *    la forme canonique : une requête `//movie/…` (double slash) passe la
 *    règle et Next.js sert la page normalement (voir fetchPage).
 *
 * Ce module :
 *  - contourne la règle WAF via `fetchPage` (double slash) ;
 *  - injecte, en repli, le cookie `cf_clearance` (+ User-Agent identique)
 *    fourni dans les réglages du provider ;
 *  - détecte le challenge et ouvre un « circuit » pour ne pas brûler le
 *    budget du plugin en rafale de 403 ;
 *  - tolère la troncature runtime (corps coupé à 1 Mo) sur les pages RSC :
 *    le payload utile (players/seasons) arrive dans les premiers Ko ;
 *  - limite le débit et retente une fois sur erreur réseau.
 */

import { isAborted, getScraperSettings } from '../utils/resolvers.js';
import { SITE, TIMEOUTS, USER_AGENT } from './config.js';

let _currentSignal = null;
export function setCurrentSignal(signal) { _currentSignal = signal; }

/** Circuit Cloudflare : une fois le challenge confirmé, on arrête tout. */
let cfBlocked = false;
let cfWarned = false;
export function resetCfState() { cfBlocked = false; cfWarned = false; }

/** Réglages → headers. Le cookie doit venir du MÊME navigateur (même IP/UA). */
export function getCookie() {
  const s = getScraperSettings() || {};
  let cookie = String(s.cfClearance || s.cookie || '').trim();
  if (cookie && cookie.indexOf('=') === -1) cookie = 'cf_clearance=' + cookie;
  return cookie;
}

export function getUserAgent() {
  const s = getScraperSettings() || {};
  const ua = s.userAgent && String(s.userAgent).trim();
  return ua || USER_AGENT;
}

export function hasCookie() {
  return getCookie().length > 0;
}

function buildHeaders(accept, referer) {
  const headers = {
    'User-Agent': getUserAgent(),
    Accept: accept,
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    Referer: referer || SITE.BASE_URL + '/',
    Origin: SITE.BASE_URL,
    'Sec-Fetch-Dest': 'empty',
    'Sec-Fetch-Mode': 'cors',
    'Sec-Fetch-Site': 'same-origin',
    'Cache-Control': 'max-age=300, max-stale=300',
  };
  const cookie = getCookie();
  if (cookie) headers.Cookie = cookie;
  return headers;
}

/** Détection du challenge : statut + marqueurs du corps. */
function looksChallenged(status, text) {
  if (status !== 403 && status !== 503) return false;
  if (!text) return true;
  return /Just a moment|Un instant|cf-mitigated|challenge-platform|Checking your browser|Attention Required/i.test(text);
}

function challengeError(url, status) {
  cfBlocked = true;
  const msg = hasCookie()
    ? `Cloudflare challenge (${status}) sur ${url} — cookie cf_clearance refusé (IP ou User-Agent différent ?)`
    : `Cloudflare challenge (${status}) sur ${url} — renseignez le cookie cf_clearance dans les réglages DessinAnime`;
  if (!cfWarned) {
    cfWarned = true;
    console.warn('[DessinAnime] ' + msg);
  }
  const e = new Error(msg);
  e.isChallenge = true;
  return e;
}

export function isChallengeError(e) {
  return !!(e && e.isChallenge);
}

/**
 * Pause compatible QuickJS : `setTimeout` n'existe PAS dans le runtime
 * (NuvioTV/NuvioMobile) — on résout immédiatement dans ce cas, la pause
 * n'étant qu'une politesse anti-429.
 */
function sleep(ms) {
  return new Promise((resolve) => {
    if (typeof setTimeout === 'function') setTimeout(resolve, ms);
    else resolve();
  });
}

// ─── Rate-limit simple (le site renvoie 429 quand on martèle) ───────────────
let _lastCall = 0;
const MIN_GAP_MS = 120;

async function throttle() {
  const now = Date.now();
  const wait = MIN_GAP_MS - (now - _lastCall);
  if (wait > 0) await sleep(wait);
  _lastCall = Date.now();
}

// ─── Requête brute ──────────────────────────────────────────────────────────
async function request(url, { accept, referer, timeout, signal: optSignal } = {}) {
  const signal = optSignal || _currentSignal;
  if (isAborted(signal)) return null;
  if (cfBlocked) throw challengeError(url, 403);
  await throttle();

  let res;
  try {
    res = await fetch(url, {
      headers: buildHeaders(accept, referer),
      redirect: 'follow',
      signal: signal || undefined,
    });
  } catch (e) {
    if (isAborted(signal)) return null;
    throw new Error(`network: ${e && e.message ? e.message : 'no response'} (${url})`);
  }
  if (!res) throw new Error(`network: no response (${url})`);

  const status = typeof res.status === 'number' ? res.status : 0;
  let text = '';
  try {
    text = await res.text();
  } catch (e) {
    text = '';
  }

  if (res.headers && typeof res.headers.get === 'function') {
    const mitigated = res.headers.get('cf-mitigated');
    if (mitigated && String(mitigated).toLowerCase() === 'challenge') {
      throw challengeError(url, status);
    }
  }
  if (looksChallenged(status, text)) throw challengeError(url, status);

  return { status, ok: !!res.ok || status === 200, text };
}

/**
 * GET une page de contenu (`/movie/*`, `/tv/*`).
 *
 * La règle WAF de Cloudflare qui protège ces chemins ne reconnaît que la
 * forme canonique `/movie/…` et `/tv/…`. Une requête `//movie/…` (double
 * slash) traverse sans challenge : le WAF ne la classe pas dans la règle, et
 * Next.js normalise le chemin et rend la page normale. C'est l'accès à 100 %
 * des contenus SANS cookie ; le cookie reste préférable en cas de repli.
 * @param {string} path - ex. '/movie/1327819-jumpers'
 * @returns {Promise<string|null>}
 */
export async function fetchPage(path, options = {}) {
  const clean = String(path || '').replace(/^\/+/, '');
  const url = SITE.BASE_URL + '//' + clean;
  const html = await fetchText(url, options);
  if (html) return html;
  // Repli : si le site normalise un jour le chemin, repasser en forme
  // canonique (avec le cookie, si configuré).
  return await fetchText(SITE.BASE_URL + path, options);
}

/**
 * GET texte (page RSC, sitemap). Le corps peut être tronqué à 1 Mo par le
 * runtime : on renvoie le préfixe, suffisant pour le payload RSC.
 * @returns {Promise<string|null>}
 */
export async function fetchText(url, options = {}) {
  const { retries = 1 } = options;
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const r = await request(url, {
        accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        referer: options.referer,
        timeout: options.timeout || TIMEOUTS.PAGE,
        signal: options.signal,
      });
      if (!r) return null;
      if (!r.ok) {
        console.log(`[DessinAnime] HTTP ${r.status} ${url}`);
        return null;
      }
      return r.text;
    } catch (e) {
      if (isChallengeError(e) || isAborted(options.signal || _currentSignal)) throw e;
      lastErr = e;
      if (attempt < retries) await sleep(400);
    }
  }
  console.log(`[DessinAnime] fetch failed ${url}: ${lastErr && lastErr.message}`);
  return null;
}

/**
 * GET JSON (`/api/search`, `/api/catalogue`, `/api/stream`).
 * @returns {Promise<any|null>}
 */
export async function fetchJson(url, options = {}) {
  const { retries = 1 } = options;
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const r = await request(url, {
        accept: 'application/json, text/plain, */*',
        referer: options.referer || SITE.BASE_URL + '/',
        timeout: options.timeout || TIMEOUTS.SEARCH,
        signal: options.signal,
      });
      if (!r) return null;
      // 400/404 portent un JSON {error:"…"} utile pour le diagnostic.
      const body = r.text ? r.text.trim() : '';
      if (!body) return null;
      if (body[0] !== '{' && body[0] !== '[') return null;
      try {
        return JSON.parse(body);
      } catch (e) {
        return null;
      }
    } catch (e) {
      if (isChallengeError(e) || isAborted(options.signal || _currentSignal)) throw e;
      lastErr = e;
      if (attempt < retries) await sleep(400);
    }
  }
  console.log(`[DessinAnime] json failed ${url}: ${lastErr && lastErr.message}`);
  return null;
}
