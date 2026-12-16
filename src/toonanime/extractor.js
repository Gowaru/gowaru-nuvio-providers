/**
 * Extractor ToonAnime (v3.toonanimetv.com)
 *
 * Stream pipeline:
 *  1. Search API (`/api/search`) -> site entry (anilistId + slug +
 *     title + romaji + format + episode count). TMDB title <-> entry
 *     matching uses the titles + the season number found in
 *     `title`/`romaji` ("Saison 2", "2nd Season"...). A movie requires
 *     `format: MOVIE`.
 *  2. Watch page `/fr/watch/{slug}/episode-{N}` -> `data-groups` (language
 *     groups + players). Targeted web reader fallback if page > 1 MiB.
 *  3. French groups only:
 *       - "VOSTFR (Hardsub FR)" (category sub, subtitleLangs fr) -> embeds
 *       - "VF (Doublage FR)" (category dub, audioLang fr) -> embeds
 *       - "SUB (Multi-Sous-titres)" (strm.cx/megaplay) -> Anivexa API
 *         `anikoto/sub` (HLS + French subtitles as VTT tracks)
 *     Other languages (English DUB, IT, multi-dub) are ignored: the API
 *     "dub" track is English and is never served as VF.
 *  4. Embed resolution via `resolveStream` (voembed -> HLS,
 *     my.mail.ru -> MP4). streamhide/yourupload are anti-bot portals:
 *     tried last, ignored if they fail.
 */

import { searchSite, fetchWatchHtml, fetchJson } from './http.js';
import { SITE, STREAM_API, TIMEOUTS, LIMITS, HOST_ORDER } from './config.js';
import {
  resolveStream,
  withTimeout,
  isAborted,
  getScraperSettings,
  HAS_NATIVE_TIMERS,
} from '../utils/resolvers.js';
import { resolveSeasonEpisodeInputs, resolveTargetEpisodes, stripSeasonSuffix } from '../utils/dle-extractor.js';

/* ─────────────────────────── Text helpers ─────────────────────────── */

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function compact(s) {
  return norm(s).replace(/[^a-z0-9]/g, '');
}

function decodeHtml(s) {
  return String(s || '')
    .replace(/&#34;|&#x22;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

/** HTML attribute value (inner `"` are encoded as `&#34;`). */
function extractAttr(html, name) {
  const s = String(html || '');
  const marker = name + '="';
  const i = s.indexOf(marker);
  if (i === -1) return null;
  const start = i + marker.length;
  const end = s.indexOf('"', start);
  if (end === -1) return null;
  return s.slice(start, end);
}

/* ─────────────────────────── Entry matching ─────────────────────────── */

function detectSeasonNumber(item) {
  const hay = [item && item.title, item && item.romaji].filter(Boolean).join(' ');
  let m = hay.match(/(?:season|saison)\s*(\d+)/i);
  if (m) return parseInt(m[1], 10);
  m = hay.match(/(\d+)\s*(?:st|nd|rd|th)\s+season/i);
  if (m) return parseInt(m[1], 10);
  m = hay.match(/\bS(\d+)\b/);
  if (m) return parseInt(m[1], 10);
  return 0;
}

function titleScore(item, titles) {
  const names = [item && item.title, item && item.romaji]
    .filter(Boolean)
    .map((s) => compact(stripSeasonSuffix(s)));
  let best = 0;
  for (const raw of (Array.isArray(titles) ? titles : [])) {
    const c = compact(stripSeasonSuffix(raw));
    if (c.length < 2) continue;
    for (const n of names) {
      if (!n) continue;
      if (n === c) best = Math.max(best, 3);
      else if (n.indexOf(c) === 0 || c.indexOf(n) === 0) best = Math.max(best, 1.6);
      else if (c.length >= 4 && (n.indexOf(c) !== -1 || c.indexOf(n) !== -1)) best = Math.max(best, 1.1);
    }
  }
  return best;
}

function scoreItem(item, titles, S, isTv) {
  const ts = titleScore(item, titles);
  if (!ts) return 0;
  const fmt = String(item.format || '').toUpperCase();
  if (isTv) {
    if (fmt === 'MOVIE') return 0;
  } else if (fmt !== 'MOVIE') {
    return 0;
  }
  let sc = ts;
  const raw = String(item.title || '') + ' ' + String(item.romaji || '');
  if (/\b(part|partie|cour|special|film|movie|recap|summary)\b/i.test(raw)) sc -= 0.4;
  if (isTv) {
    const sn = detectSeasonNumber(item);
    if (sn === S) sc += 1.5;
    else if (sn === 0 && S === 1) sc += 1;
    else if (sn === 0) sc += 0.1;
    else return 0; // autre saison
  }
  if (item.hasVf || item.hasVostfr) sc += 0.2;
  return sc;
}

function pickItem(items, titles, S, isTv) {
  let best = null;
  for (const it of (Array.isArray(items) ? items : [])) {
    const sc = scoreItem(it, titles, S, isTv);
    if (sc > 0 && (!best || sc > best.sc)) best = { it, sc };
  }
  return best ? best.it : null;
}

/**
 * The site catalog follows AniList entries (arcs), not TMDB seasons.
 * Example Attack on Titan: TMDB S4 = AniList "Season 3 Part 2" then
 * "Final Season". So we map the ABSOLUTE episode (ArmSync) onto the
 * installments sorted by year, each counting `episodes` episodes.
 *
 * @returns {{item: object, episode: number}|null}
 */
function selectItem(items, titles, S, E, isTv, absolute) {
  const relevant = (Array.isArray(items) ? items : []).filter((it) => titleScore(it, titles) > 0);
  if (!relevant.length) return null;

  if (!isTv) {
    const it = pickItem(relevant.filter((x) => String(x.format || '').toUpperCase() === 'MOVIE'), titles, 1, false);
    return it ? { item: it, episode: 1 } : null;
  }

  const tvItems = relevant.filter((it) => String(it.format || '').toUpperCase() !== 'MOVIE');
  if (!tvItems.length) return null;

  // 1. Absolute episode -> cumulative installment.
  if (absolute > 0) {
    const ordered = tvItems.slice().sort((a, b) => {
      const ya = parseInt(a.year, 10) || 0;
      const yb = parseInt(b.year, 10) || 0;
      if (ya !== yb) return ya - yb;
      return (parseInt(a.episodes, 10) || 0) - (parseInt(b.episodes, 10) || 0);
    });
    let cum = 0;
    for (const it of ordered) {
      const n = parseInt(it.episodes, 10) || 0;
      if (!n) continue;
      if (absolute > cum && absolute <= cum + n) return { item: it, episode: absolute - cum };
      cum += n;
    }
    // Absolute beyond the listed catalog (missing episode): let the
    // fallbacks decide, without clamping to the last known episode.
  }

  // 2. Explicit season marker ("Season 2", "Saison 2"...).
  const seasonItems = tvItems.filter((it) => detectSeasonNumber(it) === S);
  if (seasonItems.length) {
    const it = pickItem(seasonItems, titles, S, true);
    if (it) return { item: it, episode: E };
  }

  // 3. Fallback: best title score.
  const it = pickItem(tvItems, titles, S, true);
  return it ? { item: it, episode: E } : null;
}

function slugFromUrl(url) {
  const m = String(url || '').match(/\/anime\/([a-z0-9-]+)/i);
  return m ? m[1] : '';
}

/* ─────────────────────────── Watch page ─────────────────────────── */

/** Parse the page (or the `#watch-bootstrap` fragment). */
export function parseWatchPage(html) {
  const s = String(html || '');
  let groups = null;
  const rawGroups = extractAttr(s, 'data-groups');
  if (rawGroups !== null) {
    try {
      const arr = JSON.parse(decodeHtml(rawGroups));
      if (Array.isArray(arr)) groups = arr;
    } catch (e) { /* truncated or unreadable attribute */ }
  }
  const epStr = extractAttr(s, 'data-episode');
  return {
    groups,
    anilistId: parseInt(extractAttr(s, 'data-anilist-id') || '0', 10) || 0,
    episode: epStr ? parseFloat(epStr) : null,
    title: decodeHtml(extractAttr(s, 'data-title') || ''),
  };
}

/** French groups -> players per language. */
export function frenchCandidates(groups) {
  const vf = [];
  const vostfr = [];
  let softsub = false;
  for (const g of (Array.isArray(groups) ? groups : [])) {
    if (!g || !Array.isArray(g.servers)) continue;
    const label = String(g.displayLabel || '');
    const cat = String(g.category || '').toLowerCase();
    const audio = String(g.audioLang || '').toLowerCase();
    const slabs = Array.isArray(g.subtitleLangs) ? g.subtitleLangs.map((x) => String(x).toLowerCase()) : [];
    const servers = g.servers.filter((s) => s && typeof s.url === 'string' && /^https?:\/\//i.test(s.url));
    if (!servers.length) continue;

    if (cat === 'dub' && (audio === 'fr' || /\bvf\b/i.test(label) || /doublage\s*(?:fr|franç)/i.test(label))) {
      for (const s of servers) vf.push({ server: s.server || '', url: s.url });
      continue;
    }
    if (cat === 'sub') {
      if (slabs.indexOf('fr') !== -1 || /vostfr/i.test(label)) {
        for (const s of servers) vostfr.push({ server: s.server || '', url: s.url });
      } else if (/multi/i.test(label) || servers.some((s) => /megaplay\.buzz|strm\.cx|flixcloud\.cc/i.test(s.url))) {
        softsub = true;
      }
    }
  }
  return { vf, vostfr, softsub };
}

function hostRank(url) {
  const u = String(url || '').toLowerCase();
  for (let i = 0; i < HOST_ORDER.length; i++) {
    if (u.indexOf(HOST_ORDER[i]) !== -1) return i + 1;
  }
  return 40;
}

/* ─────────────────────────── Entry point ─────────────────────────── */

function settingsLanguage() {
  const s = getScraperSettings() || {};
  const v = String(s.language || 'all').toLowerCase();
  return (v === 'vf' || v === 'vostfr') ? v : 'all';
}

function searchQueries(titles) {
  const out = [];
  for (const t of (Array.isArray(titles) ? titles : [])) {
    let q = String(t || '').replace(/\s+(?:Season|Saison|S)\s*\d+\b.*$/i, '').trim();
    if (!q || q.length < 2) continue;
    if (out.some((x) => compact(x) === compact(q))) continue;
    out.push(q);
    if (out.length >= LIMITS.MAX_QUERIES) break;
  }
  return out;
}

export async function extractStreams(tmdbId, mediaType, season, episode, { signal } = {}) {
  const start = Date.now();
  const isTv = mediaType === 'tv' || mediaType === 'series';
  const deadline = start + TIMEOUTS.BUDGET;
  const budgetLeft = () => Date.now() < deadline;

  const inputs = await resolveSeasonEpisodeInputs(season, episode, tmdbId, {
    mediaType: isTv ? 'tv' : 'movie',
    startTime: start,
    budgetMs: TIMEOUTS.BUDGET,
  });
  const S = isTv ? inputs.season : 1;
  const E = inputs.episode || 1;

  console.log('[ToonAnime] Extraction ' + mediaType + ' ' + tmdbId + (isTv ? ' S' + S + 'E' + E : ''));

  let titles = [];
  try {
    const mod = await import('../utils/metadata.js');
    titles = await mod.getTmdbTitles(tmdbId, mediaType, { season: S });
  } catch (e) {
    if (isAborted(signal)) return [];
    console.warn('[ToonAnime] Titres TMDB indisponibles: ' + (e && e.message));
  }
  if (!titles || !titles.length) {
    console.warn('[ToonAnime] Aucun titre TMDB pour ' + tmdbId);
    return [];
  }

  // Absolute episode (ArmSync): used to map the site arcs.
  let absolute = null;
  const epTargets = [];
  try {
    const targets = await resolveTargetEpisodes(tmdbId, mediaType, isTv ? S : null, E, {
      startTime: start,
      budgetMs: TIMEOUTS.BUDGET,
    });
    for (const n of (targets || [])) {
      if (!n) continue;
      if (epTargets.indexOf(n) === -1) epTargets.push(n);
      if (n !== E) absolute = Math.max(absolute || 0, n);
    }
  } catch (e) { /* optional */ }

  /* 1. Find the entry (title + arc/season via absolute episode). */
  let item = null;
  let localEp = E;
  const pool = [];
  const itemQueries = searchQueries(titles);
  for (const q of itemQueries) {
    if (!budgetLeft() || isAborted(signal)) break;
    try {
      const items = await searchSite(q, { signal });
      for (const it of (items || [])) {
        if (!it || !it.anilistId) continue;
        if (pool.some((x) => x.anilistId === it.anilistId)) continue;
        pool.push(it);
      }
      const picked = selectItem(pool, titles, S, E, isTv, absolute);
      if (picked) {
        item = picked.item;
        localEp = picked.episode || E;
        break;
      }
    } catch (e) {
      if (isAborted(signal)) return [];
      console.warn('[ToonAnime] Recherche "' + q + '": ' + (e && e.message));
    }
  }
  if (!item) {
    console.warn('[ToonAnime] Fiche introuvable pour ' + tmdbId + ' (S' + S + ')');
    return [];
  }
  const slug = slugFromUrl(item.url);
  const anilistId = parseInt(item.anilistId, 10) || 0;
  console.log('[ToonAnime] Fiche: ' + item.title + ' (' + item.romaji + ') → ' + slug +
    ' [anilist ' + anilistId + '] abs=' + (absolute || '-') + ' ep=' + localEp);

  // Episode numbers to try: local on the entry, then season, then absolute.
  const epNumbers = [];
  for (const n of [localEp, E, absolute, ...epTargets]) {
    if (n && epNumbers.indexOf(n) === -1) epNumbers.push(n);
  }

  /* 2. Watch page (local number then absolute). */
  let watch = null;
  let usedEp = localEp;
  let fallbackWatch = null;
  for (const n of epNumbers) {
    if (!budgetLeft() || isAborted(signal)) break;
    const html = await fetchWatchHtml(SITE.WATCH(slug, n), signal);
    if (!html) continue;
    const w = parseWatchPage(html);
    if (!w.groups || !w.groups.length) continue;
    const cand = frenchCandidates(w.groups);
    if (!watch) { watch = w; usedEp = n; }
    if (cand.vf.length || cand.vostfr.length || cand.softsub) {
      watch = w;
      usedEp = n;
      fallbackWatch = null;
      break;
    }
    if (!fallbackWatch) fallbackWatch = { w, n };
  }
  if ((!watch || (!watch.groups || !watch.groups.length)) && fallbackWatch) {
    watch = fallbackWatch.w;
    usedEp = fallbackWatch.n;
  }
  if (!watch || !Array.isArray(watch.groups) || !watch.groups.length) {
    console.warn('[ToonAnime] Épisode ' + E + ' introuvable sur ' + slug);
    return [];
  }

  const seriesTitle = watch.title || item.title || item.romaji || '';
  const cand = frenchCandidates(watch.groups);
  console.log('[ToonAnime] Épisode fiche ' + usedEp + ' (demandé S' + S + 'E' + E + ')' +
    ' · VF:' + cand.vf.length + ' VOSTFR:' + cand.vostfr.length + ' softsub:' + (cand.softsub ? 'oui' : 'non'));

  /* 3. Build resolution jobs. */
  const wantLang = settingsLanguage();
  const desiredLangs = (!isTv || wantLang === 'all') ? ['vostfr', 'vf'] : [wantLang];

  const jobs = [];
  const addEmbedJobs = (lang, servers) => {
    if (desiredLangs.indexOf(lang) === -1) return;
    const sorted = servers.slice().sort((a, b) => hostRank(a.url) - hostRank(b.url));
    const seen = new Set();
    for (const s of sorted) {
      if (seen.has(s.url)) continue;
      seen.add(s.url);
      jobs.push({ lang, kind: 'embed', url: s.url, server: s.server || 'Lecteur', rank: hostRank(s.url) });
    }
  };
  addEmbedJobs('vostfr', cand.vostfr);
  addEmbedJobs('vf', cand.vf);
  // VOSTFR softsub fallback: multi group present OR no FR hardsub on
  // the episode (the player API then provides the French subtitles).
  if (desiredLangs.indexOf('vostfr') !== -1 && anilistId > 0 && (cand.softsub || !cand.vostfr.length)) {
    jobs.push({ lang: 'vostfr', kind: 'api', rank: 4, anilistId, ep: usedEp });
  }
  if (!jobs.length) {
    console.warn('[ToonAnime] Aucune source française pour cet épisode' + (cand.vf.length === 0 && cand.vostfr.length === 0 ? ' (VF/VOSTFR absente du site)' : ''));
    return [];
  }

  const langLabel = (lang) => (lang === 'vf' ? 'VF' : 'VOSTFR');
  const seLabel = isTv ? ' S' + S + 'E' + E : ' Film';

  async function resolveApiSub(job) {
    if (signal && isAborted(signal)) return null;
    const data = await withTimeout(
      fetchJson(STREAM_API.ANIKOTO(job.anilistId, 'sub', job.ep), { signal, timeout: TIMEOUTS.API }),
      TIMEOUTS.API + 3000
    );
    if (!data) return null;
    const streams = Array.isArray(data.streams) ? data.streams : [];
    const hls = streams.find((s) => s && s.type === 'hls' && /^https?:\/\//i.test(s.url || ''));
    if (!hls) return null;
    const referer = hls.referer || 'https://megaplay.buzz/';
    const rawSubs = (Array.isArray(hls.subtitles) && hls.subtitles.length ? hls.subtitles : null) ||
      (Array.isArray(data.subtitles) ? data.subtitles : []);
    const frSubs = rawSubs.filter((s) => s && s.url && /^https?:\/\//i.test(s.url) &&
      (String(s.srclang || '').toLowerCase() === 'fr' || /french|français|francais/i.test(String(s.label || ''))));
    if (!frSubs.length) return null;
    const seenSub = new Set();
    const subtitles = [];
    for (const s of frSubs) {
      if (seenSub.has(s.url)) continue;
      seenSub.add(s.url);
      subtitles.push({
        url: s.url,
        language: 'fra',
        name: 'Français',
        headers: { Referer: referer },
      });
      if (subtitles.length >= 2) break;
    }
    const headers = { Referer: referer };
    if (data.headers && data.headers['User-Agent']) headers['User-Agent'] = data.headers['User-Agent'];
    return {
      lang: 'vostfr',
      url: hls.url,
      headers,
      provider: 'toonanime',
      name: 'ToonAnime Megaplay (VOSTFR)',
      title: '[VOSTFR] Megaplay' + seLabel + (seriesTitle ? ' · ' + seriesTitle : ''),
      language: 'VOSTFR',
      type: 'hls',
      quality: 'HD',
      subtitles,
    };
  }

  const runJob = async (job) => {
    if (signal && isAborted(signal)) return null;
    if (job.kind === 'api') {
      try {
        return await resolveApiSub(job);
      } catch (e) {
        console.log('[ToonAnime] API sub: ' + (e && e.message));
        return null;
      }
    }
    const resolved = await withTimeout(
      resolveStream({ url: job.url, provider: 'toonanime', headers: { Referer: SITE.BASE_URL + '/' } }),
      TIMEOUTS.STREAM
    );
    if (!resolved || !resolved.url || resolved.isDirect === false) {
      console.log('[ToonAnime] Non direct: ' + job.server + ' (' + job.url.slice(0, 70) + ')');
      return null;
    }
    const tag = langLabel(job.lang);
    return {
      lang: job.lang,
      url: resolved.url,
      headers: resolved.headers || { Referer: SITE.BASE_URL + '/' },
      provider: 'toonanime',
      name: 'ToonAnime ' + job.server + ' (' + tag + ')',
      title: '[' + tag + '] ' + job.server + seLabel + (seriesTitle ? ' · ' + seriesTitle : ''),
      language: tag,
      type: resolved.type,
      quality: resolved.quality || 'HD',
    };
  };

  /* 4. Resolution with early exit (1 stream per language). */
  const byLangJobs = new Map();
  for (const job of jobs) {
    const arr = byLangJobs.get(job.lang) || [];
    arr.push(job);
    byLangJobs.set(job.lang, arr);
  }
  for (const arr of byLangJobs.values()) arr.sort((a, b) => a.rank - b.rank);

  const perLang = HAS_NATIVE_TIMERS ? 2 : 1;
  const maxResolve = HAS_NATIVE_TIMERS ? LIMITS.MAX_RESOLVE : LIMITS.MAX_RESOLVE_TV;
  const batch = [];
  const spare = [];
  for (const arr of byLangJobs.values()) {
    batch.push(...arr.slice(0, perLang));
    spare.push(...arr.slice(perLang));
  }
  const pending = batch.slice(0, maxResolve);

  const seenStreamUrl = new Set();
  const streams = [];
  const have = new Set();
  const expectedLangs = Array.from(new Set(pending.map((job) => job.lang)));
  const allLangsServed = () => expectedLangs.length > 0 && expectedLangs.every((lang) => have.has(lang));
  let releaseEarly;
  const earlyExit = new Promise((resolve) => { releaseEarly = resolve; });
  let finished = false;
  let cutShort = false;

  const pushStream = (stream) => {
    if (!stream || finished) return;
    const key = stream.lang + '|' + stream.url;
    if (seenStreamUrl.has(key)) return;
    seenStreamUrl.add(key);
    streams.push(stream);
    have.add(stream.lang);
    if (allLangsServed()) releaseEarly();
  };

  const resolveStart = Date.now();
  const runSequential = async (list) => {
    for (const job of list) {
      if (allLangsServed()) { cutShort = true; return; }
      if (Date.now() - resolveStart > TIMEOUTS.RESOLVE_BUDGET) {
        console.log('[ToonAnime] Budget résolution épuisé, sortie avec le partiel');
        return;
      }
      pushStream(await runJob(job));
    }
  };

  if (HAS_NATIVE_TIMERS) {
    const settled = Promise.allSettled(
      pending.map((job) => runJob(job).then(pushStream, () => null))
    );
    const winner = await Promise.race([
      settled.then(() => 'settled'),
      earlyExit.then(() => 'early'),
    ]);
    if (winner === 'early') {
      cutShort = true;
    }
  } else {
    await runSequential(pending);
  }
  if (cutShort) {
    console.log('[ToonAnime] Sortie anticipée (1 flux/langue) en ' + (Date.now() - resolveStart) + 'ms');
  }

  // Languages with no stream: backup players (including softsub API).
  const retry = spare.filter((job) => !have.has(job.lang));
  if (retry.length && Date.now() < deadline) {
    console.log('[ToonAnime] Repli: ' + retry.map((j) => j.kind === 'api' ? 'API sub' : j.server).join(', '));
    if (HAS_NATIVE_TIMERS) {
      await Promise.allSettled(retry.map((job) => runJob(job).then(pushStream)));
    } else {
      await runSequential(retry);
    }
  }

  finished = true;
  console.log('[ToonAnime] ' + streams.length + ' flux résolus en ' + (Date.now() - start) + 'ms');
  return streams;
}
