import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';

module.exports = {
  getStreams: createProvider('ToonAnime', extractStreams),
  // Settings UI — NuvioMobile.
  // The site is readable directly (no Cloudflare challenge); only the
  // fallback for pages over 1 MiB (long series: One Piece, etc.) goes
  // through a web reader (r.jina.ai) with a targeted selector.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'ToonAnime' },
    {
      type: 'info',
      label: "Le plugin lit le catalogue et les pages d'épisode de v3.toonanimetv.com. Pour les fiches très longues (plus de 1 000 épisodes), la page dépasse la limite du runtime : la partie lecteurs est alors relue via le lecteur web r.jina.ai.",
    },
    {
      type: 'select',
      key: 'language',
      label: 'Langue',
      description: 'Limite les sources à une version quand elle existe.',
      defaultValue: 'all',
      options: [
        { label: 'Tout (VF + VOSTFR)', value: 'all' },
        { label: 'VF uniquement', value: 'vf' },
        { label: 'VOSTFR uniquement', value: 'vostfr' },
      ],
    },
    {
      type: 'info',
      label: "La VF n'est proposée que si le site publie un doublage français pour l'épisode demandé ; sinon le plugin renvoie la VOSTFR (hardsub FR ou flux avec sous-titres français).",
    },
  ]),
};
