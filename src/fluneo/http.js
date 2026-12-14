/**
 * HTTP Fluneo (myfluneo.eu)
 *
 * Deux voies d'accès, essayées dans cet ordre :
 *  1. fetch direct avec le cookie `cf_clearance` fourni par l'utilisateur
 *     (réglages Fluneo). Seul cas où le direct peut marcher ; sinon Cloudflare
 *     renvoie un 403 `cf-mitigated: challenge` et on ne réessaie plus.
 *  2. lecteur web (r.jina.ai par défaut) : il exécute le JS du navigateur et
 *     renvoie le HTML rendu (en-tête `X-Return-Format: html`). C'est la seule
 *     voie qui fonctionne sans cookie, car TOUT myfluneo.eu est protégé
 *     (y compris robots.txt, /_next/static et /storage).
 *
 * Le lecteur rend un HTML complet ; le payload RSC (Next) y est présent dans
 * les scripts `self.__next_f.push`. Le runtime coupe le corps à 1 MiB : pour
 * les longues séries c'est suffisant, l'épisode demandé étant rendu en tête.
 */

import { isAborted, getScraperSettings } from '../utils/resolvers.js';
import { SITE, TIMEOUTS, LIMITS, USER_AGENT, READER } from './config.js';

let _currentSignal = null;
export function setCurrentSignal(signal) { _currentSignal = signal; }

/** Etat par exécution (un contexte QuickJS frais par getStreams). */
let allPathsFailed = false;   // direct ET lecteur ont échoué
let directBlocked = false;    // le direct a reçu un challenge Cloudflare
let readerBroken = false;     // le lecteur a renvoyé une erreur définitive
let lastError = null;

export function isCfBlocked() { return allPathsFailed; }
export function resetCfState() {
  allPathsFailed = false;
  directBlocked = false;
  readerBroken = false;
  lastError = null;
}

/** Cache mémoire. */
const pageCache = new Map();

/** Single-flight : deux fetch identiques concurrents = une seule requête. */
const inflight = new Map();

function cacheGet(url) {
  const e = pageCache.get(url);
  if (!e) return undefined;
  if (Date.now() - e.ts > 300000) { pageCache.delete(url); return undefined; }
  return e.text;
}

function cacheSet(url, text) {
  if (pageCache.size >= LIMITS.MAX_PAGE_CACHE) {
    let oldest = null, ts = Infinity;
    for (const [k, v] of pageCache) if (v.ts < ts) { ts = v.ts; oldest = k; }
    if (oldest) pageCache.delete(oldest);
  }
  pageCache.set(url, { text, ts: Date.now() });
}

/* ─────────────────────────── Réglages ─────────────────────────── */

function settings() {
  try { return getScraperSettings() || {}; } catch (e) { return {}; }
}

function directCookie() {
  const s = settings();
  let cookie = String(s.cfClearance || s.cookie || '').trim();
  if (cookie && cookie.indexOf('=') === -1) cookie = 'cf_clearance=' + cookie;
  return cookie;
}

export function hasCookie() {
  return !!directCookie();
}

function readerEnabled() {
  if (READER.ENABLED === false) return false;
  const s = settings();
  // toggle NuvioMobile : par défaut activé ; seule la valeur explicite false coupe.
  if (s.reader === false || s.reader === 'false' || s.reader === 'off') return false;
  return true;
}

function readerBase() {
  const s = settings();
  const custom = String(s.readerBase || '').trim();
  return custom || READER.BASE;
}

function readerKey() {
  const s = settings();
  return String(s.readerKey || '').trim();
}

/* ─────────────────────────── Requêtes ─────────────────────────── */

function buildDirectHeaders() {
  const s = settings();
  const ua = (s.userAgent && String(s.userAgent).trim()) || USER_AGENT;
  const headers = {
    'User-Agent': ua,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Upgrade-Insecure-Requests': '1',
    'Cache-Control': 'max-age=300, max-stale=300',
  };
  const cookie = directCookie();
  if (cookie) headers['Cookie'] = cookie;
  return headers;
}

function looksChallenged(status, text) {
  if (status !== 403 && status !== 503) return false;
  if (!text) return true;
  return /Just a moment|Un instant|cf-mitigated|challenge-platform|Attention Required|Checking your browser/i.test(text);
}

function looksReaderError(text) {
  if (!text) return true;
  if (/^Sorry, you have been blocked/im.test(text)) return true;
  if (/^Title:\s/m.test(text) && !/<html/i.test(text)) return true; // markdown au lieu de HTML
  if (!/<html|<!doctype|<head|<body/i.test(text)) return true;
  return false;
}

function fetchWithSignal(url, opts, ms, signal) {
  const o = Object.assign({}, opts);
  if (signal) {
    o.signal = signal;
  } else if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function' && ms > 0) {
    o.signal = AbortSignal.timeout(ms);
  }
  return fetch(url, o);
}

async function tryDirect(url, signal) {
  const headers = buildDirectHeaders();
  const res = await fetchWithSignal(url, { headers, redirect: 'follow' }, TIMEOUTS.PAGE, signal);
  if (!res) throw new Error('HTTP no-response');
  let text = '';
  try { text = await res.text(); } catch (e) { text = ''; }
  if (looksChallenged(res.status, text)) {
    const err = new Error('Cloudflare challenge (' + res.status + ')');
    err.isChallenge = true;
    throw err;
  }
  if (!res.ok) throw new Error('HTTP ' + res.status);
  if (!text) throw new Error('corps vide');
  return text;
}

async function tryReader(url, signal) {
  const base = readerBase();
  const target = base.indexOf('{url}') !== -1
    ? base.replace('{url}', encodeURIComponent(url))
    : (base.slice(-1) === '/' ? base + url : base + '/' + url);
  const headers = {
    'Accept': 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    'X-Return-Format': 'html',
  };
  const key = readerKey();
  if (key) headers['Authorization'] = 'Bearer ' + key;

  const res = await fetchWithSignal(target, { headers, redirect: 'follow' }, TIMEOUTS.READER, signal);
  if (!res) throw new Error('lecteur: pas de réponse');
  let text = '';
  try { text = await res.text(); } catch (e) { text = ''; }
  if (res.status === 401 || res.status === 402 || res.status === 403 || res.status === 429 || res.status === 451) {
    readerBroken = true;
    throw new Error('lecteur HTTP ' + res.status + ' (quota/clé ?)');
  }
  if (!res.ok) throw new Error('lecteur HTTP ' + res.status);
  if (looksReaderError(text)) throw new Error('lecteur: réponse inutilisable');
  return text;
}

async function loadPage(url, options, signal) {
  // 1. Direct (uniquement si l'utilisateur a fourni un cookie ; sinon le
  //    challenge Cloudflare est certain et coûte 1,5 s pour rien).
  if (!directBlocked && hasCookie()) {
    try {
      const text = await tryDirect(url, signal);
      cacheSet(url, text);
      return text;
    } catch (e) {
      if (isAborted(signal)) throw e;
      lastError = e && e.message;
      if (e && e.isChallenge) directBlocked = true;
    }
  }

  // 2. Lecteur web.
  if (!readerBroken && readerEnabled()) {
    try {
      const text = await tryReader(url, signal);
      cacheSet(url, text);
      return text;
    } catch (e) {
      if (isAborted(signal)) throw e;
      lastError = e && e.message;
      if (!/^lecteur HTTP (401|402|403|429|451)/.test(String(e && e.message))) {
        // Erreur transitoire du lecteur : on n'empoisonne pas le circuit.
      }
    }
  }

  allPathsFailed = true;
  const detail = lastError ? ' (' + lastError + ')' : '';
  const e = new Error(
    'myfluneo.eu inaccessible' + detail +
    (hasCookie() ? ' — cookie cf_clearance refusé (IP/UA différent ?)' :
      ' — activez le lecteur web ou ajoutez un cookie cf_clearance dans les réglages Fluneo')
  );
  e.isChallenge = true;
  throw e;
}

/**
 * GET d'une page du site (direct puis lecteur web). Le corps peut être tronqué
 * à 1 MiB par le runtime : l'épisode demandé est en tête du payload.
 */
export async function fetchHtml(url, options = {}) {
  const signal = options.signal || _currentSignal;
  if (isAborted(signal)) throw new Error('AbortError: Request aborted');
  if (allPathsFailed) throw new Error('myfluneo.eu inaccessible (circuit ouvert)');

  const cached = cacheGet(url);
  if (cached !== undefined) return cached;
  if (inflight.has(url)) return inflight.get(url);

  const pending = loadPage(url, options, signal);
  inflight.set(url, pending);
  try {
    return await pending;
  } finally {
    inflight.delete(url);
  }
}

/** Alias historique. */
export const fetchHtmlPartial = fetchHtml;

export { SITE };
