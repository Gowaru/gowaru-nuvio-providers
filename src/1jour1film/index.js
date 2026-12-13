import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';
import { TIMEOUTS } from './config.js';

module.exports = {
  getStreams: createProvider('1jour1film', extractStreams, { timeout: TIMEOUTS.PROVIDER }),

  // NuvioMobile uniquement ; NuvioTV injecte les réglages sans UI.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'Préférences 1jour1film' },
    {
      type: 'info',
      label:
        'Les flux VF viennent du lecteur SPlayer (master HLS, audio français + sous-titres FR/EN), ' +
        'complété par la fiche du site pour les films récents. Les lecteurs VO du site ' +
        '(vidsrc, vidfast, vidnest, fluxora) sont bloqués côté serveur et ne sont pas proposés.',
    },
    {
      type: 'select',
      key: 'language',
      label: 'Langue préférée',
      description: 'Les flux VF sont prioritaires ; les sous-titres restent disponibles.',
      defaultValue: 'all',
      options: [
        { label: 'Tout', value: 'all' },
        { label: 'VF uniquement', value: 'vf' },
      ],
    },
  ]),
};
