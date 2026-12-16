/**
 * HTTP utilities for Jetanimes (jetanimes.com → on.jetanimes.com)
 * Gateway search + WordPress Dooplay content site.
 */

import { safeFetch, createProviderRateLimiter, isAborted, USER_AGENT } from '../utils/resolvers.js';

let _currentSignal = null;
export function setCurrentSignal(signal) { _currentSignal = signal; }

const rateLimit = createProviderRateLimiter(120, 0.3);
const DOMAIN = 'on.jetanimes.com';

export const HEADERS = {
    'User-Agent': USER_AGENT,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'Accept-Language': 'fr-FR,fr;q=0.9,en;q=0.7',
    'Referer': 'https://on.jetanimes.com/',
};

export async function fetchText(url, options = {}) {
    const r = await fetchMeta(url, options);
    if (!r || !r.text) return r ? '' : null;
    return r.text;
}

/**
 * Fetch that also returns the FINAL URL (after redirects) — required for
 * player shorteners (secured.lol → hdsplay2.xyz/e/{code}).
 */
export async function fetchMeta(url, options = {}) {
    const signal = options.signal || _currentSignal;
    if (isAborted(signal)) throw new Error('AbortError: Request aborted');

    const { headers: customHeaders, ...rest } = options;
    await rateLimit(DOMAIN);
    const res = await safeFetch(url, {
        ...rest,
        headers: { ...HEADERS, ...(customHeaders || {}) },
        signal,
    });
    if (!res || !res.ok) return null;
    const text = await res.text().catch(() => '');
    return { text, finalUrl: res.url || url, status: res.status, headers: res.headers };
}

export async function fetchJson(url, options = {}) {
    const text = await fetchText(url, options);
    try {
        return JSON.parse(text);
    } catch (e) {
        return null;
    }
}

/**
 * JSON fetch returning metadata (X-WP-TotalPages etc.) for WP REST pagination.
 * Never throws; returns { data: null, totalPages: 0 } on failure.
 */
export async function fetchJsonMeta(url, options = {}) {
    const r = await fetchMeta(url, options).catch(() => null);
    if (!r || !r.text) return { data: null, totalPages: 0, total: 0 };
    let data = null;
    try { data = JSON.parse(r.text); } catch (e) { return { data: null, totalPages: 0, total: 0 }; }
    let totalPages = 0;
    let total = 0;
    try {
        totalPages = parseInt(r.headers && r.headers.get ? r.headers.get('x-wp-totalpages') : '0', 10) || 0;
        total = parseInt(r.headers && r.headers.get ? r.headers.get('x-wp-total') : '0', 10) || 0;
    } catch (e) { /* headers unavailable on some runtimes */ }
    return { data, totalPages, total };
}

/** POST form-urlencoded (admin-ajax) — explicit Content-Type (runtime requirement). */
export async function postForm(url, body, options = {}) {
    const signal = options.signal || _currentSignal;
    if (isAborted(signal)) throw new Error('AbortError: Request aborted');

    const { headers: customHeaders, ...rest } = options;
    await rateLimit(DOMAIN);
    const res = await safeFetch(url, {
        ...rest,
        method: 'POST',
        headers: {
            ...HEADERS,
            'Content-Type': 'application/x-www-form-urlencoded',
            'X-Requested-With': 'XMLHttpRequest',
            ...(customHeaders || {}),
        },
        body: typeof body === 'string' ? body : new URLSearchParams(body).toString(),
        signal,
    });
    if (!res || !res.ok) {
        const status = res && typeof res.status === 'number' ? res.status : 'no-response';
        throw new Error(`HTTP error ${status} for ${url}`);
    }
    const text = await res.text();
    try {
        return JSON.parse(text);
    } catch (e) {
        return null;
    }
}

/** POST JSON to a player API (Byse). Returns parsed JSON or null. */
export async function postJson(url, body, options = {}) {
    const signal = options.signal || _currentSignal;
    if (isAborted(signal)) throw new Error('AbortError: Request aborted');
    const { headers: customHeaders, timeout, ...rest } = options;
    const res = await safeFetch(url, {
        ...rest,
        method: 'POST',
        timeout: timeout || 12000,
        headers: {
            Accept: '*/*',
            'Content-Type': 'application/json',
            ...(customHeaders || {}),
        },
        body: JSON.stringify(body || {}),
        signal,
    }).catch(() => null);
    if (!res) return null;
    const text = await res.text().catch(() => '');
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    return { ok: !!res.ok, status: res.status, data, text };
}

/** GET JSON from a player API with custom headers. */
export async function getJson(url, options = {}) {
    const signal = options.signal || _currentSignal;
    if (isAborted(signal)) throw new Error('AbortError: Request aborted');
    const { headers: customHeaders, timeout, ...rest } = options;
    const res = await safeFetch(url, {
        ...rest,
        timeout: timeout || 12000,
        headers: { Accept: '*/*', ...(customHeaders || {}) },
        signal,
    }).catch(() => null);
    if (!res) return null;
    const text = await res.text().catch(() => '');
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
    return { ok: !!res.ok, status: res.status, data, text };
}
