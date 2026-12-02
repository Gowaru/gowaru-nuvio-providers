/**
 * Extracteurs dédiés d'hôtes pour DessinAnime (dessinanime.cc).
 *
 * Le site résout lui-même la plupart de ses lecteurs via
 * `/api/stream?playerId=…`, mais deux familles d'hôtes ne sont PAS prises en
 * charge par cette API (« Lecteur non pris en charge ») et le résolveur
 * partagé du repo échoue ou perdu :
 *
 *  - vidzy (`vidzy.org` / miroirs) : la page d'embed contient une config
 *    VideoJS `sources: [{src: "https://u14.vidzy.org/hls2/…/master.m3u8?…"}]`
 *    et un LEURRE `…/troll/master.m3u8` (fsvid) à ne jamais renvoyer —
 *    vérifié en live : `vidzy.org/embed-XXXX.html` → 200, master HLS 176 o.
 *  - vidhide / morencius / smoothpre : même plateforme (clone vidhide, pages
 *    identiques), la page masque ses sources dans un packer
 *    `eval(function(p,a,c,k,e,d)…)` ; `unpack` du repo le dépaquette. Les
 *    fichiers sont éphémères : une page « File is no longer available… »
 *    signifie que la source a expiré, on renvoie null sans insister.
 *
 * Les erreurs réseau sont avalées : un hôte muet ne doit pas casser les
 * autres lecteurs de la fiche.
 */

import { fetchText } from './http.js';
import { unpack } from '../utils/resolvers.js';
import { TIMEOUTS } from './config.js';

const VIDZY_REFERER = 'https://vidzy.live/';

// Familles d'hôtes : vidzy d'un côté, la plateforme vidhide (miroirs
// morencius, smoothpre…) de l'autre, qui partagent page et packer.
const VIDHIDE_HOSTS = /vidhide|morencius|smoothpre/i;

// Leurres anti-scraper : vidzy/fsvid publient un faux master `troll/` et des
// pages de vérification qui ne sont pas jouables.
const DECOY = /\/troll\/|fsvid\.|wearechecking|checking your browser/i;
const DEAD_FILE = /no longer available|has been deleted|has expired|file not found/i;

/**
 * En-têtes de lecture par hôte.
 *
 * Vidzy (vérifié en live) :
 *  - pas d'`Origin` (le CDN rend alors le master leurre de 176 o) ;
 *  - pas d'User-Agent façon Chrome (même leurre) ; un UA de lecteur
 *    Android (`stagefright`) reçoit la playlist média ; `okhttp` → 403.
 * Vidhide / morencius / smoothpre : le Referer de l'hôte lui-même suffit
 * (calculé depuis l'URL d'embed, les miroirs changent de domaine).
 */
function buildHeadersFor(kind, embedUrl) {
  if (kind === 'vidzy') {
    return {
      Referer: VIDZY_REFERER,
      'User-Agent': 'stagefright/1.2 (Linux;Android 14)',
    };
  }
  return { Referer: originOf(embedUrl) };
}

/** Origine d'une URL (`https://hote/`) — Referer attendu par les CDN.
 * @returns {string}
 */
function originOf(url) {
  try {
    return new URL(String(url)).origin + '/';
  } catch (e) {
    return '';
  }
}

/**
 * Famille d'hôte prise en charge par cet extracteur.
 * @param {{host?:string,url?:string}} player
 * @returns {'vidzy'|'vidhide'|''}
 */
export function hostKind(player) {
  const label = String((player && player.host) || '') + ' ' + String((player && player.url) || '');
  if (/vidzy/i.test(label)) return 'vidzy';
  if (VIDHIDE_HOSTS.test(label)) return 'vidhide';
  return '';
}

/** Dé-échappe `\/` et les entités d'attribut d'une page d'embed. */
function deescape(text) {
  return String(text || '')
    .replace(/\\\//g, '/')
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/&amp;/g, '&');
}

/**
 * URL média jouable dans un texte : HLS prioritaire (`master.m3u8`), puis
 * n'importe quel `.m3u8`, puis `.mp4`. Les leurres sont écartés.
 * @returns {string} URL absolue ou ''
 */
function pickMediaUrl(text) {
  const urls = [];
  for (const m of deescape(text).matchAll(/https?:\/\/[^\s"'<>\\]+/g)) {
    const url = m[0];
    if (!/\.(m3u8|mp4)(\?|$)/i.test(url)) continue;
    if (DECOY.test(url)) continue;
    if (urls.indexOf(url) === -1) urls.push(url);
  }
  if (!urls.length) return '';
  const master = urls.find((u) => /master\.m3u8/i.test(u));
  if (master) return master;
  return urls.find((u) => /\.m3u8/i.test(u)) || urls[0];
}

/**
 * Vidzy sert un master LEURRE : il n'annonce que son frère `index.m3u8`, qui
 * renvoie le master lui-même si on le demande SANS la query signée (playlist
 * auto-référente → le lecteur boucle et le flux ne démarre jamais). La
 * playlist média réelle est donc `index.m3u8?t=…`, avec la query du master.
 * @returns {string} URL jouable
 */
function playableVidzyUrl(url) {
  try {
    const master = new URL(url);
    if (!/\/master\.m3u8$/i.test(master.pathname)) return url;
    const sibling = new URL('index.m3u8', master);
    sibling.search = master.search;
    return sibling.href;
  } catch (e) {
    return url;
  }
}

function buildResult(url, kind, embedUrl) {
  const hls = /\.m3u8(\?|$)/i.test(url);
  return {
    url,
    quality: 'HD',
    subtitle: null,
    type: hls ? 'hls' : 'mp4',
    headers: buildHeadersFor(kind, embedUrl),
  };
}

/** Vidzy : HLS en clair dans la config VideoJS de la page d'embed. */
async function resolveVidzy(player, options) {
  const page = await fetchText(player.url, {
    timeout: TIMEOUTS.PAGE,
    retries: 0,
    referer: VIDZY_REFERER,
    signal: options && options.signal,
  });
  if (!page) return null;
  const url = pickMediaUrl(page);
  if (!url) return null;
  return buildResult(playableVidzyUrl(url), 'vidzy', player.url);
}

/**
 * Plateforme vidhide (morencius, smoothpre…) : sources cachées dans un packer,
 * fichiers éphémères.
 */
async function resolveVidhide(player, options) {
  // Ces miroirs répondent en ~20 s de TTFB et servent des fichiers éphémères :
  // un seul essai (pas de retry), l'appelant décide s'il vaut le coup.
  const page = await fetchText(player.url, {
    timeout: TIMEOUTS.PAGE,
    retries: 0,
    referer: originOf(player.url),
    signal: options && options.signal,
  });
  if (!page) return null;
  if (DEAD_FILE.test(page)) {
    console.log('[DessinAnime] ' + hostName(player.url) + ' : fichier expiré (' + player.url + ')');
    return null;
  }
  const body = page.indexOf('p,a,c,k,e,d') !== -1 ? unpack(page) : page;
  const url = pickMediaUrl(body);
  return url ? buildResult(url, 'vidhide', player.url) : null;
}

/** Nom court d'un hôte pour les logs (`smoothpre.com` → `smoothpre`). */
function hostName(url) {
  try {
    return new URL(String(url)).hostname.replace(/^www\./, '').split('.')[0];
  } catch (e) {
    return 'vidhide';
  }
}

/**
 * Résout un lecteur d'hôte dédié.
 * @param {{id?:string,host?:string,name?:string,url?:string,language?:string}} player
 * @param {{signal?:any}} [options]
 * @returns {Promise<{url:string,quality:string,subtitle:null,type:string,headers:object}|null>}
 */
export async function resolveHostPlayer(player, options = {}) {
  const kind = hostKind(player);
  if (!kind || !player || !player.url) return null;
  const url = String(player.url);
  if (!/^https?:\/\//.test(url)) return null;
  try {
    if (kind === 'vidzy') return await resolveVidzy({ url }, options);
    return await resolveVidhide({ url }, options);
  } catch (e) {
    console.log('[DessinAnime] ' + kind + ' en échec: ' + (e && e.message));
    return null;
  }
}
