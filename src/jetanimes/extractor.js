/**
 * Extractor for Jetanimes (jetanimes.com → on.jetanimes.com)
 *
 * Multi-domain network (live diagnostics 2026-12):
 *   - jetanimes.com: WP search gateway (?s=) → entries hosted on the content
 *     subdomain on.jetanimes.com;
 *   - on.jetanimes.com: WordPress Dooplay — series /serie/{slug}/, episode
 *     pages /episodes/{serie}-saison-{N}-episode-{M}/, movies /films/{slug}/,
 *     and a full WP REST index (CPT `tvshows`, `episodes`, `movies`);
 *   - player: admin-ajax `doo_player_ajax` (public nonce `linksnonce` inline
 *     in dtAjax) → shortened embed_url (secured.lol) → hdsplay* players:
 *       · VidHide (hdsplay.xyz/v/{code}): p.a.c.k.e.r script → direct m3u8;
 *       · Byse frontend (hdsplay2.xyz/e/{code}): embed API + proof-of-work
 *         + AES-256-GCM playback payload (see byse.js).
 *
 * Episode numbering pitfalls handled here:
 *   - episode slugs may carry suffixes (`-hd`, `-hd4`, `-2`…);
 *   - the site groups episodes differently from TMDB (Demon Slayer: Mugen
 *     Train + Entertainment District in one site season; JJK: TMDB S1 holds
 *     all 59 episodes) → when TMDB and site totals match, the requested
 *     episode is mapped via its ABSOLUTE episode number;
 *   - long series (One Piece) use the absolute number inside the slug
 *     (`one-piece-saison-21-episode-1000`), so absolute numbers are also
 *     matched directly;
 *   - WP REST `search=` needs space-separated words (hyphens give 0 hits)
 *     and is paginated at 100 items → multi-page fetch + exact `slug[]=` lookups.
 */

import cheerio from 'cheerio-without-node-native';
import {
    fetchText, fetchMeta, fetchJson, fetchJsonMeta, postForm, setCurrentSignal, getJson, postJson,
} from './http.js';
import { resolveByse, isByseUrl, isVfTitle } from './byse.js';
import {
    isAborted, isBudgetExhausted, USER_AGENT, getScraperSettings, resolveStream,
} from '../utils/resolvers.js';
import { getTmdbTitles } from '../utils/metadata.js';
import { resolveSeasonEpisodeInputs, stripSeasonSuffix } from '../utils/dle-extractor.js';
import { createCache } from '../utils/cache.js';

const withCache = createCache('jta', 'Jetanimes');

const GATEWAY = 'https://jetanimes.com';
const SITE = 'https://on.jetanimes.com';
const BUDGET_MS = 45000;
const TMDB_KEY = (typeof globalThis !== 'undefined' && globalThis.TMDB_API_KEY) || '8265bd1679663a7ea12ac168da84d2e8';

// ─── Slug normalization / matching ──────────────────────────────────────────

function decodeEntities(s) {
    return String(s || '')
        .replace(/&#(\d+);/g, (m, n) => { try { return String.fromCharCode(parseInt(n, 10)); } catch (e) { return ' '; } })
        .replace(/&#x([0-9a-f]+);/gi, (m, n) => { try { return String.fromCharCode(parseInt(n, 16)); } catch (e) { return ' '; } })
        .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'")
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
}

function normSlug(s) {
    return decodeEntities(s)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/&/g, ' and ')
        .replace(/[’'`]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

function slugTokens(s) {
    return String(s || '').split('-').filter((w) => w.length >= 3);
}

const GENERIC_TOKEN = /^(?:19|20)\d{2}$|^hd\d*$|^\d+$|^(?:vf|vostfr|vosta|fr|multi)$/;

/** Token match: exact, or shared prefix (≥4 chars) — tolerates inflection. */
function tokenMatch(w, q) {
    return w === q || (q.length >= 4 && w.length >= 4 && (w.startsWith(q) || q.startsWith(w)));
}

/** Ordered prefix: every token of `a` matches a token of `b` IN ORDER. */
export function isOrderedPrefix(a, b) {
    const at = slugTokens(a);
    if (!at.length) return false;
    const bt = slugTokens(b);
    let i = 0;
    for (const w of bt) {
        if (tokenMatch(w, at[i])) i++;
        if (i >= at.length) return true;
    }
    return i >= at.length;
}

/** Season marker at the end of a slug (`-saison-2`, `-season-2`). */
function slugSeasonMarker(slug) {
    const m = /-(?:saison|season)-(\d{1,2})$/i.exec(String(slug || ''));
    return m ? parseInt(m[1], 10) : 0;
}

/**
 * Match score entry ↔ query.
 * Ordered prefix in both directions: site slugs may be longer ("jujutsu-kaisen-2026"
 * for "jujutsu-kaisen") or shorter ("frieren" for "frieren-beyond-journeys-end").
 */
export function matchScore(seriesSlug, querySlug) {
    if (!querySlug) return 0;
    const exact = seriesSlug === querySlug;
    const qPrefix = isOrderedPrefix(querySlug, seriesSlug); // query ⊆ entry
    const sPrefix = isOrderedPrefix(seriesSlug, querySlug); // short entry ⊆ query
    if (!exact && !qPrefix && !sPrefix) return 0;

    const qt = slugTokens(querySlug);
    const st = slugTokens(seriesSlug);
    let covered = 0;
    for (const w of qt) {
        if (st.some((s) => tokenMatch(s, w))) covered++;
    }
    let score = (exact ? 100 : 60) + Math.round((covered / Math.max(1, qt.length)) * 40);

    // Anti-homonym guard (query ⊆ entry): any token of the entry not covered
    // by the query must be generic (year, hdN, number, language) — "gate"
    // must not match "the-new-gate" or "gate-keepers".
    if (!exact && !sPrefix) {
        const unexplained = st.filter((w) => !qt.some((q) => tokenMatch(q, w)) && !GENERIC_TOKEN.test(w));
        // Bilingual entry slug (`lattaque-des-titans-shingeki-no-kyojin`):
        // tolerate extra words only when the query is already multi-word.
        const bilingual = qt.length >= 2 && seriesSlug.startsWith(`${querySlug}-`);
        if (unexplained.length && !bilingual) return 0;
    }
    return score;
}

// ─── 1. Search (WP REST CPT tvshows / movies + gateway fallback) ────────────

async function searchCptRest(cpt, query, signal) {
    const data = await fetchJson(
        `${SITE}/wp-json/wp/v2/${cpt}?search=${encodeURIComponent(query)}&per_page=20&_fields=slug,title,link,id`,
        { signal, timeout: 9000 },
    ).catch(() => null);
    if (!Array.isArray(data)) return [];
    return data
        .filter((e) => e && typeof e.slug === 'string')
        .map((e) => ({
            id: e.id || null,
            slug: e.slug,
            title: decodeEntities((e.title && e.title.rendered) || e.slug.replace(/-/g, ' ')).replace(/<[^>]+>/g, '').trim(),
            href: e.link || `${SITE}/serie/${e.slug}/`,
        }));
}

async function searchGateway(query, signal) {
    const html = await fetchText(`${GATEWAY}/?s=${encodeURIComponent(query)}`, { signal, timeout: 10000 }).catch(() => null);
    if (!html) return [];
    const $ = cheerio.load(html);
    const out = [];
    const seen = new Set();
    let anchors = $('.result-item .details .title a[href]');
    if (!anchors || anchors.length === 0) anchors = $('.result-item a[href*="/serie/"]');
    anchors.each((_, el) => {
        const href = $(el).attr('href') || '';
        const m = /^https?:\/\/on\.jetanimes\.com\/(serie|films)\/([^/"#?]+)\//.exec(href);
        if (!m || seen.has(href)) return;
        seen.add(href);
        const title = $(el).text().trim() || $(el).find('img').attr('alt') || '';
        out.push({ id: null, slug: m[2], title: title.trim(), href });
    });
    return out;
}

/** Cached REST search for one CPT. */
async function searchRestCached(cpt, query, signal) {
    const key = `search_${cpt}_${query.toLowerCase()}`;
    return withCache(key, () => searchCptRest(cpt, query, signal), { successTtl: 120000, failureTtl: 30000 });
}

/** Cached gateway only (slow fallback, used when REST finds nothing). */
async function searchGatewayCached(cpt, query, signal) {
    const key = `gw_${cpt}_${query.toLowerCase()}`;
    return withCache(key, async () => {
        const gw = await searchGateway(query, signal);
        return gw.filter((e) => (cpt === 'movies' ? e.href.includes('/films/') : e.href.includes('/serie/')));
    }, { successTtl: 120000, failureTtl: 30000 });
}

/** Build normalized title variants (primary first) for search and scoring. */
function buildTitleVariants(primary, titles) {
    const out = [];
    const seen = new Set();
    const push = (t) => {
        const raw = decodeEntities(String(t || '')).split(' (')[0].trim();
        const slug = normSlug(raw);
        if (!raw || raw.length < 2 || !slug || seen.has(slug)) return;
        seen.add(slug);
        out.push({ raw, slug });
    };
    push(primary);
    for (const t of (Array.isArray(titles) ? titles : [])) {
        if (typeof t !== 'string' || t.length < 3) continue;
        push(t);
        const stripped = stripSeasonSuffix(t);
        if (stripped && stripped !== t) push(stripped);
    }
    return out;
}

/** Build deduplicated search queries (raw titles + slug words). */
function buildSearchQueries(variants) {
    const out = [];
    const seen = new Set();
    const push = (q) => {
        const s = String(q || '').replace(/\s+/g, ' ').trim();
        if (!s || s.length < 2) return;
        const k = s.toLowerCase();
        if (seen.has(k)) return;
        seen.add(k);
        out.push(s);
    };
    for (const v of variants.slice(0, 8)) {
        // WP search matches literal spaces: keep a punctuation-free version.
        push(v.raw.replace(/[:;,!?]/g, ' '));
        const words = v.slug.split('-').filter(Boolean);
        if (words.length >= 2) push(words.join(' '));
        if (words.length > 2) {
            push(words.slice(0, 2).join(' '));
            if (words[0].length >= 4) push(words[0]);
        }
    }
    return out;
}

/** Score an entry against title variants; primary title has priority. */
function scoreEntry(entry, primaryVariant, variants, season) {
    const slug = normSlug(entry.slug);
    const titleSlug = normSlug(decodeEntities(entry.title));
    const bestOf = (v) => Math.max(matchScore(slug, v), matchScore(titleSlug, v));
    const primaryScore = bestOf(primaryVariant.slug);
    let altScore = 0;
    for (const v of variants) altScore = Math.max(altScore, bestOf(v.slug));
    const score = primaryScore * 1000 + altScore;
    if (score <= 0) return -1;

    // Explicit season marker in the entry slug: reject a conflicting season.
    const sm = slugSeasonMarker(slug);
    let seasonBonus = 0;
    if (sm) {
        if (season > 0 && sm !== season) return -1;
        if (season > 0 && sm === season) seasonBonus = 500;
    }
    // Prefer shorter slugs on ties (fewer extra words = closer to the query).
    const brevity = -Math.min(50, Math.max(0, slug.length - primaryVariant.slug.length));
    return score + seasonBonus + brevity;
}

// ─── 2. TMDB season counts (absolute episode mapping) ───────────────────────

async function getTmdbSeasonCounts(tmdbId, signal) {
    const data = await fetchJson(
        `https://api.themoviedb.org/3/tv/${tmdbId}?api_key=${TMDB_KEY}&language=fr-FR`,
        { signal, timeout: 7000 },
    ).catch(() => null);
    const seasons = [];
    if (data && Array.isArray(data.seasons)) {
        for (const s of data.seasons) {
            const n = parseInt(s && s.season_number, 10);
            const c = parseInt(s && s.episode_count, 10);
            if (n > 0 && c > 0) seasons.push({ number: n, count: c });
        }
    }
    seasons.sort((a, b) => a.number - b.number);
    const total = seasons.reduce((sum, s) => sum + s.count, 0);
    return { seasons, total };
}

/** Absolute episode number for (S, E) from TMDB season counts, or null. */
function computeAbsolute(counts, S, E) {
    if (!counts || !counts.seasons.length) return null;
    const current = counts.seasons.find((s) => s.number === S);
    if (!current) return null;
    let before = 0;
    for (const s of counts.seasons) {
        if (s.number < S) before += s.count;
    }
    const a = before + E;
    return a > 0 ? a : null;
}

// ─── 3. Site episode discovery (REST pagination + exact slug lookup) ────────

/**
 * Parse an episode slug: season marker (season N), local episode number and
 * optional duplicate/language suffix (`-hd4`, `-2`, `-vostfr`).
 */
function parseEpisodeSlug(slug) {
    const s = String(slug || '');
    let m = /-(?:saison|season)-(\d{1,2})-episode-(\d+)(?:-(.+))?$/i.exec(s);
    if (m) {
        return {
            stem: s.slice(0, m.index),
            season: parseInt(m[1], 10),
            ep: parseInt(m[2], 10),
            suffix: m[3] || '',
        };
    }
    m = /-episode-(\d+)(?:-(.+))?$/i.exec(s);
    if (m) {
        return {
            stem: s.slice(0, m.index),
            season: null,
            ep: parseInt(m[1], 10),
            suffix: m[2] || '',
        };
    }
    return null;
}

/** Fiche slug stems (full, without season marker, without trailing years/hd). */
function ficheStems(slug) {
    const out = [];
    const push = (s) => { if (s && s.length >= 2 && !out.includes(s)) out.push(s); };
    const base = String(slug || '').replace(/-(?:saison|season)-\d{1,2}$/i, '');
    push(base);
    push(base.replace(/-(?:19|20)\d{2}(?=-|$)/g, '').replace(/-+/g, '-').replace(/^-|-$/g, ''));
    push(base.replace(/-hd\d*$/i, ''));
    return out;
}

function episodeRelevant(slug, ficheSlug) {
    const stem = parseEpisodeSlug(slug);
    if (!stem) return false;
    const fTokens = slugTokens(normSlug(ficheSlug)).filter((w) => !GENERIC_TOKEN.test(w) && !/^(?:saison|season)$/.test(w));
    if (!fTokens.length) return true;
    const sTokens = slugTokens(normSlug(stem.stem));
    if (!sTokens.length) return false;
    // Every significant fiche token (or shared prefix) must appear — allows
    // bilingual stems (`sousou-no-frieren-frieren` for `frieren`).
    return fTokens.some((t) => sTokens.some((w) => tokenMatch(w, t) || w.includes(t) || t.includes(w)));
}

/** Generate guessed episode slugs for direct lookup (`slug[]=` batch). */
function buildSlugGuesses(ficheSlug, S, E, absolute) {
    const out = [];
    const push = (s) => { if (s && !out.includes(s)) out.push(s); };
    const stems = ficheStems(ficheSlug);
    const nums = [];
    if (absolute && absolute !== E) nums.push(absolute);
    nums.push(E);
    for (const stem of stems) {
        for (const n of nums) {
            const nn = n < 10 ? `0${n}` : String(n);
            push(`${stem}-saison-${S}-episode-${n}`);
            push(`${stem}-saison-${S}-episode-${nn}`);
            if (S === 1) {
                push(`${stem}-episode-${n}`);
                push(`${stem}-episode-${nn}`);
            }
        }
    }
    return out;
}

/** Exact batch lookup of slugs via WP REST `slug[]=` (max 2 requests). */
async function lookupExactSlugs(slugs, signal) {
    if (!slugs.length) return [];
    const chunks = [];
    for (let i = 0; i < slugs.length && i < 16; i += 8) chunks.push(slugs.slice(i, i + 8));
    const settled = await Promise.allSettled(chunks.map((group) => {
        const qs = group.map((s) => `slug[]=${encodeURIComponent(s)}`).join('&');
        return fetchJson(
            `${SITE}/wp-json/wp/v2/episodes?${qs}&per_page=20&_fields=slug,id,link,title,date`,
            { signal, timeout: 8000 },
        );
    }));
    const out = [];
    const seen = new Set();
    for (const s of settled) {
        const arr = s.status === 'fulfilled' && Array.isArray(s.value) ? s.value : [];
        for (const e of arr) {
            if (!e || !e.slug || seen.has(e.slug)) continue;
            seen.add(e.slug);
            out.push({
                slug: e.slug,
                id: e.id || null,
                link: e.link || `${SITE}/episodes/${e.slug}/`,
                title: decodeEntities((e.title && e.title.rendered) || ''),
            });
        }
    }
    return out;
}

/** Fetch all site episodes for a series via paginated WP REST search. */
async function fetchSiteEpisodes(fiche, signal) {
    const key = `episodes_${fiche.slug}`;
    return withCache(key, async () => {
        const tokens = slugTokens(normSlug(fiche.slug))
            .filter((w) => !GENERIC_TOKEN.test(w) && !/^(?:saison|season)$/.test(w));
        if (!tokens.length) return [];
        const queries = [];
        const push = (q) => { if (q && !queries.includes(q)) queries.push(q); };
        push(tokens.join(' '));
        if (tokens.length > 2) push(tokens.slice(-2).join(' '));
        const baseUrl = (q, page) =>
            `${SITE}/wp-json/wp/v2/episodes?search=${encodeURIComponent(q)}&per_page=100&page=${page}` +
            '&_fields=slug,id,link,title,date&orderby=date&order=asc';

        let all = [];
        for (const q of queries) {
            const first = await fetchJsonMeta(baseUrl(q, 1), { signal, timeout: 9000 }).catch(() => null);
            if (!first || !Array.isArray(first.data) || !first.data.length) continue;
            const list = first.data.slice();
            const totalPages = Math.min(5, first.totalPages || (list.length === 100 ? 2 : 1));
            if (totalPages > 1) {
                const pages = [];
                for (let p = 2; p <= totalPages; p++) pages.push(p);
                const settled = await Promise.allSettled(pages.map((p) =>
                    fetchJson(baseUrl(q, p), { signal, timeout: 9000 }).catch(() => null)));
                for (const s of settled) {
                    if (s.status === 'fulfilled' && Array.isArray(s.value)) list.push(...s.value);
                }
            }
            all = list;
            if (all.length) break;
        }
        const out = [];
        const seen = new Set();
        for (const e of all) {
            if (!e || !e.slug || seen.has(e.slug)) continue;
            if (!episodeRelevant(e.slug, fiche.slug)) continue;
            seen.add(e.slug);
            out.push({
                slug: e.slug,
                id: e.id || null,
                link: e.link || `${SITE}/episodes/${e.slug}/`,
                title: decodeEntities((e.title && e.title.rendered) || ''),
            });
        }
        return out;
    }, { successTtl: 180000, failureTtl: 30000 });
}

/** Group site episodes by parsed season and count unique episode numbers. */
function groupSiteEpisodes(episodes) {
    const groups = new Map();
    for (const e of episodes) {
        const p = parseEpisodeSlug(e.slug);
        if (!p || !p.ep) continue;
        const sKey = p.season == null ? 0 : p.season;
        if (!groups.has(sKey)) groups.set(sKey, new Map());
        const g = groups.get(sKey);
        if (!g.has(p.ep)) g.set(p.ep, []);
        g.get(p.ep).push({ ...e, parsed: p });
    }
    // Sort seasons ascending; season 0 (bare slugs) only when S === 1.
    const seasons = Array.from(groups.keys()).filter((k) => k > 0).sort((a, b) => a - b);
    if (groups.has(0)) seasons.push(0);
    return { groups, seasons };
}

/** Sort duplicate posts for the same episode: clean slug first, then newest id. */
function sortDuplicatePosts(list) {
    return list.slice().sort((a, b) => {
        const sa = (a.parsed && a.parsed.suffix) ? a.parsed.suffix.length : 0;
        const sb = (b.parsed && b.parsed.suffix) ? b.parsed.suffix.length : 0;
        if (sa !== sb) return sa - sb;
        return (parseInt(b.id, 10) || 0) - (parseInt(a.id, 10) || 0);
    });
}

function toCandidates(postList) {
    return sortDuplicatePosts(postList).map((e) => ({
        url: e.link || `${SITE}/episodes/${e.slug}/`,
        postId: e.id || null,
        slug: e.slug,
    }));
}

/**
 * Choose the episode post(s) to try, in priority order:
 *  1. absolute mapping through site season groups when TMDB and site
 *     episode totals match (handles shifted/merged seasons);
 *  2. absolute episode number in the slug (One Piece style);
 *  3. direct (site season S, episode E);
 *  4. bare `-episode-E` slugs (usually season 1);
 *  5. guessed slugs resolved by exact lookup.
 */
function chooseEpisodeCandidates(episodes, fiche, S, E, absolute, tmdbCounts) {
    const { groups, seasons } = groupSiteEpisodes(episodes);
    const findGroup = (s) => groups.get(s) || null;

    // Site total = sum of the highest episode number per regular season
    // (robust to a missing post: JJK S1E18 is absent, max is still 24).
    let siteTotal = 0;
    let maxSiteEp = 0;
    for (const s of seasons) {
        if (s === 0) continue;
        let maxEp = 0;
        for (const n of groups.get(s).keys()) if (n > maxEp) maxEp = n;
        siteTotal += maxEp;
        if (maxEp > maxSiteEp) maxSiteEp = maxEp;
    }
    const tmdbTotal = tmdbCounts && tmdbCounts.total > 0 ? tmdbCounts.total : 0;
    const aligned = !!(tmdbTotal && siteTotal === tmdbTotal);
    // Absolute numbering in slugs (One Piece: saison-21-episode-1000): the
    // sum of per-season maxima far exceeds the TMDB total.
    const absoluteStyle = !!(tmdbTotal && !aligned && siteTotal > tmdbTotal * 1.5);

    // 1. Absolute mapping via cumulative site groups.
    if (aligned && absolute > 0) {
        let cum = 0;
        for (const s of seasons) {
            if (s === 0) continue;
            let count = 0;
            for (const n of groups.get(s).keys()) if (n > count) count = n;
            if (absolute > cum && absolute <= cum + count) {
                const local = absolute - cum;
                const g = findGroup(s);
                if (g && g.has(local)) {
                    const list = toCandidates(g.get(local));
                    if (list.length) return list;
                }
                // Aligned but this episode is missing on the site: do NOT fall
                // back to a direct slug that would point to another episode.
                return [];
            }
            cum += count;
        }
        return [];
    }

    // 2. Absolute episode number used as the episode field in slugs.
    if (absolute > 0 && (absoluteStyle || absolute > maxSiteEp)) {
        const absMatches = [];
        for (const s of seasons) {
            const g = groups.get(s);
            if (g && g.has(absolute)) absMatches.push(...g.get(absolute));
        }
        if (absMatches.length) return toCandidates(absMatches);
    }

    // 3. Direct site season/episode match.
    const sg = findGroup(S);
    if (sg && sg.has(E)) {
        const list = toCandidates(sg.get(E));
        if (list.length) return list;
    }

    // 4. Bare slugs (no season marker) — valid for season 1 by convention,
    //    but also accepted for other seasons when the slug stem matches.
    const bare = findGroup(0);
    if (bare && bare.has(E)) {
        const list = toCandidates(bare.get(E));
        if (list.length) return list;
    }

    // 5. Guessed slugs from exact lookup results (already filtered to fiche).
    const guesses = buildSlugGuesses(fiche.slug, S, E, absolute);
    const matched = episodes.filter((e) => guesses.includes(e.slug) && episodeRelevant(e.slug, fiche.slug));
    if (matched.length) {
        return matched.map((e) => ({
            url: e.link || `${SITE}/episodes/${e.slug}/`,
            postId: e.id || null,
            slug: e.slug,
        }));
    }
    return [];
}

// ─── 4. Episode page → embed → player resolution ───────────────────────────

function extractEmbedUrl(html) {
    if (!html) return null;
    let m = /<iframe[^>]*src="(https?:\/\/[^"]+)"/i.exec(html);
    if (m && m[1]) return m[1];
    m = /<iframe[^>]*data-litespeed-src="(https?:\/\/[^"]+)"/i.exec(html);
    if (m && m[1]) return m[1];
    m = /["'](https?:\/\/[^"']*(?:embed|secured\.lol|hdsplay|bxpway)[^"']*)["']/i.exec(html);
    return m ? m[1] : null;
}

function extractNonce(html) {
    const m = /"linksnonce":"([a-f0-9]+)"/.exec(html || '');
    return m ? m[1] : null;
}

function extractPostId(html) {
    const m = /rel="shortlink"\s+href="[^"]*\?p=(\d+)"/.exec(html || '')
        || /postid-(\d+)/.exec(html || '')
        || /"post_id":\s*(\d+)/.exec(html || '');
    return m ? m[1] : null;
}

/** `data-type` of <li dooplay_player_option> ('tv' for episodes, 'movie' for films). */
function extractPlayerType(html, fallback = 'tv') {
    const m = /dooplay_player_option[^>]*data-type=['"]([a-z]+)['"]/i.exec(html || '');
    return m ? m[1] : fallback;
}

/**
 * Query doo_player_ajax for nume=1..4 (all available servers) in parallel.
 * `nonce` may be empty: AJAX still answers with an anonymous session.
 */
async function fetchEmbeds(postId, nonce, ptype, pageUrl, signal) {
    if (!postId) return [];
    const attempts = [1, 2, 3, 4].map((nume) => postForm(
        `${SITE}/wp-admin/admin-ajax.php`,
        `action=doo_player_ajax&post=${postId}&nume=${nume}&nonce=${nonce || ''}&type=${ptype}`,
        { signal, timeout: 12000, headers: { Referer: pageUrl } },
    ).catch(() => null));
    const settled = await Promise.allSettled(attempts);
    const embeds = [];
    for (const s of settled) {
        const u = s.status === 'fulfilled' && s.value && s.value.embed_url;
        if (u && typeof u === 'string' && /^https?:\/\//i.test(u) && !embeds.includes(u)) embeds.push(u);
    }
    return embeds;
}

/** Collect embed URLs for a post: AJAX first (known id), then page fallback. */
async function collectEmbeds(pageUrl, postId, ptype, signal) {
    let embeds = [];
    let html = null;
    if (postId) {
        // Fast path: WP REST id → AJAX without downloading the full page.
        embeds = await fetchEmbeds(postId, '', ptype, pageUrl, signal);
    }
    if (!embeds.length) {
        html = await fetchText(pageUrl, { signal, timeout: 10000 }).catch(() => null);
        if (!html) return [];
        embeds = await fetchEmbeds(
            extractPostId(html) || postId,
            extractNonce(html),
            extractPlayerType(html, ptype),
            pageUrl,
            signal,
        );
        if (!embeds.length) {
            const embed = extractEmbedUrl(html);
            if (embed) embeds.push(embed);
        }
    }
    return embeds;
}

/** Resolve one embed to a normalized stream object (or null). */
async function resolveOneEmbed(emb, baseStream, signal) {
    try {
        if (isByseUrl(emb) || /secured\.lol|bxpway/i.test(emb)) {
            const r = await resolveByse(emb, fetchMeta, signal, getJson, postJson);
            if (r && r.needsResolver && r.url) {
                // Redirect target is a non-Byse player (voe, down-paradise…):
                // use the generic resolver pipeline.
                const gr = await resolveStream({ ...baseStream, url: r.url }, 0);
                if (!gr || !gr.url || gr.isDirect === false) return null;
                return {
                    url: gr.url,
                    quality: gr.quality || gr.label || 'HD',
                    label: gr.label || '',
                    type: gr.type || undefined,
                    title: String(gr.title || ''),
                    referer: r.referer || '',
                    headers: gr.headers || null,
                };
            }
            if (!r || !r.url) return null;
            return {
                url: r.url,
                quality: r.quality || r.label || 'HD',
                label: r.label || r.quality || '',
                type: /\.m3u8/i.test(r.url) ? 'hls' : (r.type || undefined),
                title: r.title || '',
                referer: r.referer || '',
            };
        }
        const r = await resolveStream({ ...baseStream, url: emb }, 0);
        if (r && r.url && r.isDirect !== false && !r.url.includes('[object')) {
            delete r.isDirect;
            delete r.originalUrl;
            return {
                url: r.url,
                quality: r.quality || r.label || 'HD',
                label: r.label || '',
                type: r.type || undefined,
                title: String(r.title || ''),
                referer: '',
                headers: r.headers || null,
            };
        }
        return null;
    } catch (e) {
        return null;
    }
}

/**
 * Resolve embeds in parallel; return as soon as the first stream is ready
 * (slow/dead mirrors keep running in the background without blocking).
 */
async function resolveEmbeds(embeds, baseStream, signal) {
    const results = [];
    const seen = new Set();
    let notifyFirst = null;
    const firstSuccess = new Promise((resolve) => { notifyFirst = resolve; });

    const tasks = embeds.map(async (emb) => {
        const r = await resolveOneEmbed(emb, baseStream, signal);
        if (!r || !r.url || seen.has(r.url)) return null;
        seen.add(r.url);
        const title = String(r.title || '');
        const vf = isVfTitle(title);
        results.push({
            ...baseStream,
            url: r.url,
            quality: r.quality || 'HD',
            type: r.type || (/\.m3u8/i.test(r.url) ? 'hls' : 'mp4'),
            headers: r.headers || (r.referer ? { Referer: r.referer, 'User-Agent': USER_AGENT } : undefined),
            _vf: vf,
            _title: title,
        });
        if (notifyFirst) { const fn = notifyFirst; notifyFirst = null; fn(); }
        return r;
    });

    await Promise.race([
        Promise.allSettled(tasks),
        firstSuccess,
    ]).catch(() => null);

    // VF first, then VOSTFR for consistent ordering.
    const out = results.slice().sort((a, b) => (b._vf ? 1 : 0) - (a._vf ? 1 : 0));
    return out;
}

/** Resolve one episode/film page to raw streams (with `_vf` flags). */
async function resolvePage(pageUrl, postId, ptype, baseStream, signal) {
    if (signal && isAborted(signal)) return [];
    const embeds = await collectEmbeds(pageUrl, postId, ptype, signal);
    if (!embeds.length) return [];
    return resolveEmbeds(embeds, baseStream, signal);
}

// ─── 5. Main pipeline ───────────────────────────────────────────────────────

function getWantedLanguages() {
    const s = getScraperSettings() || {};
    const v = String(s.language || 'all').toLowerCase();
    return (v === 'vf' || v === 'vostfr') ? v : 'all';
}

export async function extractStreams(tmdbId, mediaType, season, episode, options = {}) {
    const signal = options.signal || null;
    if (isAborted(signal)) return [];
    setCurrentSignal(signal);
    const startTime = Date.now();
    const isTv = mediaType !== 'movie';

    // season=null (absolute anime videoIds on TV) + absolute episode -> (S,E)
    const se = await resolveSeasonEpisodeInputs(season, episode, tmdbId, { mediaType: isTv ? 'tv' : 'movie' });
    const epNum = Math.max(1, se.episode);
    const seasonNum = Math.max(1, se.season);
    const wantLang = getWantedLanguages();

    const titles = await getTmdbTitles(tmdbId, isTv ? 'tv' : 'movie', isTv ? { season: seasonNum } : undefined);
    if (!titles || titles.length === 0) return [];
    const primary = decodeEntities(String((titles._metadata && titles._metadata.name) || titles[0] || '')).trim();
    if (!primary) return [];

    const variants = buildTitleVariants(primary, titles);
    if (!variants.length) return [];
    const primaryVariant = variants[0];
    const queries = buildSearchQueries(variants);

    // A. Find the best entry (series CPT or movies CPT).
    // Phase 1: all REST searches in parallel (fast); phase 2: gateway only if
    // REST returned no matching entry (gateway requests are slow).
    const cpt = isTv ? 'tvshows' : 'movies';
    let best = null;
    let bestScore = -1;
    const scoreEntries = (entries) => {
        for (const f of entries || []) {
            const sc = scoreEntry(f, primaryVariant, variants, isTv ? seasonNum : 0);
            if (sc > bestScore) { bestScore = sc; best = f; }
        }
    };
    const restQueries = queries.slice(0, 8);
    const restSettled = await Promise.allSettled(restQueries.map((q) =>
        searchRestCached(cpt, q, signal).catch(() => [])));
    for (const s of restSettled) {
        if (s.status === 'fulfilled') scoreEntries(s.value);
    }
    if (!best && !isAborted(signal)) {
        for (const q of queries.slice(0, 3)) {
            if (isAborted(signal) || isBudgetExhausted(startTime, BUDGET_MS - 12000)) break;
            const entries = await searchGatewayCached(cpt, q, signal).catch(() => []);
            scoreEntries(entries);
            if (best) break;
        }
    }
    if (!best || bestScore <= 0) {
        console.log(`[Jetanimes] Entry not found for "${primary}"`);
        return [];
    }

    const baseStream = { name: 'Jetanimes', quality: 'HD' };
    const emit = (rawStreams, seriesTitle) => {
        const out = [];
        const seen = new Set();
        for (const s of rawStreams) {
            if (!s || !s.url) continue;
            const vf = s._vf === true;
            if (wantLang === 'vf' && !vf) continue;
            if (wantLang === 'vostfr' && vf) continue;
            const tag = vf ? 'VF' : 'VOSTFR';
            const key = `${s.url}|${tag}`;
            if (seen.has(key)) continue;
            seen.add(key);
            const label = isTv ? ` S${seasonNum}E${epNum}` : '';
            out.push({
                name: 'Jetanimes',
                provider: 'jetanimes',
                url: s.url,
                quality: s.quality || 'HD',
                type: s.type || (/\.m3u8/i.test(s.url) ? 'hls' : 'mp4'),
                language: vf ? 'fr' : 'ja',
                title: `${seriesTitle || primary}${label} [${tag}]`,
                ...(s.headers ? { headers: s.headers } : {}),
            });
        }
        return out;
    };

    // B. Movies: direct film entry (no episode mapping).
    if (!isTv) {
        if (isAborted(signal) || isBudgetExhausted(startTime, BUDGET_MS - 6000)) return [];
        const streams = await resolvePage(best.href, best.id || null, 'movie', baseStream, signal).catch(() => []);
        if (!streams.length) {
            console.log(`[Jetanimes] Film "${best.slug}": no playable stream`);
            return [];
        }
        return emit(streams, best.title || primary);
    }

    // C. TV: absolute episode + site episodes discovery (in parallel).
    const absolutePromise = getTmdbSeasonCounts(tmdbId, signal).catch(() => null);
    const episodesPromise = fetchSiteEpisodes(best, signal).catch(() => []);
    const [tmdbCounts, siteEpisodesRaw] = await Promise.all([absolutePromise, episodesPromise]);
    const absolute = computeAbsolute(tmdbCounts, seasonNum, epNum);

    const siteEpisodes = siteEpisodesRaw.slice();
    let candidates = chooseEpisodeCandidates(siteEpisodes, best, seasonNum, epNum, absolute, tmdbCounts);
    if (!candidates.length) {
        // Fallback: exact slug lookup for episodes missing from search.
        const guesses = buildSlugGuesses(best.slug, seasonNum, epNum, absolute);
        const exact = await lookupExactSlugs(guesses, signal).catch(() => []);
        const have = new Set(siteEpisodes.map((e) => e.slug));
        for (const e of exact) {
            if (!have.has(e.slug) && episodeRelevant(e.slug, best.slug)) {
                have.add(e.slug);
                siteEpisodes.push(e);
            }
        }
        if (exact.length) {
            candidates = chooseEpisodeCandidates(siteEpisodes, best, seasonNum, epNum, absolute, tmdbCounts);
        }
    }
    console.log(
        `[Jetanimes] Entry ${best.slug} (${best.title}) · abs=${absolute || '-'} · ` +
        `siteEps=${siteEpisodes.length} · candidates=${candidates.length}` +
        (candidates[0] ? ` (${candidates[0].slug})` : ''),
    );
    if (!candidates.length) {
        console.log(`[Jetanimes] Episode S${seasonNum}E${epNum} not found on site`);
        return [];
    }

    // D. Try candidates in priority order (usually 1–3 duplicate posts).
    const seriesTitle = primary;
    for (const cand of candidates.slice(0, 3)) {
        if (isAborted(signal) || isBudgetExhausted(startTime, BUDGET_MS)) break;
        const pageType = 'tv';
        const streams = await resolvePage(cand.url, cand.postId, pageType, baseStream, signal).catch(() => []);
        const final = emit(streams, seriesTitle);
        if (final.length) {
            console.log(`[Jetanimes] ${final.length} stream(s) via ${cand.slug} in ${Date.now() - startTime}ms`);
            return final;
        }
    }
    console.log(`[Jetanimes] No playable stream for ${best.slug} S${seasonNum}E${epNum}`);
    return [];
}
