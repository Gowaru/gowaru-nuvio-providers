/**
 * Jetanimes embed resolver (hdsplay* / secured.lol).
 *
 * Two player families are supported:
 *
 * 1. VidHide (hdsplay.xyz/v/{code}): page with a p.a.c.k.e.r-obfuscated
 *    script containing `var links={"hls2":"https://…/master.m3u8…"}`.
 *    Unpacking is pure JS (no crypto) — works on NuvioTV and NuvioMobile.
 *
 * 2. Byse frontend (hdsplay2.xyz/e/{code}):
 *    - GET  /api/videos/{code}/embed/details   → title (VF / VOSTFR marker)
 *    - GET  /api/videos/{code}/embed/settings  → captcha_required
 *    - POST /api/videos/{code}/embed/captcha   → custom proof-of-work challenge
 *    - POST /api/videos/{code}/embed/captcha/verify → captcha token
 *    - POST /api/videos/{code}/embed/playback  → AES-256-GCM encrypted payload
 *      (key_parts + version, decrypted via AES-CTR through AES-ECB as before)
 *    The player API requires browser-like headers (Origin, Referer,
 *    sec-fetch-*) and the X-Embed-* headers; without them it answers 405.
 *    Legacy endpoint /api/videos/{code} is kept as fallback.
 */

import { aesCtrDecryptViaEcb, USER_AGENT } from '../utils/resolvers.js';

const PLAYER_HOSTS = ['hdsplay', 'secured.lol', 'sentinel', 'bysedikamoum', 'bxpway'];

/** Tests whether a URL points to a hdsplay/Byse player (direct or shortener). */
export function isByseUrl(url) {
    const u = String(url || '').toLowerCase();
    return PLAYER_HOSTS.some((h) => u.includes(h));
}

/** Decode base64url → Uint8Array (atob is polyfilled on both runtimes). */
function b64urlToBytes(s) {
    let t = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (t.length % 4 !== 0) t += '=';
    const bin = atob(t);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
}

// ─── VidHide branch: p.a.c.k.e.r unpacking ──────────────────────────────────

/** Minimal JS unescape (\' \" \\ \/ \n \t \r \xNN \uNNNN). */
function jsUnescape(s) {
    return String(s).replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (m, g) => {
        if (g[0] === 'u' || g[0] === 'x') return String.fromCharCode(parseInt(g.slice(1), 16));
        if (g === 'n') return '\n';
        if (g === 't') return '\t';
        if (g === 'r') return '\r';
        return g;
    });
}

/** Extracts and unpacks a p.a.c.k.e.r script from a player page. */
export function unpackPlayerScript(html) {
    if (!html || html.indexOf('eval(function(') === -1) return null;
    const m = /eval\(function\(p,a,c,k,e,[a-z,]*\)\{[\s\S]{0,2500}?\}\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*'((?:[^'\\]|\\.)*)'\.split\('\|'\)/.exec(html);
    if (!m) return null;
    const p = jsUnescape(m[1]);
    const radix = parseInt(m[2], 10);
    const count = parseInt(m[3], 10);
    const dict = jsUnescape(m[4]).split('|');
    if (!p || !dict.length || count !== dict.length) return null;
    return p.replace(/\b\w+\b/g, (w) => {
        const idx = parseInt(w, radix);
        return (idx < count && dict[idx]) ? dict[idx] : w;
    });
}

/** Extracts HLS links from unpacked player code (prefers master.m3u8). */
function extractHlsLinks(code) {
    const out = [];
    const seen = new Set();
    const re = /"(hls[0-9])"\s*:\s*"([^"]+)"/g;
    let m;
    while ((m = re.exec(code)) !== null) {
        const u = m[2].replace(/\\\//g, '/');
        if (seen.has(u)) continue;
        seen.add(u);
        out.push({ url: u, label: m[1] });
    }
    if (!out.length) {
        const r2 = /https?:\/\/[^"'\s]+\.m3u8[^"'\s]*/g;
        while ((m = r2.exec(code)) !== null) {
            if (!seen.has(m[0])) { seen.add(m[0]); out.push({ url: m[0], label: '' }); }
        }
    }
    return out;
}

function pickBest(list) {
    const score = (x) => {
        let s = /m3u8/i.test(x.url) ? 1000 : 0;
        if (x.label === 'hls2') s += 50; // proven master.m3u8 (hls3 = mirror .txt)
        return s;
    };
    list.sort((a, b) => score(b) - score(a));
    return list[0] || null;
}

/** Detect language marker in a player title (VF vs VOSTFR). */
function isVfTitle(title) {
    const t = String(title || '');
    if (!t) return false;
    if (/VOSTFR/i.test(t) && !/\((?:VF|VFF|VFQ)\)|\bVF\b(?!\s*et\b)/i.test(t)) return false;
    return /\((?:VF|VFF|VFQ)\)|\bVF\b/i.test(t) && !/VF\s*et\s*VOSTFR/i.test(t);
}

// ─── Legacy Byse branch: AES-256-GCM ────────────────────────────────────────

/** Selects key parts according to `version` (table: n → [n, 31-n], 1-based). */
function selectKeyParts(playback) {
    const parts = Array.isArray(playback.key_parts) ? playback.key_parts : [];
    const n = parseInt(playback.version, 10);
    if (!Number.isFinite(n)) return parts;
    const a = n;
    const b = 31 - n;
    if (a < 1 || b < 1 || a > parts.length || b > parts.length) return parts;
    return [parts[a - 1], parts[b - 1]];
}

function concatBytes(arrays) {
    const total = arrays.reduce((s, a) => s + a.length, 0);
    const out = new Uint8Array(total);
    let o = 0;
    for (const a of arrays) { out.set(a, o); o += a.length; }
    return out;
}

function buildKeyBytes(playback) {
    const selected = selectKeyParts(playback);
    if (!selected.length) throw new Error('Byse: no key parts');
    return concatBytes(selected.map(b64urlToBytes));
}

/** CTR counter equivalent to GCM: IV (12B) || 0x00000002 (big-endian). */
function gcmCtrBlock(ivBytes) {
    if (ivBytes.length !== 12) throw new Error(`Byse: IV ${ivBytes.length}B (12 expected)`);
    const block = new Uint8Array(16);
    block.set(ivBytes, 0);
    block[12] = 0; block[13] = 0; block[14] = 0; block[15] = 2;
    return block;
}

/**
 * Decrypts the Byse payload (AES-GCM → CTR equivalent).
 * CTR is rebuilt from AES-ECB, available on both runtimes.
 */
function decryptPayload(keyBytes, ivBytes, ctBytes) {
    return aesCtrDecryptViaEcb(keyBytes, gcmCtrBlock(ivBytes), ctBytes, { counterStart: 2 });
}

/** NuvioTV has no TextDecoder — manual UTF-8 decoding. */
function bytesToUtf8(bytes) {
    if (typeof TextDecoder !== 'undefined') return new TextDecoder().decode(bytes);
    let out = '';
    const CH = 4096;
    for (let i = 0; i < bytes.length; i += CH) {
        out += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    }
    return out;
}

/** Decrypts a playback object and returns the best HLS/MP4 source. */
function sourceFromPlayback(playback, title) {
    if (!playback || !playback.iv || !playback.payload) return null;
    if (String(playback.algorithm || 'AES-GCM').toUpperCase().indexOf('GCM') === -1) return null;
    let plainBytes;
    try {
        const keyBytes = buildKeyBytes(playback);
        const ivBytes = b64urlToBytes(playback.iv);
        const payloadBytes = b64urlToBytes(playback.payload);
        if (payloadBytes.length <= 16) return null;
        const ctBytes = payloadBytes.subarray(0, payloadBytes.length - 16);
        plainBytes = decryptPayload(keyBytes, ivBytes, ctBytes);
    } catch (e) {
        return null;
    }
    let plain;
    try { plain = bytesToUtf8(plainBytes); } catch (e) { return null; }
    let sources;
    try { sources = JSON.parse(plain).sources; } catch (e) { return null; }
    if (!Array.isArray(sources) || !sources.length) return null;
    const valid = sources.filter((s) => s && typeof s.url === 'string' && /^https?:\/\//i.test(s.url));
    if (!valid.length) return null;
    const score = (s) => {
        const lbl = String(s.label || s.quality || '').toLowerCase();
        const mime = String(s.mime_type || '').toLowerCase();
        const mm = /(\d{3,4})/.exec(lbl);
        let sc = mm ? parseInt(mm[1], 10) : 0;
        if (mime.includes('mpegurl') || lbl.includes('hls') || /\.m3u8/i.test(s.url)) sc += 1000;
        return sc;
    };
    valid.sort((a, b) => score(b) - score(a));
    const best = valid[0];
    return {
        url: best.url,
        label: String(best.label || best.quality || ''),
        quality: String(best.label || best.quality || 'HD'),
        title: String(title || ''),
    };
}

/** Legacy API: GET /api/videos/{code} + AES-GCM (hdsplay2.xyz old layout). */
async function resolveByseLegacyApi(pageUrl, code, getJsonFn, signal) {
    const origin = new URL(pageUrl).origin;
    const r = await getJsonFn(`${origin}/api/videos/${code}`, {
        signal,
        timeout: 10000,
        headers: { Referer: pageUrl, Accept: 'application/json' },
    }).catch(() => null);
    const data = r && r.data;
    const pb = data && data.playback;
    if (!pb) return null;
    return sourceFromPlayback(pb, data.title || '');
}

// ─── New Byse frontend: embed API + proof-of-work ───────────────────────────

// Custom hash from the site's pow worker (not standard SHA-256).
const POW_BE = 512;
const POW_LT = POW_BE - 1;
const POW_DR = 2;
const POW_LR = 2654435761;
const POW_HR = 2246822519;

function powRotl(x, n) { return ((x << n) | (x >>> (32 - n))) >>> 0; }
function powImul(a, b) { return Math.imul(a, b) >>> 0; }

function powRound(t) {
    t[0] = (t[0] + t[1]) >>> 0; t[3] = powRotl(t[3] ^ t[0], 16);
    t[2] = (t[2] + t[3]) >>> 0; t[1] = powRotl(t[1] ^ t[2], 12);
    t[0] = (t[0] + t[1]) >>> 0; t[3] = powRotl(t[3] ^ t[0], 8);
    t[2] = (t[2] + t[3]) >>> 0; t[1] = powRotl(t[1] ^ t[2], 7);
}

// Reusable scratch buffers (avoid per-attempt allocations on QuickJS).
const _powE = new Uint32Array(4);
const _powR = new Uint32Array(POW_BE);
const _powN = new Uint32Array(8);

/** Hashes a byte array (custom player hash) into _powN. */
function powHashBytes(bytes, len) {
    const e = _powE, r = _powR, n = _powN;
    e[0] = 1779033703; e[1] = 3144134277; e[2] = 1013904242; e[3] = 2773480762;
    for (let i = 0; i < len; i++) {
        e[0] = (e[0] + bytes[i]) >>> 0;
        e[0] = powRotl(e[0], 7);
        powRound(e);
    }
    for (let i = 0; i < 8; i++) powRound(e);
    for (let i = 0; i < POW_BE; i++) {
        powRound(e);
        r[i] = (e[0] ^ e[2]) >>> 0;
    }
    for (let d = 0; d < POW_DR; d++) {
        for (let s = 0; s < POW_BE; s++) {
            const a = r[s] & POW_LT;
            let c = (r[s] + r[a]) >>> 0;
            c = powRotl(c, 13);
            c = (c ^ powImul(r[(s + 1) & POW_LT], POW_LR)) >>> 0;
            r[s] = c;
            e[0] = (e[0] ^ c) >>> 0;
            powRound(e);
        }
    }
    const o = POW_BE / 8;
    for (let i = 0; i < 8; i++) {
        powRound(e);
        let s = e[0];
        const a = i * o;
        for (let c = 0; c < o; c++) {
            const d = r[a + c];
            s = (s + d) >>> 0;
            s = powRotl(s, 5);
            s = (s ^ powImul(d, POW_HR)) >>> 0;
        }
        n[i] = (s ^ e[2]) >>> 0;
    }
}

/** Counts leading zero bits in _powN. */
function powLeadingZeros() {
    const n = _powN;
    let c = 0;
    for (let i = 0; i < 8; i++) {
        const v = n[i];
        if (v === 0) { c += 32; continue; }
        return c + Math.clz32(v);
    }
    return c;
}

/**
 * Solves the proof-of-work: hash(`${nonce}:${s}`) must have at least
 * `difficulty` leading zero bits. Returns solution string or null on timeout.
 */
export function solvePow(nonce, difficulty, timeoutMs = 12000) {
    const diff = parseInt(difficulty, 10) || 0;
    if (diff <= 0) return '0';
    const prefix = String(nonce || '') + ':';
    const maxSol = diff > 24 ? 1 << 24 : 1 << Math.min(24, diff + 2);
    const buf = new Uint8Array(prefix.length + 10);
    for (let i = 0; i < prefix.length; i++) buf[i] = prefix.charCodeAt(i) & 255;
    const start = Date.now();
    for (let s = 0; s < maxSol; s++) {
        const str = String(s);
        for (let i = 0; i < str.length; i++) buf[prefix.length + i] = str.charCodeAt(i) & 255;
        powHashBytes(buf, prefix.length + str.length);
        if (powLeadingZeros() >= diff) return str;
        if ((s & 1023) === 1023 && Date.now() - start > timeoutMs) return null;
    }
    return null;
}

function byseEmbedHeaders(base, code) {
    const origin = new URL(base).origin;
    const pageUrl = `${origin}/e/${code}`;
    return {
        'User-Agent': USER_AGENT,
        Accept: '*/*',
        'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.8',
        Origin: origin,
        Referer: pageUrl,
        'Content-Type': 'application/json',
        'X-Embed-Origin': 'https://secured.lol',
        'X-Embed-Referer': 'https://secured.lol/',
        'X-Embed-Parent': 'https://secured.lol/',
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
    };
}

/** Detects a Byse frontend origin/code from an URL (hdsplay2.xyz/e/{code}, etc.). */
function parseByseFrontend(url) {
    const m = /^(https?:\/\/[^/]+)\/(?:e|v)\/([a-z0-9]+)/i.exec(String(url || ''));
    if (!m) return null;
    return { base: m[1], code: m[2] };
}

/**
 * Resolves a Byse frontend player via its embed API.
 * Returns { url, label, quality, title } or null.
 */
async function resolveByseFrontend(pageUrl, code, getJsonFn, postJsonFn, signal) {
    const base = new URL(pageUrl).origin;
    const api = `${base}/api/videos/${encodeURIComponent(code)}/embed`;
    const headers = byseEmbedHeaders(base, code);

    // Details (title + VF/VOSTFR marker), settings and captcha challenge in
    // parallel to cut one round trip from the critical path.
    const [detailsR, settingsR, capR] = await Promise.all([
        getJsonFn(`${api}/details`, { headers, timeout: 10000, signal }).catch(() => null),
        getJsonFn(`${api}/settings`, { headers, timeout: 10000, signal }).catch(() => null),
        postJsonFn(`${api}/captcha`, {}, { headers, timeout: 10000, signal }).catch(() => null),
    ]);
    const details = (detailsR && detailsR.data) || {};
    const title = String(details.title || '');
    const settings = (settingsR && settingsR.data) || {};

    // Dead/missing Byse record ("video record missing"): stop before wasting
    // time on PoW + playback requests.
    if (details.error) {
        const legacy = await resolveByseLegacyApi(pageUrl, code, getJsonFn, signal).catch(() => null);
        return legacy ? { ...legacy, referer: `${base}/` } : null;
    }

    let captchaToken = '';
    if (settings.captcha_required !== false) {
        let c = capR && capR.data;
        if (!c || !c.pow_nonce || !c.pow_token) {
            const cap = await postJsonFn(`${api}/captcha`, {}, { headers, timeout: 10000, signal }).catch(() => null);
            c = cap && cap.data;
        }
        if (!c || !c.pow_nonce || !c.pow_token) return null;
        const solution = solvePow(c.pow_nonce, c.pow_difficulty, 15000);
        if (solution === null) return null;
        const ver = await postJsonFn(`${api}/captcha/verify`, {
            pow_token: c.pow_token,
            solution,
        }, { headers, timeout: 10000, signal }).catch(() => null);
        if (!ver || !ver.data || ver.data.status !== 'ok' || !ver.data.token) return null;
        captchaToken = ver.data.token;
    }

    const playHeaders = { ...headers };
    if (captchaToken) playHeaders['X-Captcha-Token'] = captchaToken;
    const pbR = await postJsonFn(`${api}/playback`, { fingerprint: {} }, {
        headers: playHeaders,
        timeout: 12000,
        signal,
    }).catch(() => null);
    const pb = pbR && pbR.data && pbR.data.playback;
    const src = sourceFromPlayback(pb, title);
    if (src) return { ...src, referer: `${base}/` };

    // Fallback: legacy API on the same origin.
    const legacy = await resolveByseLegacyApi(pageUrl, code, getJsonFn, signal);
    return legacy ? { ...legacy, referer: `${base}/` } : null;
}

/**
 * Resolves a Jetanimes embed to a direct manifest.
 * @param {string} embedUrl secured.lol/xxx OR hdsplayX.tld/(e|v)/xxx
 * @param {Function} fetchMetaFn fetch returning { text, finalUrl }
 * @param {AbortSignal|null} signal
 * @param {Function} [getJsonFn] GET JSON helper
 * @param {Function} [postJsonFn] POST JSON helper
 * @returns {Promise<{url: string, label?: string, title?: string}|null>}
 */
export async function resolveByse(embedUrl, fetchMetaFn, signal, getJsonFn = null, postJsonFn = null) {
    if (!embedUrl) return null;
    if (signal && signal.aborted) return null;

    let url = String(embedUrl);
    let finalTitle = '';
    if (/secured\.lol|bxpway/i.test(url)) {
        let meta = await fetchMetaFn(url, { signal, timeout: 9000 }).catch(() => null);
        if (!meta) meta = await fetchMetaFn(url, { signal, timeout: 9000 }).catch(() => null);
        if (!meta) return null;
        // Player behind the shortener changes domain (hdsplay*, sentinel*, …):
        // accept any host with /e|v/{code}; never secured.lol itself.
        const pick = (txt) => {
            const re = /https?:\/\/([a-z0-9.-]+)\/(?:e|v)\/[a-z0-9]+/gi;
            let m;
            while ((m = re.exec(txt || '')) !== null) {
                if (!/secured\.lol/i.test(m[1]) && !/bxpway/i.test(m[1])) return m[0];
            }
            return null;
        };
        const target = pick(meta.finalUrl) || pick(meta.text);
        if (!target) return null;
        url = target;
        // Shortener can lead to a non-Byse host (voe, down-paradise…):
        // hand it back so the caller can use the generic resolvers.
        const hostMatch = /^https?:\/\/([^/]+)/i.exec(url);
        const host = hostMatch ? hostMatch[1] : '';
        if (!/hdsplay|bysedikamoum/i.test(host)) {
            return { url, needsResolver: true, referer: `https://${host}/` };
        }
    }

    // New Byse frontend (e.g. hdsplay2.xyz/e/{code}): embed API + PoW.
    // NOTE: hdsplay.xyz (no "2") is VidHide — do not route it to the API.
    const frontend = parseByseFrontend(url);
    if (frontend && /hdsplay2|bysedikamoum/i.test(frontend.base)) {
        if (getJsonFn && postJsonFn) {
            const res = await resolveByseFrontend(url, frontend.code, getJsonFn, postJsonFn, signal).catch(() => null);
            if (res) return res;
        }
    }

    // Player page (Referer shortener for anti-hotlink)
    let meta = await fetchMetaFn(url, {
        signal,
        timeout: 12000,
        headers: { Referer: 'https://secured.lol/' },
    }).catch(() => null);
    if (!meta || !meta.text) {
        // Transient player error/rate limit: retry once with the player origin.
        const origin = (() => { try { return new URL(url).origin + '/'; } catch (e) { return 'https://secured.lol/'; } })();
        meta = await fetchMetaFn(url, {
            signal,
            timeout: 15000,
            headers: { Referer: origin },
        }).catch(() => null);
    }
    const html = meta && meta.text;
    if (!html) return null;

    // Title / language hint from page metadata (VidHide uses <title>Embed</title>
    // and puts the real "… VOSTFR / (VF)" marker in the meta description).
    const dm = /<meta[^>]+name="description"[^>]+content="([^"]*)"/i.exec(html);
    const tm = /<title>([^<]*)<\/title>/i.exec(html);
    const titleTxt = tm ? tm[1].trim() : '';
    if (dm && dm[1]) finalTitle = dm[1];
    else if (titleTxt) finalTitle = titleTxt;

    // If page is the Byse SPA, use its API even when we did not detect the host.
    if (/Byse Frontend|assets\/index-[A-Za-z0-9_-]+\.js/i.test(html)) {
        const pf = parseByseFrontend(url);
        if (pf && getJsonFn && postJsonFn) {
            const res = await resolveByseFrontend(url, pf.code, getJsonFn, postJsonFn, signal).catch(() => null);
            if (res) return { ...res, title: res.title || finalTitle };
        }
    }

    // VidHide: p.a.c.k.e.r script → links{hls2|hls3|hls4} → direct m3u8.
    const unpacked = unpackPlayerScript(html);
    if (unpacked) {
        const links = extractHlsLinks(unpacked);
        const best = pickBest(links);
        if (best) return { ...best, title: finalTitle, referer: new URL(url).origin + '/' };
    }
    // Bare m3u8 in the page (non-obfuscated players).
    const raw = /https?:\/\/[^"'\s\\]+\.m3u8[^"'\s\\]*/.exec(html);
    if (raw) return { ...pickBest([{ url: raw[0], label: '' }]), title: finalTitle, referer: new URL(url).origin + '/' };

    // Legacy Byse API: /api/videos/{code} + AES-GCM.
    const em = /\/(?:e|v)\/([a-z0-9]+)/i.exec(url);
    if (em && getJsonFn) {
        const legacy = await resolveByseLegacyApi(url, em[1], getJsonFn, signal).catch(() => null);
        return legacy ? { ...legacy, referer: new URL(url).origin + '/' } : null;
    }
    return null;
}

export { isVfTitle };
