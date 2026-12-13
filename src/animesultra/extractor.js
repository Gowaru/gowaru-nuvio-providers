/**
 * Extracteur AnimesUltra (nouveau site Next.js : ww.animesultra.space).
 *
 * Le site ne sert plus de HTML utile : tout est dans une API GraphQL.
 *
 *   1. `animes(search: titre)` → catalogue (id, slug `url`, format, année,
 *      nombre d'épisodes, langues disponibles) ;
 *   2. `anime(url: slug) { seasons { … } }` → toutes les fiches de la franchise
 *      (le site découpe chaque saison/film en une fiche séparée) ;
 *   3. `anime(url: slug) { episode(episodeNumber: N) { servers } }` → lecteurs
 *      de l'épisode, chacun avec sa langue (`vf` / `vostfr`) ;
 *   4. `resolveStream` du dépôt résout Ansembed/Vidmoly, Uqload, Voe, myTV,
 *      mail.ru… en URL directe (HLS/MP4).
 *
 * Les trois symptômes historiques sont traités ici :
 *  - « le flux ne se lance jamais » : seules les URLs DIRECTES sont renvoyées
 *    (jamais une iframe), et les hôtes morts sont ignorés ;
 *  - « les épisodes ne correspondent pas » : la saison TMDB est reliée à la
 *    bonne fiche du site (marqueur « Saison N », ordre des fiches, nombre
 *    d'épisodes), et un épisode au-delà de la fiche est reporté sur la
 *    suivante (TMDB fusionne souvent plusieurs saisons en une seule) ;
 *  - « la VF n'apparaît pas » : les serveurs VF et VOSTFR sont tous deux
 *    explorés, la VF d'abord, et la langue est portée par le champ `language`
 *    (`fr` pour VF, `ja` pour VOSTFR) + le `title`.
 */

import {
  resolveStream,
  withTimeout,
  isAborted,
  isBudgetExhausted,
  getScraperSettings,
} from '../utils/resolvers.js';
import { getTmdbTitles } from '../utils/metadata.js';
import { gql } from './http.js';
import {
  BUDGET_MS,
  MAX_SERVERS_PER_LANG,
  STREAM_HEADERS,
  TARGET_STREAMS,
  TIMEOUTS,
} from './config.js';

// ─── Requêtes GraphQL ─────────────────────────────────────────────────────

const SEARCH_Q = `query($s:String,$l:Int){
  animes(search:$s, limit:$l){
    items { id anilistId url title year totalEpisodes saisonNumber format
            languageCounts { language episodes } }
    total
  }
}`;

const ENTRY_Q = `query($u:String){
  anime(url:$u){
    id url title year format totalEpisodes saisonNumber
    languageCounts { language episodes }
    seasons { id url title year format totalEpisodes saisonNumber }
  }
}`;

const EPISODES_Q = `query($u:String){
  anime(url:$u){ episodes(limit:100){ episodeNumber } }
}`;

const EPISODE_Q = `query($u:String,$e:Int!){
  anime(url:$u){
    id url title totalEpisodes
    languageCounts { language episodes }
    episode(episodeNumber:$e){
      id episodeNumber title
      servers { serverId serverType serverName serverNumber serverUrl quality streamType isDirect }
    }
  }
}`;

// ─── Utilitaires texte ────────────────────────────────────────────────────

function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const SEASON_MARKERS = [
  /\bsaison\s*(\d+)/i,
  /\bseason\s*(\d+)/i,
  /\b(\d+)(?:st|nd|rd|th)\s*season\b/i,
  /\bpartie\s*(\d+)/i,
  /\bpart\s*(\d+)/i,
  /\bcour\s*(\d+)/i,
];

function stripMarkers(title) {
  let out = String(title || '');
  for (const re of SEASON_MARKERS) out = out.replace(re, ' ');
  return normalize(
    out
      .replace(/\b(the\s+)?final\s+season\b/gi, ' ')
      .replace(/\bfinale?\b/gi, ' ')
      .replace(/\b(movie|film|ova|ona|special)\b/gi, ' '),
  );
}

function seasonMarker(title) {
  const text = String(title || '');
  for (const re of SEASON_MARKERS) {
    const m = text.match(re);
    if (m) return parseInt(m[1], 10);
  }
  if (/\bsaison\s+finale\b/i.test(text) || /\bthe\s+final\s+season\b/i.test(text)) return 'final';
  return null;
}

/** Similarité simple 0→1 sur les mots. */
function similarity(a, b) {
  const na = stripMarkers(a);
  const nb = stripMarkers(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) {
    // « one piece log fish man island saga » ≠ « one piece » : chaque mot en
    // plus éloigne du titre demandé (spinoffs, arcs, films).
    const long = na.length > nb.length ? na : nb;
    const short = na.length > nb.length ? nb : na;
    const extra = long.split(' ').length - short.split(' ').length;
    return Math.max(0.3, 0.82 - extra * 0.06);
  }
  const setA = new Set(na.split(' ').filter(Boolean));
  const setB = new Set(nb.split(' ').filter(Boolean));
  let common = 0;
  for (const w of setA) if (setB.has(w)) common++;
  const union = setA.size + setB.size - common;
  return union > 0 ? common / union : 0;
}

function bestTitleScore(candidateTitle, titles) {
  let best = 0;
  for (const t of titles) {
    const s = similarity(candidateTitle, t);
    if (s > best) best = s;
  }
  return best;
}

/**
 * Score de titre 0→1,15. Le titre principal TMDB pèse lourd : les titres
 * alternatifs (« One Piece Log: Fish-Man Island Saga ») ne doivent pas faire
 * passer un spin-off devant la série elle-même.
 */
function titleScore(candidateTitle, titles) {
  if (!titles || !titles.length) return 0;
  const primary = similarity(candidateTitle, titles[0]);
  return primary + bestTitleScore(candidateTitle, titles) * 0.15;
}

function isMovieFormat(format) {
  return /movie|film/i.test(String(format || ''));
}

// ─── Réglages ─────────────────────────────────────────────────────────────

function getPrefs() {
  let s = {};
  try {
    s = getScraperSettings() || {};
  } catch (e) {
    s = {};
  }
  const raw = String(s.language || 'all').toLowerCase();
  const language = raw === 'vf' || raw === 'vostfr' || raw === 'vo' ? raw : 'all';
  return { language };
}

// ─── Catalogue ────────────────────────────────────────────────────────────

function searchQueries(titles) {
  const list = [];
  const add = (q) => {
    const clean = String(q || '').replace(/\s+/g, ' ').trim();
    if (clean.length < 3) return;
    if (!list.some((x) => x.toLowerCase() === clean.toLowerCase())) list.push(clean);
  };
  for (const t of titles.slice(0, 3)) add(t);

  // La recherche du site est littérale (aucun résultat pour « Demon Slayer
  // Kimetsu no Yaiba Film Mugen Train ») : on retente avec la fin du titre,
  // qui porte le plus souvent l'arc/le film demandé.
  const words = String(titles[0] || '').replace(/[^\w\s'-]/g, ' ').split(/\s+/).filter(Boolean);
  if (words.length > 3) add(words.slice(-3).join(' '));
  if (words.length > 4) add(words.slice(0, 2).join(' '));
  return list.slice(0, 5);
}

async function search(titles, ctx) {
  const found = new Map();
  let queries = 0;
  for (const title of searchQueries(titles)) {
    if (!title || queries >= 5 || isAborted(ctx.signal)) break;
    const clean = String(title).trim();
    if (clean.length < 3) continue;
    queries++;
    // `limit` joue sur l'ORDRE des résultats : le site place films et
    // spin-offs avant la série (One Piece arrive 23e), donc on demande large.
    const data = await gql(SEARCH_Q, { s: clean, l: 50 }, ctx);
    const items = data && data.animes && Array.isArray(data.animes.items) ? data.animes.items : [];
    let exact = false;
    for (const item of items) {
      if (!item || !item.url) continue;
      if (!found.has(item.url)) found.set(item.url, item);
      if (bestTitleScore(item.title, titles) >= 0.95) exact = true;
    }
    // Titre trouvé tel quel : inutile d'interroger les autres variantes.
    if (exact) break;
  }
  return [...found.values()];
}

/** Fiche « racine » de la franchise (titre sans marqueur de saison). */
function pickRoot(items, titles, mediaType) {
  let best = null;
  for (const item of items) {
    const isMovie = isMovieFormat(item.format);
    if (mediaType === 'movie' && !isMovie) continue;
    if (mediaType === 'tv' && isMovie) continue;
    const sim = titleScore(item.title, titles);
    if (sim < 0.5) continue;
    let score = sim * 100;
    if (seasonMarker(item.title) === null) score += 10;
    // La fiche de base porte le plus d'épisodes (les saisons détachées moins).
    score += Math.min(8, Math.log10((parseInt(item.totalEpisodes, 10) || 1) + 1) * 3);
    if (!best || score > best.score) best = { score, item };
  }
  return best ? best.item : null;
}

/** Charge les fiches (saisons) de la franchise. */
async function loadEntries(root, ctx) {
  const data = await gql(ENTRY_Q, { u: root.url }, ctx);
  const anime = data && data.anime;
  if (!anime) return [root];
  const seasons = Array.isArray(anime.seasons) && anime.seasons.length ? anime.seasons : [anime];
  return seasons.filter((s) => s && s.url);
}

// ─── Choix de la fiche + numéro d'épisode ─────────────────────────────────

/**
 * Classe les fiches du site pour la saison TMDB demandée.
 * @returns {Array<{entry:object, episode:number, score:number}>} candidats
 */
function rankEntries(entries, mediaType, wantedSeason, wantedEp, meta, titles) {
  const metaCounts = (meta && meta.seasonEpisodeCounts) || {};
  const expected = mediaType === 'tv' ? Number(metaCounts[wantedSeason]) || 0 : 1;

  // OVA et SPECIAL sont du bonus (hors saisons TMDB) : les garder faussait le
  // choix (ex. « One Piece Film: Z - Glorious Island » passait devant la série).
  const pool = entries
    .filter((e) =>
      mediaType === 'movie'
        ? isMovieFormat(e.format)
        : !isMovieFormat(e.format) && !/\b(ova|special)\b/i.test(String(e.format || '')),
    )
    .slice()
    .sort((a, b) => (Number(a.saisonNumber) || 0) - (Number(b.saisonNumber) || 0));

  if (!pool.length) return [];

  if (mediaType === 'movie') {
    let best = null;
    for (const e of pool) {
      const sim = titleScore(e.title, titles);
      let score = sim * 100;
      if (meta.year && String(e.year) === String(meta.year)) score += 25;
      if (!best || score > best.score) best = { score, entry: e };
    }
    if (!best || best.score < 45) return [];
    return [{ entry: best.entry, episode: 1, score: best.score }];
  }

  const scored = [];
  pool.forEach((e, idx) => {
    const count = parseInt(e.totalEpisodes, 10) || 0;
    const marker = seasonMarker(e.title);
    let score = titleScore(e.title, titles) * 25;

    if (idx + 1 === wantedSeason) score += 30;

    if (marker === wantedSeason) score += 45;
    else if (marker === 'final' && wantedSeason >= 3) score += 45;
    else if (marker === null && wantedSeason === 1) score += 40;

    // Fiche de base (saison 1) : son titre, marqueurs retirés, est exactement
    // celui du titre TMDB principal.
    if (marker === null && wantedSeason === 1 && titles && titles[0] &&
        stripMarkers(e.title) === stripMarkers(titles[0])) score += 30;

    if (expected && count) {
      if (count === expected) score += 30;
      else if (Math.abs(count - expected) <= 1) score += 15;
    }
    if (meta.year && e.year) {
      const diff = Math.abs(Number(e.year) - Number(meta.year));
      if (diff <= 1) score += 8;
    }
    scored.push({ score, entry: e });
  });

  scored.sort((a, b) => b.score - a.score);
  const candidates = [];
  const push = (entry, episode) => {
    if (!entry || !entry.url) return;
    if (!episode || episode < 1) return;
    const key = `${entry.url}#${episode}`;
    if (candidates.some((c) => `${c.entry.url}#${c.episode}` === key)) return;
    candidates.push({ entry, episode });
  };

  const primary = scored.find((s) => s.score >= 30);
  if (!primary) return [];

  const entry = primary.entry;
  const count = parseInt(entry.totalEpisodes, 10) || 0;

  // TMDB fusionne souvent plusieurs saisons en une seule (ex. Jujutsu Kaisen
  // S1 = 59 épisodes) : on reporte l'épisode sur les fiches suivantes.
  if (wantedSeason === 1 && count && wantedEp > count) {
    let rest = wantedEp;
    for (const e of pool) {
      const c = parseInt(e.totalEpisodes, 10) || 0;
      if (!c) continue;
      if (rest <= c) {
        push(e, rest);
        break;
      }
      rest -= c;
    }
  }

  push(entry, wantedEp);

  // Replis quand la fiche retenue est incomplète sur le site : fiches
  // suivantes, puis fiche de base en numérotation absolue (souvent la seule
  // complète, ex. One Piece 1180 épisodes).
  for (const s of scored) {
    if (candidates.length >= 4) break;
    if (s.score >= 30) push(s.entry, wantedEp);
  }
  if (wantedSeason > 1) {
    let absolute = wantedEp;
    for (let i = 0; i < wantedSeason - 1 && i < pool.length; i++) {
      absolute += parseInt(pool[i].totalEpisodes, 10) || 0;
    }
    push(pool[0], absolute);
  }

  return candidates;
}

function pickServers(anime) {
  if (!anime || !anime.episode) return null;
  const servers = Array.isArray(anime.episode.servers) ? anime.episode.servers : [];
  return servers.filter((s) => s && typeof s.serverUrl === 'string' && /^https?:\/\//.test(s.serverUrl));
}

async function fetchEpisode(entryUrl, episodeNumber, ctx) {
  const data = await gql(EPISODE_Q, { u: entryUrl, e: episodeNumber }, ctx);
  return pickServers(data && data.anime);
}

/** Numéro d'épisode le plus proche réellement présent sur la fiche. */
async function nearestEpisode(entryUrl, wanted, ctx) {
  const data = await gql(EPISODES_Q, { u: entryUrl }, ctx);
  const anime = data && data.anime;
  const list = (anime && Array.isArray(anime.episodes) ? anime.episodes : [])
    .map((e) => parseInt(e && e.episodeNumber, 10))
    .filter((n) => Number.isFinite(n));
  if (!list.length) return null;
  if (list.includes(wanted)) return wanted;
  const lower = list.filter((n) => n <= wanted).sort((a, b) => b - a)[0];
  if (lower) return lower;
  return list.sort((a, b) => a - b)[0];
}

// ─── Serveurs → flux directs ──────────────────────────────────────────────

const DEAD_HOSTS = ['sendvid.com'];

function langOf(server) {
  const raw = String(server.serverType || '').toLowerCase();
  if (raw === 'vf' || raw === 'vff' || raw === 'vfq') return 'vf';
  if (raw === 'vostfr' || raw === 'vostf') return 'vostfr';
  if (raw === 'vo') return 'vostfr';
  return '';
}

function orderServers(servers, prefs) {
  const valid = servers.filter((s) => {
    const u = String(s.serverUrl || '').toLowerCase();
    return langOf(s) && !DEAD_HOSTS.some((d) => u.includes(d));
  });
  const prefFirst = prefs.language === 'vostfr' ? 'vostfr' : 'vf';
  const rank = (s) => (langOf(s) === prefFirst ? 0 : 1);
  return valid.slice().sort((a, b) => rank(a) - rank(b));
}

function buildStream(resolved, server, episodeNumber) {
  const lang = langOf(server);
  const label = lang === 'vf' ? 'VF' : 'VOSTFR';
  const url = resolved.url;
  const type = resolved.type || (/\.m3u8(\?|$)/i.test(url) ? 'hls' : /\.mp4(\?|$)/i.test(url) ? 'mp4' : undefined);
  return {
    url,
    name: `AnimesUltra · ${server.serverName || 'lecteur'}`,
    title: `[${label}] Ep ${episodeNumber}`,
    quality: resolved.quality || 'HD',
    language: lang === 'vf' ? 'fr' : 'ja',
    ...(type ? { type } : {}),
    provider: 'AnimesUltra',
    headers: { ...STREAM_HEADERS, ...(resolved.headers || {}) },
  };
}

async function resolveServers(servers, prefs, episodeNumber, startTime, ctx) {
  const streams = [];
  const seen = new Set();
  const counts = { vf: 0, vostfr: 0 };
  const ordered = orderServers(servers, prefs);
  const languages = new Set(ordered.map(langOf));
  // Les deux langues doivent être représentées : sinon la VF (essayée en
  // premier) remplissait le quota et le VOSTFR disparaissait.
  const perLangCap = languages.size > 1 ? Math.max(2, Math.ceil(TARGET_STREAMS / languages.size)) : MAX_SERVERS_PER_LANG;

  for (const server of ordered) {
    if (streams.length >= TARGET_STREAMS) break;
    if (isAborted(ctx.signal) || isBudgetExhausted(startTime, BUDGET_MS)) break;
    const lang = langOf(server);
    if (counts[lang] >= Math.min(perLangCap, MAX_SERVERS_PER_LANG)) continue;

    try {
      const resolved = await withTimeout(
        resolveStream({
          url: server.serverUrl,
          language: lang,
          headers: { ...STREAM_HEADERS },
        }),
        TIMEOUTS.RESOLVE,
        'animesultra-serveur',
      );
      counts[lang]++;
      if (!resolved || resolved.isDirect !== true || !resolved.url) continue;
      if (String(resolved.url).includes('[object')) continue;
      const key = `${resolved.url}|${lang}`;
      if (seen.has(key)) continue;
      seen.add(key);
      streams.push(buildStream(resolved, server, episodeNumber));
    } catch (e) {
      counts[lang]++;
      console.log(`[AnimesUltra] ${server.serverName || 'lecteur'} en échec: ${(e && e.message) || e}`);
    }
  }
  return streams;
}

// ─── Point d'entrée ───────────────────────────────────────────────────────

/**
 * @param {string|number} tmdbId
 * @param {'movie'|'tv'} mediaType
 * @param {number} [season]
 * @param {number} [episode]
 * @param {{signal?:any}} [ctx]
 */
export async function extractStreams(tmdbId, mediaType, season, episode, ctx = {}) {
  const signal = ctx.signal || null;
  const startTime = Date.now();
  const id = String(tmdbId == null ? '' : tmdbId).trim();
  if (!/^\d+$/.test(id)) {
    console.log(`[AnimesUltra] id non numérique ignoré: ${tmdbId}`);
    return [];
  }

  const type = mediaType === 'movie' ? 'movie' : 'tv';
  const wantedSeason = type === 'movie' ? 1 : Math.max(1, parseInt(season, 10) || 1);
  const wantedEp = type === 'movie' ? 1 : Math.max(1, parseInt(episode, 10) || 1);

  let titles = [];
  try {
    titles = (await getTmdbTitles(id, type, { season: wantedSeason })) || [];
  } catch (e) {
    titles = [];
  }
  if (!titles.length) return [];
  const meta = titles._metadata || {};

  const items = await search(titles, ctx);
  if (!items.length) {
    console.log(`[AnimesUltra] ${titles[0]} absent du catalogue`);
    return [];
  }

  const root = pickRoot(items, titles, type);
  if (!root) {
    console.log(`[AnimesUltra] aucune fiche correspondant à ${titles[0]}`);
    return [];
  }

  const entries = await loadEntries(root, ctx);
  const candidates = rankEntries(entries, type, wantedSeason, wantedEp, meta, titles);
  if (!candidates.length) {
    console.log(`[AnimesUltra] saison ${wantedSeason} introuvable pour ${root.url}`);
    return [];
  }

  // Certaines fiches du site sont incomplètes (épisode absent) : on essaie les
  // candidats suivants, puis l'épisode existant le plus proche de la fiche.
  let chosen = null;
  let servers = null;
  for (const candidate of candidates) {
    if (isAborted(signal) || isBudgetExhausted(startTime, BUDGET_MS)) break;
    servers = await fetchEpisode(candidate.entry.url, candidate.episode, ctx);
    if (servers && servers.length) {
      chosen = candidate;
      break;
    }
    const near = await nearestEpisode(candidate.entry.url, candidate.episode, ctx);
    if (near && near !== candidate.episode) {
      servers = await fetchEpisode(candidate.entry.url, near, ctx);
      if (servers && servers.length) {
        chosen = { entry: candidate.entry, episode: near };
        break;
      }
    }
  }

  if (!chosen || !servers || !servers.length) {
    console.log(`[AnimesUltra] aucun lecteur pour ${root.url} S${wantedSeason}E${wantedEp}`);
    return [];
  }

  const prefs = getPrefs();
  const streams = await resolveServers(servers, prefs, chosen.episode, startTime, { signal });
  console.log(
    `[AnimesUltra] ${type} ${id}${type === 'tv' ? ` S${wantedSeason}E${wantedEp}` : ''} → ${chosen.entry.url} ep ${chosen.episode} · ${streams.length} flux`,
  );
  return streams;
}
