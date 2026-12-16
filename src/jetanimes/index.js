import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';

module.exports = {
  getStreams: createProvider('Jetanimes', extractStreams),
  // Settings UI — NuvioMobile.
  // The site publishes mostly VOSTFR; a few episodes have a real VF dub
  // (detected from the player title). The filter only hides one language
  // when both exist.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'Jetanimes' },
    {
      type: 'info',
      label: "Le plugin lit le catalogue de on.jetanimes.com (séries, épisodes et films) et résout les lecteurs VidHide et Byse (captcha PoW + flux chiffré).",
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
      label: "La VF n'est proposée que si le site publie un doublage français pour l'épisode demandé ; sinon le plugin renvoie la VOSTFR.",
    },
  ]),
};
