#!/usr/bin/env node

/**
 * Linter des règles runtime Nuvio (TV + Mobile).
 *
 * Vérifie dans `src/` les patterns qui cassent SILENCIEUSEMENT sur au moins
 * un des deux runtimes QuickJS. Codes de sortie : 0 = OK, 1 = violations.
 *
 * Règles et leur origine :
 *  1. header-case        — les apps testent `User-Agent`/`Content-Type` en casse
 *                          exacte ; une clé minuscules fait doubler l'UA (TV) ou
 *                          perdre le bon Content-Type (POST TV).
 *  2. cheerio-method     — le polyfill cheerio n'expose pas .closest/.hasClass/
 *                          .siblings/.parents/.nextAll/.prevAll ; .parent() est
 *                          toujours vide ; .children(sel) renvoie TOUS les
 *                          descendants ; .filter('sel') renvoie le wrapper
 *                          inchangé (silencieux !).
 *  3. jquery-pseudo      — :first/:last/:eq()/:gt()/:lt() ne sont pas supportés.
 *  4. timer              — setTimeout/setInterval absents sur NuvioTV.
 *  5. textcodec          — TextEncoder/TextDecoder absents sur NuvioTV (à
 *                          garder dans les helpers qui testent le runtime).
 *  6. aes-ctr            — AES-CTR refusé par NuvioMobile (crypto.subtle et
 *                          shim CryptoJS) → passer par aesCtrDecryptViaEcb().
 *  7. headers-object     — `new Headers()` n'existe pas dans les polyfills.
 *  8. raw-response-json  — response.json() renvoie null (pas de throw) : à
 *                          toujours garder.
 */

const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const IGNORED_DIRS = new Set(['node_modules', '.git']);

/** Fichiers autorisés à parler de setTimeout/TextEncoder/CryptoJS directement. */
const RUNTIME_HELPER_FILES = new Set([
    path.join('src', 'utils', 'resolvers.js'),
    path.join('src', 'utils', 'logger.js'),
    path.join('src', 'jetanimes', 'byse.js'),
]);

const RULES = [
    {
        id: 'header-case',
        message: 'clé d\'en-tête critique en minuscules (User-Agent / Content-Type doivent garder leur casse)',
        test: (line) => /['"](user-agent|content-type|accept-encoding|accept-language|x-requested-with)['"]\s*:/.test(line),
    },
    {
        id: 'cheerio-method',
        message: 'méthode cheerio absente ou piégeuse dans le polyfill Nuvio (closest/hasClass/siblings/parents/nextAll/prevAll/parent/children/filter(sel))',
        test: (line) =>
            /\.(closest|hasClass|siblings|parents|nextAll|prevAll)\s*\(/.test(line) ||
            /\.parent\s*\(\s*\)/.test(line) ||
            /\.children\s*\(/.test(line) ||
            /\.filter\s*\(\s*['"`]/.test(line),
    },
    {
        id: 'jquery-pseudo',
        message: 'pseudo-sélecteur jQuery non supporté (:first, :last, :eq, :gt, :lt)',
        test: (line) => /:first\b|:last\b|:eq\s*\(|:gt\s*\(|:lt\s*\(/.test(line),
    },
    {
        id: 'headers-object',
        message: 'new Headers() n\'existe pas dans les polyfills runtime — utiliser un objet simple',
        test: (line) => /new\s+Headers\s*\(/.test(line),
    },
    {
        id: 'aes-ctr',
        message: 'AES-CTR refusé par NuvioMobile — utiliser aesCtrDecryptViaEcb() de utils/resolvers.js',
        test: (line) => /AES-CTR/.test(line) || /mode\.CTR/.test(line),
    },
];

const ERROR = [];
const WARN = [];

function isCommentOnlyLine(line) {
    const trimmed = line.trim();
    return trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*');
}

function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (IGNORED_DIRS.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            walk(full);
            continue;
        }
        if (!entry.name.endsWith('.js')) continue;
        if (full.includes(`${path.sep}utils${path.sep}vendor`)) continue;
        checkFile(full);
    }
}

function checkFile(full) {
    const rel = path.relative(path.join(__dirname, '..'), full);
    const isRuntimeHelper = RUNTIME_HELPER_FILES.has(rel);
    const lines = fs.readFileSync(full, 'utf8').split('\n');

    lines.forEach((line, index) => {
        const at = { file: rel, line: index + 1, text: line.trim().slice(0, 120) };
        const commentOnly = isCommentOnlyLine(line);
        // Feature-détection légitime : `typeof $(el).closest === 'function'`,
        // éventuellement sur la ligne précédente (ternaire sur 2 lignes).
        const prevLine = index > 0 ? lines[index - 1] : '';
        const featureDetected = /typeof\s+[^;]{0,80}[!=]==?\s*['"]function['"]/.test(line) ||
            (/typeof\s+[^;]{0,80}[!=]==?\s*['"]function['"]/.test(prevLine) && index + 1 < lines.length);

        for (const rule of RULES) {
            if (commentOnly) continue;
            if (isRuntimeHelper && (rule.id === 'header-case' || rule.id === 'aes-ctr')) continue;
            if (!rule.test(line)) continue;
            if (rule.id === 'cheerio-method' && featureDetected) continue;
            ERROR.push({ ...at, rule: rule.id, message: rule.message });
        }

        if (!isRuntimeHelper && !commentOnly) {
            if (/\bsetTimeout\s*\(|\bsetInterval\s*\(/.test(line)) {
                WARN.push({
                    ...at,
                    rule: 'timer',
                    message: 'setTimeout/setInterval absent sur NuvioTV — passer par sleep() (et garder HAS_NATIVE_TIMERS)',
                });
            }
            if (/new\s+TextEncoder\s*\(|new\s+TextDecoder\s*\(/.test(line)) {
                ERROR.push({
                    ...at,
                    rule: 'textcodec',
                    message: 'TextEncoder/TextDecoder absent sur NuvioTV — utiliser les helpers de utils/resolvers.js',
                });
            }
        }

        if (/response\.json\s*\(|res\.json\s*\(/.test(line) && !/await|try|catch|return/.test(line)) {
            WARN.push({
                ...at,
                rule: 'raw-response-json',
                message: 'response.json() renvoie null sans throw — entourer d\'un try/catch ou utiliser safeJson()',
            });
        }
    });
}

if (!fs.existsSync(SRC)) {
    console.error('❌ src/ introuvable');
    process.exit(1);
}

walk(SRC);

for (const w of WARN) {
    console.warn(`⚠️  ${w.file}:${w.line} [${w.rule}] ${w.message}\n    ${w.text}`);
}
for (const e of ERROR) {
    console.error(`❌ ${e.file}:${e.line} [${e.rule}] ${e.message}\n    ${e.text}`);
}

console.log(`\n${ERROR.length} erreur(s), ${WARN.length} avertissement(s)`);
process.exit(ERROR.length > 0 ? 1 : 0);
