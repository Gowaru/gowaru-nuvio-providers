import { extractStreams } from './extractor.js';
import { createProvider } from '../utils/resolvers.js';

// probePlayable : sonde l'URL FINALE (après expansion HLS) et écarte les flux
// qui ne répondent pas (cdn-tnmr 403, variante morte) — cause n°1 des
// « la vidéo ne se lance jamais » sur ce provider.
module.exports = { getStreams: createProvider('FrenchManga', extractStreams, { probePlayable: true }) };
