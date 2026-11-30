import { extractStreams } from './extractor.js';
import { createProvider } from '../utils/resolvers.js';

// probePlayable : les hébergeurs `smoothpre/oneupload/embed4me` et le CDN
// tnmr.org sont filtrés à l'aveugle ; la sonde vérifie l'URL finale et écarte
// uniquement ce qui ne répond pas.
module.exports = { getStreams: createProvider('VoiranimeRip', extractStreams, { probePlayable: true }) };
