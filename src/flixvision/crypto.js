/**
 * Déchiffrement des réponses `api.wecollege.net/{serveur}/sources` (vidy.st).
 *
 * Le flux est : base64url(payload) → XOR avec un keystream dérivé de la graine
 * (`/seed?mediaId=…`) → en-tête magique `mv m1` → JSON clair.
 *
 * Particularités relevées dans le bundle de vidy :
 *  - la clé passée par le client (`b35ebba4`) est numériquement égale au
 *    tmdbId (vérifié en live sur plusieurs titres) ;
 *  - la branche « S-box » de la dérivation est du code mort : `I(len)` teste
 *    `len*(len+1) & 1 === 1`, or ce produit est toujours pair.
 *
 * Portage fidèle (QuickJS : pas de TextDecoder sur NuvioTV, atob polyfillé).
 */

const CONSTS = [
  1116352408, 1899447441, 3049323471, 3921009573, 961987163, 1508970993,
  2453635748, 2870763221, 3624381080, 310598401, 607225278, 1426881987,
  1925078388, 2162078206, 2614888103, 3248222580,
];
const MAGIC = [109, 118, 109, 49]; // "mvm1"

/** Finalisation murmur3 (identique au bundle). */
function fmix(e) {
  e >>>= 0;
  e ^= e >>> 16;
  e = Math.imul(e, 2246822507) >>> 0;
  e ^= e >>> 13;
  e = Math.imul(e, 3266489909) >>> 0;
  e ^= e >>> 16;
  return e >>> 0;
}

function rotl(e, t) {
  e >>>= 0;
  t &= 31;
  return t === 0 ? e >>> 0 : ((e << t) | (e >>> (32 - t))) >>> 0;
}

function isEven(e) {
  return (e * (e + 1) & 1) === 0;
}

/** Table de 61 mots + accumulateur, dérivés de la graine. */
function initState(seed, key) {
  const table = new Array(61);
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
  }
  h = fmix(h);
  const k = (typeof key === 'number' ? key : Number(key) || 0) >>> 0;
  let s = fmix(h ^ fmix((k ^ 2654435769) >>> 0)) >>> 0;
  for (let i = 0; i < 8; i++) {
    if (isEven(i)) {
      const idx = s % 61;
      s = rotl((s + 2654435769) >>> 0, 7 + (7 & i));
      table[idx] = (s ^ fmix(s)) >>> 0;
      s = fmix((s + idx) >>> 0);
    } else {
      table[i] = CONSTS[15 & i];
    }
  }
  return { S: table, acc: fmix(2779096485 ^ s) >>> 0 };
}

/** Un mot de keystream (PRNG du bundle). */
function nextWord(state, n) {
  const S = state.S;
  let acc = state.acc;
  const d = acc % 61;
  const missing = 0 - Number(d in S);
  const i = S[d] >>> 0;
  const s = (i ^ Math.imul(2654435769, n + 1)) >>> 0;
  let l = ((acc ^ s) >>> 0 | (acc & s & missing) >>> 0) >>> 0;
  l = (rotl((l + acc) >>> 0, 31 & d) ^ rotl(acc, 31 & Math.imul(d, 7))) >>> 0;
  acc = fmix((l + 2654435769) >>> 0);
  S[d] = acc >>> 0;
  state.acc = acc;
  return acc >>> 0;
}

/** base64 / base64url → octets (atob polyfillé sur les deux runtimes). */
function decodeBase64(text) {
  const clean = String(text || '').trim()
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const padded = clean + '='.repeat((4 - (clean.length % 4)) % 4);
  if (typeof atob === 'function') {
    const bin = atob(padded);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  // Repli manuel (aucun atob disponible)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes = [];
  let buffer = 0;
  let bits = 0;
  for (let i = 0; i < padded.length; i++) {
    const c = padded[i];
    if (c === '=') break;
    const v = chars.indexOf(c);
    if (v < 0) continue;
    buffer = (buffer << 6) | v;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 255);
    }
  }
  return new Uint8Array(bytes);
}

/** UTF-8 → chaîne (TextDecoder absent sur NuvioTV). */
function utf8Decode(bytes) {
  let out = '';
  let i = 0;
  while (i < bytes.length) {
    const b = bytes[i++];
    let code;
    if (b < 0x80) code = b;
    else if (b >= 0xc0 && b < 0xe0) code = ((b & 0x1f) << 6) | (bytes[i++] & 0x3f);
    else if (b >= 0xe0 && b < 0xf0) code = ((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
    else if (b >= 0xf0) {
      code = ((b & 0x07) << 18) | ((bytes[i++] & 0x3f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
    } else code = 0xfffd;
    if (code > 0xffff) {
      code -= 0x10000;
      out += String.fromCharCode(0xd800 + (code >> 10), 0xdc00 + (code & 0x3ff));
    } else {
      out += String.fromCharCode(code);
    }
  }
  return out;
}

/**
 * Déchiffre une réponse `…/sources`.
 * @param {string} payload - base64url renvoyé par l'API
 * @param {string} seed - graine `x.y` renvoyée par /seed
 * @param {number|string} key - tmdbId
 * @returns {string} JSON en clair
 */
export function decryptPayload(payload, seed, key) {
  const data = decodeBase64(payload);
  if (!data.length) throw new Error('payload vide');
  const state = initState(String(seed || ''), key);
  const stream = new Uint8Array(data.length);
  let n = 0;
  for (let i = 0; i < data.length;) {
    const w = nextWord(state, n++);
    stream[i++] = w & 255;
    if (i < data.length) stream[i++] = (w >>> 8) & 255;
    if (i < data.length) stream[i++] = (w >>> 16) & 255;
    if (i < data.length) stream[i++] = (w >>> 24) & 255;
  }
  for (let i = 0; i < stream.length; i++) stream[i] ^= data[i];
  for (let i = 0; i < MAGIC.length; i++) {
    if (stream[i] !== MAGIC[i]) throw new Error('clé ou graine invalide');
  }
  return utf8Decode(stream.subarray(MAGIC.length));
}
