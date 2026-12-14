import { extractStreams } from './extractor.js';
import { createProvider, createSettingsLayout } from '../utils/resolvers.js';

module.exports = {
  getStreams: createProvider('Fluneo', extractStreams),
  // UI de réglages — NuvioMobile.
  // myfluneo.eu est protégé par Cloudflare sur TOUT le domaine : le plugin
  // passe par un lecteur web (r.jina.ai) par défaut. Un cookie cf_clearance
  // permet d'utiliser la voie directe quand il est valide.
  onSettings: createSettingsLayout([
    { type: 'header', label: 'Fluneo' },
    {
      type: 'info',
      label: "myfluneo.eu est protégé par Cloudflare : le plugin lit le site via un lecteur web (r.jina.ai) par défaut. Vous pouvez aussi fournir un cookie cf_clearance pour utiliser la voie directe.",
    },
    {
      type: 'toggle',
      key: 'reader',
      label: 'Repli lecteur web (r.jina.ai)',
      description: "Activé : si le site répond « Cloudflare challenge » (ou sans cookie), la page est lue via r.jina.ai. Désactivez-le pour interdire tout appel à ce service tiers.",
      defaultValue: true,
    },
    {
      type: 'text',
      key: 'readerKey',
      label: 'Clé API du lecteur (optionnel)',
      description: "Jeton r.jina.ai (Bearer) pour augmenter le quota de requêtes.",
      placeholder: 'jina_...',
      isPassword: true,
    },
    {
      type: 'text',
      key: 'cfClearance',
      label: 'Cookie cf_clearance (optionnel)',
      description: "Valeur du cookie cf_clearance (ou la ligne Cookie complète). Voie directe plus rapide, expire en quelques heures.",
      placeholder: 'cf_clearance=...',
      isPassword: true,
    },
    {
      type: 'text',
      key: 'userAgent',
      label: 'User-Agent du navigateur (optionnel)',
      description: "À renseigner avec le cookie : doit être EXACTEMENT le même UA que le navigateur qui a obtenu le cookie.",
      placeholder: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) ...',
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
    { type: 'info', label: "Le lecteur web lit la page comme un navigateur : il contourne le challenge sans cookie. Les URL des pages lues sont envoyées à r.jina.ai." },
  ]),
};
