/**
 * HTTP AnimesUltra (nouveau site Next.js).
 *
 * Une seule route utile : `/v2/api/graphql` en POST JSON. `fetch` brut plutôt
 * que `safeFetch` : les requêtes sont des POST (jamais cachés) et on veut un
 * timeout court + une erreur silencieuse (0 flux) plutôt qu'une exception.
 */

import { isAborted } from '../utils/resolvers.js';
import { HEADERS, SITE, TIMEOUTS } from './config.js';

function timeoutSignal(ms) {
  try {
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      return AbortSignal.timeout(ms);
    }
  } catch (e) {}
  return undefined;
}

/**
 * Requête GraphQL.
 * @param {string} query
 * @param {object} [variables]
 * @param {{signal?:any, timeout?:number}} [ctx]
 * @returns {Promise<object|null>} `data` de la réponse, ou null
 */
export async function gql(query, variables = {}, ctx = {}) {
  if (isAborted(ctx.signal)) return null;
  const timeout = ctx.timeout || TIMEOUTS.GQL;
  const effective = ctx.signal || timeoutSignal(timeout);
  let res;
  try {
    res = await fetch(SITE.GQL, {
      method: 'POST',
      headers: HEADERS,
      body: JSON.stringify({ query, variables }),
      signal: effective,
    });
  } catch (e) {
    if (!isAborted(ctx.signal)) {
      console.log(`[AnimesUltra] réseau: ${(e && e.message) || 'pas de réponse'}`);
    }
    return null;
  }
  if (!res) return null;
  let text = '';
  try {
    text = await res.text();
  } catch (e) {
    text = '';
  }
  if (res.status !== 200) {
    console.log(`[AnimesUltra] GraphQL HTTP ${res.status}`);
    return null;
  }
  let payload = null;
  try {
    payload = JSON.parse(text);
  } catch (e) {
    console.log('[AnimesUltra] GraphQL: réponse non JSON');
    return null;
  }
  if (payload && payload.errors && payload.errors.length && !payload.data) {
    console.log(`[AnimesUltra] GraphQL: ${payload.errors[0].message}`);
    return null;
  }
  return payload ? payload.data : null;
}
