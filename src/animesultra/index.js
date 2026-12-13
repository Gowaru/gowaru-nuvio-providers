import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';
import { TIMEOUTS } from './config.js';

module.exports = {
  getStreams: createProvider('AnimesUltra', extractStreams, {
    timeout: TIMEOUTS.PROVIDER,
    quality: { includeCodec: true, includeFps: true },
  }),

  onSettings: createSettingsLayout([
    { type: 'header', label: 'AnimesUltra' },
    {
      type: 'info',
      label:
        'Aucun réglage requis : le provider lit le catalogue et les lecteurs via ' +
        "l'API GraphQL du site (ww.animesultra.space), puis résout les flux HLS/MP4 " +
        'directement (Ansembed, Uqload, myTV, mail.ru…).',
    },
    {
      type: 'select',
      key: 'language',
      label: 'Langue',
      description: 'Ordre de priorité des sources quand le site sert les deux versions.',
      defaultValue: 'all',
      options: [
        { label: 'VF puis VOSTFR', value: 'all' },
        { label: 'VF uniquement en premier', value: 'vf' },
        { label: 'VOSTFR uniquement en premier', value: 'vostfr' },
      ],
    },
    {
      type: 'info',
      label:
        "La langue est une préférence : les deux versions restent proposées quand elles " +
        'existent sur la fiche.',
    },
  ]),
};
