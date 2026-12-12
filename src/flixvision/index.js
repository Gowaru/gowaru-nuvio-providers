import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';
import { TIMEOUTS } from './config.js';

module.exports = {
  getStreams: createProvider('FlixVision', extractStreams, { timeout: TIMEOUTS.PROVIDER }),

  // NuvioMobile uniquement ; NuvioTV injecte les réglages sans UI.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'Préférences FlixVision' },
    {
      type: 'info',
      label:
        'Les flux viennent de l’API du lecteur Vidy utilisée par flixvision.xyz. ' +
        'Le serveur Paris fournit la piste française (VF), Miami la version originale.',
    },
    {
      type: 'select',
      key: 'language',
      label: 'Langue préférée',
      description: 'Filtre les serveurs interrogés (aucun impact sur la qualité).',
      defaultValue: 'all',
      options: [
        { label: 'Tout (VF + VO)', value: 'all' },
        { label: 'VF uniquement', value: 'vf' },
        { label: 'VO uniquement', value: 'vo' },
      ],
    },
  ]),
};
