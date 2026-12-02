import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';
import { TIMEOUTS } from './config.js';

module.exports = {
  getStreams: createProvider('DessinAnime', extractStreams, { timeout: TIMEOUTS.PROVIDER }),

  // UI de réglages — NuvioMobile. Les pages /movie/* et /tv/* sont lues
  // normalement (contournement de la règle WAF par double slash) : le cookie
  // n'est qu'un secours si Cloudflare durcit la règle.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'DessinAnime' },
    {
      type: 'info',
      label:
        "Aucun réglage n'est requis : le provider lit les fiches, les saisons et les " +
        "lecteurs du site, puis résout les flux via l'API du site (relay mp4/HLS). " +
        "Le cookie cf_clearance n'est utile qu'en secours si Cloudflare bloque à nouveau.",
    },
    {
      type: 'text',
      key: 'cfClearance',
      label: 'Cookie cf_clearance (secours)',
      description:
        "Facultatif. Valeur du cookie cf_clearance (ou la ligne Cookie complète) si les pages " +
        "de contenu sont bloquées. Expire en quelques heures : rechargez le site dans le " +
        "navigateur pour le renouveler.",
      placeholder: 'cf_clearance=...',
      isPassword: true,
    },
    {
      type: 'text',
      key: 'userAgent',
      label: 'User-Agent du navigateur (secours)',
      description:
        "Facultatif. Doit être EXACTEMENT le même UA que le navigateur qui a obtenu le cookie " +
        "(sinon le cookie est invalidé).",
      placeholder: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...',
    },
    {
      type: 'select',
      key: 'language',
      label: 'Langue',
      description: 'Limite les sources à une version quand elle existe sur la fiche.',
      defaultValue: 'all',
      options: [
        { label: 'Tout (VF + VOSTFR)', value: 'all' },
        { label: 'VF uniquement', value: 'vf' },
        { label: 'VOSTFR uniquement', value: 'vostfr' },
      ],
    },
    {
      type: 'info',
      label:
        "La langue est une préférence : le provider classe VF et VOSTFR dans cet ordre " +
        "mais garde l'autre version quand la première n'existe pas sur la fiche.",
    },
  ]),
};
