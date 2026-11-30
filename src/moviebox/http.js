/**
 * Couche HTTP Moviebox : signatures de l'API mobile + BFF web.
 *
 * Deux surfaces très différentes :
 *  - API mobile (`MOBILE_HOSTS`) : requêtes signées (HMAC-MD5), token Bearer
 *    obligatoire, seule à savoir chercher un titre ;
 *  - BFF web (`H5_BASE`) : pas de signature, mais un Referer du domaine
 *    player est nécessaire pour que `/subject/play` renvoie des flux.
 */

import { safeFetch, isAborted } from '../utils/resolvers.js';
import {
    MOBILE_HOSTS,
    H5_BASE,
    SITE_HOST,
    SITE_ORIGIN,
    MOBILE_SECRET_B64,
    MOBILE_UA,
    MOBILE_VERSION_NAME,
    MOBILE_VERSION_CODE,
    WEB_UA,
    REQUEST_LANG,
    JSON_ACCEPT,
    JSON_CT,
    JSON_CT_CHARSET,
} from './config.js';

// ─── Crypto ──────────────────────────────────────────────────────────────────
// Node (tests locaux) : `crypto`. QuickJS : `crypto-js` (global injecté).
let _nodeCrypto = null;
try { _nodeCrypto = require('crypto'); } catch (_) { _nodeCrypto = null; }

let _cjs = undefined;
function cryptoJs() {
    if (_cjs !== undefined) return _cjs;
    _cjs = null;
    try {
        if (typeof CryptoJS !== 'undefined' && CryptoJS) { _cjs = CryptoJS; return _cjs; }
    } catch (_) {}
    try { _cjs = require('crypto-js'); } catch (_) { _cjs = null; }
    return _cjs;
}

/** Longueur en OCTETS UTF-8 (sans TextEncoder, absent de NuvioTV). */
function utf8Length(str) {
    let n = 0;
    for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        if (c < 0x80) n += 1;
        else if (c < 0x800) n += 2;
        else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++; }
        else n += 3;
    }
    return n;
}

function md5Hex(str) {
    if (_nodeCrypto) return _nodeCrypto.createHash('md5').update(str, 'utf8').digest('hex');
    const C = cryptoJs();
    if (!C) throw new Error('CryptoJS indisponible (MD5)');
    return C.MD5(str).toString();
}

function hmacMd5Base64(message) {
    const secretB64 = MOBILE_SECRET_B64;
    if (_nodeCrypto) {
        const key = Buffer.from(secretB64, 'base64');
        return _nodeCrypto.createHmac('md5', key).update(message, 'utf8').digest('base64');
    }
    const C = cryptoJs();
    if (!C) throw new Error('CryptoJS indisponible (HMAC-MD5)');
    const key = C.enc.Base64.parse(secretB64);
    return C.enc.Base64.stringify(C.HmacMD5(message, key));
}

/** `X-Client-Token` : epoch ms + md5 de son inverse. */
function clientToken(ts) {
    const raw = String(ts);
    const reversed = raw.split('').reverse().join('');
    return `${raw},${md5Hex(reversed)}`;
}

/**
 * Canonical string de la signature mobile :
 * METHOD\nAccept\nContent-Type\nbodyLength\ntimestamp\nbodyMd5\npath?sortedQuery
 * (valeurs NON url-encodées, comme le client Android).
 */
function canonicalString(method, accept, contentType, path, queryPairs, body, ts) {
    const sorted = queryPairs
        .slice()
        .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
    const qs = sorted.map(([k, v]) => `${k}=${v}`).join('&');
    const canonicalUrl = qs ? `${path}?${qs}` : path;
    const bodyMd5 = body !== null ? md5Hex(body) : '';
    const bodyLen = body !== null ? String(utf8Length(body)) : '';
    return [method.toUpperCase(), accept, contentType, bodyLen, String(ts), bodyMd5, canonicalUrl].join('\n');
}

/**
 * Lecture d'un header de réponse, quel que soit le runtime : objet `Headers`
 * (Node / mobile), dictionnaire simple (bridge TV) ou clés capitalisées.
 */
function readHeader(headers, name) {
    if (!headers) return null;
    const lower = name.toLowerCase();
    try {
        if (typeof headers.get === 'function') {
            const v = headers.get(name);
            if (v) return v;
        }
    } catch (_) {}
    if (headers[lower] !== undefined) return headers[lower];
    if (headers[name] !== undefined) return headers[name];
    const cap = lower.replace(/(^|-)([a-z])/g, (_, p, c) => p + c.toUpperCase());
    if (headers[cap] !== undefined) return headers[cap];
    try {
        for (const k of Object.keys(headers)) {
            if (String(k).toLowerCase() === lower) return headers[k];
        }
    } catch (_) {}
    return null;
}

/** Token JWT renvoyé par l'API dans le header `x-user`. */
function tokenFromResponse(res) {
    try {
        const raw = readHeader(res && res.headers, 'x-user');
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && parsed.token ? parsed.token : null;
    } catch (_) {
        return null;
    }
}

// ─── Requête signée (API mobile) ─────────────────────────────────────────────

async function mobileRequest(host, path, { method = 'GET', params = null, body = null, token = null, signal = null } = {}) {
    if (isAborted(signal)) throw new Error('AbortError');

    const pairs = Object.entries(params || {}).filter(([, v]) => v !== undefined && v !== null);
    const encodedQs = pairs.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`).join('&');
    const url = `${host}${path}${encodedQs ? `?${encodedQs}` : ''}`;

    const bodyStr = body !== null ? JSON.stringify(body) : null;
    const accept = JSON_ACCEPT;
    const contentType = bodyStr !== null ? JSON_CT_CHARSET : JSON_CT;
    const ts = Date.now();
    const signature = `${ts}|2|${hmacMd5Base64(canonicalString(method, accept, contentType, path, pairs, bodyStr, ts))}`;

    const headers = {
        'User-Agent': MOBILE_UA,
        Accept: accept,
        'Content-Type': contentType,
        'X-Client-Token': clientToken(ts),
        'x-tr-signature': signature,
        'X-Client-Info': JSON.stringify({
            package_name: 'com.community.oneroom',
            version_name: MOBILE_VERSION_NAME,
            version_code: MOBILE_VERSION_CODE,
            os: 'android',
            os_version: '13',
            install_ch: 'ps',
            device_id: 'a1b2c3d4e5f60718293a4b5c6d7e8f90',
            install_store: 'ps',
            gaid: '1b2212c1-dadf-43c3-a0c8-bd6ce48ae22d',
            brand: 'Redmi',
            model: '23078RKD5C',
            system_language: 'en',
            net: 'NETWORK_WIFI',
            region: 'US',
            timezone: 'America/New_York',
            sp_code: '40401',
            'X-Play-Mode': '2',
        }),
        'X-Client-Status': '0',
        'X-Play-Mode': '2',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await safeFetch(url, {
        method,
        headers,
        body: bodyStr || undefined,
        signal: signal || undefined,
        timeout: 12000,
    });
    if (!res) return { status: 0, token: null, json: null };
    let json = null;
    try { json = await res.json(); } catch (_) { json = null; }
    return { status: res.status, token: tokenFromResponse(res), json };
}

// ─── Token invité (une fois par exécution) ───────────────────────────────────

let _token = null;
let _tokenAt = 0;
let _hostIdx = 0;
const TOKEN_TTL_MS = 10 * 60 * 1000;

/** Token Bearer invité ; rafraîchi automatiquement à l'expiration. */
export async function getToken(signal = null, force = false) {
    if (!force && _token && Date.now() - _tokenAt < TOKEN_TTL_MS) return _token;
    for (let i = 0; i < MOBILE_HOSTS.length; i++) {
        if (isAborted(signal)) return _token;
        const host = MOBILE_HOSTS[(_hostIdx + i) % MOBILE_HOSTS.length];
        try {
            const r = await mobileRequest(host, '/wefeed-mobile-bff/tab-operating', {
                params: { page: 1, tabId: 0, version: '' },
                signal,
            });
            if (r.token) {
                _hostIdx = (_hostIdx + i) % MOBILE_HOSTS.length;
                _token = r.token;
                _tokenAt = Date.now();
                console.log('[MovieBox] token invité obtenu');
                return _token;
            }
            console.log(`[MovieBox] token absent (${host} → ${r.status})`);
        } catch (e) {
            if (String(e && e.message).includes('AbortError')) throw e;
            console.log(`[MovieBox] token échec ${host}: ${e?.message}`);
        }
    }
    return _token;
}

/** Recherche signée (la seule voie de recherche qui fonctionne). */
export async function searchSubjects(keyword, { page = 1, perPage = 12, subjectType = 0, signal = null } = {}) {
    const token = await getToken(signal);
    if (!token) return [];
    const body = { keyword, page, perPage, subjectType };
    for (let i = 0; i < MOBILE_HOSTS.length; i++) {
        const host = MOBILE_HOSTS[(_hostIdx + i) % MOBILE_HOSTS.length];
        try {
            const r = await mobileRequest(host, '/wefeed-mobile-bff/subject-api/search', {
                method: 'POST', body, token, signal,
            });
            if (r.status === 200 && r.json && r.json.data) {
                return r.json.data.items || [];
            }
            if (r.status === 407 || r.status === 441) {
                // Signature / token refusés : on rafraîchit une fois puis on
                // laisse le pool suivant tenter sa chance.
                const fresh = await getToken(signal, true);
                if (fresh && fresh !== token) {
                    const retry = await mobileRequest(host, '/wefeed-mobile-bff/subject-api/search', {
                        method: 'POST', body, token: fresh, signal,
                    });
                    if (retry.status === 200 && retry.json && retry.json.data) {
                        return retry.json.data.items || [];
                    }
                }
            }
        } catch (e) {
            if (String(e && e.message).includes('AbortError')) throw e;
            console.log(`[MovieBox] recherche ${host}: ${e?.message}`);
        }
    }
    return [];
}

// ─── API mobile : fiche, saisons, lecture ───────────────────────────────────
// Repli indispensable : beaucoup de fiches « Version française » visibles
// dans la recherche n'existent PAS côté BFF web (404 `subject not found`) et
// ne sont lisibles que par l'API mobile.

async function mobileGet(host, path, params, token, signal) {
    const r = await mobileRequest(host, path, { params, token, signal });
    if (r.status === 200 && r.json && r.json.data) return r.json.data;
    return null;
}

async function withFirstHost(fn, signal) {
    for (let i = 0; i < MOBILE_HOSTS.length; i++) {
        if (isAborted(signal)) return null;
        const host = MOBILE_HOSTS[(_hostIdx + i) % MOBILE_HOSTS.length];
        try {
            const data = await fn(host);
            if (data) { _hostIdx = (_hostIdx + i) % MOBILE_HOSTS.length; return data; }
        } catch (e) {
            if (String(e && e.message).includes('AbortError')) throw e;
        }
    }
    return null;
}

/** Fiche mobile (pistes `dubs` incluses). */
export async function getMobileSubject(subjectId, { signal = null } = {}) {
    const token = await getToken(signal);
    if (!token) return null;
    return withFirstHost((host) => mobileGet(host, '/wefeed-mobile-bff/subject-api/get', { subjectId }, token, signal), signal);
}

/** Saisons/épisodes réels d'une fiche mobile. */
export async function getMobileSeasons(subjectId, { signal = null } = {}) {
    const token = await getToken(signal);
    if (!token) return null;
    return withFirstHost((host) => mobileGet(host, '/wefeed-mobile-bff/subject-api/season-info', { subjectId }, token, signal), signal);
}

/** Flux d'un épisode via l'API mobile (aucun Referer requis). */
export async function getMobilePlay({ subjectId, se, ep }, { signal = null } = {}) {
    const token = await getToken(signal);
    if (!token) return null;
    return withFirstHost((host) => mobileGet(host, '/wefeed-mobile-bff/subject-api/play-info', { subjectId, se, ep }, token, signal), signal);
}

// ─── BFF web ────────────────────────────────────────────────────────────────

let _playerDomain = null;

function webHeaders(referer, token) {
    const h = {
        'User-Agent': WEB_UA,
        Accept: JSON_ACCEPT,
        'X-Client-Info': JSON.stringify({ timezone: 'Europe/Paris' }),
        'X-Request-Lang': REQUEST_LANG,
        Referer: referer || `${SITE_ORIGIN}/`,
        Origin: SITE_ORIGIN,
    };
    if (token) h.Authorization = `Bearer ${token}`;
    return h;
}

async function webGet(path, { token = null, referer = null, signal = null } = {}) {
    if (isAborted(signal)) throw new Error('AbortError');
    const res = await safeFetch(`${H5_BASE}${path}`, {
        headers: webHeaders(referer, token),
        signal: signal || undefined,
        timeout: 12000,
    });
    if (!res) return { status: 0, json: null, token: null };
    let json = null;
    try { json = await res.json(); } catch (_) {}
    return { status: res.status, json, token: tokenFromResponse(res) };
}

/** Domaine du player : sert de Referer à `/subject/play` (sinon 0 flux). */
export async function getPlayerDomain(token, signal = null) {
    if (_playerDomain) return _playerDomain;
    try {
        const r = await webGet('/media-player/get-domain', { token, signal });
        const d = r.json && r.json.data;
        if (typeof d === 'string' && /^https?:\/\//.test(d)) {
            _playerDomain = d.replace(/\/+$/, '');
            return _playerDomain;
        }
    } catch (e) {
        if (String(e && e.message).includes('AbortError')) throw e;
    }
    return SITE_ORIGIN;
}

/** HTML brut via le BFF web (pages SSR du site). */
function webHtmlHeaders() {
    return { 'User-Agent': WEB_UA, Accept: 'text/html,application/xhtml+xml' };
}

/**
 * HTML brut d'une page SSR.
 *
 * `safeFetch` refuse volontairement les corps HTML tronqués (un parse cheerio
 * partiel est pire que rien) — mais ici on lit des liens et un payload JSON
 * situés **avant** la coupure à 1 Mo. D'où le repli `fetch` qui accepte le
 * texte partiel : `/fr/web/midnight` (1,24 Mo) reste ainsi exploitable.
 */
async function webGetHtml(path, { signal = null } = {}) {
    if (isAborted(signal)) throw new Error('AbortError');
    const url = `${SITE_ORIGIN}${path}`;
    const res = await safeFetch(url, {
        headers: webHtmlHeaders(),
        signal: signal || undefined,
        timeout: 15000,
    });
    if (res && res.ok) {
        try {
            const html = await res.text();
            if (html) return html;
        } catch (_) {}
    }
    if (isAborted(signal)) throw new Error('AbortError');
    const abort = typeof AbortSignal !== 'undefined' && AbortSignal.timeout
        ? AbortSignal.timeout(15000)
        : (signal || undefined);
    try {
        const raw = await fetch(url, { headers: webHtmlHeaders(), redirect: 'follow', signal: abort });
        if (!raw || !raw.ok) return null;
        const text = await raw.text();
        return text || null;
    } catch (e) {
        if (String(e && e.message).includes('AbortError')) throw e;
        return null;
    }
}

/**
 * Pages listing SSR du site. Chacune expose un payload Nuxt (`__NUXT_DATA__`,
 * format devalue) listant les fiches avec leur titre exact, et des liens
 * `/detail/<slug>` en repli. On les agrège pour retrouver une fiche que la
 * recherche ne renvoie pas.
 *
 * `/fr/web/midnight` pèse 1,24 Mo (page refusée par `safeFetch`), mais ses 328
 * fiches et son payload tiennent sous 780 Ko → lues via le repli tolérant.
 */
const WEB_CATALOG_PATHS = [
    '/fr/web/movie',
    '/fr/web/tv-series',
    '/fr/web/animated-series',
    '/fr/web/film',
    '/fr/web/midnight',
    // Routes secondaires : chacune recoupe partiellement les précédentes mais
    // apporte des fiches absentes (mesuré : +20 upcoming, +18 classement,
    // +93 via les listings `/newWeb/*`, qui diffèrent des `/fr/web/*`).
    '/fr/upcoming',
    '/fr/ranking-list',
    '/newWeb/tv-series',
    '/newWeb/animated-series',
    '/newWeb/film',
];

// Un slug web = titre lisible + suffixe base62 (`-eJtQlwysSv4`).
const SLUG_RE = /^[A-Za-z0-9][A-Za-z0-9-]{11,}$/;

/**
 * Payload Nuxt (devalue) : tableau plat où les objets référencent leurs valeurs
 * par index. On récupère les objets portant `title` ET `detailPath` — ceux des
 * schémas ont des index de formes, donc on valide les deux résolutions.
 */
function catalogFromPayload(html, out) {
    const start = html.indexOf('__NUXT_DATA__');
    if (start === -1) return;
    const open = html.indexOf('>', start);
    const close = html.indexOf('</script>', open + 1);
    if (open === -1 || close === -1) return;
    let arr;
    try {
        arr = JSON.parse(html.slice(open + 1, close));
    } catch (_) {
        return;
    }
    if (!Array.isArray(arr)) return;
    for (let i = 0; i < arr.length; i++) {
        const el = arr[i];
        if (!el || typeof el !== 'object' || Array.isArray(el)) continue;
        const ti = el.title;
        const di = el.detailPath;
        if (typeof ti !== 'number' || typeof di !== 'number') continue;
        const title = arr[ti];
        const slug = arr[di];
        if (typeof title !== 'string' || typeof slug !== 'string') continue;
        if (!SLUG_RE.test(slug)) continue;
        addCatalogEntry(out, slug, title);
    }
}

/** Repli : liens `/detail/<slug>` du HTML (payload illisible ou absent). */
function catalogFromLinks(html, out) {
    const re = /\/detail\/([A-Za-z0-9][A-Za-z0-9-]*)/g;
    let m;
    while ((m = re.exec(html)) !== null) {
        const slug = m[1];
        // Ignore les liens tronqués (coupe juste après le tiret) et les slugs
        // sans suffixe d'identifiant.
        if (slug.length < 12 || slug.endsWith('-') || !slug.includes('-')) continue;
        addCatalogEntry(out, slug, null);
    }
}

function addCatalogEntry(out, slug, title) {
    const clean = title ? String(title).trim() : '';
    const prev = out.get(slug);
    // Le payload expose parfois le même slug plusieurs fois (bannière + grille) :
    // on garde le premier titre non vide.
    if (prev && (prev.title || !clean)) return;
    out.set(slug, { slug, title: clean });
}

let _webCatalog = null;

/**
 * Index du catalogue web : `[{ slug, title }]` (mémoïsé pour l'exécution en
 * cours). Coût : 5 pages SSR (~3,7 Mo réseau, ~1,2 Mo analysés) — à n'appeler
 * qu'en dernier recours, quand aucune fiche du site n'est lisible.
 */
export async function getWebCatalog({ signal = null } = {}) {
    if (_webCatalog) return _webCatalog;
    const out = new Map();
    // En parallèle : 10 pages séquentielles coûteraient ~5 s de réseau à elles
    // seules. `allSettled` tolère les pages en échec sans perdre les autres.
    const results = await Promise.allSettled(
        WEB_CATALOG_PATHS.map((path) => webGetHtml(path, { signal }))
    );
    for (const res of results) {
        if (res.status === 'rejected') {
            if (String(res.reason && res.reason.message).includes('AbortError')) throw res.reason;
            continue;
        }
        const html = res.value;
        if (!html) continue;
        catalogFromPayload(html, out);
        catalogFromLinks(html, out);
    }
    _webCatalog = Array.from(out.values());
    console.log(`[MovieBox] index web: ${_webCatalog.length} fiches`);
    return _webCatalog;
}

/** Fiche complète (pistes audio, saisons, sous-titres). */
export async function getDetail(detailPath, { token = null, signal = null } = {}) {
    const r = await webGet(`/detail?detailPath=${encodeURIComponent(detailPath)}`, { token, signal });
    const data = r.json && r.json.data;
    return data ? { data, token: r.token || token } : null;
}

/**
 * Flux d'un épisode. `se=0&ep=0` = film (avec `ep=1` le serveur renvoie
 * `hasResource:false` — cause n°1 des flux vides).
 */
export async function getPlay({ detailPath, subjectId, se, ep }, { token = null, signal = null } = {}) {
    const domain = await getPlayerDomain(token, signal);
    const referer = `${domain}/spa/videoPlayPage/movies/${detailPath}` +
        `?id=${subjectId}&type=/movie/detail&detailSe=${se}&detailEp=${ep}&lang=${REQUEST_LANG}`;
    const qs = `subjectId=${encodeURIComponent(subjectId)}&se=${se}&ep=${ep}` +
        `&detailPath=${encodeURIComponent(detailPath)}&host=${SITE_HOST}`;
    const r = await webGet(`/subject/play?${qs}`, { token, referer, signal });
    return (r.json && r.json.data) || null;
}
