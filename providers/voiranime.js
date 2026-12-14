/**
 * voiranime - Built from src/voiranime/
 * Generated: 2026-12-14T21:38:41.529321492Z
 */
var __provider = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __objRest = (source, exclude) => {
    var target = {};
    for (var prop in source)
      if (__hasOwnProp.call(source, prop) && exclude.indexOf(prop) < 0)
        target[prop] = source[prop];
    if (source != null && __getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(source)) {
        if (exclude.indexOf(prop) < 0 && __propIsEnum.call(source, prop))
          target[prop] = source[prop];
      }
    return target;
  };
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __commonJS = (cb, mod) => function __require2() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __async = (__this, __arguments, generator) => {
    return new Promise((resolve, reject) => {
      var fulfilled = (value) => {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      };
      var rejected = (value) => {
        try {
          step(generator.throw(value));
        } catch (e) {
          reject(e);
        }
      };
      var step = (x) => x.done ? resolve(x.value) : Promise.resolve(x.value).then(fulfilled, rejected);
      step((generator = generator.apply(__this, __arguments)).next());
    });
  };

  // src/utils/turnstile.js
  function delay(ms) {
    const d = Number(ms) > 0 ? Number(ms) : 0;
    if (HAS_TIMERS) return new Promise((resolve) => setTimeout(resolve, d));
    const target = Date.now() + d;
    return new Promise((resolve) => {
      const check = () => Date.now() >= target ? resolve() : Promise.resolve().then(check);
      check();
    });
  }
  function readSettings() {
    try {
      if (typeof globalThis !== "undefined" && globalThis.SCRAPER_SETTINGS && typeof globalThis.SCRAPER_SETTINGS === "object") {
        return globalThis.SCRAPER_SETTINGS;
      }
    } catch (e) {
    }
    return {};
  }
  function getTurnstileSolverConfig() {
    const s = readSettings();
    const apiKey = typeof s.turnstileApiKey === "string" ? s.turnstileApiKey.trim() : "";
    const service = (typeof s.turnstileService === "string" ? s.turnstileService : "capsolver").toLowerCase();
    const enabled = s.turnstileEnabled === true || s.turnstileEnabled === "true";
    return { enabled: enabled && apiKey.length > 0, service, apiKey };
  }
  function isTurnstileSolverEnabled() {
    return getTurnstileSolverConfig().enabled;
  }
  function extractTurnstileSitekey(html) {
    const text = String(html || "");
    const patterns = [
      /data-sitekey=["']([^"']+)["']/,
      /turnstile\.render\([^)]*?sitekey\s*:\s*["']([^"']+)["']/,
      /sitekey\s*:\s*["']([^"']+)["']/
    ];
    for (const re of patterns) {
      const m = text.match(re);
      if (m && m[1]) return m[1];
    }
    return null;
  }
  function postJson(url, body, timeoutMs) {
    return __async(this, null, function* () {
      try {
        const res = yield fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(body),
          signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : void 0
        });
        if (!res) return null;
        const json = yield res.json().catch(() => null);
        return json && typeof json === "object" ? json : null;
      } catch (e) {
        return null;
      }
    });
  }
  function getJson(url, timeoutMs) {
    return __async(this, null, function* () {
      try {
        const res = yield fetch(url, {
          headers: { Accept: "application/json" },
          signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : void 0
        });
        if (!res) return null;
        const json = yield res.json().catch(() => null);
        return json && typeof json === "object" ? json : null;
      } catch (e) {
        return null;
      }
    });
  }
  function solveWithCapSolver(apiKey, pageUrl, sitekey, deadline) {
    return __async(this, null, function* () {
      const created = yield postJson("https://api.capsolver.com/createTask", {
        clientKey: apiKey,
        task: { type: "AntiTurnstileTaskProxyLess", websiteURL: pageUrl, websiteKey: sitekey }
      }, 8e3);
      if (!created || created.errorId || !created.taskId) {
        if (created && created.errorCode) console.warn(`[Turnstile] CapSolver refus: ${created.errorCode}`);
        return null;
      }
      while (Date.now() < deadline) {
        yield delay(POLL_INTERVAL_MS);
        const res = yield postJson("https://api.capsolver.com/getTaskResult", {
          clientKey: apiKey,
          taskId: created.taskId
        }, 8e3);
        if (!res) continue;
        if (res.status === "ready" && res.solution && res.solution.token) return res.solution.token;
        if (res.errorId) {
          if (res.errorCode) console.warn(`[Turnstile] CapSolver erreur: ${res.errorCode}`);
          return null;
        }
      }
      return null;
    });
  }
  function solveWith2Captcha(apiKey, pageUrl, sitekey, deadline) {
    return __async(this, null, function* () {
      const form = `key=${encodeURIComponent(apiKey)}&method=turnstile&sitekey=${encodeURIComponent(sitekey)}&pageurl=${encodeURIComponent(pageUrl)}&json=1`;
      const created = yield getJson(`https://2captcha.com/in.php?${form}`, 8e3);
      if (!created || created.status !== 1 || !created.request) {
        if (created && created.request) console.warn(`[Turnstile] 2Captcha refus: ${created.request}`);
        return null;
      }
      while (Date.now() < deadline) {
        yield delay(POLL_INTERVAL_MS);
        const res = yield getJson(
          `https://2captcha.com/res.php?key=${encodeURIComponent(apiKey)}&action=get&id=${encodeURIComponent(created.request)}&json=1`,
          8e3
        );
        if (!res) continue;
        if (res.status === 1 && typeof res.request === "string") return res.request;
        if (res.request && res.request !== "CAPCHA_NOT_READY") {
          console.warn(`[Turnstile] 2Captcha erreur: ${res.request}`);
          return null;
        }
      }
      return null;
    });
  }
  function solveTurnstile() {
    return __async(this, arguments, function* ({ pageUrl, sitekey, html, budgetMs } = {}) {
      const cfg = getTurnstileSolverConfig();
      if (!cfg.enabled) return null;
      if (!pageUrl || typeof pageUrl !== "string") return null;
      const key = sitekey || extractTurnstileSitekey(html);
      if (!key) {
        console.warn("[Turnstile] Sitekey introuvable dans la page embed");
        return null;
      }
      const budget = Number(budgetMs) > 0 ? Number(budgetMs) : SOLVE_BUDGET_MS;
      const deadline = Date.now() + budget;
      try {
        const token = cfg.service === "2captcha" ? yield solveWith2Captcha(cfg.apiKey, pageUrl, key, deadline) : yield solveWithCapSolver(cfg.apiKey, pageUrl, key, deadline);
        if (token) console.log("[Turnstile] Challenge r\xE9solu par le solveur configur\xE9");
        else console.warn("[Turnstile] Solveur: pas de token dans le budget imparti");
        return token || null;
      } catch (e) {
        return null;
      }
    });
  }
  var SOLVE_BUDGET_MS, POLL_INTERVAL_MS, HAS_TIMERS;
  var init_turnstile = __esm({
    "src/utils/turnstile.js"() {
      SOLVE_BUDGET_MS = 12e3;
      POLL_INTERVAL_MS = 2500;
      HAS_TIMERS = typeof setTimeout === "function";
    }
  });

  // src/utils/resolvers.js
  function isTruncatedBody(text) {
    return typeof text === "string" && text.endsWith(RUNTIME_TRUNCATION_SUFFIX);
  }
  function responseLooksHtml(response, bodyText) {
    let ctype = "";
    try {
      ctype = response && response.headers && typeof response.headers.get === "function" ? response.headers.get("content-type") || "" : "";
    } catch (e) {
      ctype = "";
    }
    if (/html/i.test(ctype)) return true;
    const sniffable = !ctype || /text\/plain/i.test(ctype);
    if (!sniffable) return false;
    return /^\s*<(!doctype|html|\?xml|head|body)/i.test(bodyText || "");
  }
  function looksSilentlyTruncatedHtml(response, bodyText) {
    if (typeof bodyText !== "string" || bodyText.length < SILENT_TRUNCATION_MIN_CHARS) return false;
    if (!responseLooksHtml(response, bodyText)) return false;
    if (!/<html[\s>]/i.test(bodyText)) return false;
    return !/<\/html\s*>/i.test(bodyText);
  }
  function sleep(ms) {
    const delay2 = Number(ms) > 0 ? Number(ms) : 0;
    if (HAS_NATIVE_TIMERS) {
      return new Promise((resolve) => {
        setTimeout(resolve, delay2);
      });
    }
    const capped = Math.min(delay2, TV_BUSY_WAIT_MAX_MS);
    if (capped < delay2) {
      console.warn(`[sleep] NuvioTV: spin plafonn\xE9 \xE0 ${capped}ms (demand\xE9 ${delay2}ms)`);
    }
    const target = Date.now() + capped;
    return new Promise((resolve) => {
      const check = () => Date.now() >= target ? resolve() : Promise.resolve().then(check);
      check();
    });
  }
  function createRateLimiter(baseDelay = 1e3, jitterPercent = 0.3) {
    const lastRequest = /* @__PURE__ */ new Map();
    return function rateLimit2(domain) {
      return __async(this, null, function* () {
        const now = Date.now();
        const last = lastRequest.get(domain) || 0;
        const elapsed = now - last;
        const jitter = baseDelay * jitterPercent * (Math.random() * 2 - 1);
        const delay2 = Math.max(0, baseDelay + jitter - elapsed);
        if (delay2 > 0) {
          yield sleep(delay2);
        }
        lastRequest.set(domain, Date.now());
      });
    };
  }
  function createProviderRateLimiter(baseDelay = 200, jitterPercent = 0.4) {
    return createRateLimiter(baseDelay, jitterPercent);
  }
  function fetchWithRetry(_0) {
    return __async(this, arguments, function* (fetchFn, opts = {}) {
      var _a, _b;
      const retries = (_a = opts.retries) != null ? _a : 2;
      const delays = (_b = opts.delays) != null ? _b : RETRY_DELAYS;
      let lastError;
      for (let i = 0; i <= retries; i++) {
        try {
          return yield fetchFn();
        } catch (err) {
          lastError = err;
          if (err.message && /HTTP error 4/.test(err.message) && !/HTTP error 429/.test(err.message)) throw err;
          if (i === retries) throw err;
          if (err.message && /HTTP error 429/.test(err.message)) yield sleep(4e3 + i * 2e3);
          else if (delays[i]) yield sleep(delays[i]);
        }
      }
      throw lastError;
    });
  }
  function sortStreamsByLanguage(streams) {
    if (!Array.isArray(streams)) return [];
    return [...streams].sort((a, b) => {
      const getPref = (s) => {
        const text = ((s.name || "") + " " + (s.title || "") + " " + (s.language || "")).toUpperCase();
        if (text.includes("VF") || text.includes("FRENCH") || text.includes("VFF") || text.includes("VFQ")) return 0;
        if (text.includes("VOSTFR") || text.includes("VOST") || text.includes("MULTI")) return 1;
        if (text.includes("VO")) return 2;
        return 3;
      };
      return getPref(a) - getPref(b);
    });
  }
  function dedupeStreams(streams) {
    const rawList = Array.isArray(streams) ? streams : [];
    const seenUrls = /* @__PURE__ */ new Set();
    const out = [];
    for (const s of rawList) {
      if (!s) continue;
      const u = s.url;
      if (typeof u === "string") {
        if (!u || u.includes("[object")) continue;
        const dedupKey = `${u}|${String(s.language || "").toUpperCase()}`;
        if (seenUrls.has(dedupKey)) continue;
        seenUrls.add(dedupKey);
      }
      out.push(s);
    }
    return out;
  }
  function createProvider(name, extractFn, opts = {}) {
    const PROVIDER_TIMEOUT = safeConfig(`NUVIO_TIMEOUT_${name.toUpperCase().replace(/[^a-z0-9]/g, "_")}`, opts.timeout || PROVIDER_BUDGET_MS);
    const qualityOpts = opts.quality || { includeCodec: true, includeFps: false };
    const maxStreams = opts.maxStreams || MAX_STREAMS_PER_PROVIDER;
    return function getStreams(_0, _1, _2, _3) {
      return __async(this, arguments, function* (tmdbId, mediaType, season, episode, options = {}) {
        const se = mediaType === "movie" ? "" : ` S${season}E${episode}`;
        const label = `${name} ${mediaType} ${tmdbId}${se}`;
        const externalSignal = options && options.signal ? options.signal : null;
        const { signal } = setupAbortSignal(externalSignal);
        if (isAborted(signal)) return [];
        const startTime = Date.now();
        console.log(`[${name}] Request: ${label} (build ${BUILD_HASH})`);
        try {
          const rawStreams = yield withTimeout(
            extractFn(tmdbId, mediaType, season, episode, { signal }),
            PROVIDER_TIMEOUT,
            label
          );
          const budgetDeadline = startTime + Math.max(5e3, PROVIDER_TIMEOUT - 5e3);
          const dedupedRaw = dedupeStreams(rawStreams);
          const truncated = dedupedRaw.slice(0, maxStreams * 2);
          let expanded = yield expandStreamQualities(truncated, __spreadProps(__spreadValues({}, qualityOpts), { budgetDeadline }));
          if (opts.probePlayable && !isEnrichmentBudgetSpent({ budgetDeadline })) {
            const maxProbes = Number(opts.maxProbes) > 0 ? Number(opts.maxProbes) : 6;
            const probed = expanded.slice(0, maxProbes);
            const unprobed = expanded.slice(maxProbes);
            const checked = yield Promise.all(probed.map((s) => __async(null, null, function* () {
              if (!s || !s.url) return null;
              const verdict = yield verifyPlayableUrl(s.url, s.headers, { timeoutMs: opts.probeTimeout || 5e3 });
              if (verdict === "dead") {
                console.log(`[${name}] \u2717 Flux injouable \xE9cart\xE9 : ${String(s.url).slice(0, 60)}\u2026`);
                return null;
              }
              return { stream: s, verdict };
            })));
            expanded = checked.filter(Boolean).sort((a, b) => (a.verdict === "ok" ? 0 : 1) - (b.verdict === "ok" ? 0 : 1)).map((x) => x.stream).concat(unprobed);
          }
          const elapsed = Date.now() - startTime;
          console.log(`[${name}] Done: ${expanded.length} streams in ${elapsed}ms`);
          return expanded.slice(0, maxStreams);
        } catch (error) {
          if (error && error.message && error.message.includes("[Timeout]")) {
            console.warn(`[${name}] ${error.message}`);
          } else if (error && error.name === "AbortError") {
            console.warn(`[${name}] Request aborted: ${label}`);
          } else {
            console.error(`[${name}] Error:`, error && error.message || error);
          }
          return [];
        }
      });
    };
  }
  function setupAbortSignal(externalSignal) {
    const controller = createAbortController();
    const signal = controller ? controller.signal : externalSignal;
    if (controller && externalSignal && !externalSignal.aborted) {
      try {
        if (typeof externalSignal.addEventListener === "function") {
          externalSignal.addEventListener("abort", function() {
            try {
              controller.abort();
            } catch (e) {
            }
          });
        }
      } catch (e) {
      }
    }
    return { signal, controller };
  }
  function canonicalizeHeaders(headers) {
    if (!headers || typeof headers !== "object") return headers;
    const out = {};
    for (const key of Object.keys(headers)) {
      const name = String(key).trim();
      if (!/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(name)) {
        console.warn(`[headers] nom d'en-t\xEAte invalide ignor\xE9: ${JSON.stringify(name).slice(0, 60)}`);
        continue;
      }
      const value = headers[key];
      if (value == null) continue;
      const text = String(value);
      if (/[\r\n]/.test(text)) {
        console.warn(`[headers] valeur d'en-t\xEAte avec saut de ligne ignor\xE9e: ${name}`);
        continue;
      }
      const canonical = CANONICAL_HEADER_NAMES[name.toLowerCase()];
      out[canonical || name] = text;
    }
    return out;
  }
  function sanitizeRequestUrl(url) {
    if (typeof url !== "string" || !url) return url;
    return url.replace(/[\u0080-\uFFFF\s]/g, (ch) => encodeURIComponent(ch));
  }
  function formatSizeBytes(bytes) {
    if (!bytes || bytes <= 0) return null;
    const gb = bytes / (1024 * 1024 * 1024);
    if (gb >= 1) return `${Math.round(gb * 10) / 10} GB`;
    const mb = bytes / (1024 * 1024);
    if (mb >= 1) return `${Math.round(mb * 10) / 10} MB`;
    const kb = bytes / 1024;
    return `${Math.round(kb)} KB`;
  }
  function fetchVideoSize(_0) {
    return __async(this, arguments, function* (url, headers = {}) {
      if (!url) return null;
      if (!HAS_NATIVE_TIMERS) return null;
      try {
        const res = yield safeFetch(url, { method: "HEAD", headers, timeout: 5e3 });
        if (!res || !res.ok) return null;
        const cl = getResponseHeader(res.headers, "content-length");
        if (!cl) return null;
        const bytes = Number(cl);
        if (!Number.isFinite(bytes) || bytes <= 0) return null;
        return formatSizeBytes(bytes);
      } catch (e) {
        return null;
      }
    });
  }
  function sanitizeSearchQuery(query) {
    return (query || "").replace(/[–—]/g, " ").replace(/[''`]/g, "'").replace(/[()\[\]{}:;,!?]/g, " ").replace(/\s+/g, " ").trim();
  }
  function isBudgetExhausted(startTime, budgetMs) {
    const elapsed = Date.now() - (startTime || 0);
    return elapsed > (budgetMs || TV_BUDGET_MS);
  }
  function createAbortController() {
    try {
      if (typeof AbortController !== "undefined") {
        return new AbortController();
      }
    } catch (_) {
    }
    return null;
  }
  function isAborted(signal) {
    return signal && (typeof signal.aborted === "boolean" ? signal.aborted : false);
  }
  function safeConfig(key, defaultVal) {
    try {
      if (typeof process !== "undefined" && process.env && process.env[key]) {
        const val = parseInt(process.env[key], 10);
        return isNaN(val) ? defaultVal : val;
      }
    } catch (_) {
    }
    return defaultVal;
  }
  function withTimeout(promise, ms, label = "Operation") {
    return __async(this, null, function* () {
      if (!ms || ms <= 0 || !HAS_NATIVE_TIMERS) return promise;
      let timer;
      const timeout = new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(`[Timeout] ${label} exceeded ${ms}ms`)), ms);
      });
      try {
        return yield Promise.race([promise, timeout]);
      } finally {
        clearTimeout(timer);
      }
    });
  }
  function isKnownFakeDirectUrl(url) {
    if (!url || typeof url !== "string") return true;
    const u = url.toLowerCase();
    return u.includes("test-videos.co.uk") || u.includes("big_buck_bunny") || u.includes("bigbuckbunny") || u.includes("sample-videos.com") || u.includes("example.com") || u.includes("localhost") || // Leurre anti-scraper fsvid/vidzy : "troll/master.m3u8" est identique
    // pour tous les embeds (vidéo de test). Empêche le fallback générique
    // de le renvoyer comme URL directe si resolveFsvidVidzy échoue.
    u.includes("/troll/master.m3u8");
  }
  function isPlayableMediaUrl(url) {
    if (!url || typeof url !== "string") return false;
    const u = url.toLowerCase();
    if (isKnownFakeDirectUrl(u)) return false;
    return /\.(mp4|m3u8|mkv|webm|mpd)(\?.*)?$/.test(u) || u.includes("/hls2/") || u.includes("/master.m3u8");
  }
  function nearestQualityTier(height) {
    if (!Number.isFinite(height) || height <= 0) return DEFAULT_QUALITY_TIER;
    let nearest = STRICT_QUALITY_TIERS[0];
    let minDiff = Math.abs(height - nearest);
    for (const tier of STRICT_QUALITY_TIERS) {
      const diff = Math.abs(height - tier);
      if (diff < minDiff) {
        minDiff = diff;
        nearest = tier;
      }
    }
    return nearest;
  }
  function normalizeQualityLabel(value) {
    const raw = String(value || "").trim().toLowerCase();
    if (!raw) return `${DEFAULT_QUALITY_TIER}p`;
    if (raw === "4k" || raw === "uhd" || raw.includes("2160")) return "2160p";
    if (raw.includes("fhd") || raw.includes("fullhd") || raw.includes("1080")) return "1080p";
    if (raw.includes("hd") || raw.includes("720")) return "720p";
    const numericMatch = raw.match(/(\d{3,4})\s*p?/i);
    if (numericMatch) {
      const tier = nearestQualityTier(Number(numericMatch[1]));
      return `${tier}p`;
    }
    return `${DEFAULT_QUALITY_TIER}p`;
  }
  function parseCodecs(codecsStr) {
    if (!codecsStr || typeof codecsStr !== "string") return { video: null, audio: null };
    const parts = codecsStr.split(",").map((s) => s.trim());
    let video = null, audio = null;
    for (const codec of parts) {
      const base = codec.split(".")[0].toLowerCase();
      const known = CODEC_PRIORITY[base];
      if (!known) continue;
      if (["H.264", "H.265", "AV1", "VP9"].includes(known)) {
        if (!video) video = { codec: known, raw: codec };
      } else if (["AAC", "AC3", "EAC3", "Opus"].includes(known)) {
        if (!audio) audio = { codec: known, raw: codec };
      }
    }
    return { video, audio };
  }
  function getCachedManifest(key) {
    const entry = manifestCache.get(key);
    if (entry && Date.now() - entry.ts < MANIFEST_CACHE_TTL) return entry.data;
    return null;
  }
  function setCachedManifest(key, data) {
    manifestCache.set(key, { data, ts: Date.now() });
  }
  function getCachedFetch(key) {
    const entry = fetchCache.get(key);
    if (entry && Date.now() - entry.ts < FETCH_CACHE_TTL) return entry.data;
    return null;
  }
  function setCachedFetch(key, data) {
    if (fetchCache.size >= 300) {
      const toRemove = Math.ceil(300 * 0.2);
      const sorted = [...fetchCache.entries()].sort((a, b) => a[1].ts - b[1].ts).slice(0, toRemove);
      for (const [k] of sorted) fetchCache.delete(k);
    }
    fetchCache.set(key, { data, ts: Date.now() });
  }
  function qualityRank(value) {
    const q = normalizeQualityLabel(value).toLowerCase();
    const match = q.match(/(\d{3,4})p/);
    const height = match ? Number(match[1]) : DEFAULT_QUALITY_TIER;
    const tier = nearestQualityTier(height);
    return STRICT_QUALITY_TIERS.length - 1 - STRICT_QUALITY_TIERS.indexOf(tier);
  }
  function appendQualityToTitle(title, quality, codec, fps) {
    const parts = [];
    const q = normalizeQualityLabel(quality);
    if (q && !(title || "").includes(q)) parts.push(q);
    if (codec && codec !== "H.264") parts.push(codec);
    if (fps && fps > 30) parts.push(`${fps}fps`);
    if (parts.length === 0) return title;
    return `${title} [${parts.join(" ")}]`;
  }
  function inferType(url) {
    if (!url || typeof url !== "string") return null;
    const u = url.toLowerCase();
    if (u.includes(".m3u8") || u.includes("/hls/") || u.includes("/hls2/") || u.includes("master.m3u8") || u.includes("playlist.m3u8")) return "hls";
    if (u.includes(".mpd")) return "dash";
    if (/[?&]format=hls\b/.test(u) || /\/v1\/(anime|tv|movie)\?/.test(u)) return "hls";
    if (u.includes(".mp4")) return "mp4";
    if (u.includes(".mkv")) return "mkv";
    if (u.includes(".webm")) return "webm";
    if (u.includes(".ts") && !u.includes("test") && !u.includes("textures")) return "hls";
    return null;
  }
  function buildEnrichedQuality(stream) {
    const base = normalizeQualityLabel(stream.quality || "HD");
    const parts = [base];
    if (stream.codec) {
      const c = String(stream.codec).toUpperCase();
      if (c && !base.toUpperCase().includes(c)) parts.push(c);
    }
    if (stream.audioCodec) {
      const a = String(stream.audioCodec).toUpperCase();
      if (a && !parts.some((p) => p.toUpperCase() === a)) parts.push(a);
    }
    return parts.join(" ");
  }
  function formatSizeWithMetadata(size, stream) {
    if (!size) return size;
    const extras = [];
    if (stream.codec) extras.push(String(stream.codec).toUpperCase());
    if (stream.audioCodec) extras.push(String(stream.audioCodec).toUpperCase());
    if (extras.length === 0) return size;
    return `${size} ${extras.join(" ")}`;
  }
  function normalizeLanguageCode(raw) {
    if (!raw) return null;
    const key = String(raw).trim().toUpperCase();
    if (!key) return null;
    if (LANGUAGE_CODE_MAP[key]) return LANGUAGE_CODE_MAP[key];
    const lower = key.toLowerCase();
    return lower;
  }
  function inferLanguage(stream) {
    if (stream.language) return stream.language;
    const name = stream.name || "";
    const match = name.match(/\((\w+)\)/);
    if (match) {
      const lang = match[1].toUpperCase();
      if (["VF", "VOSTFR", "VO", "VOSTF", "VOA", "VOST"].includes(lang)) return lang;
    }
    return null;
  }
  function expandSingleStreamQualities(_0) {
    return __async(this, arguments, function* (stream, options = {}) {
      var _a, _b, _c, _d, _e, _f, _g;
      if (!stream || !stream.url || typeof stream.url !== "string") return [];
      const url = stream.url;
      const lower = url.toLowerCase();
      if (!lower.includes(".m3u8") && !lower.includes("/hls/")) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: inferType(url) })];
      }
      const cacheKey = url;
      if (!options.forceRefresh) {
        const cached = getCachedManifest(cacheKey);
        if (cached) return cached;
      }
      let res = null;
      try {
        res = yield withTimeout(
          safeFetch(url, { headers: stream.headers || {}, timeout: options.manifestTimeout || 12e3 }),
          options.manifestTimeout || 12e3,
          "manifest-parse"
        );
      } catch (e) {
        res = null;
      }
      if (!res) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: "hls" })];
      }
      let manifest = null;
      try {
        manifest = yield withTimeout(res.text(), options.manifestTimeout || 12e3, "manifest-body");
      } catch (e) {
        manifest = null;
      }
      if (!manifest) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: "hls" })];
      }
      if (res.truncated || isTruncatedBody(manifest)) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: "hls" })];
      }
      if (!/#EXT-X-STREAM-INF/i.test(manifest)) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: "hls" })];
      }
      const lines = manifest.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      const variants = [];
      for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        if (!line.startsWith("#EXT-X-STREAM-INF:")) continue;
        const nextLine = lines[index + 1];
        if (!nextLine || nextLine.startsWith("#")) continue;
        const resolution = (_a = line.match(/RESOLUTION=\d+x(\d+)/i)) == null ? void 0 : _a[1];
        const frameRate = (_b = line.match(/FRAME-RATE=([0-9.]+)/i)) == null ? void 0 : _b[1];
        const bandwidth = (_c = line.match(/BANDWIDTH=(\d+)/i)) == null ? void 0 : _c[1];
        const codecs = (_d = line.match(/CODECS="([^"]+)"/i)) == null ? void 0 : _d[1];
        let quality = resolution ? `${resolution}p` : null;
        if (!quality && bandwidth) {
          const bw = Number(bandwidth);
          if (bw >= 8e6) quality = "2160p";
          else if (bw >= 5e6) quality = "1080p";
          else if (bw >= 25e5) quality = "720p";
          else if (bw >= 12e5) quality = "480p";
          else quality = "360p";
        }
        if (!quality && frameRate) quality = `${normalizeQualityLabel(stream.quality || "HD")}`;
        const parsedCodec = parseCodecs(codecs);
        const fps = frameRate ? Math.round(parseFloat(frameRate)) : null;
        let variantUrl = nextLine;
        try {
          const parsed = new URL(nextLine, url);
          const baseSearch = new URL(url).search;
          const isBareSibling = !/^[a-z][a-z0-9+.-]*:/i.test(nextLine) && !nextLine.includes("/") && !nextLine.includes("?");
          const hasSignedQuery = /[?&](t|s|e|h|f|hash|token|sig|signature|expires|exp)=/i.test(baseSearch);
          const isDecoySelfMaster = /(vidzy|fsvid)/i.test(url) && /\/master\.m3u8$/i.test(new URL(url).pathname) && /^index\.m3u8$/i.test(nextLine) && !/#EXT-X-MEDIA/i.test(manifest);
          if (isDecoySelfMaster) continue;
          if (baseSearch && isBareSibling && hasSignedQuery) parsed.search = baseSearch;
          variantUrl = parsed.toString();
          if (variantUrl.split("#")[0] === url.split("#")[0]) continue;
        } catch (e) {
        }
        variants.push(__spreadProps(__spreadValues({}, stream), {
          url: variantUrl,
          quality: normalizeQualityLabel(quality || stream.quality || "HD"),
          type: "hls",
          codec: ((_e = parsedCodec.video) == null ? void 0 : _e.codec) || null,
          audioCodec: ((_f = parsedCodec.audio) == null ? void 0 : _f.codec) || null,
          fps,
          bandwidth: bandwidth ? parseInt(bandwidth) : null,
          title: appendQualityToTitle(
            stream.title || stream.name || "Stream",
            quality || stream.quality || "HD",
            options.includeCodec !== false ? (_g = parsedCodec.video) == null ? void 0 : _g.codec : null,
            options.includeFps !== false ? fps : null
          )
        }));
      }
      if (variants.length === 0) {
        return [__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: "hls" })];
      }
      const unique = [];
      const seen = /* @__PURE__ */ new Set();
      for (const variant of variants) {
        if (seen.has(variant.url)) continue;
        seen.add(variant.url);
        unique.push(variant);
      }
      unique.sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality));
      const maxV = options.maxVariants || unique.length;
      const trimmed = unique.slice(0, maxV);
      setCachedManifest(cacheKey, trimmed);
      return trimmed;
    });
  }
  function filterByPreferredCodec(streams, preferred) {
    if (!preferred || !streams.length) return streams;
    const pref = preferred.toUpperCase();
    const hasPreferred = streams.some((s) => {
      var _a;
      return ((_a = s.codec) == null ? void 0 : _a.toUpperCase()) === pref;
    });
    if (!hasPreferred) return streams;
    return streams.filter((s) => {
      var _a;
      return ((_a = s.codec) == null ? void 0 : _a.toUpperCase()) === pref;
    });
  }
  function sortStreams(streams) {
    return [...streams].sort((a, b) => {
      const qDiff = qualityRank(b.quality) - qualityRank(a.quality);
      if (qDiff !== 0) return qDiff;
      if (a.codec && b.codec) {
        const getOrder = (c) => CODEC_PREFERENCE.indexOf(c) >= 0 ? CODEC_PREFERENCE.indexOf(c) : 99;
        return getOrder(a.codec) - getOrder(b.codec);
      }
      return 0;
    });
  }
  function isEnrichmentBudgetSpent(options) {
    const deadline = Number(options && options.budgetDeadline);
    return deadline > 0 && Date.now() > deadline;
  }
  function expandStreamQualities(_0) {
    return __async(this, arguments, function* (streams, options = {}) {
      const input = Array.isArray(streams) ? streams : [];
      const expanded = [];
      const manifestCap = Number(options.maxManifestFetches) > 0 ? Number(options.maxManifestFetches) : HAS_NATIVE_TIMERS ? MAX_MANIFEST_EXPANSIONS : TV_MAX_MANIFEST_EXPANSIONS;
      const skipManifests = options.skipManifestExpansion === true;
      let manifestFetches = 0;
      const results = yield Promise.allSettled(
        input.map((stream) => {
          const url = stream && typeof stream.url === "string" ? stream.url : "";
          const lower = url.toLowerCase();
          const needsManifest = lower.includes(".m3u8") || lower.includes("/hls/");
          if (!needsManifest) return expandSingleStreamQualities(stream, options);
          if (skipManifests || isEnrichmentBudgetSpent(options) || manifestFetches >= manifestCap) {
            return Promise.resolve([__spreadProps(__spreadValues({}, stream), {
              quality: normalizeQualityLabel(stream && stream.quality || "HD"),
              type: "hls"
            })]);
          }
          manifestFetches++;
          return expandSingleStreamQualities(stream, options);
        })
      );
      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        const stream = input[i];
        if (r.status === "fulfilled") {
          for (const variant of r.value) {
            expanded.push(variant);
          }
        } else if (stream) {
          expanded.push(__spreadProps(__spreadValues({}, stream), { quality: normalizeQualityLabel(stream.quality || "HD"), type: inferType(stream.url) }));
        }
      }
      const deduped = [];
      const seen = /* @__PURE__ */ new Set();
      for (const stream of expanded) {
        if (!(stream == null ? void 0 : stream.url)) continue;
        if (isKnownFakeDirectUrl(stream.url)) continue;
        const rawLang = stream.language || inferLanguage(stream) || "";
        const dedupKey = `${stream.url}|${String(rawLang).toUpperCase()}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        deduped.push(stream);
      }
      let sorted = sortStreams(deduped);
      sorted = sorted.map((s) => {
        const rawLang = inferLanguage(s) || s.language || null;
        const lang = normalizeLanguageCode(rawLang);
        const baseTitle = s.title || s.name;
        let title = s.title;
        if (rawLang && lang && baseTitle && String(rawLang).toUpperCase() !== lang.toUpperCase() && !baseTitle.toUpperCase().includes(String(rawLang).toUpperCase())) {
          title = `${baseTitle} [${String(rawLang).toUpperCase()}]`;
        }
        const enrichedQuality = buildEnrichedQuality(s);
        const displayName = s.name || baseTitle || null;
        return __spreadProps(__spreadValues(__spreadValues(__spreadValues(__spreadValues(__spreadValues({}, s), title !== s.title ? { title } : {}), displayName && displayName !== s.name ? { name: displayName } : {}), title || !displayName ? {} : { title: displayName }), enrichedQuality !== s.quality ? { quality: enrichedQuality } : {}), {
          type: s.type || inferType(s.url),
          language: lang
        });
      });
      const directVideoRe = /\.(mp4|mkv|webm)(\?.*)?$/i;
      const sizeProbeEnabled = options.sizeProbe !== false && !isEnrichmentBudgetSpent(options);
      const streamsNeedingSize = sizeProbeEnabled ? sorted.filter((s) => !s.size && s.url && directVideoRe.test(s.url)).slice(0, HAS_NATIVE_TIMERS ? MAX_SIZE_PROBES : TV_MAX_SIZE_PROBES) : [];
      if (streamsNeedingSize.length > 0) {
        const sizeResults = yield Promise.allSettled(
          streamsNeedingSize.map((s) => fetchVideoSize(s.url, s.headers))
        );
        for (let i = 0; i < streamsNeedingSize.length; i++) {
          const size = sizeResults[i].status === "fulfilled" ? sizeResults[i].value : null;
          if (size) streamsNeedingSize[i].size = formatSizeWithMetadata(size, streamsNeedingSize[i]);
        }
      }
      if (options.preferredCodec) {
        return filterByPreferredCodec(sorted, options.preferredCodec);
      }
      return sorted;
    });
  }
  function safeFetch(_0) {
    return __async(this, arguments, function* (url, options = {}) {
      const start = Date.now();
      const SLOW_THRESHOLD = 15e3;
      const method = (options.method || "GET").toUpperCase();
      let headerTag = "";
      if (options.headers && typeof options.headers === "object") {
        const keys = Object.keys(options.headers).sort();
        if (keys.length) {
          headerTag = "|" + keys.map((k) => `${k.toLowerCase()}=${String(options.headers[k]).slice(0, 80)}`).join("&");
        }
      }
      const cacheKey = method + "|" + url + headerTag;
      if (method === "GET") {
        const cached = getCachedFetch(cacheKey);
        if (cached) {
          return {
            text: () => Promise.resolve(cached.bodyText),
            json: () => __async(null, null, function* () {
              try {
                return JSON.parse(cached.bodyText);
              } catch (e) {
                throw e;
              }
            }),
            ok: cached.ok,
            status: cached.status,
            url: cached.finalUrl || url,
            headers: cached.headers || {},
            truncated: false
          };
        }
      }
      try {
        const _a = options, { timeout, signal: externalSignal } = _a, rest = __objRest(_a, ["timeout", "signal"]);
        const effectiveTimeout = timeout > 0 ? timeout : DEFAULT_FETCH_TIMEOUT;
        if (isAborted(externalSignal)) {
          return null;
        }
        const fetchOpts = __spreadProps(__spreadValues({}, rest), {
          headers: canonicalizeHeaders(__spreadValues(__spreadValues({}, HEADERS), rest.headers)),
          redirect: "follow"
        });
        const hasNativeTimeout = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout !== "undefined";
        if (effectiveTimeout > 0 && hasNativeTimeout) {
          const timeoutSignal = AbortSignal.timeout(effectiveTimeout);
          if (externalSignal) {
            const controller = createAbortController();
            if (controller) {
              fetchOpts.signal = controller.signal;
              const onAbort = () => {
                controller.abort();
              };
              try {
                externalSignal.addEventListener("abort", onAbort);
              } catch (_) {
              }
              try {
                timeoutSignal.addEventListener("abort", onAbort);
              } catch (_) {
              }
            } else {
              fetchOpts.signal = externalSignal;
            }
          } else {
            fetchOpts.signal = timeoutSignal;
          }
        } else if (externalSignal) {
          fetchOpts.signal = externalSignal;
        }
        const response = yield fetch(sanitizeRequestUrl(url), fetchOpts);
        const elapsed = Date.now() - start;
        if (elapsed > SLOW_THRESHOLD) {
          console.warn(`[safeFetch] Slow request (${elapsed}ms): ${(url || "").slice(0, 120)}`);
        }
        if (!response) return null;
        const status = response.status;
        if (status === 0) return null;
        let bodyText = "";
        let truncated = false;
        try {
          const rawText = yield response.text();
          if (rawText && rawText.endsWith(RUNTIME_TRUNCATION_SUFFIX)) {
            truncated = true;
            bodyText = rawText;
          } else if (rawText && looksSilentlyTruncatedHtml(response, rawText)) {
            truncated = true;
            bodyText = rawText;
            console.warn(`[safeFetch] HTML silently truncated by runtime (${rawText.length} chars, no </html>): ${(url || "").slice(0, 100)}`);
          } else if (rawText && rawText.length >= MAX_SAFE_FETCH_BODY_BYTES) {
            truncated = true;
            console.warn(`[safeFetch] Response truncated (${rawText.length} bytes > ${MAX_SAFE_FETCH_BODY_BYTES}): ${(url || "").slice(0, 100)}`);
            bodyText = rawText.slice(0, MAX_SAFE_FETCH_BODY_BYTES);
          } else {
            bodyText = rawText || "";
          }
        } catch (e) {
          bodyText = "";
        }
        if (truncated && responseLooksHtml(response, bodyText)) {
          console.warn(`[safeFetch] HTML body truncated \u2192 refusing partial parse: ${(url || "").slice(0, 100)}`);
          return null;
        }
        if (method === "GET" && status >= 200 && status < 300 && !truncated) {
          setCachedFetch(cacheKey, {
            bodyText,
            ok: true,
            status,
            finalUrl: response.url,
            headers: response.headers
          });
        }
        return {
          text: () => Promise.resolve(bodyText),
          json: () => __async(null, null, function* () {
            try {
              return JSON.parse(bodyText);
            } catch (e) {
              throw e;
            }
          }),
          ok: response.ok,
          status,
          url: response.url,
          headers: response.headers,
          truncated
        };
      } catch (e) {
        const elapsed = Date.now() - start;
        if (elapsed > SLOW_THRESHOLD) {
          console.warn(`[safeFetch] Slow request failed (${elapsed}ms): ${(url || "").slice(0, 120)}`);
        }
        return null;
      }
    });
  }
  function unpack(code) {
    try {
      if (!code.includes("p,a,c,k,e,d")) return code;
      const extractEvalBlocks = (input) => {
        const blocks2 = [];
        let pos = 0;
        while (true) {
          const start = input.indexOf("eval(function(p,a,c,k,e,d)", pos);
          if (start === -1) break;
          let i = start;
          let depth = 0;
          let inSingle = false;
          let inDouble = false;
          let escaped = false;
          for (; i < input.length; i++) {
            const ch = input[i];
            if (escaped) {
              escaped = false;
              continue;
            }
            if (ch === "\\") {
              escaped = true;
              continue;
            }
            if (!inDouble && ch === "'") inSingle = !inSingle;
            else if (!inSingle && ch === '"') inDouble = !inDouble;
            if (inSingle || inDouble) continue;
            if (ch === "(") depth++;
            else if (ch === ")") {
              depth--;
              if (depth === 0) {
                i++;
                break;
              }
            }
          }
          if (i > start) blocks2.push(input.slice(start, i));
          pos = i;
        }
        return blocks2;
      };
      const decodeBlock = (block) => {
        const parseString = (src, start) => {
          const quote = src[start];
          if (quote !== "'" && quote !== '"') return null;
          let i2 = start + 1;
          let out = "";
          let escaped = false;
          for (; i2 < src.length; i2++) {
            const ch = src[i2];
            if (escaped) {
              out += ch;
              escaped = false;
              continue;
            }
            if (ch === "\\") {
              escaped = true;
              continue;
            }
            if (ch === quote) return { value: out, end: i2 + 1 };
            out += ch;
          }
          return null;
        };
        const skipWs = (src, i2) => {
          while (i2 < src.length && /\s/.test(src[i2])) i2++;
          return i2;
        };
        const parseIntAt = (src, i2) => {
          i2 = skipWs(src, i2);
          const m = src.slice(i2).match(/^\d+/);
          if (!m) return null;
          return { value: parseInt(m[0], 10), end: i2 + m[0].length };
        };
        const callStart = block.indexOf("}(");
        if (callStart === -1) return null;
        let i = callStart + 2;
        i = skipWs(block, i);
        const pStr = parseString(block, i);
        if (!pStr) return null;
        let p = pStr.value;
        i = skipWs(block, pStr.end);
        if (block[i] !== ",") return null;
        const aNum = parseIntAt(block, i + 1);
        if (!aNum) return null;
        const a = aNum.value;
        i = skipWs(block, aNum.end);
        if (block[i] !== ",") return null;
        const cNum = parseIntAt(block, i + 1);
        if (!cNum) return null;
        let c = cNum.value;
        i = skipWs(block, cNum.end);
        if (block[i] !== ",") return null;
        const kStr = parseString(block, skipWs(block, i + 1));
        if (!kStr) return null;
        const splitPart = block.slice(kStr.end, kStr.end + 20);
        if (!/\.split\(\s*['"]\|['"]\s*\)/.test(splitPart)) return null;
        const k = kStr.value.split("|");
        const e = (x) => (x < a ? "" : e(parseInt(x / a, 10))) + ((x = x % a) > 35 ? String.fromCharCode(x + 29) : x.toString(36));
        const dict = {};
        while (c--) dict[e(c)] = k[c] || e(c);
        return p.replace(/\b\w+\b/g, (w) => dict[w] || w);
      };
      let result = code;
      const blocks = extractEvalBlocks(code);
      for (const block of blocks) {
        try {
          const decoded = decodeBlock(block);
          if (decoded) result = result.replace(block, decoded);
        } catch (e) {
        }
      }
      return result;
    } catch (err) {
      return code;
    }
  }
  function resolveSibnet(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url, { headers: { "Referer": "https://video.sibnet.ru/" } });
        if (!res) return { url };
        const html = yield res.text();
        let videoUrl = null;
        const fileMatch = html.match(/file\s*:\s*["']([^"']*\.mp4[^"']*)['"]/i);
        if (fileMatch) {
          videoUrl = fileMatch[1];
        }
        if (!videoUrl) {
          const srcMatch = html.match(/src\s*:\s*["']([^"']*\.mp4[^"']*)['"]/i);
          if (srcMatch) videoUrl = srcMatch[1];
        }
        if (!videoUrl) {
          const playerSrcMatch = html.match(/player\.src\(\s*\[\s*\{\s*src\s*:\s*["']([^"']+\.mp4[^"']*)['"]/i);
          if (playerSrcMatch) videoUrl = playerSrcMatch[1];
        }
        if (!videoUrl) {
          const genericMatch = html.match(/["']((?:https?:)?\/\/[^"'\s]+\.mp4[^"'\s]*)["']/i);
          if (genericMatch) videoUrl = genericMatch[1];
        }
        if (!videoUrl) return { url };
        if (videoUrl.startsWith("//")) videoUrl = "https:" + videoUrl;
        else if (videoUrl.startsWith("/")) videoUrl = "https://video.sibnet.ru" + videoUrl;
        try {
          const headRes = yield safeFetch(videoUrl, {
            method: "HEAD",
            headers: { "Referer": "https://video.sibnet.ru/" },
            timeout: 5e3
          });
          if (headRes && headRes.url && headRes.url !== videoUrl && headRes.url.includes(".mp4")) {
            videoUrl = headRes.url;
          }
        } catch (_) {
        }
        return { url: videoUrl, headers: { "Referer": "https://video.sibnet.ru/" } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveVidmoly(url) {
    return __async(this, null, function* () {
      var _a, _b;
      try {
        const originalDomain = ((_a = url.match(/^https?:\/\/([^/]+)/)) == null ? void 0 : _a[1]) || "";
        const originalReferer = originalDomain ? `https://${originalDomain}/` : "https://vidmoly.biz/";
        const tldVariants = ["biz", "net", "ru", "is", "to"];
        const domains = [url];
        for (const tld of tldVariants) {
          const altUrl = url.replace(/vidmoly\.(net|to|ru|is|biz|me)/, `vidmoly.${tld}`);
          if (altUrl !== url) domains.push(altUrl);
        }
        const uniqueDomains = [...new Set(domains)].slice(0, 4);
        for (const fetchUrl of uniqueDomains) {
          try {
            const fetchDomain = ((_b = fetchUrl.match(/^https?:\/\/([^/]+)/)) == null ? void 0 : _b[1]) || "";
            const ref = fetchDomain ? `https://${fetchDomain}/` : originalReferer;
            let res = yield safeFetch(fetchUrl, { headers: { "Referer": ref, "Origin": ref } });
            if (!res || !res.ok) continue;
            const serveRefOf = (r, fallbackRef) => {
              var _a2;
              const finalDomain = r && r.url && ((_a2 = r.url.match(/^https?:\/\/([^/]+)/)) == null ? void 0 : _a2[1]) || "";
              return finalDomain ? `https://${finalDomain}/` : fallbackRef;
            };
            let html = yield res.text();
            const hasJsRedirect = /window\.location\.replace/.test(html);
            if (html.length < 500 && !hasJsRedirect || html.includes("finisheddaysflamboyant")) continue;
            if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
            const match = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
            if (match) {
              const serveRef = serveRefOf(res, ref);
              return { url: match[1], headers: { "Referer": serveRef, "Origin": serveRef } };
            }
            const jsRedirect = html.match(/window\.location\.replace\(['"]([^'"]+)['"]\)/) || html.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
            if (jsRedirect && jsRedirect[1] !== fetchUrl) {
              res = yield safeFetch(jsRedirect[1], { headers: { "Referer": ref, "Origin": ref } });
              if (res) {
                html = yield res.text();
                if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
                const match2 = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
                if (match2) {
                  const serveRef = serveRefOf(res, ref);
                  return { url: match2[1], headers: { "Referer": serveRef, "Origin": serveRef } };
                }
              }
            }
          } catch (e) {
          }
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveMailRu(url) {
    return __async(this, null, function* () {
      var _a;
      try {
        const id = (_a = url.match(/\/video\/embed\/(\d+)/)) == null ? void 0 : _a[1];
        if (!id) return { url };
        const metaUrl = `https://my.mail.ru/+/video/meta/${id}`;
        const res = yield safeFetch(metaUrl, {
          headers: { "Referer": url, "Accept": "application/json" }
        });
        if (!res || !res.ok) return { url };
        let data = null;
        try {
          data = JSON.parse(yield res.text());
        } catch (e) {
          return { url };
        }
        const videos = Array.isArray(data == null ? void 0 : data.videos) ? data.videos : [];
        const sorted = [...videos].sort(
          (a, b) => (parseInt(b.key, 10) || 0) - (parseInt(a.key, 10) || 0)
        );
        const best = sorted.find((v) => v && v.url);
        if (!best) return { url };
        let videoUrl = best.url.startsWith("//") ? "https:" + best.url : best.url;
        return {
          url: videoUrl,
          headers: { "Referer": "https://my.mail.ru/" },
          quality: best.key || void 0
        };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveVk(url) {
    return __async(this, null, function* () {
      try {
        let oid = null;
        let vid = null;
        const mOid = url.match(/[?&]oid=(-?\d+)/i);
        const mId = url.match(/[?&]id=(\d+)/i);
        if (mOid && mId) {
          oid = mOid[1];
          vid = mId[1];
        }
        if (oid == null) {
          const m = url.match(/video(-?\d+)_(\d+)/);
          if (m) {
            oid = m[1];
            vid = m[2];
          }
        }
        if (oid == null || vid == null) return { url };
        const res = yield safeFetch("https://vk.com/al_video.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "X-Requested-With": "XMLHttpRequest",
            "Referer": "https://vk.com/",
            "Origin": "https://vk.com",
            "Accept": "*/*",
            "Accept-Language": "fr-FR,fr;q=0.9,en;q=0.8"
          },
          body: `act=show&al=1&video=${oid}_${vid}&module=video`,
          timeout: 1e4
        });
        if (!res || !res.ok) return { url };
        const text = yield res.text();
        const unescape = (s) => s.split("\\/").join("/");
        if (!/"(hls|url\d+)"\s*:/.test(text) && /(retir[eé]e|removed|&#233;t&#233; retir|expired)/i.test(text)) {
          console.warn(`[Resolver] VK vid\xE9o indisponible (retir\xE9e/expir\xE9e): ${url.slice(0, 70)}`);
          return { url, isDead: true };
        }
        const hls = text.match(/"hls"\s*:\s*"([^"]+)"/);
        if (hls && hls[1]) {
          const hlsUrl = unescape(hls[1]);
          if (/^https?:/.test(hlsUrl)) {
            return {
              url: hlsUrl,
              headers: { "Referer": "https://vk.com/", "User-Agent": USER_AGENT }
            };
          }
        }
        for (const q of ["1080", "720", "480", "360", "240"]) {
          const m = text.match(new RegExp('"url' + q + '"\\s*:\\s*"([^"]+)"'));
          if (!m || !m[1]) continue;
          const mp4 = unescape(m[1]);
          if (!/^https?:/.test(mp4)) continue;
          return {
            url: mp4,
            headers: { "Referer": "https://vk.com/", "User-Agent": USER_AGENT },
            quality: `${q}p`
          };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveUqload(url) {
    return __async(this, null, function* () {
      var _a;
      const normalizedPath = url.replace(/^https?:\/\/[^/]+/, "");
      const originalDomain = ((_a = url.match(/^https?:\/\/([^/]+)/)) == null ? void 0 : _a[1]) || "uqload.co";
      const fallbackDomains = [originalDomain];
      if (originalDomain.endsWith(".bz")) fallbackDomains.push("uqload.co", "uqload.to");
      if (originalDomain.endsWith(".to")) fallbackDomains.push("uqload.co");
      if (originalDomain.endsWith(".cx")) fallbackDomains.push("uqload.co", "uqload.vc");
      const uniqueDomains = [...new Set(fallbackDomains)];
      const EXPIRED_MARKERS = [
        "file is no longer available",
        "expired or has been deleted",
        "file no longer exists"
      ];
      const isExpiredPage = (html) => {
        const low = html.toLowerCase();
        return EXPIRED_MARKERS.some((m) => low.includes(m));
      };
      const isRestrictedStub = (html) => html.length < 200 && /restricted for this domain/i.test(html);
      let fetchedPages = 0;
      let restrictedPages = 0;
      const refererChain = [
        `https://${uniqueDomains[0]}/`,
        // self (comportement historique, autres providers)
        "https://lecteurvideo.com/",
        // parent lecteurvideo (chaîne wookafr)
        ""
        // sans Referer
      ];
      const extractFile = (content) => content.match(/file\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/i) || content.match(/sources\s*:\s*\[[^\]]*?\{[^}]*?file\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/i) || content.match(/sources\s*:\s*\[["']([^"']+\.(?:mp4|m3u8)[^"']*)["']\]/i) || content.match(/["'](https?:\/\/[^"']*\/hls\d?\/[^"']*\.m3u8[^"']*)["']/i) || content.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)["']/i);
      for (const domain of uniqueDomains) {
        const tryUrl = `https://${domain}${normalizedPath}`;
        for (const referer of refererChain) {
          try {
            const headers = __spreadValues({}, HEADERS);
            if (referer) headers["Referer"] = referer;
            const res = yield safeFetch(tryUrl, { headers });
            if (!res) continue;
            let html = yield res.text();
            if (isExpiredPage(html)) {
              console.warn(`[Resolver] uqload embed dead (expired/deleted): ${url.slice(0, 80)}`);
              return { url, isDead: true };
            }
            fetchedPages++;
            if (isRestrictedStub(html)) {
              restrictedPages++;
              continue;
            }
            if (!html.includes("p,a,c,k,e,d") && !html.includes("eval(function") && !extractFile(html)) continue;
            if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
            const match = extractFile(html);
            if (match) {
              const playHeaders = { "Referer": `https://${domain}/` };
              return { url: match[1], headers: playHeaders };
            }
          } catch (e) {
          }
        }
      }
      if (fetchedPages > 0 && restrictedPages === fetchedPages) {
        console.warn(`[Resolver] uqload embed dead (restricted on all referers): ${url.slice(0, 80)}`);
        return { url, isDead: true };
      }
      return { url };
    });
  }
  function decodeVoePlayerConfig(html) {
    if (!html || html.indexOf("application/json") < 0) return null;
    const m = html.match(/<script[^>]*type=["']application\/json["'][^>]*>([\s\S]*?)<\/script>/);
    if (!m) return null;
    let payload = null;
    try {
      const arr = JSON.parse(m[1]);
      if (Array.isArray(arr) && typeof arr[0] === "string") payload = arr[0];
      else if (typeof arr === "string") payload = arr;
    } catch (e) {
      return null;
    }
    if (!payload) return null;
    const lenientB64 = (s) => {
      const clean = String(s || "").replace(/[^A-Za-z0-9+/=]/g, "");
      const pad = clean.length % 4;
      const padded = pad ? clean + "=".repeat(4 - pad) : clean;
      return _atob(padded);
    };
    const rot13 = (s) => s.replace(/[a-zA-Z]/g, (c) => {
      const base = c <= "Z" ? 65 : 97;
      return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
    });
    try {
      let s = rot13(payload);
      s = lenientB64(s);
      let shifted = "";
      for (let i = 0; i < s.length; i++) shifted += String.fromCharCode(s.charCodeAt(i) - 3);
      const reversed = shifted.split("").reverse().join("");
      const decoded = lenientB64(reversed);
      const obj = JSON.parse(decoded);
      if (obj && typeof obj === "object" && typeof obj.source === "string" && /^https?:\/\//.test(obj.source)) {
        return obj;
      }
    } catch (e) {
    }
    return null;
  }
  function resolveVoe(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url);
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes('<div id="root">') && html.includes("/assets/index-")) {
          return { url };
        }
        let fetchUrl = url;
        for (let hop = 0; hop < 3; hop++) {
          const redirect = html.match(/window\.location\.href\s*=\s*['"]([^'"]+)['"]/);
          if (!redirect || redirect[1] === fetchUrl) break;
          fetchUrl = redirect[1];
          const res2 = yield safeFetch(fetchUrl);
          if (!res2) break;
          html = yield res2.text();
        }
        const cfg = decodeVoePlayerConfig(html);
        if (cfg) {
          const directUrl = String(cfg.direct_access_url || "");
          const masterUrl = String(cfg.source || "");
          const finalUrl = masterUrl || directUrl;
          if (finalUrl && !isKnownFakeDirectUrl(finalUrl)) {
            return { url: finalUrl, headers: { "Referer": fetchUrl + "/" } };
          }
          if (directUrl && !isKnownFakeDirectUrl(directUrl)) {
            return { url: directUrl, headers: { "Referer": fetchUrl + "/" } };
          }
        }
        if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
        const match = html.match(/'hls'\s*:\s*'([^']+)'/) || html.match(/"hls"\s*:\s*"([^"]+)"/) || html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/https?:\/\/[^"']+\.m3u8[^"']*/);
        if (match) {
          let videoUrl = match[1] || match[0];
          if (videoUrl.includes("base64")) videoUrl = _atob(videoUrl.split(",")[1] || videoUrl);
          if (videoUrl.includes("test-videos.co.uk") || isKnownFakeDirectUrl(videoUrl)) return { url };
          return { url: videoUrl, headers: { "Referer": fetchUrl } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveFsvidVidzy(url) {
    return __async(this, null, function* () {
      try {
        const embedDomain2 = (url.match(/^https?:\/\/([^/]+)/) || [])[1] || "";
        const embedRef = embedDomain2 ? `https://${embedDomain2}/` : "https://fsvid.lol/";
        const res = yield safeFetch(url, { headers: { Referer: embedRef } });
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
        let videoUrl = null;
        const hostname = embedDomain2 ? embedDomain2.split("/")[0] : (embedRef.split("//")[1] || "").replace(/\//g, "");
        const newPattern = html.match(/\}\)\(["']([A-Za-z0-9+/=_-]{50,})["']\)/);
        if (newPattern && html.includes("reverse().join")) {
          const b64 = newPattern[1].replace(/-/g, "+").replace(/_/g, "/");
          let bin = "";
          try {
            bin = atob(b64);
          } catch (e) {
          }
          if (bin) {
            let H = 0;
            for (let j = 0; j < hostname.length; j++) {
              H = H + hostname.charCodeAt(j) & 255;
            }
            const a = bin.split("").reverse().join("");
            for (let BC = 0; BC < 256; BC++) {
              let decoded = "";
              for (let i = 0; i < a.length; i++) {
                const kk = 61 + i * 89 + H + BC & 255;
                decoded += String.fromCharCode(a.charCodeAt(i) ^ kk);
              }
              if (/^https?:\/\//.test(decoded) && decoded.includes(".m3u8") && !decoded.includes("/troll/")) {
                videoUrl = decoded;
                break;
              }
            }
          }
        }
        if (!videoUrl) {
          const legacyPattern = /(?:var|let|const)\s*k=\[([0-9,\s]+)\],b=atob\(s\)[\s\S]*?return\s+\w+\}\)\(["']([A-Za-z0-9+/=_-]+)["']\)/g;
          let match;
          while ((match = legacyPattern.exec(html)) !== null) {
            const key = match[1].split(",").map((n) => parseInt(n, 10));
            const b64 = match[2].replace(/-/g, "+").replace(/_/g, "/");
            let bin = "";
            try {
              bin = atob(b64);
            } catch (e) {
              continue;
            }
            let decoded = "";
            for (let i = 0; i < bin.length; i++) {
              decoded += String.fromCharCode(bin.charCodeAt(i) ^ key[i % key.length]);
            }
            if (decoded.startsWith("http") && decoded.includes(".m3u8") && !decoded.includes("/troll/")) {
              videoUrl = decoded;
              break;
            }
          }
        }
        if (!videoUrl) {
          const all = html.match(/https?:\/\/[^\s"'<>\\)]+?\.m3u8[^\s"'<>\\)]*/g) || [];
          const real = all.filter((u) => !u.includes("/troll/") && !u.includes("_fsvHls") && !u.includes("troll.m3u8"));
          videoUrl = real.find((u) => u.includes("master.m3u8") && u.includes("?")) || real.find((u) => u.includes("master.m3u8")) || real[0] || null;
        }
        if (!videoUrl) return { url };
        const referer = url.includes("vidzy") ? "https://vidzy.live/" : "https://fsvid.lol/";
        return { url: videoUrl, headers: { Referer: referer } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveStreamtape(url) {
    return __async(this, null, function* () {
      try {
        const idMatch = url.match(/\/(?:e|v)\/([A-Za-z0-9]+)/) || url.match(/[?&]id=([A-Za-z0-9]+)/);
        const fileId = idMatch ? idMatch[1] : null;
        const pageUrl = fileId ? `https://streamtape.com/e/${fileId}/` : url;
        const res = yield safeFetch(pageUrl);
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d")) html = unpack(html);
        const tokenMatches = html.match(/token=([A-Za-z0-9_-]+)/g);
        const expiresMatches = html.match(/expires=(\d+)/g);
        const ipMatches = html.match(/ip=([A-Za-z0-9]+)/g);
        let token = null;
        if (tokenMatches && tokenMatches.length > 0) {
          const counts = /* @__PURE__ */ new Map();
          for (const t of tokenMatches) {
            const v = t.split("=")[1];
            if (v) counts.set(v, (counts.get(v) || 0) + 1);
          }
          let best = 0;
          for (const [v, c] of counts) {
            if (c >= best) {
              token = v;
              best = c;
            }
          }
        }
        if (fileId && token) {
          const expires = expiresMatches && expiresMatches.length > 0 ? expiresMatches[expiresMatches.length - 1].split("=")[1] : null;
          const ip = ipMatches && ipMatches.length > 0 ? ipMatches[ipMatches.length - 1].split("=")[1] : null;
          if (expires && ip) {
            return {
              url: `https://streamtape.com/get_video?id=${fileId}&expires=${expires}&ip=${ip}&token=${token}`,
              headers: { "Referer": "https://streamtape.com/" }
            };
          }
        }
        if (/get_video\?/i.test(url) && /[?&]token=/i.test(url)) {
          return { url, headers: { "Referer": "https://streamtape.com/" }, isDirect: true };
        }
        const match = html.match(/robotlink['"]\)\.innerHTML\s*=\s*['"]([^'"]+)['"]\s*\+\s*([^;]+)/);
        if (match) {
          let videoUrl = "https:" + match[1];
          const parts = match[2].split("+");
          for (const p of parts) {
            const innerMatch = p.match(/['"]([^'"]+)['"]/);
            if (innerMatch) {
              let val = innerMatch[1];
              const sub = p.match(/substring\((\d+)\)/);
              if (sub) val = val.substring(parseInt(sub[1]));
              videoUrl += val;
            }
          }
          return { url: videoUrl, headers: { "Referer": "https://streamtape.com/" } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveSendvid(url) {
    return __async(this, null, function* () {
      try {
        if (url.includes("daisukianime")) {
          const idMatch = url.match(/[?&]id=([a-z0-9]+)/i);
          if (idMatch) url = `https://sendvid.com/embed/${idMatch[1]}`;
        }
        const embedUrl = url.includes("/embed/") ? url : url.replace(/sendvid\.com\/([a-z0-9]+)/i, "sendvid.com/embed/$1");
        const res = yield safeFetch(embedUrl, { headers: { "Referer": "https://sendvid.com/" } });
        if (!res) return { url };
        if (res.status === 502 || res.status === 503) {
          console.warn(`[Sendvid] Service temporarily unavailable (${res.status}): ${embedUrl.slice(0, 60)}`);
          return { url: embedUrl, isDirect: false };
        }
        const html = yield res.text();
        const match = html.match(/video_source\s*:\s*["']([^"']+\.mp4[^"']*)["|']/) || html.match(/source\s+src=["']([^"']+\.mp4[^"']*)["|']/) || html.match(/<source[^>]+src=["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/) || html.match(/file\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["|']/) || html.match(/["'](https?:\/\/[^"']+\.mp4[^"']*)["']/);
        if (match) return { url: match[1], headers: { "Referer": "https://sendvid.com/" } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveLuluvid(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url);
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d")) html = unpack(html);
        const match = html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/) || html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/);
        if (match) {
          let videoUrl = match[1];
          if (videoUrl.includes("base64")) videoUrl = _atob(videoUrl.split(",")[1] || videoUrl);
          return { url: videoUrl, headers: { "Referer": url } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveHGCloud(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url);
        if (!res) return { url };
        const html = yield res.text();
        const match = html.match(/["'](https?:\/\/[^"']+\.m3u8[^"']*)["']/);
        if (match) return { url: match[1], headers: { "Referer": url } };
      } catch (e) {
      }
      return { url };
    });
  }
  function fetchFresh(_0) {
    return __async(this, arguments, function* (url, options = {}) {
      try {
        const sep = url.includes("?") ? "&" : "?";
        const res = yield fetch(`${url}${sep}_=${Date.now()}`, __spreadProps(__spreadValues({}, options), { redirect: "follow" }));
        if (!res || !res.ok) return null;
        const text = yield res.text();
        return { text: text || "", res, finalUrl: res.url || url };
      } catch (e) {
        return null;
      }
    });
  }
  function extractSitekey(html) {
    const text = String(html || "");
    const m = text.match(/data-sitekey=["']([^"']+)["']/) || text.match(/turnstile\.render\([^)]*?sitekey\s*:\s*["']([^"']+)["']/) || text.match(/sitekey\s*:\s*["']([^"']+)["']/);
    return m ? m[1] : null;
  }
  function freshPageText(url) {
    return __async(this, null, function* () {
      const page = yield fetchFresh(url, { headers: { Referer: "https://playmogo.com/" } });
      return page ? page.text : "";
    });
  }
  function trySolveDoodGate(pageUrl, finalDomain, gatedHtml, sitekey) {
    return __async(this, null, function* () {
      if (!isTurnstileSolverEnabled()) return null;
      const token = yield solveTurnstile({ pageUrl, html: gatedHtml, sitekey });
      if (!token) return null;
      const validate = yield fetchFresh(
        `https://${finalDomain}/dood?op=validate&gc_response=${encodeURIComponent(token)}`,
        { headers: { Referer: pageUrl } }
      );
      if (!validate) return null;
      let cookie = null;
      try {
        const raw = validate.res && validate.res.headers && typeof validate.res.headers.get === "function" ? validate.res.headers.get("set-cookie") : null;
        if (raw) cookie = String(raw).split(";")[0];
      } catch (e) {
      }
      const page = yield fetchFresh(pageUrl, {
        headers: __spreadValues({ Referer: `https://${finalDomain}/` }, cookie ? { Cookie: cookie } : {})
      });
      if (!page || !page.text) return null;
      if (/Just a moment|challenges\.cloudflare\.com\/turnstile|turnstile\.render|captcha-player/.test(page.text)) {
        console.warn("[Dood] Solveur: page toujours prot\xE9g\xE9e apr\xE8s validation");
        return null;
      }
      return page.text;
    });
  }
  function resolveDood(url) {
    return __async(this, null, function* () {
      var _a, _b;
      try {
        const domain = ((_a = url.match(/https?:\/\/([^\/]+)/)) == null ? void 0 : _a[1]) || "dood.to";
        let currentUrl = url;
        let res = yield safeFetch(currentUrl);
        if (!res) return { url };
        let finalUrl = res.url || currentUrl;
        const finalDomain = ((_b = finalUrl.match(/https?:\/\/([^\/]+)/)) == null ? void 0 : _b[1]) || domain;
        let html = yield res.text();
        if (finalDomain !== domain) {
          currentUrl = finalUrl;
        }
        res = null;
        if (/Just a moment|cf-browser-verification|challenges\.cloudflare\.com\/turnstile|turnstile\.render|captcha-player/.test(html)) {
          console.log("[Dood] Challenge Cloudflare/Turnstile d\xE9tect\xE9");
          const gateSitekey = extractSitekey(html) || extractSitekey(yield freshPageText(currentUrl));
          html = yield trySolveDoodGate(currentUrl, finalDomain, html, gateSitekey);
          if (!html) return null;
        }
        if (html.includes("eval(function(p,a,c,k,e,d)")) html = unpack(html);
        const passMatch = html.match(/\$\.get\(['"]\/pass_md5\/([^'"]+)['"]/) || html.match(/pass_md5\/([^'"\s]+)['"]/);
        if (passMatch) {
          const token = passMatch[1];
          const passUrl = `https://${finalDomain}/pass_md5/${token}`;
          const passRes = yield safeFetch(passUrl, { headers: { "Referer": currentUrl } });
          if (passRes && passRes.ok) {
            const content = yield passRes.text();
            const randomStr = Math.random().toString(36).substring(2, 12);
            return {
              url: content + randomStr + "?token=" + token + "&expiry=" + Date.now(),
              headers: { "Referer": `https://${finalDomain}/` }
            };
          }
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveOkRu(url) {
    return __async(this, null, function* () {
      try {
        const idMatch = url.match(/(?:videoembed|video|live)\/(\d+)/) || url.match(/[?&]mid=(\d+)/);
        const id = idMatch ? idMatch[1] : null;
        const embedUrl = id ? `https://ok.ru/videoembed/${id}` : url;
        const res = yield safeFetch(embedUrl, {
          headers: { "User-Agent": USER_AGENT, "Referer": "https://ok.ru/" }
        });
        if (!res) return { url };
        const html = yield res.text();
        if (/data-movie-id="(?:null|)"/i.test(html)) return { url };
        const optMatch = html.match(/data-options="([\s\S]*?)"/);
        if (!optMatch) return { url };
        let opts;
        try {
          const raw = optMatch[1].replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
          opts = JSON.parse(raw);
        } catch (e) {
          return { url };
        }
        const meta = opts.flashvars && opts.flashvars.metadata || {};
        const movie = meta.movie || {};
        if (movie.status && movie.status !== "OK") return { url };
        const headers = { "Referer": "https://ok.ru/", "Origin": "https://ok.ru" };
        if (meta.hlsManifestUrl) return { url: meta.hlsManifestUrl, headers };
        const videos = Array.isArray(meta.videos) ? meta.videos : [];
        const RANK = ["full", "hd", "sd", "low", "mobile", "lowest"];
        const usable = videos.filter((v) => v && typeof v.url === "string" && v.url && v.disallowed !== true);
        usable.sort((a, b) => {
          const ra = RANK.indexOf(String(a.name).toLowerCase());
          const rb = RANK.indexOf(String(b.name).toLowerCase());
          return (ra < 0 ? RANK.length : ra) - (rb < 0 ? RANK.length : rb);
        });
        if (usable.length) return { url: usable[0].url, headers };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveMyTV(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url, { headers: { "Referer": "https://www.myvi.ru/" } });
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("eval(function(p,a,c,k,e,d)")) html = unpack(html);
        const match = html.match(/["'](?:file|src|url|stream_url)["']\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/) || html.match(/["'](https?:\/\/[^"']+\.(?:mp4|m3u8)[^"']*)["']/) || html.match(/source\s+src=["']([^"']+\.(?:mp4|m3u8)[^"']*)/);
        if (match) return { url: match[1], headers: { "Referer": "https://www.myvi.ru/" } };
        const idMatch = url.match(/\/(?:embed\/|watch\/|video\/)([a-zA-Z0-9_-]+)/);
        if (idMatch) {
          const apiUrl = `https://www.myvi.ru/api/video/${idMatch[1]}`;
          const apiRes = yield safeFetch(apiUrl, { headers: { "Referer": url } });
          if (apiRes) {
            const data = yield apiRes.text();
            const apiMatch = data.match(/["'](?:url|src|file)["']\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/);
            if (apiMatch) return { url: apiMatch[1], headers: { "Referer": "https://www.myvi.ru/" } };
          }
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveYounetu(url) {
    return __async(this, null, function* () {
      var _a;
      try {
        const origin = ((_a = url.match(/^https?:\/\/[^/]+/)) == null ? void 0 : _a[0]) || "https://younetu.org";
        const res = yield safeFetch(url, { headers: { "Referer": origin + "/" } });
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
        const match = html.match(/src\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (match) {
          return { url: match[1], headers: { "Referer": origin + "/" } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveVidoza(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url, { headers: { "Referer": "https://vidoza.net/" } });
        if (!res) return { url };
        const html = yield res.text();
        const match = html.match(/src\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/i) || html.match(/file\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/i) || html.match(/["'](https?:\/\/[^"']+\.(?:mp4|m3u8)[^"']*)["']/i);
        if (match) {
          return { url: match[1], headers: { "Referer": "https://vidoza.net/" } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveXtremeStream(url) {
    return __async(this, null, function* () {
      var _a, _b, _c;
      try {
        const origin = ((_a = url.match(/^https?:\/\/[^/]+/)) == null ? void 0 : _a[0]) || "https://lecteur2.xtremestream.xyz";
        const res = yield safeFetch(url, {
          headers: { "Referer": "https://lecteurvideo.com/" },
          timeout: 12e3
        });
        if (!res) return { url };
        const html = yield res.text();
        if (!html || html.length < 100) return { url };
        const videoId = (_b = html.match(/var\s+video_id\s*=\s*[`"']([A-Za-z0-9_-]+)[`"']/)) == null ? void 0 : _b[1];
        const loaderUrl = (_c = html.match(/var\s+m3u8_loader_url\s*=\s*[`"']([^`"']+)[`"']/)) == null ? void 0 : _c[1];
        if (!videoId || !loaderUrl) return { url };
        const loaderFull = loaderUrl + videoId;
        const res2 = yield safeFetch(loaderFull, {
          headers: { "Referer": origin + "/" },
          timeout: 12e3
        });
        if (!res2) return { url };
        const manifest = yield res2.text();
        if (!manifest || !manifest.includes("#EXTM3U")) return { url };
        return { url: loaderFull, headers: { "Referer": origin + "/" } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveMoon(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url);
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d")) html = unpack(html);
        const match = html.match(/file\s*:\s*["']([^"']+\.(?:mp4|m3u8)[^"']*)["']/);
        if (match) return { url: match[1], headers: { "Referer": url } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolvePackedPlayer(url) {
    return __async(this, null, function* () {
      var _a;
      try {
        const origin = ((_a = url.match(/^https?:\/\/[^/]+/)) == null ? void 0 : _a[0]) || url;
        const res = yield safeFetch(url, { headers: { "Referer": origin + "/" } });
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
        const match = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[[^\]]*?["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (match) {
          return { url: match[1], headers: { "Referer": origin + "/" } };
        }
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveLecteurVideo(url) {
    return __async(this, null, function* () {
      var _a, _b;
      try {
        const origin = ((_a = url.match(/^https?:\/\/[^/]+/)) == null ? void 0 : _a[0]) || "https://lecteurvideo.com";
        const refParam = ((_b = url.match(/[?&]url=([^&]+)/)) == null ? void 0 : _b[1]) || "";
        const referrerMap = {
          "wookafr.tel": "https://wookafr.center",
          "wookafr.to": "https://wookafr.center",
          "wookafr.app": "https://wookafr.center",
          "wookafr.fyi": "https://wookafr.center"
        };
        const referer = referrerMap[refParam] || `https://${refParam}` || origin + "/";
        const res = yield safeFetch(url, {
          headers: { "Referer": referer, "Origin": referer.replace(/\/$/, "") },
          timeout: 12e3
        });
        if (!res) return { url };
        let html = yield res.text();
        if (html.includes("p,a,c,k,e,d") || html.includes("eval(function")) html = unpack(html);
        const directMatch = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/src\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/data-src=["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (directMatch) {
          let videoUrl = directMatch[1];
          if (videoUrl.startsWith("//")) videoUrl = "https:" + videoUrl;
          if (!isKnownFakeDirectUrl(videoUrl)) {
            return { url: videoUrl, headers: { "Referer": origin + "/" } };
          }
        }
        const allUrls = [...html.matchAll(/href=["'](https?:\/\/[^"']+)["']/gi)].map((m) => m[1]).concat([...html.matchAll(/["'](https?:\/\/[^"']+)["']/gi)].map((m) => m[1])).filter((u) => !u.includes("lecteurvideo.com") && !u.includes("youtube.com") && !u.includes("googlevideo.com") && !u.includes("fonts.googleapis.com") && !u.includes("jsdelivr.net") && !u.includes("cloudflareinsights.com") && !u.includes("themoviedb.org") && !u.includes("imagizer.imageshack.com") && !u.includes("cloudflare") && !u.includes("plyr."));
        const DIRECT_VIDEO_RE = /^https?:\/\/[^"']+\.(?:m3u8|mp4|mkv|webm)(?:\?[^"']*)?$/i;
        const directVideo = allUrls.find((u) => DIRECT_VIDEO_RE.test(u) && !isKnownFakeDirectUrl(u));
        if (directVideo) return { url: directVideo, headers: { "Referer": origin + "/" } };
        const directHosts = ["megaup.net", "1fichier.com"];
        for (const host of directHosts) {
          const found = allUrls.find((u) => u.includes(host));
          if (found) return { url: found, headers: { "Referer": origin + "/" } };
        }
        const spaHosts = ["sibnet.ru", "sendvid.com", "dood.to", "listeamed.net", "voe.sx", "veev.to", "filemoon.sx"];
        for (const host of spaHosts) {
          const found = allUrls.find((u) => u.includes(host));
          if (found) return { url: found, headers: { "Referer": origin + "/" } };
        }
        const iframeMatch = html.match(/<iframe[^>]+src=["'](https?:\/\/[^"']+)["']/i);
        if (iframeMatch) {
          const iframeSrc = iframeMatch[1];
          if (!iframeSrc.includes("lecteurvideo.com") && !iframeSrc.includes("youtube.com")) {
            return { url: iframeSrc, headers: { "Referer": origin + "/" } };
          }
        }
        const downloadLink = allUrls.find((u) => u.includes("1fichier.com") || u.includes("megaup.net") || u.includes("filemoon") || u.includes("voe.sx") || u.includes("veev.to") || u.includes("listeamed.net"));
        if (downloadLink) return { url: downloadLink, headers: { "Referer": origin + "/" } };
      } catch (e) {
      }
      return { url };
    });
  }
  function resolveDownParadise(url) {
    return __async(this, null, function* () {
      return { url };
    });
  }
  function resolveUp4fun(url) {
    return __async(this, null, function* () {
      try {
        const res = yield safeFetch(url, { headers: { "Referer": "https://up4fun.top/" } });
        if (!res) return null;
        const html = yield res.text();
        const videoMatch = html.match(/["'](https?:\/\/[^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i);
        if (videoMatch) return { url: videoMatch[1], headers: { "Referer": "https://up4fun.top/" } };
      } catch (e) {
      }
      return null;
    });
  }
  function correctDeformedVideoUrl(url) {
    if (!url || typeof url !== "string") return url;
    const urlMatch = url.match(/^https?:\/\/([^\/]+)(.*)/);
    if (!urlMatch) return url;
    const fullDomainForWhitelist = urlMatch[1].toLowerCase();
    if (NEVER_CORRECT_DOMAINS.some(
      (d) => fullDomainForWhitelist === d || fullDomainForWhitelist.endsWith("." + d)
    )) {
      return url;
    }
    const fullDeformedDomain = urlMatch[1].toLowerCase();
    const domainParts = fullDeformedDomain.split(".");
    const deformedBase = domainParts.length >= 2 ? domainParts[domainParts.length - 2] : domainParts[0];
    const isKnownSubdomain = KNOWN_HOST_NAMES.some(
      (h) => fullDeformedDomain.endsWith("." + h.domain)
    );
    const isSubdomain = domainParts.length > 2;
    let correctedUrl = url;
    let domainCorrected = isKnownSubdomain;
    if (!domainCorrected) {
      for (const host of KNOWN_HOST_NAMES) {
        if (deformedBase.includes(host.name)) {
          const lenDiff = Math.abs(deformedBase.length - host.name.length);
          if (lenDiff <= 4) {
            if (isSubdomain) {
              if (deformedBase === host.name) {
                continue;
              }
              const prefix = domainParts[domainParts.length - 3];
              if (/^[a-z0-9]{1,6}$/i.test(prefix)) {
                console.log(`[Resolver] Subdomain skip (CDN prefix "${prefix}"): ${fullDeformedDomain} \u2192 NOT corrected`);
                continue;
              }
            }
            console.log(`[Resolver] Domain corrected (direct): ${fullDeformedDomain} \u2192 ${host.domain}`);
            correctedUrl = correctedUrl.replace(fullDeformedDomain, host.domain);
            domainCorrected = true;
            break;
          }
        }
      }
    }
    if (!domainCorrected && !isSubdomain) {
      for (const host of KNOWN_HOST_NAMES) {
        const knownBase = host.name;
        if (knownBase.length < 5) continue;
        let matches = 0;
        let j = 0;
        for (let i = 0; i < knownBase.length; i++) {
          const target = knownBase[i];
          while (j < deformedBase.length && deformedBase[j] !== target) {
            j++;
          }
          if (j < deformedBase.length) {
            matches++;
            j++;
          } else {
            break;
          }
        }
        const ratio = matches / knownBase.length;
        if (ratio >= 0.75) {
          const lenDiff = Math.abs(deformedBase.length - knownBase.length);
          if (lenDiff <= 4) {
            console.log(`[Resolver] Domain corrected (fuzzy ${Math.round(ratio * 100)}%): ${fullDeformedDomain} \u2192 ${host.domain}`);
            correctedUrl = correctedUrl.replace(fullDeformedDomain, host.domain);
            domainCorrected = true;
            break;
          }
        }
      }
    }
    const PATH_CORRECTIONS = [
      [/get_viddeo/gi, "get_video"],
      [/get_videeo/gi, "get_video"],
      [/getv_video/gi, "get_video"],
      [/gdet_video/gi, "get_video"],
      [/gett_video/gi, "get_video"],
      [/get_vvdo/gi, "get_video"],
      [/get_vide0/gi, "get_video"]
    ];
    const beforePath = correctedUrl;
    for (const [pattern, replacement] of PATH_CORRECTIONS) {
      correctedUrl = correctedUrl.replace(pattern, replacement);
    }
    if (domainCorrected) {
      console.log(`[Resolver] Result: ${url.slice(0, 80)} \u2192 ${correctedUrl.slice(0, 80)}`);
    } else if (correctedUrl !== url) {
      console.log(`[Resolver] Path corrected: ${url.slice(0, 60)}`);
    }
    return correctedUrl;
  }
  function getResponseHeader(headers, name) {
    try {
      if (!headers) return "";
      if (typeof headers.get === "function") {
        return headers.get(name) || headers.get(String(name).toLowerCase()) || "";
      }
      const lower = String(name).toLowerCase();
      const keys = Object.keys(headers);
      for (let i = 0; i < keys.length; i++) {
        if (keys[i].toLowerCase() === lower) return String(headers[keys[i]] || "");
      }
    } catch (e) {
    }
    return "";
  }
  function isProbeHlsUrl(url) {
    const u = String(url || "").toLowerCase();
    return u.includes(".m3u8") || u.includes("/hls2/") || u.includes("/hls/");
  }
  function verifyPlayableUrl(_0) {
    return __async(this, arguments, function* (url, headers = {}, opts = {}) {
      try {
        if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return "unknown";
        const timeoutMs = opts && opts.timeoutMs > 0 ? opts.timeoutMs : 6e3;
        const reqHeaders = __spreadValues({}, headers || {});
        if (isProbeHlsUrl(url)) {
          let res2 = null;
          try {
            res2 = yield safeFetch(url, { headers: reqHeaders, timeout: timeoutMs });
          } catch (e) {
            return "unknown";
          }
          if (!res2) return "unknown";
          const status2 = res2.status;
          if (status2 === 403 || status2 === 404 || status2 === 410) return "dead";
          if (!res2.ok || status2 < 200 || status2 >= 300) return "unknown";
          let body = "";
          try {
            body = yield res2.text();
          } catch (e) {
            return "unknown";
          }
          if (typeof body === "string" && body.includes("#EXTM3U")) {
            if (/#EXT-X-STREAM-INF/i.test(body)) {
              const lns = body.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
              let selfLoop = false;
              for (let i = 0; i < lns.length; i++) {
                if (!lns[i].startsWith("#EXT-X-STREAM-INF")) continue;
                const uri = lns[i + 1];
                if (!uri || uri.startsWith("#")) continue;
                let abs = uri;
                try {
                  abs = new URL(uri, url).toString();
                } catch (e) {
                }
                if (abs.split("#")[0] === url.split("#")[0]) {
                  selfLoop = true;
                  break;
                }
              }
              if (selfLoop) return "unknown";
              const isMaster = /(vidzy|fsvid)/i.test(url) && /\/master\.m3u8$/i.test(new URL(url).pathname);
              if (isMaster && !/#EXT-X-MEDIA/i.test(body)) {
                const only = lns.filter((l) => !l.startsWith("#"));
                if (only.length === 1 && /^index\.m3u8$/i.test(only[0])) return "unknown";
              }
            }
            return "ok";
          }
          const ctype2 = getResponseHeader(res2.headers, "content-type");
          if (/m3u8|mpegurl/i.test(ctype2)) return "ok";
          if (typeof body === "string" && /^\s*<(!doctype|html|head|body)/i.test(body)) return "dead";
          return "unknown";
        }
        let res = null;
        try {
          res = yield safeFetch(url, { method: "HEAD", headers: reqHeaders, timeout: timeoutMs });
        } catch (e) {
          return "unknown";
        }
        if (!res) return "unknown";
        const status = res.status;
        if (status === 403 || status === 404 || status === 410) return "dead";
        if (!res.ok || status < 200 || status >= 300) return "unknown";
        const ctype = getResponseHeader(res.headers, "content-type");
        if (/^video\//i.test(ctype)) return "ok";
        return "unknown";
      } catch (e) {
        return "unknown";
      }
    });
  }
  function findBestVideoIframe(html, pageUrl) {
    var _a;
    const iframeRegex = /<iframe\s+[^>]*src=["']([^"']+)["']/gi;
    const candidates = [];
    let match;
    while ((match = iframeRegex.exec(html)) !== null) {
      let iframeUrl = match[1];
      if (iframeUrl.startsWith("//")) iframeUrl = "https:" + iframeUrl;
      if (iframeUrl.startsWith("/")) {
        const origin = (_a = pageUrl.match(/^https?:\/\/[^\/]+/)) == null ? void 0 : _a[0];
        if (origin) iframeUrl = origin + iframeUrl;
      }
      if (!iframeUrl.startsWith("http")) continue;
      if (iframeUrl === pageUrl) continue;
      const lower = iframeUrl.toLowerCase();
      const isAd = AD_IFRAME_PATTERNS.some((p) => lower.includes(p));
      if (isAd) continue;
      let score = 0;
      for (const [keyword, pts] of Object.entries(VIDEO_IFRAME_SCORE)) {
        if (lower.includes(keyword)) score += pts;
      }
      candidates.push({ url: iframeUrl, score });
    }
    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.score - a.score);
    return candidates[0].url;
  }
  function resolveStream(stream, depth = 0) {
    return __async(this, null, function* () {
      if (depth > 1) return __spreadProps(__spreadValues({}, stream), { isDirect: false });
      if (depth === 0) peeledUrls.clear();
      stream.url = correctDeformedVideoUrl(stream.url);
      const originalUrl = stream.url;
      const urlLower = originalUrl.toLowerCase();
      if (!originalUrl || originalUrl.includes("google-analytics") || originalUrl.includes("doubleclick")) return null;
      if (isPlayableMediaUrl(originalUrl)) {
        return __spreadProps(__spreadValues({}, stream), { isDirect: true });
      }
      try {
        let result = null;
        if (urlLower.includes("sibnet.ru")) result = yield resolveSibnet(originalUrl);
        else if (urlLower.includes("vidmoly.") || urlLower.includes("voembed.") || urlLower.includes("ansembed.")) result = yield resolveVidmoly(originalUrl);
        else if (urlLower.includes(".mail.ru")) result = yield resolveMailRu(originalUrl);
        else if (urlLower.includes("vk.com/video_ext") || urlLower.includes("vk.com/video-") || urlLower.includes("vkvideo.ru/") || urlLower.includes("vk.com/video?") || urlLower.includes("vk.com/clip")) result = yield resolveVk(originalUrl);
        else if (urlLower.includes("uqload.") || urlLower.includes("oneupload.")) result = yield resolveUqload(originalUrl);
        else if (urlLower.includes("voe") || urlLower.includes("weneverbeenfree") || urlLower.includes("maryspecialwatch") || urlLower.includes("charlestoughrace") || urlLower.includes("sandratableother") || urlLower.includes("jeremyparticipantanything") || urlLower.includes("teresapoliticallearn")) result = yield resolveVoe(originalUrl);
        else if (urlLower.includes("streamtape.com") || urlLower.includes("stape")) result = yield resolveStreamtape(originalUrl);
        else if (urlLower.includes("ok.ru") || urlLower.includes("odnoklassniki.")) result = yield resolveOkRu(originalUrl);
        else if (urlLower.includes("dood") || urlLower.includes("ds2play") || urlLower.includes("bigwar5") || urlLower.includes("kokoflix.") || urlLower.includes("playmogo.")) result = yield resolveDood(originalUrl);
        else if (urlLower.includes("moonplayer") || urlLower.includes("filemoon")) result = yield resolveMoon(originalUrl);
        else if (urlLower.includes("younetu.") || urlLower.includes("netu.")) result = yield resolveYounetu(originalUrl);
        else if (urlLower.includes("vidoza.")) result = yield resolveVidoza(originalUrl);
        else if (urlLower.includes("xtremestream.")) result = yield resolveXtremeStream(originalUrl);
        else if (urlLower.includes("sendvid.") || urlLower.includes("daisukianime")) result = yield resolveSendvid(originalUrl);
        else if (urlLower.includes("myvi.") || urlLower.includes("mytv.")) result = yield resolveMyTV(originalUrl);
        else if (urlLower.includes("fsvid.") || urlLower.includes("vidzy.")) result = yield resolveFsvidVidzy(originalUrl);
        else if (urlLower.includes("vidstream.pro") || urlLower.includes("vidcdn.") || urlLower.includes("kakaflix.") || urlLower.includes("vidhsareup.")) result = yield resolvePackedPlayer(originalUrl);
        else if (urlLower.includes("luluvid.") || urlLower.includes("lulust.") || urlLower.includes("lulustream.") || urlLower.includes("luluvdo.") || // Miroirs/wrappers LuluStream (vérifié en live 2026-10 : le packer
        // expose un master.m3u8 tnmr.org, mais 403 constaté même avec Referer
        // (test 2026-10-10, 2 masters) — la résolution aboutit mais le CDN
        // refuse ; les providers filtrent ces URLs en aval)
        urlLower.includes("livavid.") || urlLower.includes("lulavid.") || urlLower.includes("livastream.") || urlLower.includes("wishonly.") || urlLower.includes("veev.")) result = yield resolvePackedPlayer(originalUrl);
        else if (urlLower.includes("lulu.")) result = yield resolveLuluvid(originalUrl);
        else if (urlLower.includes("lecteurvideo.")) result = yield resolveLecteurVideo(originalUrl);
        else if (urlLower.includes("hgcloud.") || urlLower.includes("savefiles.")) result = yield resolveHGCloud(originalUrl);
        else if (urlLower.includes("down-paradise.") || urlLower.includes("ww1.down-paradise.")) result = yield resolveDownParadise(originalUrl);
        else if (urlLower.includes("up4fun.")) result = yield resolveUp4fun(originalUrl);
        if (result && result.isDirect === true && result.url) {
          return __spreadProps(__spreadValues(__spreadValues({}, stream), result), { originalUrl, isDirect: true });
        }
        if (result && result.url !== originalUrl && !isKnownFakeDirectUrl(result.url)) {
          const finalUrl = correctDeformedVideoUrl(result.url);
          if (finalUrl !== result.url) {
            console.log(`[Resolver] Resolver output corrected: ${result.url.slice(0, 60)} \u2192 ${finalUrl.slice(0, 60)}`);
          }
          return __spreadProps(__spreadValues({}, stream), {
            url: finalUrl,
            headers: __spreadValues(__spreadValues({}, stream.headers), result.headers || {}),
            quality: result.quality || stream.quality,
            isDirect: true,
            originalUrl
          });
        }
        const knownSlowHost = urlLower.includes("up4fun.") || urlLower.includes("down-paradise.") || urlLower.includes("getvid.club") || urlLower.includes("vidhsareup.");
        const deadEmbed = result && result.isDead === true;
        if (!result || result.url === originalUrl) {
          if (knownSlowHost || deadEmbed) {
            return __spreadProps(__spreadValues({}, stream), { isDirect: false });
          }
          let skipDirectScan = result && result.url === originalUrl && depth === 0;
          const res = yield safeFetch(originalUrl, { headers: stream.headers });
          if (res) {
            let html = yield res.text();
            if (html.includes("p,a,c,k,e,d")) html = unpack(html);
            if (!skipDirectScan) {
              const jsRedirect = html.match(/window\.location\.replace\s*\(\s*['"]([^'"]+)['"]\s*\)/) || html.match(/(?:window|document)\.location(?:\.[a-z]+)?\s*=\s*['"]([^'"]+)['"]/) || html.match(/location\.replace\s*\(\s*['"]([^'"]+)['"]\s*\)/);
              if (jsRedirect && jsRedirect[1] !== originalUrl) {
                const res2 = yield safeFetch(jsRedirect[1], { headers: stream.headers });
                if (res2) {
                  html = yield res2.text();
                  if (html.includes("p,a,c,k,e,d")) html = unpack(html);
                }
              }
            }
            if (/<title>\s*watch/i.test(html) && html.includes("VOE")) {
              const voeRes = yield resolveVoe(originalUrl);
              if (voeRes && voeRes.url !== originalUrl && voeRes.url.startsWith("http") && !isKnownFakeDirectUrl(voeRes.url)) {
                const finalVoeUrl = correctDeformedVideoUrl(voeRes.url);
                return __spreadProps(__spreadValues({}, stream), {
                  url: finalVoeUrl,
                  headers: __spreadValues(__spreadValues({}, stream.headers), voeRes.headers || {}),
                  quality: voeRes.quality || stream.quality,
                  isDirect: true,
                  originalUrl
                });
              }
            }
            const iframeUrl = findBestVideoIframe(html, originalUrl);
            if (iframeUrl && !peeledUrls.has(iframeUrl)) {
              peeledUrls.add(iframeUrl);
              console.log(`[Resolver] Peeling: Found nested iframe -> ${iframeUrl}`);
              const peeledResult = yield resolveStream(__spreadProps(__spreadValues({}, stream), { url: iframeUrl }), depth + 1);
              if (peeledResult && peeledResult.isDirect) return peeledResult;
              if (depth > 0) {
                skipDirectScan = false;
              }
            }
            if (!skipDirectScan) {
              const strictUrl = html.match(/file\s*:\s*["']([^"']+\.(?:m3u8|mp4)[^"']*)["']/i) || html.match(/sources\s*:\s*\[["']([^"']+\.(?:m3u8|mp4)[^"']*)["']\]/i) || html.match(/'hls'\s*:\s*'([^']+)'/) || html.match(/"hls"\s*:\s*"([^"]+)"/) || html.match(/"hls2"\s*:\s*"(https?[^"]*?\.m3u8[^"]*)"/) || html.match(/'hls2'\s*:\s*'([^']*?\.m3u8[^']*)'/);
              if (strictUrl) {
                let extractedUrl = strictUrl[1] || strictUrl[0];
                if (extractedUrl.startsWith("//")) extractedUrl = "https:" + extractedUrl;
                if (extractedUrl.includes(String.fromCharCode(92))) {
                  extractedUrl = extractedUrl.split(String.fromCharCode(92) + "/").join("/").split(String.fromCharCode(92) + "u002F").join("/");
                }
                const isInvalidExtension = extractedUrl.match(/\.(css|js|html|php|jpg|png|gif|svg)(\?.*)?$/i);
                if (extractedUrl.startsWith("http") && !extractedUrl.includes(BASE_URL_FORBIDDEN_PATTERN) && !isInvalidExtension && !isKnownFakeDirectUrl(extractedUrl)) {
                  result = { url: extractedUrl };
                }
              }
            }
            if (!result && !skipDirectScan) {
              const looseUrl = html.match(/https?:\/\/[^"']+\.m3u8[^"']*/) || html.match(/https?:\/\/[^"']+\.mp4[^"']*/);
              if (looseUrl) {
                let extractedUrl = looseUrl[0];
                if (extractedUrl.startsWith("//")) extractedUrl = "https:" + extractedUrl;
                if (extractedUrl.includes(String.fromCharCode(92))) {
                  extractedUrl = extractedUrl.split(String.fromCharCode(92) + "/").join("/").split(String.fromCharCode(92) + "u002F").join("/");
                }
                const isInvalidExtension = extractedUrl.match(/\.(css|js|html|php|jpg|png|gif|svg)(\?.*)?$/i);
                if (extractedUrl.startsWith("http") && !extractedUrl.includes(BASE_URL_FORBIDDEN_PATTERN) && !isInvalidExtension && !isKnownFakeDirectUrl(extractedUrl)) {
                  console.log(`[Resolver] Loose URL match (last resort): ${extractedUrl.slice(0, 80)}`);
                  result = { url: extractedUrl };
                }
              }
            }
          }
        }
        if (result && result.url !== originalUrl && result.url.startsWith("http") && !isKnownFakeDirectUrl(result.url)) {
          const finalUrl = correctDeformedVideoUrl(result.url);
          if (finalUrl !== result.url) {
            console.log(`[Resolver] Generic fallback output corrected: ${result.url.slice(0, 60)} \u2192 ${finalUrl.slice(0, 60)}`);
          }
          return __spreadProps(__spreadValues({}, stream), {
            url: finalUrl,
            headers: __spreadValues(__spreadValues({}, stream.headers), result.headers || {}),
            quality: result.quality || stream.quality,
            isDirect: true,
            originalUrl
          });
        }
      } catch (err) {
      }
      return __spreadProps(__spreadValues({}, stream), { isDirect: false });
    });
  }
  var PROVIDER_BUDGET_MS, MAX_STREAMS_PER_PROVIDER, MAX_SAFE_FETCH_BODY_BYTES, RUNTIME_TRUNCATION_SUFFIX, SILENT_TRUNCATION_MIN_CHARS, BUILD_HASH, HAS_NATIVE_CRYPTO, _nodeCrypto, RETRY_DELAYS, HAS_NATIVE_TIMERS, TV_BUSY_WAIT_MAX_MS, HEADERS, USER_AGENT, BASE_HEADERS, CANONICAL_HEADER_NAMES, _atob, CODEC_PREFERENCE, TV_BUDGET_MS, STRICT_QUALITY_TIERS, DEFAULT_QUALITY_TIER, CODEC_PRIORITY, manifestCache, MANIFEST_CACHE_TTL, FETCH_CACHE_TTL, fetchCache, LANGUAGE_CODE_MAP, MAX_MANIFEST_EXPANSIONS, MAX_SIZE_PROBES, TV_MAX_MANIFEST_EXPANSIONS, TV_MAX_SIZE_PROBES, DEFAULT_FETCH_TIMEOUT, KNOWN_HOST_NAMES, NEVER_CORRECT_DOMAINS, peeledUrls, AD_IFRAME_PATTERNS, VIDEO_IFRAME_SCORE, BASE_URL_FORBIDDEN_PATTERN;
  var init_resolvers = __esm({
    "src/utils/resolvers.js"() {
      init_turnstile();
      PROVIDER_BUDGET_MS = 45e3;
      MAX_STREAMS_PER_PROVIDER = 80;
      MAX_SAFE_FETCH_BODY_BYTES = 1024 * 1024;
      RUNTIME_TRUNCATION_SUFFIX = "\n...[truncated]";
      SILENT_TRUNCATION_MIN_CHARS = 700 * 1024;
      BUILD_HASH = true ? "d9828446" : "dev";
      HAS_NATIVE_CRYPTO = typeof crypto !== "undefined" && typeof crypto.subtle !== "undefined" && typeof TextEncoder !== "undefined" && typeof TextDecoder !== "undefined";
      _nodeCrypto = null;
      try {
        _nodeCrypto = __require("crypto");
      } catch (_) {
      }
      RETRY_DELAYS = [1e3, 3e3, 5e3];
      HAS_NATIVE_TIMERS = typeof setTimeout === "function";
      TV_BUSY_WAIT_MAX_MS = 1500;
      HEADERS = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/145.0.0.0 Safari/537.36"
      };
      USER_AGENT = HEADERS["User-Agent"];
      BASE_HEADERS = __spreadValues({}, HEADERS);
      CANONICAL_HEADER_NAMES = {
        "user-agent": "User-Agent",
        "content-type": "Content-Type",
        "content-length": "Content-Length",
        "accept-encoding": "Accept-Encoding",
        "accept-language": "Accept-Language",
        "accept-charset": "Accept-Charset",
        "cache-control": "Cache-Control",
        "x-requested-with": "X-Requested-With",
        "x-forwarded-for": "X-Forwarded-For",
        "if-none-match": "If-None-Match",
        "if-modified-since": "If-Modified-Since"
      };
      _atob = (str) => {
        try {
          return atob(str);
        } catch (e) {
          return str;
        }
      };
      CODEC_PREFERENCE = ["AV1", "H.265", "H.264", "VP9"];
      TV_BUDGET_MS = 5e4;
      STRICT_QUALITY_TIERS = [2160, 1080, 720, 480, 360, 240];
      DEFAULT_QUALITY_TIER = 720;
      CODEC_PRIORITY = {
        "avc1": "H.264",
        "h264": "H.264",
        "hev1": "H.265",
        "hvc1": "H.265",
        "h265": "H.265",
        "av01": "AV1",
        "av1": "AV1",
        "vp9": "VP9",
        "vp09": "VP9",
        "mp4a": "AAC",
        "ac-3": "AC3",
        "ec-3": "EAC3",
        "opus": "Opus"
      };
      manifestCache = /* @__PURE__ */ new Map();
      MANIFEST_CACHE_TTL = 12e4;
      FETCH_CACHE_TTL = 3e5;
      fetchCache = /* @__PURE__ */ new Map();
      LANGUAGE_CODE_MAP = {
        VF: "fr",
        VFQ: "fr",
        VFF: "fr",
        VFI: "fr",
        VFK: "fr",
        FRA: "fr",
        FR: "fr",
        FRENCH: "fr",
        "FRAN\xC7AIS": "fr",
        // VOSTFR = audio JAPONAIS + sous-titres FR → code `ja`. Un `fr` ici
        // faisait passer le VOSTFR pour un doublage dans les filtres NuvioTV et
        // provoquait la collision de dédup `url|language` quand la même URL est
        // servie en VF ET en VOSTFR (le label VOSTFR disparaissait).
        VOSTFR: "ja",
        VOSTF: "ja",
        VOST: "ja",
        SUBF: "ja",
        MULTI: "multi",
        FAN: "multi",
        EN: "en",
        ENG: "en",
        ENGLISH: "en",
        VOA: "en",
        VO: "ja",
        JA: "ja",
        JP: "ja",
        JAP: "ja",
        JAPANESE: "ja",
        VOSTA: "ja"
      };
      MAX_MANIFEST_EXPANSIONS = 6;
      MAX_SIZE_PROBES = 3;
      TV_MAX_MANIFEST_EXPANSIONS = 3;
      TV_MAX_SIZE_PROBES = 1;
      DEFAULT_FETCH_TIMEOUT = 15e3;
      KNOWN_HOST_NAMES = [
        { name: "streamtape", domain: "streamtape.com" },
        { name: "sibnet", domain: "sibnet.ru" },
        { name: "vidmoly", domain: "vidmoly.to" },
        { name: "uqload", domain: "uqload.co" },
        { name: "voe", domain: "voe.sx" },
        { name: "dood", domain: "dood.to" },
        { name: "younetu", domain: "younetu.org" },
        { name: "netu", domain: "netu.tv" },
        { name: "vidoza", domain: "vidoza.net" },
        { name: "sendvid", domain: "sendvid.com" },
        { name: "myvi", domain: "myvi.ru" },
        { name: "moon", domain: "filemoon.sx" },
        { name: "luluvid", domain: "luluvid.com" },
        { name: "fsvid", domain: "fsvid.lol" },
        { name: "vidzy", domain: "vidzy.live" },
        { name: "lecteurvideo", domain: "lecteurvideo.com" },
        { name: "vidhsareup", domain: "vidhsareup.fun" },
        { name: "hgcloud", domain: "hgcloud.xyz" },
        { name: "up4fun", domain: "up4fun.top" },
        { name: "lulu", domain: "luluvdo.com" }
      ];
      NEVER_CORRECT_DOMAINS = [
        "voembed.net",
        // famille VidMoly (m3u8 en clair) — PAS voe
        "vidmoly.biz",
        // domaine VidMoly vivant servi dans les iframes (live 2026-10)
        "vidmoly.net",
        // 301 → vidmoly.biz (live 2026-10) — ne pas réécrire en .to
        "gn1r5n.org",
        // embed "myTV" de VoirAnime
        "streamhide.to"
        // gate ParkLogic — PAS streamtape
      ];
      peeledUrls = /* @__PURE__ */ new Set();
      AD_IFRAME_PATTERNS = [
        "googleads",
        "doubleclick",
        "googlesyndication",
        "googletagmanager",
        "facebook.com/plugins",
        "twitter.com/share",
        "disqus.com",
        "hotjar.com",
        "analytics",
        "tracking",
        "pixel",
        "gtag",
        "adservice",
        "adserver",
        "ad.doubleclick",
        "amazon-adsystem",
        "criteo",
        "taboola",
        "outbrain"
      ];
      VIDEO_IFRAME_SCORE = {
        "sibnet": 3,
        "vidmoly": 3,
        "uqload": 3,
        "voe": 3,
        "dood": 3,
        "streamtape": 3,
        "sendvid": 2,
        "younetu": 2,
        "netu": 2,
        "moonplayer": 2,
        "filemoon": 2,
        "vidoza": 2,
        "myvi": 2,
        "luluvid": 2,
        "lulu": 2,
        "embed": 2,
        "player": 2,
        "video": 2,
        "cdn": 1,
        "hls": 3,
        "mp4": 3,
        "m3u8": 3
      };
      BASE_URL_FORBIDDEN_PATTERN = "googletagmanager";
    }
  });

  // src/voiranime/http.js
  function setCurrentSignal(signal) {
    _currentSignal = signal;
  }
  function isRateLimited() {
    return Date.now() < _rateLimitedUntil;
  }
  function markRateLimited(ms = 25e3) {
    _rateLimitedUntil = Date.now() + ms;
  }
  function resetRateLimit() {
    _rateLimitedUntil = 0;
  }
  function isCloudflareBlock(text) {
    if (!text || text.length > 8e3) return false;
    return text.includes("Cloudflare") || text.includes("cf-browser-verification") || text.includes("challenge-form") || text.includes("Attention Required") || text.includes("Just a moment...") || text.includes("jsd/main") || text.includes("cdn-cgi/bm/cv/") || /Ray ID: [a-f0-9-]{20,}/.test(text);
  }
  function fetchText(_0) {
    return __async(this, arguments, function* (url, options = {}) {
      var _b, _c, _d, _e, _f, _g;
      const signal = options.signal || _currentSignal;
      if (isAborted(signal)) throw new Error("AbortError: Request aborted");
      if (isRateLimited()) throw new Error(`Rate limited (Cloudflare) for ${url.slice(0, 60)}`);
      yield rateLimit(DOMAIN);
      const _a = options, { headers: customHeaders, method, timeout } = _a, rest = __objRest(_a, ["headers", "method", "timeout"]);
      const resolvedMethod = method || "GET";
      const maxRetries = resolvedMethod === "HEAD" ? 1 : (_b = options.retries) != null ? _b : 2;
      const mergedHeaders = __spreadValues(__spreadValues({}, HEADERS2), customHeaders || {});
      let lastError = null;
      for (let attempt = 0; attempt <= maxRetries; attempt++) {
        if (isAborted(signal)) {
          lastError = new Error("AbortError: Request aborted");
          break;
        }
        if (attempt > 0) {
          const delay2 = RETRY_DELAYS2[attempt - 1] || 4e3;
          console.log(`[VoirAnime] Retry ${attempt}/${maxRetries} after ${delay2}ms: ${url.slice(0, 80)}`);
          yield sleep(delay2);
          if (isAborted(signal)) {
            lastError = new Error("AbortError: Request aborted");
            break;
          }
        }
        try {
          const res = yield safeFetch(url, __spreadValues({
            headers: mergedHeaders,
            method: resolvedMethod,
            timeout,
            signal,
            redirect: "follow"
          }, rest));
          if (!res) {
            lastError = new Error(`No response: ${url.slice(0, 80)}`);
            continue;
          }
          const status = typeof res.status === "number" ? res.status : 0;
          if (status === 429 || status === 503) {
            markRateLimited();
          }
          if (status === 503 || status === 403) {
            const text = yield res.text();
            if (isCloudflareBlock(text)) {
              console.log(`[VoirAnime] Cloudflare block (${status}), attempt ${attempt + 1}/${maxRetries + 1}`);
              markRateLimited();
              lastError = new Error(`Cloudflare block (${status})`);
              continue;
            }
            if (status === 403) {
              throw new Error(`HTTP 403 for ${url.slice(0, 80)}`);
            }
          }
          if (status === 429) {
            const waitMs = 2e3 * (attempt + 1);
            console.log(`[VoirAnime] Rate limited (429), waiting ${waitMs}ms`);
            yield sleep(waitMs);
            continue;
          }
          if (!res.ok) {
            if (status === 404) return "";
            throw new Error(`HTTP ${status} for ${url.slice(0, 80)}`);
          }
          return yield res.text();
        } catch (e) {
          lastError = e;
          if (e.name === "AbortError" || isAborted(signal)) throw e;
          if (attempt < maxRetries && (((_c = e.message) == null ? void 0 : _c.includes("fetch failed")) || ((_d = e.message) == null ? void 0 : _d.includes("NetworkError")) || ((_e = e.message) == null ? void 0 : _e.includes("timeout")) || ((_f = e.message) == null ? void 0 : _f.includes("no response")) || ((_g = e.message) == null ? void 0 : _g.includes("Cloudflare")))) {
            continue;
          }
          if (resolvedMethod === "HEAD") return "";
          throw e;
        }
      }
      throw lastError || new Error(`Failed after ${maxRetries + 1} attempts`);
    });
  }
  var HEADERS2, rateLimit, _currentSignal, DOMAIN, _rateLimitedUntil, RETRY_DELAYS2;
  var init_http = __esm({
    "src/voiranime/http.js"() {
      init_resolvers();
      HEADERS2 = {
        // UA Chrome complet partagé (le UA court injecté par le runtime et les
        // versions anciennes se font filtrer par Cloudflare).
        "User-Agent": USER_AGENT,
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
        "Accept-Language": "fr-FR,fr;q=0.9,en-US;q=0.8,en;q=0.7",
        "Cache-Control": "max-age=0",
        "Connection": "keep-alive"
      };
      rateLimit = createProviderRateLimiter();
      _currentSignal = null;
      DOMAIN = "voiranime.cx";
      _rateLimitedUntil = 0;
      RETRY_DELAYS2 = [1e3, 2e3, 4e3];
    }
  });

  // node_modules/entities/maps/decode.json
  var require_decode = __commonJS({
    "node_modules/entities/maps/decode.json"(exports, module) {
      module.exports = { "0": 65533, "128": 8364, "130": 8218, "131": 402, "132": 8222, "133": 8230, "134": 8224, "135": 8225, "136": 710, "137": 8240, "138": 352, "139": 8249, "140": 338, "142": 381, "145": 8216, "146": 8217, "147": 8220, "148": 8221, "149": 8226, "150": 8211, "151": 8212, "152": 732, "153": 8482, "154": 353, "155": 8250, "156": 339, "158": 382, "159": 376 };
    }
  });

  // node_modules/entities/lib/decode_codepoint.js
  var require_decode_codepoint = __commonJS({
    "node_modules/entities/lib/decode_codepoint.js"(exports, module) {
      var decodeMap = require_decode();
      module.exports = decodeCodePoint;
      function decodeCodePoint(codePoint) {
        if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
          return "\uFFFD";
        }
        if (codePoint in decodeMap) {
          codePoint = decodeMap[codePoint];
        }
        var output = "";
        if (codePoint > 65535) {
          codePoint -= 65536;
          output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
          codePoint = 56320 | codePoint & 1023;
        }
        output += String.fromCharCode(codePoint);
        return output;
      }
    }
  });

  // node_modules/entities/maps/entities.json
  var require_entities = __commonJS({
    "node_modules/entities/maps/entities.json"(exports, module) {
      module.exports = { Aacute: "\xC1", aacute: "\xE1", Abreve: "\u0102", abreve: "\u0103", ac: "\u223E", acd: "\u223F", acE: "\u223E\u0333", Acirc: "\xC2", acirc: "\xE2", acute: "\xB4", Acy: "\u0410", acy: "\u0430", AElig: "\xC6", aelig: "\xE6", af: "\u2061", Afr: "\u{1D504}", afr: "\u{1D51E}", Agrave: "\xC0", agrave: "\xE0", alefsym: "\u2135", aleph: "\u2135", Alpha: "\u0391", alpha: "\u03B1", Amacr: "\u0100", amacr: "\u0101", amalg: "\u2A3F", amp: "&", AMP: "&", andand: "\u2A55", And: "\u2A53", and: "\u2227", andd: "\u2A5C", andslope: "\u2A58", andv: "\u2A5A", ang: "\u2220", ange: "\u29A4", angle: "\u2220", angmsdaa: "\u29A8", angmsdab: "\u29A9", angmsdac: "\u29AA", angmsdad: "\u29AB", angmsdae: "\u29AC", angmsdaf: "\u29AD", angmsdag: "\u29AE", angmsdah: "\u29AF", angmsd: "\u2221", angrt: "\u221F", angrtvb: "\u22BE", angrtvbd: "\u299D", angsph: "\u2222", angst: "\xC5", angzarr: "\u237C", Aogon: "\u0104", aogon: "\u0105", Aopf: "\u{1D538}", aopf: "\u{1D552}", apacir: "\u2A6F", ap: "\u2248", apE: "\u2A70", ape: "\u224A", apid: "\u224B", apos: "'", ApplyFunction: "\u2061", approx: "\u2248", approxeq: "\u224A", Aring: "\xC5", aring: "\xE5", Ascr: "\u{1D49C}", ascr: "\u{1D4B6}", Assign: "\u2254", ast: "*", asymp: "\u2248", asympeq: "\u224D", Atilde: "\xC3", atilde: "\xE3", Auml: "\xC4", auml: "\xE4", awconint: "\u2233", awint: "\u2A11", backcong: "\u224C", backepsilon: "\u03F6", backprime: "\u2035", backsim: "\u223D", backsimeq: "\u22CD", Backslash: "\u2216", Barv: "\u2AE7", barvee: "\u22BD", barwed: "\u2305", Barwed: "\u2306", barwedge: "\u2305", bbrk: "\u23B5", bbrktbrk: "\u23B6", bcong: "\u224C", Bcy: "\u0411", bcy: "\u0431", bdquo: "\u201E", becaus: "\u2235", because: "\u2235", Because: "\u2235", bemptyv: "\u29B0", bepsi: "\u03F6", bernou: "\u212C", Bernoullis: "\u212C", Beta: "\u0392", beta: "\u03B2", beth: "\u2136", between: "\u226C", Bfr: "\u{1D505}", bfr: "\u{1D51F}", bigcap: "\u22C2", bigcirc: "\u25EF", bigcup: "\u22C3", bigodot: "\u2A00", bigoplus: "\u2A01", bigotimes: "\u2A02", bigsqcup: "\u2A06", bigstar: "\u2605", bigtriangledown: "\u25BD", bigtriangleup: "\u25B3", biguplus: "\u2A04", bigvee: "\u22C1", bigwedge: "\u22C0", bkarow: "\u290D", blacklozenge: "\u29EB", blacksquare: "\u25AA", blacktriangle: "\u25B4", blacktriangledown: "\u25BE", blacktriangleleft: "\u25C2", blacktriangleright: "\u25B8", blank: "\u2423", blk12: "\u2592", blk14: "\u2591", blk34: "\u2593", block: "\u2588", bne: "=\u20E5", bnequiv: "\u2261\u20E5", bNot: "\u2AED", bnot: "\u2310", Bopf: "\u{1D539}", bopf: "\u{1D553}", bot: "\u22A5", bottom: "\u22A5", bowtie: "\u22C8", boxbox: "\u29C9", boxdl: "\u2510", boxdL: "\u2555", boxDl: "\u2556", boxDL: "\u2557", boxdr: "\u250C", boxdR: "\u2552", boxDr: "\u2553", boxDR: "\u2554", boxh: "\u2500", boxH: "\u2550", boxhd: "\u252C", boxHd: "\u2564", boxhD: "\u2565", boxHD: "\u2566", boxhu: "\u2534", boxHu: "\u2567", boxhU: "\u2568", boxHU: "\u2569", boxminus: "\u229F", boxplus: "\u229E", boxtimes: "\u22A0", boxul: "\u2518", boxuL: "\u255B", boxUl: "\u255C", boxUL: "\u255D", boxur: "\u2514", boxuR: "\u2558", boxUr: "\u2559", boxUR: "\u255A", boxv: "\u2502", boxV: "\u2551", boxvh: "\u253C", boxvH: "\u256A", boxVh: "\u256B", boxVH: "\u256C", boxvl: "\u2524", boxvL: "\u2561", boxVl: "\u2562", boxVL: "\u2563", boxvr: "\u251C", boxvR: "\u255E", boxVr: "\u255F", boxVR: "\u2560", bprime: "\u2035", breve: "\u02D8", Breve: "\u02D8", brvbar: "\xA6", bscr: "\u{1D4B7}", Bscr: "\u212C", bsemi: "\u204F", bsim: "\u223D", bsime: "\u22CD", bsolb: "\u29C5", bsol: "\\", bsolhsub: "\u27C8", bull: "\u2022", bullet: "\u2022", bump: "\u224E", bumpE: "\u2AAE", bumpe: "\u224F", Bumpeq: "\u224E", bumpeq: "\u224F", Cacute: "\u0106", cacute: "\u0107", capand: "\u2A44", capbrcup: "\u2A49", capcap: "\u2A4B", cap: "\u2229", Cap: "\u22D2", capcup: "\u2A47", capdot: "\u2A40", CapitalDifferentialD: "\u2145", caps: "\u2229\uFE00", caret: "\u2041", caron: "\u02C7", Cayleys: "\u212D", ccaps: "\u2A4D", Ccaron: "\u010C", ccaron: "\u010D", Ccedil: "\xC7", ccedil: "\xE7", Ccirc: "\u0108", ccirc: "\u0109", Cconint: "\u2230", ccups: "\u2A4C", ccupssm: "\u2A50", Cdot: "\u010A", cdot: "\u010B", cedil: "\xB8", Cedilla: "\xB8", cemptyv: "\u29B2", cent: "\xA2", centerdot: "\xB7", CenterDot: "\xB7", cfr: "\u{1D520}", Cfr: "\u212D", CHcy: "\u0427", chcy: "\u0447", check: "\u2713", checkmark: "\u2713", Chi: "\u03A7", chi: "\u03C7", circ: "\u02C6", circeq: "\u2257", circlearrowleft: "\u21BA", circlearrowright: "\u21BB", circledast: "\u229B", circledcirc: "\u229A", circleddash: "\u229D", CircleDot: "\u2299", circledR: "\xAE", circledS: "\u24C8", CircleMinus: "\u2296", CirclePlus: "\u2295", CircleTimes: "\u2297", cir: "\u25CB", cirE: "\u29C3", cire: "\u2257", cirfnint: "\u2A10", cirmid: "\u2AEF", cirscir: "\u29C2", ClockwiseContourIntegral: "\u2232", CloseCurlyDoubleQuote: "\u201D", CloseCurlyQuote: "\u2019", clubs: "\u2663", clubsuit: "\u2663", colon: ":", Colon: "\u2237", Colone: "\u2A74", colone: "\u2254", coloneq: "\u2254", comma: ",", commat: "@", comp: "\u2201", compfn: "\u2218", complement: "\u2201", complexes: "\u2102", cong: "\u2245", congdot: "\u2A6D", Congruent: "\u2261", conint: "\u222E", Conint: "\u222F", ContourIntegral: "\u222E", copf: "\u{1D554}", Copf: "\u2102", coprod: "\u2210", Coproduct: "\u2210", copy: "\xA9", COPY: "\xA9", copysr: "\u2117", CounterClockwiseContourIntegral: "\u2233", crarr: "\u21B5", cross: "\u2717", Cross: "\u2A2F", Cscr: "\u{1D49E}", cscr: "\u{1D4B8}", csub: "\u2ACF", csube: "\u2AD1", csup: "\u2AD0", csupe: "\u2AD2", ctdot: "\u22EF", cudarrl: "\u2938", cudarrr: "\u2935", cuepr: "\u22DE", cuesc: "\u22DF", cularr: "\u21B6", cularrp: "\u293D", cupbrcap: "\u2A48", cupcap: "\u2A46", CupCap: "\u224D", cup: "\u222A", Cup: "\u22D3", cupcup: "\u2A4A", cupdot: "\u228D", cupor: "\u2A45", cups: "\u222A\uFE00", curarr: "\u21B7", curarrm: "\u293C", curlyeqprec: "\u22DE", curlyeqsucc: "\u22DF", curlyvee: "\u22CE", curlywedge: "\u22CF", curren: "\xA4", curvearrowleft: "\u21B6", curvearrowright: "\u21B7", cuvee: "\u22CE", cuwed: "\u22CF", cwconint: "\u2232", cwint: "\u2231", cylcty: "\u232D", dagger: "\u2020", Dagger: "\u2021", daleth: "\u2138", darr: "\u2193", Darr: "\u21A1", dArr: "\u21D3", dash: "\u2010", Dashv: "\u2AE4", dashv: "\u22A3", dbkarow: "\u290F", dblac: "\u02DD", Dcaron: "\u010E", dcaron: "\u010F", Dcy: "\u0414", dcy: "\u0434", ddagger: "\u2021", ddarr: "\u21CA", DD: "\u2145", dd: "\u2146", DDotrahd: "\u2911", ddotseq: "\u2A77", deg: "\xB0", Del: "\u2207", Delta: "\u0394", delta: "\u03B4", demptyv: "\u29B1", dfisht: "\u297F", Dfr: "\u{1D507}", dfr: "\u{1D521}", dHar: "\u2965", dharl: "\u21C3", dharr: "\u21C2", DiacriticalAcute: "\xB4", DiacriticalDot: "\u02D9", DiacriticalDoubleAcute: "\u02DD", DiacriticalGrave: "`", DiacriticalTilde: "\u02DC", diam: "\u22C4", diamond: "\u22C4", Diamond: "\u22C4", diamondsuit: "\u2666", diams: "\u2666", die: "\xA8", DifferentialD: "\u2146", digamma: "\u03DD", disin: "\u22F2", div: "\xF7", divide: "\xF7", divideontimes: "\u22C7", divonx: "\u22C7", DJcy: "\u0402", djcy: "\u0452", dlcorn: "\u231E", dlcrop: "\u230D", dollar: "$", Dopf: "\u{1D53B}", dopf: "\u{1D555}", Dot: "\xA8", dot: "\u02D9", DotDot: "\u20DC", doteq: "\u2250", doteqdot: "\u2251", DotEqual: "\u2250", dotminus: "\u2238", dotplus: "\u2214", dotsquare: "\u22A1", doublebarwedge: "\u2306", DoubleContourIntegral: "\u222F", DoubleDot: "\xA8", DoubleDownArrow: "\u21D3", DoubleLeftArrow: "\u21D0", DoubleLeftRightArrow: "\u21D4", DoubleLeftTee: "\u2AE4", DoubleLongLeftArrow: "\u27F8", DoubleLongLeftRightArrow: "\u27FA", DoubleLongRightArrow: "\u27F9", DoubleRightArrow: "\u21D2", DoubleRightTee: "\u22A8", DoubleUpArrow: "\u21D1", DoubleUpDownArrow: "\u21D5", DoubleVerticalBar: "\u2225", DownArrowBar: "\u2913", downarrow: "\u2193", DownArrow: "\u2193", Downarrow: "\u21D3", DownArrowUpArrow: "\u21F5", DownBreve: "\u0311", downdownarrows: "\u21CA", downharpoonleft: "\u21C3", downharpoonright: "\u21C2", DownLeftRightVector: "\u2950", DownLeftTeeVector: "\u295E", DownLeftVectorBar: "\u2956", DownLeftVector: "\u21BD", DownRightTeeVector: "\u295F", DownRightVectorBar: "\u2957", DownRightVector: "\u21C1", DownTeeArrow: "\u21A7", DownTee: "\u22A4", drbkarow: "\u2910", drcorn: "\u231F", drcrop: "\u230C", Dscr: "\u{1D49F}", dscr: "\u{1D4B9}", DScy: "\u0405", dscy: "\u0455", dsol: "\u29F6", Dstrok: "\u0110", dstrok: "\u0111", dtdot: "\u22F1", dtri: "\u25BF", dtrif: "\u25BE", duarr: "\u21F5", duhar: "\u296F", dwangle: "\u29A6", DZcy: "\u040F", dzcy: "\u045F", dzigrarr: "\u27FF", Eacute: "\xC9", eacute: "\xE9", easter: "\u2A6E", Ecaron: "\u011A", ecaron: "\u011B", Ecirc: "\xCA", ecirc: "\xEA", ecir: "\u2256", ecolon: "\u2255", Ecy: "\u042D", ecy: "\u044D", eDDot: "\u2A77", Edot: "\u0116", edot: "\u0117", eDot: "\u2251", ee: "\u2147", efDot: "\u2252", Efr: "\u{1D508}", efr: "\u{1D522}", eg: "\u2A9A", Egrave: "\xC8", egrave: "\xE8", egs: "\u2A96", egsdot: "\u2A98", el: "\u2A99", Element: "\u2208", elinters: "\u23E7", ell: "\u2113", els: "\u2A95", elsdot: "\u2A97", Emacr: "\u0112", emacr: "\u0113", empty: "\u2205", emptyset: "\u2205", EmptySmallSquare: "\u25FB", emptyv: "\u2205", EmptyVerySmallSquare: "\u25AB", emsp13: "\u2004", emsp14: "\u2005", emsp: "\u2003", ENG: "\u014A", eng: "\u014B", ensp: "\u2002", Eogon: "\u0118", eogon: "\u0119", Eopf: "\u{1D53C}", eopf: "\u{1D556}", epar: "\u22D5", eparsl: "\u29E3", eplus: "\u2A71", epsi: "\u03B5", Epsilon: "\u0395", epsilon: "\u03B5", epsiv: "\u03F5", eqcirc: "\u2256", eqcolon: "\u2255", eqsim: "\u2242", eqslantgtr: "\u2A96", eqslantless: "\u2A95", Equal: "\u2A75", equals: "=", EqualTilde: "\u2242", equest: "\u225F", Equilibrium: "\u21CC", equiv: "\u2261", equivDD: "\u2A78", eqvparsl: "\u29E5", erarr: "\u2971", erDot: "\u2253", escr: "\u212F", Escr: "\u2130", esdot: "\u2250", Esim: "\u2A73", esim: "\u2242", Eta: "\u0397", eta: "\u03B7", ETH: "\xD0", eth: "\xF0", Euml: "\xCB", euml: "\xEB", euro: "\u20AC", excl: "!", exist: "\u2203", Exists: "\u2203", expectation: "\u2130", exponentiale: "\u2147", ExponentialE: "\u2147", fallingdotseq: "\u2252", Fcy: "\u0424", fcy: "\u0444", female: "\u2640", ffilig: "\uFB03", fflig: "\uFB00", ffllig: "\uFB04", Ffr: "\u{1D509}", ffr: "\u{1D523}", filig: "\uFB01", FilledSmallSquare: "\u25FC", FilledVerySmallSquare: "\u25AA", fjlig: "fj", flat: "\u266D", fllig: "\uFB02", fltns: "\u25B1", fnof: "\u0192", Fopf: "\u{1D53D}", fopf: "\u{1D557}", forall: "\u2200", ForAll: "\u2200", fork: "\u22D4", forkv: "\u2AD9", Fouriertrf: "\u2131", fpartint: "\u2A0D", frac12: "\xBD", frac13: "\u2153", frac14: "\xBC", frac15: "\u2155", frac16: "\u2159", frac18: "\u215B", frac23: "\u2154", frac25: "\u2156", frac34: "\xBE", frac35: "\u2157", frac38: "\u215C", frac45: "\u2158", frac56: "\u215A", frac58: "\u215D", frac78: "\u215E", frasl: "\u2044", frown: "\u2322", fscr: "\u{1D4BB}", Fscr: "\u2131", gacute: "\u01F5", Gamma: "\u0393", gamma: "\u03B3", Gammad: "\u03DC", gammad: "\u03DD", gap: "\u2A86", Gbreve: "\u011E", gbreve: "\u011F", Gcedil: "\u0122", Gcirc: "\u011C", gcirc: "\u011D", Gcy: "\u0413", gcy: "\u0433", Gdot: "\u0120", gdot: "\u0121", ge: "\u2265", gE: "\u2267", gEl: "\u2A8C", gel: "\u22DB", geq: "\u2265", geqq: "\u2267", geqslant: "\u2A7E", gescc: "\u2AA9", ges: "\u2A7E", gesdot: "\u2A80", gesdoto: "\u2A82", gesdotol: "\u2A84", gesl: "\u22DB\uFE00", gesles: "\u2A94", Gfr: "\u{1D50A}", gfr: "\u{1D524}", gg: "\u226B", Gg: "\u22D9", ggg: "\u22D9", gimel: "\u2137", GJcy: "\u0403", gjcy: "\u0453", gla: "\u2AA5", gl: "\u2277", glE: "\u2A92", glj: "\u2AA4", gnap: "\u2A8A", gnapprox: "\u2A8A", gne: "\u2A88", gnE: "\u2269", gneq: "\u2A88", gneqq: "\u2269", gnsim: "\u22E7", Gopf: "\u{1D53E}", gopf: "\u{1D558}", grave: "`", GreaterEqual: "\u2265", GreaterEqualLess: "\u22DB", GreaterFullEqual: "\u2267", GreaterGreater: "\u2AA2", GreaterLess: "\u2277", GreaterSlantEqual: "\u2A7E", GreaterTilde: "\u2273", Gscr: "\u{1D4A2}", gscr: "\u210A", gsim: "\u2273", gsime: "\u2A8E", gsiml: "\u2A90", gtcc: "\u2AA7", gtcir: "\u2A7A", gt: ">", GT: ">", Gt: "\u226B", gtdot: "\u22D7", gtlPar: "\u2995", gtquest: "\u2A7C", gtrapprox: "\u2A86", gtrarr: "\u2978", gtrdot: "\u22D7", gtreqless: "\u22DB", gtreqqless: "\u2A8C", gtrless: "\u2277", gtrsim: "\u2273", gvertneqq: "\u2269\uFE00", gvnE: "\u2269\uFE00", Hacek: "\u02C7", hairsp: "\u200A", half: "\xBD", hamilt: "\u210B", HARDcy: "\u042A", hardcy: "\u044A", harrcir: "\u2948", harr: "\u2194", hArr: "\u21D4", harrw: "\u21AD", Hat: "^", hbar: "\u210F", Hcirc: "\u0124", hcirc: "\u0125", hearts: "\u2665", heartsuit: "\u2665", hellip: "\u2026", hercon: "\u22B9", hfr: "\u{1D525}", Hfr: "\u210C", HilbertSpace: "\u210B", hksearow: "\u2925", hkswarow: "\u2926", hoarr: "\u21FF", homtht: "\u223B", hookleftarrow: "\u21A9", hookrightarrow: "\u21AA", hopf: "\u{1D559}", Hopf: "\u210D", horbar: "\u2015", HorizontalLine: "\u2500", hscr: "\u{1D4BD}", Hscr: "\u210B", hslash: "\u210F", Hstrok: "\u0126", hstrok: "\u0127", HumpDownHump: "\u224E", HumpEqual: "\u224F", hybull: "\u2043", hyphen: "\u2010", Iacute: "\xCD", iacute: "\xED", ic: "\u2063", Icirc: "\xCE", icirc: "\xEE", Icy: "\u0418", icy: "\u0438", Idot: "\u0130", IEcy: "\u0415", iecy: "\u0435", iexcl: "\xA1", iff: "\u21D4", ifr: "\u{1D526}", Ifr: "\u2111", Igrave: "\xCC", igrave: "\xEC", ii: "\u2148", iiiint: "\u2A0C", iiint: "\u222D", iinfin: "\u29DC", iiota: "\u2129", IJlig: "\u0132", ijlig: "\u0133", Imacr: "\u012A", imacr: "\u012B", image: "\u2111", ImaginaryI: "\u2148", imagline: "\u2110", imagpart: "\u2111", imath: "\u0131", Im: "\u2111", imof: "\u22B7", imped: "\u01B5", Implies: "\u21D2", incare: "\u2105", in: "\u2208", infin: "\u221E", infintie: "\u29DD", inodot: "\u0131", intcal: "\u22BA", int: "\u222B", Int: "\u222C", integers: "\u2124", Integral: "\u222B", intercal: "\u22BA", Intersection: "\u22C2", intlarhk: "\u2A17", intprod: "\u2A3C", InvisibleComma: "\u2063", InvisibleTimes: "\u2062", IOcy: "\u0401", iocy: "\u0451", Iogon: "\u012E", iogon: "\u012F", Iopf: "\u{1D540}", iopf: "\u{1D55A}", Iota: "\u0399", iota: "\u03B9", iprod: "\u2A3C", iquest: "\xBF", iscr: "\u{1D4BE}", Iscr: "\u2110", isin: "\u2208", isindot: "\u22F5", isinE: "\u22F9", isins: "\u22F4", isinsv: "\u22F3", isinv: "\u2208", it: "\u2062", Itilde: "\u0128", itilde: "\u0129", Iukcy: "\u0406", iukcy: "\u0456", Iuml: "\xCF", iuml: "\xEF", Jcirc: "\u0134", jcirc: "\u0135", Jcy: "\u0419", jcy: "\u0439", Jfr: "\u{1D50D}", jfr: "\u{1D527}", jmath: "\u0237", Jopf: "\u{1D541}", jopf: "\u{1D55B}", Jscr: "\u{1D4A5}", jscr: "\u{1D4BF}", Jsercy: "\u0408", jsercy: "\u0458", Jukcy: "\u0404", jukcy: "\u0454", Kappa: "\u039A", kappa: "\u03BA", kappav: "\u03F0", Kcedil: "\u0136", kcedil: "\u0137", Kcy: "\u041A", kcy: "\u043A", Kfr: "\u{1D50E}", kfr: "\u{1D528}", kgreen: "\u0138", KHcy: "\u0425", khcy: "\u0445", KJcy: "\u040C", kjcy: "\u045C", Kopf: "\u{1D542}", kopf: "\u{1D55C}", Kscr: "\u{1D4A6}", kscr: "\u{1D4C0}", lAarr: "\u21DA", Lacute: "\u0139", lacute: "\u013A", laemptyv: "\u29B4", lagran: "\u2112", Lambda: "\u039B", lambda: "\u03BB", lang: "\u27E8", Lang: "\u27EA", langd: "\u2991", langle: "\u27E8", lap: "\u2A85", Laplacetrf: "\u2112", laquo: "\xAB", larrb: "\u21E4", larrbfs: "\u291F", larr: "\u2190", Larr: "\u219E", lArr: "\u21D0", larrfs: "\u291D", larrhk: "\u21A9", larrlp: "\u21AB", larrpl: "\u2939", larrsim: "\u2973", larrtl: "\u21A2", latail: "\u2919", lAtail: "\u291B", lat: "\u2AAB", late: "\u2AAD", lates: "\u2AAD\uFE00", lbarr: "\u290C", lBarr: "\u290E", lbbrk: "\u2772", lbrace: "{", lbrack: "[", lbrke: "\u298B", lbrksld: "\u298F", lbrkslu: "\u298D", Lcaron: "\u013D", lcaron: "\u013E", Lcedil: "\u013B", lcedil: "\u013C", lceil: "\u2308", lcub: "{", Lcy: "\u041B", lcy: "\u043B", ldca: "\u2936", ldquo: "\u201C", ldquor: "\u201E", ldrdhar: "\u2967", ldrushar: "\u294B", ldsh: "\u21B2", le: "\u2264", lE: "\u2266", LeftAngleBracket: "\u27E8", LeftArrowBar: "\u21E4", leftarrow: "\u2190", LeftArrow: "\u2190", Leftarrow: "\u21D0", LeftArrowRightArrow: "\u21C6", leftarrowtail: "\u21A2", LeftCeiling: "\u2308", LeftDoubleBracket: "\u27E6", LeftDownTeeVector: "\u2961", LeftDownVectorBar: "\u2959", LeftDownVector: "\u21C3", LeftFloor: "\u230A", leftharpoondown: "\u21BD", leftharpoonup: "\u21BC", leftleftarrows: "\u21C7", leftrightarrow: "\u2194", LeftRightArrow: "\u2194", Leftrightarrow: "\u21D4", leftrightarrows: "\u21C6", leftrightharpoons: "\u21CB", leftrightsquigarrow: "\u21AD", LeftRightVector: "\u294E", LeftTeeArrow: "\u21A4", LeftTee: "\u22A3", LeftTeeVector: "\u295A", leftthreetimes: "\u22CB", LeftTriangleBar: "\u29CF", LeftTriangle: "\u22B2", LeftTriangleEqual: "\u22B4", LeftUpDownVector: "\u2951", LeftUpTeeVector: "\u2960", LeftUpVectorBar: "\u2958", LeftUpVector: "\u21BF", LeftVectorBar: "\u2952", LeftVector: "\u21BC", lEg: "\u2A8B", leg: "\u22DA", leq: "\u2264", leqq: "\u2266", leqslant: "\u2A7D", lescc: "\u2AA8", les: "\u2A7D", lesdot: "\u2A7F", lesdoto: "\u2A81", lesdotor: "\u2A83", lesg: "\u22DA\uFE00", lesges: "\u2A93", lessapprox: "\u2A85", lessdot: "\u22D6", lesseqgtr: "\u22DA", lesseqqgtr: "\u2A8B", LessEqualGreater: "\u22DA", LessFullEqual: "\u2266", LessGreater: "\u2276", lessgtr: "\u2276", LessLess: "\u2AA1", lesssim: "\u2272", LessSlantEqual: "\u2A7D", LessTilde: "\u2272", lfisht: "\u297C", lfloor: "\u230A", Lfr: "\u{1D50F}", lfr: "\u{1D529}", lg: "\u2276", lgE: "\u2A91", lHar: "\u2962", lhard: "\u21BD", lharu: "\u21BC", lharul: "\u296A", lhblk: "\u2584", LJcy: "\u0409", ljcy: "\u0459", llarr: "\u21C7", ll: "\u226A", Ll: "\u22D8", llcorner: "\u231E", Lleftarrow: "\u21DA", llhard: "\u296B", lltri: "\u25FA", Lmidot: "\u013F", lmidot: "\u0140", lmoustache: "\u23B0", lmoust: "\u23B0", lnap: "\u2A89", lnapprox: "\u2A89", lne: "\u2A87", lnE: "\u2268", lneq: "\u2A87", lneqq: "\u2268", lnsim: "\u22E6", loang: "\u27EC", loarr: "\u21FD", lobrk: "\u27E6", longleftarrow: "\u27F5", LongLeftArrow: "\u27F5", Longleftarrow: "\u27F8", longleftrightarrow: "\u27F7", LongLeftRightArrow: "\u27F7", Longleftrightarrow: "\u27FA", longmapsto: "\u27FC", longrightarrow: "\u27F6", LongRightArrow: "\u27F6", Longrightarrow: "\u27F9", looparrowleft: "\u21AB", looparrowright: "\u21AC", lopar: "\u2985", Lopf: "\u{1D543}", lopf: "\u{1D55D}", loplus: "\u2A2D", lotimes: "\u2A34", lowast: "\u2217", lowbar: "_", LowerLeftArrow: "\u2199", LowerRightArrow: "\u2198", loz: "\u25CA", lozenge: "\u25CA", lozf: "\u29EB", lpar: "(", lparlt: "\u2993", lrarr: "\u21C6", lrcorner: "\u231F", lrhar: "\u21CB", lrhard: "\u296D", lrm: "\u200E", lrtri: "\u22BF", lsaquo: "\u2039", lscr: "\u{1D4C1}", Lscr: "\u2112", lsh: "\u21B0", Lsh: "\u21B0", lsim: "\u2272", lsime: "\u2A8D", lsimg: "\u2A8F", lsqb: "[", lsquo: "\u2018", lsquor: "\u201A", Lstrok: "\u0141", lstrok: "\u0142", ltcc: "\u2AA6", ltcir: "\u2A79", lt: "<", LT: "<", Lt: "\u226A", ltdot: "\u22D6", lthree: "\u22CB", ltimes: "\u22C9", ltlarr: "\u2976", ltquest: "\u2A7B", ltri: "\u25C3", ltrie: "\u22B4", ltrif: "\u25C2", ltrPar: "\u2996", lurdshar: "\u294A", luruhar: "\u2966", lvertneqq: "\u2268\uFE00", lvnE: "\u2268\uFE00", macr: "\xAF", male: "\u2642", malt: "\u2720", maltese: "\u2720", Map: "\u2905", map: "\u21A6", mapsto: "\u21A6", mapstodown: "\u21A7", mapstoleft: "\u21A4", mapstoup: "\u21A5", marker: "\u25AE", mcomma: "\u2A29", Mcy: "\u041C", mcy: "\u043C", mdash: "\u2014", mDDot: "\u223A", measuredangle: "\u2221", MediumSpace: "\u205F", Mellintrf: "\u2133", Mfr: "\u{1D510}", mfr: "\u{1D52A}", mho: "\u2127", micro: "\xB5", midast: "*", midcir: "\u2AF0", mid: "\u2223", middot: "\xB7", minusb: "\u229F", minus: "\u2212", minusd: "\u2238", minusdu: "\u2A2A", MinusPlus: "\u2213", mlcp: "\u2ADB", mldr: "\u2026", mnplus: "\u2213", models: "\u22A7", Mopf: "\u{1D544}", mopf: "\u{1D55E}", mp: "\u2213", mscr: "\u{1D4C2}", Mscr: "\u2133", mstpos: "\u223E", Mu: "\u039C", mu: "\u03BC", multimap: "\u22B8", mumap: "\u22B8", nabla: "\u2207", Nacute: "\u0143", nacute: "\u0144", nang: "\u2220\u20D2", nap: "\u2249", napE: "\u2A70\u0338", napid: "\u224B\u0338", napos: "\u0149", napprox: "\u2249", natural: "\u266E", naturals: "\u2115", natur: "\u266E", nbsp: "\xA0", nbump: "\u224E\u0338", nbumpe: "\u224F\u0338", ncap: "\u2A43", Ncaron: "\u0147", ncaron: "\u0148", Ncedil: "\u0145", ncedil: "\u0146", ncong: "\u2247", ncongdot: "\u2A6D\u0338", ncup: "\u2A42", Ncy: "\u041D", ncy: "\u043D", ndash: "\u2013", nearhk: "\u2924", nearr: "\u2197", neArr: "\u21D7", nearrow: "\u2197", ne: "\u2260", nedot: "\u2250\u0338", NegativeMediumSpace: "\u200B", NegativeThickSpace: "\u200B", NegativeThinSpace: "\u200B", NegativeVeryThinSpace: "\u200B", nequiv: "\u2262", nesear: "\u2928", nesim: "\u2242\u0338", NestedGreaterGreater: "\u226B", NestedLessLess: "\u226A", NewLine: "\n", nexist: "\u2204", nexists: "\u2204", Nfr: "\u{1D511}", nfr: "\u{1D52B}", ngE: "\u2267\u0338", nge: "\u2271", ngeq: "\u2271", ngeqq: "\u2267\u0338", ngeqslant: "\u2A7E\u0338", nges: "\u2A7E\u0338", nGg: "\u22D9\u0338", ngsim: "\u2275", nGt: "\u226B\u20D2", ngt: "\u226F", ngtr: "\u226F", nGtv: "\u226B\u0338", nharr: "\u21AE", nhArr: "\u21CE", nhpar: "\u2AF2", ni: "\u220B", nis: "\u22FC", nisd: "\u22FA", niv: "\u220B", NJcy: "\u040A", njcy: "\u045A", nlarr: "\u219A", nlArr: "\u21CD", nldr: "\u2025", nlE: "\u2266\u0338", nle: "\u2270", nleftarrow: "\u219A", nLeftarrow: "\u21CD", nleftrightarrow: "\u21AE", nLeftrightarrow: "\u21CE", nleq: "\u2270", nleqq: "\u2266\u0338", nleqslant: "\u2A7D\u0338", nles: "\u2A7D\u0338", nless: "\u226E", nLl: "\u22D8\u0338", nlsim: "\u2274", nLt: "\u226A\u20D2", nlt: "\u226E", nltri: "\u22EA", nltrie: "\u22EC", nLtv: "\u226A\u0338", nmid: "\u2224", NoBreak: "\u2060", NonBreakingSpace: "\xA0", nopf: "\u{1D55F}", Nopf: "\u2115", Not: "\u2AEC", not: "\xAC", NotCongruent: "\u2262", NotCupCap: "\u226D", NotDoubleVerticalBar: "\u2226", NotElement: "\u2209", NotEqual: "\u2260", NotEqualTilde: "\u2242\u0338", NotExists: "\u2204", NotGreater: "\u226F", NotGreaterEqual: "\u2271", NotGreaterFullEqual: "\u2267\u0338", NotGreaterGreater: "\u226B\u0338", NotGreaterLess: "\u2279", NotGreaterSlantEqual: "\u2A7E\u0338", NotGreaterTilde: "\u2275", NotHumpDownHump: "\u224E\u0338", NotHumpEqual: "\u224F\u0338", notin: "\u2209", notindot: "\u22F5\u0338", notinE: "\u22F9\u0338", notinva: "\u2209", notinvb: "\u22F7", notinvc: "\u22F6", NotLeftTriangleBar: "\u29CF\u0338", NotLeftTriangle: "\u22EA", NotLeftTriangleEqual: "\u22EC", NotLess: "\u226E", NotLessEqual: "\u2270", NotLessGreater: "\u2278", NotLessLess: "\u226A\u0338", NotLessSlantEqual: "\u2A7D\u0338", NotLessTilde: "\u2274", NotNestedGreaterGreater: "\u2AA2\u0338", NotNestedLessLess: "\u2AA1\u0338", notni: "\u220C", notniva: "\u220C", notnivb: "\u22FE", notnivc: "\u22FD", NotPrecedes: "\u2280", NotPrecedesEqual: "\u2AAF\u0338", NotPrecedesSlantEqual: "\u22E0", NotReverseElement: "\u220C", NotRightTriangleBar: "\u29D0\u0338", NotRightTriangle: "\u22EB", NotRightTriangleEqual: "\u22ED", NotSquareSubset: "\u228F\u0338", NotSquareSubsetEqual: "\u22E2", NotSquareSuperset: "\u2290\u0338", NotSquareSupersetEqual: "\u22E3", NotSubset: "\u2282\u20D2", NotSubsetEqual: "\u2288", NotSucceeds: "\u2281", NotSucceedsEqual: "\u2AB0\u0338", NotSucceedsSlantEqual: "\u22E1", NotSucceedsTilde: "\u227F\u0338", NotSuperset: "\u2283\u20D2", NotSupersetEqual: "\u2289", NotTilde: "\u2241", NotTildeEqual: "\u2244", NotTildeFullEqual: "\u2247", NotTildeTilde: "\u2249", NotVerticalBar: "\u2224", nparallel: "\u2226", npar: "\u2226", nparsl: "\u2AFD\u20E5", npart: "\u2202\u0338", npolint: "\u2A14", npr: "\u2280", nprcue: "\u22E0", nprec: "\u2280", npreceq: "\u2AAF\u0338", npre: "\u2AAF\u0338", nrarrc: "\u2933\u0338", nrarr: "\u219B", nrArr: "\u21CF", nrarrw: "\u219D\u0338", nrightarrow: "\u219B", nRightarrow: "\u21CF", nrtri: "\u22EB", nrtrie: "\u22ED", nsc: "\u2281", nsccue: "\u22E1", nsce: "\u2AB0\u0338", Nscr: "\u{1D4A9}", nscr: "\u{1D4C3}", nshortmid: "\u2224", nshortparallel: "\u2226", nsim: "\u2241", nsime: "\u2244", nsimeq: "\u2244", nsmid: "\u2224", nspar: "\u2226", nsqsube: "\u22E2", nsqsupe: "\u22E3", nsub: "\u2284", nsubE: "\u2AC5\u0338", nsube: "\u2288", nsubset: "\u2282\u20D2", nsubseteq: "\u2288", nsubseteqq: "\u2AC5\u0338", nsucc: "\u2281", nsucceq: "\u2AB0\u0338", nsup: "\u2285", nsupE: "\u2AC6\u0338", nsupe: "\u2289", nsupset: "\u2283\u20D2", nsupseteq: "\u2289", nsupseteqq: "\u2AC6\u0338", ntgl: "\u2279", Ntilde: "\xD1", ntilde: "\xF1", ntlg: "\u2278", ntriangleleft: "\u22EA", ntrianglelefteq: "\u22EC", ntriangleright: "\u22EB", ntrianglerighteq: "\u22ED", Nu: "\u039D", nu: "\u03BD", num: "#", numero: "\u2116", numsp: "\u2007", nvap: "\u224D\u20D2", nvdash: "\u22AC", nvDash: "\u22AD", nVdash: "\u22AE", nVDash: "\u22AF", nvge: "\u2265\u20D2", nvgt: ">\u20D2", nvHarr: "\u2904", nvinfin: "\u29DE", nvlArr: "\u2902", nvle: "\u2264\u20D2", nvlt: "<\u20D2", nvltrie: "\u22B4\u20D2", nvrArr: "\u2903", nvrtrie: "\u22B5\u20D2", nvsim: "\u223C\u20D2", nwarhk: "\u2923", nwarr: "\u2196", nwArr: "\u21D6", nwarrow: "\u2196", nwnear: "\u2927", Oacute: "\xD3", oacute: "\xF3", oast: "\u229B", Ocirc: "\xD4", ocirc: "\xF4", ocir: "\u229A", Ocy: "\u041E", ocy: "\u043E", odash: "\u229D", Odblac: "\u0150", odblac: "\u0151", odiv: "\u2A38", odot: "\u2299", odsold: "\u29BC", OElig: "\u0152", oelig: "\u0153", ofcir: "\u29BF", Ofr: "\u{1D512}", ofr: "\u{1D52C}", ogon: "\u02DB", Ograve: "\xD2", ograve: "\xF2", ogt: "\u29C1", ohbar: "\u29B5", ohm: "\u03A9", oint: "\u222E", olarr: "\u21BA", olcir: "\u29BE", olcross: "\u29BB", oline: "\u203E", olt: "\u29C0", Omacr: "\u014C", omacr: "\u014D", Omega: "\u03A9", omega: "\u03C9", Omicron: "\u039F", omicron: "\u03BF", omid: "\u29B6", ominus: "\u2296", Oopf: "\u{1D546}", oopf: "\u{1D560}", opar: "\u29B7", OpenCurlyDoubleQuote: "\u201C", OpenCurlyQuote: "\u2018", operp: "\u29B9", oplus: "\u2295", orarr: "\u21BB", Or: "\u2A54", or: "\u2228", ord: "\u2A5D", order: "\u2134", orderof: "\u2134", ordf: "\xAA", ordm: "\xBA", origof: "\u22B6", oror: "\u2A56", orslope: "\u2A57", orv: "\u2A5B", oS: "\u24C8", Oscr: "\u{1D4AA}", oscr: "\u2134", Oslash: "\xD8", oslash: "\xF8", osol: "\u2298", Otilde: "\xD5", otilde: "\xF5", otimesas: "\u2A36", Otimes: "\u2A37", otimes: "\u2297", Ouml: "\xD6", ouml: "\xF6", ovbar: "\u233D", OverBar: "\u203E", OverBrace: "\u23DE", OverBracket: "\u23B4", OverParenthesis: "\u23DC", para: "\xB6", parallel: "\u2225", par: "\u2225", parsim: "\u2AF3", parsl: "\u2AFD", part: "\u2202", PartialD: "\u2202", Pcy: "\u041F", pcy: "\u043F", percnt: "%", period: ".", permil: "\u2030", perp: "\u22A5", pertenk: "\u2031", Pfr: "\u{1D513}", pfr: "\u{1D52D}", Phi: "\u03A6", phi: "\u03C6", phiv: "\u03D5", phmmat: "\u2133", phone: "\u260E", Pi: "\u03A0", pi: "\u03C0", pitchfork: "\u22D4", piv: "\u03D6", planck: "\u210F", planckh: "\u210E", plankv: "\u210F", plusacir: "\u2A23", plusb: "\u229E", pluscir: "\u2A22", plus: "+", plusdo: "\u2214", plusdu: "\u2A25", pluse: "\u2A72", PlusMinus: "\xB1", plusmn: "\xB1", plussim: "\u2A26", plustwo: "\u2A27", pm: "\xB1", Poincareplane: "\u210C", pointint: "\u2A15", popf: "\u{1D561}", Popf: "\u2119", pound: "\xA3", prap: "\u2AB7", Pr: "\u2ABB", pr: "\u227A", prcue: "\u227C", precapprox: "\u2AB7", prec: "\u227A", preccurlyeq: "\u227C", Precedes: "\u227A", PrecedesEqual: "\u2AAF", PrecedesSlantEqual: "\u227C", PrecedesTilde: "\u227E", preceq: "\u2AAF", precnapprox: "\u2AB9", precneqq: "\u2AB5", precnsim: "\u22E8", pre: "\u2AAF", prE: "\u2AB3", precsim: "\u227E", prime: "\u2032", Prime: "\u2033", primes: "\u2119", prnap: "\u2AB9", prnE: "\u2AB5", prnsim: "\u22E8", prod: "\u220F", Product: "\u220F", profalar: "\u232E", profline: "\u2312", profsurf: "\u2313", prop: "\u221D", Proportional: "\u221D", Proportion: "\u2237", propto: "\u221D", prsim: "\u227E", prurel: "\u22B0", Pscr: "\u{1D4AB}", pscr: "\u{1D4C5}", Psi: "\u03A8", psi: "\u03C8", puncsp: "\u2008", Qfr: "\u{1D514}", qfr: "\u{1D52E}", qint: "\u2A0C", qopf: "\u{1D562}", Qopf: "\u211A", qprime: "\u2057", Qscr: "\u{1D4AC}", qscr: "\u{1D4C6}", quaternions: "\u210D", quatint: "\u2A16", quest: "?", questeq: "\u225F", quot: '"', QUOT: '"', rAarr: "\u21DB", race: "\u223D\u0331", Racute: "\u0154", racute: "\u0155", radic: "\u221A", raemptyv: "\u29B3", rang: "\u27E9", Rang: "\u27EB", rangd: "\u2992", range: "\u29A5", rangle: "\u27E9", raquo: "\xBB", rarrap: "\u2975", rarrb: "\u21E5", rarrbfs: "\u2920", rarrc: "\u2933", rarr: "\u2192", Rarr: "\u21A0", rArr: "\u21D2", rarrfs: "\u291E", rarrhk: "\u21AA", rarrlp: "\u21AC", rarrpl: "\u2945", rarrsim: "\u2974", Rarrtl: "\u2916", rarrtl: "\u21A3", rarrw: "\u219D", ratail: "\u291A", rAtail: "\u291C", ratio: "\u2236", rationals: "\u211A", rbarr: "\u290D", rBarr: "\u290F", RBarr: "\u2910", rbbrk: "\u2773", rbrace: "}", rbrack: "]", rbrke: "\u298C", rbrksld: "\u298E", rbrkslu: "\u2990", Rcaron: "\u0158", rcaron: "\u0159", Rcedil: "\u0156", rcedil: "\u0157", rceil: "\u2309", rcub: "}", Rcy: "\u0420", rcy: "\u0440", rdca: "\u2937", rdldhar: "\u2969", rdquo: "\u201D", rdquor: "\u201D", rdsh: "\u21B3", real: "\u211C", realine: "\u211B", realpart: "\u211C", reals: "\u211D", Re: "\u211C", rect: "\u25AD", reg: "\xAE", REG: "\xAE", ReverseElement: "\u220B", ReverseEquilibrium: "\u21CB", ReverseUpEquilibrium: "\u296F", rfisht: "\u297D", rfloor: "\u230B", rfr: "\u{1D52F}", Rfr: "\u211C", rHar: "\u2964", rhard: "\u21C1", rharu: "\u21C0", rharul: "\u296C", Rho: "\u03A1", rho: "\u03C1", rhov: "\u03F1", RightAngleBracket: "\u27E9", RightArrowBar: "\u21E5", rightarrow: "\u2192", RightArrow: "\u2192", Rightarrow: "\u21D2", RightArrowLeftArrow: "\u21C4", rightarrowtail: "\u21A3", RightCeiling: "\u2309", RightDoubleBracket: "\u27E7", RightDownTeeVector: "\u295D", RightDownVectorBar: "\u2955", RightDownVector: "\u21C2", RightFloor: "\u230B", rightharpoondown: "\u21C1", rightharpoonup: "\u21C0", rightleftarrows: "\u21C4", rightleftharpoons: "\u21CC", rightrightarrows: "\u21C9", rightsquigarrow: "\u219D", RightTeeArrow: "\u21A6", RightTee: "\u22A2", RightTeeVector: "\u295B", rightthreetimes: "\u22CC", RightTriangleBar: "\u29D0", RightTriangle: "\u22B3", RightTriangleEqual: "\u22B5", RightUpDownVector: "\u294F", RightUpTeeVector: "\u295C", RightUpVectorBar: "\u2954", RightUpVector: "\u21BE", RightVectorBar: "\u2953", RightVector: "\u21C0", ring: "\u02DA", risingdotseq: "\u2253", rlarr: "\u21C4", rlhar: "\u21CC", rlm: "\u200F", rmoustache: "\u23B1", rmoust: "\u23B1", rnmid: "\u2AEE", roang: "\u27ED", roarr: "\u21FE", robrk: "\u27E7", ropar: "\u2986", ropf: "\u{1D563}", Ropf: "\u211D", roplus: "\u2A2E", rotimes: "\u2A35", RoundImplies: "\u2970", rpar: ")", rpargt: "\u2994", rppolint: "\u2A12", rrarr: "\u21C9", Rrightarrow: "\u21DB", rsaquo: "\u203A", rscr: "\u{1D4C7}", Rscr: "\u211B", rsh: "\u21B1", Rsh: "\u21B1", rsqb: "]", rsquo: "\u2019", rsquor: "\u2019", rthree: "\u22CC", rtimes: "\u22CA", rtri: "\u25B9", rtrie: "\u22B5", rtrif: "\u25B8", rtriltri: "\u29CE", RuleDelayed: "\u29F4", ruluhar: "\u2968", rx: "\u211E", Sacute: "\u015A", sacute: "\u015B", sbquo: "\u201A", scap: "\u2AB8", Scaron: "\u0160", scaron: "\u0161", Sc: "\u2ABC", sc: "\u227B", sccue: "\u227D", sce: "\u2AB0", scE: "\u2AB4", Scedil: "\u015E", scedil: "\u015F", Scirc: "\u015C", scirc: "\u015D", scnap: "\u2ABA", scnE: "\u2AB6", scnsim: "\u22E9", scpolint: "\u2A13", scsim: "\u227F", Scy: "\u0421", scy: "\u0441", sdotb: "\u22A1", sdot: "\u22C5", sdote: "\u2A66", searhk: "\u2925", searr: "\u2198", seArr: "\u21D8", searrow: "\u2198", sect: "\xA7", semi: ";", seswar: "\u2929", setminus: "\u2216", setmn: "\u2216", sext: "\u2736", Sfr: "\u{1D516}", sfr: "\u{1D530}", sfrown: "\u2322", sharp: "\u266F", SHCHcy: "\u0429", shchcy: "\u0449", SHcy: "\u0428", shcy: "\u0448", ShortDownArrow: "\u2193", ShortLeftArrow: "\u2190", shortmid: "\u2223", shortparallel: "\u2225", ShortRightArrow: "\u2192", ShortUpArrow: "\u2191", shy: "\xAD", Sigma: "\u03A3", sigma: "\u03C3", sigmaf: "\u03C2", sigmav: "\u03C2", sim: "\u223C", simdot: "\u2A6A", sime: "\u2243", simeq: "\u2243", simg: "\u2A9E", simgE: "\u2AA0", siml: "\u2A9D", simlE: "\u2A9F", simne: "\u2246", simplus: "\u2A24", simrarr: "\u2972", slarr: "\u2190", SmallCircle: "\u2218", smallsetminus: "\u2216", smashp: "\u2A33", smeparsl: "\u29E4", smid: "\u2223", smile: "\u2323", smt: "\u2AAA", smte: "\u2AAC", smtes: "\u2AAC\uFE00", SOFTcy: "\u042C", softcy: "\u044C", solbar: "\u233F", solb: "\u29C4", sol: "/", Sopf: "\u{1D54A}", sopf: "\u{1D564}", spades: "\u2660", spadesuit: "\u2660", spar: "\u2225", sqcap: "\u2293", sqcaps: "\u2293\uFE00", sqcup: "\u2294", sqcups: "\u2294\uFE00", Sqrt: "\u221A", sqsub: "\u228F", sqsube: "\u2291", sqsubset: "\u228F", sqsubseteq: "\u2291", sqsup: "\u2290", sqsupe: "\u2292", sqsupset: "\u2290", sqsupseteq: "\u2292", square: "\u25A1", Square: "\u25A1", SquareIntersection: "\u2293", SquareSubset: "\u228F", SquareSubsetEqual: "\u2291", SquareSuperset: "\u2290", SquareSupersetEqual: "\u2292", SquareUnion: "\u2294", squarf: "\u25AA", squ: "\u25A1", squf: "\u25AA", srarr: "\u2192", Sscr: "\u{1D4AE}", sscr: "\u{1D4C8}", ssetmn: "\u2216", ssmile: "\u2323", sstarf: "\u22C6", Star: "\u22C6", star: "\u2606", starf: "\u2605", straightepsilon: "\u03F5", straightphi: "\u03D5", strns: "\xAF", sub: "\u2282", Sub: "\u22D0", subdot: "\u2ABD", subE: "\u2AC5", sube: "\u2286", subedot: "\u2AC3", submult: "\u2AC1", subnE: "\u2ACB", subne: "\u228A", subplus: "\u2ABF", subrarr: "\u2979", subset: "\u2282", Subset: "\u22D0", subseteq: "\u2286", subseteqq: "\u2AC5", SubsetEqual: "\u2286", subsetneq: "\u228A", subsetneqq: "\u2ACB", subsim: "\u2AC7", subsub: "\u2AD5", subsup: "\u2AD3", succapprox: "\u2AB8", succ: "\u227B", succcurlyeq: "\u227D", Succeeds: "\u227B", SucceedsEqual: "\u2AB0", SucceedsSlantEqual: "\u227D", SucceedsTilde: "\u227F", succeq: "\u2AB0", succnapprox: "\u2ABA", succneqq: "\u2AB6", succnsim: "\u22E9", succsim: "\u227F", SuchThat: "\u220B", sum: "\u2211", Sum: "\u2211", sung: "\u266A", sup1: "\xB9", sup2: "\xB2", sup3: "\xB3", sup: "\u2283", Sup: "\u22D1", supdot: "\u2ABE", supdsub: "\u2AD8", supE: "\u2AC6", supe: "\u2287", supedot: "\u2AC4", Superset: "\u2283", SupersetEqual: "\u2287", suphsol: "\u27C9", suphsub: "\u2AD7", suplarr: "\u297B", supmult: "\u2AC2", supnE: "\u2ACC", supne: "\u228B", supplus: "\u2AC0", supset: "\u2283", Supset: "\u22D1", supseteq: "\u2287", supseteqq: "\u2AC6", supsetneq: "\u228B", supsetneqq: "\u2ACC", supsim: "\u2AC8", supsub: "\u2AD4", supsup: "\u2AD6", swarhk: "\u2926", swarr: "\u2199", swArr: "\u21D9", swarrow: "\u2199", swnwar: "\u292A", szlig: "\xDF", Tab: "	", target: "\u2316", Tau: "\u03A4", tau: "\u03C4", tbrk: "\u23B4", Tcaron: "\u0164", tcaron: "\u0165", Tcedil: "\u0162", tcedil: "\u0163", Tcy: "\u0422", tcy: "\u0442", tdot: "\u20DB", telrec: "\u2315", Tfr: "\u{1D517}", tfr: "\u{1D531}", there4: "\u2234", therefore: "\u2234", Therefore: "\u2234", Theta: "\u0398", theta: "\u03B8", thetasym: "\u03D1", thetav: "\u03D1", thickapprox: "\u2248", thicksim: "\u223C", ThickSpace: "\u205F\u200A", ThinSpace: "\u2009", thinsp: "\u2009", thkap: "\u2248", thksim: "\u223C", THORN: "\xDE", thorn: "\xFE", tilde: "\u02DC", Tilde: "\u223C", TildeEqual: "\u2243", TildeFullEqual: "\u2245", TildeTilde: "\u2248", timesbar: "\u2A31", timesb: "\u22A0", times: "\xD7", timesd: "\u2A30", tint: "\u222D", toea: "\u2928", topbot: "\u2336", topcir: "\u2AF1", top: "\u22A4", Topf: "\u{1D54B}", topf: "\u{1D565}", topfork: "\u2ADA", tosa: "\u2929", tprime: "\u2034", trade: "\u2122", TRADE: "\u2122", triangle: "\u25B5", triangledown: "\u25BF", triangleleft: "\u25C3", trianglelefteq: "\u22B4", triangleq: "\u225C", triangleright: "\u25B9", trianglerighteq: "\u22B5", tridot: "\u25EC", trie: "\u225C", triminus: "\u2A3A", TripleDot: "\u20DB", triplus: "\u2A39", trisb: "\u29CD", tritime: "\u2A3B", trpezium: "\u23E2", Tscr: "\u{1D4AF}", tscr: "\u{1D4C9}", TScy: "\u0426", tscy: "\u0446", TSHcy: "\u040B", tshcy: "\u045B", Tstrok: "\u0166", tstrok: "\u0167", twixt: "\u226C", twoheadleftarrow: "\u219E", twoheadrightarrow: "\u21A0", Uacute: "\xDA", uacute: "\xFA", uarr: "\u2191", Uarr: "\u219F", uArr: "\u21D1", Uarrocir: "\u2949", Ubrcy: "\u040E", ubrcy: "\u045E", Ubreve: "\u016C", ubreve: "\u016D", Ucirc: "\xDB", ucirc: "\xFB", Ucy: "\u0423", ucy: "\u0443", udarr: "\u21C5", Udblac: "\u0170", udblac: "\u0171", udhar: "\u296E", ufisht: "\u297E", Ufr: "\u{1D518}", ufr: "\u{1D532}", Ugrave: "\xD9", ugrave: "\xF9", uHar: "\u2963", uharl: "\u21BF", uharr: "\u21BE", uhblk: "\u2580", ulcorn: "\u231C", ulcorner: "\u231C", ulcrop: "\u230F", ultri: "\u25F8", Umacr: "\u016A", umacr: "\u016B", uml: "\xA8", UnderBar: "_", UnderBrace: "\u23DF", UnderBracket: "\u23B5", UnderParenthesis: "\u23DD", Union: "\u22C3", UnionPlus: "\u228E", Uogon: "\u0172", uogon: "\u0173", Uopf: "\u{1D54C}", uopf: "\u{1D566}", UpArrowBar: "\u2912", uparrow: "\u2191", UpArrow: "\u2191", Uparrow: "\u21D1", UpArrowDownArrow: "\u21C5", updownarrow: "\u2195", UpDownArrow: "\u2195", Updownarrow: "\u21D5", UpEquilibrium: "\u296E", upharpoonleft: "\u21BF", upharpoonright: "\u21BE", uplus: "\u228E", UpperLeftArrow: "\u2196", UpperRightArrow: "\u2197", upsi: "\u03C5", Upsi: "\u03D2", upsih: "\u03D2", Upsilon: "\u03A5", upsilon: "\u03C5", UpTeeArrow: "\u21A5", UpTee: "\u22A5", upuparrows: "\u21C8", urcorn: "\u231D", urcorner: "\u231D", urcrop: "\u230E", Uring: "\u016E", uring: "\u016F", urtri: "\u25F9", Uscr: "\u{1D4B0}", uscr: "\u{1D4CA}", utdot: "\u22F0", Utilde: "\u0168", utilde: "\u0169", utri: "\u25B5", utrif: "\u25B4", uuarr: "\u21C8", Uuml: "\xDC", uuml: "\xFC", uwangle: "\u29A7", vangrt: "\u299C", varepsilon: "\u03F5", varkappa: "\u03F0", varnothing: "\u2205", varphi: "\u03D5", varpi: "\u03D6", varpropto: "\u221D", varr: "\u2195", vArr: "\u21D5", varrho: "\u03F1", varsigma: "\u03C2", varsubsetneq: "\u228A\uFE00", varsubsetneqq: "\u2ACB\uFE00", varsupsetneq: "\u228B\uFE00", varsupsetneqq: "\u2ACC\uFE00", vartheta: "\u03D1", vartriangleleft: "\u22B2", vartriangleright: "\u22B3", vBar: "\u2AE8", Vbar: "\u2AEB", vBarv: "\u2AE9", Vcy: "\u0412", vcy: "\u0432", vdash: "\u22A2", vDash: "\u22A8", Vdash: "\u22A9", VDash: "\u22AB", Vdashl: "\u2AE6", veebar: "\u22BB", vee: "\u2228", Vee: "\u22C1", veeeq: "\u225A", vellip: "\u22EE", verbar: "|", Verbar: "\u2016", vert: "|", Vert: "\u2016", VerticalBar: "\u2223", VerticalLine: "|", VerticalSeparator: "\u2758", VerticalTilde: "\u2240", VeryThinSpace: "\u200A", Vfr: "\u{1D519}", vfr: "\u{1D533}", vltri: "\u22B2", vnsub: "\u2282\u20D2", vnsup: "\u2283\u20D2", Vopf: "\u{1D54D}", vopf: "\u{1D567}", vprop: "\u221D", vrtri: "\u22B3", Vscr: "\u{1D4B1}", vscr: "\u{1D4CB}", vsubnE: "\u2ACB\uFE00", vsubne: "\u228A\uFE00", vsupnE: "\u2ACC\uFE00", vsupne: "\u228B\uFE00", Vvdash: "\u22AA", vzigzag: "\u299A", Wcirc: "\u0174", wcirc: "\u0175", wedbar: "\u2A5F", wedge: "\u2227", Wedge: "\u22C0", wedgeq: "\u2259", weierp: "\u2118", Wfr: "\u{1D51A}", wfr: "\u{1D534}", Wopf: "\u{1D54E}", wopf: "\u{1D568}", wp: "\u2118", wr: "\u2240", wreath: "\u2240", Wscr: "\u{1D4B2}", wscr: "\u{1D4CC}", xcap: "\u22C2", xcirc: "\u25EF", xcup: "\u22C3", xdtri: "\u25BD", Xfr: "\u{1D51B}", xfr: "\u{1D535}", xharr: "\u27F7", xhArr: "\u27FA", Xi: "\u039E", xi: "\u03BE", xlarr: "\u27F5", xlArr: "\u27F8", xmap: "\u27FC", xnis: "\u22FB", xodot: "\u2A00", Xopf: "\u{1D54F}", xopf: "\u{1D569}", xoplus: "\u2A01", xotime: "\u2A02", xrarr: "\u27F6", xrArr: "\u27F9", Xscr: "\u{1D4B3}", xscr: "\u{1D4CD}", xsqcup: "\u2A06", xuplus: "\u2A04", xutri: "\u25B3", xvee: "\u22C1", xwedge: "\u22C0", Yacute: "\xDD", yacute: "\xFD", YAcy: "\u042F", yacy: "\u044F", Ycirc: "\u0176", ycirc: "\u0177", Ycy: "\u042B", ycy: "\u044B", yen: "\xA5", Yfr: "\u{1D51C}", yfr: "\u{1D536}", YIcy: "\u0407", yicy: "\u0457", Yopf: "\u{1D550}", yopf: "\u{1D56A}", Yscr: "\u{1D4B4}", yscr: "\u{1D4CE}", YUcy: "\u042E", yucy: "\u044E", yuml: "\xFF", Yuml: "\u0178", Zacute: "\u0179", zacute: "\u017A", Zcaron: "\u017D", zcaron: "\u017E", Zcy: "\u0417", zcy: "\u0437", Zdot: "\u017B", zdot: "\u017C", zeetrf: "\u2128", ZeroWidthSpace: "\u200B", Zeta: "\u0396", zeta: "\u03B6", zfr: "\u{1D537}", Zfr: "\u2128", ZHcy: "\u0416", zhcy: "\u0436", zigrarr: "\u21DD", zopf: "\u{1D56B}", Zopf: "\u2124", Zscr: "\u{1D4B5}", zscr: "\u{1D4CF}", zwj: "\u200D", zwnj: "\u200C" };
    }
  });

  // node_modules/entities/maps/legacy.json
  var require_legacy = __commonJS({
    "node_modules/entities/maps/legacy.json"(exports, module) {
      module.exports = { Aacute: "\xC1", aacute: "\xE1", Acirc: "\xC2", acirc: "\xE2", acute: "\xB4", AElig: "\xC6", aelig: "\xE6", Agrave: "\xC0", agrave: "\xE0", amp: "&", AMP: "&", Aring: "\xC5", aring: "\xE5", Atilde: "\xC3", atilde: "\xE3", Auml: "\xC4", auml: "\xE4", brvbar: "\xA6", Ccedil: "\xC7", ccedil: "\xE7", cedil: "\xB8", cent: "\xA2", copy: "\xA9", COPY: "\xA9", curren: "\xA4", deg: "\xB0", divide: "\xF7", Eacute: "\xC9", eacute: "\xE9", Ecirc: "\xCA", ecirc: "\xEA", Egrave: "\xC8", egrave: "\xE8", ETH: "\xD0", eth: "\xF0", Euml: "\xCB", euml: "\xEB", frac12: "\xBD", frac14: "\xBC", frac34: "\xBE", gt: ">", GT: ">", Iacute: "\xCD", iacute: "\xED", Icirc: "\xCE", icirc: "\xEE", iexcl: "\xA1", Igrave: "\xCC", igrave: "\xEC", iquest: "\xBF", Iuml: "\xCF", iuml: "\xEF", laquo: "\xAB", lt: "<", LT: "<", macr: "\xAF", micro: "\xB5", middot: "\xB7", nbsp: "\xA0", not: "\xAC", Ntilde: "\xD1", ntilde: "\xF1", Oacute: "\xD3", oacute: "\xF3", Ocirc: "\xD4", ocirc: "\xF4", Ograve: "\xD2", ograve: "\xF2", ordf: "\xAA", ordm: "\xBA", Oslash: "\xD8", oslash: "\xF8", Otilde: "\xD5", otilde: "\xF5", Ouml: "\xD6", ouml: "\xF6", para: "\xB6", plusmn: "\xB1", pound: "\xA3", quot: '"', QUOT: '"', raquo: "\xBB", reg: "\xAE", REG: "\xAE", sect: "\xA7", shy: "\xAD", sup1: "\xB9", sup2: "\xB2", sup3: "\xB3", szlig: "\xDF", THORN: "\xDE", thorn: "\xFE", times: "\xD7", Uacute: "\xDA", uacute: "\xFA", Ucirc: "\xDB", ucirc: "\xFB", Ugrave: "\xD9", ugrave: "\xF9", uml: "\xA8", Uuml: "\xDC", uuml: "\xFC", Yacute: "\xDD", yacute: "\xFD", yen: "\xA5", yuml: "\xFF" };
    }
  });

  // node_modules/entities/maps/xml.json
  var require_xml = __commonJS({
    "node_modules/entities/maps/xml.json"(exports, module) {
      module.exports = { amp: "&", apos: "'", gt: ">", lt: "<", quot: '"' };
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/Tokenizer.js
  var require_Tokenizer = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/Tokenizer.js"(exports, module) {
      module.exports = Tokenizer;
      var decodeCodePoint = require_decode_codepoint();
      var entityMap = require_entities();
      var legacyMap = require_legacy();
      var xmlMap = require_xml();
      var i = 0;
      var TEXT = i++;
      var BEFORE_TAG_NAME = i++;
      var IN_TAG_NAME = i++;
      var IN_SELF_CLOSING_TAG = i++;
      var BEFORE_CLOSING_TAG_NAME = i++;
      var IN_CLOSING_TAG_NAME = i++;
      var AFTER_CLOSING_TAG_NAME = i++;
      var BEFORE_ATTRIBUTE_NAME = i++;
      var IN_ATTRIBUTE_NAME = i++;
      var AFTER_ATTRIBUTE_NAME = i++;
      var BEFORE_ATTRIBUTE_VALUE = i++;
      var IN_ATTRIBUTE_VALUE_DQ = i++;
      var IN_ATTRIBUTE_VALUE_SQ = i++;
      var IN_ATTRIBUTE_VALUE_NQ = i++;
      var BEFORE_DECLARATION = i++;
      var IN_DECLARATION = i++;
      var IN_PROCESSING_INSTRUCTION = i++;
      var BEFORE_COMMENT = i++;
      var IN_COMMENT = i++;
      var AFTER_COMMENT_1 = i++;
      var AFTER_COMMENT_2 = i++;
      var BEFORE_CDATA_1 = i++;
      var BEFORE_CDATA_2 = i++;
      var BEFORE_CDATA_3 = i++;
      var BEFORE_CDATA_4 = i++;
      var BEFORE_CDATA_5 = i++;
      var BEFORE_CDATA_6 = i++;
      var IN_CDATA = i++;
      var AFTER_CDATA_1 = i++;
      var AFTER_CDATA_2 = i++;
      var BEFORE_SPECIAL = i++;
      var BEFORE_SPECIAL_END = i++;
      var BEFORE_SCRIPT_1 = i++;
      var BEFORE_SCRIPT_2 = i++;
      var BEFORE_SCRIPT_3 = i++;
      var BEFORE_SCRIPT_4 = i++;
      var BEFORE_SCRIPT_5 = i++;
      var AFTER_SCRIPT_1 = i++;
      var AFTER_SCRIPT_2 = i++;
      var AFTER_SCRIPT_3 = i++;
      var AFTER_SCRIPT_4 = i++;
      var AFTER_SCRIPT_5 = i++;
      var BEFORE_STYLE_1 = i++;
      var BEFORE_STYLE_2 = i++;
      var BEFORE_STYLE_3 = i++;
      var BEFORE_STYLE_4 = i++;
      var AFTER_STYLE_1 = i++;
      var AFTER_STYLE_2 = i++;
      var AFTER_STYLE_3 = i++;
      var AFTER_STYLE_4 = i++;
      var BEFORE_ENTITY = i++;
      var BEFORE_NUMERIC_ENTITY = i++;
      var IN_NAMED_ENTITY = i++;
      var IN_NUMERIC_ENTITY = i++;
      var IN_HEX_ENTITY = i++;
      var j = 0;
      var SPECIAL_NONE = j++;
      var SPECIAL_SCRIPT = j++;
      var SPECIAL_STYLE = j++;
      function whitespace(c) {
        return c === " " || c === "\n" || c === "	" || c === "\f" || c === "\r";
      }
      function characterState(char, SUCCESS) {
        return function(c) {
          if (c === char) this._state = SUCCESS;
        };
      }
      function ifElseState(upper, SUCCESS, FAILURE) {
        var lower = upper.toLowerCase();
        if (upper === lower) {
          return function(c) {
            if (c === lower) {
              this._state = SUCCESS;
            } else {
              this._state = FAILURE;
              this._index--;
            }
          };
        } else {
          return function(c) {
            if (c === lower || c === upper) {
              this._state = SUCCESS;
            } else {
              this._state = FAILURE;
              this._index--;
            }
          };
        }
      }
      function consumeSpecialNameChar(upper, NEXT_STATE) {
        var lower = upper.toLowerCase();
        return function(c) {
          if (c === lower || c === upper) {
            this._state = NEXT_STATE;
          } else {
            this._state = IN_TAG_NAME;
            this._index--;
          }
        };
      }
      function Tokenizer(options, cbs) {
        this._state = TEXT;
        this._buffer = "";
        this._sectionStart = 0;
        this._index = 0;
        this._bufferOffset = 0;
        this._baseState = TEXT;
        this._special = SPECIAL_NONE;
        this._cbs = cbs;
        this._running = true;
        this._ended = false;
        this._xmlMode = !!(options && options.xmlMode);
        this._decodeEntities = !!(options && options.decodeEntities);
      }
      Tokenizer.prototype._stateText = function(c) {
        if (c === "<") {
          if (this._index > this._sectionStart) {
            this._cbs.ontext(this._getSection());
          }
          this._state = BEFORE_TAG_NAME;
          this._sectionStart = this._index;
        } else if (this._decodeEntities && this._special === SPECIAL_NONE && c === "&") {
          if (this._index > this._sectionStart) {
            this._cbs.ontext(this._getSection());
          }
          this._baseState = TEXT;
          this._state = BEFORE_ENTITY;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateBeforeTagName = function(c) {
        if (c === "/") {
          this._state = BEFORE_CLOSING_TAG_NAME;
        } else if (c === "<") {
          this._cbs.ontext(this._getSection());
          this._sectionStart = this._index;
        } else if (c === ">" || this._special !== SPECIAL_NONE || whitespace(c)) {
          this._state = TEXT;
        } else if (c === "!") {
          this._state = BEFORE_DECLARATION;
          this._sectionStart = this._index + 1;
        } else if (c === "?") {
          this._state = IN_PROCESSING_INSTRUCTION;
          this._sectionStart = this._index + 1;
        } else {
          this._state = !this._xmlMode && (c === "s" || c === "S") ? BEFORE_SPECIAL : IN_TAG_NAME;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateInTagName = function(c) {
        if (c === "/" || c === ">" || whitespace(c)) {
          this._emitToken("onopentagname");
          this._state = BEFORE_ATTRIBUTE_NAME;
          this._index--;
        }
      };
      Tokenizer.prototype._stateBeforeCloseingTagName = function(c) {
        if (whitespace(c)) ;
        else if (c === ">") {
          this._state = TEXT;
        } else if (this._special !== SPECIAL_NONE) {
          if (c === "s" || c === "S") {
            this._state = BEFORE_SPECIAL_END;
          } else {
            this._state = TEXT;
            this._index--;
          }
        } else {
          this._state = IN_CLOSING_TAG_NAME;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateInCloseingTagName = function(c) {
        if (c === ">" || whitespace(c)) {
          this._emitToken("onclosetag");
          this._state = AFTER_CLOSING_TAG_NAME;
          this._index--;
        }
      };
      Tokenizer.prototype._stateAfterCloseingTagName = function(c) {
        if (c === ">") {
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        }
      };
      Tokenizer.prototype._stateBeforeAttributeName = function(c) {
        if (c === ">") {
          this._cbs.onopentagend();
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        } else if (c === "/") {
          this._state = IN_SELF_CLOSING_TAG;
        } else if (!whitespace(c)) {
          this._state = IN_ATTRIBUTE_NAME;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateInSelfClosingTag = function(c) {
        if (c === ">") {
          this._cbs.onselfclosingtag();
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        } else if (!whitespace(c)) {
          this._state = BEFORE_ATTRIBUTE_NAME;
          this._index--;
        }
      };
      Tokenizer.prototype._stateInAttributeName = function(c) {
        if (c === "=" || c === "/" || c === ">" || whitespace(c)) {
          this._cbs.onattribname(this._getSection());
          this._sectionStart = -1;
          this._state = AFTER_ATTRIBUTE_NAME;
          this._index--;
        }
      };
      Tokenizer.prototype._stateAfterAttributeName = function(c) {
        if (c === "=") {
          this._state = BEFORE_ATTRIBUTE_VALUE;
        } else if (c === "/" || c === ">") {
          this._cbs.onattribend();
          this._state = BEFORE_ATTRIBUTE_NAME;
          this._index--;
        } else if (!whitespace(c)) {
          this._cbs.onattribend();
          this._state = IN_ATTRIBUTE_NAME;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateBeforeAttributeValue = function(c) {
        if (c === '"') {
          this._state = IN_ATTRIBUTE_VALUE_DQ;
          this._sectionStart = this._index + 1;
        } else if (c === "'") {
          this._state = IN_ATTRIBUTE_VALUE_SQ;
          this._sectionStart = this._index + 1;
        } else if (!whitespace(c)) {
          this._state = IN_ATTRIBUTE_VALUE_NQ;
          this._sectionStart = this._index;
          this._index--;
        }
      };
      Tokenizer.prototype._stateInAttributeValueDoubleQuotes = function(c) {
        if (c === '"') {
          this._emitToken("onattribdata");
          this._cbs.onattribend();
          this._state = BEFORE_ATTRIBUTE_NAME;
        } else if (this._decodeEntities && c === "&") {
          this._emitToken("onattribdata");
          this._baseState = this._state;
          this._state = BEFORE_ENTITY;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateInAttributeValueSingleQuotes = function(c) {
        if (c === "'") {
          this._emitToken("onattribdata");
          this._cbs.onattribend();
          this._state = BEFORE_ATTRIBUTE_NAME;
        } else if (this._decodeEntities && c === "&") {
          this._emitToken("onattribdata");
          this._baseState = this._state;
          this._state = BEFORE_ENTITY;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateInAttributeValueNoQuotes = function(c) {
        if (whitespace(c) || c === ">") {
          this._emitToken("onattribdata");
          this._cbs.onattribend();
          this._state = BEFORE_ATTRIBUTE_NAME;
          this._index--;
        } else if (this._decodeEntities && c === "&") {
          this._emitToken("onattribdata");
          this._baseState = this._state;
          this._state = BEFORE_ENTITY;
          this._sectionStart = this._index;
        }
      };
      Tokenizer.prototype._stateBeforeDeclaration = function(c) {
        this._state = c === "[" ? BEFORE_CDATA_1 : c === "-" ? BEFORE_COMMENT : IN_DECLARATION;
      };
      Tokenizer.prototype._stateInDeclaration = function(c) {
        if (c === ">") {
          this._cbs.ondeclaration(this._getSection());
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        }
      };
      Tokenizer.prototype._stateInProcessingInstruction = function(c) {
        if (c === ">") {
          this._cbs.onprocessinginstruction(this._getSection());
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        }
      };
      Tokenizer.prototype._stateBeforeComment = function(c) {
        if (c === "-") {
          this._state = IN_COMMENT;
          this._sectionStart = this._index + 1;
        } else {
          this._state = IN_DECLARATION;
        }
      };
      Tokenizer.prototype._stateInComment = function(c) {
        if (c === "-") this._state = AFTER_COMMENT_1;
      };
      Tokenizer.prototype._stateAfterComment1 = function(c) {
        if (c === "-") {
          this._state = AFTER_COMMENT_2;
        } else {
          this._state = IN_COMMENT;
        }
      };
      Tokenizer.prototype._stateAfterComment2 = function(c) {
        if (c === ">") {
          this._cbs.oncomment(this._buffer.substring(this._sectionStart, this._index - 2));
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        } else if (c !== "-") {
          this._state = IN_COMMENT;
        }
      };
      Tokenizer.prototype._stateBeforeCdata1 = ifElseState("C", BEFORE_CDATA_2, IN_DECLARATION);
      Tokenizer.prototype._stateBeforeCdata2 = ifElseState("D", BEFORE_CDATA_3, IN_DECLARATION);
      Tokenizer.prototype._stateBeforeCdata3 = ifElseState("A", BEFORE_CDATA_4, IN_DECLARATION);
      Tokenizer.prototype._stateBeforeCdata4 = ifElseState("T", BEFORE_CDATA_5, IN_DECLARATION);
      Tokenizer.prototype._stateBeforeCdata5 = ifElseState("A", BEFORE_CDATA_6, IN_DECLARATION);
      Tokenizer.prototype._stateBeforeCdata6 = function(c) {
        if (c === "[") {
          this._state = IN_CDATA;
          this._sectionStart = this._index + 1;
        } else {
          this._state = IN_DECLARATION;
          this._index--;
        }
      };
      Tokenizer.prototype._stateInCdata = function(c) {
        if (c === "]") this._state = AFTER_CDATA_1;
      };
      Tokenizer.prototype._stateAfterCdata1 = characterState("]", AFTER_CDATA_2);
      Tokenizer.prototype._stateAfterCdata2 = function(c) {
        if (c === ">") {
          this._cbs.oncdata(this._buffer.substring(this._sectionStart, this._index - 2));
          this._state = TEXT;
          this._sectionStart = this._index + 1;
        } else if (c !== "]") {
          this._state = IN_CDATA;
        }
      };
      Tokenizer.prototype._stateBeforeSpecial = function(c) {
        if (c === "c" || c === "C") {
          this._state = BEFORE_SCRIPT_1;
        } else if (c === "t" || c === "T") {
          this._state = BEFORE_STYLE_1;
        } else {
          this._state = IN_TAG_NAME;
          this._index--;
        }
      };
      Tokenizer.prototype._stateBeforeSpecialEnd = function(c) {
        if (this._special === SPECIAL_SCRIPT && (c === "c" || c === "C")) {
          this._state = AFTER_SCRIPT_1;
        } else if (this._special === SPECIAL_STYLE && (c === "t" || c === "T")) {
          this._state = AFTER_STYLE_1;
        } else this._state = TEXT;
      };
      Tokenizer.prototype._stateBeforeScript1 = consumeSpecialNameChar("R", BEFORE_SCRIPT_2);
      Tokenizer.prototype._stateBeforeScript2 = consumeSpecialNameChar("I", BEFORE_SCRIPT_3);
      Tokenizer.prototype._stateBeforeScript3 = consumeSpecialNameChar("P", BEFORE_SCRIPT_4);
      Tokenizer.prototype._stateBeforeScript4 = consumeSpecialNameChar("T", BEFORE_SCRIPT_5);
      Tokenizer.prototype._stateBeforeScript5 = function(c) {
        if (c === "/" || c === ">" || whitespace(c)) {
          this._special = SPECIAL_SCRIPT;
        }
        this._state = IN_TAG_NAME;
        this._index--;
      };
      Tokenizer.prototype._stateAfterScript1 = ifElseState("R", AFTER_SCRIPT_2, TEXT);
      Tokenizer.prototype._stateAfterScript2 = ifElseState("I", AFTER_SCRIPT_3, TEXT);
      Tokenizer.prototype._stateAfterScript3 = ifElseState("P", AFTER_SCRIPT_4, TEXT);
      Tokenizer.prototype._stateAfterScript4 = ifElseState("T", AFTER_SCRIPT_5, TEXT);
      Tokenizer.prototype._stateAfterScript5 = function(c) {
        if (c === ">" || whitespace(c)) {
          this._special = SPECIAL_NONE;
          this._state = IN_CLOSING_TAG_NAME;
          this._sectionStart = this._index - 6;
          this._index--;
        } else this._state = TEXT;
      };
      Tokenizer.prototype._stateBeforeStyle1 = consumeSpecialNameChar("Y", BEFORE_STYLE_2);
      Tokenizer.prototype._stateBeforeStyle2 = consumeSpecialNameChar("L", BEFORE_STYLE_3);
      Tokenizer.prototype._stateBeforeStyle3 = consumeSpecialNameChar("E", BEFORE_STYLE_4);
      Tokenizer.prototype._stateBeforeStyle4 = function(c) {
        if (c === "/" || c === ">" || whitespace(c)) {
          this._special = SPECIAL_STYLE;
        }
        this._state = IN_TAG_NAME;
        this._index--;
      };
      Tokenizer.prototype._stateAfterStyle1 = ifElseState("Y", AFTER_STYLE_2, TEXT);
      Tokenizer.prototype._stateAfterStyle2 = ifElseState("L", AFTER_STYLE_3, TEXT);
      Tokenizer.prototype._stateAfterStyle3 = ifElseState("E", AFTER_STYLE_4, TEXT);
      Tokenizer.prototype._stateAfterStyle4 = function(c) {
        if (c === ">" || whitespace(c)) {
          this._special = SPECIAL_NONE;
          this._state = IN_CLOSING_TAG_NAME;
          this._sectionStart = this._index - 5;
          this._index--;
        } else this._state = TEXT;
      };
      Tokenizer.prototype._stateBeforeEntity = ifElseState("#", BEFORE_NUMERIC_ENTITY, IN_NAMED_ENTITY);
      Tokenizer.prototype._stateBeforeNumericEntity = ifElseState("X", IN_HEX_ENTITY, IN_NUMERIC_ENTITY);
      Tokenizer.prototype._parseNamedEntityStrict = function() {
        if (this._sectionStart + 1 < this._index) {
          var entity = this._buffer.substring(this._sectionStart + 1, this._index), map = this._xmlMode ? xmlMap : entityMap;
          if (map.hasOwnProperty(entity)) {
            this._emitPartial(map[entity]);
            this._sectionStart = this._index + 1;
          }
        }
      };
      Tokenizer.prototype._parseLegacyEntity = function() {
        var start = this._sectionStart + 1, limit = this._index - start;
        if (limit > 6) limit = 6;
        while (limit >= 2) {
          var entity = this._buffer.substr(start, limit);
          if (legacyMap.hasOwnProperty(entity)) {
            this._emitPartial(legacyMap[entity]);
            this._sectionStart += limit + 1;
            return;
          } else {
            limit--;
          }
        }
      };
      Tokenizer.prototype._stateInNamedEntity = function(c) {
        if (c === ";") {
          this._parseNamedEntityStrict();
          if (this._sectionStart + 1 < this._index && !this._xmlMode) {
            this._parseLegacyEntity();
          }
          this._state = this._baseState;
        } else if ((c < "a" || c > "z") && (c < "A" || c > "Z") && (c < "0" || c > "9")) {
          if (this._xmlMode) ;
          else if (this._sectionStart + 1 === this._index) ;
          else if (this._baseState !== TEXT) {
            if (c !== "=") {
              this._parseNamedEntityStrict();
            }
          } else {
            this._parseLegacyEntity();
          }
          this._state = this._baseState;
          this._index--;
        }
      };
      Tokenizer.prototype._decodeNumericEntity = function(offset, base) {
        var sectionStart = this._sectionStart + offset;
        if (sectionStart !== this._index) {
          var entity = this._buffer.substring(sectionStart, this._index);
          var parsed = parseInt(entity, base);
          this._emitPartial(decodeCodePoint(parsed));
          this._sectionStart = this._index;
        } else {
          this._sectionStart--;
        }
        this._state = this._baseState;
      };
      Tokenizer.prototype._stateInNumericEntity = function(c) {
        if (c === ";") {
          this._decodeNumericEntity(2, 10);
          this._sectionStart++;
        } else if (c < "0" || c > "9") {
          if (!this._xmlMode) {
            this._decodeNumericEntity(2, 10);
          } else {
            this._state = this._baseState;
          }
          this._index--;
        }
      };
      Tokenizer.prototype._stateInHexEntity = function(c) {
        if (c === ";") {
          this._decodeNumericEntity(3, 16);
          this._sectionStart++;
        } else if ((c < "a" || c > "f") && (c < "A" || c > "F") && (c < "0" || c > "9")) {
          if (!this._xmlMode) {
            this._decodeNumericEntity(3, 16);
          } else {
            this._state = this._baseState;
          }
          this._index--;
        }
      };
      Tokenizer.prototype._cleanup = function() {
        if (this._sectionStart < 0) {
          this._buffer = "";
          this._bufferOffset += this._index;
          this._index = 0;
        } else if (this._running) {
          if (this._state === TEXT) {
            if (this._sectionStart !== this._index) {
              this._cbs.ontext(this._buffer.substr(this._sectionStart));
            }
            this._buffer = "";
            this._bufferOffset += this._index;
            this._index = 0;
          } else if (this._sectionStart === this._index) {
            this._buffer = "";
            this._bufferOffset += this._index;
            this._index = 0;
          } else {
            this._buffer = this._buffer.substr(this._sectionStart);
            this._index -= this._sectionStart;
            this._bufferOffset += this._sectionStart;
          }
          this._sectionStart = 0;
        }
      };
      Tokenizer.prototype.write = function(chunk) {
        if (this._ended) this._cbs.onerror(Error(".write() after done!"));
        this._buffer += chunk;
        this._parse();
      };
      Tokenizer.prototype._parse = function() {
        while (this._index < this._buffer.length && this._running) {
          var c = this._buffer.charAt(this._index);
          if (this._state === TEXT) {
            this._stateText(c);
          } else if (this._state === BEFORE_TAG_NAME) {
            this._stateBeforeTagName(c);
          } else if (this._state === IN_TAG_NAME) {
            this._stateInTagName(c);
          } else if (this._state === BEFORE_CLOSING_TAG_NAME) {
            this._stateBeforeCloseingTagName(c);
          } else if (this._state === IN_CLOSING_TAG_NAME) {
            this._stateInCloseingTagName(c);
          } else if (this._state === AFTER_CLOSING_TAG_NAME) {
            this._stateAfterCloseingTagName(c);
          } else if (this._state === IN_SELF_CLOSING_TAG) {
            this._stateInSelfClosingTag(c);
          } else if (this._state === BEFORE_ATTRIBUTE_NAME) {
            this._stateBeforeAttributeName(c);
          } else if (this._state === IN_ATTRIBUTE_NAME) {
            this._stateInAttributeName(c);
          } else if (this._state === AFTER_ATTRIBUTE_NAME) {
            this._stateAfterAttributeName(c);
          } else if (this._state === BEFORE_ATTRIBUTE_VALUE) {
            this._stateBeforeAttributeValue(c);
          } else if (this._state === IN_ATTRIBUTE_VALUE_DQ) {
            this._stateInAttributeValueDoubleQuotes(c);
          } else if (this._state === IN_ATTRIBUTE_VALUE_SQ) {
            this._stateInAttributeValueSingleQuotes(c);
          } else if (this._state === IN_ATTRIBUTE_VALUE_NQ) {
            this._stateInAttributeValueNoQuotes(c);
          } else if (this._state === BEFORE_DECLARATION) {
            this._stateBeforeDeclaration(c);
          } else if (this._state === IN_DECLARATION) {
            this._stateInDeclaration(c);
          } else if (this._state === IN_PROCESSING_INSTRUCTION) {
            this._stateInProcessingInstruction(c);
          } else if (this._state === BEFORE_COMMENT) {
            this._stateBeforeComment(c);
          } else if (this._state === IN_COMMENT) {
            this._stateInComment(c);
          } else if (this._state === AFTER_COMMENT_1) {
            this._stateAfterComment1(c);
          } else if (this._state === AFTER_COMMENT_2) {
            this._stateAfterComment2(c);
          } else if (this._state === BEFORE_CDATA_1) {
            this._stateBeforeCdata1(c);
          } else if (this._state === BEFORE_CDATA_2) {
            this._stateBeforeCdata2(c);
          } else if (this._state === BEFORE_CDATA_3) {
            this._stateBeforeCdata3(c);
          } else if (this._state === BEFORE_CDATA_4) {
            this._stateBeforeCdata4(c);
          } else if (this._state === BEFORE_CDATA_5) {
            this._stateBeforeCdata5(c);
          } else if (this._state === BEFORE_CDATA_6) {
            this._stateBeforeCdata6(c);
          } else if (this._state === IN_CDATA) {
            this._stateInCdata(c);
          } else if (this._state === AFTER_CDATA_1) {
            this._stateAfterCdata1(c);
          } else if (this._state === AFTER_CDATA_2) {
            this._stateAfterCdata2(c);
          } else if (this._state === BEFORE_SPECIAL) {
            this._stateBeforeSpecial(c);
          } else if (this._state === BEFORE_SPECIAL_END) {
            this._stateBeforeSpecialEnd(c);
          } else if (this._state === BEFORE_SCRIPT_1) {
            this._stateBeforeScript1(c);
          } else if (this._state === BEFORE_SCRIPT_2) {
            this._stateBeforeScript2(c);
          } else if (this._state === BEFORE_SCRIPT_3) {
            this._stateBeforeScript3(c);
          } else if (this._state === BEFORE_SCRIPT_4) {
            this._stateBeforeScript4(c);
          } else if (this._state === BEFORE_SCRIPT_5) {
            this._stateBeforeScript5(c);
          } else if (this._state === AFTER_SCRIPT_1) {
            this._stateAfterScript1(c);
          } else if (this._state === AFTER_SCRIPT_2) {
            this._stateAfterScript2(c);
          } else if (this._state === AFTER_SCRIPT_3) {
            this._stateAfterScript3(c);
          } else if (this._state === AFTER_SCRIPT_4) {
            this._stateAfterScript4(c);
          } else if (this._state === AFTER_SCRIPT_5) {
            this._stateAfterScript5(c);
          } else if (this._state === BEFORE_STYLE_1) {
            this._stateBeforeStyle1(c);
          } else if (this._state === BEFORE_STYLE_2) {
            this._stateBeforeStyle2(c);
          } else if (this._state === BEFORE_STYLE_3) {
            this._stateBeforeStyle3(c);
          } else if (this._state === BEFORE_STYLE_4) {
            this._stateBeforeStyle4(c);
          } else if (this._state === AFTER_STYLE_1) {
            this._stateAfterStyle1(c);
          } else if (this._state === AFTER_STYLE_2) {
            this._stateAfterStyle2(c);
          } else if (this._state === AFTER_STYLE_3) {
            this._stateAfterStyle3(c);
          } else if (this._state === AFTER_STYLE_4) {
            this._stateAfterStyle4(c);
          } else if (this._state === BEFORE_ENTITY) {
            this._stateBeforeEntity(c);
          } else if (this._state === BEFORE_NUMERIC_ENTITY) {
            this._stateBeforeNumericEntity(c);
          } else if (this._state === IN_NAMED_ENTITY) {
            this._stateInNamedEntity(c);
          } else if (this._state === IN_NUMERIC_ENTITY) {
            this._stateInNumericEntity(c);
          } else if (this._state === IN_HEX_ENTITY) {
            this._stateInHexEntity(c);
          } else {
            this._cbs.onerror(Error("unknown _state"), this._state);
          }
          this._index++;
        }
        this._cleanup();
      };
      Tokenizer.prototype.pause = function() {
        this._running = false;
      };
      Tokenizer.prototype.resume = function() {
        this._running = true;
        if (this._index < this._buffer.length) {
          this._parse();
        }
        if (this._ended) {
          this._finish();
        }
      };
      Tokenizer.prototype.end = function(chunk) {
        if (this._ended) this._cbs.onerror(Error(".end() after done!"));
        if (chunk) this.write(chunk);
        this._ended = true;
        if (this._running) this._finish();
      };
      Tokenizer.prototype._finish = function() {
        if (this._sectionStart < this._index) {
          this._handleTrailingData();
        }
        this._cbs.onend();
      };
      Tokenizer.prototype._handleTrailingData = function() {
        var data = this._buffer.substr(this._sectionStart);
        if (this._state === IN_CDATA || this._state === AFTER_CDATA_1 || this._state === AFTER_CDATA_2) {
          this._cbs.oncdata(data);
        } else if (this._state === IN_COMMENT || this._state === AFTER_COMMENT_1 || this._state === AFTER_COMMENT_2) {
          this._cbs.oncomment(data);
        } else if (this._state === IN_NAMED_ENTITY && !this._xmlMode) {
          this._parseLegacyEntity();
          if (this._sectionStart < this._index) {
            this._state = this._baseState;
            this._handleTrailingData();
          }
        } else if (this._state === IN_NUMERIC_ENTITY && !this._xmlMode) {
          this._decodeNumericEntity(2, 10);
          if (this._sectionStart < this._index) {
            this._state = this._baseState;
            this._handleTrailingData();
          }
        } else if (this._state === IN_HEX_ENTITY && !this._xmlMode) {
          this._decodeNumericEntity(3, 16);
          if (this._sectionStart < this._index) {
            this._state = this._baseState;
            this._handleTrailingData();
          }
        } else if (this._state !== IN_TAG_NAME && this._state !== BEFORE_ATTRIBUTE_NAME && this._state !== BEFORE_ATTRIBUTE_VALUE && this._state !== AFTER_ATTRIBUTE_NAME && this._state !== IN_ATTRIBUTE_NAME && this._state !== IN_ATTRIBUTE_VALUE_SQ && this._state !== IN_ATTRIBUTE_VALUE_DQ && this._state !== IN_ATTRIBUTE_VALUE_NQ && this._state !== IN_CLOSING_TAG_NAME) {
          this._cbs.ontext(data);
        }
      };
      Tokenizer.prototype.reset = function() {
        Tokenizer.call(this, { xmlMode: this._xmlMode, decodeEntities: this._decodeEntities }, this._cbs);
      };
      Tokenizer.prototype.getAbsoluteIndex = function() {
        return this._bufferOffset + this._index;
      };
      Tokenizer.prototype._getSection = function() {
        return this._buffer.substring(this._sectionStart, this._index);
      };
      Tokenizer.prototype._emitToken = function(name) {
        this._cbs[name](this._getSection());
        this._sectionStart = -1;
      };
      Tokenizer.prototype._emitPartial = function(value) {
        if (this._baseState !== TEXT) {
          this._cbs.onattribdata(value);
        } else {
          this._cbs.ontext(value);
        }
      };
    }
  });

  // node_modules/inherits/inherits_browser.js
  var require_inherits_browser = __commonJS({
    "node_modules/inherits/inherits_browser.js"(exports, module) {
      if (typeof Object.create === "function") {
        module.exports = function inherits(ctor, superCtor) {
          if (superCtor) {
            ctor.super_ = superCtor;
            ctor.prototype = Object.create(superCtor.prototype, {
              constructor: {
                value: ctor,
                enumerable: false,
                writable: true,
                configurable: true
              }
            });
          }
        };
      } else {
        module.exports = function inherits(ctor, superCtor) {
          if (superCtor) {
            ctor.super_ = superCtor;
            var TempCtor = function() {
            };
            TempCtor.prototype = superCtor.prototype;
            ctor.prototype = new TempCtor();
            ctor.prototype.constructor = ctor;
          }
        };
      }
    }
  });

  // node_modules/eventemitter2/lib/eventemitter2.js
  var require_eventemitter2 = __commonJS({
    "node_modules/eventemitter2/lib/eventemitter2.js"(exports, module) {
      !(function(undefined2) {
        var isArray = Array.isArray ? Array.isArray : function _isArray(obj) {
          return Object.prototype.toString.call(obj) === "[object Array]";
        };
        var defaultMaxListeners = 10;
        function init() {
          this._events = {};
          if (this._conf) {
            configure.call(this, this._conf);
          }
        }
        function configure(conf) {
          if (conf) {
            this._conf = conf;
            conf.delimiter && (this.delimiter = conf.delimiter);
            conf.maxListeners && (this._events.maxListeners = conf.maxListeners);
            conf.wildcard && (this.wildcard = conf.wildcard);
            conf.newListener && (this.newListener = conf.newListener);
            if (this.wildcard) {
              this.listenerTree = {};
            }
          }
        }
        function EventEmitter(conf) {
          this._events = {};
          this.newListener = false;
          configure.call(this, conf);
        }
        EventEmitter.EventEmitter2 = EventEmitter;
        function searchListenerTree(handlers, type, tree, i) {
          if (!tree) {
            return [];
          }
          var listeners = [], leaf, len, branch, xTree, xxTree, isolatedBranch, endReached, typeLength = type.length, currentType = type[i], nextType = type[i + 1];
          if (i === typeLength && tree._listeners) {
            if (typeof tree._listeners === "function") {
              handlers && handlers.push(tree._listeners);
              return [tree];
            } else {
              for (leaf = 0, len = tree._listeners.length; leaf < len; leaf++) {
                handlers && handlers.push(tree._listeners[leaf]);
              }
              return [tree];
            }
          }
          if (currentType === "*" || currentType === "**" || tree[currentType]) {
            if (currentType === "*") {
              for (branch in tree) {
                if (branch !== "_listeners" && tree.hasOwnProperty(branch)) {
                  listeners = listeners.concat(searchListenerTree(handlers, type, tree[branch], i + 1));
                }
              }
              return listeners;
            } else if (currentType === "**") {
              endReached = i + 1 === typeLength || i + 2 === typeLength && nextType === "*";
              if (endReached && tree._listeners) {
                listeners = listeners.concat(searchListenerTree(handlers, type, tree, typeLength));
              }
              for (branch in tree) {
                if (branch !== "_listeners" && tree.hasOwnProperty(branch)) {
                  if (branch === "*" || branch === "**") {
                    if (tree[branch]._listeners && !endReached) {
                      listeners = listeners.concat(searchListenerTree(handlers, type, tree[branch], typeLength));
                    }
                    listeners = listeners.concat(searchListenerTree(handlers, type, tree[branch], i));
                  } else if (branch === nextType) {
                    listeners = listeners.concat(searchListenerTree(handlers, type, tree[branch], i + 2));
                  } else {
                    listeners = listeners.concat(searchListenerTree(handlers, type, tree[branch], i));
                  }
                }
              }
              return listeners;
            }
            listeners = listeners.concat(searchListenerTree(handlers, type, tree[currentType], i + 1));
          }
          xTree = tree["*"];
          if (xTree) {
            searchListenerTree(handlers, type, xTree, i + 1);
          }
          xxTree = tree["**"];
          if (xxTree) {
            if (i < typeLength) {
              if (xxTree._listeners) {
                searchListenerTree(handlers, type, xxTree, typeLength);
              }
              for (branch in xxTree) {
                if (branch !== "_listeners" && xxTree.hasOwnProperty(branch)) {
                  if (branch === nextType) {
                    searchListenerTree(handlers, type, xxTree[branch], i + 2);
                  } else if (branch === currentType) {
                    searchListenerTree(handlers, type, xxTree[branch], i + 1);
                  } else {
                    isolatedBranch = {};
                    isolatedBranch[branch] = xxTree[branch];
                    searchListenerTree(handlers, type, { "**": isolatedBranch }, i + 1);
                  }
                }
              }
            } else if (xxTree._listeners) {
              searchListenerTree(handlers, type, xxTree, typeLength);
            } else if (xxTree["*"] && xxTree["*"]._listeners) {
              searchListenerTree(handlers, type, xxTree["*"], typeLength);
            }
          }
          return listeners;
        }
        function growListenerTree(type, listener) {
          type = typeof type === "string" ? type.split(this.delimiter) : type.slice();
          for (var i = 0, len = type.length; i + 1 < len; i++) {
            if (type[i] === "**" && type[i + 1] === "**") {
              return;
            }
          }
          var tree = this.listenerTree;
          var name = type.shift();
          while (name) {
            if (!tree[name]) {
              tree[name] = {};
            }
            tree = tree[name];
            if (type.length === 0) {
              if (!tree._listeners) {
                tree._listeners = listener;
              } else if (typeof tree._listeners === "function") {
                tree._listeners = [tree._listeners, listener];
              } else if (isArray(tree._listeners)) {
                tree._listeners.push(listener);
                if (!tree._listeners.warned) {
                  var m = defaultMaxListeners;
                  if (typeof this._events.maxListeners !== "undefined") {
                    m = this._events.maxListeners;
                  }
                  if (m > 0 && tree._listeners.length > m) {
                    tree._listeners.warned = true;
                    console.error(
                      "(node) warning: possible EventEmitter memory leak detected. %d listeners added. Use emitter.setMaxListeners() to increase limit.",
                      tree._listeners.length
                    );
                    if (console.trace) {
                      console.trace();
                    }
                  }
                }
              }
              return true;
            }
            name = type.shift();
          }
          return true;
        }
        EventEmitter.prototype.delimiter = ".";
        EventEmitter.prototype.setMaxListeners = function(n) {
          this._events || init.call(this);
          this._events.maxListeners = n;
          if (!this._conf) this._conf = {};
          this._conf.maxListeners = n;
        };
        EventEmitter.prototype.event = "";
        EventEmitter.prototype.once = function(event, fn) {
          this.many(event, 1, fn);
          return this;
        };
        EventEmitter.prototype.many = function(event, ttl, fn) {
          var self2 = this;
          if (typeof fn !== "function") {
            throw new Error("many only accepts instances of Function");
          }
          function listener() {
            if (--ttl === 0) {
              self2.off(event, listener);
            }
            fn.apply(this, arguments);
          }
          listener._origin = fn;
          this.on(event, listener);
          return self2;
        };
        EventEmitter.prototype.emit = function() {
          this._events || init.call(this);
          var type = arguments[0];
          if (type === "newListener" && !this.newListener) {
            if (!this._events.newListener) {
              return false;
            }
          }
          var al = arguments.length;
          var args, l, i, j;
          var handler;
          if (this._all && this._all.length) {
            handler = this._all.slice();
            if (al > 3) {
              args = new Array(al);
              for (j = 1; j < al; j++) args[j] = arguments[j];
            }
            for (i = 0, l = handler.length; i < l; i++) {
              this.event = type;
              switch (al) {
                case 1:
                  handler[i].call(this, type);
                  break;
                case 2:
                  handler[i].call(this, type, arguments[1]);
                  break;
                case 3:
                  handler[i].call(this, type, arguments[1], arguments[2]);
                  break;
                default:
                  handler[i].apply(this, args);
              }
            }
          }
          if (this.wildcard) {
            handler = [];
            var ns = typeof type === "string" ? type.split(this.delimiter) : type.slice();
            searchListenerTree.call(this, handler, ns, this.listenerTree, 0);
          } else {
            handler = this._events[type];
            if (typeof handler === "function") {
              this.event = type;
              switch (al) {
                case 1:
                  handler.call(this);
                  break;
                case 2:
                  handler.call(this, arguments[1]);
                  break;
                case 3:
                  handler.call(this, arguments[1], arguments[2]);
                  break;
                default:
                  args = new Array(al - 1);
                  for (j = 1; j < al; j++) args[j - 1] = arguments[j];
                  handler.apply(this, args);
              }
              return true;
            } else if (handler) {
              handler = handler.slice();
            }
          }
          if (handler && handler.length) {
            if (al > 3) {
              args = new Array(al - 1);
              for (j = 1; j < al; j++) args[j - 1] = arguments[j];
            }
            for (i = 0, l = handler.length; i < l; i++) {
              this.event = type;
              switch (al) {
                case 1:
                  handler[i].call(this);
                  break;
                case 2:
                  handler[i].call(this, arguments[1]);
                  break;
                case 3:
                  handler[i].call(this, arguments[1], arguments[2]);
                  break;
                default:
                  handler[i].apply(this, args);
              }
            }
            return true;
          } else if (!this._all && type === "error") {
            if (arguments[1] instanceof Error) {
              throw arguments[1];
            } else {
              throw new Error("Uncaught, unspecified 'error' event.");
            }
            return false;
          }
          return !!this._all;
        };
        EventEmitter.prototype.emitAsync = function() {
          this._events || init.call(this);
          var type = arguments[0];
          if (type === "newListener" && !this.newListener) {
            if (!this._events.newListener) {
              return Promise.resolve([false]);
            }
          }
          var promises = [];
          var al = arguments.length;
          var args, l, i, j;
          var handler;
          if (this._all) {
            if (al > 3) {
              args = new Array(al);
              for (j = 1; j < al; j++) args[j] = arguments[j];
            }
            for (i = 0, l = this._all.length; i < l; i++) {
              this.event = type;
              switch (al) {
                case 1:
                  promises.push(this._all[i].call(this, type));
                  break;
                case 2:
                  promises.push(this._all[i].call(this, type, arguments[1]));
                  break;
                case 3:
                  promises.push(this._all[i].call(this, type, arguments[1], arguments[2]));
                  break;
                default:
                  promises.push(this._all[i].apply(this, args));
              }
            }
          }
          if (this.wildcard) {
            handler = [];
            var ns = typeof type === "string" ? type.split(this.delimiter) : type.slice();
            searchListenerTree.call(this, handler, ns, this.listenerTree, 0);
          } else {
            handler = this._events[type];
          }
          if (typeof handler === "function") {
            this.event = type;
            switch (al) {
              case 1:
                promises.push(handler.call(this));
                break;
              case 2:
                promises.push(handler.call(this, arguments[1]));
                break;
              case 3:
                promises.push(handler.call(this, arguments[1], arguments[2]));
                break;
              default:
                args = new Array(al - 1);
                for (j = 1; j < al; j++) args[j - 1] = arguments[j];
                promises.push(handler.apply(this, args));
            }
          } else if (handler && handler.length) {
            if (al > 3) {
              args = new Array(al - 1);
              for (j = 1; j < al; j++) args[j - 1] = arguments[j];
            }
            for (i = 0, l = handler.length; i < l; i++) {
              this.event = type;
              switch (al) {
                case 1:
                  promises.push(handler[i].call(this));
                  break;
                case 2:
                  promises.push(handler[i].call(this, arguments[1]));
                  break;
                case 3:
                  promises.push(handler[i].call(this, arguments[1], arguments[2]));
                  break;
                default:
                  promises.push(handler[i].apply(this, args));
              }
            }
          } else if (!this._all && type === "error") {
            if (arguments[1] instanceof Error) {
              return Promise.reject(arguments[1]);
            } else {
              return Promise.reject("Uncaught, unspecified 'error' event.");
            }
          }
          return Promise.all(promises);
        };
        EventEmitter.prototype.on = function(type, listener) {
          if (typeof type === "function") {
            this.onAny(type);
            return this;
          }
          if (typeof listener !== "function") {
            throw new Error("on only accepts instances of Function");
          }
          this._events || init.call(this);
          this.emit("newListener", type, listener);
          if (this.wildcard) {
            growListenerTree.call(this, type, listener);
            return this;
          }
          if (!this._events[type]) {
            this._events[type] = listener;
          } else if (typeof this._events[type] === "function") {
            this._events[type] = [this._events[type], listener];
          } else if (isArray(this._events[type])) {
            this._events[type].push(listener);
            if (!this._events[type].warned) {
              var m = defaultMaxListeners;
              if (typeof this._events.maxListeners !== "undefined") {
                m = this._events.maxListeners;
              }
              if (m > 0 && this._events[type].length > m) {
                this._events[type].warned = true;
                console.error(
                  "(node) warning: possible EventEmitter memory leak detected. %d listeners added. Use emitter.setMaxListeners() to increase limit.",
                  this._events[type].length
                );
                if (console.trace) {
                  console.trace();
                }
              }
            }
          }
          return this;
        };
        EventEmitter.prototype.onAny = function(fn) {
          if (typeof fn !== "function") {
            throw new Error("onAny only accepts instances of Function");
          }
          if (!this._all) {
            this._all = [];
          }
          this._all.push(fn);
          return this;
        };
        EventEmitter.prototype.addListener = EventEmitter.prototype.on;
        EventEmitter.prototype.off = function(type, listener) {
          if (typeof listener !== "function") {
            throw new Error("removeListener only takes instances of Function");
          }
          var handlers, leafs = [];
          if (this.wildcard) {
            var ns = typeof type === "string" ? type.split(this.delimiter) : type.slice();
            leafs = searchListenerTree.call(this, null, ns, this.listenerTree, 0);
          } else {
            if (!this._events[type]) return this;
            handlers = this._events[type];
            leafs.push({ _listeners: handlers });
          }
          for (var iLeaf = 0; iLeaf < leafs.length; iLeaf++) {
            var leaf = leafs[iLeaf];
            handlers = leaf._listeners;
            if (isArray(handlers)) {
              var position = -1;
              for (var i = 0, length = handlers.length; i < length; i++) {
                if (handlers[i] === listener || handlers[i].listener && handlers[i].listener === listener || handlers[i]._origin && handlers[i]._origin === listener) {
                  position = i;
                  break;
                }
              }
              if (position < 0) {
                continue;
              }
              if (this.wildcard) {
                leaf._listeners.splice(position, 1);
              } else {
                this._events[type].splice(position, 1);
              }
              if (handlers.length === 0) {
                if (this.wildcard) {
                  delete leaf._listeners;
                } else {
                  delete this._events[type];
                }
              }
              this.emit("removeListener", type, listener);
              return this;
            } else if (handlers === listener || handlers.listener && handlers.listener === listener || handlers._origin && handlers._origin === listener) {
              if (this.wildcard) {
                delete leaf._listeners;
              } else {
                delete this._events[type];
              }
              this.emit("removeListener", type, listener);
            }
          }
          function recursivelyGarbageCollect(root) {
            if (root === undefined2) {
              return;
            }
            var keys = Object.keys(root);
            for (var i2 in keys) {
              var key = keys[i2];
              var obj = root[key];
              if (obj instanceof Function || typeof obj !== "object")
                continue;
              if (Object.keys(obj).length > 0) {
                recursivelyGarbageCollect(root[key]);
              }
              if (Object.keys(obj).length === 0) {
                delete root[key];
              }
            }
          }
          recursivelyGarbageCollect(this.listenerTree);
          return this;
        };
        EventEmitter.prototype.offAny = function(fn) {
          var i = 0, l = 0, fns;
          if (fn && this._all && this._all.length > 0) {
            fns = this._all;
            for (i = 0, l = fns.length; i < l; i++) {
              if (fn === fns[i]) {
                fns.splice(i, 1);
                this.emit("removeListenerAny", fn);
                return this;
              }
            }
          } else {
            fns = this._all;
            for (i = 0, l = fns.length; i < l; i++)
              this.emit("removeListenerAny", fns[i]);
            this._all = [];
          }
          return this;
        };
        EventEmitter.prototype.removeListener = EventEmitter.prototype.off;
        EventEmitter.prototype.removeAllListeners = function(type) {
          if (arguments.length === 0) {
            !this._events || init.call(this);
            return this;
          }
          if (this.wildcard) {
            var ns = typeof type === "string" ? type.split(this.delimiter) : type.slice();
            var leafs = searchListenerTree.call(this, null, ns, this.listenerTree, 0);
            for (var iLeaf = 0; iLeaf < leafs.length; iLeaf++) {
              var leaf = leafs[iLeaf];
              leaf._listeners = null;
            }
          } else {
            if (!this._events || !this._events[type]) return this;
            this._events[type] = null;
          }
          return this;
        };
        EventEmitter.prototype.listeners = function(type) {
          if (this.wildcard) {
            var handlers = [];
            var ns = typeof type === "string" ? type.split(this.delimiter) : type.slice();
            searchListenerTree.call(this, handlers, ns, this.listenerTree, 0);
            return handlers;
          }
          this._events || init.call(this);
          if (!this._events[type]) this._events[type] = [];
          if (!isArray(this._events[type])) {
            this._events[type] = [this._events[type]];
          }
          return this._events[type];
        };
        EventEmitter.prototype.listenersAny = function() {
          if (this._all) {
            return this._all;
          } else {
            return [];
          }
        };
        if (typeof define === "function" && define.amd) {
          define(function() {
            return EventEmitter;
          });
        } else if (typeof exports === "object") {
          module.exports = EventEmitter;
        } else {
          window.EventEmitter2 = EventEmitter;
        }
      })();
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/Parser.js
  var require_Parser = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/Parser.js"(exports, module) {
      var Tokenizer;
      var formTags = {
        input: true,
        option: true,
        optgroup: true,
        select: true,
        button: true,
        datalist: true,
        textarea: true
      };
      var openImpliesClose = {
        tr: { tr: true, th: true, td: true },
        th: { th: true },
        td: { thead: true, th: true, td: true },
        body: { head: true, link: true, script: true },
        li: { li: true },
        p: { p: true },
        h1: { p: true },
        h2: { p: true },
        h3: { p: true },
        h4: { p: true },
        h5: { p: true },
        h6: { p: true },
        select: formTags,
        input: formTags,
        output: formTags,
        button: formTags,
        datalist: formTags,
        textarea: formTags,
        option: { option: true },
        optgroup: { optgroup: true }
      };
      var voidElements = {
        __proto__: null,
        area: true,
        base: true,
        basefont: true,
        br: true,
        col: true,
        command: true,
        embed: true,
        frame: true,
        hr: true,
        img: true,
        input: true,
        isindex: true,
        keygen: true,
        link: true,
        meta: true,
        param: true,
        source: true,
        track: true,
        wbr: true,
        //common self closing svg elements
        path: true,
        circle: true,
        ellipse: true,
        line: true,
        rect: true,
        use: true,
        stop: true,
        polyline: true,
        polygon: true
      };
      var re_nameEnd = /\s|\//;
      function Parser(cbs, options) {
        this._options = options || {};
        this._cbs = cbs || {};
        this._tagname = "";
        this._attribname = "";
        this._attribvalue = "";
        this._attribs = null;
        this._stack = [];
        this.startIndex = 0;
        this.endIndex = null;
        this._lowerCaseTagNames = "lowerCaseTags" in this._options ? !!this._options.lowerCaseTags : !this._options.xmlMode;
        this._lowerCaseAttributeNames = "lowerCaseAttributeNames" in this._options ? !!this._options.lowerCaseAttributeNames : !this._options.xmlMode;
        if (this._options.Tokenizer) {
          Tokenizer = this._options.Tokenizer;
        } else {
          Tokenizer = require_Tokenizer();
        }
        this._tokenizer = new Tokenizer(this._options, this);
        if (this._cbs.onparserinit) this._cbs.onparserinit(this);
      }
      require_inherits_browser()(Parser, require_eventemitter2());
      Parser.prototype._updatePosition = function(initialOffset) {
        if (this.endIndex === null) {
          if (this._tokenizer._sectionStart <= initialOffset) {
            this.startIndex = 0;
          } else {
            this.startIndex = this._tokenizer._sectionStart - initialOffset;
          }
        } else this.startIndex = this.endIndex + 1;
        this.endIndex = this._tokenizer.getAbsoluteIndex();
      };
      Parser.prototype.ontext = function(data) {
        this._updatePosition(1);
        this.endIndex--;
        if (this._cbs.ontext) this._cbs.ontext(data);
      };
      Parser.prototype.onopentagname = function(name) {
        if (this._lowerCaseTagNames) {
          name = name.toLowerCase();
        }
        this._tagname = name;
        if (!this._options.xmlMode && name in openImpliesClose) {
          for (var el; (el = this._stack[this._stack.length - 1]) in openImpliesClose[name]; this.onclosetag(el)) ;
        }
        if (this._options.xmlMode || !(name in voidElements)) {
          this._stack.push(name);
        }
        if (this._cbs.onopentagname) this._cbs.onopentagname(name);
        if (this._cbs.onopentag) this._attribs = {};
      };
      Parser.prototype.onopentagend = function() {
        this._updatePosition(1);
        if (this._attribs) {
          if (this._cbs.onopentag) this._cbs.onopentag(this._tagname, this._attribs);
          this._attribs = null;
        }
        if (!this._options.xmlMode && this._cbs.onclosetag && this._tagname in voidElements) {
          this._cbs.onclosetag(this._tagname);
        }
        this._tagname = "";
      };
      Parser.prototype.onclosetag = function(name) {
        this._updatePosition(1);
        if (this._lowerCaseTagNames) {
          name = name.toLowerCase();
        }
        if (this._stack.length && (!(name in voidElements) || this._options.xmlMode)) {
          var pos = this._stack.lastIndexOf(name);
          if (pos !== -1) {
            if (this._cbs.onclosetag) {
              pos = this._stack.length - pos;
              while (pos--) this._cbs.onclosetag(this._stack.pop());
            } else this._stack.length = pos;
          } else if (name === "p" && !this._options.xmlMode) {
            this.onopentagname(name);
            this._closeCurrentTag();
          }
        } else if (!this._options.xmlMode && (name === "br" || name === "p")) {
          this.onopentagname(name);
          this._closeCurrentTag();
        }
      };
      Parser.prototype.onselfclosingtag = function() {
        if (this._options.xmlMode || this._options.recognizeSelfClosing) {
          this._closeCurrentTag();
        } else {
          this.onopentagend();
        }
      };
      Parser.prototype._closeCurrentTag = function() {
        var name = this._tagname;
        this.onopentagend();
        if (this._stack[this._stack.length - 1] === name) {
          if (this._cbs.onclosetag) {
            this._cbs.onclosetag(name);
          }
          this._stack.pop();
        }
      };
      Parser.prototype.onattribname = function(name) {
        if (this._lowerCaseAttributeNames) {
          name = name.toLowerCase();
        }
        this._attribname = name;
      };
      Parser.prototype.onattribdata = function(value) {
        this._attribvalue += value;
      };
      Parser.prototype.onattribend = function() {
        if (this._cbs.onattribute) this._cbs.onattribute(this._attribname, this._attribvalue);
        if (this._attribs && !Object.prototype.hasOwnProperty.call(this._attribs, this._attribname)) {
          this._attribs[this._attribname] = this._attribvalue;
        }
        this._attribname = "";
        this._attribvalue = "";
      };
      Parser.prototype._getInstructionName = function(value) {
        var idx = value.search(re_nameEnd), name = idx < 0 ? value : value.substr(0, idx);
        if (this._lowerCaseTagNames) {
          name = name.toLowerCase();
        }
        return name;
      };
      Parser.prototype.ondeclaration = function(value) {
        if (this._cbs.onprocessinginstruction) {
          var name = this._getInstructionName(value);
          this._cbs.onprocessinginstruction("!" + name, "!" + value);
        }
      };
      Parser.prototype.onprocessinginstruction = function(value) {
        if (this._cbs.onprocessinginstruction) {
          var name = this._getInstructionName(value);
          this._cbs.onprocessinginstruction("?" + name, "?" + value);
        }
      };
      Parser.prototype.oncomment = function(value) {
        this._updatePosition(4);
        if (this._cbs.oncomment) this._cbs.oncomment(value);
        if (this._cbs.oncommentend) this._cbs.oncommentend();
      };
      Parser.prototype.oncdata = function(value) {
        this._updatePosition(1);
        if (this._options.xmlMode || this._options.recognizeCDATA) {
          if (this._cbs.oncdatastart) this._cbs.oncdatastart();
          if (this._cbs.ontext) this._cbs.ontext(value);
          if (this._cbs.oncdataend) this._cbs.oncdataend();
        } else {
          this.oncomment("[CDATA[" + value + "]]");
        }
      };
      Parser.prototype.onerror = function(err) {
        if (this._cbs.onerror) this._cbs.onerror(err);
      };
      Parser.prototype.onend = function() {
        if (this._cbs.onclosetag) {
          for (var i = this._stack.length; i > 0; this._cbs.onclosetag(this._stack[--i])) ;
        }
        if (this._cbs.onend) this._cbs.onend();
      };
      Parser.prototype.reset = function() {
        if (this._cbs.onreset) this._cbs.onreset();
        this._tokenizer.reset();
        this._tagname = "";
        this._attribname = "";
        this._attribs = null;
        this._stack = [];
        if (this._cbs.onparserinit) this._cbs.onparserinit(this);
      };
      Parser.prototype.parseComplete = function(data) {
        this.reset();
        this.end(data);
      };
      Parser.prototype.write = function(chunk) {
        this._tokenizer.write(chunk);
      };
      Parser.prototype.end = function(chunk) {
        this._tokenizer.end(chunk);
      };
      Parser.prototype.pause = function() {
        this._tokenizer.pause();
      };
      Parser.prototype.resume = function() {
        this._tokenizer.resume();
      };
      Parser.prototype.parseChunk = Parser.prototype.write;
      Parser.prototype.done = Parser.prototype.end;
      module.exports = Parser;
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domelementtype/index.js
  var require_domelementtype = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domelementtype/index.js"(exports, module) {
      module.exports = {
        Text: "text",
        //Text
        Directive: "directive",
        //<? ... ?>
        Comment: "comment",
        //<!-- ... -->
        Script: "script",
        //<script> tags
        Style: "style",
        //<style> tags
        Tag: "tag",
        //Any tag
        CDATA: "cdata",
        //<![CDATA[ ... ]]>
        Doctype: "doctype",
        isTag: function(elem) {
          return elem.type === "tag" || elem.type === "script" || elem.type === "style";
        }
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domhandler/lib/node.js
  var require_node = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domhandler/lib/node.js"(exports, module) {
      var NodePrototype = module.exports = {
        get firstChild() {
          var children = this.children;
          return children && children[0] || null;
        },
        get lastChild() {
          var children = this.children;
          return children && children[children.length - 1] || null;
        },
        get nodeType() {
          return nodeTypes[this.type] || nodeTypes.element;
        }
      };
      var domLvl1 = {
        tagName: "name",
        childNodes: "children",
        parentNode: "parent",
        previousSibling: "prev",
        nextSibling: "next",
        nodeValue: "data"
      };
      var nodeTypes = {
        element: 1,
        text: 3,
        cdata: 4,
        comment: 8
      };
      Object.keys(domLvl1).forEach(function(key) {
        var shorthand = domLvl1[key];
        Object.defineProperty(NodePrototype, key, {
          get: function() {
            return this[shorthand] || null;
          },
          set: function(val) {
            this[shorthand] = val;
            return val;
          }
        });
      });
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domhandler/lib/element.js
  var require_element = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domhandler/lib/element.js"(exports, module) {
      var NodePrototype = require_node();
      var ElementPrototype = module.exports = Object.create(NodePrototype);
      var domLvl1 = {
        tagName: "name"
      };
      Object.keys(domLvl1).forEach(function(key) {
        var shorthand = domLvl1[key];
        Object.defineProperty(ElementPrototype, key, {
          get: function() {
            return this[shorthand] || null;
          },
          set: function(val) {
            this[shorthand] = val;
            return val;
          }
        });
      });
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domhandler/index.js
  var require_domhandler = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domhandler/index.js"(exports, module) {
      var ElementType = require_domelementtype();
      var re_whitespace = /\s+/g;
      var NodePrototype = require_node();
      var ElementPrototype = require_element();
      function DomHandler(callback, options, elementCB) {
        if (typeof callback === "object") {
          elementCB = options;
          options = callback;
          callback = null;
        } else if (typeof options === "function") {
          elementCB = options;
          options = defaultOpts;
        }
        this._callback = callback;
        this._options = options || defaultOpts;
        this._elementCB = elementCB;
        this.dom = [];
        this._done = false;
        this._tagStack = [];
        this._parser = this._parser || null;
      }
      var defaultOpts = {
        normalizeWhitespace: false,
        //Replace all whitespace with single spaces
        withStartIndices: false,
        //Add startIndex properties to nodes
        withEndIndices: false
        //Add endIndex properties to nodes
      };
      DomHandler.prototype.onparserinit = function(parser) {
        this._parser = parser;
      };
      DomHandler.prototype.onreset = function() {
        DomHandler.call(this, this._callback, this._options, this._elementCB);
      };
      DomHandler.prototype.onend = function() {
        if (this._done) return;
        this._done = true;
        this._parser = null;
        this._handleCallback(null);
      };
      DomHandler.prototype._handleCallback = DomHandler.prototype.onerror = function(error) {
        if (typeof this._callback === "function") {
          this._callback(error, this.dom);
        } else {
          if (error) throw error;
        }
      };
      DomHandler.prototype.onclosetag = function() {
        var elem = this._tagStack.pop();
        if (this._options.withEndIndices && elem) {
          elem.endIndex = this._parser.endIndex;
        }
        if (this._elementCB) this._elementCB(elem);
      };
      DomHandler.prototype._createDomElement = function(properties) {
        if (!this._options.withDomLvl1) return properties;
        var element;
        if (properties.type === "tag") {
          element = Object.create(ElementPrototype);
        } else {
          element = Object.create(NodePrototype);
        }
        for (var key in properties) {
          if (properties.hasOwnProperty(key)) {
            element[key] = properties[key];
          }
        }
        return element;
      };
      DomHandler.prototype._addDomElement = function(element) {
        var parent = this._tagStack[this._tagStack.length - 1];
        var siblings = parent ? parent.children : this.dom;
        var previousSibling = siblings[siblings.length - 1];
        element.next = null;
        if (this._options.withStartIndices) {
          element.startIndex = this._parser.startIndex;
        }
        if (this._options.withEndIndices) {
          element.endIndex = this._parser.endIndex;
        }
        if (previousSibling) {
          element.prev = previousSibling;
          previousSibling.next = element;
        } else {
          element.prev = null;
        }
        siblings.push(element);
        element.parent = parent || null;
      };
      DomHandler.prototype.onopentag = function(name, attribs) {
        var properties = {
          type: name === "script" ? ElementType.Script : name === "style" ? ElementType.Style : ElementType.Tag,
          name,
          attribs,
          children: []
        };
        var element = this._createDomElement(properties);
        this._addDomElement(element);
        this._tagStack.push(element);
      };
      DomHandler.prototype.ontext = function(data) {
        var normalize = this._options.normalizeWhitespace || this._options.ignoreWhitespace;
        var lastTag;
        if (!this._tagStack.length && this.dom.length && (lastTag = this.dom[this.dom.length - 1]).type === ElementType.Text) {
          if (normalize) {
            lastTag.data = (lastTag.data + data).replace(re_whitespace, " ");
          } else {
            lastTag.data += data;
          }
        } else {
          if (this._tagStack.length && (lastTag = this._tagStack[this._tagStack.length - 1]) && (lastTag = lastTag.children[lastTag.children.length - 1]) && lastTag.type === ElementType.Text) {
            if (normalize) {
              lastTag.data = (lastTag.data + data).replace(re_whitespace, " ");
            } else {
              lastTag.data += data;
            }
          } else {
            if (normalize) {
              data = data.replace(re_whitespace, " ");
            }
            var element = this._createDomElement({
              data,
              type: ElementType.Text
            });
            this._addDomElement(element);
          }
        }
      };
      DomHandler.prototype.oncomment = function(data) {
        var lastTag = this._tagStack[this._tagStack.length - 1];
        if (lastTag && lastTag.type === ElementType.Comment) {
          lastTag.data += data;
          return;
        }
        var properties = {
          data,
          type: ElementType.Comment
        };
        var element = this._createDomElement(properties);
        this._addDomElement(element);
        this._tagStack.push(element);
      };
      DomHandler.prototype.oncdatastart = function() {
        var properties = {
          children: [{
            data: "",
            type: ElementType.Text
          }],
          type: ElementType.CDATA
        };
        var element = this._createDomElement(properties);
        this._addDomElement(element);
        this._tagStack.push(element);
      };
      DomHandler.prototype.oncommentend = DomHandler.prototype.oncdataend = function() {
        this._tagStack.pop();
      };
      DomHandler.prototype.onprocessinginstruction = function(name, data) {
        var element = this._createDomElement({
          name,
          data,
          type: ElementType.Directive
        });
        this._addDomElement(element);
      };
      module.exports = DomHandler;
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/FeedHandler.js
  var require_FeedHandler = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/FeedHandler.js"(exports, module) {
      var index = require_lib3();
      var DomHandler = index.DomHandler;
      var DomUtils = index.DomUtils;
      function FeedHandler(callback, options) {
        this.init(callback, options);
      }
      require_inherits_browser()(FeedHandler, DomHandler);
      FeedHandler.prototype.init = DomHandler;
      function getElements(what, where) {
        return DomUtils.getElementsByTagName(what, where, true);
      }
      function getOneElement(what, where) {
        return DomUtils.getElementsByTagName(what, where, true, 1)[0];
      }
      function fetch2(what, where, recurse) {
        return DomUtils.getText(
          DomUtils.getElementsByTagName(what, where, recurse, 1)
        ).trim();
      }
      function addConditionally(obj, prop, what, where, recurse) {
        var tmp = fetch2(what, where, recurse);
        if (tmp) obj[prop] = tmp;
      }
      var isValidFeed = function(value) {
        return value === "rss" || value === "feed" || value === "rdf:RDF";
      };
      FeedHandler.prototype.onend = function() {
        var feed = {}, feedRoot = getOneElement(isValidFeed, this.dom), tmp, childs;
        if (feedRoot) {
          if (feedRoot.name === "feed") {
            childs = feedRoot.children;
            feed.type = "atom";
            addConditionally(feed, "id", "id", childs);
            addConditionally(feed, "title", "title", childs);
            if ((tmp = getOneElement("link", childs)) && (tmp = tmp.attribs) && (tmp = tmp.href)) feed.link = tmp;
            addConditionally(feed, "description", "subtitle", childs);
            if (tmp = fetch2("updated", childs)) feed.updated = new Date(tmp);
            addConditionally(feed, "author", "email", childs, true);
            feed.items = getElements("entry", childs).map(function(item) {
              var entry = {}, tmp2;
              item = item.children;
              addConditionally(entry, "id", "id", item);
              addConditionally(entry, "title", "title", item);
              if ((tmp2 = getOneElement("link", item)) && (tmp2 = tmp2.attribs) && (tmp2 = tmp2.href)) entry.link = tmp2;
              if (tmp2 = fetch2("summary", item) || fetch2("content", item)) entry.description = tmp2;
              if (tmp2 = fetch2("updated", item)) entry.pubDate = new Date(tmp2);
              return entry;
            });
          } else {
            childs = getOneElement("channel", feedRoot.children).children;
            feed.type = feedRoot.name.substr(0, 3);
            feed.id = "";
            addConditionally(feed, "title", "title", childs);
            addConditionally(feed, "link", "link", childs);
            addConditionally(feed, "description", "description", childs);
            if (tmp = fetch2("lastBuildDate", childs)) feed.updated = new Date(tmp);
            addConditionally(feed, "author", "managingEditor", childs, true);
            feed.items = getElements("item", feedRoot.children).map(function(item) {
              var entry = {}, tmp2;
              item = item.children;
              addConditionally(entry, "id", "guid", item);
              addConditionally(entry, "title", "title", item);
              addConditionally(entry, "link", "link", item);
              addConditionally(entry, "description", "description", item);
              if (tmp2 = fetch2("pubDate", item)) entry.pubDate = new Date(tmp2);
              return entry;
            });
          }
        }
        this.dom = feed;
        DomHandler.prototype._handleCallback.call(
          this,
          feedRoot ? null : Error("couldn't find root of feed")
        );
      };
      module.exports = FeedHandler;
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/ProxyHandler.js
  var require_ProxyHandler = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/ProxyHandler.js"(exports, module) {
      module.exports = ProxyHandler;
      function ProxyHandler(cbs) {
        this._cbs = cbs || {};
      }
      var EVENTS = require_lib3().EVENTS;
      Object.keys(EVENTS).forEach(function(name) {
        if (EVENTS[name] === 0) {
          name = "on" + name;
          ProxyHandler.prototype[name] = function() {
            if (this._cbs[name]) this._cbs[name]();
          };
        } else if (EVENTS[name] === 1) {
          name = "on" + name;
          ProxyHandler.prototype[name] = function(a) {
            if (this._cbs[name]) this._cbs[name](a);
          };
        } else if (EVENTS[name] === 2) {
          name = "on" + name;
          ProxyHandler.prototype[name] = function(a, b) {
            if (this._cbs[name]) this._cbs[name](a, b);
          };
        } else {
          throw Error("wrong number of arguments");
        }
      });
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/domelementtype/lib/index.js
  var require_lib = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/domelementtype/lib/index.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.Doctype = exports.CDATA = exports.Tag = exports.Style = exports.Script = exports.Comment = exports.Directive = exports.Text = exports.Root = exports.isTag = exports.ElementType = void 0;
      var ElementType;
      (function(ElementType2) {
        ElementType2["Root"] = "root";
        ElementType2["Text"] = "text";
        ElementType2["Directive"] = "directive";
        ElementType2["Comment"] = "comment";
        ElementType2["Script"] = "script";
        ElementType2["Style"] = "style";
        ElementType2["Tag"] = "tag";
        ElementType2["CDATA"] = "cdata";
        ElementType2["Doctype"] = "doctype";
      })(ElementType = exports.ElementType || (exports.ElementType = {}));
      function isTag(elem) {
        return elem.type === ElementType.Tag || elem.type === ElementType.Script || elem.type === ElementType.Style;
      }
      exports.isTag = isTag;
      exports.Root = ElementType.Root;
      exports.Text = ElementType.Text;
      exports.Directive = ElementType.Directive;
      exports.Comment = ElementType.Comment;
      exports.Script = ElementType.Script;
      exports.Style = ElementType.Style;
      exports.Tag = ElementType.Tag;
      exports.CDATA = ElementType.CDATA;
      exports.Doctype = ElementType.Doctype;
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/entities.json
  var require_entities2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/entities.json"(exports, module) {
      module.exports = { Aacute: "\xC1", aacute: "\xE1", Abreve: "\u0102", abreve: "\u0103", ac: "\u223E", acd: "\u223F", acE: "\u223E\u0333", Acirc: "\xC2", acirc: "\xE2", acute: "\xB4", Acy: "\u0410", acy: "\u0430", AElig: "\xC6", aelig: "\xE6", af: "\u2061", Afr: "\u{1D504}", afr: "\u{1D51E}", Agrave: "\xC0", agrave: "\xE0", alefsym: "\u2135", aleph: "\u2135", Alpha: "\u0391", alpha: "\u03B1", Amacr: "\u0100", amacr: "\u0101", amalg: "\u2A3F", amp: "&", AMP: "&", andand: "\u2A55", And: "\u2A53", and: "\u2227", andd: "\u2A5C", andslope: "\u2A58", andv: "\u2A5A", ang: "\u2220", ange: "\u29A4", angle: "\u2220", angmsdaa: "\u29A8", angmsdab: "\u29A9", angmsdac: "\u29AA", angmsdad: "\u29AB", angmsdae: "\u29AC", angmsdaf: "\u29AD", angmsdag: "\u29AE", angmsdah: "\u29AF", angmsd: "\u2221", angrt: "\u221F", angrtvb: "\u22BE", angrtvbd: "\u299D", angsph: "\u2222", angst: "\xC5", angzarr: "\u237C", Aogon: "\u0104", aogon: "\u0105", Aopf: "\u{1D538}", aopf: "\u{1D552}", apacir: "\u2A6F", ap: "\u2248", apE: "\u2A70", ape: "\u224A", apid: "\u224B", apos: "'", ApplyFunction: "\u2061", approx: "\u2248", approxeq: "\u224A", Aring: "\xC5", aring: "\xE5", Ascr: "\u{1D49C}", ascr: "\u{1D4B6}", Assign: "\u2254", ast: "*", asymp: "\u2248", asympeq: "\u224D", Atilde: "\xC3", atilde: "\xE3", Auml: "\xC4", auml: "\xE4", awconint: "\u2233", awint: "\u2A11", backcong: "\u224C", backepsilon: "\u03F6", backprime: "\u2035", backsim: "\u223D", backsimeq: "\u22CD", Backslash: "\u2216", Barv: "\u2AE7", barvee: "\u22BD", barwed: "\u2305", Barwed: "\u2306", barwedge: "\u2305", bbrk: "\u23B5", bbrktbrk: "\u23B6", bcong: "\u224C", Bcy: "\u0411", bcy: "\u0431", bdquo: "\u201E", becaus: "\u2235", because: "\u2235", Because: "\u2235", bemptyv: "\u29B0", bepsi: "\u03F6", bernou: "\u212C", Bernoullis: "\u212C", Beta: "\u0392", beta: "\u03B2", beth: "\u2136", between: "\u226C", Bfr: "\u{1D505}", bfr: "\u{1D51F}", bigcap: "\u22C2", bigcirc: "\u25EF", bigcup: "\u22C3", bigodot: "\u2A00", bigoplus: "\u2A01", bigotimes: "\u2A02", bigsqcup: "\u2A06", bigstar: "\u2605", bigtriangledown: "\u25BD", bigtriangleup: "\u25B3", biguplus: "\u2A04", bigvee: "\u22C1", bigwedge: "\u22C0", bkarow: "\u290D", blacklozenge: "\u29EB", blacksquare: "\u25AA", blacktriangle: "\u25B4", blacktriangledown: "\u25BE", blacktriangleleft: "\u25C2", blacktriangleright: "\u25B8", blank: "\u2423", blk12: "\u2592", blk14: "\u2591", blk34: "\u2593", block: "\u2588", bne: "=\u20E5", bnequiv: "\u2261\u20E5", bNot: "\u2AED", bnot: "\u2310", Bopf: "\u{1D539}", bopf: "\u{1D553}", bot: "\u22A5", bottom: "\u22A5", bowtie: "\u22C8", boxbox: "\u29C9", boxdl: "\u2510", boxdL: "\u2555", boxDl: "\u2556", boxDL: "\u2557", boxdr: "\u250C", boxdR: "\u2552", boxDr: "\u2553", boxDR: "\u2554", boxh: "\u2500", boxH: "\u2550", boxhd: "\u252C", boxHd: "\u2564", boxhD: "\u2565", boxHD: "\u2566", boxhu: "\u2534", boxHu: "\u2567", boxhU: "\u2568", boxHU: "\u2569", boxminus: "\u229F", boxplus: "\u229E", boxtimes: "\u22A0", boxul: "\u2518", boxuL: "\u255B", boxUl: "\u255C", boxUL: "\u255D", boxur: "\u2514", boxuR: "\u2558", boxUr: "\u2559", boxUR: "\u255A", boxv: "\u2502", boxV: "\u2551", boxvh: "\u253C", boxvH: "\u256A", boxVh: "\u256B", boxVH: "\u256C", boxvl: "\u2524", boxvL: "\u2561", boxVl: "\u2562", boxVL: "\u2563", boxvr: "\u251C", boxvR: "\u255E", boxVr: "\u255F", boxVR: "\u2560", bprime: "\u2035", breve: "\u02D8", Breve: "\u02D8", brvbar: "\xA6", bscr: "\u{1D4B7}", Bscr: "\u212C", bsemi: "\u204F", bsim: "\u223D", bsime: "\u22CD", bsolb: "\u29C5", bsol: "\\", bsolhsub: "\u27C8", bull: "\u2022", bullet: "\u2022", bump: "\u224E", bumpE: "\u2AAE", bumpe: "\u224F", Bumpeq: "\u224E", bumpeq: "\u224F", Cacute: "\u0106", cacute: "\u0107", capand: "\u2A44", capbrcup: "\u2A49", capcap: "\u2A4B", cap: "\u2229", Cap: "\u22D2", capcup: "\u2A47", capdot: "\u2A40", CapitalDifferentialD: "\u2145", caps: "\u2229\uFE00", caret: "\u2041", caron: "\u02C7", Cayleys: "\u212D", ccaps: "\u2A4D", Ccaron: "\u010C", ccaron: "\u010D", Ccedil: "\xC7", ccedil: "\xE7", Ccirc: "\u0108", ccirc: "\u0109", Cconint: "\u2230", ccups: "\u2A4C", ccupssm: "\u2A50", Cdot: "\u010A", cdot: "\u010B", cedil: "\xB8", Cedilla: "\xB8", cemptyv: "\u29B2", cent: "\xA2", centerdot: "\xB7", CenterDot: "\xB7", cfr: "\u{1D520}", Cfr: "\u212D", CHcy: "\u0427", chcy: "\u0447", check: "\u2713", checkmark: "\u2713", Chi: "\u03A7", chi: "\u03C7", circ: "\u02C6", circeq: "\u2257", circlearrowleft: "\u21BA", circlearrowright: "\u21BB", circledast: "\u229B", circledcirc: "\u229A", circleddash: "\u229D", CircleDot: "\u2299", circledR: "\xAE", circledS: "\u24C8", CircleMinus: "\u2296", CirclePlus: "\u2295", CircleTimes: "\u2297", cir: "\u25CB", cirE: "\u29C3", cire: "\u2257", cirfnint: "\u2A10", cirmid: "\u2AEF", cirscir: "\u29C2", ClockwiseContourIntegral: "\u2232", CloseCurlyDoubleQuote: "\u201D", CloseCurlyQuote: "\u2019", clubs: "\u2663", clubsuit: "\u2663", colon: ":", Colon: "\u2237", Colone: "\u2A74", colone: "\u2254", coloneq: "\u2254", comma: ",", commat: "@", comp: "\u2201", compfn: "\u2218", complement: "\u2201", complexes: "\u2102", cong: "\u2245", congdot: "\u2A6D", Congruent: "\u2261", conint: "\u222E", Conint: "\u222F", ContourIntegral: "\u222E", copf: "\u{1D554}", Copf: "\u2102", coprod: "\u2210", Coproduct: "\u2210", copy: "\xA9", COPY: "\xA9", copysr: "\u2117", CounterClockwiseContourIntegral: "\u2233", crarr: "\u21B5", cross: "\u2717", Cross: "\u2A2F", Cscr: "\u{1D49E}", cscr: "\u{1D4B8}", csub: "\u2ACF", csube: "\u2AD1", csup: "\u2AD0", csupe: "\u2AD2", ctdot: "\u22EF", cudarrl: "\u2938", cudarrr: "\u2935", cuepr: "\u22DE", cuesc: "\u22DF", cularr: "\u21B6", cularrp: "\u293D", cupbrcap: "\u2A48", cupcap: "\u2A46", CupCap: "\u224D", cup: "\u222A", Cup: "\u22D3", cupcup: "\u2A4A", cupdot: "\u228D", cupor: "\u2A45", cups: "\u222A\uFE00", curarr: "\u21B7", curarrm: "\u293C", curlyeqprec: "\u22DE", curlyeqsucc: "\u22DF", curlyvee: "\u22CE", curlywedge: "\u22CF", curren: "\xA4", curvearrowleft: "\u21B6", curvearrowright: "\u21B7", cuvee: "\u22CE", cuwed: "\u22CF", cwconint: "\u2232", cwint: "\u2231", cylcty: "\u232D", dagger: "\u2020", Dagger: "\u2021", daleth: "\u2138", darr: "\u2193", Darr: "\u21A1", dArr: "\u21D3", dash: "\u2010", Dashv: "\u2AE4", dashv: "\u22A3", dbkarow: "\u290F", dblac: "\u02DD", Dcaron: "\u010E", dcaron: "\u010F", Dcy: "\u0414", dcy: "\u0434", ddagger: "\u2021", ddarr: "\u21CA", DD: "\u2145", dd: "\u2146", DDotrahd: "\u2911", ddotseq: "\u2A77", deg: "\xB0", Del: "\u2207", Delta: "\u0394", delta: "\u03B4", demptyv: "\u29B1", dfisht: "\u297F", Dfr: "\u{1D507}", dfr: "\u{1D521}", dHar: "\u2965", dharl: "\u21C3", dharr: "\u21C2", DiacriticalAcute: "\xB4", DiacriticalDot: "\u02D9", DiacriticalDoubleAcute: "\u02DD", DiacriticalGrave: "`", DiacriticalTilde: "\u02DC", diam: "\u22C4", diamond: "\u22C4", Diamond: "\u22C4", diamondsuit: "\u2666", diams: "\u2666", die: "\xA8", DifferentialD: "\u2146", digamma: "\u03DD", disin: "\u22F2", div: "\xF7", divide: "\xF7", divideontimes: "\u22C7", divonx: "\u22C7", DJcy: "\u0402", djcy: "\u0452", dlcorn: "\u231E", dlcrop: "\u230D", dollar: "$", Dopf: "\u{1D53B}", dopf: "\u{1D555}", Dot: "\xA8", dot: "\u02D9", DotDot: "\u20DC", doteq: "\u2250", doteqdot: "\u2251", DotEqual: "\u2250", dotminus: "\u2238", dotplus: "\u2214", dotsquare: "\u22A1", doublebarwedge: "\u2306", DoubleContourIntegral: "\u222F", DoubleDot: "\xA8", DoubleDownArrow: "\u21D3", DoubleLeftArrow: "\u21D0", DoubleLeftRightArrow: "\u21D4", DoubleLeftTee: "\u2AE4", DoubleLongLeftArrow: "\u27F8", DoubleLongLeftRightArrow: "\u27FA", DoubleLongRightArrow: "\u27F9", DoubleRightArrow: "\u21D2", DoubleRightTee: "\u22A8", DoubleUpArrow: "\u21D1", DoubleUpDownArrow: "\u21D5", DoubleVerticalBar: "\u2225", DownArrowBar: "\u2913", downarrow: "\u2193", DownArrow: "\u2193", Downarrow: "\u21D3", DownArrowUpArrow: "\u21F5", DownBreve: "\u0311", downdownarrows: "\u21CA", downharpoonleft: "\u21C3", downharpoonright: "\u21C2", DownLeftRightVector: "\u2950", DownLeftTeeVector: "\u295E", DownLeftVectorBar: "\u2956", DownLeftVector: "\u21BD", DownRightTeeVector: "\u295F", DownRightVectorBar: "\u2957", DownRightVector: "\u21C1", DownTeeArrow: "\u21A7", DownTee: "\u22A4", drbkarow: "\u2910", drcorn: "\u231F", drcrop: "\u230C", Dscr: "\u{1D49F}", dscr: "\u{1D4B9}", DScy: "\u0405", dscy: "\u0455", dsol: "\u29F6", Dstrok: "\u0110", dstrok: "\u0111", dtdot: "\u22F1", dtri: "\u25BF", dtrif: "\u25BE", duarr: "\u21F5", duhar: "\u296F", dwangle: "\u29A6", DZcy: "\u040F", dzcy: "\u045F", dzigrarr: "\u27FF", Eacute: "\xC9", eacute: "\xE9", easter: "\u2A6E", Ecaron: "\u011A", ecaron: "\u011B", Ecirc: "\xCA", ecirc: "\xEA", ecir: "\u2256", ecolon: "\u2255", Ecy: "\u042D", ecy: "\u044D", eDDot: "\u2A77", Edot: "\u0116", edot: "\u0117", eDot: "\u2251", ee: "\u2147", efDot: "\u2252", Efr: "\u{1D508}", efr: "\u{1D522}", eg: "\u2A9A", Egrave: "\xC8", egrave: "\xE8", egs: "\u2A96", egsdot: "\u2A98", el: "\u2A99", Element: "\u2208", elinters: "\u23E7", ell: "\u2113", els: "\u2A95", elsdot: "\u2A97", Emacr: "\u0112", emacr: "\u0113", empty: "\u2205", emptyset: "\u2205", EmptySmallSquare: "\u25FB", emptyv: "\u2205", EmptyVerySmallSquare: "\u25AB", emsp13: "\u2004", emsp14: "\u2005", emsp: "\u2003", ENG: "\u014A", eng: "\u014B", ensp: "\u2002", Eogon: "\u0118", eogon: "\u0119", Eopf: "\u{1D53C}", eopf: "\u{1D556}", epar: "\u22D5", eparsl: "\u29E3", eplus: "\u2A71", epsi: "\u03B5", Epsilon: "\u0395", epsilon: "\u03B5", epsiv: "\u03F5", eqcirc: "\u2256", eqcolon: "\u2255", eqsim: "\u2242", eqslantgtr: "\u2A96", eqslantless: "\u2A95", Equal: "\u2A75", equals: "=", EqualTilde: "\u2242", equest: "\u225F", Equilibrium: "\u21CC", equiv: "\u2261", equivDD: "\u2A78", eqvparsl: "\u29E5", erarr: "\u2971", erDot: "\u2253", escr: "\u212F", Escr: "\u2130", esdot: "\u2250", Esim: "\u2A73", esim: "\u2242", Eta: "\u0397", eta: "\u03B7", ETH: "\xD0", eth: "\xF0", Euml: "\xCB", euml: "\xEB", euro: "\u20AC", excl: "!", exist: "\u2203", Exists: "\u2203", expectation: "\u2130", exponentiale: "\u2147", ExponentialE: "\u2147", fallingdotseq: "\u2252", Fcy: "\u0424", fcy: "\u0444", female: "\u2640", ffilig: "\uFB03", fflig: "\uFB00", ffllig: "\uFB04", Ffr: "\u{1D509}", ffr: "\u{1D523}", filig: "\uFB01", FilledSmallSquare: "\u25FC", FilledVerySmallSquare: "\u25AA", fjlig: "fj", flat: "\u266D", fllig: "\uFB02", fltns: "\u25B1", fnof: "\u0192", Fopf: "\u{1D53D}", fopf: "\u{1D557}", forall: "\u2200", ForAll: "\u2200", fork: "\u22D4", forkv: "\u2AD9", Fouriertrf: "\u2131", fpartint: "\u2A0D", frac12: "\xBD", frac13: "\u2153", frac14: "\xBC", frac15: "\u2155", frac16: "\u2159", frac18: "\u215B", frac23: "\u2154", frac25: "\u2156", frac34: "\xBE", frac35: "\u2157", frac38: "\u215C", frac45: "\u2158", frac56: "\u215A", frac58: "\u215D", frac78: "\u215E", frasl: "\u2044", frown: "\u2322", fscr: "\u{1D4BB}", Fscr: "\u2131", gacute: "\u01F5", Gamma: "\u0393", gamma: "\u03B3", Gammad: "\u03DC", gammad: "\u03DD", gap: "\u2A86", Gbreve: "\u011E", gbreve: "\u011F", Gcedil: "\u0122", Gcirc: "\u011C", gcirc: "\u011D", Gcy: "\u0413", gcy: "\u0433", Gdot: "\u0120", gdot: "\u0121", ge: "\u2265", gE: "\u2267", gEl: "\u2A8C", gel: "\u22DB", geq: "\u2265", geqq: "\u2267", geqslant: "\u2A7E", gescc: "\u2AA9", ges: "\u2A7E", gesdot: "\u2A80", gesdoto: "\u2A82", gesdotol: "\u2A84", gesl: "\u22DB\uFE00", gesles: "\u2A94", Gfr: "\u{1D50A}", gfr: "\u{1D524}", gg: "\u226B", Gg: "\u22D9", ggg: "\u22D9", gimel: "\u2137", GJcy: "\u0403", gjcy: "\u0453", gla: "\u2AA5", gl: "\u2277", glE: "\u2A92", glj: "\u2AA4", gnap: "\u2A8A", gnapprox: "\u2A8A", gne: "\u2A88", gnE: "\u2269", gneq: "\u2A88", gneqq: "\u2269", gnsim: "\u22E7", Gopf: "\u{1D53E}", gopf: "\u{1D558}", grave: "`", GreaterEqual: "\u2265", GreaterEqualLess: "\u22DB", GreaterFullEqual: "\u2267", GreaterGreater: "\u2AA2", GreaterLess: "\u2277", GreaterSlantEqual: "\u2A7E", GreaterTilde: "\u2273", Gscr: "\u{1D4A2}", gscr: "\u210A", gsim: "\u2273", gsime: "\u2A8E", gsiml: "\u2A90", gtcc: "\u2AA7", gtcir: "\u2A7A", gt: ">", GT: ">", Gt: "\u226B", gtdot: "\u22D7", gtlPar: "\u2995", gtquest: "\u2A7C", gtrapprox: "\u2A86", gtrarr: "\u2978", gtrdot: "\u22D7", gtreqless: "\u22DB", gtreqqless: "\u2A8C", gtrless: "\u2277", gtrsim: "\u2273", gvertneqq: "\u2269\uFE00", gvnE: "\u2269\uFE00", Hacek: "\u02C7", hairsp: "\u200A", half: "\xBD", hamilt: "\u210B", HARDcy: "\u042A", hardcy: "\u044A", harrcir: "\u2948", harr: "\u2194", hArr: "\u21D4", harrw: "\u21AD", Hat: "^", hbar: "\u210F", Hcirc: "\u0124", hcirc: "\u0125", hearts: "\u2665", heartsuit: "\u2665", hellip: "\u2026", hercon: "\u22B9", hfr: "\u{1D525}", Hfr: "\u210C", HilbertSpace: "\u210B", hksearow: "\u2925", hkswarow: "\u2926", hoarr: "\u21FF", homtht: "\u223B", hookleftarrow: "\u21A9", hookrightarrow: "\u21AA", hopf: "\u{1D559}", Hopf: "\u210D", horbar: "\u2015", HorizontalLine: "\u2500", hscr: "\u{1D4BD}", Hscr: "\u210B", hslash: "\u210F", Hstrok: "\u0126", hstrok: "\u0127", HumpDownHump: "\u224E", HumpEqual: "\u224F", hybull: "\u2043", hyphen: "\u2010", Iacute: "\xCD", iacute: "\xED", ic: "\u2063", Icirc: "\xCE", icirc: "\xEE", Icy: "\u0418", icy: "\u0438", Idot: "\u0130", IEcy: "\u0415", iecy: "\u0435", iexcl: "\xA1", iff: "\u21D4", ifr: "\u{1D526}", Ifr: "\u2111", Igrave: "\xCC", igrave: "\xEC", ii: "\u2148", iiiint: "\u2A0C", iiint: "\u222D", iinfin: "\u29DC", iiota: "\u2129", IJlig: "\u0132", ijlig: "\u0133", Imacr: "\u012A", imacr: "\u012B", image: "\u2111", ImaginaryI: "\u2148", imagline: "\u2110", imagpart: "\u2111", imath: "\u0131", Im: "\u2111", imof: "\u22B7", imped: "\u01B5", Implies: "\u21D2", incare: "\u2105", in: "\u2208", infin: "\u221E", infintie: "\u29DD", inodot: "\u0131", intcal: "\u22BA", int: "\u222B", Int: "\u222C", integers: "\u2124", Integral: "\u222B", intercal: "\u22BA", Intersection: "\u22C2", intlarhk: "\u2A17", intprod: "\u2A3C", InvisibleComma: "\u2063", InvisibleTimes: "\u2062", IOcy: "\u0401", iocy: "\u0451", Iogon: "\u012E", iogon: "\u012F", Iopf: "\u{1D540}", iopf: "\u{1D55A}", Iota: "\u0399", iota: "\u03B9", iprod: "\u2A3C", iquest: "\xBF", iscr: "\u{1D4BE}", Iscr: "\u2110", isin: "\u2208", isindot: "\u22F5", isinE: "\u22F9", isins: "\u22F4", isinsv: "\u22F3", isinv: "\u2208", it: "\u2062", Itilde: "\u0128", itilde: "\u0129", Iukcy: "\u0406", iukcy: "\u0456", Iuml: "\xCF", iuml: "\xEF", Jcirc: "\u0134", jcirc: "\u0135", Jcy: "\u0419", jcy: "\u0439", Jfr: "\u{1D50D}", jfr: "\u{1D527}", jmath: "\u0237", Jopf: "\u{1D541}", jopf: "\u{1D55B}", Jscr: "\u{1D4A5}", jscr: "\u{1D4BF}", Jsercy: "\u0408", jsercy: "\u0458", Jukcy: "\u0404", jukcy: "\u0454", Kappa: "\u039A", kappa: "\u03BA", kappav: "\u03F0", Kcedil: "\u0136", kcedil: "\u0137", Kcy: "\u041A", kcy: "\u043A", Kfr: "\u{1D50E}", kfr: "\u{1D528}", kgreen: "\u0138", KHcy: "\u0425", khcy: "\u0445", KJcy: "\u040C", kjcy: "\u045C", Kopf: "\u{1D542}", kopf: "\u{1D55C}", Kscr: "\u{1D4A6}", kscr: "\u{1D4C0}", lAarr: "\u21DA", Lacute: "\u0139", lacute: "\u013A", laemptyv: "\u29B4", lagran: "\u2112", Lambda: "\u039B", lambda: "\u03BB", lang: "\u27E8", Lang: "\u27EA", langd: "\u2991", langle: "\u27E8", lap: "\u2A85", Laplacetrf: "\u2112", laquo: "\xAB", larrb: "\u21E4", larrbfs: "\u291F", larr: "\u2190", Larr: "\u219E", lArr: "\u21D0", larrfs: "\u291D", larrhk: "\u21A9", larrlp: "\u21AB", larrpl: "\u2939", larrsim: "\u2973", larrtl: "\u21A2", latail: "\u2919", lAtail: "\u291B", lat: "\u2AAB", late: "\u2AAD", lates: "\u2AAD\uFE00", lbarr: "\u290C", lBarr: "\u290E", lbbrk: "\u2772", lbrace: "{", lbrack: "[", lbrke: "\u298B", lbrksld: "\u298F", lbrkslu: "\u298D", Lcaron: "\u013D", lcaron: "\u013E", Lcedil: "\u013B", lcedil: "\u013C", lceil: "\u2308", lcub: "{", Lcy: "\u041B", lcy: "\u043B", ldca: "\u2936", ldquo: "\u201C", ldquor: "\u201E", ldrdhar: "\u2967", ldrushar: "\u294B", ldsh: "\u21B2", le: "\u2264", lE: "\u2266", LeftAngleBracket: "\u27E8", LeftArrowBar: "\u21E4", leftarrow: "\u2190", LeftArrow: "\u2190", Leftarrow: "\u21D0", LeftArrowRightArrow: "\u21C6", leftarrowtail: "\u21A2", LeftCeiling: "\u2308", LeftDoubleBracket: "\u27E6", LeftDownTeeVector: "\u2961", LeftDownVectorBar: "\u2959", LeftDownVector: "\u21C3", LeftFloor: "\u230A", leftharpoondown: "\u21BD", leftharpoonup: "\u21BC", leftleftarrows: "\u21C7", leftrightarrow: "\u2194", LeftRightArrow: "\u2194", Leftrightarrow: "\u21D4", leftrightarrows: "\u21C6", leftrightharpoons: "\u21CB", leftrightsquigarrow: "\u21AD", LeftRightVector: "\u294E", LeftTeeArrow: "\u21A4", LeftTee: "\u22A3", LeftTeeVector: "\u295A", leftthreetimes: "\u22CB", LeftTriangleBar: "\u29CF", LeftTriangle: "\u22B2", LeftTriangleEqual: "\u22B4", LeftUpDownVector: "\u2951", LeftUpTeeVector: "\u2960", LeftUpVectorBar: "\u2958", LeftUpVector: "\u21BF", LeftVectorBar: "\u2952", LeftVector: "\u21BC", lEg: "\u2A8B", leg: "\u22DA", leq: "\u2264", leqq: "\u2266", leqslant: "\u2A7D", lescc: "\u2AA8", les: "\u2A7D", lesdot: "\u2A7F", lesdoto: "\u2A81", lesdotor: "\u2A83", lesg: "\u22DA\uFE00", lesges: "\u2A93", lessapprox: "\u2A85", lessdot: "\u22D6", lesseqgtr: "\u22DA", lesseqqgtr: "\u2A8B", LessEqualGreater: "\u22DA", LessFullEqual: "\u2266", LessGreater: "\u2276", lessgtr: "\u2276", LessLess: "\u2AA1", lesssim: "\u2272", LessSlantEqual: "\u2A7D", LessTilde: "\u2272", lfisht: "\u297C", lfloor: "\u230A", Lfr: "\u{1D50F}", lfr: "\u{1D529}", lg: "\u2276", lgE: "\u2A91", lHar: "\u2962", lhard: "\u21BD", lharu: "\u21BC", lharul: "\u296A", lhblk: "\u2584", LJcy: "\u0409", ljcy: "\u0459", llarr: "\u21C7", ll: "\u226A", Ll: "\u22D8", llcorner: "\u231E", Lleftarrow: "\u21DA", llhard: "\u296B", lltri: "\u25FA", Lmidot: "\u013F", lmidot: "\u0140", lmoustache: "\u23B0", lmoust: "\u23B0", lnap: "\u2A89", lnapprox: "\u2A89", lne: "\u2A87", lnE: "\u2268", lneq: "\u2A87", lneqq: "\u2268", lnsim: "\u22E6", loang: "\u27EC", loarr: "\u21FD", lobrk: "\u27E6", longleftarrow: "\u27F5", LongLeftArrow: "\u27F5", Longleftarrow: "\u27F8", longleftrightarrow: "\u27F7", LongLeftRightArrow: "\u27F7", Longleftrightarrow: "\u27FA", longmapsto: "\u27FC", longrightarrow: "\u27F6", LongRightArrow: "\u27F6", Longrightarrow: "\u27F9", looparrowleft: "\u21AB", looparrowright: "\u21AC", lopar: "\u2985", Lopf: "\u{1D543}", lopf: "\u{1D55D}", loplus: "\u2A2D", lotimes: "\u2A34", lowast: "\u2217", lowbar: "_", LowerLeftArrow: "\u2199", LowerRightArrow: "\u2198", loz: "\u25CA", lozenge: "\u25CA", lozf: "\u29EB", lpar: "(", lparlt: "\u2993", lrarr: "\u21C6", lrcorner: "\u231F", lrhar: "\u21CB", lrhard: "\u296D", lrm: "\u200E", lrtri: "\u22BF", lsaquo: "\u2039", lscr: "\u{1D4C1}", Lscr: "\u2112", lsh: "\u21B0", Lsh: "\u21B0", lsim: "\u2272", lsime: "\u2A8D", lsimg: "\u2A8F", lsqb: "[", lsquo: "\u2018", lsquor: "\u201A", Lstrok: "\u0141", lstrok: "\u0142", ltcc: "\u2AA6", ltcir: "\u2A79", lt: "<", LT: "<", Lt: "\u226A", ltdot: "\u22D6", lthree: "\u22CB", ltimes: "\u22C9", ltlarr: "\u2976", ltquest: "\u2A7B", ltri: "\u25C3", ltrie: "\u22B4", ltrif: "\u25C2", ltrPar: "\u2996", lurdshar: "\u294A", luruhar: "\u2966", lvertneqq: "\u2268\uFE00", lvnE: "\u2268\uFE00", macr: "\xAF", male: "\u2642", malt: "\u2720", maltese: "\u2720", Map: "\u2905", map: "\u21A6", mapsto: "\u21A6", mapstodown: "\u21A7", mapstoleft: "\u21A4", mapstoup: "\u21A5", marker: "\u25AE", mcomma: "\u2A29", Mcy: "\u041C", mcy: "\u043C", mdash: "\u2014", mDDot: "\u223A", measuredangle: "\u2221", MediumSpace: "\u205F", Mellintrf: "\u2133", Mfr: "\u{1D510}", mfr: "\u{1D52A}", mho: "\u2127", micro: "\xB5", midast: "*", midcir: "\u2AF0", mid: "\u2223", middot: "\xB7", minusb: "\u229F", minus: "\u2212", minusd: "\u2238", minusdu: "\u2A2A", MinusPlus: "\u2213", mlcp: "\u2ADB", mldr: "\u2026", mnplus: "\u2213", models: "\u22A7", Mopf: "\u{1D544}", mopf: "\u{1D55E}", mp: "\u2213", mscr: "\u{1D4C2}", Mscr: "\u2133", mstpos: "\u223E", Mu: "\u039C", mu: "\u03BC", multimap: "\u22B8", mumap: "\u22B8", nabla: "\u2207", Nacute: "\u0143", nacute: "\u0144", nang: "\u2220\u20D2", nap: "\u2249", napE: "\u2A70\u0338", napid: "\u224B\u0338", napos: "\u0149", napprox: "\u2249", natural: "\u266E", naturals: "\u2115", natur: "\u266E", nbsp: "\xA0", nbump: "\u224E\u0338", nbumpe: "\u224F\u0338", ncap: "\u2A43", Ncaron: "\u0147", ncaron: "\u0148", Ncedil: "\u0145", ncedil: "\u0146", ncong: "\u2247", ncongdot: "\u2A6D\u0338", ncup: "\u2A42", Ncy: "\u041D", ncy: "\u043D", ndash: "\u2013", nearhk: "\u2924", nearr: "\u2197", neArr: "\u21D7", nearrow: "\u2197", ne: "\u2260", nedot: "\u2250\u0338", NegativeMediumSpace: "\u200B", NegativeThickSpace: "\u200B", NegativeThinSpace: "\u200B", NegativeVeryThinSpace: "\u200B", nequiv: "\u2262", nesear: "\u2928", nesim: "\u2242\u0338", NestedGreaterGreater: "\u226B", NestedLessLess: "\u226A", NewLine: "\n", nexist: "\u2204", nexists: "\u2204", Nfr: "\u{1D511}", nfr: "\u{1D52B}", ngE: "\u2267\u0338", nge: "\u2271", ngeq: "\u2271", ngeqq: "\u2267\u0338", ngeqslant: "\u2A7E\u0338", nges: "\u2A7E\u0338", nGg: "\u22D9\u0338", ngsim: "\u2275", nGt: "\u226B\u20D2", ngt: "\u226F", ngtr: "\u226F", nGtv: "\u226B\u0338", nharr: "\u21AE", nhArr: "\u21CE", nhpar: "\u2AF2", ni: "\u220B", nis: "\u22FC", nisd: "\u22FA", niv: "\u220B", NJcy: "\u040A", njcy: "\u045A", nlarr: "\u219A", nlArr: "\u21CD", nldr: "\u2025", nlE: "\u2266\u0338", nle: "\u2270", nleftarrow: "\u219A", nLeftarrow: "\u21CD", nleftrightarrow: "\u21AE", nLeftrightarrow: "\u21CE", nleq: "\u2270", nleqq: "\u2266\u0338", nleqslant: "\u2A7D\u0338", nles: "\u2A7D\u0338", nless: "\u226E", nLl: "\u22D8\u0338", nlsim: "\u2274", nLt: "\u226A\u20D2", nlt: "\u226E", nltri: "\u22EA", nltrie: "\u22EC", nLtv: "\u226A\u0338", nmid: "\u2224", NoBreak: "\u2060", NonBreakingSpace: "\xA0", nopf: "\u{1D55F}", Nopf: "\u2115", Not: "\u2AEC", not: "\xAC", NotCongruent: "\u2262", NotCupCap: "\u226D", NotDoubleVerticalBar: "\u2226", NotElement: "\u2209", NotEqual: "\u2260", NotEqualTilde: "\u2242\u0338", NotExists: "\u2204", NotGreater: "\u226F", NotGreaterEqual: "\u2271", NotGreaterFullEqual: "\u2267\u0338", NotGreaterGreater: "\u226B\u0338", NotGreaterLess: "\u2279", NotGreaterSlantEqual: "\u2A7E\u0338", NotGreaterTilde: "\u2275", NotHumpDownHump: "\u224E\u0338", NotHumpEqual: "\u224F\u0338", notin: "\u2209", notindot: "\u22F5\u0338", notinE: "\u22F9\u0338", notinva: "\u2209", notinvb: "\u22F7", notinvc: "\u22F6", NotLeftTriangleBar: "\u29CF\u0338", NotLeftTriangle: "\u22EA", NotLeftTriangleEqual: "\u22EC", NotLess: "\u226E", NotLessEqual: "\u2270", NotLessGreater: "\u2278", NotLessLess: "\u226A\u0338", NotLessSlantEqual: "\u2A7D\u0338", NotLessTilde: "\u2274", NotNestedGreaterGreater: "\u2AA2\u0338", NotNestedLessLess: "\u2AA1\u0338", notni: "\u220C", notniva: "\u220C", notnivb: "\u22FE", notnivc: "\u22FD", NotPrecedes: "\u2280", NotPrecedesEqual: "\u2AAF\u0338", NotPrecedesSlantEqual: "\u22E0", NotReverseElement: "\u220C", NotRightTriangleBar: "\u29D0\u0338", NotRightTriangle: "\u22EB", NotRightTriangleEqual: "\u22ED", NotSquareSubset: "\u228F\u0338", NotSquareSubsetEqual: "\u22E2", NotSquareSuperset: "\u2290\u0338", NotSquareSupersetEqual: "\u22E3", NotSubset: "\u2282\u20D2", NotSubsetEqual: "\u2288", NotSucceeds: "\u2281", NotSucceedsEqual: "\u2AB0\u0338", NotSucceedsSlantEqual: "\u22E1", NotSucceedsTilde: "\u227F\u0338", NotSuperset: "\u2283\u20D2", NotSupersetEqual: "\u2289", NotTilde: "\u2241", NotTildeEqual: "\u2244", NotTildeFullEqual: "\u2247", NotTildeTilde: "\u2249", NotVerticalBar: "\u2224", nparallel: "\u2226", npar: "\u2226", nparsl: "\u2AFD\u20E5", npart: "\u2202\u0338", npolint: "\u2A14", npr: "\u2280", nprcue: "\u22E0", nprec: "\u2280", npreceq: "\u2AAF\u0338", npre: "\u2AAF\u0338", nrarrc: "\u2933\u0338", nrarr: "\u219B", nrArr: "\u21CF", nrarrw: "\u219D\u0338", nrightarrow: "\u219B", nRightarrow: "\u21CF", nrtri: "\u22EB", nrtrie: "\u22ED", nsc: "\u2281", nsccue: "\u22E1", nsce: "\u2AB0\u0338", Nscr: "\u{1D4A9}", nscr: "\u{1D4C3}", nshortmid: "\u2224", nshortparallel: "\u2226", nsim: "\u2241", nsime: "\u2244", nsimeq: "\u2244", nsmid: "\u2224", nspar: "\u2226", nsqsube: "\u22E2", nsqsupe: "\u22E3", nsub: "\u2284", nsubE: "\u2AC5\u0338", nsube: "\u2288", nsubset: "\u2282\u20D2", nsubseteq: "\u2288", nsubseteqq: "\u2AC5\u0338", nsucc: "\u2281", nsucceq: "\u2AB0\u0338", nsup: "\u2285", nsupE: "\u2AC6\u0338", nsupe: "\u2289", nsupset: "\u2283\u20D2", nsupseteq: "\u2289", nsupseteqq: "\u2AC6\u0338", ntgl: "\u2279", Ntilde: "\xD1", ntilde: "\xF1", ntlg: "\u2278", ntriangleleft: "\u22EA", ntrianglelefteq: "\u22EC", ntriangleright: "\u22EB", ntrianglerighteq: "\u22ED", Nu: "\u039D", nu: "\u03BD", num: "#", numero: "\u2116", numsp: "\u2007", nvap: "\u224D\u20D2", nvdash: "\u22AC", nvDash: "\u22AD", nVdash: "\u22AE", nVDash: "\u22AF", nvge: "\u2265\u20D2", nvgt: ">\u20D2", nvHarr: "\u2904", nvinfin: "\u29DE", nvlArr: "\u2902", nvle: "\u2264\u20D2", nvlt: "<\u20D2", nvltrie: "\u22B4\u20D2", nvrArr: "\u2903", nvrtrie: "\u22B5\u20D2", nvsim: "\u223C\u20D2", nwarhk: "\u2923", nwarr: "\u2196", nwArr: "\u21D6", nwarrow: "\u2196", nwnear: "\u2927", Oacute: "\xD3", oacute: "\xF3", oast: "\u229B", Ocirc: "\xD4", ocirc: "\xF4", ocir: "\u229A", Ocy: "\u041E", ocy: "\u043E", odash: "\u229D", Odblac: "\u0150", odblac: "\u0151", odiv: "\u2A38", odot: "\u2299", odsold: "\u29BC", OElig: "\u0152", oelig: "\u0153", ofcir: "\u29BF", Ofr: "\u{1D512}", ofr: "\u{1D52C}", ogon: "\u02DB", Ograve: "\xD2", ograve: "\xF2", ogt: "\u29C1", ohbar: "\u29B5", ohm: "\u03A9", oint: "\u222E", olarr: "\u21BA", olcir: "\u29BE", olcross: "\u29BB", oline: "\u203E", olt: "\u29C0", Omacr: "\u014C", omacr: "\u014D", Omega: "\u03A9", omega: "\u03C9", Omicron: "\u039F", omicron: "\u03BF", omid: "\u29B6", ominus: "\u2296", Oopf: "\u{1D546}", oopf: "\u{1D560}", opar: "\u29B7", OpenCurlyDoubleQuote: "\u201C", OpenCurlyQuote: "\u2018", operp: "\u29B9", oplus: "\u2295", orarr: "\u21BB", Or: "\u2A54", or: "\u2228", ord: "\u2A5D", order: "\u2134", orderof: "\u2134", ordf: "\xAA", ordm: "\xBA", origof: "\u22B6", oror: "\u2A56", orslope: "\u2A57", orv: "\u2A5B", oS: "\u24C8", Oscr: "\u{1D4AA}", oscr: "\u2134", Oslash: "\xD8", oslash: "\xF8", osol: "\u2298", Otilde: "\xD5", otilde: "\xF5", otimesas: "\u2A36", Otimes: "\u2A37", otimes: "\u2297", Ouml: "\xD6", ouml: "\xF6", ovbar: "\u233D", OverBar: "\u203E", OverBrace: "\u23DE", OverBracket: "\u23B4", OverParenthesis: "\u23DC", para: "\xB6", parallel: "\u2225", par: "\u2225", parsim: "\u2AF3", parsl: "\u2AFD", part: "\u2202", PartialD: "\u2202", Pcy: "\u041F", pcy: "\u043F", percnt: "%", period: ".", permil: "\u2030", perp: "\u22A5", pertenk: "\u2031", Pfr: "\u{1D513}", pfr: "\u{1D52D}", Phi: "\u03A6", phi: "\u03C6", phiv: "\u03D5", phmmat: "\u2133", phone: "\u260E", Pi: "\u03A0", pi: "\u03C0", pitchfork: "\u22D4", piv: "\u03D6", planck: "\u210F", planckh: "\u210E", plankv: "\u210F", plusacir: "\u2A23", plusb: "\u229E", pluscir: "\u2A22", plus: "+", plusdo: "\u2214", plusdu: "\u2A25", pluse: "\u2A72", PlusMinus: "\xB1", plusmn: "\xB1", plussim: "\u2A26", plustwo: "\u2A27", pm: "\xB1", Poincareplane: "\u210C", pointint: "\u2A15", popf: "\u{1D561}", Popf: "\u2119", pound: "\xA3", prap: "\u2AB7", Pr: "\u2ABB", pr: "\u227A", prcue: "\u227C", precapprox: "\u2AB7", prec: "\u227A", preccurlyeq: "\u227C", Precedes: "\u227A", PrecedesEqual: "\u2AAF", PrecedesSlantEqual: "\u227C", PrecedesTilde: "\u227E", preceq: "\u2AAF", precnapprox: "\u2AB9", precneqq: "\u2AB5", precnsim: "\u22E8", pre: "\u2AAF", prE: "\u2AB3", precsim: "\u227E", prime: "\u2032", Prime: "\u2033", primes: "\u2119", prnap: "\u2AB9", prnE: "\u2AB5", prnsim: "\u22E8", prod: "\u220F", Product: "\u220F", profalar: "\u232E", profline: "\u2312", profsurf: "\u2313", prop: "\u221D", Proportional: "\u221D", Proportion: "\u2237", propto: "\u221D", prsim: "\u227E", prurel: "\u22B0", Pscr: "\u{1D4AB}", pscr: "\u{1D4C5}", Psi: "\u03A8", psi: "\u03C8", puncsp: "\u2008", Qfr: "\u{1D514}", qfr: "\u{1D52E}", qint: "\u2A0C", qopf: "\u{1D562}", Qopf: "\u211A", qprime: "\u2057", Qscr: "\u{1D4AC}", qscr: "\u{1D4C6}", quaternions: "\u210D", quatint: "\u2A16", quest: "?", questeq: "\u225F", quot: '"', QUOT: '"', rAarr: "\u21DB", race: "\u223D\u0331", Racute: "\u0154", racute: "\u0155", radic: "\u221A", raemptyv: "\u29B3", rang: "\u27E9", Rang: "\u27EB", rangd: "\u2992", range: "\u29A5", rangle: "\u27E9", raquo: "\xBB", rarrap: "\u2975", rarrb: "\u21E5", rarrbfs: "\u2920", rarrc: "\u2933", rarr: "\u2192", Rarr: "\u21A0", rArr: "\u21D2", rarrfs: "\u291E", rarrhk: "\u21AA", rarrlp: "\u21AC", rarrpl: "\u2945", rarrsim: "\u2974", Rarrtl: "\u2916", rarrtl: "\u21A3", rarrw: "\u219D", ratail: "\u291A", rAtail: "\u291C", ratio: "\u2236", rationals: "\u211A", rbarr: "\u290D", rBarr: "\u290F", RBarr: "\u2910", rbbrk: "\u2773", rbrace: "}", rbrack: "]", rbrke: "\u298C", rbrksld: "\u298E", rbrkslu: "\u2990", Rcaron: "\u0158", rcaron: "\u0159", Rcedil: "\u0156", rcedil: "\u0157", rceil: "\u2309", rcub: "}", Rcy: "\u0420", rcy: "\u0440", rdca: "\u2937", rdldhar: "\u2969", rdquo: "\u201D", rdquor: "\u201D", rdsh: "\u21B3", real: "\u211C", realine: "\u211B", realpart: "\u211C", reals: "\u211D", Re: "\u211C", rect: "\u25AD", reg: "\xAE", REG: "\xAE", ReverseElement: "\u220B", ReverseEquilibrium: "\u21CB", ReverseUpEquilibrium: "\u296F", rfisht: "\u297D", rfloor: "\u230B", rfr: "\u{1D52F}", Rfr: "\u211C", rHar: "\u2964", rhard: "\u21C1", rharu: "\u21C0", rharul: "\u296C", Rho: "\u03A1", rho: "\u03C1", rhov: "\u03F1", RightAngleBracket: "\u27E9", RightArrowBar: "\u21E5", rightarrow: "\u2192", RightArrow: "\u2192", Rightarrow: "\u21D2", RightArrowLeftArrow: "\u21C4", rightarrowtail: "\u21A3", RightCeiling: "\u2309", RightDoubleBracket: "\u27E7", RightDownTeeVector: "\u295D", RightDownVectorBar: "\u2955", RightDownVector: "\u21C2", RightFloor: "\u230B", rightharpoondown: "\u21C1", rightharpoonup: "\u21C0", rightleftarrows: "\u21C4", rightleftharpoons: "\u21CC", rightrightarrows: "\u21C9", rightsquigarrow: "\u219D", RightTeeArrow: "\u21A6", RightTee: "\u22A2", RightTeeVector: "\u295B", rightthreetimes: "\u22CC", RightTriangleBar: "\u29D0", RightTriangle: "\u22B3", RightTriangleEqual: "\u22B5", RightUpDownVector: "\u294F", RightUpTeeVector: "\u295C", RightUpVectorBar: "\u2954", RightUpVector: "\u21BE", RightVectorBar: "\u2953", RightVector: "\u21C0", ring: "\u02DA", risingdotseq: "\u2253", rlarr: "\u21C4", rlhar: "\u21CC", rlm: "\u200F", rmoustache: "\u23B1", rmoust: "\u23B1", rnmid: "\u2AEE", roang: "\u27ED", roarr: "\u21FE", robrk: "\u27E7", ropar: "\u2986", ropf: "\u{1D563}", Ropf: "\u211D", roplus: "\u2A2E", rotimes: "\u2A35", RoundImplies: "\u2970", rpar: ")", rpargt: "\u2994", rppolint: "\u2A12", rrarr: "\u21C9", Rrightarrow: "\u21DB", rsaquo: "\u203A", rscr: "\u{1D4C7}", Rscr: "\u211B", rsh: "\u21B1", Rsh: "\u21B1", rsqb: "]", rsquo: "\u2019", rsquor: "\u2019", rthree: "\u22CC", rtimes: "\u22CA", rtri: "\u25B9", rtrie: "\u22B5", rtrif: "\u25B8", rtriltri: "\u29CE", RuleDelayed: "\u29F4", ruluhar: "\u2968", rx: "\u211E", Sacute: "\u015A", sacute: "\u015B", sbquo: "\u201A", scap: "\u2AB8", Scaron: "\u0160", scaron: "\u0161", Sc: "\u2ABC", sc: "\u227B", sccue: "\u227D", sce: "\u2AB0", scE: "\u2AB4", Scedil: "\u015E", scedil: "\u015F", Scirc: "\u015C", scirc: "\u015D", scnap: "\u2ABA", scnE: "\u2AB6", scnsim: "\u22E9", scpolint: "\u2A13", scsim: "\u227F", Scy: "\u0421", scy: "\u0441", sdotb: "\u22A1", sdot: "\u22C5", sdote: "\u2A66", searhk: "\u2925", searr: "\u2198", seArr: "\u21D8", searrow: "\u2198", sect: "\xA7", semi: ";", seswar: "\u2929", setminus: "\u2216", setmn: "\u2216", sext: "\u2736", Sfr: "\u{1D516}", sfr: "\u{1D530}", sfrown: "\u2322", sharp: "\u266F", SHCHcy: "\u0429", shchcy: "\u0449", SHcy: "\u0428", shcy: "\u0448", ShortDownArrow: "\u2193", ShortLeftArrow: "\u2190", shortmid: "\u2223", shortparallel: "\u2225", ShortRightArrow: "\u2192", ShortUpArrow: "\u2191", shy: "\xAD", Sigma: "\u03A3", sigma: "\u03C3", sigmaf: "\u03C2", sigmav: "\u03C2", sim: "\u223C", simdot: "\u2A6A", sime: "\u2243", simeq: "\u2243", simg: "\u2A9E", simgE: "\u2AA0", siml: "\u2A9D", simlE: "\u2A9F", simne: "\u2246", simplus: "\u2A24", simrarr: "\u2972", slarr: "\u2190", SmallCircle: "\u2218", smallsetminus: "\u2216", smashp: "\u2A33", smeparsl: "\u29E4", smid: "\u2223", smile: "\u2323", smt: "\u2AAA", smte: "\u2AAC", smtes: "\u2AAC\uFE00", SOFTcy: "\u042C", softcy: "\u044C", solbar: "\u233F", solb: "\u29C4", sol: "/", Sopf: "\u{1D54A}", sopf: "\u{1D564}", spades: "\u2660", spadesuit: "\u2660", spar: "\u2225", sqcap: "\u2293", sqcaps: "\u2293\uFE00", sqcup: "\u2294", sqcups: "\u2294\uFE00", Sqrt: "\u221A", sqsub: "\u228F", sqsube: "\u2291", sqsubset: "\u228F", sqsubseteq: "\u2291", sqsup: "\u2290", sqsupe: "\u2292", sqsupset: "\u2290", sqsupseteq: "\u2292", square: "\u25A1", Square: "\u25A1", SquareIntersection: "\u2293", SquareSubset: "\u228F", SquareSubsetEqual: "\u2291", SquareSuperset: "\u2290", SquareSupersetEqual: "\u2292", SquareUnion: "\u2294", squarf: "\u25AA", squ: "\u25A1", squf: "\u25AA", srarr: "\u2192", Sscr: "\u{1D4AE}", sscr: "\u{1D4C8}", ssetmn: "\u2216", ssmile: "\u2323", sstarf: "\u22C6", Star: "\u22C6", star: "\u2606", starf: "\u2605", straightepsilon: "\u03F5", straightphi: "\u03D5", strns: "\xAF", sub: "\u2282", Sub: "\u22D0", subdot: "\u2ABD", subE: "\u2AC5", sube: "\u2286", subedot: "\u2AC3", submult: "\u2AC1", subnE: "\u2ACB", subne: "\u228A", subplus: "\u2ABF", subrarr: "\u2979", subset: "\u2282", Subset: "\u22D0", subseteq: "\u2286", subseteqq: "\u2AC5", SubsetEqual: "\u2286", subsetneq: "\u228A", subsetneqq: "\u2ACB", subsim: "\u2AC7", subsub: "\u2AD5", subsup: "\u2AD3", succapprox: "\u2AB8", succ: "\u227B", succcurlyeq: "\u227D", Succeeds: "\u227B", SucceedsEqual: "\u2AB0", SucceedsSlantEqual: "\u227D", SucceedsTilde: "\u227F", succeq: "\u2AB0", succnapprox: "\u2ABA", succneqq: "\u2AB6", succnsim: "\u22E9", succsim: "\u227F", SuchThat: "\u220B", sum: "\u2211", Sum: "\u2211", sung: "\u266A", sup1: "\xB9", sup2: "\xB2", sup3: "\xB3", sup: "\u2283", Sup: "\u22D1", supdot: "\u2ABE", supdsub: "\u2AD8", supE: "\u2AC6", supe: "\u2287", supedot: "\u2AC4", Superset: "\u2283", SupersetEqual: "\u2287", suphsol: "\u27C9", suphsub: "\u2AD7", suplarr: "\u297B", supmult: "\u2AC2", supnE: "\u2ACC", supne: "\u228B", supplus: "\u2AC0", supset: "\u2283", Supset: "\u22D1", supseteq: "\u2287", supseteqq: "\u2AC6", supsetneq: "\u228B", supsetneqq: "\u2ACC", supsim: "\u2AC8", supsub: "\u2AD4", supsup: "\u2AD6", swarhk: "\u2926", swarr: "\u2199", swArr: "\u21D9", swarrow: "\u2199", swnwar: "\u292A", szlig: "\xDF", Tab: "	", target: "\u2316", Tau: "\u03A4", tau: "\u03C4", tbrk: "\u23B4", Tcaron: "\u0164", tcaron: "\u0165", Tcedil: "\u0162", tcedil: "\u0163", Tcy: "\u0422", tcy: "\u0442", tdot: "\u20DB", telrec: "\u2315", Tfr: "\u{1D517}", tfr: "\u{1D531}", there4: "\u2234", therefore: "\u2234", Therefore: "\u2234", Theta: "\u0398", theta: "\u03B8", thetasym: "\u03D1", thetav: "\u03D1", thickapprox: "\u2248", thicksim: "\u223C", ThickSpace: "\u205F\u200A", ThinSpace: "\u2009", thinsp: "\u2009", thkap: "\u2248", thksim: "\u223C", THORN: "\xDE", thorn: "\xFE", tilde: "\u02DC", Tilde: "\u223C", TildeEqual: "\u2243", TildeFullEqual: "\u2245", TildeTilde: "\u2248", timesbar: "\u2A31", timesb: "\u22A0", times: "\xD7", timesd: "\u2A30", tint: "\u222D", toea: "\u2928", topbot: "\u2336", topcir: "\u2AF1", top: "\u22A4", Topf: "\u{1D54B}", topf: "\u{1D565}", topfork: "\u2ADA", tosa: "\u2929", tprime: "\u2034", trade: "\u2122", TRADE: "\u2122", triangle: "\u25B5", triangledown: "\u25BF", triangleleft: "\u25C3", trianglelefteq: "\u22B4", triangleq: "\u225C", triangleright: "\u25B9", trianglerighteq: "\u22B5", tridot: "\u25EC", trie: "\u225C", triminus: "\u2A3A", TripleDot: "\u20DB", triplus: "\u2A39", trisb: "\u29CD", tritime: "\u2A3B", trpezium: "\u23E2", Tscr: "\u{1D4AF}", tscr: "\u{1D4C9}", TScy: "\u0426", tscy: "\u0446", TSHcy: "\u040B", tshcy: "\u045B", Tstrok: "\u0166", tstrok: "\u0167", twixt: "\u226C", twoheadleftarrow: "\u219E", twoheadrightarrow: "\u21A0", Uacute: "\xDA", uacute: "\xFA", uarr: "\u2191", Uarr: "\u219F", uArr: "\u21D1", Uarrocir: "\u2949", Ubrcy: "\u040E", ubrcy: "\u045E", Ubreve: "\u016C", ubreve: "\u016D", Ucirc: "\xDB", ucirc: "\xFB", Ucy: "\u0423", ucy: "\u0443", udarr: "\u21C5", Udblac: "\u0170", udblac: "\u0171", udhar: "\u296E", ufisht: "\u297E", Ufr: "\u{1D518}", ufr: "\u{1D532}", Ugrave: "\xD9", ugrave: "\xF9", uHar: "\u2963", uharl: "\u21BF", uharr: "\u21BE", uhblk: "\u2580", ulcorn: "\u231C", ulcorner: "\u231C", ulcrop: "\u230F", ultri: "\u25F8", Umacr: "\u016A", umacr: "\u016B", uml: "\xA8", UnderBar: "_", UnderBrace: "\u23DF", UnderBracket: "\u23B5", UnderParenthesis: "\u23DD", Union: "\u22C3", UnionPlus: "\u228E", Uogon: "\u0172", uogon: "\u0173", Uopf: "\u{1D54C}", uopf: "\u{1D566}", UpArrowBar: "\u2912", uparrow: "\u2191", UpArrow: "\u2191", Uparrow: "\u21D1", UpArrowDownArrow: "\u21C5", updownarrow: "\u2195", UpDownArrow: "\u2195", Updownarrow: "\u21D5", UpEquilibrium: "\u296E", upharpoonleft: "\u21BF", upharpoonright: "\u21BE", uplus: "\u228E", UpperLeftArrow: "\u2196", UpperRightArrow: "\u2197", upsi: "\u03C5", Upsi: "\u03D2", upsih: "\u03D2", Upsilon: "\u03A5", upsilon: "\u03C5", UpTeeArrow: "\u21A5", UpTee: "\u22A5", upuparrows: "\u21C8", urcorn: "\u231D", urcorner: "\u231D", urcrop: "\u230E", Uring: "\u016E", uring: "\u016F", urtri: "\u25F9", Uscr: "\u{1D4B0}", uscr: "\u{1D4CA}", utdot: "\u22F0", Utilde: "\u0168", utilde: "\u0169", utri: "\u25B5", utrif: "\u25B4", uuarr: "\u21C8", Uuml: "\xDC", uuml: "\xFC", uwangle: "\u29A7", vangrt: "\u299C", varepsilon: "\u03F5", varkappa: "\u03F0", varnothing: "\u2205", varphi: "\u03D5", varpi: "\u03D6", varpropto: "\u221D", varr: "\u2195", vArr: "\u21D5", varrho: "\u03F1", varsigma: "\u03C2", varsubsetneq: "\u228A\uFE00", varsubsetneqq: "\u2ACB\uFE00", varsupsetneq: "\u228B\uFE00", varsupsetneqq: "\u2ACC\uFE00", vartheta: "\u03D1", vartriangleleft: "\u22B2", vartriangleright: "\u22B3", vBar: "\u2AE8", Vbar: "\u2AEB", vBarv: "\u2AE9", Vcy: "\u0412", vcy: "\u0432", vdash: "\u22A2", vDash: "\u22A8", Vdash: "\u22A9", VDash: "\u22AB", Vdashl: "\u2AE6", veebar: "\u22BB", vee: "\u2228", Vee: "\u22C1", veeeq: "\u225A", vellip: "\u22EE", verbar: "|", Verbar: "\u2016", vert: "|", Vert: "\u2016", VerticalBar: "\u2223", VerticalLine: "|", VerticalSeparator: "\u2758", VerticalTilde: "\u2240", VeryThinSpace: "\u200A", Vfr: "\u{1D519}", vfr: "\u{1D533}", vltri: "\u22B2", vnsub: "\u2282\u20D2", vnsup: "\u2283\u20D2", Vopf: "\u{1D54D}", vopf: "\u{1D567}", vprop: "\u221D", vrtri: "\u22B3", Vscr: "\u{1D4B1}", vscr: "\u{1D4CB}", vsubnE: "\u2ACB\uFE00", vsubne: "\u228A\uFE00", vsupnE: "\u2ACC\uFE00", vsupne: "\u228B\uFE00", Vvdash: "\u22AA", vzigzag: "\u299A", Wcirc: "\u0174", wcirc: "\u0175", wedbar: "\u2A5F", wedge: "\u2227", Wedge: "\u22C0", wedgeq: "\u2259", weierp: "\u2118", Wfr: "\u{1D51A}", wfr: "\u{1D534}", Wopf: "\u{1D54E}", wopf: "\u{1D568}", wp: "\u2118", wr: "\u2240", wreath: "\u2240", Wscr: "\u{1D4B2}", wscr: "\u{1D4CC}", xcap: "\u22C2", xcirc: "\u25EF", xcup: "\u22C3", xdtri: "\u25BD", Xfr: "\u{1D51B}", xfr: "\u{1D535}", xharr: "\u27F7", xhArr: "\u27FA", Xi: "\u039E", xi: "\u03BE", xlarr: "\u27F5", xlArr: "\u27F8", xmap: "\u27FC", xnis: "\u22FB", xodot: "\u2A00", Xopf: "\u{1D54F}", xopf: "\u{1D569}", xoplus: "\u2A01", xotime: "\u2A02", xrarr: "\u27F6", xrArr: "\u27F9", Xscr: "\u{1D4B3}", xscr: "\u{1D4CD}", xsqcup: "\u2A06", xuplus: "\u2A04", xutri: "\u25B3", xvee: "\u22C1", xwedge: "\u22C0", Yacute: "\xDD", yacute: "\xFD", YAcy: "\u042F", yacy: "\u044F", Ycirc: "\u0176", ycirc: "\u0177", Ycy: "\u042B", ycy: "\u044B", yen: "\xA5", Yfr: "\u{1D51C}", yfr: "\u{1D536}", YIcy: "\u0407", yicy: "\u0457", Yopf: "\u{1D550}", yopf: "\u{1D56A}", Yscr: "\u{1D4B4}", yscr: "\u{1D4CE}", YUcy: "\u042E", yucy: "\u044E", yuml: "\xFF", Yuml: "\u0178", Zacute: "\u0179", zacute: "\u017A", Zcaron: "\u017D", zcaron: "\u017E", Zcy: "\u0417", zcy: "\u0437", Zdot: "\u017B", zdot: "\u017C", zeetrf: "\u2128", ZeroWidthSpace: "\u200B", Zeta: "\u0396", zeta: "\u03B6", zfr: "\u{1D537}", Zfr: "\u2128", ZHcy: "\u0416", zhcy: "\u0436", zigrarr: "\u21DD", zopf: "\u{1D56B}", Zopf: "\u2124", Zscr: "\u{1D4B5}", zscr: "\u{1D4CF}", zwj: "\u200D", zwnj: "\u200C" };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/legacy.json
  var require_legacy2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/legacy.json"(exports, module) {
      module.exports = { Aacute: "\xC1", aacute: "\xE1", Acirc: "\xC2", acirc: "\xE2", acute: "\xB4", AElig: "\xC6", aelig: "\xE6", Agrave: "\xC0", agrave: "\xE0", amp: "&", AMP: "&", Aring: "\xC5", aring: "\xE5", Atilde: "\xC3", atilde: "\xE3", Auml: "\xC4", auml: "\xE4", brvbar: "\xA6", Ccedil: "\xC7", ccedil: "\xE7", cedil: "\xB8", cent: "\xA2", copy: "\xA9", COPY: "\xA9", curren: "\xA4", deg: "\xB0", divide: "\xF7", Eacute: "\xC9", eacute: "\xE9", Ecirc: "\xCA", ecirc: "\xEA", Egrave: "\xC8", egrave: "\xE8", ETH: "\xD0", eth: "\xF0", Euml: "\xCB", euml: "\xEB", frac12: "\xBD", frac14: "\xBC", frac34: "\xBE", gt: ">", GT: ">", Iacute: "\xCD", iacute: "\xED", Icirc: "\xCE", icirc: "\xEE", iexcl: "\xA1", Igrave: "\xCC", igrave: "\xEC", iquest: "\xBF", Iuml: "\xCF", iuml: "\xEF", laquo: "\xAB", lt: "<", LT: "<", macr: "\xAF", micro: "\xB5", middot: "\xB7", nbsp: "\xA0", not: "\xAC", Ntilde: "\xD1", ntilde: "\xF1", Oacute: "\xD3", oacute: "\xF3", Ocirc: "\xD4", ocirc: "\xF4", Ograve: "\xD2", ograve: "\xF2", ordf: "\xAA", ordm: "\xBA", Oslash: "\xD8", oslash: "\xF8", Otilde: "\xD5", otilde: "\xF5", Ouml: "\xD6", ouml: "\xF6", para: "\xB6", plusmn: "\xB1", pound: "\xA3", quot: '"', QUOT: '"', raquo: "\xBB", reg: "\xAE", REG: "\xAE", sect: "\xA7", shy: "\xAD", sup1: "\xB9", sup2: "\xB2", sup3: "\xB3", szlig: "\xDF", THORN: "\xDE", thorn: "\xFE", times: "\xD7", Uacute: "\xDA", uacute: "\xFA", Ucirc: "\xDB", ucirc: "\xFB", Ugrave: "\xD9", ugrave: "\xF9", uml: "\xA8", Uuml: "\xDC", uuml: "\xFC", Yacute: "\xDD", yacute: "\xFD", yen: "\xA5", yuml: "\xFF" };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/xml.json
  var require_xml2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/xml.json"(exports, module) {
      module.exports = { amp: "&", apos: "'", gt: ">", lt: "<", quot: '"' };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/decode.json
  var require_decode2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/maps/decode.json"(exports, module) {
      module.exports = { "0": 65533, "128": 8364, "130": 8218, "131": 402, "132": 8222, "133": 8230, "134": 8224, "135": 8225, "136": 710, "137": 8240, "138": 352, "139": 8249, "140": 338, "142": 381, "145": 8216, "146": 8217, "147": 8220, "148": 8221, "149": 8226, "150": 8211, "151": 8212, "152": 732, "153": 8482, "154": 353, "155": 8250, "156": 339, "158": 382, "159": 376 };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/decode_codepoint.js
  var require_decode_codepoint2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/decode_codepoint.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      var decode_json_1 = __importDefault(require_decode2());
      var fromCodePoint = (
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        String.fromCodePoint || function(codePoint) {
          var output = "";
          if (codePoint > 65535) {
            codePoint -= 65536;
            output += String.fromCharCode(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          output += String.fromCharCode(codePoint);
          return output;
        }
      );
      function decodeCodePoint(codePoint) {
        if (codePoint >= 55296 && codePoint <= 57343 || codePoint > 1114111) {
          return "\uFFFD";
        }
        if (codePoint in decode_json_1.default) {
          codePoint = decode_json_1.default[codePoint];
        }
        return fromCodePoint(codePoint);
      }
      exports.default = decodeCodePoint;
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/decode.js
  var require_decode3 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/decode.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.decodeHTML = exports.decodeHTMLStrict = exports.decodeXML = void 0;
      var entities_json_1 = __importDefault(require_entities2());
      var legacy_json_1 = __importDefault(require_legacy2());
      var xml_json_1 = __importDefault(require_xml2());
      var decode_codepoint_1 = __importDefault(require_decode_codepoint2());
      var strictEntityRe = /&(?:[a-zA-Z0-9]+|#[xX][\da-fA-F]+|#\d+);/g;
      exports.decodeXML = getStrictDecoder(xml_json_1.default);
      exports.decodeHTMLStrict = getStrictDecoder(entities_json_1.default);
      function getStrictDecoder(map) {
        var replace = getReplacer(map);
        return function(str) {
          return String(str).replace(strictEntityRe, replace);
        };
      }
      var sorter = function(a, b) {
        return a < b ? 1 : -1;
      };
      exports.decodeHTML = (function() {
        var legacy = Object.keys(legacy_json_1.default).sort(sorter);
        var keys = Object.keys(entities_json_1.default).sort(sorter);
        for (var i = 0, j = 0; i < keys.length; i++) {
          if (legacy[j] === keys[i]) {
            keys[i] += ";?";
            j++;
          } else {
            keys[i] += ";";
          }
        }
        var re = new RegExp("&(?:" + keys.join("|") + "|#[xX][\\da-fA-F]+;?|#\\d+;?)", "g");
        var replace = getReplacer(entities_json_1.default);
        function replacer(str) {
          if (str.substr(-1) !== ";")
            str += ";";
          return replace(str);
        }
        return function(str) {
          return String(str).replace(re, replacer);
        };
      })();
      function getReplacer(map) {
        return function replace(str) {
          if (str.charAt(1) === "#") {
            var secondChar = str.charAt(2);
            if (secondChar === "X" || secondChar === "x") {
              return decode_codepoint_1.default(parseInt(str.substr(3), 16));
            }
            return decode_codepoint_1.default(parseInt(str.substr(2), 10));
          }
          return map[str.slice(1, -1)] || str;
        };
      }
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/encode.js
  var require_encode = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/encode.js"(exports) {
      "use strict";
      var __importDefault = exports && exports.__importDefault || function(mod) {
        return mod && mod.__esModule ? mod : { "default": mod };
      };
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.escapeUTF8 = exports.escape = exports.encodeNonAsciiHTML = exports.encodeHTML = exports.encodeXML = void 0;
      var xml_json_1 = __importDefault(require_xml2());
      var inverseXML = getInverseObj(xml_json_1.default);
      var xmlReplacer = getInverseReplacer(inverseXML);
      exports.encodeXML = getASCIIEncoder(inverseXML);
      var entities_json_1 = __importDefault(require_entities2());
      var inverseHTML = getInverseObj(entities_json_1.default);
      var htmlReplacer = getInverseReplacer(inverseHTML);
      exports.encodeHTML = getInverse(inverseHTML, htmlReplacer);
      exports.encodeNonAsciiHTML = getASCIIEncoder(inverseHTML);
      function getInverseObj(obj) {
        return Object.keys(obj).sort().reduce(function(inverse, name) {
          inverse[obj[name]] = "&" + name + ";";
          return inverse;
        }, {});
      }
      function getInverseReplacer(inverse) {
        var single = [];
        var multiple = [];
        for (var _i = 0, _a = Object.keys(inverse); _i < _a.length; _i++) {
          var k = _a[_i];
          if (k.length === 1) {
            single.push("\\" + k);
          } else {
            multiple.push(k);
          }
        }
        single.sort();
        for (var start = 0; start < single.length - 1; start++) {
          var end = start;
          while (end < single.length - 1 && single[end].charCodeAt(1) + 1 === single[end + 1].charCodeAt(1)) {
            end += 1;
          }
          var count = 1 + end - start;
          if (count < 3)
            continue;
          single.splice(start, count, single[start] + "-" + single[end]);
        }
        multiple.unshift("[" + single.join("") + "]");
        return new RegExp(multiple.join("|"), "g");
      }
      var reNonASCII = /(?:[\x80-\uD7FF\uE000-\uFFFF]|[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?:[^\uD800-\uDBFF]|^)[\uDC00-\uDFFF])/g;
      var getCodePoint = (
        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        String.prototype.codePointAt != null ? (
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          function(str) {
            return str.codePointAt(0);
          }
        ) : (
          // http://mathiasbynens.be/notes/javascript-encoding#surrogate-formulae
          function(c) {
            return (c.charCodeAt(0) - 55296) * 1024 + c.charCodeAt(1) - 56320 + 65536;
          }
        )
      );
      function singleCharReplacer(c) {
        return "&#x" + (c.length > 1 ? getCodePoint(c) : c.charCodeAt(0)).toString(16).toUpperCase() + ";";
      }
      function getInverse(inverse, re) {
        return function(data) {
          return data.replace(re, function(name) {
            return inverse[name];
          }).replace(reNonASCII, singleCharReplacer);
        };
      }
      var reEscapeChars = new RegExp(xmlReplacer.source + "|" + reNonASCII.source, "g");
      function escape(data) {
        return data.replace(reEscapeChars, singleCharReplacer);
      }
      exports.escape = escape;
      function escapeUTF8(data) {
        return data.replace(xmlReplacer, singleCharReplacer);
      }
      exports.escapeUTF8 = escapeUTF8;
      function getASCIIEncoder(obj) {
        return function(data) {
          return data.replace(reEscapeChars, function(c) {
            return obj[c] || singleCharReplacer(c);
          });
        };
      }
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/index.js
  var require_lib2 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/node_modules/entities/lib/index.js"(exports) {
      "use strict";
      Object.defineProperty(exports, "__esModule", { value: true });
      exports.decodeXMLStrict = exports.decodeHTML5Strict = exports.decodeHTML4Strict = exports.decodeHTML5 = exports.decodeHTML4 = exports.decodeHTMLStrict = exports.decodeHTML = exports.decodeXML = exports.encodeHTML5 = exports.encodeHTML4 = exports.escapeUTF8 = exports.escape = exports.encodeNonAsciiHTML = exports.encodeHTML = exports.encodeXML = exports.encode = exports.decodeStrict = exports.decode = void 0;
      var decode_1 = require_decode3();
      var encode_1 = require_encode();
      function decode(data, level) {
        return (!level || level <= 0 ? decode_1.decodeXML : decode_1.decodeHTML)(data);
      }
      exports.decode = decode;
      function decodeStrict(data, level) {
        return (!level || level <= 0 ? decode_1.decodeXML : decode_1.decodeHTMLStrict)(data);
      }
      exports.decodeStrict = decodeStrict;
      function encode(data, level) {
        return (!level || level <= 0 ? encode_1.encodeXML : encode_1.encodeHTML)(data);
      }
      exports.encode = encode;
      var encode_2 = require_encode();
      Object.defineProperty(exports, "encodeXML", { enumerable: true, get: function() {
        return encode_2.encodeXML;
      } });
      Object.defineProperty(exports, "encodeHTML", { enumerable: true, get: function() {
        return encode_2.encodeHTML;
      } });
      Object.defineProperty(exports, "encodeNonAsciiHTML", { enumerable: true, get: function() {
        return encode_2.encodeNonAsciiHTML;
      } });
      Object.defineProperty(exports, "escape", { enumerable: true, get: function() {
        return encode_2.escape;
      } });
      Object.defineProperty(exports, "escapeUTF8", { enumerable: true, get: function() {
        return encode_2.escapeUTF8;
      } });
      Object.defineProperty(exports, "encodeHTML4", { enumerable: true, get: function() {
        return encode_2.encodeHTML;
      } });
      Object.defineProperty(exports, "encodeHTML5", { enumerable: true, get: function() {
        return encode_2.encodeHTML;
      } });
      var decode_2 = require_decode3();
      Object.defineProperty(exports, "decodeXML", { enumerable: true, get: function() {
        return decode_2.decodeXML;
      } });
      Object.defineProperty(exports, "decodeHTML", { enumerable: true, get: function() {
        return decode_2.decodeHTML;
      } });
      Object.defineProperty(exports, "decodeHTMLStrict", { enumerable: true, get: function() {
        return decode_2.decodeHTMLStrict;
      } });
      Object.defineProperty(exports, "decodeHTML4", { enumerable: true, get: function() {
        return decode_2.decodeHTML;
      } });
      Object.defineProperty(exports, "decodeHTML5", { enumerable: true, get: function() {
        return decode_2.decodeHTML;
      } });
      Object.defineProperty(exports, "decodeHTML4Strict", { enumerable: true, get: function() {
        return decode_2.decodeHTMLStrict;
      } });
      Object.defineProperty(exports, "decodeHTML5Strict", { enumerable: true, get: function() {
        return decode_2.decodeHTMLStrict;
      } });
      Object.defineProperty(exports, "decodeXMLStrict", { enumerable: true, get: function() {
        return decode_2.decodeXML;
      } });
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/foreignNames.json
  var require_foreignNames = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/foreignNames.json"(exports, module) {
      module.exports = {
        elementNames: {
          altglyph: "altGlyph",
          altglyphdef: "altGlyphDef",
          altglyphitem: "altGlyphItem",
          animatecolor: "animateColor",
          animatemotion: "animateMotion",
          animatetransform: "animateTransform",
          clippath: "clipPath",
          feblend: "feBlend",
          fecolormatrix: "feColorMatrix",
          fecomponenttransfer: "feComponentTransfer",
          fecomposite: "feComposite",
          feconvolvematrix: "feConvolveMatrix",
          fediffuselighting: "feDiffuseLighting",
          fedisplacementmap: "feDisplacementMap",
          fedistantlight: "feDistantLight",
          fedropshadow: "feDropShadow",
          feflood: "feFlood",
          fefunca: "feFuncA",
          fefuncb: "feFuncB",
          fefuncg: "feFuncG",
          fefuncr: "feFuncR",
          fegaussianblur: "feGaussianBlur",
          feimage: "feImage",
          femerge: "feMerge",
          femergenode: "feMergeNode",
          femorphology: "feMorphology",
          feoffset: "feOffset",
          fepointlight: "fePointLight",
          fespecularlighting: "feSpecularLighting",
          fespotlight: "feSpotLight",
          fetile: "feTile",
          feturbulence: "feTurbulence",
          foreignobject: "foreignObject",
          glyphref: "glyphRef",
          lineargradient: "linearGradient",
          radialgradient: "radialGradient",
          textpath: "textPath"
        },
        attributeNames: {
          definitionurl: "definitionURL",
          attributename: "attributeName",
          attributetype: "attributeType",
          basefrequency: "baseFrequency",
          baseprofile: "baseProfile",
          calcmode: "calcMode",
          clippathunits: "clipPathUnits",
          diffuseconstant: "diffuseConstant",
          edgemode: "edgeMode",
          filterunits: "filterUnits",
          glyphref: "glyphRef",
          gradienttransform: "gradientTransform",
          gradientunits: "gradientUnits",
          kernelmatrix: "kernelMatrix",
          kernelunitlength: "kernelUnitLength",
          keypoints: "keyPoints",
          keysplines: "keySplines",
          keytimes: "keyTimes",
          lengthadjust: "lengthAdjust",
          limitingconeangle: "limitingConeAngle",
          markerheight: "markerHeight",
          markerunits: "markerUnits",
          markerwidth: "markerWidth",
          maskcontentunits: "maskContentUnits",
          maskunits: "maskUnits",
          numoctaves: "numOctaves",
          pathlength: "pathLength",
          patterncontentunits: "patternContentUnits",
          patterntransform: "patternTransform",
          patternunits: "patternUnits",
          pointsatx: "pointsAtX",
          pointsaty: "pointsAtY",
          pointsatz: "pointsAtZ",
          preservealpha: "preserveAlpha",
          preserveaspectratio: "preserveAspectRatio",
          primitiveunits: "primitiveUnits",
          refx: "refX",
          refy: "refY",
          repeatcount: "repeatCount",
          repeatdur: "repeatDur",
          requiredextensions: "requiredExtensions",
          requiredfeatures: "requiredFeatures",
          specularconstant: "specularConstant",
          specularexponent: "specularExponent",
          spreadmethod: "spreadMethod",
          startoffset: "startOffset",
          stddeviation: "stdDeviation",
          stitchtiles: "stitchTiles",
          surfacescale: "surfaceScale",
          systemlanguage: "systemLanguage",
          tablevalues: "tableValues",
          targetx: "targetX",
          targety: "targetY",
          textlength: "textLength",
          viewbox: "viewBox",
          viewtarget: "viewTarget",
          xchannelselector: "xChannelSelector",
          ychannelselector: "yChannelSelector",
          zoomandpan: "zoomAndPan"
        }
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/index.js
  var require_dom_serializer = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/dom-serializer/index.js"(exports, module) {
      var ElementType = require_lib();
      var entities = require_lib2();
      var foreignNames = require_foreignNames();
      foreignNames.elementNames.__proto__ = null;
      foreignNames.attributeNames.__proto__ = null;
      var unencodedElements = {
        __proto__: null,
        style: true,
        script: true,
        xmp: true,
        iframe: true,
        noembed: true,
        noframes: true,
        plaintext: true,
        noscript: true
      };
      function formatAttrs(attributes, opts) {
        if (!attributes) return;
        var output = "";
        var value;
        for (var key in attributes) {
          value = attributes[key];
          if (output) {
            output += " ";
          }
          if (opts.xmlMode === "foreign") {
            key = foreignNames.attributeNames[key] || key;
          }
          output += key;
          if (value !== null && value !== "" || opts.xmlMode) {
            output += '="' + (opts.decodeEntities ? entities.encodeXML(value) : value.replace(/\"/g, "&quot;")) + '"';
          }
        }
        return output;
      }
      var singleTag = {
        __proto__: null,
        area: true,
        base: true,
        basefont: true,
        br: true,
        col: true,
        command: true,
        embed: true,
        frame: true,
        hr: true,
        img: true,
        input: true,
        isindex: true,
        keygen: true,
        link: true,
        meta: true,
        param: true,
        source: true,
        track: true,
        wbr: true
      };
      var render = module.exports = function(dom, opts) {
        if (!Array.isArray(dom) && !dom.cheerio) dom = [dom];
        opts = opts || {};
        var output = "";
        for (var i = 0; i < dom.length; i++) {
          var elem = dom[i];
          if (elem.type === "root") output += render(elem.children, opts);
          else if (ElementType.isTag(elem)) output += renderTag(elem, opts);
          else if (elem.type === ElementType.Directive)
            output += renderDirective(elem);
          else if (elem.type === ElementType.Comment) output += renderComment(elem);
          else if (elem.type === ElementType.CDATA) output += renderCdata(elem);
          else output += renderText(elem, opts);
        }
        return output;
      };
      var foreignModeIntegrationPoints = [
        "mi",
        "mo",
        "mn",
        "ms",
        "mtext",
        "annotation-xml",
        "foreignObject",
        "desc",
        "title"
      ];
      function renderTag(elem, opts) {
        if (opts.xmlMode === "foreign") {
          elem.name = foreignNames.elementNames[elem.name] || elem.name;
          if (elem.parent && foreignModeIntegrationPoints.indexOf(elem.parent.name) >= 0)
            opts = Object.assign({}, opts, { xmlMode: false });
        }
        if (!opts.xmlMode && ["svg", "math"].indexOf(elem.name) >= 0) {
          opts = Object.assign({}, opts, { xmlMode: "foreign" });
        }
        var tag = "<" + elem.name;
        var attribs = formatAttrs(elem.attribs, opts);
        if (attribs) {
          tag += " " + attribs;
        }
        if (opts.xmlMode && (!elem.children || elem.children.length === 0)) {
          tag += "/>";
        } else {
          tag += ">";
          if (elem.children) {
            tag += render(elem.children, opts);
          }
          if (!singleTag[elem.name] || opts.xmlMode) {
            tag += "</" + elem.name + ">";
          }
        }
        return tag;
      }
      function renderDirective(elem) {
        return "<" + elem.data + ">";
      }
      function renderText(elem, opts) {
        var data = elem.data || "";
        if (opts.decodeEntities && !(elem.parent && elem.parent.name in unencodedElements)) {
          data = entities.encodeXML(data);
        }
        return data;
      }
      function renderCdata(elem) {
        return "<![CDATA[" + elem.children[0].data + "]]>";
      }
      function renderComment(elem) {
        return "<!--" + elem.data + "-->";
      }
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/stringify.js
  var require_stringify = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/stringify.js"(exports, module) {
      var ElementType = require_domelementtype();
      var getOuterHTML = require_dom_serializer();
      var isTag = ElementType.isTag;
      module.exports = {
        getInnerHTML,
        getOuterHTML,
        getText
      };
      function getInnerHTML(elem, opts) {
        return elem.children ? elem.children.map(function(elem2) {
          return getOuterHTML(elem2, opts);
        }).join("") : "";
      }
      function getText(elem) {
        if (Array.isArray(elem)) return elem.map(getText).join("");
        if (isTag(elem)) return elem.name === "br" ? "\n" : getText(elem.children);
        if (elem.type === ElementType.CDATA) return getText(elem.children);
        if (elem.type === ElementType.Text) return elem.data;
        return "";
      }
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/traversal.js
  var require_traversal = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/traversal.js"(exports) {
      var getChildren = exports.getChildren = function(elem) {
        return elem.children;
      };
      var getParent = exports.getParent = function(elem) {
        return elem.parent;
      };
      exports.getSiblings = function(elem) {
        var parent = getParent(elem);
        return parent ? getChildren(parent) : [elem];
      };
      exports.getAttributeValue = function(elem, name) {
        return elem.attribs && elem.attribs[name];
      };
      exports.hasAttrib = function(elem, name) {
        return !!elem.attribs && hasOwnProperty.call(elem.attribs, name);
      };
      exports.getName = function(elem) {
        return elem.name;
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/manipulation.js
  var require_manipulation = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/manipulation.js"(exports) {
      exports.removeElement = function(elem) {
        if (elem.prev) elem.prev.next = elem.next;
        if (elem.next) elem.next.prev = elem.prev;
        if (elem.parent) {
          var childs = elem.parent.children;
          childs.splice(childs.lastIndexOf(elem), 1);
        }
      };
      exports.replaceElement = function(elem, replacement) {
        var prev = replacement.prev = elem.prev;
        if (prev) {
          prev.next = replacement;
        }
        var next = replacement.next = elem.next;
        if (next) {
          next.prev = replacement;
        }
        var parent = replacement.parent = elem.parent;
        if (parent) {
          var childs = parent.children;
          childs[childs.lastIndexOf(elem)] = replacement;
        }
      };
      exports.appendChild = function(elem, child) {
        child.parent = elem;
        if (elem.children.push(child) !== 1) {
          var sibling = elem.children[elem.children.length - 2];
          sibling.next = child;
          child.prev = sibling;
          child.next = null;
        }
      };
      exports.append = function(elem, next) {
        var parent = elem.parent, currNext = elem.next;
        next.next = currNext;
        next.prev = elem;
        elem.next = next;
        next.parent = parent;
        if (currNext) {
          currNext.prev = next;
          if (parent) {
            var childs = parent.children;
            childs.splice(childs.lastIndexOf(currNext), 0, next);
          }
        } else if (parent) {
          parent.children.push(next);
        }
      };
      exports.prepend = function(elem, prev) {
        var parent = elem.parent;
        if (parent) {
          var childs = parent.children;
          childs.splice(childs.lastIndexOf(elem), 0, prev);
        }
        if (elem.prev) {
          elem.prev.next = prev;
        }
        prev.parent = parent;
        prev.prev = elem.prev;
        prev.next = elem;
        elem.prev = prev;
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/querying.js
  var require_querying = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/querying.js"(exports, module) {
      var isTag = require_domelementtype().isTag;
      module.exports = {
        filter,
        find,
        findOneChild,
        findOne,
        existsOne,
        findAll
      };
      function filter(test, element, recurse, limit) {
        if (!Array.isArray(element)) element = [element];
        if (typeof limit !== "number" || !isFinite(limit)) {
          limit = Infinity;
        }
        return find(test, element, recurse !== false, limit);
      }
      function find(test, elems, recurse, limit) {
        var result = [], childs;
        for (var i = 0, j = elems.length; i < j; i++) {
          if (test(elems[i])) {
            result.push(elems[i]);
            if (--limit <= 0) break;
          }
          childs = elems[i].children;
          if (recurse && childs && childs.length > 0) {
            childs = find(test, childs, recurse, limit);
            result = result.concat(childs);
            limit -= childs.length;
            if (limit <= 0) break;
          }
        }
        return result;
      }
      function findOneChild(test, elems) {
        for (var i = 0, l = elems.length; i < l; i++) {
          if (test(elems[i])) return elems[i];
        }
        return null;
      }
      function findOne(test, elems) {
        var elem = null;
        for (var i = 0, l = elems.length; i < l && !elem; i++) {
          if (!isTag(elems[i])) {
            continue;
          } else if (test(elems[i])) {
            elem = elems[i];
          } else if (elems[i].children.length > 0) {
            elem = findOne(test, elems[i].children);
          }
        }
        return elem;
      }
      function existsOne(test, elems) {
        for (var i = 0, l = elems.length; i < l; i++) {
          if (isTag(elems[i]) && (test(elems[i]) || elems[i].children.length > 0 && existsOne(test, elems[i].children))) {
            return true;
          }
        }
        return false;
      }
      function findAll(test, rootElems) {
        var result = [];
        var stack = rootElems.slice();
        while (stack.length) {
          var elem = stack.shift();
          if (!isTag(elem)) continue;
          if (elem.children && elem.children.length > 0) {
            stack.unshift.apply(stack, elem.children);
          }
          if (test(elem)) result.push(elem);
        }
        return result;
      }
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/legacy.js
  var require_legacy3 = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/legacy.js"(exports) {
      var ElementType = require_domelementtype();
      var isTag = exports.isTag = ElementType.isTag;
      exports.testElement = function(options, element) {
        for (var key in options) {
          if (!options.hasOwnProperty(key)) ;
          else if (key === "tag_name") {
            if (!isTag(element) || !options.tag_name(element.name)) {
              return false;
            }
          } else if (key === "tag_type") {
            if (!options.tag_type(element.type)) return false;
          } else if (key === "tag_contains") {
            if (isTag(element) || !options.tag_contains(element.data)) {
              return false;
            }
          } else if (!element.attribs || !options[key](element.attribs[key])) {
            return false;
          }
        }
        return true;
      };
      var Checks = {
        tag_name: function(name) {
          if (typeof name === "function") {
            return function(elem) {
              return isTag(elem) && name(elem.name);
            };
          } else if (name === "*") {
            return isTag;
          } else {
            return function(elem) {
              return isTag(elem) && elem.name === name;
            };
          }
        },
        tag_type: function(type) {
          if (typeof type === "function") {
            return function(elem) {
              return type(elem.type);
            };
          } else {
            return function(elem) {
              return elem.type === type;
            };
          }
        },
        tag_contains: function(data) {
          if (typeof data === "function") {
            return function(elem) {
              return !isTag(elem) && data(elem.data);
            };
          } else {
            return function(elem) {
              return !isTag(elem) && elem.data === data;
            };
          }
        }
      };
      function getAttribCheck(attrib, value) {
        if (typeof value === "function") {
          return function(elem) {
            return elem.attribs && value(elem.attribs[attrib]);
          };
        } else {
          return function(elem) {
            return elem.attribs && elem.attribs[attrib] === value;
          };
        }
      }
      function combineFuncs(a, b) {
        return function(elem) {
          return a(elem) || b(elem);
        };
      }
      exports.getElements = function(options, element, recurse, limit) {
        var funcs = Object.keys(options).map(function(key) {
          var value = options[key];
          return key in Checks ? Checks[key](value) : getAttribCheck(key, value);
        });
        return funcs.length === 0 ? [] : this.filter(
          funcs.reduce(combineFuncs),
          element,
          recurse,
          limit
        );
      };
      exports.getElementById = function(id, element, recurse) {
        if (!Array.isArray(element)) element = [element];
        return this.findOne(getAttribCheck("id", id), element, recurse !== false);
      };
      exports.getElementsByTagName = function(name, element, recurse, limit) {
        return this.filter(Checks.tag_name(name), element, recurse, limit);
      };
      exports.getElementsByTagType = function(type, element, recurse, limit) {
        return this.filter(Checks.tag_type(type), element, recurse, limit);
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/helpers.js
  var require_helpers = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/lib/helpers.js"(exports) {
      exports.removeSubsets = function(nodes) {
        var idx = nodes.length, node, ancestor, replace;
        while (--idx > -1) {
          node = ancestor = nodes[idx];
          nodes[idx] = null;
          replace = true;
          while (ancestor) {
            if (nodes.indexOf(ancestor) > -1) {
              replace = false;
              nodes.splice(idx, 1);
              break;
            }
            ancestor = ancestor.parent;
          }
          if (replace) {
            nodes[idx] = node;
          }
        }
        return nodes;
      };
      var POSITION = {
        DISCONNECTED: 1,
        PRECEDING: 2,
        FOLLOWING: 4,
        CONTAINS: 8,
        CONTAINED_BY: 16
      };
      var comparePos = exports.compareDocumentPosition = function(nodeA, nodeB) {
        var aParents = [];
        var bParents = [];
        var current, sharedParent, siblings, aSibling, bSibling, idx;
        if (nodeA === nodeB) {
          return 0;
        }
        current = nodeA;
        while (current) {
          aParents.unshift(current);
          current = current.parent;
        }
        current = nodeB;
        while (current) {
          bParents.unshift(current);
          current = current.parent;
        }
        idx = 0;
        while (aParents[idx] === bParents[idx]) {
          idx++;
        }
        if (idx === 0) {
          return POSITION.DISCONNECTED;
        }
        sharedParent = aParents[idx - 1];
        siblings = sharedParent.children;
        aSibling = aParents[idx];
        bSibling = bParents[idx];
        if (siblings.indexOf(aSibling) > siblings.indexOf(bSibling)) {
          if (sharedParent === nodeB) {
            return POSITION.FOLLOWING | POSITION.CONTAINED_BY;
          }
          return POSITION.FOLLOWING;
        } else {
          if (sharedParent === nodeA) {
            return POSITION.PRECEDING | POSITION.CONTAINS;
          }
          return POSITION.PRECEDING;
        }
      };
      exports.uniqueSort = function(nodes) {
        var idx = nodes.length, node, position;
        nodes = nodes.slice();
        while (--idx > -1) {
          node = nodes[idx];
          position = nodes.indexOf(node);
          if (position > -1 && position < idx) {
            nodes.splice(idx, 1);
          }
        }
        nodes.sort(function(a, b) {
          var relative = comparePos(a, b);
          if (relative & POSITION.PRECEDING) {
            return -1;
          } else if (relative & POSITION.FOLLOWING) {
            return 1;
          }
          return 0;
        });
        return nodes;
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/node_modules/domutils/index.js
  var require_domutils = __commonJS({
    "node_modules/htmlparser2-without-node-native/node_modules/domutils/index.js"(exports, module) {
      var DomUtils = module.exports;
      [
        require_stringify(),
        require_traversal(),
        require_manipulation(),
        require_querying(),
        require_legacy3(),
        require_helpers()
      ].forEach(function(ext) {
        Object.keys(ext).forEach(function(key) {
          DomUtils[key] = ext[key].bind(DomUtils);
        });
      });
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/CollectingHandler.js
  var require_CollectingHandler = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/CollectingHandler.js"(exports, module) {
      module.exports = CollectingHandler;
      function CollectingHandler(cbs) {
        this._cbs = cbs || {};
        this.events = [];
      }
      var EVENTS = require_lib3().EVENTS;
      Object.keys(EVENTS).forEach(function(name) {
        if (EVENTS[name] === 0) {
          name = "on" + name;
          CollectingHandler.prototype[name] = function() {
            this.events.push([name]);
            if (this._cbs[name]) this._cbs[name]();
          };
        } else if (EVENTS[name] === 1) {
          name = "on" + name;
          CollectingHandler.prototype[name] = function(a) {
            this.events.push([name, a]);
            if (this._cbs[name]) this._cbs[name](a);
          };
        } else if (EVENTS[name] === 2) {
          name = "on" + name;
          CollectingHandler.prototype[name] = function(a, b) {
            this.events.push([name, a, b]);
            if (this._cbs[name]) this._cbs[name](a, b);
          };
        } else {
          throw Error("wrong number of arguments");
        }
      });
      CollectingHandler.prototype.onreset = function() {
        this.events = [];
        if (this._cbs.onreset) this._cbs.onreset();
      };
      CollectingHandler.prototype.restart = function() {
        if (this._cbs.onreset) this._cbs.onreset();
        for (var i = 0, len = this.events.length; i < len; i++) {
          if (this._cbs[this.events[i][0]]) {
            var num = this.events[i].length;
            if (num === 1) {
              this._cbs[this.events[i][0]]();
            } else if (num === 2) {
              this._cbs[this.events[i][0]](this.events[i][1]);
            } else {
              this._cbs[this.events[i][0]](this.events[i][1], this.events[i][2]);
            }
          }
        }
      };
    }
  });

  // node_modules/htmlparser2-without-node-native/lib/index.js
  var require_lib3 = __commonJS({
    "node_modules/htmlparser2-without-node-native/lib/index.js"(exports, module) {
      var Parser = require_Parser();
      var DomHandler = require_domhandler();
      function defineProp(name, value) {
        delete module.exports[name];
        module.exports[name] = value;
        return value;
      }
      module.exports = {
        Parser,
        Tokenizer: require_Tokenizer(),
        ElementType: require_domelementtype(),
        DomHandler,
        get FeedHandler() {
          return defineProp("FeedHandler", require_FeedHandler());
        },
        get ProxyHandler() {
          return defineProp("ProxyHandler", require_ProxyHandler());
        },
        get DomUtils() {
          return defineProp("DomUtils", require_domutils());
        },
        get CollectingHandler() {
          return defineProp("CollectingHandler", require_CollectingHandler());
        },
        // For legacy support
        DefaultHandler: DomHandler,
        get RssHandler() {
          return defineProp("RssHandler", this.FeedHandler);
        },
        //helper methods
        parseDOM: function(data, options) {
          var handler = new DomHandler(options);
          new Parser(handler, options).end(data);
          return handler.dom;
        },
        parseFeed: function(feed, options) {
          var handler = new module.exports.FeedHandler(options);
          new Parser(handler, options).end(feed);
          return handler.dom;
        },
        createDomStream: function(cb, options, elementCb) {
          var handler = new DomHandler(cb, options, elementCb);
          return new Parser(handler, options);
        },
        // List of all events that the parser emits
        EVENTS: {
          /* Format: eventname: number of arguments */
          attribute: 2,
          cdatastart: 0,
          cdataend: 0,
          text: 1,
          processinginstruction: 2,
          comment: 1,
          commentend: 0,
          closetag: 1,
          opentag: 2,
          opentagname: 1,
          error: 1,
          end: 0
        }
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/parse.js
  var require_parse = __commonJS({
    "node_modules/cheerio-without-node-native/lib/parse.js"(exports, module) {
      var htmlparser = require_lib3();
      exports = module.exports = function(content, options) {
        var dom = exports.evaluate(content, options), root = exports.evaluate("<root></root>", options)[0];
        root.type = "root";
        exports.update(dom, root);
        return root;
      };
      exports.evaluate = function(content, options) {
        var dom;
        if (typeof content === "string") {
          dom = htmlparser.parseDOM(content, options);
        } else {
          dom = content;
        }
        return dom;
      };
      exports.update = function(arr, parent) {
        if (!Array.isArray(arr)) arr = [arr];
        if (parent) {
          parent.children = arr;
        } else {
          parent = null;
        }
        for (var i = 0; i < arr.length; i++) {
          var node = arr[i];
          var oldParent = node.parent || node.root, oldSiblings = oldParent && oldParent.children;
          if (oldSiblings && oldSiblings !== arr) {
            oldSiblings.splice(oldSiblings.indexOf(node), 1);
            if (node.prev) {
              node.prev.next = node.next;
            }
            if (node.next) {
              node.next.prev = node.prev;
            }
          }
          if (parent) {
            node.prev = arr[i - 1] || null;
            node.next = arr[i + 1] || null;
          } else {
            node.prev = node.next = null;
          }
          if (parent && parent.type === "root") {
            node.root = parent;
            node.parent = null;
          } else {
            node.root = null;
            node.parent = parent;
          }
        }
        return parent;
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domelementtype/index.js
  var require_domelementtype2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domelementtype/index.js"(exports, module) {
      module.exports = {
        Text: "text",
        //Text
        Directive: "directive",
        //<? ... ?>
        Comment: "comment",
        //<!-- ... -->
        Script: "script",
        //<script> tags
        Style: "style",
        //<style> tags
        Tag: "tag",
        //Any tag
        CDATA: "cdata",
        //<![CDATA[ ... ]]>
        Doctype: "doctype",
        isTag: function(elem) {
          return elem.type === "tag" || elem.type === "script" || elem.type === "style";
        }
      };
    }
  });

  // node_modules/entities/lib/encode.js
  var require_encode2 = __commonJS({
    "node_modules/entities/lib/encode.js"(exports) {
      var inverseXML = getInverseObj(require_xml());
      var xmlReplacer = getInverseReplacer(inverseXML);
      exports.XML = getInverse(inverseXML, xmlReplacer);
      var inverseHTML = getInverseObj(require_entities());
      var htmlReplacer = getInverseReplacer(inverseHTML);
      exports.HTML = getInverse(inverseHTML, htmlReplacer);
      function getInverseObj(obj) {
        return Object.keys(obj).sort().reduce(function(inverse, name) {
          inverse[obj[name]] = "&" + name + ";";
          return inverse;
        }, {});
      }
      function getInverseReplacer(inverse) {
        var single = [], multiple = [];
        Object.keys(inverse).forEach(function(k) {
          if (k.length === 1) {
            single.push("\\" + k);
          } else {
            multiple.push(k);
          }
        });
        multiple.unshift("[" + single.join("") + "]");
        return new RegExp(multiple.join("|"), "g");
      }
      var re_nonASCII = /[^\0-\x7F]/g;
      var re_astralSymbols = /[\uD800-\uDBFF][\uDC00-\uDFFF]/g;
      function singleCharReplacer(c) {
        return "&#x" + c.charCodeAt(0).toString(16).toUpperCase() + ";";
      }
      function astralReplacer(c) {
        var high = c.charCodeAt(0);
        var low = c.charCodeAt(1);
        var codePoint = (high - 55296) * 1024 + low - 56320 + 65536;
        return "&#x" + codePoint.toString(16).toUpperCase() + ";";
      }
      function getInverse(inverse, re) {
        function func(name) {
          return inverse[name];
        }
        return function(data) {
          return data.replace(re, func).replace(re_astralSymbols, astralReplacer).replace(re_nonASCII, singleCharReplacer);
        };
      }
      var re_xmlChars = getInverseReplacer(inverseXML);
      function escapeXML(data) {
        return data.replace(re_xmlChars, singleCharReplacer).replace(re_astralSymbols, astralReplacer).replace(re_nonASCII, singleCharReplacer);
      }
      exports.escape = escapeXML;
    }
  });

  // node_modules/entities/lib/decode.js
  var require_decode4 = __commonJS({
    "node_modules/entities/lib/decode.js"(exports, module) {
      var entityMap = require_entities();
      var legacyMap = require_legacy();
      var xmlMap = require_xml();
      var decodeCodePoint = require_decode_codepoint();
      var decodeXMLStrict = getStrictDecoder(xmlMap);
      var decodeHTMLStrict = getStrictDecoder(entityMap);
      function getStrictDecoder(map) {
        var keys = Object.keys(map).join("|"), replace = getReplacer(map);
        keys += "|#[xX][\\da-fA-F]+|#\\d+";
        var re = new RegExp("&(?:" + keys + ");", "g");
        return function(str) {
          return String(str).replace(re, replace);
        };
      }
      var decodeHTML = (function() {
        var legacy = Object.keys(legacyMap).sort(sorter);
        var keys = Object.keys(entityMap).sort(sorter);
        for (var i = 0, j = 0; i < keys.length; i++) {
          if (legacy[j] === keys[i]) {
            keys[i] += ";?";
            j++;
          } else {
            keys[i] += ";";
          }
        }
        var re = new RegExp("&(?:" + keys.join("|") + "|#[xX][\\da-fA-F]+;?|#\\d+;?)", "g"), replace = getReplacer(entityMap);
        function replacer(str) {
          if (str.substr(-1) !== ";") str += ";";
          return replace(str);
        }
        return function(str) {
          return String(str).replace(re, replacer);
        };
      })();
      function sorter(a, b) {
        return a < b ? 1 : -1;
      }
      function getReplacer(map) {
        return function replace(str) {
          if (str.charAt(1) === "#") {
            if (str.charAt(2) === "X" || str.charAt(2) === "x") {
              return decodeCodePoint(parseInt(str.substr(3), 16));
            }
            return decodeCodePoint(parseInt(str.substr(2), 10));
          }
          return map[str.slice(1, -1)];
        };
      }
      module.exports = {
        XML: decodeXMLStrict,
        HTML: decodeHTML,
        HTMLStrict: decodeHTMLStrict
      };
    }
  });

  // node_modules/entities/index.js
  var require_entities3 = __commonJS({
    "node_modules/entities/index.js"(exports) {
      var encode = require_encode2();
      var decode = require_decode4();
      exports.decode = function(data, level) {
        return (!level || level <= 0 ? decode.XML : decode.HTML)(data);
      };
      exports.decodeStrict = function(data, level) {
        return (!level || level <= 0 ? decode.XML : decode.HTMLStrict)(data);
      };
      exports.encode = function(data, level) {
        return (!level || level <= 0 ? encode.XML : encode.HTML)(data);
      };
      exports.encodeXML = encode.XML;
      exports.encodeHTML4 = exports.encodeHTML5 = exports.encodeHTML = encode.HTML;
      exports.decodeXML = exports.decodeXMLStrict = decode.XML;
      exports.decodeHTML4 = exports.decodeHTML5 = exports.decodeHTML = decode.HTML;
      exports.decodeHTML4Strict = exports.decodeHTML5Strict = exports.decodeHTMLStrict = decode.HTMLStrict;
      exports.escape = encode.escape;
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/dom-serializer/index.js
  var require_dom_serializer2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/dom-serializer/index.js"(exports, module) {
      var ElementType = require_domelementtype2();
      var entities = require_entities3();
      var unencodedElements = {
        __proto__: null,
        style: true,
        script: true,
        xmp: true,
        iframe: true,
        noembed: true,
        noframes: true,
        plaintext: true,
        noscript: true
      };
      function formatAttrs(attributes, opts) {
        if (!attributes) return;
        var output = "", value;
        for (var key in attributes) {
          value = attributes[key];
          if (output) {
            output += " ";
          }
          output += key;
          if (value !== null && value !== "" || opts.xmlMode) {
            output += '="' + (opts.decodeEntities ? entities.encodeXML(value) : value) + '"';
          }
        }
        return output;
      }
      var singleTag = {
        __proto__: null,
        area: true,
        base: true,
        basefont: true,
        br: true,
        col: true,
        command: true,
        embed: true,
        frame: true,
        hr: true,
        img: true,
        input: true,
        isindex: true,
        keygen: true,
        link: true,
        meta: true,
        param: true,
        source: true,
        track: true,
        wbr: true
      };
      var render = module.exports = function(dom, opts) {
        if (!Array.isArray(dom) && !dom.cheerio) dom = [dom];
        opts = opts || {};
        var output = "";
        for (var i = 0; i < dom.length; i++) {
          var elem = dom[i];
          if (elem.type === "root")
            output += render(elem.children, opts);
          else if (ElementType.isTag(elem))
            output += renderTag(elem, opts);
          else if (elem.type === ElementType.Directive)
            output += renderDirective(elem);
          else if (elem.type === ElementType.Comment)
            output += renderComment(elem);
          else if (elem.type === ElementType.CDATA)
            output += renderCdata(elem);
          else
            output += renderText(elem, opts);
        }
        return output;
      };
      function renderTag(elem, opts) {
        if (elem.name === "svg") opts = { decodeEntities: opts.decodeEntities, xmlMode: true };
        var tag = "<" + elem.name, attribs = formatAttrs(elem.attribs, opts);
        if (attribs) {
          tag += " " + attribs;
        }
        if (opts.xmlMode && (!elem.children || elem.children.length === 0)) {
          tag += "/>";
        } else {
          tag += ">";
          if (elem.children) {
            tag += render(elem.children, opts);
          }
          if (!singleTag[elem.name] || opts.xmlMode) {
            tag += "</" + elem.name + ">";
          }
        }
        return tag;
      }
      function renderDirective(elem) {
        return "<" + elem.data + ">";
      }
      function renderText(elem, opts) {
        var data = elem.data || "";
        if (opts.decodeEntities && !(elem.parent && elem.parent.name in unencodedElements)) {
          data = entities.encodeXML(data);
        }
        return data;
      }
      function renderCdata(elem) {
        return "<![CDATA[" + elem.children[0].data + "]]>";
      }
      function renderComment(elem) {
        return "<!--" + elem.data + "-->";
      }
    }
  });

  // node_modules/cheerio-without-node-native/lib/utils.js
  var require_utils = __commonJS({
    "node_modules/cheerio-without-node-native/lib/utils.js"(exports) {
      var parse = require_parse();
      var render = require_dom_serializer2();
      var tags = { tag: true, script: true, style: true };
      exports.isTag = function(type) {
        if (type.type) type = type.type;
        return tags[type] || false;
      };
      exports.camelCase = function(str) {
        return str.replace(/[_.-](\w|$)/g, function(_, x) {
          return x.toUpperCase();
        });
      };
      exports.cssCase = function(str) {
        return str.replace(/[A-Z]/g, "-$&").toLowerCase();
      };
      exports.domEach = function(cheerio3, fn) {
        var i = 0, len = cheerio3.length;
        while (i < len && fn.call(cheerio3, i, cheerio3[i]) !== false) ++i;
        return cheerio3;
      };
      exports.cloneDom = function(dom, options) {
        return parse(render(dom, options), options).children;
      };
      var quickExpr = /^(?:[^#<]*(<[\w\W]+>)[^>]*$|#([\w\-]*)$)/;
      exports.isHtml = function(str) {
        if (str.charAt(0) === "<" && str.charAt(str.length - 1) === ">" && str.length >= 3) return true;
        var match = quickExpr.exec(str);
        return !!(match && match[1]);
      };
    }
  });

  // node_modules/lodash/lodash.js
  var require_lodash = __commonJS({
    "node_modules/lodash/lodash.js"(exports, module) {
      (function() {
        var undefined2;
        var VERSION = "4.18.1";
        var LARGE_ARRAY_SIZE = 200;
        var CORE_ERROR_TEXT = "Unsupported core-js use. Try https://npms.io/search?q=ponyfill.", FUNC_ERROR_TEXT = "Expected a function", INVALID_TEMPL_VAR_ERROR_TEXT = "Invalid `variable` option passed into `_.template`", INVALID_TEMPL_IMPORTS_ERROR_TEXT = "Invalid `imports` option passed into `_.template`";
        var HASH_UNDEFINED = "__lodash_hash_undefined__";
        var MAX_MEMOIZE_SIZE = 500;
        var PLACEHOLDER = "__lodash_placeholder__";
        var CLONE_DEEP_FLAG = 1, CLONE_FLAT_FLAG = 2, CLONE_SYMBOLS_FLAG = 4;
        var COMPARE_PARTIAL_FLAG = 1, COMPARE_UNORDERED_FLAG = 2;
        var WRAP_BIND_FLAG = 1, WRAP_BIND_KEY_FLAG = 2, WRAP_CURRY_BOUND_FLAG = 4, WRAP_CURRY_FLAG = 8, WRAP_CURRY_RIGHT_FLAG = 16, WRAP_PARTIAL_FLAG = 32, WRAP_PARTIAL_RIGHT_FLAG = 64, WRAP_ARY_FLAG = 128, WRAP_REARG_FLAG = 256, WRAP_FLIP_FLAG = 512;
        var DEFAULT_TRUNC_LENGTH = 30, DEFAULT_TRUNC_OMISSION = "...";
        var HOT_COUNT = 800, HOT_SPAN = 16;
        var LAZY_FILTER_FLAG = 1, LAZY_MAP_FLAG = 2, LAZY_WHILE_FLAG = 3;
        var INFINITY = 1 / 0, MAX_SAFE_INTEGER = 9007199254740991, MAX_INTEGER = 17976931348623157e292, NAN = 0 / 0;
        var MAX_ARRAY_LENGTH = 4294967295, MAX_ARRAY_INDEX = MAX_ARRAY_LENGTH - 1, HALF_MAX_ARRAY_LENGTH = MAX_ARRAY_LENGTH >>> 1;
        var wrapFlags = [
          ["ary", WRAP_ARY_FLAG],
          ["bind", WRAP_BIND_FLAG],
          ["bindKey", WRAP_BIND_KEY_FLAG],
          ["curry", WRAP_CURRY_FLAG],
          ["curryRight", WRAP_CURRY_RIGHT_FLAG],
          ["flip", WRAP_FLIP_FLAG],
          ["partial", WRAP_PARTIAL_FLAG],
          ["partialRight", WRAP_PARTIAL_RIGHT_FLAG],
          ["rearg", WRAP_REARG_FLAG]
        ];
        var argsTag = "[object Arguments]", arrayTag = "[object Array]", asyncTag = "[object AsyncFunction]", boolTag = "[object Boolean]", dateTag = "[object Date]", domExcTag = "[object DOMException]", errorTag = "[object Error]", funcTag = "[object Function]", genTag = "[object GeneratorFunction]", mapTag = "[object Map]", numberTag = "[object Number]", nullTag = "[object Null]", objectTag = "[object Object]", promiseTag = "[object Promise]", proxyTag = "[object Proxy]", regexpTag = "[object RegExp]", setTag = "[object Set]", stringTag = "[object String]", symbolTag = "[object Symbol]", undefinedTag = "[object Undefined]", weakMapTag = "[object WeakMap]", weakSetTag = "[object WeakSet]";
        var arrayBufferTag = "[object ArrayBuffer]", dataViewTag = "[object DataView]", float32Tag = "[object Float32Array]", float64Tag = "[object Float64Array]", int8Tag = "[object Int8Array]", int16Tag = "[object Int16Array]", int32Tag = "[object Int32Array]", uint8Tag = "[object Uint8Array]", uint8ClampedTag = "[object Uint8ClampedArray]", uint16Tag = "[object Uint16Array]", uint32Tag = "[object Uint32Array]";
        var reEmptyStringLeading = /\b__p \+= '';/g, reEmptyStringMiddle = /\b(__p \+=) '' \+/g, reEmptyStringTrailing = /(__e\(.*?\)|\b__t\)) \+\n'';/g;
        var reEscapedHtml = /&(?:amp|lt|gt|quot|#39);/g, reUnescapedHtml = /[&<>"']/g, reHasEscapedHtml = RegExp(reEscapedHtml.source), reHasUnescapedHtml = RegExp(reUnescapedHtml.source);
        var reEscape = /<%-([\s\S]+?)%>/g, reEvaluate = /<%([\s\S]+?)%>/g, reInterpolate = /<%=([\s\S]+?)%>/g;
        var reIsDeepProp = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/, reIsPlainProp = /^\w*$/, rePropName = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g;
        var reRegExpChar = /[\\^$.*+?()[\]{}|]/g, reHasRegExpChar = RegExp(reRegExpChar.source);
        var reTrimStart = /^\s+/;
        var reWhitespace = /\s/;
        var reWrapComment = /\{(?:\n\/\* \[wrapped with .+\] \*\/)?\n?/, reWrapDetails = /\{\n\/\* \[wrapped with (.+)\] \*/, reSplitDetails = /,? & /;
        var reAsciiWord = /[^\x00-\x2f\x3a-\x40\x5b-\x60\x7b-\x7f]+/g;
        var reForbiddenIdentifierChars = /[()=,{}\[\]\/\s]/;
        var reEscapeChar = /\\(\\)?/g;
        var reEsTemplate = /\$\{([^\\}]*(?:\\.[^\\}]*)*)\}/g;
        var reFlags = /\w*$/;
        var reIsBadHex = /^[-+]0x[0-9a-f]+$/i;
        var reIsBinary = /^0b[01]+$/i;
        var reIsHostCtor = /^\[object .+?Constructor\]$/;
        var reIsOctal = /^0o[0-7]+$/i;
        var reIsUint = /^(?:0|[1-9]\d*)$/;
        var reLatin = /[\xc0-\xd6\xd8-\xf6\xf8-\xff\u0100-\u017f]/g;
        var reNoMatch = /($^)/;
        var reUnescapedString = /['\n\r\u2028\u2029\\]/g;
        var rsAstralRange = "\\ud800-\\udfff", rsComboMarksRange = "\\u0300-\\u036f", reComboHalfMarksRange = "\\ufe20-\\ufe2f", rsComboSymbolsRange = "\\u20d0-\\u20ff", rsComboRange = rsComboMarksRange + reComboHalfMarksRange + rsComboSymbolsRange, rsDingbatRange = "\\u2700-\\u27bf", rsLowerRange = "a-z\\xdf-\\xf6\\xf8-\\xff", rsMathOpRange = "\\xac\\xb1\\xd7\\xf7", rsNonCharRange = "\\x00-\\x2f\\x3a-\\x40\\x5b-\\x60\\x7b-\\xbf", rsPunctuationRange = "\\u2000-\\u206f", rsSpaceRange = " \\t\\x0b\\f\\xa0\\ufeff\\n\\r\\u2028\\u2029\\u1680\\u180e\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a\\u202f\\u205f\\u3000", rsUpperRange = "A-Z\\xc0-\\xd6\\xd8-\\xde", rsVarRange = "\\ufe0e\\ufe0f", rsBreakRange = rsMathOpRange + rsNonCharRange + rsPunctuationRange + rsSpaceRange;
        var rsApos = "['\u2019]", rsAstral = "[" + rsAstralRange + "]", rsBreak = "[" + rsBreakRange + "]", rsCombo = "[" + rsComboRange + "]", rsDigits = "\\d+", rsDingbat = "[" + rsDingbatRange + "]", rsLower = "[" + rsLowerRange + "]", rsMisc = "[^" + rsAstralRange + rsBreakRange + rsDigits + rsDingbatRange + rsLowerRange + rsUpperRange + "]", rsFitz = "\\ud83c[\\udffb-\\udfff]", rsModifier = "(?:" + rsCombo + "|" + rsFitz + ")", rsNonAstral = "[^" + rsAstralRange + "]", rsRegional = "(?:\\ud83c[\\udde6-\\uddff]){2}", rsSurrPair = "[\\ud800-\\udbff][\\udc00-\\udfff]", rsUpper = "[" + rsUpperRange + "]", rsZWJ = "\\u200d";
        var rsMiscLower = "(?:" + rsLower + "|" + rsMisc + ")", rsMiscUpper = "(?:" + rsUpper + "|" + rsMisc + ")", rsOptContrLower = "(?:" + rsApos + "(?:d|ll|m|re|s|t|ve))?", rsOptContrUpper = "(?:" + rsApos + "(?:D|LL|M|RE|S|T|VE))?", reOptMod = rsModifier + "?", rsOptVar = "[" + rsVarRange + "]?", rsOptJoin = "(?:" + rsZWJ + "(?:" + [rsNonAstral, rsRegional, rsSurrPair].join("|") + ")" + rsOptVar + reOptMod + ")*", rsOrdLower = "\\d*(?:1st|2nd|3rd|(?![123])\\dth)(?=\\b|[A-Z_])", rsOrdUpper = "\\d*(?:1ST|2ND|3RD|(?![123])\\dTH)(?=\\b|[a-z_])", rsSeq = rsOptVar + reOptMod + rsOptJoin, rsEmoji = "(?:" + [rsDingbat, rsRegional, rsSurrPair].join("|") + ")" + rsSeq, rsSymbol = "(?:" + [rsNonAstral + rsCombo + "?", rsCombo, rsRegional, rsSurrPair, rsAstral].join("|") + ")";
        var reApos = RegExp(rsApos, "g");
        var reComboMark = RegExp(rsCombo, "g");
        var reUnicode = RegExp(rsFitz + "(?=" + rsFitz + ")|" + rsSymbol + rsSeq, "g");
        var reUnicodeWord = RegExp([
          rsUpper + "?" + rsLower + "+" + rsOptContrLower + "(?=" + [rsBreak, rsUpper, "$"].join("|") + ")",
          rsMiscUpper + "+" + rsOptContrUpper + "(?=" + [rsBreak, rsUpper + rsMiscLower, "$"].join("|") + ")",
          rsUpper + "?" + rsMiscLower + "+" + rsOptContrLower,
          rsUpper + "+" + rsOptContrUpper,
          rsOrdUpper,
          rsOrdLower,
          rsDigits,
          rsEmoji
        ].join("|"), "g");
        var reHasUnicode = RegExp("[" + rsZWJ + rsAstralRange + rsComboRange + rsVarRange + "]");
        var reHasUnicodeWord = /[a-z][A-Z]|[A-Z]{2}[a-z]|[0-9][a-zA-Z]|[a-zA-Z][0-9]|[^a-zA-Z0-9 ]/;
        var contextProps = [
          "Array",
          "Buffer",
          "DataView",
          "Date",
          "Error",
          "Float32Array",
          "Float64Array",
          "Function",
          "Int8Array",
          "Int16Array",
          "Int32Array",
          "Map",
          "Math",
          "Object",
          "Promise",
          "RegExp",
          "Set",
          "String",
          "Symbol",
          "TypeError",
          "Uint8Array",
          "Uint8ClampedArray",
          "Uint16Array",
          "Uint32Array",
          "WeakMap",
          "_",
          "clearTimeout",
          "isFinite",
          "parseInt",
          "setTimeout"
        ];
        var templateCounter = -1;
        var typedArrayTags = {};
        typedArrayTags[float32Tag] = typedArrayTags[float64Tag] = typedArrayTags[int8Tag] = typedArrayTags[int16Tag] = typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] = typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] = typedArrayTags[uint32Tag] = true;
        typedArrayTags[argsTag] = typedArrayTags[arrayTag] = typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] = typedArrayTags[dataViewTag] = typedArrayTags[dateTag] = typedArrayTags[errorTag] = typedArrayTags[funcTag] = typedArrayTags[mapTag] = typedArrayTags[numberTag] = typedArrayTags[objectTag] = typedArrayTags[regexpTag] = typedArrayTags[setTag] = typedArrayTags[stringTag] = typedArrayTags[weakMapTag] = false;
        var cloneableTags = {};
        cloneableTags[argsTag] = cloneableTags[arrayTag] = cloneableTags[arrayBufferTag] = cloneableTags[dataViewTag] = cloneableTags[boolTag] = cloneableTags[dateTag] = cloneableTags[float32Tag] = cloneableTags[float64Tag] = cloneableTags[int8Tag] = cloneableTags[int16Tag] = cloneableTags[int32Tag] = cloneableTags[mapTag] = cloneableTags[numberTag] = cloneableTags[objectTag] = cloneableTags[regexpTag] = cloneableTags[setTag] = cloneableTags[stringTag] = cloneableTags[symbolTag] = cloneableTags[uint8Tag] = cloneableTags[uint8ClampedTag] = cloneableTags[uint16Tag] = cloneableTags[uint32Tag] = true;
        cloneableTags[errorTag] = cloneableTags[funcTag] = cloneableTags[weakMapTag] = false;
        var deburredLetters = {
          // Latin-1 Supplement block.
          "\xC0": "A",
          "\xC1": "A",
          "\xC2": "A",
          "\xC3": "A",
          "\xC4": "A",
          "\xC5": "A",
          "\xE0": "a",
          "\xE1": "a",
          "\xE2": "a",
          "\xE3": "a",
          "\xE4": "a",
          "\xE5": "a",
          "\xC7": "C",
          "\xE7": "c",
          "\xD0": "D",
          "\xF0": "d",
          "\xC8": "E",
          "\xC9": "E",
          "\xCA": "E",
          "\xCB": "E",
          "\xE8": "e",
          "\xE9": "e",
          "\xEA": "e",
          "\xEB": "e",
          "\xCC": "I",
          "\xCD": "I",
          "\xCE": "I",
          "\xCF": "I",
          "\xEC": "i",
          "\xED": "i",
          "\xEE": "i",
          "\xEF": "i",
          "\xD1": "N",
          "\xF1": "n",
          "\xD2": "O",
          "\xD3": "O",
          "\xD4": "O",
          "\xD5": "O",
          "\xD6": "O",
          "\xD8": "O",
          "\xF2": "o",
          "\xF3": "o",
          "\xF4": "o",
          "\xF5": "o",
          "\xF6": "o",
          "\xF8": "o",
          "\xD9": "U",
          "\xDA": "U",
          "\xDB": "U",
          "\xDC": "U",
          "\xF9": "u",
          "\xFA": "u",
          "\xFB": "u",
          "\xFC": "u",
          "\xDD": "Y",
          "\xFD": "y",
          "\xFF": "y",
          "\xC6": "Ae",
          "\xE6": "ae",
          "\xDE": "Th",
          "\xFE": "th",
          "\xDF": "ss",
          // Latin Extended-A block.
          "\u0100": "A",
          "\u0102": "A",
          "\u0104": "A",
          "\u0101": "a",
          "\u0103": "a",
          "\u0105": "a",
          "\u0106": "C",
          "\u0108": "C",
          "\u010A": "C",
          "\u010C": "C",
          "\u0107": "c",
          "\u0109": "c",
          "\u010B": "c",
          "\u010D": "c",
          "\u010E": "D",
          "\u0110": "D",
          "\u010F": "d",
          "\u0111": "d",
          "\u0112": "E",
          "\u0114": "E",
          "\u0116": "E",
          "\u0118": "E",
          "\u011A": "E",
          "\u0113": "e",
          "\u0115": "e",
          "\u0117": "e",
          "\u0119": "e",
          "\u011B": "e",
          "\u011C": "G",
          "\u011E": "G",
          "\u0120": "G",
          "\u0122": "G",
          "\u011D": "g",
          "\u011F": "g",
          "\u0121": "g",
          "\u0123": "g",
          "\u0124": "H",
          "\u0126": "H",
          "\u0125": "h",
          "\u0127": "h",
          "\u0128": "I",
          "\u012A": "I",
          "\u012C": "I",
          "\u012E": "I",
          "\u0130": "I",
          "\u0129": "i",
          "\u012B": "i",
          "\u012D": "i",
          "\u012F": "i",
          "\u0131": "i",
          "\u0134": "J",
          "\u0135": "j",
          "\u0136": "K",
          "\u0137": "k",
          "\u0138": "k",
          "\u0139": "L",
          "\u013B": "L",
          "\u013D": "L",
          "\u013F": "L",
          "\u0141": "L",
          "\u013A": "l",
          "\u013C": "l",
          "\u013E": "l",
          "\u0140": "l",
          "\u0142": "l",
          "\u0143": "N",
          "\u0145": "N",
          "\u0147": "N",
          "\u014A": "N",
          "\u0144": "n",
          "\u0146": "n",
          "\u0148": "n",
          "\u014B": "n",
          "\u014C": "O",
          "\u014E": "O",
          "\u0150": "O",
          "\u014D": "o",
          "\u014F": "o",
          "\u0151": "o",
          "\u0154": "R",
          "\u0156": "R",
          "\u0158": "R",
          "\u0155": "r",
          "\u0157": "r",
          "\u0159": "r",
          "\u015A": "S",
          "\u015C": "S",
          "\u015E": "S",
          "\u0160": "S",
          "\u015B": "s",
          "\u015D": "s",
          "\u015F": "s",
          "\u0161": "s",
          "\u0162": "T",
          "\u0164": "T",
          "\u0166": "T",
          "\u0163": "t",
          "\u0165": "t",
          "\u0167": "t",
          "\u0168": "U",
          "\u016A": "U",
          "\u016C": "U",
          "\u016E": "U",
          "\u0170": "U",
          "\u0172": "U",
          "\u0169": "u",
          "\u016B": "u",
          "\u016D": "u",
          "\u016F": "u",
          "\u0171": "u",
          "\u0173": "u",
          "\u0174": "W",
          "\u0175": "w",
          "\u0176": "Y",
          "\u0177": "y",
          "\u0178": "Y",
          "\u0179": "Z",
          "\u017B": "Z",
          "\u017D": "Z",
          "\u017A": "z",
          "\u017C": "z",
          "\u017E": "z",
          "\u0132": "IJ",
          "\u0133": "ij",
          "\u0152": "Oe",
          "\u0153": "oe",
          "\u0149": "'n",
          "\u017F": "s"
        };
        var htmlEscapes = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        };
        var htmlUnescapes = {
          "&amp;": "&",
          "&lt;": "<",
          "&gt;": ">",
          "&quot;": '"',
          "&#39;": "'"
        };
        var stringEscapes = {
          "\\": "\\",
          "'": "'",
          "\n": "n",
          "\r": "r",
          "\u2028": "u2028",
          "\u2029": "u2029"
        };
        var freeParseFloat = parseFloat, freeParseInt = parseInt;
        var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
        var freeSelf = typeof self == "object" && self && self.Object === Object && self;
        var root = freeGlobal || freeSelf || Function("return this")();
        var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
        var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
        var moduleExports = freeModule && freeModule.exports === freeExports;
        var freeProcess = moduleExports && freeGlobal.process;
        var nodeUtil = (function() {
          try {
            var types = freeModule && freeModule.require && freeModule.require("util").types;
            if (types) {
              return types;
            }
            return freeProcess && freeProcess.binding && freeProcess.binding("util");
          } catch (e) {
          }
        })();
        var nodeIsArrayBuffer = nodeUtil && nodeUtil.isArrayBuffer, nodeIsDate = nodeUtil && nodeUtil.isDate, nodeIsMap = nodeUtil && nodeUtil.isMap, nodeIsRegExp = nodeUtil && nodeUtil.isRegExp, nodeIsSet = nodeUtil && nodeUtil.isSet, nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;
        function apply(func, thisArg, args) {
          switch (args.length) {
            case 0:
              return func.call(thisArg);
            case 1:
              return func.call(thisArg, args[0]);
            case 2:
              return func.call(thisArg, args[0], args[1]);
            case 3:
              return func.call(thisArg, args[0], args[1], args[2]);
          }
          return func.apply(thisArg, args);
        }
        function arrayAggregator(array, setter, iteratee, accumulator) {
          var index = -1, length = array == null ? 0 : array.length;
          while (++index < length) {
            var value = array[index];
            setter(accumulator, value, iteratee(value), array);
          }
          return accumulator;
        }
        function arrayEach(array, iteratee) {
          var index = -1, length = array == null ? 0 : array.length;
          while (++index < length) {
            if (iteratee(array[index], index, array) === false) {
              break;
            }
          }
          return array;
        }
        function arrayEachRight(array, iteratee) {
          var length = array == null ? 0 : array.length;
          while (length--) {
            if (iteratee(array[length], length, array) === false) {
              break;
            }
          }
          return array;
        }
        function arrayEvery(array, predicate) {
          var index = -1, length = array == null ? 0 : array.length;
          while (++index < length) {
            if (!predicate(array[index], index, array)) {
              return false;
            }
          }
          return true;
        }
        function arrayFilter(array, predicate) {
          var index = -1, length = array == null ? 0 : array.length, resIndex = 0, result = [];
          while (++index < length) {
            var value = array[index];
            if (predicate(value, index, array)) {
              result[resIndex++] = value;
            }
          }
          return result;
        }
        function arrayIncludes(array, value) {
          var length = array == null ? 0 : array.length;
          return !!length && baseIndexOf(array, value, 0) > -1;
        }
        function arrayIncludesWith(array, value, comparator) {
          var index = -1, length = array == null ? 0 : array.length;
          while (++index < length) {
            if (comparator(value, array[index])) {
              return true;
            }
          }
          return false;
        }
        function arrayMap(array, iteratee) {
          var index = -1, length = array == null ? 0 : array.length, result = Array(length);
          while (++index < length) {
            result[index] = iteratee(array[index], index, array);
          }
          return result;
        }
        function arrayPush(array, values) {
          var index = -1, length = values.length, offset = array.length;
          while (++index < length) {
            array[offset + index] = values[index];
          }
          return array;
        }
        function arrayReduce(array, iteratee, accumulator, initAccum) {
          var index = -1, length = array == null ? 0 : array.length;
          if (initAccum && length) {
            accumulator = array[++index];
          }
          while (++index < length) {
            accumulator = iteratee(accumulator, array[index], index, array);
          }
          return accumulator;
        }
        function arrayReduceRight(array, iteratee, accumulator, initAccum) {
          var length = array == null ? 0 : array.length;
          if (initAccum && length) {
            accumulator = array[--length];
          }
          while (length--) {
            accumulator = iteratee(accumulator, array[length], length, array);
          }
          return accumulator;
        }
        function arraySome(array, predicate) {
          var index = -1, length = array == null ? 0 : array.length;
          while (++index < length) {
            if (predicate(array[index], index, array)) {
              return true;
            }
          }
          return false;
        }
        var asciiSize = baseProperty("length");
        function asciiToArray(string) {
          return string.split("");
        }
        function asciiWords(string) {
          return string.match(reAsciiWord) || [];
        }
        function baseFindKey(collection, predicate, eachFunc) {
          var result;
          eachFunc(collection, function(value, key, collection2) {
            if (predicate(value, key, collection2)) {
              result = key;
              return false;
            }
          });
          return result;
        }
        function baseFindIndex(array, predicate, fromIndex, fromRight) {
          var length = array.length, index = fromIndex + (fromRight ? 1 : -1);
          while (fromRight ? index-- : ++index < length) {
            if (predicate(array[index], index, array)) {
              return index;
            }
          }
          return -1;
        }
        function baseIndexOf(array, value, fromIndex) {
          return value === value ? strictIndexOf(array, value, fromIndex) : baseFindIndex(array, baseIsNaN, fromIndex);
        }
        function baseIndexOfWith(array, value, fromIndex, comparator) {
          var index = fromIndex - 1, length = array.length;
          while (++index < length) {
            if (comparator(array[index], value)) {
              return index;
            }
          }
          return -1;
        }
        function baseIsNaN(value) {
          return value !== value;
        }
        function baseMean(array, iteratee) {
          var length = array == null ? 0 : array.length;
          return length ? baseSum(array, iteratee) / length : NAN;
        }
        function baseProperty(key) {
          return function(object) {
            return object == null ? undefined2 : object[key];
          };
        }
        function basePropertyOf(object) {
          return function(key) {
            return object == null ? undefined2 : object[key];
          };
        }
        function baseReduce(collection, iteratee, accumulator, initAccum, eachFunc) {
          eachFunc(collection, function(value, index, collection2) {
            accumulator = initAccum ? (initAccum = false, value) : iteratee(accumulator, value, index, collection2);
          });
          return accumulator;
        }
        function baseSortBy(array, comparer) {
          var length = array.length;
          array.sort(comparer);
          while (length--) {
            array[length] = array[length].value;
          }
          return array;
        }
        function baseSum(array, iteratee) {
          var result, index = -1, length = array.length;
          while (++index < length) {
            var current = iteratee(array[index]);
            if (current !== undefined2) {
              result = result === undefined2 ? current : result + current;
            }
          }
          return result;
        }
        function baseTimes(n, iteratee) {
          var index = -1, result = Array(n);
          while (++index < n) {
            result[index] = iteratee(index);
          }
          return result;
        }
        function baseToPairs(object, props) {
          return arrayMap(props, function(key) {
            return [key, object[key]];
          });
        }
        function baseTrim(string) {
          return string ? string.slice(0, trimmedEndIndex(string) + 1).replace(reTrimStart, "") : string;
        }
        function baseUnary(func) {
          return function(value) {
            return func(value);
          };
        }
        function baseValues(object, props) {
          return arrayMap(props, function(key) {
            return object[key];
          });
        }
        function cacheHas(cache, key) {
          return cache.has(key);
        }
        function charsStartIndex(strSymbols, chrSymbols) {
          var index = -1, length = strSymbols.length;
          while (++index < length && baseIndexOf(chrSymbols, strSymbols[index], 0) > -1) {
          }
          return index;
        }
        function charsEndIndex(strSymbols, chrSymbols) {
          var index = strSymbols.length;
          while (index-- && baseIndexOf(chrSymbols, strSymbols[index], 0) > -1) {
          }
          return index;
        }
        function countHolders(array, placeholder) {
          var length = array.length, result = 0;
          while (length--) {
            if (array[length] === placeholder) {
              ++result;
            }
          }
          return result;
        }
        var deburrLetter = basePropertyOf(deburredLetters);
        var escapeHtmlChar = basePropertyOf(htmlEscapes);
        function escapeStringChar(chr) {
          return "\\" + stringEscapes[chr];
        }
        function getValue(object, key) {
          return object == null ? undefined2 : object[key];
        }
        function hasUnicode(string) {
          return reHasUnicode.test(string);
        }
        function hasUnicodeWord(string) {
          return reHasUnicodeWord.test(string);
        }
        function iteratorToArray(iterator) {
          var data, result = [];
          while (!(data = iterator.next()).done) {
            result.push(data.value);
          }
          return result;
        }
        function mapToArray(map) {
          var index = -1, result = Array(map.size);
          map.forEach(function(value, key) {
            result[++index] = [key, value];
          });
          return result;
        }
        function overArg(func, transform) {
          return function(arg) {
            return func(transform(arg));
          };
        }
        function replaceHolders(array, placeholder) {
          var index = -1, length = array.length, resIndex = 0, result = [];
          while (++index < length) {
            var value = array[index];
            if (value === placeholder || value === PLACEHOLDER) {
              array[index] = PLACEHOLDER;
              result[resIndex++] = index;
            }
          }
          return result;
        }
        function setToArray(set) {
          var index = -1, result = Array(set.size);
          set.forEach(function(value) {
            result[++index] = value;
          });
          return result;
        }
        function setToPairs(set) {
          var index = -1, result = Array(set.size);
          set.forEach(function(value) {
            result[++index] = [value, value];
          });
          return result;
        }
        function strictIndexOf(array, value, fromIndex) {
          var index = fromIndex - 1, length = array.length;
          while (++index < length) {
            if (array[index] === value) {
              return index;
            }
          }
          return -1;
        }
        function strictLastIndexOf(array, value, fromIndex) {
          var index = fromIndex + 1;
          while (index--) {
            if (array[index] === value) {
              return index;
            }
          }
          return index;
        }
        function stringSize(string) {
          return hasUnicode(string) ? unicodeSize(string) : asciiSize(string);
        }
        function stringToArray(string) {
          return hasUnicode(string) ? unicodeToArray(string) : asciiToArray(string);
        }
        function trimmedEndIndex(string) {
          var index = string.length;
          while (index-- && reWhitespace.test(string.charAt(index))) {
          }
          return index;
        }
        var unescapeHtmlChar = basePropertyOf(htmlUnescapes);
        function unicodeSize(string) {
          var result = reUnicode.lastIndex = 0;
          while (reUnicode.test(string)) {
            ++result;
          }
          return result;
        }
        function unicodeToArray(string) {
          return string.match(reUnicode) || [];
        }
        function unicodeWords(string) {
          return string.match(reUnicodeWord) || [];
        }
        var runInContext = (function runInContext2(context) {
          context = context == null ? root : _.defaults(root.Object(), context, _.pick(root, contextProps));
          var Array2 = context.Array, Date2 = context.Date, Error2 = context.Error, Function2 = context.Function, Math2 = context.Math, Object2 = context.Object, RegExp2 = context.RegExp, String2 = context.String, TypeError2 = context.TypeError;
          var arrayProto = Array2.prototype, funcProto = Function2.prototype, objectProto = Object2.prototype;
          var coreJsData = context["__core-js_shared__"];
          var funcToString = funcProto.toString;
          var hasOwnProperty2 = objectProto.hasOwnProperty;
          var idCounter = 0;
          var maskSrcKey = (function() {
            var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || "");
            return uid ? "Symbol(src)_1." + uid : "";
          })();
          var nativeObjectToString = objectProto.toString;
          var objectCtorString = funcToString.call(Object2);
          var oldDash = root._;
          var reIsNative = RegExp2(
            "^" + funcToString.call(hasOwnProperty2).replace(reRegExpChar, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$"
          );
          var Buffer2 = moduleExports ? context.Buffer : undefined2, Symbol2 = context.Symbol, Uint8Array2 = context.Uint8Array, allocUnsafe = Buffer2 ? Buffer2.allocUnsafe : undefined2, getPrototype = overArg(Object2.getPrototypeOf, Object2), objectCreate = Object2.create, propertyIsEnumerable = objectProto.propertyIsEnumerable, splice = arrayProto.splice, spreadableSymbol = Symbol2 ? Symbol2.isConcatSpreadable : undefined2, symIterator = Symbol2 ? Symbol2.iterator : undefined2, symToStringTag = Symbol2 ? Symbol2.toStringTag : undefined2;
          var defineProperty = (function() {
            try {
              var func = getNative(Object2, "defineProperty");
              func({}, "", {});
              return func;
            } catch (e) {
            }
          })();
          var ctxClearTimeout = context.clearTimeout !== root.clearTimeout && context.clearTimeout, ctxNow = Date2 && Date2.now !== root.Date.now && Date2.now, ctxSetTimeout = context.setTimeout !== root.setTimeout && context.setTimeout;
          var nativeCeil = Math2.ceil, nativeFloor = Math2.floor, nativeGetSymbols = Object2.getOwnPropertySymbols, nativeIsBuffer = Buffer2 ? Buffer2.isBuffer : undefined2, nativeIsFinite = context.isFinite, nativeJoin = arrayProto.join, nativeKeys = overArg(Object2.keys, Object2), nativeMax = Math2.max, nativeMin = Math2.min, nativeNow = Date2.now, nativeParseInt = context.parseInt, nativeRandom = Math2.random, nativeReverse = arrayProto.reverse;
          var DataView = getNative(context, "DataView"), Map2 = getNative(context, "Map"), Promise2 = getNative(context, "Promise"), Set2 = getNative(context, "Set"), WeakMap = getNative(context, "WeakMap"), nativeCreate = getNative(Object2, "create");
          var metaMap = WeakMap && new WeakMap();
          var realNames = {};
          var dataViewCtorString = toSource(DataView), mapCtorString = toSource(Map2), promiseCtorString = toSource(Promise2), setCtorString = toSource(Set2), weakMapCtorString = toSource(WeakMap);
          var symbolProto = Symbol2 ? Symbol2.prototype : undefined2, symbolValueOf = symbolProto ? symbolProto.valueOf : undefined2, symbolToString = symbolProto ? symbolProto.toString : undefined2;
          function lodash(value) {
            if (isObjectLike(value) && !isArray(value) && !(value instanceof LazyWrapper)) {
              if (value instanceof LodashWrapper) {
                return value;
              }
              if (hasOwnProperty2.call(value, "__wrapped__")) {
                return wrapperClone(value);
              }
            }
            return new LodashWrapper(value);
          }
          var baseCreate = /* @__PURE__ */ (function() {
            function object() {
            }
            return function(proto) {
              if (!isObject(proto)) {
                return {};
              }
              if (objectCreate) {
                return objectCreate(proto);
              }
              object.prototype = proto;
              var result2 = new object();
              object.prototype = undefined2;
              return result2;
            };
          })();
          function baseLodash() {
          }
          function LodashWrapper(value, chainAll) {
            this.__wrapped__ = value;
            this.__actions__ = [];
            this.__chain__ = !!chainAll;
            this.__index__ = 0;
            this.__values__ = undefined2;
          }
          lodash.templateSettings = {
            /**
             * Used to detect `data` property values to be HTML-escaped.
             *
             * @memberOf _.templateSettings
             * @type {RegExp}
             */
            "escape": reEscape,
            /**
             * Used to detect code to be evaluated.
             *
             * @memberOf _.templateSettings
             * @type {RegExp}
             */
            "evaluate": reEvaluate,
            /**
             * Used to detect `data` property values to inject.
             *
             * @memberOf _.templateSettings
             * @type {RegExp}
             */
            "interpolate": reInterpolate,
            /**
             * Used to reference the data object in the template text.
             *
             * @memberOf _.templateSettings
             * @type {string}
             */
            "variable": "",
            /**
             * Used to import variables into the compiled template.
             *
             * @memberOf _.templateSettings
             * @type {Object}
             */
            "imports": {
              /**
               * A reference to the `lodash` function.
               *
               * @memberOf _.templateSettings.imports
               * @type {Function}
               */
              "_": lodash
            }
          };
          lodash.prototype = baseLodash.prototype;
          lodash.prototype.constructor = lodash;
          LodashWrapper.prototype = baseCreate(baseLodash.prototype);
          LodashWrapper.prototype.constructor = LodashWrapper;
          function LazyWrapper(value) {
            this.__wrapped__ = value;
            this.__actions__ = [];
            this.__dir__ = 1;
            this.__filtered__ = false;
            this.__iteratees__ = [];
            this.__takeCount__ = MAX_ARRAY_LENGTH;
            this.__views__ = [];
          }
          function lazyClone() {
            var result2 = new LazyWrapper(this.__wrapped__);
            result2.__actions__ = copyArray(this.__actions__);
            result2.__dir__ = this.__dir__;
            result2.__filtered__ = this.__filtered__;
            result2.__iteratees__ = copyArray(this.__iteratees__);
            result2.__takeCount__ = this.__takeCount__;
            result2.__views__ = copyArray(this.__views__);
            return result2;
          }
          function lazyReverse() {
            if (this.__filtered__) {
              var result2 = new LazyWrapper(this);
              result2.__dir__ = -1;
              result2.__filtered__ = true;
            } else {
              result2 = this.clone();
              result2.__dir__ *= -1;
            }
            return result2;
          }
          function lazyValue() {
            var array = this.__wrapped__.value(), dir = this.__dir__, isArr = isArray(array), isRight = dir < 0, arrLength = isArr ? array.length : 0, view = getView(0, arrLength, this.__views__), start = view.start, end = view.end, length = end - start, index = isRight ? end : start - 1, iteratees = this.__iteratees__, iterLength = iteratees.length, resIndex = 0, takeCount = nativeMin(length, this.__takeCount__);
            if (!isArr || !isRight && arrLength == length && takeCount == length) {
              return baseWrapperValue(array, this.__actions__);
            }
            var result2 = [];
            outer:
              while (length-- && resIndex < takeCount) {
                index += dir;
                var iterIndex = -1, value = array[index];
                while (++iterIndex < iterLength) {
                  var data = iteratees[iterIndex], iteratee2 = data.iteratee, type = data.type, computed = iteratee2(value);
                  if (type == LAZY_MAP_FLAG) {
                    value = computed;
                  } else if (!computed) {
                    if (type == LAZY_FILTER_FLAG) {
                      continue outer;
                    } else {
                      break outer;
                    }
                  }
                }
                result2[resIndex++] = value;
              }
            return result2;
          }
          LazyWrapper.prototype = baseCreate(baseLodash.prototype);
          LazyWrapper.prototype.constructor = LazyWrapper;
          function Hash(entries) {
            var index = -1, length = entries == null ? 0 : entries.length;
            this.clear();
            while (++index < length) {
              var entry = entries[index];
              this.set(entry[0], entry[1]);
            }
          }
          function hashClear() {
            this.__data__ = nativeCreate ? nativeCreate(null) : {};
            this.size = 0;
          }
          function hashDelete(key) {
            var result2 = this.has(key) && delete this.__data__[key];
            this.size -= result2 ? 1 : 0;
            return result2;
          }
          function hashGet(key) {
            var data = this.__data__;
            if (nativeCreate) {
              var result2 = data[key];
              return result2 === HASH_UNDEFINED ? undefined2 : result2;
            }
            return hasOwnProperty2.call(data, key) ? data[key] : undefined2;
          }
          function hashHas(key) {
            var data = this.__data__;
            return nativeCreate ? data[key] !== undefined2 : hasOwnProperty2.call(data, key);
          }
          function hashSet(key, value) {
            var data = this.__data__;
            this.size += this.has(key) ? 0 : 1;
            data[key] = nativeCreate && value === undefined2 ? HASH_UNDEFINED : value;
            return this;
          }
          Hash.prototype.clear = hashClear;
          Hash.prototype["delete"] = hashDelete;
          Hash.prototype.get = hashGet;
          Hash.prototype.has = hashHas;
          Hash.prototype.set = hashSet;
          function ListCache(entries) {
            var index = -1, length = entries == null ? 0 : entries.length;
            this.clear();
            while (++index < length) {
              var entry = entries[index];
              this.set(entry[0], entry[1]);
            }
          }
          function listCacheClear() {
            this.__data__ = [];
            this.size = 0;
          }
          function listCacheDelete(key) {
            var data = this.__data__, index = assocIndexOf(data, key);
            if (index < 0) {
              return false;
            }
            var lastIndex = data.length - 1;
            if (index == lastIndex) {
              data.pop();
            } else {
              splice.call(data, index, 1);
            }
            --this.size;
            return true;
          }
          function listCacheGet(key) {
            var data = this.__data__, index = assocIndexOf(data, key);
            return index < 0 ? undefined2 : data[index][1];
          }
          function listCacheHas(key) {
            return assocIndexOf(this.__data__, key) > -1;
          }
          function listCacheSet(key, value) {
            var data = this.__data__, index = assocIndexOf(data, key);
            if (index < 0) {
              ++this.size;
              data.push([key, value]);
            } else {
              data[index][1] = value;
            }
            return this;
          }
          ListCache.prototype.clear = listCacheClear;
          ListCache.prototype["delete"] = listCacheDelete;
          ListCache.prototype.get = listCacheGet;
          ListCache.prototype.has = listCacheHas;
          ListCache.prototype.set = listCacheSet;
          function MapCache(entries) {
            var index = -1, length = entries == null ? 0 : entries.length;
            this.clear();
            while (++index < length) {
              var entry = entries[index];
              this.set(entry[0], entry[1]);
            }
          }
          function mapCacheClear() {
            this.size = 0;
            this.__data__ = {
              "hash": new Hash(),
              "map": new (Map2 || ListCache)(),
              "string": new Hash()
            };
          }
          function mapCacheDelete(key) {
            var result2 = getMapData(this, key)["delete"](key);
            this.size -= result2 ? 1 : 0;
            return result2;
          }
          function mapCacheGet(key) {
            return getMapData(this, key).get(key);
          }
          function mapCacheHas(key) {
            return getMapData(this, key).has(key);
          }
          function mapCacheSet(key, value) {
            var data = getMapData(this, key), size2 = data.size;
            data.set(key, value);
            this.size += data.size == size2 ? 0 : 1;
            return this;
          }
          MapCache.prototype.clear = mapCacheClear;
          MapCache.prototype["delete"] = mapCacheDelete;
          MapCache.prototype.get = mapCacheGet;
          MapCache.prototype.has = mapCacheHas;
          MapCache.prototype.set = mapCacheSet;
          function SetCache(values2) {
            var index = -1, length = values2 == null ? 0 : values2.length;
            this.__data__ = new MapCache();
            while (++index < length) {
              this.add(values2[index]);
            }
          }
          function setCacheAdd(value) {
            this.__data__.set(value, HASH_UNDEFINED);
            return this;
          }
          function setCacheHas(value) {
            return this.__data__.has(value);
          }
          SetCache.prototype.add = SetCache.prototype.push = setCacheAdd;
          SetCache.prototype.has = setCacheHas;
          function Stack(entries) {
            var data = this.__data__ = new ListCache(entries);
            this.size = data.size;
          }
          function stackClear() {
            this.__data__ = new ListCache();
            this.size = 0;
          }
          function stackDelete(key) {
            var data = this.__data__, result2 = data["delete"](key);
            this.size = data.size;
            return result2;
          }
          function stackGet(key) {
            return this.__data__.get(key);
          }
          function stackHas(key) {
            return this.__data__.has(key);
          }
          function stackSet(key, value) {
            var data = this.__data__;
            if (data instanceof ListCache) {
              var pairs = data.__data__;
              if (!Map2 || pairs.length < LARGE_ARRAY_SIZE - 1) {
                pairs.push([key, value]);
                this.size = ++data.size;
                return this;
              }
              data = this.__data__ = new MapCache(pairs);
            }
            data.set(key, value);
            this.size = data.size;
            return this;
          }
          Stack.prototype.clear = stackClear;
          Stack.prototype["delete"] = stackDelete;
          Stack.prototype.get = stackGet;
          Stack.prototype.has = stackHas;
          Stack.prototype.set = stackSet;
          function arrayLikeKeys(value, inherited) {
            var isArr = isArray(value), isArg = !isArr && isArguments(value), isBuff = !isArr && !isArg && isBuffer(value), isType = !isArr && !isArg && !isBuff && isTypedArray(value), skipIndexes = isArr || isArg || isBuff || isType, result2 = skipIndexes ? baseTimes(value.length, String2) : [], length = result2.length;
            for (var key in value) {
              if ((inherited || hasOwnProperty2.call(value, key)) && !(skipIndexes && // Safari 9 has enumerable `arguments.length` in strict mode.
              (key == "length" || // Node.js 0.10 has enumerable non-index properties on buffers.
              isBuff && (key == "offset" || key == "parent") || // PhantomJS 2 has enumerable non-index properties on typed arrays.
              isType && (key == "buffer" || key == "byteLength" || key == "byteOffset") || // Skip index properties.
              isIndex(key, length)))) {
                result2.push(key);
              }
            }
            return result2;
          }
          function arraySample(array) {
            var length = array.length;
            return length ? array[baseRandom(0, length - 1)] : undefined2;
          }
          function arraySampleSize(array, n) {
            return shuffleSelf(copyArray(array), baseClamp(n, 0, array.length));
          }
          function arrayShuffle(array) {
            return shuffleSelf(copyArray(array));
          }
          function assignMergeValue(object, key, value) {
            if (value !== undefined2 && !eq(object[key], value) || value === undefined2 && !(key in object)) {
              baseAssignValue(object, key, value);
            }
          }
          function assignValue(object, key, value) {
            var objValue = object[key];
            if (!(hasOwnProperty2.call(object, key) && eq(objValue, value)) || value === undefined2 && !(key in object)) {
              baseAssignValue(object, key, value);
            }
          }
          function assocIndexOf(array, key) {
            var length = array.length;
            while (length--) {
              if (eq(array[length][0], key)) {
                return length;
              }
            }
            return -1;
          }
          function baseAggregator(collection, setter, iteratee2, accumulator) {
            baseEach(collection, function(value, key, collection2) {
              setter(accumulator, value, iteratee2(value), collection2);
            });
            return accumulator;
          }
          function baseAssign(object, source) {
            return object && copyObject(source, keys(source), object);
          }
          function baseAssignIn(object, source) {
            return object && copyObject(source, keysIn(source), object);
          }
          function baseAssignValue(object, key, value) {
            if (key == "__proto__" && defineProperty) {
              defineProperty(object, key, {
                "configurable": true,
                "enumerable": true,
                "value": value,
                "writable": true
              });
            } else {
              object[key] = value;
            }
          }
          function baseAt(object, paths) {
            var index = -1, length = paths.length, result2 = Array2(length), skip = object == null;
            while (++index < length) {
              result2[index] = skip ? undefined2 : get(object, paths[index]);
            }
            return result2;
          }
          function baseClamp(number, lower, upper) {
            if (number === number) {
              if (upper !== undefined2) {
                number = number <= upper ? number : upper;
              }
              if (lower !== undefined2) {
                number = number >= lower ? number : lower;
              }
            }
            return number;
          }
          function baseClone(value, bitmask, customizer, key, object, stack) {
            var result2, isDeep = bitmask & CLONE_DEEP_FLAG, isFlat = bitmask & CLONE_FLAT_FLAG, isFull = bitmask & CLONE_SYMBOLS_FLAG;
            if (customizer) {
              result2 = object ? customizer(value, key, object, stack) : customizer(value);
            }
            if (result2 !== undefined2) {
              return result2;
            }
            if (!isObject(value)) {
              return value;
            }
            var isArr = isArray(value);
            if (isArr) {
              result2 = initCloneArray(value);
              if (!isDeep) {
                return copyArray(value, result2);
              }
            } else {
              var tag = getTag(value), isFunc = tag == funcTag || tag == genTag;
              if (isBuffer(value)) {
                return cloneBuffer(value, isDeep);
              }
              if (tag == objectTag || tag == argsTag || isFunc && !object) {
                result2 = isFlat || isFunc ? {} : initCloneObject(value);
                if (!isDeep) {
                  return isFlat ? copySymbolsIn(value, baseAssignIn(result2, value)) : copySymbols(value, baseAssign(result2, value));
                }
              } else {
                if (!cloneableTags[tag]) {
                  return object ? value : {};
                }
                result2 = initCloneByTag(value, tag, isDeep);
              }
            }
            stack || (stack = new Stack());
            var stacked = stack.get(value);
            if (stacked) {
              return stacked;
            }
            stack.set(value, result2);
            if (isSet(value)) {
              value.forEach(function(subValue) {
                result2.add(baseClone(subValue, bitmask, customizer, subValue, value, stack));
              });
            } else if (isMap(value)) {
              value.forEach(function(subValue, key2) {
                result2.set(key2, baseClone(subValue, bitmask, customizer, key2, value, stack));
              });
            }
            var keysFunc = isFull ? isFlat ? getAllKeysIn : getAllKeys : isFlat ? keysIn : keys;
            var props = isArr ? undefined2 : keysFunc(value);
            arrayEach(props || value, function(subValue, key2) {
              if (props) {
                key2 = subValue;
                subValue = value[key2];
              }
              assignValue(result2, key2, baseClone(subValue, bitmask, customizer, key2, value, stack));
            });
            return result2;
          }
          function baseConforms(source) {
            var props = keys(source);
            return function(object) {
              return baseConformsTo(object, source, props);
            };
          }
          function baseConformsTo(object, source, props) {
            var length = props.length;
            if (object == null) {
              return !length;
            }
            object = Object2(object);
            while (length--) {
              var key = props[length], predicate = source[key], value = object[key];
              if (value === undefined2 && !(key in object) || !predicate(value)) {
                return false;
              }
            }
            return true;
          }
          function baseDelay(func, wait, args) {
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            return setTimeout2(function() {
              func.apply(undefined2, args);
            }, wait);
          }
          function baseDifference(array, values2, iteratee2, comparator) {
            var index = -1, includes2 = arrayIncludes, isCommon = true, length = array.length, result2 = [], valuesLength = values2.length;
            if (!length) {
              return result2;
            }
            if (iteratee2) {
              values2 = arrayMap(values2, baseUnary(iteratee2));
            }
            if (comparator) {
              includes2 = arrayIncludesWith;
              isCommon = false;
            } else if (values2.length >= LARGE_ARRAY_SIZE) {
              includes2 = cacheHas;
              isCommon = false;
              values2 = new SetCache(values2);
            }
            outer:
              while (++index < length) {
                var value = array[index], computed = iteratee2 == null ? value : iteratee2(value);
                value = comparator || value !== 0 ? value : 0;
                if (isCommon && computed === computed) {
                  var valuesIndex = valuesLength;
                  while (valuesIndex--) {
                    if (values2[valuesIndex] === computed) {
                      continue outer;
                    }
                  }
                  result2.push(value);
                } else if (!includes2(values2, computed, comparator)) {
                  result2.push(value);
                }
              }
            return result2;
          }
          var baseEach = createBaseEach(baseForOwn);
          var baseEachRight = createBaseEach(baseForOwnRight, true);
          function baseEvery(collection, predicate) {
            var result2 = true;
            baseEach(collection, function(value, index, collection2) {
              result2 = !!predicate(value, index, collection2);
              return result2;
            });
            return result2;
          }
          function baseExtremum(array, iteratee2, comparator) {
            var index = -1, length = array.length;
            while (++index < length) {
              var value = array[index], current = iteratee2(value);
              if (current != null && (computed === undefined2 ? current === current && !isSymbol(current) : comparator(current, computed))) {
                var computed = current, result2 = value;
              }
            }
            return result2;
          }
          function baseFill(array, value, start, end) {
            var length = array.length;
            start = toInteger(start);
            if (start < 0) {
              start = -start > length ? 0 : length + start;
            }
            end = end === undefined2 || end > length ? length : toInteger(end);
            if (end < 0) {
              end += length;
            }
            end = start > end ? 0 : toLength(end);
            while (start < end) {
              array[start++] = value;
            }
            return array;
          }
          function baseFilter(collection, predicate) {
            var result2 = [];
            baseEach(collection, function(value, index, collection2) {
              if (predicate(value, index, collection2)) {
                result2.push(value);
              }
            });
            return result2;
          }
          function baseFlatten(array, depth, predicate, isStrict, result2) {
            var index = -1, length = array.length;
            predicate || (predicate = isFlattenable);
            result2 || (result2 = []);
            while (++index < length) {
              var value = array[index];
              if (depth > 0 && predicate(value)) {
                if (depth > 1) {
                  baseFlatten(value, depth - 1, predicate, isStrict, result2);
                } else {
                  arrayPush(result2, value);
                }
              } else if (!isStrict) {
                result2[result2.length] = value;
              }
            }
            return result2;
          }
          var baseFor = createBaseFor();
          var baseForRight = createBaseFor(true);
          function baseForOwn(object, iteratee2) {
            return object && baseFor(object, iteratee2, keys);
          }
          function baseForOwnRight(object, iteratee2) {
            return object && baseForRight(object, iteratee2, keys);
          }
          function baseFunctions(object, props) {
            return arrayFilter(props, function(key) {
              return isFunction(object[key]);
            });
          }
          function baseGet(object, path) {
            path = castPath(path, object);
            var index = 0, length = path.length;
            while (object != null && index < length) {
              object = object[toKey(path[index++])];
            }
            return index && index == length ? object : undefined2;
          }
          function baseGetAllKeys(object, keysFunc, symbolsFunc) {
            var result2 = keysFunc(object);
            return isArray(object) ? result2 : arrayPush(result2, symbolsFunc(object));
          }
          function baseGetTag(value) {
            if (value == null) {
              return value === undefined2 ? undefinedTag : nullTag;
            }
            return symToStringTag && symToStringTag in Object2(value) ? getRawTag(value) : objectToString(value);
          }
          function baseGt(value, other) {
            return value > other;
          }
          function baseHas(object, key) {
            return object != null && hasOwnProperty2.call(object, key);
          }
          function baseHasIn(object, key) {
            return object != null && key in Object2(object);
          }
          function baseInRange(number, start, end) {
            return number >= nativeMin(start, end) && number < nativeMax(start, end);
          }
          function baseIntersection(arrays, iteratee2, comparator) {
            var includes2 = comparator ? arrayIncludesWith : arrayIncludes, length = arrays[0].length, othLength = arrays.length, othIndex = othLength, caches = Array2(othLength), maxLength = Infinity, result2 = [];
            while (othIndex--) {
              var array = arrays[othIndex];
              if (othIndex && iteratee2) {
                array = arrayMap(array, baseUnary(iteratee2));
              }
              maxLength = nativeMin(array.length, maxLength);
              caches[othIndex] = !comparator && (iteratee2 || length >= 120 && array.length >= 120) ? new SetCache(othIndex && array) : undefined2;
            }
            array = arrays[0];
            var index = -1, seen = caches[0];
            outer:
              while (++index < length && result2.length < maxLength) {
                var value = array[index], computed = iteratee2 ? iteratee2(value) : value;
                value = comparator || value !== 0 ? value : 0;
                if (!(seen ? cacheHas(seen, computed) : includes2(result2, computed, comparator))) {
                  othIndex = othLength;
                  while (--othIndex) {
                    var cache = caches[othIndex];
                    if (!(cache ? cacheHas(cache, computed) : includes2(arrays[othIndex], computed, comparator))) {
                      continue outer;
                    }
                  }
                  if (seen) {
                    seen.push(computed);
                  }
                  result2.push(value);
                }
              }
            return result2;
          }
          function baseInverter(object, setter, iteratee2, accumulator) {
            baseForOwn(object, function(value, key, object2) {
              setter(accumulator, iteratee2(value), key, object2);
            });
            return accumulator;
          }
          function baseInvoke(object, path, args) {
            path = castPath(path, object);
            object = parent(object, path);
            var func = object == null ? object : object[toKey(last(path))];
            return func == null ? undefined2 : apply(func, object, args);
          }
          function baseIsArguments(value) {
            return isObjectLike(value) && baseGetTag(value) == argsTag;
          }
          function baseIsArrayBuffer(value) {
            return isObjectLike(value) && baseGetTag(value) == arrayBufferTag;
          }
          function baseIsDate(value) {
            return isObjectLike(value) && baseGetTag(value) == dateTag;
          }
          function baseIsEqual(value, other, bitmask, customizer, stack) {
            if (value === other) {
              return true;
            }
            if (value == null || other == null || !isObjectLike(value) && !isObjectLike(other)) {
              return value !== value && other !== other;
            }
            return baseIsEqualDeep(value, other, bitmask, customizer, baseIsEqual, stack);
          }
          function baseIsEqualDeep(object, other, bitmask, customizer, equalFunc, stack) {
            var objIsArr = isArray(object), othIsArr = isArray(other), objTag = objIsArr ? arrayTag : getTag(object), othTag = othIsArr ? arrayTag : getTag(other);
            objTag = objTag == argsTag ? objectTag : objTag;
            othTag = othTag == argsTag ? objectTag : othTag;
            var objIsObj = objTag == objectTag, othIsObj = othTag == objectTag, isSameTag = objTag == othTag;
            if (isSameTag && isBuffer(object)) {
              if (!isBuffer(other)) {
                return false;
              }
              objIsArr = true;
              objIsObj = false;
            }
            if (isSameTag && !objIsObj) {
              stack || (stack = new Stack());
              return objIsArr || isTypedArray(object) ? equalArrays(object, other, bitmask, customizer, equalFunc, stack) : equalByTag(object, other, objTag, bitmask, customizer, equalFunc, stack);
            }
            if (!(bitmask & COMPARE_PARTIAL_FLAG)) {
              var objIsWrapped = objIsObj && hasOwnProperty2.call(object, "__wrapped__"), othIsWrapped = othIsObj && hasOwnProperty2.call(other, "__wrapped__");
              if (objIsWrapped || othIsWrapped) {
                var objUnwrapped = objIsWrapped ? object.value() : object, othUnwrapped = othIsWrapped ? other.value() : other;
                stack || (stack = new Stack());
                return equalFunc(objUnwrapped, othUnwrapped, bitmask, customizer, stack);
              }
            }
            if (!isSameTag) {
              return false;
            }
            stack || (stack = new Stack());
            return equalObjects(object, other, bitmask, customizer, equalFunc, stack);
          }
          function baseIsMap(value) {
            return isObjectLike(value) && getTag(value) == mapTag;
          }
          function baseIsMatch(object, source, matchData, customizer) {
            var index = matchData.length, length = index, noCustomizer = !customizer;
            if (object == null) {
              return !length;
            }
            object = Object2(object);
            while (index--) {
              var data = matchData[index];
              if (noCustomizer && data[2] ? data[1] !== object[data[0]] : !(data[0] in object)) {
                return false;
              }
            }
            while (++index < length) {
              data = matchData[index];
              var key = data[0], objValue = object[key], srcValue = data[1];
              if (noCustomizer && data[2]) {
                if (objValue === undefined2 && !(key in object)) {
                  return false;
                }
              } else {
                var stack = new Stack();
                if (customizer) {
                  var result2 = customizer(objValue, srcValue, key, object, source, stack);
                }
                if (!(result2 === undefined2 ? baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG, customizer, stack) : result2)) {
                  return false;
                }
              }
            }
            return true;
          }
          function baseIsNative(value) {
            if (!isObject(value) || isMasked(value)) {
              return false;
            }
            var pattern = isFunction(value) ? reIsNative : reIsHostCtor;
            return pattern.test(toSource(value));
          }
          function baseIsRegExp(value) {
            return isObjectLike(value) && baseGetTag(value) == regexpTag;
          }
          function baseIsSet(value) {
            return isObjectLike(value) && getTag(value) == setTag;
          }
          function baseIsTypedArray(value) {
            return isObjectLike(value) && isLength(value.length) && !!typedArrayTags[baseGetTag(value)];
          }
          function baseIteratee(value) {
            if (typeof value == "function") {
              return value;
            }
            if (value == null) {
              return identity;
            }
            if (typeof value == "object") {
              return isArray(value) ? baseMatchesProperty(value[0], value[1]) : baseMatches(value);
            }
            return property(value);
          }
          function baseKeys(object) {
            if (!isPrototype(object)) {
              return nativeKeys(object);
            }
            var result2 = [];
            for (var key in Object2(object)) {
              if (hasOwnProperty2.call(object, key) && key != "constructor") {
                result2.push(key);
              }
            }
            return result2;
          }
          function baseKeysIn(object) {
            if (!isObject(object)) {
              return nativeKeysIn(object);
            }
            var isProto = isPrototype(object), result2 = [];
            for (var key in object) {
              if (!(key == "constructor" && (isProto || !hasOwnProperty2.call(object, key)))) {
                result2.push(key);
              }
            }
            return result2;
          }
          function baseLt(value, other) {
            return value < other;
          }
          function baseMap(collection, iteratee2) {
            var index = -1, result2 = isArrayLike(collection) ? Array2(collection.length) : [];
            baseEach(collection, function(value, key, collection2) {
              result2[++index] = iteratee2(value, key, collection2);
            });
            return result2;
          }
          function baseMatches(source) {
            var matchData = getMatchData(source);
            if (matchData.length == 1 && matchData[0][2]) {
              return matchesStrictComparable(matchData[0][0], matchData[0][1]);
            }
            return function(object) {
              return object === source || baseIsMatch(object, source, matchData);
            };
          }
          function baseMatchesProperty(path, srcValue) {
            if (isKey(path) && isStrictComparable(srcValue)) {
              return matchesStrictComparable(toKey(path), srcValue);
            }
            return function(object) {
              var objValue = get(object, path);
              return objValue === undefined2 && objValue === srcValue ? hasIn(object, path) : baseIsEqual(srcValue, objValue, COMPARE_PARTIAL_FLAG | COMPARE_UNORDERED_FLAG);
            };
          }
          function baseMerge(object, source, srcIndex, customizer, stack) {
            if (object === source) {
              return;
            }
            baseFor(source, function(srcValue, key) {
              stack || (stack = new Stack());
              if (isObject(srcValue)) {
                baseMergeDeep(object, source, key, srcIndex, baseMerge, customizer, stack);
              } else {
                var newValue = customizer ? customizer(safeGet(object, key), srcValue, key + "", object, source, stack) : undefined2;
                if (newValue === undefined2) {
                  newValue = srcValue;
                }
                assignMergeValue(object, key, newValue);
              }
            }, keysIn);
          }
          function baseMergeDeep(object, source, key, srcIndex, mergeFunc, customizer, stack) {
            var objValue = safeGet(object, key), srcValue = safeGet(source, key), stacked = stack.get(srcValue);
            if (stacked) {
              assignMergeValue(object, key, stacked);
              return;
            }
            var newValue = customizer ? customizer(objValue, srcValue, key + "", object, source, stack) : undefined2;
            var isCommon = newValue === undefined2;
            if (isCommon) {
              var isArr = isArray(srcValue), isBuff = !isArr && isBuffer(srcValue), isTyped = !isArr && !isBuff && isTypedArray(srcValue);
              newValue = srcValue;
              if (isArr || isBuff || isTyped) {
                if (isArray(objValue)) {
                  newValue = objValue;
                } else if (isArrayLikeObject(objValue)) {
                  newValue = copyArray(objValue);
                } else if (isBuff) {
                  isCommon = false;
                  newValue = cloneBuffer(srcValue, true);
                } else if (isTyped) {
                  isCommon = false;
                  newValue = cloneTypedArray(srcValue, true);
                } else {
                  newValue = [];
                }
              } else if (isPlainObject(srcValue) || isArguments(srcValue)) {
                newValue = objValue;
                if (isArguments(objValue)) {
                  newValue = toPlainObject(objValue);
                } else if (!isObject(objValue) || isFunction(objValue)) {
                  newValue = initCloneObject(srcValue);
                }
              } else {
                isCommon = false;
              }
            }
            if (isCommon) {
              stack.set(srcValue, newValue);
              mergeFunc(newValue, srcValue, srcIndex, customizer, stack);
              stack["delete"](srcValue);
            }
            assignMergeValue(object, key, newValue);
          }
          function baseNth(array, n) {
            var length = array.length;
            if (!length) {
              return;
            }
            n += n < 0 ? length : 0;
            return isIndex(n, length) ? array[n] : undefined2;
          }
          function baseOrderBy(collection, iteratees, orders) {
            if (iteratees.length) {
              iteratees = arrayMap(iteratees, function(iteratee2) {
                if (isArray(iteratee2)) {
                  return function(value) {
                    return baseGet(value, iteratee2.length === 1 ? iteratee2[0] : iteratee2);
                  };
                }
                return iteratee2;
              });
            } else {
              iteratees = [identity];
            }
            var index = -1;
            iteratees = arrayMap(iteratees, baseUnary(getIteratee()));
            var result2 = baseMap(collection, function(value, key, collection2) {
              var criteria = arrayMap(iteratees, function(iteratee2) {
                return iteratee2(value);
              });
              return { "criteria": criteria, "index": ++index, "value": value };
            });
            return baseSortBy(result2, function(object, other) {
              return compareMultiple(object, other, orders);
            });
          }
          function basePick(object, paths) {
            return basePickBy(object, paths, function(value, path) {
              return hasIn(object, path);
            });
          }
          function basePickBy(object, paths, predicate) {
            var index = -1, length = paths.length, result2 = {};
            while (++index < length) {
              var path = paths[index], value = baseGet(object, path);
              if (predicate(value, path)) {
                baseSet(result2, castPath(path, object), value);
              }
            }
            return result2;
          }
          function basePropertyDeep(path) {
            return function(object) {
              return baseGet(object, path);
            };
          }
          function basePullAll(array, values2, iteratee2, comparator) {
            var indexOf2 = comparator ? baseIndexOfWith : baseIndexOf, index = -1, length = values2.length, seen = array;
            if (array === values2) {
              values2 = copyArray(values2);
            }
            if (iteratee2) {
              seen = arrayMap(array, baseUnary(iteratee2));
            }
            while (++index < length) {
              var fromIndex = 0, value = values2[index], computed = iteratee2 ? iteratee2(value) : value;
              while ((fromIndex = indexOf2(seen, computed, fromIndex, comparator)) > -1) {
                if (seen !== array) {
                  splice.call(seen, fromIndex, 1);
                }
                splice.call(array, fromIndex, 1);
              }
            }
            return array;
          }
          function basePullAt(array, indexes) {
            var length = array ? indexes.length : 0, lastIndex = length - 1;
            while (length--) {
              var index = indexes[length];
              if (length == lastIndex || index !== previous) {
                var previous = index;
                if (isIndex(index)) {
                  splice.call(array, index, 1);
                } else {
                  baseUnset(array, index);
                }
              }
            }
            return array;
          }
          function baseRandom(lower, upper) {
            return lower + nativeFloor(nativeRandom() * (upper - lower + 1));
          }
          function baseRange(start, end, step, fromRight) {
            var index = -1, length = nativeMax(nativeCeil((end - start) / (step || 1)), 0), result2 = Array2(length);
            while (length--) {
              result2[fromRight ? length : ++index] = start;
              start += step;
            }
            return result2;
          }
          function baseRepeat(string, n) {
            var result2 = "";
            if (!string || n < 1 || n > MAX_SAFE_INTEGER) {
              return result2;
            }
            do {
              if (n % 2) {
                result2 += string;
              }
              n = nativeFloor(n / 2);
              if (n) {
                string += string;
              }
            } while (n);
            return result2;
          }
          function baseRest(func, start) {
            return setToString(overRest(func, start, identity), func + "");
          }
          function baseSample(collection) {
            return arraySample(values(collection));
          }
          function baseSampleSize(collection, n) {
            var array = values(collection);
            return shuffleSelf(array, baseClamp(n, 0, array.length));
          }
          function baseSet(object, path, value, customizer) {
            if (!isObject(object)) {
              return object;
            }
            path = castPath(path, object);
            var index = -1, length = path.length, lastIndex = length - 1, nested = object;
            while (nested != null && ++index < length) {
              var key = toKey(path[index]), newValue = value;
              if (key === "__proto__" || key === "constructor" || key === "prototype") {
                return object;
              }
              if (index != lastIndex) {
                var objValue = nested[key];
                newValue = customizer ? customizer(objValue, key, nested) : undefined2;
                if (newValue === undefined2) {
                  newValue = isObject(objValue) ? objValue : isIndex(path[index + 1]) ? [] : {};
                }
              }
              assignValue(nested, key, newValue);
              nested = nested[key];
            }
            return object;
          }
          var baseSetData = !metaMap ? identity : function(func, data) {
            metaMap.set(func, data);
            return func;
          };
          var baseSetToString = !defineProperty ? identity : function(func, string) {
            return defineProperty(func, "toString", {
              "configurable": true,
              "enumerable": false,
              "value": constant(string),
              "writable": true
            });
          };
          function baseShuffle(collection) {
            return shuffleSelf(values(collection));
          }
          function baseSlice(array, start, end) {
            var index = -1, length = array.length;
            if (start < 0) {
              start = -start > length ? 0 : length + start;
            }
            end = end > length ? length : end;
            if (end < 0) {
              end += length;
            }
            length = start > end ? 0 : end - start >>> 0;
            start >>>= 0;
            var result2 = Array2(length);
            while (++index < length) {
              result2[index] = array[index + start];
            }
            return result2;
          }
          function baseSome(collection, predicate) {
            var result2;
            baseEach(collection, function(value, index, collection2) {
              result2 = predicate(value, index, collection2);
              return !result2;
            });
            return !!result2;
          }
          function baseSortedIndex(array, value, retHighest) {
            var low = 0, high = array == null ? low : array.length;
            if (typeof value == "number" && value === value && high <= HALF_MAX_ARRAY_LENGTH) {
              while (low < high) {
                var mid = low + high >>> 1, computed = array[mid];
                if (computed !== null && !isSymbol(computed) && (retHighest ? computed <= value : computed < value)) {
                  low = mid + 1;
                } else {
                  high = mid;
                }
              }
              return high;
            }
            return baseSortedIndexBy(array, value, identity, retHighest);
          }
          function baseSortedIndexBy(array, value, iteratee2, retHighest) {
            var low = 0, high = array == null ? 0 : array.length;
            if (high === 0) {
              return 0;
            }
            value = iteratee2(value);
            var valIsNaN = value !== value, valIsNull = value === null, valIsSymbol = isSymbol(value), valIsUndefined = value === undefined2;
            while (low < high) {
              var mid = nativeFloor((low + high) / 2), computed = iteratee2(array[mid]), othIsDefined = computed !== undefined2, othIsNull = computed === null, othIsReflexive = computed === computed, othIsSymbol = isSymbol(computed);
              if (valIsNaN) {
                var setLow = retHighest || othIsReflexive;
              } else if (valIsUndefined) {
                setLow = othIsReflexive && (retHighest || othIsDefined);
              } else if (valIsNull) {
                setLow = othIsReflexive && othIsDefined && (retHighest || !othIsNull);
              } else if (valIsSymbol) {
                setLow = othIsReflexive && othIsDefined && !othIsNull && (retHighest || !othIsSymbol);
              } else if (othIsNull || othIsSymbol) {
                setLow = false;
              } else {
                setLow = retHighest ? computed <= value : computed < value;
              }
              if (setLow) {
                low = mid + 1;
              } else {
                high = mid;
              }
            }
            return nativeMin(high, MAX_ARRAY_INDEX);
          }
          function baseSortedUniq(array, iteratee2) {
            var index = -1, length = array.length, resIndex = 0, result2 = [];
            while (++index < length) {
              var value = array[index], computed = iteratee2 ? iteratee2(value) : value;
              if (!index || !eq(computed, seen)) {
                var seen = computed;
                result2[resIndex++] = value === 0 ? 0 : value;
              }
            }
            return result2;
          }
          function baseToNumber(value) {
            if (typeof value == "number") {
              return value;
            }
            if (isSymbol(value)) {
              return NAN;
            }
            return +value;
          }
          function baseToString(value) {
            if (typeof value == "string") {
              return value;
            }
            if (isArray(value)) {
              return arrayMap(value, baseToString) + "";
            }
            if (isSymbol(value)) {
              return symbolToString ? symbolToString.call(value) : "";
            }
            var result2 = value + "";
            return result2 == "0" && 1 / value == -INFINITY ? "-0" : result2;
          }
          function baseUniq(array, iteratee2, comparator) {
            var index = -1, includes2 = arrayIncludes, length = array.length, isCommon = true, result2 = [], seen = result2;
            if (comparator) {
              isCommon = false;
              includes2 = arrayIncludesWith;
            } else if (length >= LARGE_ARRAY_SIZE) {
              var set2 = iteratee2 ? null : createSet(array);
              if (set2) {
                return setToArray(set2);
              }
              isCommon = false;
              includes2 = cacheHas;
              seen = new SetCache();
            } else {
              seen = iteratee2 ? [] : result2;
            }
            outer:
              while (++index < length) {
                var value = array[index], computed = iteratee2 ? iteratee2(value) : value;
                value = comparator || value !== 0 ? value : 0;
                if (isCommon && computed === computed) {
                  var seenIndex = seen.length;
                  while (seenIndex--) {
                    if (seen[seenIndex] === computed) {
                      continue outer;
                    }
                  }
                  if (iteratee2) {
                    seen.push(computed);
                  }
                  result2.push(value);
                } else if (!includes2(seen, computed, comparator)) {
                  if (seen !== result2) {
                    seen.push(computed);
                  }
                  result2.push(value);
                }
              }
            return result2;
          }
          function baseUnset(object, path) {
            path = castPath(path, object);
            var index = -1, length = path.length;
            if (!length) {
              return true;
            }
            while (++index < length) {
              var key = toKey(path[index]);
              if (key === "__proto__" && !hasOwnProperty2.call(object, "__proto__")) {
                return false;
              }
              if ((key === "constructor" || key === "prototype") && index < length - 1) {
                return false;
              }
            }
            var obj = parent(object, path);
            return obj == null || delete obj[toKey(last(path))];
          }
          function baseUpdate(object, path, updater, customizer) {
            return baseSet(object, path, updater(baseGet(object, path)), customizer);
          }
          function baseWhile(array, predicate, isDrop, fromRight) {
            var length = array.length, index = fromRight ? length : -1;
            while ((fromRight ? index-- : ++index < length) && predicate(array[index], index, array)) {
            }
            return isDrop ? baseSlice(array, fromRight ? 0 : index, fromRight ? index + 1 : length) : baseSlice(array, fromRight ? index + 1 : 0, fromRight ? length : index);
          }
          function baseWrapperValue(value, actions) {
            var result2 = value;
            if (result2 instanceof LazyWrapper) {
              result2 = result2.value();
            }
            return arrayReduce(actions, function(result3, action) {
              return action.func.apply(action.thisArg, arrayPush([result3], action.args));
            }, result2);
          }
          function baseXor(arrays, iteratee2, comparator) {
            var length = arrays.length;
            if (length < 2) {
              return length ? baseUniq(arrays[0]) : [];
            }
            var index = -1, result2 = Array2(length);
            while (++index < length) {
              var array = arrays[index], othIndex = -1;
              while (++othIndex < length) {
                if (othIndex != index) {
                  result2[index] = baseDifference(result2[index] || array, arrays[othIndex], iteratee2, comparator);
                }
              }
            }
            return baseUniq(baseFlatten(result2, 1), iteratee2, comparator);
          }
          function baseZipObject(props, values2, assignFunc) {
            var index = -1, length = props.length, valsLength = values2.length, result2 = {};
            while (++index < length) {
              var value = index < valsLength ? values2[index] : undefined2;
              assignFunc(result2, props[index], value);
            }
            return result2;
          }
          function castArrayLikeObject(value) {
            return isArrayLikeObject(value) ? value : [];
          }
          function castFunction(value) {
            return typeof value == "function" ? value : identity;
          }
          function castPath(value, object) {
            if (isArray(value)) {
              return value;
            }
            return isKey(value, object) ? [value] : stringToPath(toString(value));
          }
          var castRest = baseRest;
          function castSlice(array, start, end) {
            var length = array.length;
            end = end === undefined2 ? length : end;
            return !start && end >= length ? array : baseSlice(array, start, end);
          }
          var clearTimeout2 = ctxClearTimeout || function(id) {
            return root.clearTimeout(id);
          };
          function cloneBuffer(buffer, isDeep) {
            if (isDeep) {
              return buffer.slice();
            }
            var length = buffer.length, result2 = allocUnsafe ? allocUnsafe(length) : new buffer.constructor(length);
            buffer.copy(result2);
            return result2;
          }
          function cloneArrayBuffer(arrayBuffer) {
            var result2 = new arrayBuffer.constructor(arrayBuffer.byteLength);
            new Uint8Array2(result2).set(new Uint8Array2(arrayBuffer));
            return result2;
          }
          function cloneDataView(dataView, isDeep) {
            var buffer = isDeep ? cloneArrayBuffer(dataView.buffer) : dataView.buffer;
            return new dataView.constructor(buffer, dataView.byteOffset, dataView.byteLength);
          }
          function cloneRegExp(regexp) {
            var result2 = new regexp.constructor(regexp.source, reFlags.exec(regexp));
            result2.lastIndex = regexp.lastIndex;
            return result2;
          }
          function cloneSymbol(symbol) {
            return symbolValueOf ? Object2(symbolValueOf.call(symbol)) : {};
          }
          function cloneTypedArray(typedArray, isDeep) {
            var buffer = isDeep ? cloneArrayBuffer(typedArray.buffer) : typedArray.buffer;
            return new typedArray.constructor(buffer, typedArray.byteOffset, typedArray.length);
          }
          function compareAscending(value, other) {
            if (value !== other) {
              var valIsDefined = value !== undefined2, valIsNull = value === null, valIsReflexive = value === value, valIsSymbol = isSymbol(value);
              var othIsDefined = other !== undefined2, othIsNull = other === null, othIsReflexive = other === other, othIsSymbol = isSymbol(other);
              if (!othIsNull && !othIsSymbol && !valIsSymbol && value > other || valIsSymbol && othIsDefined && othIsReflexive && !othIsNull && !othIsSymbol || valIsNull && othIsDefined && othIsReflexive || !valIsDefined && othIsReflexive || !valIsReflexive) {
                return 1;
              }
              if (!valIsNull && !valIsSymbol && !othIsSymbol && value < other || othIsSymbol && valIsDefined && valIsReflexive && !valIsNull && !valIsSymbol || othIsNull && valIsDefined && valIsReflexive || !othIsDefined && valIsReflexive || !othIsReflexive) {
                return -1;
              }
            }
            return 0;
          }
          function compareMultiple(object, other, orders) {
            var index = -1, objCriteria = object.criteria, othCriteria = other.criteria, length = objCriteria.length, ordersLength = orders.length;
            while (++index < length) {
              var result2 = compareAscending(objCriteria[index], othCriteria[index]);
              if (result2) {
                if (index >= ordersLength) {
                  return result2;
                }
                var order = orders[index];
                return result2 * (order == "desc" ? -1 : 1);
              }
            }
            return object.index - other.index;
          }
          function composeArgs(args, partials, holders, isCurried) {
            var argsIndex = -1, argsLength = args.length, holdersLength = holders.length, leftIndex = -1, leftLength = partials.length, rangeLength = nativeMax(argsLength - holdersLength, 0), result2 = Array2(leftLength + rangeLength), isUncurried = !isCurried;
            while (++leftIndex < leftLength) {
              result2[leftIndex] = partials[leftIndex];
            }
            while (++argsIndex < holdersLength) {
              if (isUncurried || argsIndex < argsLength) {
                result2[holders[argsIndex]] = args[argsIndex];
              }
            }
            while (rangeLength--) {
              result2[leftIndex++] = args[argsIndex++];
            }
            return result2;
          }
          function composeArgsRight(args, partials, holders, isCurried) {
            var argsIndex = -1, argsLength = args.length, holdersIndex = -1, holdersLength = holders.length, rightIndex = -1, rightLength = partials.length, rangeLength = nativeMax(argsLength - holdersLength, 0), result2 = Array2(rangeLength + rightLength), isUncurried = !isCurried;
            while (++argsIndex < rangeLength) {
              result2[argsIndex] = args[argsIndex];
            }
            var offset = argsIndex;
            while (++rightIndex < rightLength) {
              result2[offset + rightIndex] = partials[rightIndex];
            }
            while (++holdersIndex < holdersLength) {
              if (isUncurried || argsIndex < argsLength) {
                result2[offset + holders[holdersIndex]] = args[argsIndex++];
              }
            }
            return result2;
          }
          function copyArray(source, array) {
            var index = -1, length = source.length;
            array || (array = Array2(length));
            while (++index < length) {
              array[index] = source[index];
            }
            return array;
          }
          function copyObject(source, props, object, customizer) {
            var isNew = !object;
            object || (object = {});
            var index = -1, length = props.length;
            while (++index < length) {
              var key = props[index];
              var newValue = customizer ? customizer(object[key], source[key], key, object, source) : undefined2;
              if (newValue === undefined2) {
                newValue = source[key];
              }
              if (isNew) {
                baseAssignValue(object, key, newValue);
              } else {
                assignValue(object, key, newValue);
              }
            }
            return object;
          }
          function copySymbols(source, object) {
            return copyObject(source, getSymbols(source), object);
          }
          function copySymbolsIn(source, object) {
            return copyObject(source, getSymbolsIn(source), object);
          }
          function createAggregator(setter, initializer) {
            return function(collection, iteratee2) {
              var func = isArray(collection) ? arrayAggregator : baseAggregator, accumulator = initializer ? initializer() : {};
              return func(collection, setter, getIteratee(iteratee2, 2), accumulator);
            };
          }
          function createAssigner(assigner) {
            return baseRest(function(object, sources) {
              var index = -1, length = sources.length, customizer = length > 1 ? sources[length - 1] : undefined2, guard = length > 2 ? sources[2] : undefined2;
              customizer = assigner.length > 3 && typeof customizer == "function" ? (length--, customizer) : undefined2;
              if (guard && isIterateeCall(sources[0], sources[1], guard)) {
                customizer = length < 3 ? undefined2 : customizer;
                length = 1;
              }
              object = Object2(object);
              while (++index < length) {
                var source = sources[index];
                if (source) {
                  assigner(object, source, index, customizer);
                }
              }
              return object;
            });
          }
          function createBaseEach(eachFunc, fromRight) {
            return function(collection, iteratee2) {
              if (collection == null) {
                return collection;
              }
              if (!isArrayLike(collection)) {
                return eachFunc(collection, iteratee2);
              }
              var length = collection.length, index = fromRight ? length : -1, iterable = Object2(collection);
              while (fromRight ? index-- : ++index < length) {
                if (iteratee2(iterable[index], index, iterable) === false) {
                  break;
                }
              }
              return collection;
            };
          }
          function createBaseFor(fromRight) {
            return function(object, iteratee2, keysFunc) {
              var index = -1, iterable = Object2(object), props = keysFunc(object), length = props.length;
              while (length--) {
                var key = props[fromRight ? length : ++index];
                if (iteratee2(iterable[key], key, iterable) === false) {
                  break;
                }
              }
              return object;
            };
          }
          function createBind(func, bitmask, thisArg) {
            var isBind = bitmask & WRAP_BIND_FLAG, Ctor = createCtor(func);
            function wrapper() {
              var fn = this && this !== root && this instanceof wrapper ? Ctor : func;
              return fn.apply(isBind ? thisArg : this, arguments);
            }
            return wrapper;
          }
          function createCaseFirst(methodName) {
            return function(string) {
              string = toString(string);
              var strSymbols = hasUnicode(string) ? stringToArray(string) : undefined2;
              var chr = strSymbols ? strSymbols[0] : string.charAt(0);
              var trailing = strSymbols ? castSlice(strSymbols, 1).join("") : string.slice(1);
              return chr[methodName]() + trailing;
            };
          }
          function createCompounder(callback) {
            return function(string) {
              return arrayReduce(words(deburr(string).replace(reApos, "")), callback, "");
            };
          }
          function createCtor(Ctor) {
            return function() {
              var args = arguments;
              switch (args.length) {
                case 0:
                  return new Ctor();
                case 1:
                  return new Ctor(args[0]);
                case 2:
                  return new Ctor(args[0], args[1]);
                case 3:
                  return new Ctor(args[0], args[1], args[2]);
                case 4:
                  return new Ctor(args[0], args[1], args[2], args[3]);
                case 5:
                  return new Ctor(args[0], args[1], args[2], args[3], args[4]);
                case 6:
                  return new Ctor(args[0], args[1], args[2], args[3], args[4], args[5]);
                case 7:
                  return new Ctor(args[0], args[1], args[2], args[3], args[4], args[5], args[6]);
              }
              var thisBinding = baseCreate(Ctor.prototype), result2 = Ctor.apply(thisBinding, args);
              return isObject(result2) ? result2 : thisBinding;
            };
          }
          function createCurry(func, bitmask, arity) {
            var Ctor = createCtor(func);
            function wrapper() {
              var length = arguments.length, args = Array2(length), index = length, placeholder = getHolder(wrapper);
              while (index--) {
                args[index] = arguments[index];
              }
              var holders = length < 3 && args[0] !== placeholder && args[length - 1] !== placeholder ? [] : replaceHolders(args, placeholder);
              length -= holders.length;
              if (length < arity) {
                return createRecurry(
                  func,
                  bitmask,
                  createHybrid,
                  wrapper.placeholder,
                  undefined2,
                  args,
                  holders,
                  undefined2,
                  undefined2,
                  arity - length
                );
              }
              var fn = this && this !== root && this instanceof wrapper ? Ctor : func;
              return apply(fn, this, args);
            }
            return wrapper;
          }
          function createFind(findIndexFunc) {
            return function(collection, predicate, fromIndex) {
              var iterable = Object2(collection);
              if (!isArrayLike(collection)) {
                var iteratee2 = getIteratee(predicate, 3);
                collection = keys(collection);
                predicate = function(key) {
                  return iteratee2(iterable[key], key, iterable);
                };
              }
              var index = findIndexFunc(collection, predicate, fromIndex);
              return index > -1 ? iterable[iteratee2 ? collection[index] : index] : undefined2;
            };
          }
          function createFlow(fromRight) {
            return flatRest(function(funcs) {
              var length = funcs.length, index = length, prereq = LodashWrapper.prototype.thru;
              if (fromRight) {
                funcs.reverse();
              }
              while (index--) {
                var func = funcs[index];
                if (typeof func != "function") {
                  throw new TypeError2(FUNC_ERROR_TEXT);
                }
                if (prereq && !wrapper && getFuncName(func) == "wrapper") {
                  var wrapper = new LodashWrapper([], true);
                }
              }
              index = wrapper ? index : length;
              while (++index < length) {
                func = funcs[index];
                var funcName = getFuncName(func), data = funcName == "wrapper" ? getData(func) : undefined2;
                if (data && isLaziable(data[0]) && data[1] == (WRAP_ARY_FLAG | WRAP_CURRY_FLAG | WRAP_PARTIAL_FLAG | WRAP_REARG_FLAG) && !data[4].length && data[9] == 1) {
                  wrapper = wrapper[getFuncName(data[0])].apply(wrapper, data[3]);
                } else {
                  wrapper = func.length == 1 && isLaziable(func) ? wrapper[funcName]() : wrapper.thru(func);
                }
              }
              return function() {
                var args = arguments, value = args[0];
                if (wrapper && args.length == 1 && isArray(value)) {
                  return wrapper.plant(value).value();
                }
                var index2 = 0, result2 = length ? funcs[index2].apply(this, args) : value;
                while (++index2 < length) {
                  result2 = funcs[index2].call(this, result2);
                }
                return result2;
              };
            });
          }
          function createHybrid(func, bitmask, thisArg, partials, holders, partialsRight, holdersRight, argPos, ary2, arity) {
            var isAry = bitmask & WRAP_ARY_FLAG, isBind = bitmask & WRAP_BIND_FLAG, isBindKey = bitmask & WRAP_BIND_KEY_FLAG, isCurried = bitmask & (WRAP_CURRY_FLAG | WRAP_CURRY_RIGHT_FLAG), isFlip = bitmask & WRAP_FLIP_FLAG, Ctor = isBindKey ? undefined2 : createCtor(func);
            function wrapper() {
              var length = arguments.length, args = Array2(length), index = length;
              while (index--) {
                args[index] = arguments[index];
              }
              if (isCurried) {
                var placeholder = getHolder(wrapper), holdersCount = countHolders(args, placeholder);
              }
              if (partials) {
                args = composeArgs(args, partials, holders, isCurried);
              }
              if (partialsRight) {
                args = composeArgsRight(args, partialsRight, holdersRight, isCurried);
              }
              length -= holdersCount;
              if (isCurried && length < arity) {
                var newHolders = replaceHolders(args, placeholder);
                return createRecurry(
                  func,
                  bitmask,
                  createHybrid,
                  wrapper.placeholder,
                  thisArg,
                  args,
                  newHolders,
                  argPos,
                  ary2,
                  arity - length
                );
              }
              var thisBinding = isBind ? thisArg : this, fn = isBindKey ? thisBinding[func] : func;
              length = args.length;
              if (argPos) {
                args = reorder(args, argPos);
              } else if (isFlip && length > 1) {
                args.reverse();
              }
              if (isAry && ary2 < length) {
                args.length = ary2;
              }
              if (this && this !== root && this instanceof wrapper) {
                fn = Ctor || createCtor(fn);
              }
              return fn.apply(thisBinding, args);
            }
            return wrapper;
          }
          function createInverter(setter, toIteratee) {
            return function(object, iteratee2) {
              return baseInverter(object, setter, toIteratee(iteratee2), {});
            };
          }
          function createMathOperation(operator, defaultValue) {
            return function(value, other) {
              var result2;
              if (value === undefined2 && other === undefined2) {
                return defaultValue;
              }
              if (value !== undefined2) {
                result2 = value;
              }
              if (other !== undefined2) {
                if (result2 === undefined2) {
                  return other;
                }
                if (typeof value == "string" || typeof other == "string") {
                  value = baseToString(value);
                  other = baseToString(other);
                } else {
                  value = baseToNumber(value);
                  other = baseToNumber(other);
                }
                result2 = operator(value, other);
              }
              return result2;
            };
          }
          function createOver(arrayFunc) {
            return flatRest(function(iteratees) {
              iteratees = arrayMap(iteratees, baseUnary(getIteratee()));
              return baseRest(function(args) {
                var thisArg = this;
                return arrayFunc(iteratees, function(iteratee2) {
                  return apply(iteratee2, thisArg, args);
                });
              });
            });
          }
          function createPadding(length, chars) {
            chars = chars === undefined2 ? " " : baseToString(chars);
            var charsLength = chars.length;
            if (charsLength < 2) {
              return charsLength ? baseRepeat(chars, length) : chars;
            }
            var result2 = baseRepeat(chars, nativeCeil(length / stringSize(chars)));
            return hasUnicode(chars) ? castSlice(stringToArray(result2), 0, length).join("") : result2.slice(0, length);
          }
          function createPartial(func, bitmask, thisArg, partials) {
            var isBind = bitmask & WRAP_BIND_FLAG, Ctor = createCtor(func);
            function wrapper() {
              var argsIndex = -1, argsLength = arguments.length, leftIndex = -1, leftLength = partials.length, args = Array2(leftLength + argsLength), fn = this && this !== root && this instanceof wrapper ? Ctor : func;
              while (++leftIndex < leftLength) {
                args[leftIndex] = partials[leftIndex];
              }
              while (argsLength--) {
                args[leftIndex++] = arguments[++argsIndex];
              }
              return apply(fn, isBind ? thisArg : this, args);
            }
            return wrapper;
          }
          function createRange(fromRight) {
            return function(start, end, step) {
              if (step && typeof step != "number" && isIterateeCall(start, end, step)) {
                end = step = undefined2;
              }
              start = toFinite(start);
              if (end === undefined2) {
                end = start;
                start = 0;
              } else {
                end = toFinite(end);
              }
              step = step === undefined2 ? start < end ? 1 : -1 : toFinite(step);
              return baseRange(start, end, step, fromRight);
            };
          }
          function createRelationalOperation(operator) {
            return function(value, other) {
              if (!(typeof value == "string" && typeof other == "string")) {
                value = toNumber(value);
                other = toNumber(other);
              }
              return operator(value, other);
            };
          }
          function createRecurry(func, bitmask, wrapFunc, placeholder, thisArg, partials, holders, argPos, ary2, arity) {
            var isCurry = bitmask & WRAP_CURRY_FLAG, newHolders = isCurry ? holders : undefined2, newHoldersRight = isCurry ? undefined2 : holders, newPartials = isCurry ? partials : undefined2, newPartialsRight = isCurry ? undefined2 : partials;
            bitmask |= isCurry ? WRAP_PARTIAL_FLAG : WRAP_PARTIAL_RIGHT_FLAG;
            bitmask &= ~(isCurry ? WRAP_PARTIAL_RIGHT_FLAG : WRAP_PARTIAL_FLAG);
            if (!(bitmask & WRAP_CURRY_BOUND_FLAG)) {
              bitmask &= ~(WRAP_BIND_FLAG | WRAP_BIND_KEY_FLAG);
            }
            var newData = [
              func,
              bitmask,
              thisArg,
              newPartials,
              newHolders,
              newPartialsRight,
              newHoldersRight,
              argPos,
              ary2,
              arity
            ];
            var result2 = wrapFunc.apply(undefined2, newData);
            if (isLaziable(func)) {
              setData(result2, newData);
            }
            result2.placeholder = placeholder;
            return setWrapToString(result2, func, bitmask);
          }
          function createRound(methodName) {
            var func = Math2[methodName];
            return function(number, precision) {
              number = toNumber(number);
              precision = precision == null ? 0 : nativeMin(toInteger(precision), 292);
              if (precision && nativeIsFinite(number)) {
                var pair = (toString(number) + "e").split("e"), value = func(pair[0] + "e" + (+pair[1] + precision));
                pair = (toString(value) + "e").split("e");
                return +(pair[0] + "e" + (+pair[1] - precision));
              }
              return func(number);
            };
          }
          var createSet = !(Set2 && 1 / setToArray(new Set2([, -0]))[1] == INFINITY) ? noop : function(values2) {
            return new Set2(values2);
          };
          function createToPairs(keysFunc) {
            return function(object) {
              var tag = getTag(object);
              if (tag == mapTag) {
                return mapToArray(object);
              }
              if (tag == setTag) {
                return setToPairs(object);
              }
              return baseToPairs(object, keysFunc(object));
            };
          }
          function createWrap(func, bitmask, thisArg, partials, holders, argPos, ary2, arity) {
            var isBindKey = bitmask & WRAP_BIND_KEY_FLAG;
            if (!isBindKey && typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            var length = partials ? partials.length : 0;
            if (!length) {
              bitmask &= ~(WRAP_PARTIAL_FLAG | WRAP_PARTIAL_RIGHT_FLAG);
              partials = holders = undefined2;
            }
            ary2 = ary2 === undefined2 ? ary2 : nativeMax(toInteger(ary2), 0);
            arity = arity === undefined2 ? arity : toInteger(arity);
            length -= holders ? holders.length : 0;
            if (bitmask & WRAP_PARTIAL_RIGHT_FLAG) {
              var partialsRight = partials, holdersRight = holders;
              partials = holders = undefined2;
            }
            var data = isBindKey ? undefined2 : getData(func);
            var newData = [
              func,
              bitmask,
              thisArg,
              partials,
              holders,
              partialsRight,
              holdersRight,
              argPos,
              ary2,
              arity
            ];
            if (data) {
              mergeData(newData, data);
            }
            func = newData[0];
            bitmask = newData[1];
            thisArg = newData[2];
            partials = newData[3];
            holders = newData[4];
            arity = newData[9] = newData[9] === undefined2 ? isBindKey ? 0 : func.length : nativeMax(newData[9] - length, 0);
            if (!arity && bitmask & (WRAP_CURRY_FLAG | WRAP_CURRY_RIGHT_FLAG)) {
              bitmask &= ~(WRAP_CURRY_FLAG | WRAP_CURRY_RIGHT_FLAG);
            }
            if (!bitmask || bitmask == WRAP_BIND_FLAG) {
              var result2 = createBind(func, bitmask, thisArg);
            } else if (bitmask == WRAP_CURRY_FLAG || bitmask == WRAP_CURRY_RIGHT_FLAG) {
              result2 = createCurry(func, bitmask, arity);
            } else if ((bitmask == WRAP_PARTIAL_FLAG || bitmask == (WRAP_BIND_FLAG | WRAP_PARTIAL_FLAG)) && !holders.length) {
              result2 = createPartial(func, bitmask, thisArg, partials);
            } else {
              result2 = createHybrid.apply(undefined2, newData);
            }
            var setter = data ? baseSetData : setData;
            return setWrapToString(setter(result2, newData), func, bitmask);
          }
          function customDefaultsAssignIn(objValue, srcValue, key, object) {
            if (objValue === undefined2 || eq(objValue, objectProto[key]) && !hasOwnProperty2.call(object, key)) {
              return srcValue;
            }
            return objValue;
          }
          function customDefaultsMerge(objValue, srcValue, key, object, source, stack) {
            if (isObject(objValue) && isObject(srcValue)) {
              stack.set(srcValue, objValue);
              baseMerge(objValue, srcValue, undefined2, customDefaultsMerge, stack);
              stack["delete"](srcValue);
            }
            return objValue;
          }
          function customOmitClone(value) {
            return isPlainObject(value) ? undefined2 : value;
          }
          function equalArrays(array, other, bitmask, customizer, equalFunc, stack) {
            var isPartial = bitmask & COMPARE_PARTIAL_FLAG, arrLength = array.length, othLength = other.length;
            if (arrLength != othLength && !(isPartial && othLength > arrLength)) {
              return false;
            }
            var arrStacked = stack.get(array);
            var othStacked = stack.get(other);
            if (arrStacked && othStacked) {
              return arrStacked == other && othStacked == array;
            }
            var index = -1, result2 = true, seen = bitmask & COMPARE_UNORDERED_FLAG ? new SetCache() : undefined2;
            stack.set(array, other);
            stack.set(other, array);
            while (++index < arrLength) {
              var arrValue = array[index], othValue = other[index];
              if (customizer) {
                var compared = isPartial ? customizer(othValue, arrValue, index, other, array, stack) : customizer(arrValue, othValue, index, array, other, stack);
              }
              if (compared !== undefined2) {
                if (compared) {
                  continue;
                }
                result2 = false;
                break;
              }
              if (seen) {
                if (!arraySome(other, function(othValue2, othIndex) {
                  if (!cacheHas(seen, othIndex) && (arrValue === othValue2 || equalFunc(arrValue, othValue2, bitmask, customizer, stack))) {
                    return seen.push(othIndex);
                  }
                })) {
                  result2 = false;
                  break;
                }
              } else if (!(arrValue === othValue || equalFunc(arrValue, othValue, bitmask, customizer, stack))) {
                result2 = false;
                break;
              }
            }
            stack["delete"](array);
            stack["delete"](other);
            return result2;
          }
          function equalByTag(object, other, tag, bitmask, customizer, equalFunc, stack) {
            switch (tag) {
              case dataViewTag:
                if (object.byteLength != other.byteLength || object.byteOffset != other.byteOffset) {
                  return false;
                }
                object = object.buffer;
                other = other.buffer;
              case arrayBufferTag:
                if (object.byteLength != other.byteLength || !equalFunc(new Uint8Array2(object), new Uint8Array2(other))) {
                  return false;
                }
                return true;
              case boolTag:
              case dateTag:
              case numberTag:
                return eq(+object, +other);
              case errorTag:
                return object.name == other.name && object.message == other.message;
              case regexpTag:
              case stringTag:
                return object == other + "";
              case mapTag:
                var convert = mapToArray;
              case setTag:
                var isPartial = bitmask & COMPARE_PARTIAL_FLAG;
                convert || (convert = setToArray);
                if (object.size != other.size && !isPartial) {
                  return false;
                }
                var stacked = stack.get(object);
                if (stacked) {
                  return stacked == other;
                }
                bitmask |= COMPARE_UNORDERED_FLAG;
                stack.set(object, other);
                var result2 = equalArrays(convert(object), convert(other), bitmask, customizer, equalFunc, stack);
                stack["delete"](object);
                return result2;
              case symbolTag:
                if (symbolValueOf) {
                  return symbolValueOf.call(object) == symbolValueOf.call(other);
                }
            }
            return false;
          }
          function equalObjects(object, other, bitmask, customizer, equalFunc, stack) {
            var isPartial = bitmask & COMPARE_PARTIAL_FLAG, objProps = getAllKeys(object), objLength = objProps.length, othProps = getAllKeys(other), othLength = othProps.length;
            if (objLength != othLength && !isPartial) {
              return false;
            }
            var index = objLength;
            while (index--) {
              var key = objProps[index];
              if (!(isPartial ? key in other : hasOwnProperty2.call(other, key))) {
                return false;
              }
            }
            var objStacked = stack.get(object);
            var othStacked = stack.get(other);
            if (objStacked && othStacked) {
              return objStacked == other && othStacked == object;
            }
            var result2 = true;
            stack.set(object, other);
            stack.set(other, object);
            var skipCtor = isPartial;
            while (++index < objLength) {
              key = objProps[index];
              var objValue = object[key], othValue = other[key];
              if (customizer) {
                var compared = isPartial ? customizer(othValue, objValue, key, other, object, stack) : customizer(objValue, othValue, key, object, other, stack);
              }
              if (!(compared === undefined2 ? objValue === othValue || equalFunc(objValue, othValue, bitmask, customizer, stack) : compared)) {
                result2 = false;
                break;
              }
              skipCtor || (skipCtor = key == "constructor");
            }
            if (result2 && !skipCtor) {
              var objCtor = object.constructor, othCtor = other.constructor;
              if (objCtor != othCtor && ("constructor" in object && "constructor" in other) && !(typeof objCtor == "function" && objCtor instanceof objCtor && typeof othCtor == "function" && othCtor instanceof othCtor)) {
                result2 = false;
              }
            }
            stack["delete"](object);
            stack["delete"](other);
            return result2;
          }
          function flatRest(func) {
            return setToString(overRest(func, undefined2, flatten), func + "");
          }
          function getAllKeys(object) {
            return baseGetAllKeys(object, keys, getSymbols);
          }
          function getAllKeysIn(object) {
            return baseGetAllKeys(object, keysIn, getSymbolsIn);
          }
          var getData = !metaMap ? noop : function(func) {
            return metaMap.get(func);
          };
          function getFuncName(func) {
            var result2 = func.name + "", array = realNames[result2], length = hasOwnProperty2.call(realNames, result2) ? array.length : 0;
            while (length--) {
              var data = array[length], otherFunc = data.func;
              if (otherFunc == null || otherFunc == func) {
                return data.name;
              }
            }
            return result2;
          }
          function getHolder(func) {
            var object = hasOwnProperty2.call(lodash, "placeholder") ? lodash : func;
            return object.placeholder;
          }
          function getIteratee() {
            var result2 = lodash.iteratee || iteratee;
            result2 = result2 === iteratee ? baseIteratee : result2;
            return arguments.length ? result2(arguments[0], arguments[1]) : result2;
          }
          function getMapData(map2, key) {
            var data = map2.__data__;
            return isKeyable(key) ? data[typeof key == "string" ? "string" : "hash"] : data.map;
          }
          function getMatchData(object) {
            var result2 = keys(object), length = result2.length;
            while (length--) {
              var key = result2[length], value = object[key];
              result2[length] = [key, value, isStrictComparable(value)];
            }
            return result2;
          }
          function getNative(object, key) {
            var value = getValue(object, key);
            return baseIsNative(value) ? value : undefined2;
          }
          function getRawTag(value) {
            var isOwn = hasOwnProperty2.call(value, symToStringTag), tag = value[symToStringTag];
            try {
              value[symToStringTag] = undefined2;
              var unmasked = true;
            } catch (e) {
            }
            var result2 = nativeObjectToString.call(value);
            if (unmasked) {
              if (isOwn) {
                value[symToStringTag] = tag;
              } else {
                delete value[symToStringTag];
              }
            }
            return result2;
          }
          var getSymbols = !nativeGetSymbols ? stubArray : function(object) {
            if (object == null) {
              return [];
            }
            object = Object2(object);
            return arrayFilter(nativeGetSymbols(object), function(symbol) {
              return propertyIsEnumerable.call(object, symbol);
            });
          };
          var getSymbolsIn = !nativeGetSymbols ? stubArray : function(object) {
            var result2 = [];
            while (object) {
              arrayPush(result2, getSymbols(object));
              object = getPrototype(object);
            }
            return result2;
          };
          var getTag = baseGetTag;
          if (DataView && getTag(new DataView(new ArrayBuffer(1))) != dataViewTag || Map2 && getTag(new Map2()) != mapTag || Promise2 && getTag(Promise2.resolve()) != promiseTag || Set2 && getTag(new Set2()) != setTag || WeakMap && getTag(new WeakMap()) != weakMapTag) {
            getTag = function(value) {
              var result2 = baseGetTag(value), Ctor = result2 == objectTag ? value.constructor : undefined2, ctorString = Ctor ? toSource(Ctor) : "";
              if (ctorString) {
                switch (ctorString) {
                  case dataViewCtorString:
                    return dataViewTag;
                  case mapCtorString:
                    return mapTag;
                  case promiseCtorString:
                    return promiseTag;
                  case setCtorString:
                    return setTag;
                  case weakMapCtorString:
                    return weakMapTag;
                }
              }
              return result2;
            };
          }
          function getView(start, end, transforms) {
            var index = -1, length = transforms.length;
            while (++index < length) {
              var data = transforms[index], size2 = data.size;
              switch (data.type) {
                case "drop":
                  start += size2;
                  break;
                case "dropRight":
                  end -= size2;
                  break;
                case "take":
                  end = nativeMin(end, start + size2);
                  break;
                case "takeRight":
                  start = nativeMax(start, end - size2);
                  break;
              }
            }
            return { "start": start, "end": end };
          }
          function getWrapDetails(source) {
            var match = source.match(reWrapDetails);
            return match ? match[1].split(reSplitDetails) : [];
          }
          function hasPath(object, path, hasFunc) {
            path = castPath(path, object);
            var index = -1, length = path.length, result2 = false;
            while (++index < length) {
              var key = toKey(path[index]);
              if (!(result2 = object != null && hasFunc(object, key))) {
                break;
              }
              object = object[key];
            }
            if (result2 || ++index != length) {
              return result2;
            }
            length = object == null ? 0 : object.length;
            return !!length && isLength(length) && isIndex(key, length) && (isArray(object) || isArguments(object));
          }
          function initCloneArray(array) {
            var length = array.length, result2 = new array.constructor(length);
            if (length && typeof array[0] == "string" && hasOwnProperty2.call(array, "index")) {
              result2.index = array.index;
              result2.input = array.input;
            }
            return result2;
          }
          function initCloneObject(object) {
            return typeof object.constructor == "function" && !isPrototype(object) ? baseCreate(getPrototype(object)) : {};
          }
          function initCloneByTag(object, tag, isDeep) {
            var Ctor = object.constructor;
            switch (tag) {
              case arrayBufferTag:
                return cloneArrayBuffer(object);
              case boolTag:
              case dateTag:
                return new Ctor(+object);
              case dataViewTag:
                return cloneDataView(object, isDeep);
              case float32Tag:
              case float64Tag:
              case int8Tag:
              case int16Tag:
              case int32Tag:
              case uint8Tag:
              case uint8ClampedTag:
              case uint16Tag:
              case uint32Tag:
                return cloneTypedArray(object, isDeep);
              case mapTag:
                return new Ctor();
              case numberTag:
              case stringTag:
                return new Ctor(object);
              case regexpTag:
                return cloneRegExp(object);
              case setTag:
                return new Ctor();
              case symbolTag:
                return cloneSymbol(object);
            }
          }
          function insertWrapDetails(source, details) {
            var length = details.length;
            if (!length) {
              return source;
            }
            var lastIndex = length - 1;
            details[lastIndex] = (length > 1 ? "& " : "") + details[lastIndex];
            details = details.join(length > 2 ? ", " : " ");
            return source.replace(reWrapComment, "{\n/* [wrapped with " + details + "] */\n");
          }
          function isFlattenable(value) {
            return isArray(value) || isArguments(value) || !!(spreadableSymbol && value && value[spreadableSymbol]);
          }
          function isIndex(value, length) {
            var type = typeof value;
            length = length == null ? MAX_SAFE_INTEGER : length;
            return !!length && (type == "number" || type != "symbol" && reIsUint.test(value)) && (value > -1 && value % 1 == 0 && value < length);
          }
          function isIterateeCall(value, index, object) {
            if (!isObject(object)) {
              return false;
            }
            var type = typeof index;
            if (type == "number" ? isArrayLike(object) && isIndex(index, object.length) : type == "string" && index in object) {
              return eq(object[index], value);
            }
            return false;
          }
          function isKey(value, object) {
            if (isArray(value)) {
              return false;
            }
            var type = typeof value;
            if (type == "number" || type == "symbol" || type == "boolean" || value == null || isSymbol(value)) {
              return true;
            }
            return reIsPlainProp.test(value) || !reIsDeepProp.test(value) || object != null && value in Object2(object);
          }
          function isKeyable(value) {
            var type = typeof value;
            return type == "string" || type == "number" || type == "symbol" || type == "boolean" ? value !== "__proto__" : value === null;
          }
          function isLaziable(func) {
            var funcName = getFuncName(func), other = lodash[funcName];
            if (typeof other != "function" || !(funcName in LazyWrapper.prototype)) {
              return false;
            }
            if (func === other) {
              return true;
            }
            var data = getData(other);
            return !!data && func === data[0];
          }
          function isMasked(func) {
            return !!maskSrcKey && maskSrcKey in func;
          }
          var isMaskable = coreJsData ? isFunction : stubFalse;
          function isPrototype(value) {
            var Ctor = value && value.constructor, proto = typeof Ctor == "function" && Ctor.prototype || objectProto;
            return value === proto;
          }
          function isStrictComparable(value) {
            return value === value && !isObject(value);
          }
          function matchesStrictComparable(key, srcValue) {
            return function(object) {
              if (object == null) {
                return false;
              }
              return object[key] === srcValue && (srcValue !== undefined2 || key in Object2(object));
            };
          }
          function memoizeCapped(func) {
            var result2 = memoize(func, function(key) {
              if (cache.size === MAX_MEMOIZE_SIZE) {
                cache.clear();
              }
              return key;
            });
            var cache = result2.cache;
            return result2;
          }
          function mergeData(data, source) {
            var bitmask = data[1], srcBitmask = source[1], newBitmask = bitmask | srcBitmask, isCommon = newBitmask < (WRAP_BIND_FLAG | WRAP_BIND_KEY_FLAG | WRAP_ARY_FLAG);
            var isCombo = srcBitmask == WRAP_ARY_FLAG && bitmask == WRAP_CURRY_FLAG || srcBitmask == WRAP_ARY_FLAG && bitmask == WRAP_REARG_FLAG && data[7].length <= source[8] || srcBitmask == (WRAP_ARY_FLAG | WRAP_REARG_FLAG) && source[7].length <= source[8] && bitmask == WRAP_CURRY_FLAG;
            if (!(isCommon || isCombo)) {
              return data;
            }
            if (srcBitmask & WRAP_BIND_FLAG) {
              data[2] = source[2];
              newBitmask |= bitmask & WRAP_BIND_FLAG ? 0 : WRAP_CURRY_BOUND_FLAG;
            }
            var value = source[3];
            if (value) {
              var partials = data[3];
              data[3] = partials ? composeArgs(partials, value, source[4]) : value;
              data[4] = partials ? replaceHolders(data[3], PLACEHOLDER) : source[4];
            }
            value = source[5];
            if (value) {
              partials = data[5];
              data[5] = partials ? composeArgsRight(partials, value, source[6]) : value;
              data[6] = partials ? replaceHolders(data[5], PLACEHOLDER) : source[6];
            }
            value = source[7];
            if (value) {
              data[7] = value;
            }
            if (srcBitmask & WRAP_ARY_FLAG) {
              data[8] = data[8] == null ? source[8] : nativeMin(data[8], source[8]);
            }
            if (data[9] == null) {
              data[9] = source[9];
            }
            data[0] = source[0];
            data[1] = newBitmask;
            return data;
          }
          function nativeKeysIn(object) {
            var result2 = [];
            if (object != null) {
              for (var key in Object2(object)) {
                result2.push(key);
              }
            }
            return result2;
          }
          function objectToString(value) {
            return nativeObjectToString.call(value);
          }
          function overRest(func, start, transform2) {
            start = nativeMax(start === undefined2 ? func.length - 1 : start, 0);
            return function() {
              var args = arguments, index = -1, length = nativeMax(args.length - start, 0), array = Array2(length);
              while (++index < length) {
                array[index] = args[start + index];
              }
              index = -1;
              var otherArgs = Array2(start + 1);
              while (++index < start) {
                otherArgs[index] = args[index];
              }
              otherArgs[start] = transform2(array);
              return apply(func, this, otherArgs);
            };
          }
          function parent(object, path) {
            return path.length < 2 ? object : baseGet(object, baseSlice(path, 0, -1));
          }
          function reorder(array, indexes) {
            var arrLength = array.length, length = nativeMin(indexes.length, arrLength), oldArray = copyArray(array);
            while (length--) {
              var index = indexes[length];
              array[length] = isIndex(index, arrLength) ? oldArray[index] : undefined2;
            }
            return array;
          }
          function safeGet(object, key) {
            if (key === "constructor" && typeof object[key] === "function") {
              return;
            }
            if (key == "__proto__") {
              return;
            }
            return object[key];
          }
          var setData = shortOut(baseSetData);
          var setTimeout2 = ctxSetTimeout || function(func, wait) {
            return root.setTimeout(func, wait);
          };
          var setToString = shortOut(baseSetToString);
          function setWrapToString(wrapper, reference, bitmask) {
            var source = reference + "";
            return setToString(wrapper, insertWrapDetails(source, updateWrapDetails(getWrapDetails(source), bitmask)));
          }
          function shortOut(func) {
            var count = 0, lastCalled = 0;
            return function() {
              var stamp = nativeNow(), remaining = HOT_SPAN - (stamp - lastCalled);
              lastCalled = stamp;
              if (remaining > 0) {
                if (++count >= HOT_COUNT) {
                  return arguments[0];
                }
              } else {
                count = 0;
              }
              return func.apply(undefined2, arguments);
            };
          }
          function shuffleSelf(array, size2) {
            var index = -1, length = array.length, lastIndex = length - 1;
            size2 = size2 === undefined2 ? length : size2;
            while (++index < size2) {
              var rand = baseRandom(index, lastIndex), value = array[rand];
              array[rand] = array[index];
              array[index] = value;
            }
            array.length = size2;
            return array;
          }
          var stringToPath = memoizeCapped(function(string) {
            var result2 = [];
            if (string.charCodeAt(0) === 46) {
              result2.push("");
            }
            string.replace(rePropName, function(match, number, quote, subString) {
              result2.push(quote ? subString.replace(reEscapeChar, "$1") : number || match);
            });
            return result2;
          });
          function toKey(value) {
            if (typeof value == "string" || isSymbol(value)) {
              return value;
            }
            var result2 = value + "";
            return result2 == "0" && 1 / value == -INFINITY ? "-0" : result2;
          }
          function toSource(func) {
            if (func != null) {
              try {
                return funcToString.call(func);
              } catch (e) {
              }
              try {
                return func + "";
              } catch (e) {
              }
            }
            return "";
          }
          function updateWrapDetails(details, bitmask) {
            arrayEach(wrapFlags, function(pair) {
              var value = "_." + pair[0];
              if (bitmask & pair[1] && !arrayIncludes(details, value)) {
                details.push(value);
              }
            });
            return details.sort();
          }
          function wrapperClone(wrapper) {
            if (wrapper instanceof LazyWrapper) {
              return wrapper.clone();
            }
            var result2 = new LodashWrapper(wrapper.__wrapped__, wrapper.__chain__);
            result2.__actions__ = copyArray(wrapper.__actions__);
            result2.__index__ = wrapper.__index__;
            result2.__values__ = wrapper.__values__;
            return result2;
          }
          function chunk(array, size2, guard) {
            if (guard ? isIterateeCall(array, size2, guard) : size2 === undefined2) {
              size2 = 1;
            } else {
              size2 = nativeMax(toInteger(size2), 0);
            }
            var length = array == null ? 0 : array.length;
            if (!length || size2 < 1) {
              return [];
            }
            var index = 0, resIndex = 0, result2 = Array2(nativeCeil(length / size2));
            while (index < length) {
              result2[resIndex++] = baseSlice(array, index, index += size2);
            }
            return result2;
          }
          function compact(array) {
            var index = -1, length = array == null ? 0 : array.length, resIndex = 0, result2 = [];
            while (++index < length) {
              var value = array[index];
              if (value) {
                result2[resIndex++] = value;
              }
            }
            return result2;
          }
          function concat() {
            var length = arguments.length;
            if (!length) {
              return [];
            }
            var args = Array2(length - 1), array = arguments[0], index = length;
            while (index--) {
              args[index - 1] = arguments[index];
            }
            return arrayPush(isArray(array) ? copyArray(array) : [array], baseFlatten(args, 1));
          }
          var difference = baseRest(function(array, values2) {
            return isArrayLikeObject(array) ? baseDifference(array, baseFlatten(values2, 1, isArrayLikeObject, true)) : [];
          });
          var differenceBy = baseRest(function(array, values2) {
            var iteratee2 = last(values2);
            if (isArrayLikeObject(iteratee2)) {
              iteratee2 = undefined2;
            }
            return isArrayLikeObject(array) ? baseDifference(array, baseFlatten(values2, 1, isArrayLikeObject, true), getIteratee(iteratee2, 2)) : [];
          });
          var differenceWith = baseRest(function(array, values2) {
            var comparator = last(values2);
            if (isArrayLikeObject(comparator)) {
              comparator = undefined2;
            }
            return isArrayLikeObject(array) ? baseDifference(array, baseFlatten(values2, 1, isArrayLikeObject, true), undefined2, comparator) : [];
          });
          function drop(array, n, guard) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            n = guard || n === undefined2 ? 1 : toInteger(n);
            return baseSlice(array, n < 0 ? 0 : n, length);
          }
          function dropRight(array, n, guard) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            n = guard || n === undefined2 ? 1 : toInteger(n);
            n = length - n;
            return baseSlice(array, 0, n < 0 ? 0 : n);
          }
          function dropRightWhile(array, predicate) {
            return array && array.length ? baseWhile(array, getIteratee(predicate, 3), true, true) : [];
          }
          function dropWhile(array, predicate) {
            return array && array.length ? baseWhile(array, getIteratee(predicate, 3), true) : [];
          }
          function fill(array, value, start, end) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            if (start && typeof start != "number" && isIterateeCall(array, value, start)) {
              start = 0;
              end = length;
            }
            return baseFill(array, value, start, end);
          }
          function findIndex(array, predicate, fromIndex) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return -1;
            }
            var index = fromIndex == null ? 0 : toInteger(fromIndex);
            if (index < 0) {
              index = nativeMax(length + index, 0);
            }
            return baseFindIndex(array, getIteratee(predicate, 3), index);
          }
          function findLastIndex(array, predicate, fromIndex) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return -1;
            }
            var index = length - 1;
            if (fromIndex !== undefined2) {
              index = toInteger(fromIndex);
              index = fromIndex < 0 ? nativeMax(length + index, 0) : nativeMin(index, length - 1);
            }
            return baseFindIndex(array, getIteratee(predicate, 3), index, true);
          }
          function flatten(array) {
            var length = array == null ? 0 : array.length;
            return length ? baseFlatten(array, 1) : [];
          }
          function flattenDeep(array) {
            var length = array == null ? 0 : array.length;
            return length ? baseFlatten(array, INFINITY) : [];
          }
          function flattenDepth(array, depth) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            depth = depth === undefined2 ? 1 : toInteger(depth);
            return baseFlatten(array, depth);
          }
          function fromPairs(pairs) {
            var index = -1, length = pairs == null ? 0 : pairs.length, result2 = {};
            while (++index < length) {
              var pair = pairs[index];
              baseAssignValue(result2, pair[0], pair[1]);
            }
            return result2;
          }
          function head(array) {
            return array && array.length ? array[0] : undefined2;
          }
          function indexOf(array, value, fromIndex) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return -1;
            }
            var index = fromIndex == null ? 0 : toInteger(fromIndex);
            if (index < 0) {
              index = nativeMax(length + index, 0);
            }
            return baseIndexOf(array, value, index);
          }
          function initial(array) {
            var length = array == null ? 0 : array.length;
            return length ? baseSlice(array, 0, -1) : [];
          }
          var intersection = baseRest(function(arrays) {
            var mapped = arrayMap(arrays, castArrayLikeObject);
            return mapped.length && mapped[0] === arrays[0] ? baseIntersection(mapped) : [];
          });
          var intersectionBy = baseRest(function(arrays) {
            var iteratee2 = last(arrays), mapped = arrayMap(arrays, castArrayLikeObject);
            if (iteratee2 === last(mapped)) {
              iteratee2 = undefined2;
            } else {
              mapped.pop();
            }
            return mapped.length && mapped[0] === arrays[0] ? baseIntersection(mapped, getIteratee(iteratee2, 2)) : [];
          });
          var intersectionWith = baseRest(function(arrays) {
            var comparator = last(arrays), mapped = arrayMap(arrays, castArrayLikeObject);
            comparator = typeof comparator == "function" ? comparator : undefined2;
            if (comparator) {
              mapped.pop();
            }
            return mapped.length && mapped[0] === arrays[0] ? baseIntersection(mapped, undefined2, comparator) : [];
          });
          function join(array, separator) {
            return array == null ? "" : nativeJoin.call(array, separator);
          }
          function last(array) {
            var length = array == null ? 0 : array.length;
            return length ? array[length - 1] : undefined2;
          }
          function lastIndexOf(array, value, fromIndex) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return -1;
            }
            var index = length;
            if (fromIndex !== undefined2) {
              index = toInteger(fromIndex);
              index = index < 0 ? nativeMax(length + index, 0) : nativeMin(index, length - 1);
            }
            return value === value ? strictLastIndexOf(array, value, index) : baseFindIndex(array, baseIsNaN, index, true);
          }
          function nth(array, n) {
            return array && array.length ? baseNth(array, toInteger(n)) : undefined2;
          }
          var pull = baseRest(pullAll);
          function pullAll(array, values2) {
            return array && array.length && values2 && values2.length ? basePullAll(array, values2) : array;
          }
          function pullAllBy(array, values2, iteratee2) {
            return array && array.length && values2 && values2.length ? basePullAll(array, values2, getIteratee(iteratee2, 2)) : array;
          }
          function pullAllWith(array, values2, comparator) {
            return array && array.length && values2 && values2.length ? basePullAll(array, values2, undefined2, comparator) : array;
          }
          var pullAt = flatRest(function(array, indexes) {
            var length = array == null ? 0 : array.length, result2 = baseAt(array, indexes);
            basePullAt(array, arrayMap(indexes, function(index) {
              return isIndex(index, length) ? +index : index;
            }).sort(compareAscending));
            return result2;
          });
          function remove(array, predicate) {
            var result2 = [];
            if (!(array && array.length)) {
              return result2;
            }
            var index = -1, indexes = [], length = array.length;
            predicate = getIteratee(predicate, 3);
            while (++index < length) {
              var value = array[index];
              if (predicate(value, index, array)) {
                result2.push(value);
                indexes.push(index);
              }
            }
            basePullAt(array, indexes);
            return result2;
          }
          function reverse(array) {
            return array == null ? array : nativeReverse.call(array);
          }
          function slice(array, start, end) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            if (end && typeof end != "number" && isIterateeCall(array, start, end)) {
              start = 0;
              end = length;
            } else {
              start = start == null ? 0 : toInteger(start);
              end = end === undefined2 ? length : toInteger(end);
            }
            return baseSlice(array, start, end);
          }
          function sortedIndex(array, value) {
            return baseSortedIndex(array, value);
          }
          function sortedIndexBy(array, value, iteratee2) {
            return baseSortedIndexBy(array, value, getIteratee(iteratee2, 2));
          }
          function sortedIndexOf(array, value) {
            var length = array == null ? 0 : array.length;
            if (length) {
              var index = baseSortedIndex(array, value);
              if (index < length && eq(array[index], value)) {
                return index;
              }
            }
            return -1;
          }
          function sortedLastIndex(array, value) {
            return baseSortedIndex(array, value, true);
          }
          function sortedLastIndexBy(array, value, iteratee2) {
            return baseSortedIndexBy(array, value, getIteratee(iteratee2, 2), true);
          }
          function sortedLastIndexOf(array, value) {
            var length = array == null ? 0 : array.length;
            if (length) {
              var index = baseSortedIndex(array, value, true) - 1;
              if (eq(array[index], value)) {
                return index;
              }
            }
            return -1;
          }
          function sortedUniq(array) {
            return array && array.length ? baseSortedUniq(array) : [];
          }
          function sortedUniqBy(array, iteratee2) {
            return array && array.length ? baseSortedUniq(array, getIteratee(iteratee2, 2)) : [];
          }
          function tail(array) {
            var length = array == null ? 0 : array.length;
            return length ? baseSlice(array, 1, length) : [];
          }
          function take(array, n, guard) {
            if (!(array && array.length)) {
              return [];
            }
            n = guard || n === undefined2 ? 1 : toInteger(n);
            return baseSlice(array, 0, n < 0 ? 0 : n);
          }
          function takeRight(array, n, guard) {
            var length = array == null ? 0 : array.length;
            if (!length) {
              return [];
            }
            n = guard || n === undefined2 ? 1 : toInteger(n);
            n = length - n;
            return baseSlice(array, n < 0 ? 0 : n, length);
          }
          function takeRightWhile(array, predicate) {
            return array && array.length ? baseWhile(array, getIteratee(predicate, 3), false, true) : [];
          }
          function takeWhile(array, predicate) {
            return array && array.length ? baseWhile(array, getIteratee(predicate, 3)) : [];
          }
          var union = baseRest(function(arrays) {
            return baseUniq(baseFlatten(arrays, 1, isArrayLikeObject, true));
          });
          var unionBy = baseRest(function(arrays) {
            var iteratee2 = last(arrays);
            if (isArrayLikeObject(iteratee2)) {
              iteratee2 = undefined2;
            }
            return baseUniq(baseFlatten(arrays, 1, isArrayLikeObject, true), getIteratee(iteratee2, 2));
          });
          var unionWith = baseRest(function(arrays) {
            var comparator = last(arrays);
            comparator = typeof comparator == "function" ? comparator : undefined2;
            return baseUniq(baseFlatten(arrays, 1, isArrayLikeObject, true), undefined2, comparator);
          });
          function uniq(array) {
            return array && array.length ? baseUniq(array) : [];
          }
          function uniqBy(array, iteratee2) {
            return array && array.length ? baseUniq(array, getIteratee(iteratee2, 2)) : [];
          }
          function uniqWith(array, comparator) {
            comparator = typeof comparator == "function" ? comparator : undefined2;
            return array && array.length ? baseUniq(array, undefined2, comparator) : [];
          }
          function unzip(array) {
            if (!(array && array.length)) {
              return [];
            }
            var length = 0;
            array = arrayFilter(array, function(group) {
              if (isArrayLikeObject(group)) {
                length = nativeMax(group.length, length);
                return true;
              }
            });
            return baseTimes(length, function(index) {
              return arrayMap(array, baseProperty(index));
            });
          }
          function unzipWith(array, iteratee2) {
            if (!(array && array.length)) {
              return [];
            }
            var result2 = unzip(array);
            if (iteratee2 == null) {
              return result2;
            }
            return arrayMap(result2, function(group) {
              return apply(iteratee2, undefined2, group);
            });
          }
          var without = baseRest(function(array, values2) {
            return isArrayLikeObject(array) ? baseDifference(array, values2) : [];
          });
          var xor = baseRest(function(arrays) {
            return baseXor(arrayFilter(arrays, isArrayLikeObject));
          });
          var xorBy = baseRest(function(arrays) {
            var iteratee2 = last(arrays);
            if (isArrayLikeObject(iteratee2)) {
              iteratee2 = undefined2;
            }
            return baseXor(arrayFilter(arrays, isArrayLikeObject), getIteratee(iteratee2, 2));
          });
          var xorWith = baseRest(function(arrays) {
            var comparator = last(arrays);
            comparator = typeof comparator == "function" ? comparator : undefined2;
            return baseXor(arrayFilter(arrays, isArrayLikeObject), undefined2, comparator);
          });
          var zip = baseRest(unzip);
          function zipObject(props, values2) {
            return baseZipObject(props || [], values2 || [], assignValue);
          }
          function zipObjectDeep(props, values2) {
            return baseZipObject(props || [], values2 || [], baseSet);
          }
          var zipWith = baseRest(function(arrays) {
            var length = arrays.length, iteratee2 = length > 1 ? arrays[length - 1] : undefined2;
            iteratee2 = typeof iteratee2 == "function" ? (arrays.pop(), iteratee2) : undefined2;
            return unzipWith(arrays, iteratee2);
          });
          function chain(value) {
            var result2 = lodash(value);
            result2.__chain__ = true;
            return result2;
          }
          function tap(value, interceptor) {
            interceptor(value);
            return value;
          }
          function thru(value, interceptor) {
            return interceptor(value);
          }
          var wrapperAt = flatRest(function(paths) {
            var length = paths.length, start = length ? paths[0] : 0, value = this.__wrapped__, interceptor = function(object) {
              return baseAt(object, paths);
            };
            if (length > 1 || this.__actions__.length || !(value instanceof LazyWrapper) || !isIndex(start)) {
              return this.thru(interceptor);
            }
            value = value.slice(start, +start + (length ? 1 : 0));
            value.__actions__.push({
              "func": thru,
              "args": [interceptor],
              "thisArg": undefined2
            });
            return new LodashWrapper(value, this.__chain__).thru(function(array) {
              if (length && !array.length) {
                array.push(undefined2);
              }
              return array;
            });
          });
          function wrapperChain() {
            return chain(this);
          }
          function wrapperCommit() {
            return new LodashWrapper(this.value(), this.__chain__);
          }
          function wrapperNext() {
            if (this.__values__ === undefined2) {
              this.__values__ = toArray(this.value());
            }
            var done = this.__index__ >= this.__values__.length, value = done ? undefined2 : this.__values__[this.__index__++];
            return { "done": done, "value": value };
          }
          function wrapperToIterator() {
            return this;
          }
          function wrapperPlant(value) {
            var result2, parent2 = this;
            while (parent2 instanceof baseLodash) {
              var clone2 = wrapperClone(parent2);
              clone2.__index__ = 0;
              clone2.__values__ = undefined2;
              if (result2) {
                previous.__wrapped__ = clone2;
              } else {
                result2 = clone2;
              }
              var previous = clone2;
              parent2 = parent2.__wrapped__;
            }
            previous.__wrapped__ = value;
            return result2;
          }
          function wrapperReverse() {
            var value = this.__wrapped__;
            if (value instanceof LazyWrapper) {
              var wrapped = value;
              if (this.__actions__.length) {
                wrapped = new LazyWrapper(this);
              }
              wrapped = wrapped.reverse();
              wrapped.__actions__.push({
                "func": thru,
                "args": [reverse],
                "thisArg": undefined2
              });
              return new LodashWrapper(wrapped, this.__chain__);
            }
            return this.thru(reverse);
          }
          function wrapperValue() {
            return baseWrapperValue(this.__wrapped__, this.__actions__);
          }
          var countBy = createAggregator(function(result2, value, key) {
            if (hasOwnProperty2.call(result2, key)) {
              ++result2[key];
            } else {
              baseAssignValue(result2, key, 1);
            }
          });
          function every(collection, predicate, guard) {
            var func = isArray(collection) ? arrayEvery : baseEvery;
            if (guard && isIterateeCall(collection, predicate, guard)) {
              predicate = undefined2;
            }
            return func(collection, getIteratee(predicate, 3));
          }
          function filter(collection, predicate) {
            var func = isArray(collection) ? arrayFilter : baseFilter;
            return func(collection, getIteratee(predicate, 3));
          }
          var find = createFind(findIndex);
          var findLast = createFind(findLastIndex);
          function flatMap(collection, iteratee2) {
            return baseFlatten(map(collection, iteratee2), 1);
          }
          function flatMapDeep(collection, iteratee2) {
            return baseFlatten(map(collection, iteratee2), INFINITY);
          }
          function flatMapDepth(collection, iteratee2, depth) {
            depth = depth === undefined2 ? 1 : toInteger(depth);
            return baseFlatten(map(collection, iteratee2), depth);
          }
          function forEach(collection, iteratee2) {
            var func = isArray(collection) ? arrayEach : baseEach;
            return func(collection, getIteratee(iteratee2, 3));
          }
          function forEachRight(collection, iteratee2) {
            var func = isArray(collection) ? arrayEachRight : baseEachRight;
            return func(collection, getIteratee(iteratee2, 3));
          }
          var groupBy = createAggregator(function(result2, value, key) {
            if (hasOwnProperty2.call(result2, key)) {
              result2[key].push(value);
            } else {
              baseAssignValue(result2, key, [value]);
            }
          });
          function includes(collection, value, fromIndex, guard) {
            collection = isArrayLike(collection) ? collection : values(collection);
            fromIndex = fromIndex && !guard ? toInteger(fromIndex) : 0;
            var length = collection.length;
            if (fromIndex < 0) {
              fromIndex = nativeMax(length + fromIndex, 0);
            }
            return isString(collection) ? fromIndex <= length && collection.indexOf(value, fromIndex) > -1 : !!length && baseIndexOf(collection, value, fromIndex) > -1;
          }
          var invokeMap = baseRest(function(collection, path, args) {
            var index = -1, isFunc = typeof path == "function", result2 = isArrayLike(collection) ? Array2(collection.length) : [];
            baseEach(collection, function(value) {
              result2[++index] = isFunc ? apply(path, value, args) : baseInvoke(value, path, args);
            });
            return result2;
          });
          var keyBy = createAggregator(function(result2, value, key) {
            baseAssignValue(result2, key, value);
          });
          function map(collection, iteratee2) {
            var func = isArray(collection) ? arrayMap : baseMap;
            return func(collection, getIteratee(iteratee2, 3));
          }
          function orderBy(collection, iteratees, orders, guard) {
            if (collection == null) {
              return [];
            }
            if (!isArray(iteratees)) {
              iteratees = iteratees == null ? [] : [iteratees];
            }
            orders = guard ? undefined2 : orders;
            if (!isArray(orders)) {
              orders = orders == null ? [] : [orders];
            }
            return baseOrderBy(collection, iteratees, orders);
          }
          var partition = createAggregator(function(result2, value, key) {
            result2[key ? 0 : 1].push(value);
          }, function() {
            return [[], []];
          });
          function reduce(collection, iteratee2, accumulator) {
            var func = isArray(collection) ? arrayReduce : baseReduce, initAccum = arguments.length < 3;
            return func(collection, getIteratee(iteratee2, 4), accumulator, initAccum, baseEach);
          }
          function reduceRight(collection, iteratee2, accumulator) {
            var func = isArray(collection) ? arrayReduceRight : baseReduce, initAccum = arguments.length < 3;
            return func(collection, getIteratee(iteratee2, 4), accumulator, initAccum, baseEachRight);
          }
          function reject(collection, predicate) {
            var func = isArray(collection) ? arrayFilter : baseFilter;
            return func(collection, negate(getIteratee(predicate, 3)));
          }
          function sample(collection) {
            var func = isArray(collection) ? arraySample : baseSample;
            return func(collection);
          }
          function sampleSize(collection, n, guard) {
            if (guard ? isIterateeCall(collection, n, guard) : n === undefined2) {
              n = 1;
            } else {
              n = toInteger(n);
            }
            var func = isArray(collection) ? arraySampleSize : baseSampleSize;
            return func(collection, n);
          }
          function shuffle(collection) {
            var func = isArray(collection) ? arrayShuffle : baseShuffle;
            return func(collection);
          }
          function size(collection) {
            if (collection == null) {
              return 0;
            }
            if (isArrayLike(collection)) {
              return isString(collection) ? stringSize(collection) : collection.length;
            }
            var tag = getTag(collection);
            if (tag == mapTag || tag == setTag) {
              return collection.size;
            }
            return baseKeys(collection).length;
          }
          function some(collection, predicate, guard) {
            var func = isArray(collection) ? arraySome : baseSome;
            if (guard && isIterateeCall(collection, predicate, guard)) {
              predicate = undefined2;
            }
            return func(collection, getIteratee(predicate, 3));
          }
          var sortBy = baseRest(function(collection, iteratees) {
            if (collection == null) {
              return [];
            }
            var length = iteratees.length;
            if (length > 1 && isIterateeCall(collection, iteratees[0], iteratees[1])) {
              iteratees = [];
            } else if (length > 2 && isIterateeCall(iteratees[0], iteratees[1], iteratees[2])) {
              iteratees = [iteratees[0]];
            }
            return baseOrderBy(collection, baseFlatten(iteratees, 1), []);
          });
          var now = ctxNow || function() {
            return root.Date.now();
          };
          function after(n, func) {
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            n = toInteger(n);
            return function() {
              if (--n < 1) {
                return func.apply(this, arguments);
              }
            };
          }
          function ary(func, n, guard) {
            n = guard ? undefined2 : n;
            n = func && n == null ? func.length : n;
            return createWrap(func, WRAP_ARY_FLAG, undefined2, undefined2, undefined2, undefined2, n);
          }
          function before(n, func) {
            var result2;
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            n = toInteger(n);
            return function() {
              if (--n > 0) {
                result2 = func.apply(this, arguments);
              }
              if (n <= 1) {
                func = undefined2;
              }
              return result2;
            };
          }
          var bind = baseRest(function(func, thisArg, partials) {
            var bitmask = WRAP_BIND_FLAG;
            if (partials.length) {
              var holders = replaceHolders(partials, getHolder(bind));
              bitmask |= WRAP_PARTIAL_FLAG;
            }
            return createWrap(func, bitmask, thisArg, partials, holders);
          });
          var bindKey = baseRest(function(object, key, partials) {
            var bitmask = WRAP_BIND_FLAG | WRAP_BIND_KEY_FLAG;
            if (partials.length) {
              var holders = replaceHolders(partials, getHolder(bindKey));
              bitmask |= WRAP_PARTIAL_FLAG;
            }
            return createWrap(key, bitmask, object, partials, holders);
          });
          function curry(func, arity, guard) {
            arity = guard ? undefined2 : arity;
            var result2 = createWrap(func, WRAP_CURRY_FLAG, undefined2, undefined2, undefined2, undefined2, undefined2, arity);
            result2.placeholder = curry.placeholder;
            return result2;
          }
          function curryRight(func, arity, guard) {
            arity = guard ? undefined2 : arity;
            var result2 = createWrap(func, WRAP_CURRY_RIGHT_FLAG, undefined2, undefined2, undefined2, undefined2, undefined2, arity);
            result2.placeholder = curryRight.placeholder;
            return result2;
          }
          function debounce(func, wait, options) {
            var lastArgs, lastThis, maxWait, result2, timerId, lastCallTime, lastInvokeTime = 0, leading = false, maxing = false, trailing = true;
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            wait = toNumber(wait) || 0;
            if (isObject(options)) {
              leading = !!options.leading;
              maxing = "maxWait" in options;
              maxWait = maxing ? nativeMax(toNumber(options.maxWait) || 0, wait) : maxWait;
              trailing = "trailing" in options ? !!options.trailing : trailing;
            }
            function invokeFunc(time) {
              var args = lastArgs, thisArg = lastThis;
              lastArgs = lastThis = undefined2;
              lastInvokeTime = time;
              result2 = func.apply(thisArg, args);
              return result2;
            }
            function leadingEdge(time) {
              lastInvokeTime = time;
              timerId = setTimeout2(timerExpired, wait);
              return leading ? invokeFunc(time) : result2;
            }
            function remainingWait(time) {
              var timeSinceLastCall = time - lastCallTime, timeSinceLastInvoke = time - lastInvokeTime, timeWaiting = wait - timeSinceLastCall;
              return maxing ? nativeMin(timeWaiting, maxWait - timeSinceLastInvoke) : timeWaiting;
            }
            function shouldInvoke(time) {
              var timeSinceLastCall = time - lastCallTime, timeSinceLastInvoke = time - lastInvokeTime;
              return lastCallTime === undefined2 || timeSinceLastCall >= wait || timeSinceLastCall < 0 || maxing && timeSinceLastInvoke >= maxWait;
            }
            function timerExpired() {
              var time = now();
              if (shouldInvoke(time)) {
                return trailingEdge(time);
              }
              timerId = setTimeout2(timerExpired, remainingWait(time));
            }
            function trailingEdge(time) {
              timerId = undefined2;
              if (trailing && lastArgs) {
                return invokeFunc(time);
              }
              lastArgs = lastThis = undefined2;
              return result2;
            }
            function cancel() {
              if (timerId !== undefined2) {
                clearTimeout2(timerId);
              }
              lastInvokeTime = 0;
              lastArgs = lastCallTime = lastThis = timerId = undefined2;
            }
            function flush() {
              return timerId === undefined2 ? result2 : trailingEdge(now());
            }
            function debounced() {
              var time = now(), isInvoking = shouldInvoke(time);
              lastArgs = arguments;
              lastThis = this;
              lastCallTime = time;
              if (isInvoking) {
                if (timerId === undefined2) {
                  return leadingEdge(lastCallTime);
                }
                if (maxing) {
                  clearTimeout2(timerId);
                  timerId = setTimeout2(timerExpired, wait);
                  return invokeFunc(lastCallTime);
                }
              }
              if (timerId === undefined2) {
                timerId = setTimeout2(timerExpired, wait);
              }
              return result2;
            }
            debounced.cancel = cancel;
            debounced.flush = flush;
            return debounced;
          }
          var defer = baseRest(function(func, args) {
            return baseDelay(func, 1, args);
          });
          var delay2 = baseRest(function(func, wait, args) {
            return baseDelay(func, toNumber(wait) || 0, args);
          });
          function flip(func) {
            return createWrap(func, WRAP_FLIP_FLAG);
          }
          function memoize(func, resolver) {
            if (typeof func != "function" || resolver != null && typeof resolver != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            var memoized = function() {
              var args = arguments, key = resolver ? resolver.apply(this, args) : args[0], cache = memoized.cache;
              if (cache.has(key)) {
                return cache.get(key);
              }
              var result2 = func.apply(this, args);
              memoized.cache = cache.set(key, result2) || cache;
              return result2;
            };
            memoized.cache = new (memoize.Cache || MapCache)();
            return memoized;
          }
          memoize.Cache = MapCache;
          function negate(predicate) {
            if (typeof predicate != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            return function() {
              var args = arguments;
              switch (args.length) {
                case 0:
                  return !predicate.call(this);
                case 1:
                  return !predicate.call(this, args[0]);
                case 2:
                  return !predicate.call(this, args[0], args[1]);
                case 3:
                  return !predicate.call(this, args[0], args[1], args[2]);
              }
              return !predicate.apply(this, args);
            };
          }
          function once(func) {
            return before(2, func);
          }
          var overArgs = castRest(function(func, transforms) {
            transforms = transforms.length == 1 && isArray(transforms[0]) ? arrayMap(transforms[0], baseUnary(getIteratee())) : arrayMap(baseFlatten(transforms, 1), baseUnary(getIteratee()));
            var funcsLength = transforms.length;
            return baseRest(function(args) {
              var index = -1, length = nativeMin(args.length, funcsLength);
              while (++index < length) {
                args[index] = transforms[index].call(this, args[index]);
              }
              return apply(func, this, args);
            });
          });
          var partial = baseRest(function(func, partials) {
            var holders = replaceHolders(partials, getHolder(partial));
            return createWrap(func, WRAP_PARTIAL_FLAG, undefined2, partials, holders);
          });
          var partialRight = baseRest(function(func, partials) {
            var holders = replaceHolders(partials, getHolder(partialRight));
            return createWrap(func, WRAP_PARTIAL_RIGHT_FLAG, undefined2, partials, holders);
          });
          var rearg = flatRest(function(func, indexes) {
            return createWrap(func, WRAP_REARG_FLAG, undefined2, undefined2, undefined2, indexes);
          });
          function rest(func, start) {
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            start = start === undefined2 ? start : toInteger(start);
            return baseRest(func, start);
          }
          function spread(func, start) {
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            start = start == null ? 0 : nativeMax(toInteger(start), 0);
            return baseRest(function(args) {
              var array = args[start], otherArgs = castSlice(args, 0, start);
              if (array) {
                arrayPush(otherArgs, array);
              }
              return apply(func, this, otherArgs);
            });
          }
          function throttle(func, wait, options) {
            var leading = true, trailing = true;
            if (typeof func != "function") {
              throw new TypeError2(FUNC_ERROR_TEXT);
            }
            if (isObject(options)) {
              leading = "leading" in options ? !!options.leading : leading;
              trailing = "trailing" in options ? !!options.trailing : trailing;
            }
            return debounce(func, wait, {
              "leading": leading,
              "maxWait": wait,
              "trailing": trailing
            });
          }
          function unary(func) {
            return ary(func, 1);
          }
          function wrap(value, wrapper) {
            return partial(castFunction(wrapper), value);
          }
          function castArray() {
            if (!arguments.length) {
              return [];
            }
            var value = arguments[0];
            return isArray(value) ? value : [value];
          }
          function clone(value) {
            return baseClone(value, CLONE_SYMBOLS_FLAG);
          }
          function cloneWith(value, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            return baseClone(value, CLONE_SYMBOLS_FLAG, customizer);
          }
          function cloneDeep(value) {
            return baseClone(value, CLONE_DEEP_FLAG | CLONE_SYMBOLS_FLAG);
          }
          function cloneDeepWith(value, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            return baseClone(value, CLONE_DEEP_FLAG | CLONE_SYMBOLS_FLAG, customizer);
          }
          function conformsTo(object, source) {
            return source == null || baseConformsTo(object, source, keys(source));
          }
          function eq(value, other) {
            return value === other || value !== value && other !== other;
          }
          var gt = createRelationalOperation(baseGt);
          var gte = createRelationalOperation(function(value, other) {
            return value >= other;
          });
          var isArguments = baseIsArguments(/* @__PURE__ */ (function() {
            return arguments;
          })()) ? baseIsArguments : function(value) {
            return isObjectLike(value) && hasOwnProperty2.call(value, "callee") && !propertyIsEnumerable.call(value, "callee");
          };
          var isArray = Array2.isArray;
          var isArrayBuffer = nodeIsArrayBuffer ? baseUnary(nodeIsArrayBuffer) : baseIsArrayBuffer;
          function isArrayLike(value) {
            return value != null && isLength(value.length) && !isFunction(value);
          }
          function isArrayLikeObject(value) {
            return isObjectLike(value) && isArrayLike(value);
          }
          function isBoolean(value) {
            return value === true || value === false || isObjectLike(value) && baseGetTag(value) == boolTag;
          }
          var isBuffer = nativeIsBuffer || stubFalse;
          var isDate = nodeIsDate ? baseUnary(nodeIsDate) : baseIsDate;
          function isElement(value) {
            return isObjectLike(value) && value.nodeType === 1 && !isPlainObject(value);
          }
          function isEmpty(value) {
            if (value == null) {
              return true;
            }
            if (isArrayLike(value) && (isArray(value) || typeof value == "string" || typeof value.splice == "function" || isBuffer(value) || isTypedArray(value) || isArguments(value))) {
              return !value.length;
            }
            var tag = getTag(value);
            if (tag == mapTag || tag == setTag) {
              return !value.size;
            }
            if (isPrototype(value)) {
              return !baseKeys(value).length;
            }
            for (var key in value) {
              if (hasOwnProperty2.call(value, key)) {
                return false;
              }
            }
            return true;
          }
          function isEqual(value, other) {
            return baseIsEqual(value, other);
          }
          function isEqualWith(value, other, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            var result2 = customizer ? customizer(value, other) : undefined2;
            return result2 === undefined2 ? baseIsEqual(value, other, undefined2, customizer) : !!result2;
          }
          function isError(value) {
            if (!isObjectLike(value)) {
              return false;
            }
            var tag = baseGetTag(value);
            return tag == errorTag || tag == domExcTag || typeof value.message == "string" && typeof value.name == "string" && !isPlainObject(value);
          }
          function isFinite2(value) {
            return typeof value == "number" && nativeIsFinite(value);
          }
          function isFunction(value) {
            if (!isObject(value)) {
              return false;
            }
            var tag = baseGetTag(value);
            return tag == funcTag || tag == genTag || tag == asyncTag || tag == proxyTag;
          }
          function isInteger(value) {
            return typeof value == "number" && value == toInteger(value);
          }
          function isLength(value) {
            return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
          }
          function isObject(value) {
            var type = typeof value;
            return value != null && (type == "object" || type == "function");
          }
          function isObjectLike(value) {
            return value != null && typeof value == "object";
          }
          var isMap = nodeIsMap ? baseUnary(nodeIsMap) : baseIsMap;
          function isMatch(object, source) {
            return object === source || baseIsMatch(object, source, getMatchData(source));
          }
          function isMatchWith(object, source, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            return baseIsMatch(object, source, getMatchData(source), customizer);
          }
          function isNaN2(value) {
            return isNumber(value) && value != +value;
          }
          function isNative(value) {
            if (isMaskable(value)) {
              throw new Error2(CORE_ERROR_TEXT);
            }
            return baseIsNative(value);
          }
          function isNull(value) {
            return value === null;
          }
          function isNil(value) {
            return value == null;
          }
          function isNumber(value) {
            return typeof value == "number" || isObjectLike(value) && baseGetTag(value) == numberTag;
          }
          function isPlainObject(value) {
            if (!isObjectLike(value) || baseGetTag(value) != objectTag) {
              return false;
            }
            var proto = getPrototype(value);
            if (proto === null) {
              return true;
            }
            var Ctor = hasOwnProperty2.call(proto, "constructor") && proto.constructor;
            return typeof Ctor == "function" && Ctor instanceof Ctor && funcToString.call(Ctor) == objectCtorString;
          }
          var isRegExp = nodeIsRegExp ? baseUnary(nodeIsRegExp) : baseIsRegExp;
          function isSafeInteger(value) {
            return isInteger(value) && value >= -MAX_SAFE_INTEGER && value <= MAX_SAFE_INTEGER;
          }
          var isSet = nodeIsSet ? baseUnary(nodeIsSet) : baseIsSet;
          function isString(value) {
            return typeof value == "string" || !isArray(value) && isObjectLike(value) && baseGetTag(value) == stringTag;
          }
          function isSymbol(value) {
            return typeof value == "symbol" || isObjectLike(value) && baseGetTag(value) == symbolTag;
          }
          var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;
          function isUndefined(value) {
            return value === undefined2;
          }
          function isWeakMap(value) {
            return isObjectLike(value) && getTag(value) == weakMapTag;
          }
          function isWeakSet(value) {
            return isObjectLike(value) && baseGetTag(value) == weakSetTag;
          }
          var lt = createRelationalOperation(baseLt);
          var lte = createRelationalOperation(function(value, other) {
            return value <= other;
          });
          function toArray(value) {
            if (!value) {
              return [];
            }
            if (isArrayLike(value)) {
              return isString(value) ? stringToArray(value) : copyArray(value);
            }
            if (symIterator && value[symIterator]) {
              return iteratorToArray(value[symIterator]());
            }
            var tag = getTag(value), func = tag == mapTag ? mapToArray : tag == setTag ? setToArray : values;
            return func(value);
          }
          function toFinite(value) {
            if (!value) {
              return value === 0 ? value : 0;
            }
            value = toNumber(value);
            if (value === INFINITY || value === -INFINITY) {
              var sign = value < 0 ? -1 : 1;
              return sign * MAX_INTEGER;
            }
            return value === value ? value : 0;
          }
          function toInteger(value) {
            var result2 = toFinite(value), remainder = result2 % 1;
            return result2 === result2 ? remainder ? result2 - remainder : result2 : 0;
          }
          function toLength(value) {
            return value ? baseClamp(toInteger(value), 0, MAX_ARRAY_LENGTH) : 0;
          }
          function toNumber(value) {
            if (typeof value == "number") {
              return value;
            }
            if (isSymbol(value)) {
              return NAN;
            }
            if (isObject(value)) {
              var other = typeof value.valueOf == "function" ? value.valueOf() : value;
              value = isObject(other) ? other + "" : other;
            }
            if (typeof value != "string") {
              return value === 0 ? value : +value;
            }
            value = baseTrim(value);
            var isBinary = reIsBinary.test(value);
            return isBinary || reIsOctal.test(value) ? freeParseInt(value.slice(2), isBinary ? 2 : 8) : reIsBadHex.test(value) ? NAN : +value;
          }
          function toPlainObject(value) {
            return copyObject(value, keysIn(value));
          }
          function toSafeInteger(value) {
            return value ? baseClamp(toInteger(value), -MAX_SAFE_INTEGER, MAX_SAFE_INTEGER) : value === 0 ? value : 0;
          }
          function toString(value) {
            return value == null ? "" : baseToString(value);
          }
          var assign = createAssigner(function(object, source) {
            if (isPrototype(source) || isArrayLike(source)) {
              copyObject(source, keys(source), object);
              return;
            }
            for (var key in source) {
              if (hasOwnProperty2.call(source, key)) {
                assignValue(object, key, source[key]);
              }
            }
          });
          var assignIn = createAssigner(function(object, source) {
            copyObject(source, keysIn(source), object);
          });
          var assignInWith = createAssigner(function(object, source, srcIndex, customizer) {
            copyObject(source, keysIn(source), object, customizer);
          });
          var assignWith = createAssigner(function(object, source, srcIndex, customizer) {
            copyObject(source, keys(source), object, customizer);
          });
          var at = flatRest(baseAt);
          function create(prototype, properties) {
            var result2 = baseCreate(prototype);
            return properties == null ? result2 : baseAssign(result2, properties);
          }
          var defaults = baseRest(function(object, sources) {
            object = Object2(object);
            var index = -1;
            var length = sources.length;
            var guard = length > 2 ? sources[2] : undefined2;
            if (guard && isIterateeCall(sources[0], sources[1], guard)) {
              length = 1;
            }
            while (++index < length) {
              var source = sources[index];
              var props = keysIn(source);
              var propsIndex = -1;
              var propsLength = props.length;
              while (++propsIndex < propsLength) {
                var key = props[propsIndex];
                var value = object[key];
                if (value === undefined2 || eq(value, objectProto[key]) && !hasOwnProperty2.call(object, key)) {
                  object[key] = source[key];
                }
              }
            }
            return object;
          });
          var defaultsDeep = baseRest(function(args) {
            args.push(undefined2, customDefaultsMerge);
            return apply(mergeWith, undefined2, args);
          });
          function findKey(object, predicate) {
            return baseFindKey(object, getIteratee(predicate, 3), baseForOwn);
          }
          function findLastKey(object, predicate) {
            return baseFindKey(object, getIteratee(predicate, 3), baseForOwnRight);
          }
          function forIn(object, iteratee2) {
            return object == null ? object : baseFor(object, getIteratee(iteratee2, 3), keysIn);
          }
          function forInRight(object, iteratee2) {
            return object == null ? object : baseForRight(object, getIteratee(iteratee2, 3), keysIn);
          }
          function forOwn(object, iteratee2) {
            return object && baseForOwn(object, getIteratee(iteratee2, 3));
          }
          function forOwnRight(object, iteratee2) {
            return object && baseForOwnRight(object, getIteratee(iteratee2, 3));
          }
          function functions(object) {
            return object == null ? [] : baseFunctions(object, keys(object));
          }
          function functionsIn(object) {
            return object == null ? [] : baseFunctions(object, keysIn(object));
          }
          function get(object, path, defaultValue) {
            var result2 = object == null ? undefined2 : baseGet(object, path);
            return result2 === undefined2 ? defaultValue : result2;
          }
          function has(object, path) {
            return object != null && hasPath(object, path, baseHas);
          }
          function hasIn(object, path) {
            return object != null && hasPath(object, path, baseHasIn);
          }
          var invert = createInverter(function(result2, value, key) {
            if (value != null && typeof value.toString != "function") {
              value = nativeObjectToString.call(value);
            }
            result2[value] = key;
          }, constant(identity));
          var invertBy = createInverter(function(result2, value, key) {
            if (value != null && typeof value.toString != "function") {
              value = nativeObjectToString.call(value);
            }
            if (hasOwnProperty2.call(result2, value)) {
              result2[value].push(key);
            } else {
              result2[value] = [key];
            }
          }, getIteratee);
          var invoke = baseRest(baseInvoke);
          function keys(object) {
            return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
          }
          function keysIn(object) {
            return isArrayLike(object) ? arrayLikeKeys(object, true) : baseKeysIn(object);
          }
          function mapKeys(object, iteratee2) {
            var result2 = {};
            iteratee2 = getIteratee(iteratee2, 3);
            baseForOwn(object, function(value, key, object2) {
              baseAssignValue(result2, iteratee2(value, key, object2), value);
            });
            return result2;
          }
          function mapValues(object, iteratee2) {
            var result2 = {};
            iteratee2 = getIteratee(iteratee2, 3);
            baseForOwn(object, function(value, key, object2) {
              baseAssignValue(result2, key, iteratee2(value, key, object2));
            });
            return result2;
          }
          var merge = createAssigner(function(object, source, srcIndex) {
            baseMerge(object, source, srcIndex);
          });
          var mergeWith = createAssigner(function(object, source, srcIndex, customizer) {
            baseMerge(object, source, srcIndex, customizer);
          });
          var omit = flatRest(function(object, paths) {
            var result2 = {};
            if (object == null) {
              return result2;
            }
            var isDeep = false;
            paths = arrayMap(paths, function(path) {
              path = castPath(path, object);
              isDeep || (isDeep = path.length > 1);
              return path;
            });
            copyObject(object, getAllKeysIn(object), result2);
            if (isDeep) {
              result2 = baseClone(result2, CLONE_DEEP_FLAG | CLONE_FLAT_FLAG | CLONE_SYMBOLS_FLAG, customOmitClone);
            }
            var length = paths.length;
            while (length--) {
              baseUnset(result2, paths[length]);
            }
            return result2;
          });
          function omitBy(object, predicate) {
            return pickBy(object, negate(getIteratee(predicate)));
          }
          var pick = flatRest(function(object, paths) {
            return object == null ? {} : basePick(object, paths);
          });
          function pickBy(object, predicate) {
            if (object == null) {
              return {};
            }
            var props = arrayMap(getAllKeysIn(object), function(prop) {
              return [prop];
            });
            predicate = getIteratee(predicate);
            return basePickBy(object, props, function(value, path) {
              return predicate(value, path[0]);
            });
          }
          function result(object, path, defaultValue) {
            path = castPath(path, object);
            var index = -1, length = path.length;
            if (!length) {
              length = 1;
              object = undefined2;
            }
            while (++index < length) {
              var value = object == null ? undefined2 : object[toKey(path[index])];
              if (value === undefined2) {
                index = length;
                value = defaultValue;
              }
              object = isFunction(value) ? value.call(object) : value;
            }
            return object;
          }
          function set(object, path, value) {
            return object == null ? object : baseSet(object, path, value);
          }
          function setWith(object, path, value, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            return object == null ? object : baseSet(object, path, value, customizer);
          }
          var toPairs = createToPairs(keys);
          var toPairsIn = createToPairs(keysIn);
          function transform(object, iteratee2, accumulator) {
            var isArr = isArray(object), isArrLike = isArr || isBuffer(object) || isTypedArray(object);
            iteratee2 = getIteratee(iteratee2, 4);
            if (accumulator == null) {
              var Ctor = object && object.constructor;
              if (isArrLike) {
                accumulator = isArr ? new Ctor() : [];
              } else if (isObject(object)) {
                accumulator = isFunction(Ctor) ? baseCreate(getPrototype(object)) : {};
              } else {
                accumulator = {};
              }
            }
            (isArrLike ? arrayEach : baseForOwn)(object, function(value, index, object2) {
              return iteratee2(accumulator, value, index, object2);
            });
            return accumulator;
          }
          function unset(object, path) {
            return object == null ? true : baseUnset(object, path);
          }
          function update(object, path, updater) {
            return object == null ? object : baseUpdate(object, path, castFunction(updater));
          }
          function updateWith(object, path, updater, customizer) {
            customizer = typeof customizer == "function" ? customizer : undefined2;
            return object == null ? object : baseUpdate(object, path, castFunction(updater), customizer);
          }
          function values(object) {
            return object == null ? [] : baseValues(object, keys(object));
          }
          function valuesIn(object) {
            return object == null ? [] : baseValues(object, keysIn(object));
          }
          function clamp(number, lower, upper) {
            if (upper === undefined2) {
              upper = lower;
              lower = undefined2;
            }
            if (upper !== undefined2) {
              upper = toNumber(upper);
              upper = upper === upper ? upper : 0;
            }
            if (lower !== undefined2) {
              lower = toNumber(lower);
              lower = lower === lower ? lower : 0;
            }
            return baseClamp(toNumber(number), lower, upper);
          }
          function inRange(number, start, end) {
            start = toFinite(start);
            if (end === undefined2) {
              end = start;
              start = 0;
            } else {
              end = toFinite(end);
            }
            number = toNumber(number);
            return baseInRange(number, start, end);
          }
          function random(lower, upper, floating) {
            if (floating && typeof floating != "boolean" && isIterateeCall(lower, upper, floating)) {
              upper = floating = undefined2;
            }
            if (floating === undefined2) {
              if (typeof upper == "boolean") {
                floating = upper;
                upper = undefined2;
              } else if (typeof lower == "boolean") {
                floating = lower;
                lower = undefined2;
              }
            }
            if (lower === undefined2 && upper === undefined2) {
              lower = 0;
              upper = 1;
            } else {
              lower = toFinite(lower);
              if (upper === undefined2) {
                upper = lower;
                lower = 0;
              } else {
                upper = toFinite(upper);
              }
            }
            if (lower > upper) {
              var temp = lower;
              lower = upper;
              upper = temp;
            }
            if (floating || lower % 1 || upper % 1) {
              var rand = nativeRandom();
              return nativeMin(lower + rand * (upper - lower + freeParseFloat("1e-" + ((rand + "").length - 1))), upper);
            }
            return baseRandom(lower, upper);
          }
          var camelCase = createCompounder(function(result2, word, index) {
            word = word.toLowerCase();
            return result2 + (index ? capitalize(word) : word);
          });
          function capitalize(string) {
            return upperFirst(toString(string).toLowerCase());
          }
          function deburr(string) {
            string = toString(string);
            return string && string.replace(reLatin, deburrLetter).replace(reComboMark, "");
          }
          function endsWith(string, target, position) {
            string = toString(string);
            target = baseToString(target);
            var length = string.length;
            position = position === undefined2 ? length : baseClamp(toInteger(position), 0, length);
            var end = position;
            position -= target.length;
            return position >= 0 && string.slice(position, end) == target;
          }
          function escape(string) {
            string = toString(string);
            return string && reHasUnescapedHtml.test(string) ? string.replace(reUnescapedHtml, escapeHtmlChar) : string;
          }
          function escapeRegExp(string) {
            string = toString(string);
            return string && reHasRegExpChar.test(string) ? string.replace(reRegExpChar, "\\$&") : string;
          }
          var kebabCase = createCompounder(function(result2, word, index) {
            return result2 + (index ? "-" : "") + word.toLowerCase();
          });
          var lowerCase = createCompounder(function(result2, word, index) {
            return result2 + (index ? " " : "") + word.toLowerCase();
          });
          var lowerFirst = createCaseFirst("toLowerCase");
          function pad(string, length, chars) {
            string = toString(string);
            length = toInteger(length);
            var strLength = length ? stringSize(string) : 0;
            if (!length || strLength >= length) {
              return string;
            }
            var mid = (length - strLength) / 2;
            return createPadding(nativeFloor(mid), chars) + string + createPadding(nativeCeil(mid), chars);
          }
          function padEnd(string, length, chars) {
            string = toString(string);
            length = toInteger(length);
            var strLength = length ? stringSize(string) : 0;
            return length && strLength < length ? string + createPadding(length - strLength, chars) : string;
          }
          function padStart(string, length, chars) {
            string = toString(string);
            length = toInteger(length);
            var strLength = length ? stringSize(string) : 0;
            return length && strLength < length ? createPadding(length - strLength, chars) + string : string;
          }
          function parseInt2(string, radix, guard) {
            if (guard || radix == null) {
              radix = 0;
            } else if (radix) {
              radix = +radix;
            }
            return nativeParseInt(toString(string).replace(reTrimStart, ""), radix || 0);
          }
          function repeat(string, n, guard) {
            if (guard ? isIterateeCall(string, n, guard) : n === undefined2) {
              n = 1;
            } else {
              n = toInteger(n);
            }
            return baseRepeat(toString(string), n);
          }
          function replace() {
            var args = arguments, string = toString(args[0]);
            return args.length < 3 ? string : string.replace(args[1], args[2]);
          }
          var snakeCase = createCompounder(function(result2, word, index) {
            return result2 + (index ? "_" : "") + word.toLowerCase();
          });
          function split(string, separator, limit) {
            if (limit && typeof limit != "number" && isIterateeCall(string, separator, limit)) {
              separator = limit = undefined2;
            }
            limit = limit === undefined2 ? MAX_ARRAY_LENGTH : limit >>> 0;
            if (!limit) {
              return [];
            }
            string = toString(string);
            if (string && (typeof separator == "string" || separator != null && !isRegExp(separator))) {
              separator = baseToString(separator);
              if (!separator && hasUnicode(string)) {
                return castSlice(stringToArray(string), 0, limit);
              }
            }
            return string.split(separator, limit);
          }
          var startCase = createCompounder(function(result2, word, index) {
            return result2 + (index ? " " : "") + upperFirst(word);
          });
          function startsWith(string, target, position) {
            string = toString(string);
            position = position == null ? 0 : baseClamp(toInteger(position), 0, string.length);
            target = baseToString(target);
            return string.slice(position, position + target.length) == target;
          }
          function template(string, options, guard) {
            var settings = lodash.templateSettings;
            if (guard && isIterateeCall(string, options, guard)) {
              options = undefined2;
            }
            string = toString(string);
            options = assignWith({}, options, settings, customDefaultsAssignIn);
            var imports = assignWith({}, options.imports, settings.imports, customDefaultsAssignIn), importsKeys = keys(imports), importsValues = baseValues(imports, importsKeys);
            arrayEach(importsKeys, function(key) {
              if (reForbiddenIdentifierChars.test(key)) {
                throw new Error2(INVALID_TEMPL_IMPORTS_ERROR_TEXT);
              }
            });
            var isEscaping, isEvaluating, index = 0, interpolate = options.interpolate || reNoMatch, source = "__p += '";
            var reDelimiters = RegExp2(
              (options.escape || reNoMatch).source + "|" + interpolate.source + "|" + (interpolate === reInterpolate ? reEsTemplate : reNoMatch).source + "|" + (options.evaluate || reNoMatch).source + "|$",
              "g"
            );
            var sourceURL = "//# sourceURL=" + (hasOwnProperty2.call(options, "sourceURL") ? (options.sourceURL + "").replace(/\s/g, " ") : "lodash.templateSources[" + ++templateCounter + "]") + "\n";
            string.replace(reDelimiters, function(match, escapeValue, interpolateValue, esTemplateValue, evaluateValue, offset) {
              interpolateValue || (interpolateValue = esTemplateValue);
              source += string.slice(index, offset).replace(reUnescapedString, escapeStringChar);
              if (escapeValue) {
                isEscaping = true;
                source += "' +\n__e(" + escapeValue + ") +\n'";
              }
              if (evaluateValue) {
                isEvaluating = true;
                source += "';\n" + evaluateValue + ";\n__p += '";
              }
              if (interpolateValue) {
                source += "' +\n((__t = (" + interpolateValue + ")) == null ? '' : __t) +\n'";
              }
              index = offset + match.length;
              return match;
            });
            source += "';\n";
            var variable = hasOwnProperty2.call(options, "variable") && options.variable;
            if (!variable) {
              source = "with (obj) {\n" + source + "\n}\n";
            } else if (reForbiddenIdentifierChars.test(variable)) {
              throw new Error2(INVALID_TEMPL_VAR_ERROR_TEXT);
            }
            source = (isEvaluating ? source.replace(reEmptyStringLeading, "") : source).replace(reEmptyStringMiddle, "$1").replace(reEmptyStringTrailing, "$1;");
            source = "function(" + (variable || "obj") + ") {\n" + (variable ? "" : "obj || (obj = {});\n") + "var __t, __p = ''" + (isEscaping ? ", __e = _.escape" : "") + (isEvaluating ? ", __j = Array.prototype.join;\nfunction print() { __p += __j.call(arguments, '') }\n" : ";\n") + source + "return __p\n}";
            var result2 = attempt(function() {
              return Function2(importsKeys, sourceURL + "return " + source).apply(undefined2, importsValues);
            });
            result2.source = source;
            if (isError(result2)) {
              throw result2;
            }
            return result2;
          }
          function toLower(value) {
            return toString(value).toLowerCase();
          }
          function toUpper(value) {
            return toString(value).toUpperCase();
          }
          function trim(string, chars, guard) {
            string = toString(string);
            if (string && (guard || chars === undefined2)) {
              return baseTrim(string);
            }
            if (!string || !(chars = baseToString(chars))) {
              return string;
            }
            var strSymbols = stringToArray(string), chrSymbols = stringToArray(chars), start = charsStartIndex(strSymbols, chrSymbols), end = charsEndIndex(strSymbols, chrSymbols) + 1;
            return castSlice(strSymbols, start, end).join("");
          }
          function trimEnd(string, chars, guard) {
            string = toString(string);
            if (string && (guard || chars === undefined2)) {
              return string.slice(0, trimmedEndIndex(string) + 1);
            }
            if (!string || !(chars = baseToString(chars))) {
              return string;
            }
            var strSymbols = stringToArray(string), end = charsEndIndex(strSymbols, stringToArray(chars)) + 1;
            return castSlice(strSymbols, 0, end).join("");
          }
          function trimStart(string, chars, guard) {
            string = toString(string);
            if (string && (guard || chars === undefined2)) {
              return string.replace(reTrimStart, "");
            }
            if (!string || !(chars = baseToString(chars))) {
              return string;
            }
            var strSymbols = stringToArray(string), start = charsStartIndex(strSymbols, stringToArray(chars));
            return castSlice(strSymbols, start).join("");
          }
          function truncate(string, options) {
            var length = DEFAULT_TRUNC_LENGTH, omission = DEFAULT_TRUNC_OMISSION;
            if (isObject(options)) {
              var separator = "separator" in options ? options.separator : separator;
              length = "length" in options ? toInteger(options.length) : length;
              omission = "omission" in options ? baseToString(options.omission) : omission;
            }
            string = toString(string);
            var strLength = string.length;
            if (hasUnicode(string)) {
              var strSymbols = stringToArray(string);
              strLength = strSymbols.length;
            }
            if (length >= strLength) {
              return string;
            }
            var end = length - stringSize(omission);
            if (end < 1) {
              return omission;
            }
            var result2 = strSymbols ? castSlice(strSymbols, 0, end).join("") : string.slice(0, end);
            if (separator === undefined2) {
              return result2 + omission;
            }
            if (strSymbols) {
              end += result2.length - end;
            }
            if (isRegExp(separator)) {
              if (string.slice(end).search(separator)) {
                var match, substring = result2;
                if (!separator.global) {
                  separator = RegExp2(separator.source, toString(reFlags.exec(separator)) + "g");
                }
                separator.lastIndex = 0;
                while (match = separator.exec(substring)) {
                  var newEnd = match.index;
                }
                result2 = result2.slice(0, newEnd === undefined2 ? end : newEnd);
              }
            } else if (string.indexOf(baseToString(separator), end) != end) {
              var index = result2.lastIndexOf(separator);
              if (index > -1) {
                result2 = result2.slice(0, index);
              }
            }
            return result2 + omission;
          }
          function unescape(string) {
            string = toString(string);
            return string && reHasEscapedHtml.test(string) ? string.replace(reEscapedHtml, unescapeHtmlChar) : string;
          }
          var upperCase = createCompounder(function(result2, word, index) {
            return result2 + (index ? " " : "") + word.toUpperCase();
          });
          var upperFirst = createCaseFirst("toUpperCase");
          function words(string, pattern, guard) {
            string = toString(string);
            pattern = guard ? undefined2 : pattern;
            if (pattern === undefined2) {
              return hasUnicodeWord(string) ? unicodeWords(string) : asciiWords(string);
            }
            return string.match(pattern) || [];
          }
          var attempt = baseRest(function(func, args) {
            try {
              return apply(func, undefined2, args);
            } catch (e) {
              return isError(e) ? e : new Error2(e);
            }
          });
          var bindAll = flatRest(function(object, methodNames) {
            arrayEach(methodNames, function(key) {
              key = toKey(key);
              baseAssignValue(object, key, bind(object[key], object));
            });
            return object;
          });
          function cond(pairs) {
            var length = pairs == null ? 0 : pairs.length, toIteratee = getIteratee();
            pairs = !length ? [] : arrayMap(pairs, function(pair) {
              if (typeof pair[1] != "function") {
                throw new TypeError2(FUNC_ERROR_TEXT);
              }
              return [toIteratee(pair[0]), pair[1]];
            });
            return baseRest(function(args) {
              var index = -1;
              while (++index < length) {
                var pair = pairs[index];
                if (apply(pair[0], this, args)) {
                  return apply(pair[1], this, args);
                }
              }
            });
          }
          function conforms(source) {
            return baseConforms(baseClone(source, CLONE_DEEP_FLAG));
          }
          function constant(value) {
            return function() {
              return value;
            };
          }
          function defaultTo(value, defaultValue) {
            return value == null || value !== value ? defaultValue : value;
          }
          var flow = createFlow();
          var flowRight = createFlow(true);
          function identity(value) {
            return value;
          }
          function iteratee(func) {
            return baseIteratee(typeof func == "function" ? func : baseClone(func, CLONE_DEEP_FLAG));
          }
          function matches(source) {
            return baseMatches(baseClone(source, CLONE_DEEP_FLAG));
          }
          function matchesProperty(path, srcValue) {
            return baseMatchesProperty(path, baseClone(srcValue, CLONE_DEEP_FLAG));
          }
          var method = baseRest(function(path, args) {
            return function(object) {
              return baseInvoke(object, path, args);
            };
          });
          var methodOf = baseRest(function(object, args) {
            return function(path) {
              return baseInvoke(object, path, args);
            };
          });
          function mixin(object, source, options) {
            var props = keys(source), methodNames = baseFunctions(source, props);
            if (options == null && !(isObject(source) && (methodNames.length || !props.length))) {
              options = source;
              source = object;
              object = this;
              methodNames = baseFunctions(source, keys(source));
            }
            var chain2 = !(isObject(options) && "chain" in options) || !!options.chain, isFunc = isFunction(object);
            arrayEach(methodNames, function(methodName) {
              var func = source[methodName];
              object[methodName] = func;
              if (isFunc) {
                object.prototype[methodName] = function() {
                  var chainAll = this.__chain__;
                  if (chain2 || chainAll) {
                    var result2 = object(this.__wrapped__), actions = result2.__actions__ = copyArray(this.__actions__);
                    actions.push({ "func": func, "args": arguments, "thisArg": object });
                    result2.__chain__ = chainAll;
                    return result2;
                  }
                  return func.apply(object, arrayPush([this.value()], arguments));
                };
              }
            });
            return object;
          }
          function noConflict() {
            if (root._ === this) {
              root._ = oldDash;
            }
            return this;
          }
          function noop() {
          }
          function nthArg(n) {
            n = toInteger(n);
            return baseRest(function(args) {
              return baseNth(args, n);
            });
          }
          var over = createOver(arrayMap);
          var overEvery = createOver(arrayEvery);
          var overSome = createOver(arraySome);
          function property(path) {
            return isKey(path) ? baseProperty(toKey(path)) : basePropertyDeep(path);
          }
          function propertyOf(object) {
            return function(path) {
              return object == null ? undefined2 : baseGet(object, path);
            };
          }
          var range = createRange();
          var rangeRight = createRange(true);
          function stubArray() {
            return [];
          }
          function stubFalse() {
            return false;
          }
          function stubObject() {
            return {};
          }
          function stubString() {
            return "";
          }
          function stubTrue() {
            return true;
          }
          function times(n, iteratee2) {
            n = toInteger(n);
            if (n < 1 || n > MAX_SAFE_INTEGER) {
              return [];
            }
            var index = MAX_ARRAY_LENGTH, length = nativeMin(n, MAX_ARRAY_LENGTH);
            iteratee2 = getIteratee(iteratee2);
            n -= MAX_ARRAY_LENGTH;
            var result2 = baseTimes(length, iteratee2);
            while (++index < n) {
              iteratee2(index);
            }
            return result2;
          }
          function toPath(value) {
            if (isArray(value)) {
              return arrayMap(value, toKey);
            }
            return isSymbol(value) ? [value] : copyArray(stringToPath(toString(value)));
          }
          function uniqueId(prefix) {
            var id = ++idCounter;
            return toString(prefix) + id;
          }
          var add = createMathOperation(function(augend, addend) {
            return augend + addend;
          }, 0);
          var ceil = createRound("ceil");
          var divide = createMathOperation(function(dividend, divisor) {
            return dividend / divisor;
          }, 1);
          var floor = createRound("floor");
          function max(array) {
            return array && array.length ? baseExtremum(array, identity, baseGt) : undefined2;
          }
          function maxBy(array, iteratee2) {
            return array && array.length ? baseExtremum(array, getIteratee(iteratee2, 2), baseGt) : undefined2;
          }
          function mean(array) {
            return baseMean(array, identity);
          }
          function meanBy(array, iteratee2) {
            return baseMean(array, getIteratee(iteratee2, 2));
          }
          function min(array) {
            return array && array.length ? baseExtremum(array, identity, baseLt) : undefined2;
          }
          function minBy(array, iteratee2) {
            return array && array.length ? baseExtremum(array, getIteratee(iteratee2, 2), baseLt) : undefined2;
          }
          var multiply = createMathOperation(function(multiplier, multiplicand) {
            return multiplier * multiplicand;
          }, 1);
          var round = createRound("round");
          var subtract = createMathOperation(function(minuend, subtrahend) {
            return minuend - subtrahend;
          }, 0);
          function sum(array) {
            return array && array.length ? baseSum(array, identity) : 0;
          }
          function sumBy(array, iteratee2) {
            return array && array.length ? baseSum(array, getIteratee(iteratee2, 2)) : 0;
          }
          lodash.after = after;
          lodash.ary = ary;
          lodash.assign = assign;
          lodash.assignIn = assignIn;
          lodash.assignInWith = assignInWith;
          lodash.assignWith = assignWith;
          lodash.at = at;
          lodash.before = before;
          lodash.bind = bind;
          lodash.bindAll = bindAll;
          lodash.bindKey = bindKey;
          lodash.castArray = castArray;
          lodash.chain = chain;
          lodash.chunk = chunk;
          lodash.compact = compact;
          lodash.concat = concat;
          lodash.cond = cond;
          lodash.conforms = conforms;
          lodash.constant = constant;
          lodash.countBy = countBy;
          lodash.create = create;
          lodash.curry = curry;
          lodash.curryRight = curryRight;
          lodash.debounce = debounce;
          lodash.defaults = defaults;
          lodash.defaultsDeep = defaultsDeep;
          lodash.defer = defer;
          lodash.delay = delay2;
          lodash.difference = difference;
          lodash.differenceBy = differenceBy;
          lodash.differenceWith = differenceWith;
          lodash.drop = drop;
          lodash.dropRight = dropRight;
          lodash.dropRightWhile = dropRightWhile;
          lodash.dropWhile = dropWhile;
          lodash.fill = fill;
          lodash.filter = filter;
          lodash.flatMap = flatMap;
          lodash.flatMapDeep = flatMapDeep;
          lodash.flatMapDepth = flatMapDepth;
          lodash.flatten = flatten;
          lodash.flattenDeep = flattenDeep;
          lodash.flattenDepth = flattenDepth;
          lodash.flip = flip;
          lodash.flow = flow;
          lodash.flowRight = flowRight;
          lodash.fromPairs = fromPairs;
          lodash.functions = functions;
          lodash.functionsIn = functionsIn;
          lodash.groupBy = groupBy;
          lodash.initial = initial;
          lodash.intersection = intersection;
          lodash.intersectionBy = intersectionBy;
          lodash.intersectionWith = intersectionWith;
          lodash.invert = invert;
          lodash.invertBy = invertBy;
          lodash.invokeMap = invokeMap;
          lodash.iteratee = iteratee;
          lodash.keyBy = keyBy;
          lodash.keys = keys;
          lodash.keysIn = keysIn;
          lodash.map = map;
          lodash.mapKeys = mapKeys;
          lodash.mapValues = mapValues;
          lodash.matches = matches;
          lodash.matchesProperty = matchesProperty;
          lodash.memoize = memoize;
          lodash.merge = merge;
          lodash.mergeWith = mergeWith;
          lodash.method = method;
          lodash.methodOf = methodOf;
          lodash.mixin = mixin;
          lodash.negate = negate;
          lodash.nthArg = nthArg;
          lodash.omit = omit;
          lodash.omitBy = omitBy;
          lodash.once = once;
          lodash.orderBy = orderBy;
          lodash.over = over;
          lodash.overArgs = overArgs;
          lodash.overEvery = overEvery;
          lodash.overSome = overSome;
          lodash.partial = partial;
          lodash.partialRight = partialRight;
          lodash.partition = partition;
          lodash.pick = pick;
          lodash.pickBy = pickBy;
          lodash.property = property;
          lodash.propertyOf = propertyOf;
          lodash.pull = pull;
          lodash.pullAll = pullAll;
          lodash.pullAllBy = pullAllBy;
          lodash.pullAllWith = pullAllWith;
          lodash.pullAt = pullAt;
          lodash.range = range;
          lodash.rangeRight = rangeRight;
          lodash.rearg = rearg;
          lodash.reject = reject;
          lodash.remove = remove;
          lodash.rest = rest;
          lodash.reverse = reverse;
          lodash.sampleSize = sampleSize;
          lodash.set = set;
          lodash.setWith = setWith;
          lodash.shuffle = shuffle;
          lodash.slice = slice;
          lodash.sortBy = sortBy;
          lodash.sortedUniq = sortedUniq;
          lodash.sortedUniqBy = sortedUniqBy;
          lodash.split = split;
          lodash.spread = spread;
          lodash.tail = tail;
          lodash.take = take;
          lodash.takeRight = takeRight;
          lodash.takeRightWhile = takeRightWhile;
          lodash.takeWhile = takeWhile;
          lodash.tap = tap;
          lodash.throttle = throttle;
          lodash.thru = thru;
          lodash.toArray = toArray;
          lodash.toPairs = toPairs;
          lodash.toPairsIn = toPairsIn;
          lodash.toPath = toPath;
          lodash.toPlainObject = toPlainObject;
          lodash.transform = transform;
          lodash.unary = unary;
          lodash.union = union;
          lodash.unionBy = unionBy;
          lodash.unionWith = unionWith;
          lodash.uniq = uniq;
          lodash.uniqBy = uniqBy;
          lodash.uniqWith = uniqWith;
          lodash.unset = unset;
          lodash.unzip = unzip;
          lodash.unzipWith = unzipWith;
          lodash.update = update;
          lodash.updateWith = updateWith;
          lodash.values = values;
          lodash.valuesIn = valuesIn;
          lodash.without = without;
          lodash.words = words;
          lodash.wrap = wrap;
          lodash.xor = xor;
          lodash.xorBy = xorBy;
          lodash.xorWith = xorWith;
          lodash.zip = zip;
          lodash.zipObject = zipObject;
          lodash.zipObjectDeep = zipObjectDeep;
          lodash.zipWith = zipWith;
          lodash.entries = toPairs;
          lodash.entriesIn = toPairsIn;
          lodash.extend = assignIn;
          lodash.extendWith = assignInWith;
          mixin(lodash, lodash);
          lodash.add = add;
          lodash.attempt = attempt;
          lodash.camelCase = camelCase;
          lodash.capitalize = capitalize;
          lodash.ceil = ceil;
          lodash.clamp = clamp;
          lodash.clone = clone;
          lodash.cloneDeep = cloneDeep;
          lodash.cloneDeepWith = cloneDeepWith;
          lodash.cloneWith = cloneWith;
          lodash.conformsTo = conformsTo;
          lodash.deburr = deburr;
          lodash.defaultTo = defaultTo;
          lodash.divide = divide;
          lodash.endsWith = endsWith;
          lodash.eq = eq;
          lodash.escape = escape;
          lodash.escapeRegExp = escapeRegExp;
          lodash.every = every;
          lodash.find = find;
          lodash.findIndex = findIndex;
          lodash.findKey = findKey;
          lodash.findLast = findLast;
          lodash.findLastIndex = findLastIndex;
          lodash.findLastKey = findLastKey;
          lodash.floor = floor;
          lodash.forEach = forEach;
          lodash.forEachRight = forEachRight;
          lodash.forIn = forIn;
          lodash.forInRight = forInRight;
          lodash.forOwn = forOwn;
          lodash.forOwnRight = forOwnRight;
          lodash.get = get;
          lodash.gt = gt;
          lodash.gte = gte;
          lodash.has = has;
          lodash.hasIn = hasIn;
          lodash.head = head;
          lodash.identity = identity;
          lodash.includes = includes;
          lodash.indexOf = indexOf;
          lodash.inRange = inRange;
          lodash.invoke = invoke;
          lodash.isArguments = isArguments;
          lodash.isArray = isArray;
          lodash.isArrayBuffer = isArrayBuffer;
          lodash.isArrayLike = isArrayLike;
          lodash.isArrayLikeObject = isArrayLikeObject;
          lodash.isBoolean = isBoolean;
          lodash.isBuffer = isBuffer;
          lodash.isDate = isDate;
          lodash.isElement = isElement;
          lodash.isEmpty = isEmpty;
          lodash.isEqual = isEqual;
          lodash.isEqualWith = isEqualWith;
          lodash.isError = isError;
          lodash.isFinite = isFinite2;
          lodash.isFunction = isFunction;
          lodash.isInteger = isInteger;
          lodash.isLength = isLength;
          lodash.isMap = isMap;
          lodash.isMatch = isMatch;
          lodash.isMatchWith = isMatchWith;
          lodash.isNaN = isNaN2;
          lodash.isNative = isNative;
          lodash.isNil = isNil;
          lodash.isNull = isNull;
          lodash.isNumber = isNumber;
          lodash.isObject = isObject;
          lodash.isObjectLike = isObjectLike;
          lodash.isPlainObject = isPlainObject;
          lodash.isRegExp = isRegExp;
          lodash.isSafeInteger = isSafeInteger;
          lodash.isSet = isSet;
          lodash.isString = isString;
          lodash.isSymbol = isSymbol;
          lodash.isTypedArray = isTypedArray;
          lodash.isUndefined = isUndefined;
          lodash.isWeakMap = isWeakMap;
          lodash.isWeakSet = isWeakSet;
          lodash.join = join;
          lodash.kebabCase = kebabCase;
          lodash.last = last;
          lodash.lastIndexOf = lastIndexOf;
          lodash.lowerCase = lowerCase;
          lodash.lowerFirst = lowerFirst;
          lodash.lt = lt;
          lodash.lte = lte;
          lodash.max = max;
          lodash.maxBy = maxBy;
          lodash.mean = mean;
          lodash.meanBy = meanBy;
          lodash.min = min;
          lodash.minBy = minBy;
          lodash.stubArray = stubArray;
          lodash.stubFalse = stubFalse;
          lodash.stubObject = stubObject;
          lodash.stubString = stubString;
          lodash.stubTrue = stubTrue;
          lodash.multiply = multiply;
          lodash.nth = nth;
          lodash.noConflict = noConflict;
          lodash.noop = noop;
          lodash.now = now;
          lodash.pad = pad;
          lodash.padEnd = padEnd;
          lodash.padStart = padStart;
          lodash.parseInt = parseInt2;
          lodash.random = random;
          lodash.reduce = reduce;
          lodash.reduceRight = reduceRight;
          lodash.repeat = repeat;
          lodash.replace = replace;
          lodash.result = result;
          lodash.round = round;
          lodash.runInContext = runInContext2;
          lodash.sample = sample;
          lodash.size = size;
          lodash.snakeCase = snakeCase;
          lodash.some = some;
          lodash.sortedIndex = sortedIndex;
          lodash.sortedIndexBy = sortedIndexBy;
          lodash.sortedIndexOf = sortedIndexOf;
          lodash.sortedLastIndex = sortedLastIndex;
          lodash.sortedLastIndexBy = sortedLastIndexBy;
          lodash.sortedLastIndexOf = sortedLastIndexOf;
          lodash.startCase = startCase;
          lodash.startsWith = startsWith;
          lodash.subtract = subtract;
          lodash.sum = sum;
          lodash.sumBy = sumBy;
          lodash.template = template;
          lodash.times = times;
          lodash.toFinite = toFinite;
          lodash.toInteger = toInteger;
          lodash.toLength = toLength;
          lodash.toLower = toLower;
          lodash.toNumber = toNumber;
          lodash.toSafeInteger = toSafeInteger;
          lodash.toString = toString;
          lodash.toUpper = toUpper;
          lodash.trim = trim;
          lodash.trimEnd = trimEnd;
          lodash.trimStart = trimStart;
          lodash.truncate = truncate;
          lodash.unescape = unescape;
          lodash.uniqueId = uniqueId;
          lodash.upperCase = upperCase;
          lodash.upperFirst = upperFirst;
          lodash.each = forEach;
          lodash.eachRight = forEachRight;
          lodash.first = head;
          mixin(lodash, (function() {
            var source = {};
            baseForOwn(lodash, function(func, methodName) {
              if (!hasOwnProperty2.call(lodash.prototype, methodName)) {
                source[methodName] = func;
              }
            });
            return source;
          })(), { "chain": false });
          lodash.VERSION = VERSION;
          arrayEach(["bind", "bindKey", "curry", "curryRight", "partial", "partialRight"], function(methodName) {
            lodash[methodName].placeholder = lodash;
          });
          arrayEach(["drop", "take"], function(methodName, index) {
            LazyWrapper.prototype[methodName] = function(n) {
              n = n === undefined2 ? 1 : nativeMax(toInteger(n), 0);
              var result2 = this.__filtered__ && !index ? new LazyWrapper(this) : this.clone();
              if (result2.__filtered__) {
                result2.__takeCount__ = nativeMin(n, result2.__takeCount__);
              } else {
                result2.__views__.push({
                  "size": nativeMin(n, MAX_ARRAY_LENGTH),
                  "type": methodName + (result2.__dir__ < 0 ? "Right" : "")
                });
              }
              return result2;
            };
            LazyWrapper.prototype[methodName + "Right"] = function(n) {
              return this.reverse()[methodName](n).reverse();
            };
          });
          arrayEach(["filter", "map", "takeWhile"], function(methodName, index) {
            var type = index + 1, isFilter = type == LAZY_FILTER_FLAG || type == LAZY_WHILE_FLAG;
            LazyWrapper.prototype[methodName] = function(iteratee2) {
              var result2 = this.clone();
              result2.__iteratees__.push({
                "iteratee": getIteratee(iteratee2, 3),
                "type": type
              });
              result2.__filtered__ = result2.__filtered__ || isFilter;
              return result2;
            };
          });
          arrayEach(["head", "last"], function(methodName, index) {
            var takeName = "take" + (index ? "Right" : "");
            LazyWrapper.prototype[methodName] = function() {
              return this[takeName](1).value()[0];
            };
          });
          arrayEach(["initial", "tail"], function(methodName, index) {
            var dropName = "drop" + (index ? "" : "Right");
            LazyWrapper.prototype[methodName] = function() {
              return this.__filtered__ ? new LazyWrapper(this) : this[dropName](1);
            };
          });
          LazyWrapper.prototype.compact = function() {
            return this.filter(identity);
          };
          LazyWrapper.prototype.find = function(predicate) {
            return this.filter(predicate).head();
          };
          LazyWrapper.prototype.findLast = function(predicate) {
            return this.reverse().find(predicate);
          };
          LazyWrapper.prototype.invokeMap = baseRest(function(path, args) {
            if (typeof path == "function") {
              return new LazyWrapper(this);
            }
            return this.map(function(value) {
              return baseInvoke(value, path, args);
            });
          });
          LazyWrapper.prototype.reject = function(predicate) {
            return this.filter(negate(getIteratee(predicate)));
          };
          LazyWrapper.prototype.slice = function(start, end) {
            start = toInteger(start);
            var result2 = this;
            if (result2.__filtered__ && (start > 0 || end < 0)) {
              return new LazyWrapper(result2);
            }
            if (start < 0) {
              result2 = result2.takeRight(-start);
            } else if (start) {
              result2 = result2.drop(start);
            }
            if (end !== undefined2) {
              end = toInteger(end);
              result2 = end < 0 ? result2.dropRight(-end) : result2.take(end - start);
            }
            return result2;
          };
          LazyWrapper.prototype.takeRightWhile = function(predicate) {
            return this.reverse().takeWhile(predicate).reverse();
          };
          LazyWrapper.prototype.toArray = function() {
            return this.take(MAX_ARRAY_LENGTH);
          };
          baseForOwn(LazyWrapper.prototype, function(func, methodName) {
            var checkIteratee = /^(?:filter|find|map|reject)|While$/.test(methodName), isTaker = /^(?:head|last)$/.test(methodName), lodashFunc = lodash[isTaker ? "take" + (methodName == "last" ? "Right" : "") : methodName], retUnwrapped = isTaker || /^find/.test(methodName);
            if (!lodashFunc) {
              return;
            }
            lodash.prototype[methodName] = function() {
              var value = this.__wrapped__, args = isTaker ? [1] : arguments, isLazy = value instanceof LazyWrapper, iteratee2 = args[0], useLazy = isLazy || isArray(value);
              var interceptor = function(value2) {
                var result3 = lodashFunc.apply(lodash, arrayPush([value2], args));
                return isTaker && chainAll ? result3[0] : result3;
              };
              if (useLazy && checkIteratee && typeof iteratee2 == "function" && iteratee2.length != 1) {
                isLazy = useLazy = false;
              }
              var chainAll = this.__chain__, isHybrid = !!this.__actions__.length, isUnwrapped = retUnwrapped && !chainAll, onlyLazy = isLazy && !isHybrid;
              if (!retUnwrapped && useLazy) {
                value = onlyLazy ? value : new LazyWrapper(this);
                var result2 = func.apply(value, args);
                result2.__actions__.push({ "func": thru, "args": [interceptor], "thisArg": undefined2 });
                return new LodashWrapper(result2, chainAll);
              }
              if (isUnwrapped && onlyLazy) {
                return func.apply(this, args);
              }
              result2 = this.thru(interceptor);
              return isUnwrapped ? isTaker ? result2.value()[0] : result2.value() : result2;
            };
          });
          arrayEach(["pop", "push", "shift", "sort", "splice", "unshift"], function(methodName) {
            var func = arrayProto[methodName], chainName = /^(?:push|sort|unshift)$/.test(methodName) ? "tap" : "thru", retUnwrapped = /^(?:pop|shift)$/.test(methodName);
            lodash.prototype[methodName] = function() {
              var args = arguments;
              if (retUnwrapped && !this.__chain__) {
                var value = this.value();
                return func.apply(isArray(value) ? value : [], args);
              }
              return this[chainName](function(value2) {
                return func.apply(isArray(value2) ? value2 : [], args);
              });
            };
          });
          baseForOwn(LazyWrapper.prototype, function(func, methodName) {
            var lodashFunc = lodash[methodName];
            if (lodashFunc) {
              var key = lodashFunc.name + "";
              if (!hasOwnProperty2.call(realNames, key)) {
                realNames[key] = [];
              }
              realNames[key].push({ "name": methodName, "func": lodashFunc });
            }
          });
          realNames[createHybrid(undefined2, WRAP_BIND_KEY_FLAG).name] = [{
            "name": "wrapper",
            "func": undefined2
          }];
          LazyWrapper.prototype.clone = lazyClone;
          LazyWrapper.prototype.reverse = lazyReverse;
          LazyWrapper.prototype.value = lazyValue;
          lodash.prototype.at = wrapperAt;
          lodash.prototype.chain = wrapperChain;
          lodash.prototype.commit = wrapperCommit;
          lodash.prototype.next = wrapperNext;
          lodash.prototype.plant = wrapperPlant;
          lodash.prototype.reverse = wrapperReverse;
          lodash.prototype.toJSON = lodash.prototype.valueOf = lodash.prototype.value = wrapperValue;
          lodash.prototype.first = lodash.prototype.head;
          if (symIterator) {
            lodash.prototype[symIterator] = wrapperToIterator;
          }
          return lodash;
        });
        var _ = runInContext();
        if (typeof define == "function" && typeof define.amd == "object" && define.amd) {
          root._ = _;
          define(function() {
            return _;
          });
        } else if (freeModule) {
          (freeModule.exports = _)._ = _;
          freeExports._ = _;
        } else {
          root._ = _;
        }
      }).call(exports);
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/stringify.js
  var require_stringify2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/stringify.js"(exports, module) {
      var ElementType = require_domelementtype2();
      var getOuterHTML = require_dom_serializer2();
      var isTag = ElementType.isTag;
      module.exports = {
        getInnerHTML,
        getOuterHTML,
        getText
      };
      function getInnerHTML(elem, opts) {
        return elem.children ? elem.children.map(function(elem2) {
          return getOuterHTML(elem2, opts);
        }).join("") : "";
      }
      function getText(elem) {
        if (Array.isArray(elem)) return elem.map(getText).join("");
        if (isTag(elem) || elem.type === ElementType.CDATA) return getText(elem.children);
        if (elem.type === ElementType.Text) return elem.data;
        return "";
      }
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/traversal.js
  var require_traversal2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/traversal.js"(exports) {
      var getChildren = exports.getChildren = function(elem) {
        return elem.children;
      };
      var getParent = exports.getParent = function(elem) {
        return elem.parent;
      };
      exports.getSiblings = function(elem) {
        var parent = getParent(elem);
        return parent ? getChildren(parent) : [elem];
      };
      exports.getAttributeValue = function(elem, name) {
        return elem.attribs && elem.attribs[name];
      };
      exports.hasAttrib = function(elem, name) {
        return !!elem.attribs && hasOwnProperty.call(elem.attribs, name);
      };
      exports.getName = function(elem) {
        return elem.name;
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/manipulation.js
  var require_manipulation2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/manipulation.js"(exports) {
      exports.removeElement = function(elem) {
        if (elem.prev) elem.prev.next = elem.next;
        if (elem.next) elem.next.prev = elem.prev;
        if (elem.parent) {
          var childs = elem.parent.children;
          childs.splice(childs.lastIndexOf(elem), 1);
        }
      };
      exports.replaceElement = function(elem, replacement) {
        var prev = replacement.prev = elem.prev;
        if (prev) {
          prev.next = replacement;
        }
        var next = replacement.next = elem.next;
        if (next) {
          next.prev = replacement;
        }
        var parent = replacement.parent = elem.parent;
        if (parent) {
          var childs = parent.children;
          childs[childs.lastIndexOf(elem)] = replacement;
        }
      };
      exports.appendChild = function(elem, child) {
        child.parent = elem;
        if (elem.children.push(child) !== 1) {
          var sibling = elem.children[elem.children.length - 2];
          sibling.next = child;
          child.prev = sibling;
          child.next = null;
        }
      };
      exports.append = function(elem, next) {
        var parent = elem.parent, currNext = elem.next;
        next.next = currNext;
        next.prev = elem;
        elem.next = next;
        next.parent = parent;
        if (currNext) {
          currNext.prev = next;
          if (parent) {
            var childs = parent.children;
            childs.splice(childs.lastIndexOf(currNext), 0, next);
          }
        } else if (parent) {
          parent.children.push(next);
        }
      };
      exports.prepend = function(elem, prev) {
        var parent = elem.parent;
        if (parent) {
          var childs = parent.children;
          childs.splice(childs.lastIndexOf(elem), 0, prev);
        }
        if (elem.prev) {
          elem.prev.next = prev;
        }
        prev.parent = parent;
        prev.prev = elem.prev;
        prev.next = elem;
        elem.prev = prev;
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/querying.js
  var require_querying2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/querying.js"(exports, module) {
      var isTag = require_domelementtype2().isTag;
      module.exports = {
        filter,
        find,
        findOneChild,
        findOne,
        existsOne,
        findAll
      };
      function filter(test, element, recurse, limit) {
        if (!Array.isArray(element)) element = [element];
        if (typeof limit !== "number" || !isFinite(limit)) {
          limit = Infinity;
        }
        return find(test, element, recurse !== false, limit);
      }
      function find(test, elems, recurse, limit) {
        var result = [], childs;
        for (var i = 0, j = elems.length; i < j; i++) {
          if (test(elems[i])) {
            result.push(elems[i]);
            if (--limit <= 0) break;
          }
          childs = elems[i].children;
          if (recurse && childs && childs.length > 0) {
            childs = find(test, childs, recurse, limit);
            result = result.concat(childs);
            limit -= childs.length;
            if (limit <= 0) break;
          }
        }
        return result;
      }
      function findOneChild(test, elems) {
        for (var i = 0, l = elems.length; i < l; i++) {
          if (test(elems[i])) return elems[i];
        }
        return null;
      }
      function findOne(test, elems) {
        var elem = null;
        for (var i = 0, l = elems.length; i < l && !elem; i++) {
          if (!isTag(elems[i])) {
            continue;
          } else if (test(elems[i])) {
            elem = elems[i];
          } else if (elems[i].children.length > 0) {
            elem = findOne(test, elems[i].children);
          }
        }
        return elem;
      }
      function existsOne(test, elems) {
        for (var i = 0, l = elems.length; i < l; i++) {
          if (isTag(elems[i]) && (test(elems[i]) || elems[i].children.length > 0 && existsOne(test, elems[i].children))) {
            return true;
          }
        }
        return false;
      }
      function findAll(test, elems) {
        var result = [];
        for (var i = 0, j = elems.length; i < j; i++) {
          if (!isTag(elems[i])) continue;
          if (test(elems[i])) result.push(elems[i]);
          if (elems[i].children.length > 0) {
            result = result.concat(findAll(test, elems[i].children));
          }
        }
        return result;
      }
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/legacy.js
  var require_legacy4 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/legacy.js"(exports) {
      var ElementType = require_domelementtype2();
      var isTag = exports.isTag = ElementType.isTag;
      exports.testElement = function(options, element) {
        for (var key in options) {
          if (!options.hasOwnProperty(key)) ;
          else if (key === "tag_name") {
            if (!isTag(element) || !options.tag_name(element.name)) {
              return false;
            }
          } else if (key === "tag_type") {
            if (!options.tag_type(element.type)) return false;
          } else if (key === "tag_contains") {
            if (isTag(element) || !options.tag_contains(element.data)) {
              return false;
            }
          } else if (!element.attribs || !options[key](element.attribs[key])) {
            return false;
          }
        }
        return true;
      };
      var Checks = {
        tag_name: function(name) {
          if (typeof name === "function") {
            return function(elem) {
              return isTag(elem) && name(elem.name);
            };
          } else if (name === "*") {
            return isTag;
          } else {
            return function(elem) {
              return isTag(elem) && elem.name === name;
            };
          }
        },
        tag_type: function(type) {
          if (typeof type === "function") {
            return function(elem) {
              return type(elem.type);
            };
          } else {
            return function(elem) {
              return elem.type === type;
            };
          }
        },
        tag_contains: function(data) {
          if (typeof data === "function") {
            return function(elem) {
              return !isTag(elem) && data(elem.data);
            };
          } else {
            return function(elem) {
              return !isTag(elem) && elem.data === data;
            };
          }
        }
      };
      function getAttribCheck(attrib, value) {
        if (typeof value === "function") {
          return function(elem) {
            return elem.attribs && value(elem.attribs[attrib]);
          };
        } else {
          return function(elem) {
            return elem.attribs && elem.attribs[attrib] === value;
          };
        }
      }
      function combineFuncs(a, b) {
        return function(elem) {
          return a(elem) || b(elem);
        };
      }
      exports.getElements = function(options, element, recurse, limit) {
        var funcs = Object.keys(options).map(function(key) {
          var value = options[key];
          return key in Checks ? Checks[key](value) : getAttribCheck(key, value);
        });
        return funcs.length === 0 ? [] : this.filter(
          funcs.reduce(combineFuncs),
          element,
          recurse,
          limit
        );
      };
      exports.getElementById = function(id, element, recurse) {
        if (!Array.isArray(element)) element = [element];
        return this.findOne(getAttribCheck("id", id), element, recurse !== false);
      };
      exports.getElementsByTagName = function(name, element, recurse, limit) {
        return this.filter(Checks.tag_name(name), element, recurse, limit);
      };
      exports.getElementsByTagType = function(type, element, recurse, limit) {
        return this.filter(Checks.tag_type(type), element, recurse, limit);
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/lib/helpers.js
  var require_helpers2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/lib/helpers.js"(exports) {
      exports.removeSubsets = function(nodes) {
        var idx = nodes.length, node, ancestor, replace;
        while (--idx > -1) {
          node = ancestor = nodes[idx];
          nodes[idx] = null;
          replace = true;
          while (ancestor) {
            if (nodes.indexOf(ancestor) > -1) {
              replace = false;
              nodes.splice(idx, 1);
              break;
            }
            ancestor = ancestor.parent;
          }
          if (replace) {
            nodes[idx] = node;
          }
        }
        return nodes;
      };
      var POSITION = {
        DISCONNECTED: 1,
        PRECEDING: 2,
        FOLLOWING: 4,
        CONTAINS: 8,
        CONTAINED_BY: 16
      };
      var comparePos = exports.compareDocumentPosition = function(nodeA, nodeB) {
        var aParents = [];
        var bParents = [];
        var current, sharedParent, siblings, aSibling, bSibling, idx;
        if (nodeA === nodeB) {
          return 0;
        }
        current = nodeA;
        while (current) {
          aParents.unshift(current);
          current = current.parent;
        }
        current = nodeB;
        while (current) {
          bParents.unshift(current);
          current = current.parent;
        }
        idx = 0;
        while (aParents[idx] === bParents[idx]) {
          idx++;
        }
        if (idx === 0) {
          return POSITION.DISCONNECTED;
        }
        sharedParent = aParents[idx - 1];
        siblings = sharedParent.children;
        aSibling = aParents[idx];
        bSibling = bParents[idx];
        if (siblings.indexOf(aSibling) > siblings.indexOf(bSibling)) {
          if (sharedParent === nodeB) {
            return POSITION.FOLLOWING | POSITION.CONTAINED_BY;
          }
          return POSITION.FOLLOWING;
        } else {
          if (sharedParent === nodeA) {
            return POSITION.PRECEDING | POSITION.CONTAINS;
          }
          return POSITION.PRECEDING;
        }
      };
      exports.uniqueSort = function(nodes) {
        var idx = nodes.length, node, position;
        nodes = nodes.slice();
        while (--idx > -1) {
          node = nodes[idx];
          position = nodes.indexOf(node);
          if (position > -1 && position < idx) {
            nodes.splice(idx, 1);
          }
        }
        nodes.sort(function(a, b) {
          var relative = comparePos(a, b);
          if (relative & POSITION.PRECEDING) {
            return -1;
          } else if (relative & POSITION.FOLLOWING) {
            return 1;
          }
          return 0;
        });
        return nodes;
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/domutils/index.js
  var require_domutils2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/domutils/index.js"(exports, module) {
      var DomUtils = module.exports;
      [
        require_stringify2(),
        require_traversal2(),
        require_manipulation2(),
        require_querying2(),
        require_legacy4(),
        require_helpers2()
      ].forEach(function(ext) {
        Object.keys(ext).forEach(function(key) {
          DomUtils[key] = ext[key].bind(DomUtils);
        });
      });
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/nth-check/parse.js
  var require_parse2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/nth-check/parse.js"(exports, module) {
      module.exports = parse;
      var re_nthElement = /^([+\-]?\d*n)?\s*(?:([+\-]?)\s*(\d+))?$/;
      function parse(formula) {
        formula = formula.trim().toLowerCase();
        if (formula === "even") {
          return [2, 0];
        } else if (formula === "odd") {
          return [2, 1];
        } else {
          var parsed = formula.match(re_nthElement);
          if (!parsed) {
            throw new SyntaxError("n-th rule couldn't be parsed ('" + formula + "')");
          }
          var a;
          if (parsed[1]) {
            a = parseInt(parsed[1], 10);
            if (isNaN(a)) {
              if (parsed[1].charAt(0) === "-") a = -1;
              else a = 1;
            }
          } else a = 0;
          return [
            a,
            parsed[3] ? parseInt((parsed[2] || "") + parsed[3], 10) : 0
          ];
        }
      }
    }
  });

  // node_modules/boolbase/index.js
  var require_boolbase = __commonJS({
    "node_modules/boolbase/index.js"(exports, module) {
      module.exports = {
        trueFunc: function trueFunc() {
          return true;
        },
        falseFunc: function falseFunc() {
          return false;
        }
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/nth-check/compile.js
  var require_compile = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/nth-check/compile.js"(exports, module) {
      module.exports = compile;
      var BaseFuncs = require_boolbase();
      var trueFunc = BaseFuncs.trueFunc;
      var falseFunc = BaseFuncs.falseFunc;
      function compile(parsed) {
        var a = parsed[0], b = parsed[1] - 1;
        if (b < 0 && a <= 0) return falseFunc;
        if (a === -1) return function(pos) {
          return pos <= b;
        };
        if (a === 0) return function(pos) {
          return pos === b;
        };
        if (a === 1) return b < 0 ? trueFunc : function(pos) {
          return pos >= b;
        };
        var bMod = b % a;
        if (bMod < 0) bMod += a;
        if (a > 1) {
          return function(pos) {
            return pos >= b && pos % a === bMod;
          };
        }
        a *= -1;
        return function(pos) {
          return pos <= b && pos % a === bMod;
        };
      }
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/nth-check/index.js
  var require_nth_check = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/nth-check/index.js"(exports, module) {
      var parse = require_parse2();
      var compile = require_compile();
      module.exports = function nthCheck(formula) {
        return compile(parse(formula));
      };
      module.exports.parse = parse;
      module.exports.compile = compile;
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/attributes.js
  var require_attributes = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/attributes.js"(exports, module) {
      var DomUtils = require_domutils2();
      var hasAttrib = DomUtils.hasAttrib;
      var getAttributeValue = DomUtils.getAttributeValue;
      var falseFunc = require_boolbase().falseFunc;
      var reChars = /[-[\]{}()*+?.,\\^$|#\s]/g;
      var attributeRules = {
        __proto__: null,
        equals: function(next, data) {
          var name = data.name, value = data.value;
          if (data.ignoreCase) {
            value = value.toLowerCase();
            return function equalsIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && attr.toLowerCase() === value && next(elem);
            };
          }
          return function equals(elem) {
            return getAttributeValue(elem, name) === value && next(elem);
          };
        },
        hyphen: function(next, data) {
          var name = data.name, value = data.value, len = value.length;
          if (data.ignoreCase) {
            value = value.toLowerCase();
            return function hyphenIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && (attr.length === len || attr.charAt(len) === "-") && attr.substr(0, len).toLowerCase() === value && next(elem);
            };
          }
          return function hyphen(elem) {
            var attr = getAttributeValue(elem, name);
            return attr != null && attr.substr(0, len) === value && (attr.length === len || attr.charAt(len) === "-") && next(elem);
          };
        },
        element: function(next, data) {
          var name = data.name, value = data.value;
          if (/\s/.test(value)) {
            return falseFunc;
          }
          value = value.replace(reChars, "\\$&");
          var pattern = "(?:^|\\s)" + value + "(?:$|\\s)", flags = data.ignoreCase ? "i" : "", regex = new RegExp(pattern, flags);
          return function element(elem) {
            var attr = getAttributeValue(elem, name);
            return attr != null && regex.test(attr) && next(elem);
          };
        },
        exists: function(next, data) {
          var name = data.name;
          return function exists(elem) {
            return hasAttrib(elem, name) && next(elem);
          };
        },
        start: function(next, data) {
          var name = data.name, value = data.value, len = value.length;
          if (len === 0) {
            return falseFunc;
          }
          if (data.ignoreCase) {
            value = value.toLowerCase();
            return function startIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && attr.substr(0, len).toLowerCase() === value && next(elem);
            };
          }
          return function start(elem) {
            var attr = getAttributeValue(elem, name);
            return attr != null && attr.substr(0, len) === value && next(elem);
          };
        },
        end: function(next, data) {
          var name = data.name, value = data.value, len = -value.length;
          if (len === 0) {
            return falseFunc;
          }
          if (data.ignoreCase) {
            value = value.toLowerCase();
            return function endIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && attr.substr(len).toLowerCase() === value && next(elem);
            };
          }
          return function end(elem) {
            var attr = getAttributeValue(elem, name);
            return attr != null && attr.substr(len) === value && next(elem);
          };
        },
        any: function(next, data) {
          var name = data.name, value = data.value;
          if (value === "") {
            return falseFunc;
          }
          if (data.ignoreCase) {
            var regex = new RegExp(value.replace(reChars, "\\$&"), "i");
            return function anyIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && regex.test(attr) && next(elem);
            };
          }
          return function any(elem) {
            var attr = getAttributeValue(elem, name);
            return attr != null && attr.indexOf(value) >= 0 && next(elem);
          };
        },
        not: function(next, data) {
          var name = data.name, value = data.value;
          if (value === "") {
            return function notEmpty(elem) {
              return !!getAttributeValue(elem, name) && next(elem);
            };
          } else if (data.ignoreCase) {
            value = value.toLowerCase();
            return function notIC(elem) {
              var attr = getAttributeValue(elem, name);
              return attr != null && attr.toLowerCase() !== value && next(elem);
            };
          }
          return function not(elem) {
            return getAttributeValue(elem, name) !== value && next(elem);
          };
        }
      };
      module.exports = {
        compile: function(next, data, options) {
          if (options && options.strict && (data.ignoreCase || data.action === "not")) throw SyntaxError("Unsupported attribute selector");
          return attributeRules[data.action](next, data);
        },
        rules: attributeRules
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/pseudos.js
  var require_pseudos = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/pseudos.js"(exports, module) {
      var DomUtils = require_domutils2();
      var isTag = DomUtils.isTag;
      var getText = DomUtils.getText;
      var getParent = DomUtils.getParent;
      var getChildren = DomUtils.getChildren;
      var getSiblings = DomUtils.getSiblings;
      var hasAttrib = DomUtils.hasAttrib;
      var getName = DomUtils.getName;
      var getAttribute = DomUtils.getAttributeValue;
      var getNCheck = require_nth_check();
      var checkAttrib = require_attributes().rules.equals;
      var BaseFuncs = require_boolbase();
      var trueFunc = BaseFuncs.trueFunc;
      var falseFunc = BaseFuncs.falseFunc;
      function getFirstElement(elems) {
        for (var i = 0; elems && i < elems.length; i++) {
          if (isTag(elems[i])) return elems[i];
        }
      }
      function getAttribFunc(name, value) {
        var data = { name, value };
        return function attribFunc(next) {
          return checkAttrib(next, data);
        };
      }
      function getChildFunc(next) {
        return function(elem) {
          return !!getParent(elem) && next(elem);
        };
      }
      var filters = {
        contains: function(next, text) {
          return function contains(elem) {
            return next(elem) && getText(elem).indexOf(text) >= 0;
          };
        },
        icontains: function(next, text) {
          var itext = text.toLowerCase();
          return function icontains(elem) {
            return next(elem) && getText(elem).toLowerCase().indexOf(itext) >= 0;
          };
        },
        //location specific methods
        "nth-child": function(next, rule) {
          var func = getNCheck(rule);
          if (func === falseFunc) return func;
          if (func === trueFunc) return getChildFunc(next);
          return function nthChild(elem) {
            var siblings = getSiblings(elem);
            for (var i = 0, pos = 0; i < siblings.length; i++) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                else pos++;
              }
            }
            return func(pos) && next(elem);
          };
        },
        "nth-last-child": function(next, rule) {
          var func = getNCheck(rule);
          if (func === falseFunc) return func;
          if (func === trueFunc) return getChildFunc(next);
          return function nthLastChild(elem) {
            var siblings = getSiblings(elem);
            for (var pos = 0, i = siblings.length - 1; i >= 0; i--) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                else pos++;
              }
            }
            return func(pos) && next(elem);
          };
        },
        "nth-of-type": function(next, rule) {
          var func = getNCheck(rule);
          if (func === falseFunc) return func;
          if (func === trueFunc) return getChildFunc(next);
          return function nthOfType(elem) {
            var siblings = getSiblings(elem);
            for (var pos = 0, i = 0; i < siblings.length; i++) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                if (getName(siblings[i]) === getName(elem)) pos++;
              }
            }
            return func(pos) && next(elem);
          };
        },
        "nth-last-of-type": function(next, rule) {
          var func = getNCheck(rule);
          if (func === falseFunc) return func;
          if (func === trueFunc) return getChildFunc(next);
          return function nthLastOfType(elem) {
            var siblings = getSiblings(elem);
            for (var pos = 0, i = siblings.length - 1; i >= 0; i--) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                if (getName(siblings[i]) === getName(elem)) pos++;
              }
            }
            return func(pos) && next(elem);
          };
        },
        //TODO determine the actual root element
        root: function(next) {
          return function(elem) {
            return !getParent(elem) && next(elem);
          };
        },
        scope: function(next, rule, options, context) {
          if (!context || context.length === 0) {
            return filters.root(next);
          }
          if (context.length === 1) {
            return function(elem) {
              return context[0] === elem && next(elem);
            };
          }
          return function(elem) {
            return context.indexOf(elem) >= 0 && next(elem);
          };
        },
        //jQuery extensions (others follow as pseudos)
        checkbox: getAttribFunc("type", "checkbox"),
        file: getAttribFunc("type", "file"),
        password: getAttribFunc("type", "password"),
        radio: getAttribFunc("type", "radio"),
        reset: getAttribFunc("type", "reset"),
        image: getAttribFunc("type", "image"),
        submit: getAttribFunc("type", "submit")
      };
      var pseudos = {
        empty: function(elem) {
          return !getChildren(elem).some(function(elem2) {
            return isTag(elem2) || elem2.type === "text";
          });
        },
        "first-child": function(elem) {
          return getFirstElement(getSiblings(elem)) === elem;
        },
        "last-child": function(elem) {
          var siblings = getSiblings(elem);
          for (var i = siblings.length - 1; i >= 0; i--) {
            if (siblings[i] === elem) return true;
            if (isTag(siblings[i])) break;
          }
          return false;
        },
        "first-of-type": function(elem) {
          var siblings = getSiblings(elem);
          for (var i = 0; i < siblings.length; i++) {
            if (isTag(siblings[i])) {
              if (siblings[i] === elem) return true;
              if (getName(siblings[i]) === getName(elem)) break;
            }
          }
          return false;
        },
        "last-of-type": function(elem) {
          var siblings = getSiblings(elem);
          for (var i = siblings.length - 1; i >= 0; i--) {
            if (isTag(siblings[i])) {
              if (siblings[i] === elem) return true;
              if (getName(siblings[i]) === getName(elem)) break;
            }
          }
          return false;
        },
        "only-of-type": function(elem) {
          var siblings = getSiblings(elem);
          for (var i = 0, j = siblings.length; i < j; i++) {
            if (isTag(siblings[i])) {
              if (siblings[i] === elem) continue;
              if (getName(siblings[i]) === getName(elem)) return false;
            }
          }
          return true;
        },
        "only-child": function(elem) {
          var siblings = getSiblings(elem);
          for (var i = 0; i < siblings.length; i++) {
            if (isTag(siblings[i]) && siblings[i] !== elem) return false;
          }
          return true;
        },
        //:matches(a, area, link)[href]
        link: function(elem) {
          return hasAttrib(elem, "href");
        },
        visited: falseFunc,
        //seems to be a valid implementation
        //TODO: :any-link once the name is finalized (as an alias of :link)
        //forms
        //to consider: :target
        //:matches([selected], select:not([multiple]):not(> option[selected]) > option:first-of-type)
        selected: function(elem) {
          if (hasAttrib(elem, "selected")) return true;
          else if (getName(elem) !== "option") return false;
          var parent = getParent(elem);
          if (!parent || getName(parent) !== "select" || hasAttrib(parent, "multiple")) return false;
          var siblings = getChildren(parent), sawElem = false;
          for (var i = 0; i < siblings.length; i++) {
            if (isTag(siblings[i])) {
              if (siblings[i] === elem) {
                sawElem = true;
              } else if (!sawElem) {
                return false;
              } else if (hasAttrib(siblings[i], "selected")) {
                return false;
              }
            }
          }
          return sawElem;
        },
        //https://html.spec.whatwg.org/multipage/scripting.html#disabled-elements
        //:matches(
        //  :matches(button, input, select, textarea, menuitem, optgroup, option)[disabled],
        //  optgroup[disabled] > option),
        // fieldset[disabled] * //TODO not child of first <legend>
        //)
        disabled: function(elem) {
          return hasAttrib(elem, "disabled");
        },
        enabled: function(elem) {
          return !hasAttrib(elem, "disabled");
        },
        //:matches(:matches(:radio, :checkbox)[checked], :selected) (TODO menuitem)
        checked: function(elem) {
          return hasAttrib(elem, "checked") || pseudos.selected(elem);
        },
        //:matches(input, select, textarea)[required]
        required: function(elem) {
          return hasAttrib(elem, "required");
        },
        //:matches(input, select, textarea):not([required])
        optional: function(elem) {
          return !hasAttrib(elem, "required");
        },
        //jQuery extensions
        //:not(:empty)
        parent: function(elem) {
          return !pseudos.empty(elem);
        },
        //:matches(h1, h2, h3, h4, h5, h6)
        header: function(elem) {
          var name = getName(elem);
          return name === "h1" || name === "h2" || name === "h3" || name === "h4" || name === "h5" || name === "h6";
        },
        //:matches(button, input[type=button])
        button: function(elem) {
          var name = getName(elem);
          return name === "button" || name === "input" && getAttribute(elem, "type") === "button";
        },
        //:matches(input, textarea, select, button)
        input: function(elem) {
          var name = getName(elem);
          return name === "input" || name === "textarea" || name === "select" || name === "button";
        },
        //input:matches(:not([type!='']), [type='text' i])
        text: function(elem) {
          var attr;
          return getName(elem) === "input" && (!(attr = getAttribute(elem, "type")) || attr.toLowerCase() === "text");
        }
      };
      function verifyArgs(func, name, subselect) {
        if (subselect === null) {
          if (func.length > 1 && name !== "scope") {
            throw new SyntaxError("pseudo-selector :" + name + " requires an argument");
          }
        } else {
          if (func.length === 1) {
            throw new SyntaxError("pseudo-selector :" + name + " doesn't have any arguments");
          }
        }
      }
      var re_CSS3 = /^(?:(?:nth|last|first|only)-(?:child|of-type)|root|empty|(?:en|dis)abled|checked|not)$/;
      module.exports = {
        compile: function(next, data, options, context) {
          var name = data.name, subselect = data.data;
          if (options && options.strict && !re_CSS3.test(name)) {
            throw SyntaxError(":" + name + " isn't part of CSS3");
          }
          if (typeof filters[name] === "function") {
            verifyArgs(filters[name], name, subselect);
            return filters[name](next, subselect, options, context);
          } else if (typeof pseudos[name] === "function") {
            var func = pseudos[name];
            verifyArgs(func, name, subselect);
            if (next === trueFunc) return func;
            return function pseudoArgs(elem) {
              return func(elem, subselect) && next(elem);
            };
          } else {
            throw new SyntaxError("unmatched pseudo-class :" + name);
          }
        },
        filters,
        pseudos
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-what/index.js
  var require_css_what = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-what/index.js"(exports, module) {
      "use strict";
      module.exports = parse;
      var re_name = /^(?:\\.|[\w\-\u00b0-\uFFFF])+/;
      var re_escape = /\\([\da-f]{1,6}\s?|(\s)|.)/ig;
      var re_attr = /^\s*((?:\\.|[\w\u00b0-\uFFFF\-])+)\s*(?:(\S?)=\s*(?:(['"])([^]*?)\3|(#?(?:\\.|[\w\u00b0-\uFFFF\-])*)|)|)\s*(i)?\]/;
      var actionTypes = {
        __proto__: null,
        "undefined": "exists",
        "": "equals",
        "~": "element",
        "^": "start",
        "$": "end",
        "*": "any",
        "!": "not",
        "|": "hyphen"
      };
      var simpleSelectors = {
        __proto__: null,
        ">": "child",
        "<": "parent",
        "~": "sibling",
        "+": "adjacent"
      };
      var attribSelectors = {
        __proto__: null,
        "#": ["id", "equals"],
        ".": ["class", "element"]
      };
      var unpackPseudos = {
        __proto__: null,
        "has": true,
        "not": true,
        "matches": true
      };
      var stripQuotesFromPseudos = {
        __proto__: null,
        "contains": true,
        "icontains": true
      };
      var quotes = {
        __proto__: null,
        '"': true,
        "'": true
      };
      function funescape(_, escaped, escapedWhitespace) {
        var high = "0x" + escaped - 65536;
        return high !== high || escapedWhitespace ? escaped : (
          // BMP codepoint
          high < 0 ? String.fromCharCode(high + 65536) : (
            // Supplemental Plane codepoint (surrogate pair)
            String.fromCharCode(high >> 10 | 55296, high & 1023 | 56320)
          )
        );
      }
      function unescapeCSS(str) {
        return str.replace(re_escape, funescape);
      }
      function isWhitespace(c) {
        return c === " " || c === "\n" || c === "	" || c === "\f" || c === "\r";
      }
      function parse(selector, options) {
        var subselects = [];
        selector = parseSelector(subselects, selector + "", options);
        if (selector !== "") {
          throw new SyntaxError("Unmatched selector: " + selector);
        }
        return subselects;
      }
      function parseSelector(subselects, selector, options) {
        var tokens = [], sawWS = false, data, firstChar, name, quot;
        function getName() {
          var sub = selector.match(re_name)[0];
          selector = selector.substr(sub.length);
          return unescapeCSS(sub);
        }
        function stripWhitespace(start) {
          while (isWhitespace(selector.charAt(start))) start++;
          selector = selector.substr(start);
        }
        function isEscaped(pos2) {
          var slashCount = 0;
          while (selector.charAt(--pos2) === "\\") slashCount++;
          return (slashCount & 1) === 1;
        }
        stripWhitespace(0);
        while (selector !== "") {
          firstChar = selector.charAt(0);
          if (isWhitespace(firstChar)) {
            sawWS = true;
            stripWhitespace(1);
          } else if (firstChar in simpleSelectors) {
            tokens.push({ type: simpleSelectors[firstChar] });
            sawWS = false;
            stripWhitespace(1);
          } else if (firstChar === ",") {
            if (tokens.length === 0) {
              throw new SyntaxError("empty sub-selector");
            }
            subselects.push(tokens);
            tokens = [];
            sawWS = false;
            stripWhitespace(1);
          } else {
            if (sawWS) {
              if (tokens.length > 0) {
                tokens.push({ type: "descendant" });
              }
              sawWS = false;
            }
            if (firstChar === "*") {
              selector = selector.substr(1);
              tokens.push({ type: "universal" });
            } else if (firstChar in attribSelectors) {
              selector = selector.substr(1);
              tokens.push({
                type: "attribute",
                name: attribSelectors[firstChar][0],
                action: attribSelectors[firstChar][1],
                value: getName(),
                ignoreCase: false
              });
            } else if (firstChar === "[") {
              selector = selector.substr(1);
              data = selector.match(re_attr);
              if (!data) {
                throw new SyntaxError("Malformed attribute selector: " + selector);
              }
              selector = selector.substr(data[0].length);
              name = unescapeCSS(data[1]);
              if (!options || ("lowerCaseAttributeNames" in options ? options.lowerCaseAttributeNames : !options.xmlMode)) {
                name = name.toLowerCase();
              }
              tokens.push({
                type: "attribute",
                name,
                action: actionTypes[data[2]],
                value: unescapeCSS(data[4] || data[5] || ""),
                ignoreCase: !!data[6]
              });
            } else if (firstChar === ":") {
              if (selector.charAt(1) === ":") {
                selector = selector.substr(2);
                tokens.push({ type: "pseudo-element", name: getName().toLowerCase() });
                continue;
              }
              selector = selector.substr(1);
              name = getName().toLowerCase();
              data = null;
              if (selector.charAt(0) === "(") {
                if (name in unpackPseudos) {
                  quot = selector.charAt(1);
                  var quoted = quot in quotes;
                  selector = selector.substr(quoted + 1);
                  data = [];
                  selector = parseSelector(data, selector, options);
                  if (quoted) {
                    if (selector.charAt(0) !== quot) {
                      throw new SyntaxError("unmatched quotes in :" + name);
                    } else {
                      selector = selector.substr(1);
                    }
                  }
                  if (selector.charAt(0) !== ")") {
                    throw new SyntaxError("missing closing parenthesis in :" + name + " " + selector);
                  }
                  selector = selector.substr(1);
                } else {
                  var pos = 1, counter = 1;
                  for (; counter > 0 && pos < selector.length; pos++) {
                    if (selector.charAt(pos) === "(" && !isEscaped(pos)) counter++;
                    else if (selector.charAt(pos) === ")" && !isEscaped(pos)) counter--;
                  }
                  if (counter) {
                    throw new SyntaxError("parenthesis not matched");
                  }
                  data = selector.substr(1, pos - 2);
                  selector = selector.substr(pos);
                  if (name in stripQuotesFromPseudos) {
                    quot = data.charAt(0);
                    if (quot === data.slice(-1) && quot in quotes) {
                      data = data.slice(1, -1);
                    }
                    data = unescapeCSS(data);
                  }
                }
              }
              tokens.push({ type: "pseudo", name, data });
            } else if (re_name.test(selector)) {
              name = getName();
              if (!options || ("lowerCaseTags" in options ? options.lowerCaseTags : !options.xmlMode)) {
                name = name.toLowerCase();
              }
              tokens.push({ type: "tag", name });
            } else {
              if (tokens.length && tokens[tokens.length - 1].type === "descendant") {
                tokens.pop();
              }
              addToken(subselects, tokens);
              return selector;
            }
          }
        }
        addToken(subselects, tokens);
        return selector;
      }
      function addToken(subselects, tokens) {
        if (subselects.length > 0 && tokens.length === 0) {
          throw new SyntaxError("empty sub-selector");
        }
        subselects.push(tokens);
      }
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/general.js
  var require_general = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/general.js"(exports, module) {
      var DomUtils = require_domutils2();
      var isTag = DomUtils.isTag;
      var getParent = DomUtils.getParent;
      var getChildren = DomUtils.getChildren;
      var getSiblings = DomUtils.getSiblings;
      var getName = DomUtils.getName;
      module.exports = {
        __proto__: null,
        attribute: require_attributes().compile,
        pseudo: require_pseudos().compile,
        //tags
        tag: function(next, data) {
          var name = data.name;
          return function tag(elem) {
            return getName(elem) === name && next(elem);
          };
        },
        //traversal
        descendant: function(next, rule, options, context, acceptSelf) {
          return function descendant(elem) {
            if (acceptSelf && next(elem)) return true;
            var found = false;
            while (!found && (elem = getParent(elem))) {
              found = next(elem);
            }
            return found;
          };
        },
        parent: function(next, data, options) {
          if (options && options.strict) throw SyntaxError("Parent selector isn't part of CSS3");
          return function parent(elem) {
            return getChildren(elem).some(test);
          };
          function test(elem) {
            return isTag(elem) && next(elem);
          }
        },
        child: function(next) {
          return function child(elem) {
            var parent = getParent(elem);
            return !!parent && next(parent);
          };
        },
        sibling: function(next) {
          return function sibling(elem) {
            var siblings = getSiblings(elem);
            for (var i = 0; i < siblings.length; i++) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                if (next(siblings[i])) return true;
              }
            }
            return false;
          };
        },
        adjacent: function(next) {
          return function adjacent(elem) {
            var siblings = getSiblings(elem), lastElement;
            for (var i = 0; i < siblings.length; i++) {
              if (isTag(siblings[i])) {
                if (siblings[i] === elem) break;
                lastElement = siblings[i];
              }
            }
            return !!lastElement && next(lastElement);
          };
        },
        universal: function(next) {
          return next;
        }
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/procedure.json
  var require_procedure = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/procedure.json"(exports, module) {
      module.exports = {
        universal: 50,
        tag: 30,
        attribute: 1,
        pseudo: 0,
        descendant: -1,
        child: -1,
        parent: -1,
        sibling: -1,
        adjacent: -1
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/sort.js
  var require_sort = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/sort.js"(exports, module) {
      module.exports = sortByProcedure;
      var procedure = require_procedure();
      var attributes = {
        __proto__: null,
        exists: 10,
        equals: 8,
        not: 7,
        start: 6,
        end: 6,
        any: 5,
        hyphen: 4,
        element: 4
      };
      function sortByProcedure(arr) {
        var procs = arr.map(getProcedure);
        for (var i = 1; i < arr.length; i++) {
          var procNew = procs[i];
          if (procNew < 0) continue;
          for (var j = i - 1; j >= 0 && procNew < procs[j]; j--) {
            var token = arr[j + 1];
            arr[j + 1] = arr[j];
            arr[j] = token;
            procs[j + 1] = procs[j];
            procs[j] = procNew;
          }
        }
      }
      function getProcedure(token) {
        var proc = procedure[token.type];
        if (proc === procedure.attribute) {
          proc = attributes[token.action];
          if (proc === attributes.equals && token.name === "id") {
            proc = 9;
          }
          if (token.ignoreCase) {
            proc >>= 1;
          }
        } else if (proc === procedure.pseudo) {
          if (!token.data) {
            proc = 3;
          } else if (token.name === "has" || token.name === "contains") {
            proc = 0;
          } else if (token.name === "matches" || token.name === "not") {
            proc = 0;
            for (var i = 0; i < token.data.length; i++) {
              if (token.data[i].length !== 1) continue;
              var cur = getProcedure(token.data[i][0]);
              if (cur === 0) {
                proc = 0;
                break;
              }
              if (cur > proc) proc = cur;
            }
            if (token.data.length > 1 && proc > 0) proc -= 1;
          } else {
            proc = 1;
          }
        }
        return proc;
      }
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/lib/compile.js
  var require_compile2 = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/lib/compile.js"(exports, module) {
      module.exports = compile;
      module.exports.compileUnsafe = compileUnsafe;
      module.exports.compileToken = compileToken;
      var parse = require_css_what();
      var DomUtils = require_domutils2();
      var isTag = DomUtils.isTag;
      var Rules = require_general();
      var sortRules = require_sort();
      var BaseFuncs = require_boolbase();
      var trueFunc = BaseFuncs.trueFunc;
      var falseFunc = BaseFuncs.falseFunc;
      var procedure = require_procedure();
      function compile(selector, options, context) {
        var next = compileUnsafe(selector, options, context);
        return wrap(next);
      }
      function wrap(next) {
        return function base(elem) {
          return isTag(elem) && next(elem);
        };
      }
      function compileUnsafe(selector, options, context) {
        var token = parse(selector, options);
        return compileToken(token, options, context);
      }
      function includesScopePseudo(t) {
        return t.type === "pseudo" && (t.name === "scope" || Array.isArray(t.data) && t.data.some(function(data) {
          return data.some(includesScopePseudo);
        }));
      }
      var DESCENDANT_TOKEN = { type: "descendant" };
      var SCOPE_TOKEN = { type: "pseudo", name: "scope" };
      var PLACEHOLDER_ELEMENT = {};
      var getParent = DomUtils.getParent;
      function absolutize(token, context) {
        var hasContext = !!context && !!context.length && context.every(function(e) {
          return e === PLACEHOLDER_ELEMENT || !!getParent(e);
        });
        token.forEach(function(t) {
          if (t.length > 0 && isTraversal(t[0]) && t[0].type !== "descendant") {
          } else if (hasContext && !includesScopePseudo(t)) {
            t.unshift(DESCENDANT_TOKEN);
          } else {
            return;
          }
          t.unshift(SCOPE_TOKEN);
        });
      }
      function compileToken(token, options, context) {
        token = token.filter(function(t) {
          return t.length > 0;
        });
        token.forEach(sortRules);
        var isArrayContext = Array.isArray(context);
        context = options && options.context || context;
        if (context && !isArrayContext) context = [context];
        absolutize(token, context);
        return token.map(function(rules) {
          return compileRules(rules, options, context, isArrayContext);
        }).reduce(reduceRules, falseFunc);
      }
      function isTraversal(t) {
        return procedure[t.type] < 0;
      }
      function compileRules(rules, options, context, isArrayContext) {
        var acceptSelf = isArrayContext && rules[0].name === "scope" && rules[1].type === "descendant";
        return rules.reduce(function(func, rule, index) {
          if (func === falseFunc) return func;
          return Rules[rule.type](func, rule, options, context, acceptSelf && index === 1);
        }, options && options.rootFunc || trueFunc);
      }
      function reduceRules(a, b) {
        if (b === falseFunc || a === trueFunc) {
          return a;
        }
        if (a === falseFunc || b === trueFunc) {
          return b;
        }
        return function combine(elem) {
          return a(elem) || b(elem);
        };
      }
      var Pseudos = require_pseudos();
      var filters = Pseudos.filters;
      var existsOne = DomUtils.existsOne;
      var isTag = DomUtils.isTag;
      var getChildren = DomUtils.getChildren;
      function containsTraversal(t) {
        return t.some(isTraversal);
      }
      filters.not = function(next, token, options, context) {
        var opts = {
          xmlMode: !!(options && options.xmlMode),
          strict: !!(options && options.strict)
        };
        if (opts.strict) {
          if (token.length > 1 || token.some(containsTraversal)) {
            throw new SyntaxError("complex selectors in :not aren't allowed in strict mode");
          }
        }
        var func = compileToken(token, opts, context);
        if (func === falseFunc) return next;
        if (func === trueFunc) return falseFunc;
        return function(elem) {
          return !func(elem) && next(elem);
        };
      };
      filters.has = function(next, token, options) {
        var opts = {
          xmlMode: !!(options && options.xmlMode),
          strict: !!(options && options.strict)
        };
        var context = token.some(containsTraversal) ? [PLACEHOLDER_ELEMENT] : null;
        var func = compileToken(token, opts, context);
        if (func === falseFunc) return falseFunc;
        if (func === trueFunc) return function(elem) {
          return getChildren(elem).some(isTag) && next(elem);
        };
        func = wrap(func);
        if (context) {
          return function has(elem) {
            return next(elem) && (context[0] = elem, existsOne(func, getChildren(elem)));
          };
        }
        return function has(elem) {
          return next(elem) && existsOne(func, getChildren(elem));
        };
      };
      filters.matches = function(next, token, options, context) {
        var opts = {
          xmlMode: !!(options && options.xmlMode),
          strict: !!(options && options.strict),
          rootFunc: next
        };
        return compileToken(token, opts, context);
      };
    }
  });

  // node_modules/cheerio-without-node-native/node_modules/css-select/index.js
  var require_css_select = __commonJS({
    "node_modules/cheerio-without-node-native/node_modules/css-select/index.js"(exports, module) {
      "use strict";
      module.exports = CSSselect;
      var Pseudos = require_pseudos();
      var DomUtils = require_domutils2();
      var findOne = DomUtils.findOne;
      var findAll = DomUtils.findAll;
      var getChildren = DomUtils.getChildren;
      var removeSubsets = DomUtils.removeSubsets;
      var falseFunc = require_boolbase().falseFunc;
      var compile = require_compile2();
      var compileUnsafe = compile.compileUnsafe;
      var compileToken = compile.compileToken;
      function getSelectorFunc(searchFunc) {
        return function select(query, elems, options) {
          if (typeof query !== "function") query = compileUnsafe(query, options, elems);
          if (!Array.isArray(elems)) elems = getChildren(elems);
          else elems = removeSubsets(elems);
          return searchFunc(query, elems);
        };
      }
      var selectAll = getSelectorFunc(function selectAll2(query, elems) {
        return query === falseFunc || !elems || elems.length === 0 ? [] : findAll(query, elems);
      });
      var selectOne = getSelectorFunc(function selectOne2(query, elems) {
        return query === falseFunc || !elems || elems.length === 0 ? null : findOne(query, elems);
      });
      function is(elem, query, options) {
        return (typeof query === "function" ? query : compile(query, options))(elem);
      }
      function CSSselect(query, elems, options) {
        return selectAll(query, elems, options);
      }
      CSSselect.compile = compile;
      CSSselect.filters = Pseudos.filters;
      CSSselect.pseudos = Pseudos.pseudos;
      CSSselect.selectAll = selectAll;
      CSSselect.selectOne = selectOne;
      CSSselect.is = is;
      CSSselect.parse = compile;
      CSSselect.iterate = selectAll;
      CSSselect._compileUnsafe = compileUnsafe;
      CSSselect._compileToken = compileToken;
    }
  });

  // node_modules/cheerio-without-node-native/lib/static.js
  var require_static = __commonJS({
    "node_modules/cheerio-without-node-native/lib/static.js"(exports) {
      var select = require_css_select();
      var parse = require_parse();
      var serialize = require_dom_serializer2();
      var _ = require_lodash();
      exports.load = function(content, options) {
        var Cheerio = require_cheerio();
        options = _.defaults(options || {}, Cheerio.prototype.options);
        var root = parse(content, options);
        var initialize = function(selector, context, r, opts) {
          if (!(this instanceof initialize)) {
            return new initialize(selector, context, r, opts);
          }
          opts = _.defaults(opts || {}, options);
          return Cheerio.call(this, selector, context, r || root, opts);
        };
        initialize.prototype = Object.create(Cheerio.prototype);
        initialize.prototype.constructor = initialize;
        initialize.fn = initialize.prototype;
        initialize.prototype._originalRoot = root;
        _.merge(initialize, exports);
        initialize._root = root;
        initialize._options = options;
        return initialize;
      };
      function render(that, dom, options) {
        if (!dom) {
          if (that._root && that._root.children) {
            dom = that._root.children;
          } else {
            return "";
          }
        } else if (typeof dom === "string") {
          dom = select(dom, that._root, options);
        }
        return serialize(dom, options);
      }
      exports.html = function(dom, options) {
        var Cheerio = require_cheerio();
        if (Object.prototype.toString.call(dom) === "[object Object]" && !options && !("length" in dom) && !("type" in dom)) {
          options = dom;
          dom = void 0;
        }
        options = _.defaults(options || {}, this._options, Cheerio.prototype.options);
        return render(this, dom, options);
      };
      exports.xml = function(dom) {
        var options = _.defaults({ xmlMode: true }, this._options);
        return render(this, dom, options);
      };
      exports.text = function(elems) {
        if (!elems) return "";
        var ret = "", len = elems.length, elem;
        for (var i = 0; i < len; i++) {
          elem = elems[i];
          if (elem.type === "text") ret += elem.data;
          else if (elem.children && elem.type !== "comment") {
            ret += exports.text(elem.children);
          }
        }
        return ret;
      };
      exports.parseHTML = function(data, context, keepScripts) {
        var parsed;
        if (!data || typeof data !== "string") {
          return null;
        }
        if (typeof context === "boolean") {
          keepScripts = context;
        }
        parsed = this.load(data);
        if (!keepScripts) {
          parsed("script").remove();
        }
        return parsed.root()[0].children.slice();
      };
      exports.root = function() {
        return this(this._root);
      };
      exports.contains = function(container, contained) {
        if (contained === container) {
          return false;
        }
        while (contained && contained !== contained.parent) {
          contained = contained.parent;
          if (contained === container) {
            return true;
          }
        }
        return false;
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/api/attributes.js
  var require_attributes2 = __commonJS({
    "node_modules/cheerio-without-node-native/lib/api/attributes.js"(exports) {
      var _ = require_lodash();
      var $ = require_static();
      var utils = require_utils();
      var isTag = utils.isTag;
      var domEach = utils.domEach;
      var hasOwn = Object.prototype.hasOwnProperty;
      var camelCase = utils.camelCase;
      var cssCase = utils.cssCase;
      var rspace = /\s+/;
      var dataAttrPrefix = "data-";
      var primitives = {
        null: null,
        true: true,
        false: false
      };
      var rboolean = /^(?:autofocus|autoplay|async|checked|controls|defer|disabled|hidden|loop|multiple|open|readonly|required|scoped|selected)$/i;
      var rbrace = /^(?:\{[\w\W]*\}|\[[\w\W]*\])$/;
      var getAttr = function(elem, name) {
        if (!elem || !isTag(elem)) return;
        if (!elem.attribs) {
          elem.attribs = {};
        }
        if (!name) {
          return elem.attribs;
        }
        if (hasOwn.call(elem.attribs, name)) {
          return rboolean.test(name) ? name : elem.attribs[name];
        }
        if (elem.name === "option" && name === "value") {
          return $.text(elem.children);
        }
        if (elem.name === "input" && (elem.attribs.type === "radio" || elem.attribs.type === "checkbox") && name === "value") {
          return "on";
        }
      };
      var setAttr = function(el, name, value) {
        if (value === null) {
          removeAttribute(el, name);
        } else {
          el.attribs[name] = value + "";
        }
      };
      exports.attr = function(name, value) {
        if (typeof name === "object" || value !== void 0) {
          if (typeof value === "function") {
            return domEach(this, function(i, el) {
              setAttr(el, name, value.call(el, i, el.attribs[name]));
            });
          }
          return domEach(this, function(i, el) {
            if (!isTag(el)) return;
            if (typeof name === "object") {
              _.each(name, function(value2, name2) {
                setAttr(el, name2, value2);
              });
            } else {
              setAttr(el, name, value);
            }
          });
        }
        return getAttr(this[0], name);
      };
      var getProp = function(el, name) {
        return el.hasOwnProperty(name) ? el[name] : rboolean.test(name) ? getAttr(el, name) !== void 0 : getAttr(el, name);
      };
      var setProp = function(el, name, value) {
        el[name] = rboolean.test(name) ? !!value : value;
      };
      exports.prop = function(name, value) {
        var i = 0, property;
        if (typeof name === "string" && value === void 0) {
          switch (name) {
            case "style":
              property = this.css();
              _.each(property, function(v, p) {
                property[i++] = p;
              });
              property.length = i;
              break;
            case "tagName":
            case "nodeName":
              property = this[0].name.toUpperCase();
              break;
            default:
              property = getProp(this[0], name);
          }
          return property;
        }
        if (typeof name === "object" || value !== void 0) {
          if (typeof value === "function") {
            return domEach(this, function(i2, el) {
              setProp(el, name, value.call(el, i2, getProp(el, name)));
            });
          }
          return domEach(this, function(i2, el) {
            if (!isTag(el)) return;
            if (typeof name === "object") {
              _.each(name, function(val, name2) {
                setProp(el, name2, val);
              });
            } else {
              setProp(el, name, value);
            }
          });
        }
      };
      var setData = function(el, name, value) {
        if (!el.data) {
          el.data = {};
        }
        if (typeof name === "object") return _.extend(el.data, name);
        if (typeof name === "string" && value !== void 0) {
          el.data[name] = value;
        } else if (typeof name === "object") {
          _.exend(el.data, name);
        }
      };
      var readData = function(el, name) {
        var readAll = arguments.length === 1;
        var domNames, domName, jsNames, jsName, value, idx, length;
        if (readAll) {
          domNames = Object.keys(el.attribs).filter(function(attrName) {
            return attrName.slice(0, dataAttrPrefix.length) === dataAttrPrefix;
          });
          jsNames = domNames.map(function(domName2) {
            return camelCase(domName2.slice(dataAttrPrefix.length));
          });
        } else {
          domNames = [dataAttrPrefix + cssCase(name)];
          jsNames = [name];
        }
        for (idx = 0, length = domNames.length; idx < length; ++idx) {
          domName = domNames[idx];
          jsName = jsNames[idx];
          if (hasOwn.call(el.attribs, domName)) {
            value = el.attribs[domName];
            if (hasOwn.call(primitives, value)) {
              value = primitives[value];
            } else if (value === String(Number(value))) {
              value = Number(value);
            } else if (rbrace.test(value)) {
              try {
                value = JSON.parse(value);
              } catch (e) {
              }
            }
            el.data[jsName] = value;
          }
        }
        return readAll ? el.data : value;
      };
      exports.data = function(name, value) {
        var elem = this[0];
        if (!elem || !isTag(elem)) return;
        if (!elem.data) {
          elem.data = {};
        }
        if (!name) {
          return readData(elem);
        }
        if (typeof name === "object" || value !== void 0) {
          domEach(this, function(i, el) {
            setData(el, name, value);
          });
          return this;
        } else if (hasOwn.call(elem.data, name)) {
          return elem.data[name];
        }
        return readData(elem, name);
      };
      exports.val = function(value) {
        var querying = arguments.length === 0, element = this[0];
        if (!element) return;
        switch (element.name) {
          case "textarea":
            return this.text(value);
          case "input":
            switch (this.attr("type")) {
              case "radio":
                if (querying) {
                  return this.attr("value");
                } else {
                  this.attr("value", value);
                  return this;
                }
                break;
              default:
                return this.attr("value", value);
            }
            return;
          case "select":
            var option = this.find("option:selected"), returnValue;
            if (option === void 0) return void 0;
            if (!querying) {
              if (!this.attr().hasOwnProperty("multiple") && typeof value == "object") {
                return this;
              }
              if (typeof value != "object") {
                value = [value];
              }
              this.find("option").removeAttr("selected");
              for (var i = 0; i < value.length; i++) {
                this.find('option[value="' + value[i] + '"]').attr("selected", "");
              }
              return this;
            }
            returnValue = option.attr("value");
            if (this.attr().hasOwnProperty("multiple")) {
              returnValue = [];
              domEach(option, function(i2, el) {
                returnValue.push(getAttr(el, "value"));
              });
            }
            return returnValue;
          case "option":
            if (!querying) {
              this.attr("value", value);
              return this;
            }
            return this.attr("value");
        }
      };
      var removeAttribute = function(elem, name) {
        if (!elem.attribs || !hasOwn.call(elem.attribs, name))
          return;
        delete elem.attribs[name];
      };
      exports.removeAttr = function(name) {
        domEach(this, function(i, elem) {
          removeAttribute(elem, name);
        });
        return this;
      };
      exports.hasClass = function(className) {
        return _.some(this, function(elem) {
          var attrs = elem.attribs, clazz = attrs && attrs["class"], idx = -1, end;
          if (clazz) {
            while ((idx = clazz.indexOf(className, idx + 1)) > -1) {
              end = idx + className.length;
              if ((idx === 0 || rspace.test(clazz[idx - 1])) && (end === clazz.length || rspace.test(clazz[end]))) {
                return true;
              }
            }
          }
        });
      };
      exports.addClass = function(value) {
        if (typeof value === "function") {
          return domEach(this, function(i2, el) {
            var className2 = el.attribs["class"] || "";
            exports.addClass.call([el], value.call(el, i2, className2));
          });
        }
        if (!value || typeof value !== "string") return this;
        var classNames = value.split(rspace), numElements = this.length;
        for (var i = 0; i < numElements; i++) {
          if (!isTag(this[i])) continue;
          var className = getAttr(this[i], "class"), numClasses, setClass;
          if (!className) {
            setAttr(this[i], "class", classNames.join(" ").trim());
          } else {
            setClass = " " + className + " ";
            numClasses = classNames.length;
            for (var j = 0; j < numClasses; j++) {
              var appendClass = classNames[j] + " ";
              if (setClass.indexOf(" " + appendClass) < 0)
                setClass += appendClass;
            }
            setAttr(this[i], "class", setClass.trim());
          }
        }
        return this;
      };
      var splitClass = function(className) {
        return className ? className.trim().split(rspace) : [];
      };
      exports.removeClass = function(value) {
        var classes, numClasses, removeAll;
        if (typeof value === "function") {
          return domEach(this, function(i, el) {
            exports.removeClass.call(
              [el],
              value.call(el, i, el.attribs["class"] || "")
            );
          });
        }
        classes = splitClass(value);
        numClasses = classes.length;
        removeAll = arguments.length === 0;
        return domEach(this, function(i, el) {
          if (!isTag(el)) return;
          if (removeAll) {
            el.attribs.class = "";
          } else {
            var elClasses = splitClass(el.attribs.class), index, changed;
            for (var j = 0; j < numClasses; j++) {
              index = elClasses.indexOf(classes[j]);
              if (index >= 0) {
                elClasses.splice(index, 1);
                changed = true;
                j--;
              }
            }
            if (changed) {
              el.attribs.class = elClasses.join(" ");
            }
          }
        });
      };
      exports.toggleClass = function(value, stateVal) {
        if (typeof value === "function") {
          return domEach(this, function(i2, el) {
            exports.toggleClass.call(
              [el],
              value.call(el, i2, el.attribs["class"] || "", stateVal),
              stateVal
            );
          });
        }
        if (!value || typeof value !== "string") return this;
        var classNames = value.split(rspace), numClasses = classNames.length, state = typeof stateVal === "boolean" ? stateVal ? 1 : -1 : 0, numElements = this.length, elementClasses, index;
        for (var i = 0; i < numElements; i++) {
          if (!isTag(this[i])) continue;
          elementClasses = splitClass(this[i].attribs.class);
          for (var j = 0; j < numClasses; j++) {
            index = elementClasses.indexOf(classNames[j]);
            if (state >= 0 && index < 0) {
              elementClasses.push(classNames[j]);
            } else if (state <= 0 && index >= 0) {
              elementClasses.splice(index, 1);
            }
          }
          this[i].attribs.class = elementClasses.join(" ");
        }
        return this;
      };
      exports.is = function(selector) {
        if (selector) {
          return this.filter(selector).length > 0;
        }
        return false;
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/api/traversing.js
  var require_traversing = __commonJS({
    "node_modules/cheerio-without-node-native/lib/api/traversing.js"(exports) {
      var _ = require_lodash();
      var select = require_css_select();
      var utils = require_utils();
      var domEach = utils.domEach;
      var uniqueSort = require_lib3().DomUtils.uniqueSort;
      var isTag = utils.isTag;
      exports.find = function(selectorOrHaystack) {
        var elems = _.reduce(this, function(memo, elem) {
          return memo.concat(_.filter(elem.children, isTag));
        }, []);
        var contains = this.constructor.contains;
        var haystack;
        if (selectorOrHaystack && typeof selectorOrHaystack !== "string") {
          if (selectorOrHaystack.cheerio) {
            haystack = selectorOrHaystack.get();
          } else {
            haystack = [selectorOrHaystack];
          }
          return this._make(haystack.filter(function(elem) {
            var idx, len;
            for (idx = 0, len = this.length; idx < len; ++idx) {
              if (contains(this[idx], elem)) {
                return true;
              }
            }
          }, this));
        }
        var options = { __proto__: this.options, context: this.toArray() };
        return this._make(select(selectorOrHaystack, elems, options));
      };
      exports.parent = function(selector) {
        var set = [];
        domEach(this, function(idx, elem) {
          var parentElem = elem.parent;
          if (parentElem && set.indexOf(parentElem) < 0) {
            set.push(parentElem);
          }
        });
        if (arguments.length) {
          set = exports.filter.call(set, selector, this);
        }
        return this._make(set);
      };
      exports.parents = function(selector) {
        var parentNodes = [];
        this.get().reverse().forEach(function(elem) {
          traverseParents(this, elem.parent, selector, Infinity).forEach(
            function(node) {
              if (parentNodes.indexOf(node) === -1) {
                parentNodes.push(node);
              }
            }
          );
        }, this);
        return this._make(parentNodes);
      };
      exports.parentsUntil = function(selector, filter) {
        var parentNodes = [], untilNode, untilNodes;
        if (typeof selector === "string") {
          untilNode = select(selector, this.parents().toArray(), this.options)[0];
        } else if (selector && selector.cheerio) {
          untilNodes = selector.toArray();
        } else if (selector) {
          untilNode = selector;
        }
        this.toArray().reverse().forEach(function(elem) {
          while (elem = elem.parent) {
            if (untilNode && elem !== untilNode || untilNodes && untilNodes.indexOf(elem) === -1 || !untilNode && !untilNodes) {
              if (isTag(elem) && parentNodes.indexOf(elem) === -1) {
                parentNodes.push(elem);
              }
            } else {
              break;
            }
          }
        }, this);
        return this._make(filter ? select(filter, parentNodes, this.options) : parentNodes);
      };
      exports.closest = function(selector) {
        var set = [];
        if (!selector) {
          return this._make(set);
        }
        domEach(this, function(idx, elem) {
          var closestElem = traverseParents(this, elem, selector, 1)[0];
          if (closestElem && set.indexOf(closestElem) < 0) {
            set.push(closestElem);
          }
        }.bind(this));
        return this._make(set);
      };
      exports.next = function(selector) {
        if (!this[0]) {
          return this;
        }
        var elems = [];
        _.forEach(this, function(elem) {
          while (elem = elem.next) {
            if (isTag(elem)) {
              elems.push(elem);
              return;
            }
          }
        });
        return selector ? exports.filter.call(elems, selector, this) : this._make(elems);
      };
      exports.nextAll = function(selector) {
        if (!this[0]) {
          return this;
        }
        var elems = [];
        _.forEach(this, function(elem) {
          while (elem = elem.next) {
            if (isTag(elem) && elems.indexOf(elem) === -1) {
              elems.push(elem);
            }
          }
        });
        return selector ? exports.filter.call(elems, selector, this) : this._make(elems);
      };
      exports.nextUntil = function(selector, filterSelector) {
        if (!this[0]) {
          return this;
        }
        var elems = [], untilNode, untilNodes;
        if (typeof selector === "string") {
          untilNode = select(selector, this.nextAll().get(), this.options)[0];
        } else if (selector && selector.cheerio) {
          untilNodes = selector.get();
        } else if (selector) {
          untilNode = selector;
        }
        _.forEach(this, function(elem) {
          while (elem = elem.next) {
            if (untilNode && elem !== untilNode || untilNodes && untilNodes.indexOf(elem) === -1 || !untilNode && !untilNodes) {
              if (isTag(elem) && elems.indexOf(elem) === -1) {
                elems.push(elem);
              }
            } else {
              break;
            }
          }
        });
        return filterSelector ? exports.filter.call(elems, filterSelector, this) : this._make(elems);
      };
      exports.prev = function(selector) {
        if (!this[0]) {
          return this;
        }
        var elems = [];
        _.forEach(this, function(elem) {
          while (elem = elem.prev) {
            if (isTag(elem)) {
              elems.push(elem);
              return;
            }
          }
        });
        return selector ? exports.filter.call(elems, selector, this) : this._make(elems);
      };
      exports.prevAll = function(selector) {
        if (!this[0]) {
          return this;
        }
        var elems = [];
        _.forEach(this, function(elem) {
          while (elem = elem.prev) {
            if (isTag(elem) && elems.indexOf(elem) === -1) {
              elems.push(elem);
            }
          }
        });
        return selector ? exports.filter.call(elems, selector, this) : this._make(elems);
      };
      exports.prevUntil = function(selector, filterSelector) {
        if (!this[0]) {
          return this;
        }
        var elems = [], untilNode, untilNodes;
        if (typeof selector === "string") {
          untilNode = select(selector, this.prevAll().get(), this.options)[0];
        } else if (selector && selector.cheerio) {
          untilNodes = selector.get();
        } else if (selector) {
          untilNode = selector;
        }
        _.forEach(this, function(elem) {
          while (elem = elem.prev) {
            if (untilNode && elem !== untilNode || untilNodes && untilNodes.indexOf(elem) === -1 || !untilNode && !untilNodes) {
              if (isTag(elem) && elems.indexOf(elem) === -1) {
                elems.push(elem);
              }
            } else {
              break;
            }
          }
        });
        return filterSelector ? exports.filter.call(elems, filterSelector, this) : this._make(elems);
      };
      exports.siblings = function(selector) {
        var parent = this.parent();
        var elems = _.filter(
          parent ? parent.children() : this.siblingsAndMe(),
          _.bind(function(elem) {
            return isTag(elem) && !this.is(elem);
          }, this)
        );
        if (selector !== void 0) {
          return exports.filter.call(elems, selector, this);
        } else {
          return this._make(elems);
        }
      };
      exports.children = function(selector) {
        var elems = _.reduce(this, function(memo, elem) {
          return memo.concat(_.filter(elem.children, isTag));
        }, []);
        if (selector === void 0) return this._make(elems);
        return exports.filter.call(elems, selector, this);
      };
      exports.contents = function() {
        return this._make(_.reduce(this, function(all, elem) {
          all.push.apply(all, elem.children);
          return all;
        }, []));
      };
      exports.each = function(fn) {
        var i = 0, len = this.length;
        while (i < len && fn.call(this[i], i, this[i]) !== false) ++i;
        return this;
      };
      exports.map = function(fn) {
        return this._make(_.reduce(this, function(memo, el, i) {
          var val = fn.call(el, i, el);
          return val == null ? memo : memo.concat(val);
        }, []));
      };
      var makeFilterMethod = function(filterFn) {
        return function(match, container) {
          var testFn;
          container = container || this;
          if (typeof match === "string") {
            testFn = select.compile(match, container.options);
          } else if (typeof match === "function") {
            testFn = function(el, i) {
              return match.call(el, i, el);
            };
          } else if (match.cheerio) {
            testFn = match.is.bind(match);
          } else {
            testFn = function(el) {
              return match === el;
            };
          }
          return container._make(filterFn(this, testFn));
        };
      };
      exports.filter = makeFilterMethod(_.filter);
      exports.not = makeFilterMethod(_.reject);
      exports.has = function(selectorOrHaystack) {
        var that = this;
        return exports.filter.call(this, function() {
          return that._make(this).find(selectorOrHaystack).length > 0;
        });
      };
      exports.first = function() {
        return this.length > 1 ? this._make(this[0]) : this;
      };
      exports.last = function() {
        return this.length > 1 ? this._make(this[this.length - 1]) : this;
      };
      exports.eq = function(i) {
        i = +i;
        if (i === 0 && this.length <= 1) return this;
        if (i < 0) i = this.length + i;
        return this[i] ? this._make(this[i]) : this._make([]);
      };
      exports.get = function(i) {
        if (i == null) {
          return Array.prototype.slice.call(this);
        } else {
          return this[i < 0 ? this.length + i : i];
        }
      };
      exports.index = function(selectorOrNeedle) {
        var $haystack, needle;
        if (arguments.length === 0) {
          $haystack = this.parent().children();
          needle = this[0];
        } else if (typeof selectorOrNeedle === "string") {
          $haystack = this._make(selectorOrNeedle);
          needle = this[0];
        } else {
          $haystack = this;
          needle = selectorOrNeedle.cheerio ? selectorOrNeedle[0] : selectorOrNeedle;
        }
        return $haystack.get().indexOf(needle);
      };
      exports.slice = function() {
        return this._make([].slice.apply(this, arguments));
      };
      function traverseParents(self2, elem, selector, limit) {
        var elems = [];
        while (elem && elems.length < limit) {
          if (!selector || exports.filter.call([elem], selector, self2).length) {
            elems.push(elem);
          }
          elem = elem.parent;
        }
        return elems;
      }
      exports.end = function() {
        return this.prevObject || this._make([]);
      };
      exports.add = function(other, context) {
        var selection = this._make(other, context);
        var contents = uniqueSort(selection.get().concat(this.get()));
        for (var i = 0; i < contents.length; ++i) {
          selection[i] = contents[i];
        }
        selection.length = contents.length;
        return selection;
      };
      exports.addBack = function(selector) {
        return this.add(
          arguments.length ? this.prevObject.filter(selector) : this.prevObject
        );
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/api/manipulation.js
  var require_manipulation3 = __commonJS({
    "node_modules/cheerio-without-node-native/lib/api/manipulation.js"(exports) {
      var _ = require_lodash();
      var parse = require_parse();
      var $ = require_static();
      var updateDOM = parse.update;
      var evaluate = parse.evaluate;
      var utils = require_utils();
      var domEach = utils.domEach;
      var cloneDom = utils.cloneDom;
      var isHtml = utils.isHtml;
      var slice = Array.prototype.slice;
      exports._makeDomArray = function makeDomArray(elem, clone) {
        if (elem == null) {
          return [];
        } else if (elem.cheerio) {
          return clone ? cloneDom(elem.get(), elem.options) : elem.get();
        } else if (Array.isArray(elem)) {
          return _.flatten(elem.map(function(el) {
            return this._makeDomArray(el, clone);
          }, this));
        } else if (typeof elem === "string") {
          return evaluate(elem, this.options);
        } else {
          return clone ? cloneDom([elem]) : [elem];
        }
      };
      var _insert = function(concatenator) {
        return function() {
          var elems = slice.call(arguments), lastIdx = this.length - 1;
          return domEach(this, function(i, el) {
            var dom, domSrc;
            if (typeof elems[0] === "function") {
              domSrc = elems[0].call(el, i, $.html(el.children));
            } else {
              domSrc = elems;
            }
            dom = this._makeDomArray(domSrc, i < lastIdx);
            concatenator(dom, el.children, el);
          });
        };
      };
      var uniqueSplice = function(array, spliceIdx, spliceCount, newElems, parent) {
        var spliceArgs = [spliceIdx, spliceCount].concat(newElems), prev = array[spliceIdx - 1] || null, next = array[spliceIdx] || null;
        var idx, len, prevIdx, node, oldParent;
        for (idx = 0, len = newElems.length; idx < len; ++idx) {
          node = newElems[idx];
          oldParent = node.parent || node.root;
          prevIdx = oldParent && oldParent.children.indexOf(newElems[idx]);
          if (oldParent && prevIdx > -1) {
            oldParent.children.splice(prevIdx, 1);
            if (parent === oldParent && spliceIdx > prevIdx) {
              spliceArgs[0]--;
            }
          }
          node.root = null;
          node.parent = parent;
          if (node.prev) {
            node.prev.next = node.next || null;
          }
          if (node.next) {
            node.next.prev = node.prev || null;
          }
          node.prev = newElems[idx - 1] || prev;
          node.next = newElems[idx + 1] || next;
        }
        if (prev) {
          prev.next = newElems[0];
        }
        if (next) {
          next.prev = newElems[newElems.length - 1];
        }
        return array.splice.apply(array, spliceArgs);
      };
      exports.appendTo = function(target) {
        if (!target.cheerio) {
          target = this.constructor.call(this.constructor, target, null, this._originalRoot);
        }
        target.append(this);
        return this;
      };
      exports.prependTo = function(target) {
        if (!target.cheerio) {
          target = this.constructor.call(this.constructor, target, null, this._originalRoot);
        }
        target.prepend(this);
        return this;
      };
      exports.append = _insert(function(dom, children, parent) {
        uniqueSplice(children, children.length, 0, dom, parent);
      });
      exports.prepend = _insert(function(dom, children, parent) {
        uniqueSplice(children, 0, 0, dom, parent);
      });
      exports.wrap = function(wrapper) {
        var wrapperFn = typeof wrapper === "function" && wrapper, lastIdx = this.length - 1;
        _.forEach(this, _.bind(function(el, i) {
          var parent = el.parent || el.root, siblings = parent.children, dom, index;
          if (!parent) {
            return;
          }
          if (wrapperFn) {
            wrapper = wrapperFn.call(el, i);
          }
          if (typeof wrapper === "string" && !isHtml(wrapper)) {
            wrapper = this.parents().last().find(wrapper).clone();
          }
          dom = this._makeDomArray(wrapper, i < lastIdx).slice(0, 1);
          index = siblings.indexOf(el);
          updateDOM([el], dom[0]);
          uniqueSplice(siblings, index, 0, dom, parent);
        }, this));
        return this;
      };
      exports.after = function() {
        var elems = slice.call(arguments), lastIdx = this.length - 1;
        domEach(this, function(i, el) {
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, index = siblings.indexOf(el), domSrc, dom;
          if (index < 0) return;
          if (typeof elems[0] === "function") {
            domSrc = elems[0].call(el, i, $.html(el.children));
          } else {
            domSrc = elems;
          }
          dom = this._makeDomArray(domSrc, i < lastIdx);
          uniqueSplice(siblings, index + 1, 0, dom, parent);
        });
        return this;
      };
      exports.insertAfter = function(target) {
        var clones = [], self2 = this;
        if (typeof target === "string") {
          target = this.constructor.call(this.constructor, target, null, this._originalRoot);
        }
        target = this._makeDomArray(target);
        self2.remove();
        domEach(target, function(i, el) {
          var clonedSelf = self2._makeDomArray(self2.clone());
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, index = siblings.indexOf(el);
          if (index < 0) return;
          uniqueSplice(siblings, index + 1, 0, clonedSelf, parent);
          clones.push(clonedSelf);
        });
        return this.constructor.call(this.constructor, this._makeDomArray(clones));
      };
      exports.before = function() {
        var elems = slice.call(arguments), lastIdx = this.length - 1;
        domEach(this, function(i, el) {
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, index = siblings.indexOf(el), domSrc, dom;
          if (index < 0) return;
          if (typeof elems[0] === "function") {
            domSrc = elems[0].call(el, i, $.html(el.children));
          } else {
            domSrc = elems;
          }
          dom = this._makeDomArray(domSrc, i < lastIdx);
          uniqueSplice(siblings, index, 0, dom, parent);
        });
        return this;
      };
      exports.insertBefore = function(target) {
        var clones = [], self2 = this;
        if (typeof target === "string") {
          target = this.constructor.call(this.constructor, target, null, this._originalRoot);
        }
        target = this._makeDomArray(target);
        self2.remove();
        domEach(target, function(i, el) {
          var clonedSelf = self2._makeDomArray(self2.clone());
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, index = siblings.indexOf(el);
          if (index < 0) return;
          uniqueSplice(siblings, index, 0, clonedSelf, parent);
          clones.push(clonedSelf);
        });
        return this.constructor.call(this.constructor, this._makeDomArray(clones));
      };
      exports.remove = function(selector) {
        var elems = this;
        if (selector)
          elems = elems.filter(selector);
        domEach(elems, function(i, el) {
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, index = siblings.indexOf(el);
          if (index < 0) return;
          siblings.splice(index, 1);
          if (el.prev) {
            el.prev.next = el.next;
          }
          if (el.next) {
            el.next.prev = el.prev;
          }
          el.prev = el.next = el.parent = el.root = null;
        });
        return this;
      };
      exports.replaceWith = function(content) {
        var self2 = this;
        domEach(this, function(i, el) {
          var parent = el.parent || el.root;
          if (!parent) {
            return;
          }
          var siblings = parent.children, dom = self2._makeDomArray(typeof content === "function" ? content.call(el, i, el) : content), index;
          updateDOM(dom, null);
          index = siblings.indexOf(el);
          uniqueSplice(siblings, index, 1, dom, parent);
          el.parent = el.prev = el.next = el.root = null;
        });
        return this;
      };
      exports.empty = function() {
        domEach(this, function(i, el) {
          _.each(el.children, function(el2) {
            el2.next = el2.prev = el2.parent = null;
          });
          el.children.length = 0;
        });
        return this;
      };
      exports.html = function(str) {
        if (str === void 0) {
          if (!this[0] || !this[0].children) return null;
          return $.html(this[0].children, this.options);
        }
        var opts = this.options;
        domEach(this, function(i, el) {
          _.each(el.children, function(el2) {
            el2.next = el2.prev = el2.parent = null;
          });
          var content = str.cheerio ? str.clone().get() : evaluate("" + str, opts);
          updateDOM(content, el);
        });
        return this;
      };
      exports.toString = function() {
        return $.html(this, this.options);
      };
      exports.text = function(str) {
        if (str === void 0) {
          return $.text(this);
        } else if (typeof str === "function") {
          return domEach(this, function(i, el) {
            var $el = [el];
            return exports.text.call($el, str.call(el, i, $.text($el)));
          });
        }
        domEach(this, function(i, el) {
          _.each(el.children, function(el2) {
            el2.next = el2.prev = el2.parent = null;
          });
          var elem = {
            data: "" + str,
            type: "text",
            parent: el,
            prev: null,
            next: null,
            children: []
          };
          updateDOM(elem, el);
        });
        return this;
      };
      exports.clone = function() {
        return this._make(cloneDom(this.get(), this.options));
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/api/css.js
  var require_css = __commonJS({
    "node_modules/cheerio-without-node-native/lib/api/css.js"(exports) {
      var _ = require_lodash();
      var domEach = require_utils().domEach;
      var toString = Object.prototype.toString;
      exports.css = function(prop, val) {
        if (arguments.length === 2 || // When `prop` is a "plain" object
        toString.call(prop) === "[object Object]") {
          return domEach(this, function(idx, el) {
            setCss(el, prop, val, idx);
          });
        } else {
          return getCss(this[0], prop);
        }
      };
      function setCss(el, prop, val, idx) {
        if ("string" == typeof prop) {
          var styles = getCss(el);
          if (typeof val === "function") {
            val = val.call(el, idx, styles[prop]);
          }
          if (val === "") {
            delete styles[prop];
          } else if (val != null) {
            styles[prop] = val;
          }
          el.attribs.style = stringify(styles);
        } else if ("object" == typeof prop) {
          Object.keys(prop).forEach(function(k) {
            setCss(el, k, prop[k]);
          });
        }
      }
      function getCss(el, prop) {
        var styles = parse(el.attribs.style);
        if (typeof prop === "string") {
          return styles[prop];
        } else if (Array.isArray(prop)) {
          return _.pick(styles, prop);
        } else {
          return styles;
        }
      }
      function stringify(obj) {
        return Object.keys(obj || {}).reduce(function(str, prop) {
          return str += (str ? " " : "") + prop + ": " + obj[prop] + ";";
        }, "");
      }
      function parse(styles) {
        styles = (styles || "").trim();
        if (!styles) return {};
        return styles.split(";").reduce(function(obj, str) {
          var n = str.indexOf(":");
          if (n < 1 || n === str.length - 1) return obj;
          obj[str.slice(0, n).trim()] = str.slice(n + 1).trim();
          return obj;
        }, {});
      }
    }
  });

  // node_modules/cheerio-without-node-native/lib/api/forms.js
  var require_forms = __commonJS({
    "node_modules/cheerio-without-node-native/lib/api/forms.js"(exports) {
      var _ = require_lodash();
      var submittableSelector = "input,select,textarea,keygen";
      var rCRLF = /\r?\n/g;
      exports.serializeArray = function() {
        var Cheerio = this.constructor;
        return this.map(function() {
          var elem = this;
          var $elem = Cheerio(elem);
          if (elem.name === "form") {
            return $elem.find(submittableSelector).toArray();
          } else {
            return $elem.filter(submittableSelector).toArray();
          }
        }).filter(
          // Verify elements have a name (`attr.name`) and are not disabled (`:disabled`)
          '[name!=""]:not(:disabled):not(:submit, :button, :image, :reset, :file):matches([checked], :not(:checkbox, :radio))'
          // Convert each of the elements to its value(s)
        ).map(function(i, elem) {
          var $elem = Cheerio(elem);
          var name = $elem.attr("name");
          var val = $elem.val();
          if (val == null) {
            return null;
          } else {
            if (Array.isArray(val)) {
              return _.map(val, function(val2) {
                return { name, value: val2.replace(rCRLF, "\r\n") };
              });
            } else {
              return { name, value: val.replace(rCRLF, "\r\n") };
            }
          }
        }).get();
      };
    }
  });

  // node_modules/cheerio-without-node-native/lib/cheerio.js
  var require_cheerio = __commonJS({
    "node_modules/cheerio-without-node-native/lib/cheerio.js"(exports, module) {
      var parse = require_parse();
      var isHtml = require_utils().isHtml;
      var _ = require_lodash();
      var api = [
        require_attributes2(),
        require_traversing(),
        require_manipulation3(),
        require_css(),
        require_forms()
      ];
      var Cheerio = module.exports = function(selector, context, root, options) {
        if (!(this instanceof Cheerio)) return new Cheerio(selector, context, root, options);
        this.options = _.defaults(options || {}, this.options);
        if (!selector) return this;
        if (root) {
          if (typeof root === "string") root = parse(root, this.options);
          this._root = Cheerio.call(this, root);
        }
        if (selector.cheerio) return selector;
        if (isNode(selector))
          selector = [selector];
        if (Array.isArray(selector)) {
          _.forEach(selector, _.bind(function(elem, idx) {
            this[idx] = elem;
          }, this));
          this.length = selector.length;
          return this;
        }
        if (typeof selector === "string" && isHtml(selector)) {
          return Cheerio.call(this, parse(selector, this.options).children);
        }
        if (!context) {
          context = this._root;
        } else if (typeof context === "string") {
          if (isHtml(context)) {
            context = parse(context, this.options);
            context = Cheerio.call(this, context);
          } else {
            selector = [context, selector].join(" ");
            context = this._root;
          }
        } else if (!context.cheerio) {
          context = Cheerio.call(this, context);
        }
        if (!context) return this;
        return context.find(selector);
      };
      _.extend(Cheerio, require_static());
      Cheerio.prototype.cheerio = "[cheerio object]";
      Cheerio.prototype.options = {
        withDomLvl1: true,
        normalizeWhitespace: false,
        xmlMode: false,
        decodeEntities: true
      };
      Cheerio.prototype.length = 0;
      Cheerio.prototype.splice = Array.prototype.splice;
      Cheerio.prototype._make = function(dom, context) {
        var cheerio3 = new this.constructor(dom, context, this._root, this.options);
        cheerio3.prevObject = this;
        return cheerio3;
      };
      Cheerio.prototype.toArray = function() {
        return this.get();
      };
      api.forEach(function(mod) {
        _.extend(Cheerio.prototype, mod);
      });
      var isNode = function(obj) {
        return obj.name || obj.type === "text" || obj.type === "comment";
      };
    }
  });

  // node_modules/cheerio-without-node-native/package.json
  var require_package = __commonJS({
    "node_modules/cheerio-without-node-native/package.json"(exports, module) {
      module.exports = {
        name: "cheerio-without-node-native",
        version: "0.20.2",
        description: "Cheerio build that excludes node native modules so that you can use it in platforms like React Native.",
        license: "MIT",
        keywords: [
          "htmlparser",
          "jquery",
          "selector",
          "scraper",
          "parser",
          "html"
        ],
        repository: {
          type: "git",
          url: "git://github.com/oyyd/cheerio-without-node-native"
        },
        main: "./index.js",
        files: [
          "index.js",
          "lib"
        ],
        engines: {
          node: ">= 0.6"
        },
        dependencies: {
          "css-select": "~1.2.0",
          "dom-serializer": "~0.1.0",
          entities: "~1.1.1",
          "htmlparser2-without-node-native": "^3.9.0",
          lodash: "^4.1.0"
        },
        devDependencies: {
          benchmark: "~1.0.0",
          coveralls: "~2.10",
          "expect.js": "~0.3.1",
          istanbul: "~0.2",
          jshint: "~2.5.1",
          mocha: "*",
          xyz: "~0.5.0"
        },
        scripts: {
          test: "make test"
        },
        optionalDependencies: {
          jsdom: "^7.0.2"
        }
      };
    }
  });

  // node_modules/cheerio-without-node-native/index.js
  var require_cheerio_without_node_native = __commonJS({
    "node_modules/cheerio-without-node-native/index.js"(exports, module) {
      exports = module.exports = require_cheerio();
      exports.version = require_package().version;
    }
  });

  // src/utils/dle-extractor.js
  function syncFetch(_0) {
    return __async(this, arguments, function* (url, options = {}) {
      try {
        const res = yield safeFetch(url, options);
        return res;
      } catch (e) {
        console.error(`[ArmSync] Fetch failed: ${url}`, e.message);
        return null;
      }
    });
  }
  function getImdbId(tmdbId, mediaType) {
    return __async(this, null, function* () {
      if (!tmdbId) return null;
      const armRes = yield syncFetch(`${ARM_API}/themoviedb?id=${tmdbId}`);
      if (armRes) {
        try {
          const armJson = yield armRes.json();
          const data = armJson != null ? armJson : null;
          const entry = Array.isArray(data) ? data[0] : data;
          if (entry && entry.imdb) return entry.imdb;
        } catch (e) {
          console.warn(`[ArmSync] JSON parse failed for getImdbId: ${e == null ? void 0 : e.message}`);
        }
      }
      return null;
    });
  }
  function closeTruncatedJson(text, endIndex) {
    const slice = text.slice(0, endIndex + 1);
    const stack = [];
    let inStr = false;
    for (let i = 0; i < slice.length; i++) {
      const c = slice[i];
      if (inStr) {
        if (c === "\\") {
          i++;
          continue;
        }
        if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') {
        inStr = true;
        continue;
      }
      if (c === "[") stack.push("]");
      else if (c === "{") stack.push("}");
      else if (c === "]" || c === "}") stack.pop();
    }
    let out = slice;
    while (stack.length) out += stack.pop();
    return out;
  }
  function parseMaybeTruncatedJson(text) {
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (e) {
    }
    for (let end = text.lastIndexOf("}"); end > 0; end = text.lastIndexOf("}", end - 1)) {
      try {
        return JSON.parse(closeTruncatedJson(text, end));
      } catch (e) {
        continue;
      }
    }
    return null;
  }
  function getAbsoluteEpisodeFromTmdb(tmdbId, season, episode) {
    return __async(this, null, function* () {
      const targetSeason = parseInt(season, 10);
      const targetEpisode = parseInt(episode, 10);
      if (!tmdbId || !targetSeason || targetSeason <= 0) return null;
      const res = yield syncFetch(`${TMDB_API_BASE}/tv/${tmdbId}?api_key=${TMDB_API_KEY}&language=en-US`);
      if (!res) return null;
      const data = parseMaybeTruncatedJson(yield res.text());
      const seasons = data && Array.isArray(data.seasons) ? data.seasons : null;
      if (!seasons) return null;
      let total = 0;
      for (const s of seasons) {
        const n = parseInt(s && s.season_number, 10);
        if (!isFinite(n) || n <= 0) continue;
        if (n === targetSeason) {
          const absolute = total + targetEpisode;
          console.log(`[ArmSync] TMDB: S${targetSeason}E${targetEpisode} -> Absolute ${absolute}`);
          return absolute;
        }
        if (n < targetSeason) total += parseInt(s.episode_count, 10) || 0;
      }
      return null;
    });
  }
  function getSeasonEpisodeFromAbsolute(tmdbId, absoluteEpisode) {
    return __async(this, null, function* () {
      if (!tmdbId || !absoluteEpisode || absoluteEpisode <= 0) return null;
      try {
        const res = yield syncFetch(`${TMDB_API_BASE}/tv/${tmdbId}?api_key=${TMDB_API_KEY}&language=en-US`);
        if (!res) return null;
        const data = parseMaybeTruncatedJson(yield res.text());
        const seasons = data && Array.isArray(data.seasons) ? data.seasons : null;
        if (!seasons) return null;
        let total = 0;
        for (const s of seasons) {
          const n = parseInt(s && s.season_number, 10);
          if (!isFinite(n) || n <= 0) continue;
          const count = parseInt(s.episode_count, 10) || 0;
          if (absoluteEpisode <= total + count) {
            return { season: n, episode: absoluteEpisode - total };
          }
          total += count;
        }
      } catch (e) {
        console.warn(`[ArmSync] Reverse-map failed: ${e.message}`);
      }
      return null;
    });
  }
  function resolveSeasonEpisodeInputs(_0, _1, _2) {
    return __async(this, arguments, function* (season, episode, tmdbId, opts = {}) {
      const epNum = parseInt(episode, 10) || 1;
      const mediaType = opts.mediaType || "tv";
      const seasonNum = parseInt(season, 10);
      if (mediaType === "movie") {
        return { season: seasonNum > 0 ? seasonNum : 1, episode: epNum, absolute: null, normalized: false };
      }
      if (seasonNum > 0) {
        return { season: seasonNum, episode: epNum, absolute: null, normalized: false };
      }
      if (!tmdbId) {
        return { season: 1, episode: epNum, absolute: epNum, normalized: false };
      }
      if (opts.startTime != null && isBudgetExhausted(opts.startTime, opts.budgetMs || PROVIDER_BUDGET_MS)) {
        return { season: 1, episode: epNum, absolute: epNum, normalized: false };
      }
      const mapped = yield getSeasonEpisodeFromAbsolute(tmdbId, epNum);
      if (mapped && mapped.season > 0 && mapped.episode > 0) {
        console.log(`[ArmSync] season=null: absolu ${epNum} -> S${mapped.season}E${mapped.episode} (TMDB ${tmdbId})`);
        return { season: mapped.season, episode: mapped.episode, absolute: epNum, normalized: true };
      }
      return { season: 1, episode: epNum, absolute: epNum, normalized: false };
    });
  }
  function getAbsoluteEpisode(imdbId, season, episode) {
    return __async(this, null, function* () {
      var _a;
      if (!imdbId || season === 0) return null;
      const res = yield syncFetch(`${CINEMATA_API}/meta/series/${imdbId}.json`);
      if (!res) return null;
      const data = parseMaybeTruncatedJson(yield res.text()) || {};
      if (!((_a = data == null ? void 0 : data.meta) == null ? void 0 : _a.videos)) return null;
      const episodes = data.meta.videos.filter((v) => v.season > 0 && v.episode > 0).sort((a, b) => a.season - b.season || a.episode - b.episode);
      const uniqueEpisodes = [];
      const seen = /* @__PURE__ */ new Set();
      for (const ep of episodes) {
        const key = `${ep.season}-${ep.episode}`;
        if (!seen.has(key)) {
          seen.add(key);
          uniqueEpisodes.push(ep);
        }
      }
      const index = uniqueEpisodes.findIndex((v) => v.season == season && v.episode == episode);
      if (index !== -1) {
        const absoluteNumber = index + 1;
        console.log(`[ArmSync] Resolved: S${season}E${episode} -> Absolute ${absoluteNumber}`);
        return absoluteNumber;
      }
      return null;
    });
  }
  function toSlug(title) {
    return (title || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[':!.,?()\[\]\/–—"]/g, " ").replace(/[^a-z0-9]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  }
  function resolveTargetEpisodes(_0, _1, _2, _3) {
    return __async(this, arguments, function* (tmdbId, mediaType, season, episode, opts = {}) {
      const { startTime, budgetMs = PROVIDER_BUDGET_MS } = opts;
      const epNum = parseInt(episode) || 1;
      if (mediaType === "movie" || !tmdbId) return [epNum];
      if (season == null || season === "") {
        return [epNum];
      }
      const episodes = [epNum];
      if (startTime != null && isBudgetExhausted(startTime, budgetMs)) return episodes;
      try {
        let absoluteEpisode = null;
        const imdbId = yield getImdbId(tmdbId, mediaType);
        if (imdbId && (startTime == null || !isBudgetExhausted(startTime, budgetMs))) {
          absoluteEpisode = yield getAbsoluteEpisode(imdbId, season, epNum);
        }
        if (absoluteEpisode && season > 1 && absoluteEpisode <= epNum) absoluteEpisode = null;
        if (!absoluteEpisode && (startTime == null || !isBudgetExhausted(startTime, budgetMs))) {
          const fromTmdb = yield getAbsoluteEpisodeFromTmdb(tmdbId, season, epNum);
          if (fromTmdb && season > 1 && fromTmdb > epNum) absoluteEpisode = fromTmdb;
        }
        if (absoluteEpisode && absoluteEpisode !== epNum) {
          episodes.push(absoluteEpisode);
        }
      } catch (e) {
        console.warn(`[ArmSync] Failed: ${e.message}`);
      }
      return episodes;
    });
  }
  var import_cheerio_without_node_native, ARM_API, CINEMATA_API, TMDB_API_KEY, TMDB_API_BASE, TITLE_NOISE_WORDS, GENERIC_TOKENS;
  var init_dle_extractor = __esm({
    "src/utils/dle-extractor.js"() {
      import_cheerio_without_node_native = __toESM(require_cheerio_without_node_native());
      init_resolvers();
      ARM_API = "https://arm.haglund.dev/api/v2";
      CINEMATA_API = "https://v3-cinemeta.strem.io";
      TMDB_API_KEY = "8265bd1679663a7ea12ac168da84d2e8";
      TMDB_API_BASE = "https://api.themoviedb.org/3";
      TITLE_NOISE_WORDS = /* @__PURE__ */ new Set([
        "saison",
        "saisons",
        "season",
        "seasons",
        "partie",
        "part",
        "parties",
        "integrale",
        "integrales",
        "vol",
        "film",
        "films",
        "movie",
        "ova",
        "ona",
        "special",
        "specials",
        "the",
        "le",
        "la",
        "les",
        "des",
        "une",
        "de",
        "du",
        "et",
        "au",
        "aux",
        "vostfr",
        "vost",
        "vf",
        "vff",
        "vfq",
        "vo",
        "french",
        "streaming"
      ]);
      GENERIC_TOKENS = /* @__PURE__ */ new Set([
        ...TITLE_NOISE_WORDS,
        "hd",
        "hd1",
        "hd2",
        "hd3",
        "hd4",
        "sd",
        "fhd",
        "4k",
        "saison",
        "season",
        "episode",
        "partie",
        "part",
        "2020",
        "2021",
        "2022",
        "2023",
        "2024",
        "2025",
        "2026"
      ]);
    }
  });

  // src/utils/metadata.js
  function fetchTmdb(url, attempts = 2, deadline = 0) {
    return __async(this, null, function* () {
      for (let i = 0; i < attempts; i++) {
        if (deadline && Date.now() >= deadline) return null;
        const remaining = deadline ? deadline - Date.now() : 0;
        const timeout = Math.min(8e3, Math.max(2e3, remaining));
        const res = yield safeFetch(url, { timeout });
        if (res && res.ok) return res;
        if (i < attempts - 1) yield sleep(400);
      }
      return null;
    });
  }
  function metadataCacheGet(key) {
    const entry = METADATA_CACHE.get(key);
    if (entry && Date.now() - entry.ts < METADATA_TTL) return entry.data;
    if (entry) METADATA_CACHE.delete(key);
    return null;
  }
  function metadataCacheSet(key, data) {
    if (METADATA_CACHE.size >= METADATA_MAX) {
      const oldest = [...METADATA_CACHE.entries()].sort((a, b) => a[1].ts - b[1].ts).slice(0, 100).map(([k]) => k);
      for (const k of oldest) METADATA_CACHE.delete(k);
    }
    METADATA_CACHE.set(key, { data, ts: Date.now() });
  }
  function isLatinText(str) {
    return /^[\x00-\x7F\u00C0-\u024F\s\-,:!.'?&()0-9]+$/.test(str);
  }
  function parseKitsuId(id) {
    const strId = String(id);
    return strId.match(/^kitsu:(\d+)(?::(\d+))?$/);
  }
  function parseTrackerId(id) {
    const match = String(id || "").match(/^(mal|anilist|anidb|tvdb):(\d+)(?::(\d+))?$/i);
    if (!match) return null;
    return {
      tracker: match[1].toLowerCase(),
      externalId: match[2],
      absEpisode: match[3] ? parseInt(match[3], 10) : null
    };
  }
  function aniListMedia(tracker) {
    return __async(this, null, function* () {
      var _a;
      if (!tracker || tracker.tracker === "anidb" || tracker.tracker === "tvdb") return null;
      const isAniList = tracker.tracker === "anilist";
      const query = isAniList ? "query($id: Int){Media(id: $id, type: ANIME){idMal title{romaji english native}}}" : "query($idMal: Int){Media(idMal: $idMal, type: ANIME){idMal title{romaji english native}}}";
      const variables = isAniList ? { id: Number(tracker.externalId) } : { idMal: Number(tracker.externalId) };
      if (!Number.isFinite((_a = variables.id) != null ? _a : variables.idMal)) return null;
      try {
        const res = yield safeFetch("https://graphql.anilist.co", {
          method: "POST",
          headers: {
            "User-Agent": ANILIST_USER_AGENT,
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({ query, variables }),
          // Timeout court : AniList est derrière Cloudflare, un challenge 403
          // répond vite — inutile de brûler du budget TV pour un id annexe.
          timeout: 6e3
        });
        if (!res || !res.ok) return null;
        let data = null;
        try {
          data = yield res.json();
        } catch (e) {
          return null;
        }
        return data && data.data && data.data.Media ? data.data.Media : null;
      } catch (e) {
        return null;
      }
    });
  }
  function trackerTitles(tracker, mediaType, opts) {
    return __async(this, null, function* () {
      const media = yield aniListMedia(tracker);
      if (!media || !media.title) {
        console.warn(`[Metadata] Tracker ${tracker.tracker}:${tracker.externalId} non r\xE9solu (0 requ\xEAte TMDB d\xE9pens\xE9e)`);
        return [];
      }
      const candidates = [media.title.english, media.title.romaji, media.title.native].map((t) => (t || "").trim()).filter(Boolean);
      for (const candidate of candidates) {
        const tmdbId = yield searchTmdbByTitle(candidate, mediaType);
        if (!tmdbId) continue;
        const titles = yield getTMDBTitlesById(String(tmdbId), mediaType, opts);
        if (titles && titles.length > 0) {
          console.log(`[Metadata] ${tracker.tracker}:${tracker.externalId} \u2192 TMDB ${tmdbId} via "${candidate}"`);
          return titles;
        }
      }
      console.log(`[Metadata] AniList titles used directly for ${tracker.tracker}:${tracker.externalId}`);
      return candidates;
    });
  }
  function resolveImdbToTmdb(imdbId, mediaType) {
    return __async(this, null, function* () {
      if (!/^tt\d+$/i.test(imdbId)) return null;
      const url = `${TMDB_API_BASE2}/find/${imdbId}?api_key=${TMDB_API_KEY2}&external_source=imdb_id`;
      const res = yield fetchTmdb(url, 1);
      if (!res) return null;
      let data = null;
      try {
        data = yield res.json();
      } catch (e) {
        return null;
      }
      const list = (mediaType === "movie" ? data && data.movie_results : data && data.tv_results) || [];
      const first = list[0];
      return first && first.id ? String(first.id) : null;
    });
  }
  function searchTmdbByTitle(title, mediaType) {
    return __async(this, null, function* () {
      const type = mediaType === "movie" ? "movie" : "tv";
      const encoded = encodeURIComponent(title);
      const url = `${TMDB_API_BASE2}/search/${type}?api_key=${TMDB_API_KEY2}&query=${encoded}`;
      const res = yield safeFetch(url);
      if (!res) return null;
      let data;
      try {
        data = yield res.json();
      } catch (e) {
        return null;
      }
      const results = data == null ? void 0 : data.results;
      if (!results || !results.length) return null;
      return results[0].id;
    });
  }
  function getKitsuTitles(_0, _1) {
    return __async(this, arguments, function* (kitsuId, mediaType, opts = {}) {
      var _a, _b, _c, _d, _e, _f;
      const url = `https://kitsu.io/api/edge/anime/${kitsuId}`;
      const res = yield safeFetch(url);
      if (!res) {
        console.log(`[Metadata] Kitsu API error: failed to fetch ${kitsuId}`);
        return [];
      }
      let data;
      try {
        data = yield res.json();
      } catch (e) {
        console.log(`[Metadata] Kitsu API error: invalid JSON for ${kitsuId}`);
        return [];
      }
      const anime = (_a = data == null ? void 0 : data.data) == null ? void 0 : _a.attributes;
      if (!anime) {
        console.log(`[Metadata] Kitsu API error: no anime data for ${kitsuId}`);
        return [];
      }
      const enTitle = (_c = (_b = anime.titles) == null ? void 0 : _b.en) == null ? void 0 : _c.trim();
      if (enTitle) {
        const foundTmdbId = yield searchTmdbByTitle(enTitle, mediaType);
        if (foundTmdbId) {
          console.log(`[Metadata] Kitsu ${kitsuId} -> TMDB ${foundTmdbId} via "${enTitle}"`);
          return yield getTMDBTitlesById(String(foundTmdbId), mediaType, opts);
        }
      }
      const titles = [];
      const canonicalTitle = (_d = anime.canonicalTitle) == null ? void 0 : _d.trim();
      if (enTitle) titles.push(enTitle);
      if (canonicalTitle && !titles.some((t) => t.toLowerCase() === canonicalTitle.toLowerCase())) {
        titles.push(canonicalTitle);
      }
      const jaTitle = (_f = (_e = anime.titles) == null ? void 0 : _e.ja_jp) == null ? void 0 : _f.trim();
      if (jaTitle && !titles.some((t) => t.toLowerCase() === jaTitle.toLowerCase()) && isLatinText(jaTitle)) {
        titles.push(jaTitle);
      }
      const abbrTitles = anime.abbreviatedTitles || [];
      for (const t of abbrTitles) {
        const trimmed = t == null ? void 0 : t.trim();
        if (trimmed && !titles.some((existing) => existing.toLowerCase() === trimmed.toLowerCase()) && isLatinText(trimmed)) {
          titles.push(trimmed);
        }
      }
      const season = opts.season ? parseInt(opts.season, 10) : null;
      if (season && season > 0) {
        const baseTitles = [enTitle, canonicalTitle].filter(Boolean);
        for (const baseTitle of baseTitles) {
          for (const suffix of SEASON_SUFFIXES) {
            const variant = `${baseTitle} ${suffix(season)}`;
            if (!titles.some((t) => t.toLowerCase() === variant.toLowerCase())) {
              titles.push(variant);
            }
          }
        }
      }
      const dateStr = anime.startDate;
      const year = dateStr && dateStr.length >= 4 && /^\d{4}/.test(dateStr) ? parseInt(dateStr.substring(0, 4), 10) : null;
      titles._metadata = {
        isAnime: (anime.originalLanguage || "") === "ja",
        name: anime.canonicalTitle || "",
        originalLanguage: anime.originalLanguage || "",
        year
      };
      console.log(`[Metadata] Kitsu fallback titles for ${kitsuId}: ${titles.join(" | ")}`);
      return titles;
    });
  }
  function getTMDBTitlesById(_0, _1) {
    return __async(this, arguments, function* (tmdbId, mediaType, opts = {}) {
      var _a, _b, _c, _d, _e, _f;
      const type = mediaType === "movie" ? "movie" : "tv";
      const season = opts.season ? parseInt(opts.season, 10) : null;
      const cacheKey = `tmdb:${tmdbId}:${type}:${season || ""}`;
      const cached = metadataCacheGet(cacheKey);
      if (cached) {
        console.log(`[Metadata] Cache HIT for ${cacheKey}`);
        return cached;
      }
      const titles = [];
      let metadata = null;
      try {
        const mainUrl = `${TMDB_API_BASE2}/${type}/${tmdbId}?api_key=${TMDB_API_KEY2}&language=en-US`;
        const altUrl = `${TMDB_API_BASE2}/${type}/${tmdbId}/alternative_titles?api_key=${TMDB_API_KEY2}`;
        const transUrl = `${TMDB_API_BASE2}/${type}/${tmdbId}/translations?api_key=${TMDB_API_KEY2}`;
        const deadline = Date.now() + METADATA_BUDGET_MS;
        const mainRes = yield fetchTmdb(mainUrl, 2, deadline);
        if (!mainRes) {
          console.warn(`[Metadata] TMDB ${type}/${tmdbId} introuvable \u2014 0 titre (ID invalide pour ce type ou r\xE9seau)`);
        }
        const remaining = () => deadline - Date.now();
        const enrichAllowed = opts.allowEnrichment !== false;
        let altRes = null;
        let transRes = null;
        if (enrichAllowed && remaining() > METADATA_ALT_MIN_MS) {
          [altRes, transRes] = yield Promise.all([
            fetchTmdb(altUrl, 1, deadline),
            fetchTmdb(transUrl, 1, deadline)
          ]);
        } else if (enrichAllowed && remaining() > METADATA_TRANS_MIN_MS) {
          transRes = yield fetchTmdb(transUrl, 1, deadline);
        }
        if (mainRes) {
          const mainJson = yield mainRes.json();
          const data = mainJson != null ? mainJson : {};
          const titleEn = (_a = type === "movie" ? data.title : data.name) == null ? void 0 : _a.trim();
          const titleOriginal = (_b = type === "movie" ? data.original_title : data.original_name) == null ? void 0 : _b.trim();
          if (data) {
            const dateStr = type === "movie" ? data.release_date : data.first_air_date;
            const year = dateStr && dateStr.length >= 4 && /^\d{4}/.test(dateStr) ? parseInt(dateStr.substring(0, 4), 10) : null;
            metadata = {
              isAnime: data.original_language === "ja" || (data.genres || []).some((g) => g.id === 16),
              name: data.name || data.title || "",
              originalLanguage: data.original_language || "",
              year
            };
            if (type === "tv" && Array.isArray(data.seasons)) {
              const counts = {};
              for (const s of data.seasons) {
                if (s && s.season_number > 0 && s.episode_count > 0) {
                  counts[s.season_number] = s.episode_count;
                }
              }
              if (Object.keys(counts).length > 0) {
                metadata.seasonEpisodeCounts = counts;
              }
            }
          }
          if (titleEn) titles.push(titleEn);
          if (titleOriginal && titleOriginal !== titleEn && isLatinText(titleOriginal)) {
            titles.push(titleOriginal);
          }
          if (mediaType !== "movie" && opts.season) {
            const s = parseInt(opts.season, 10);
            if (s > 0 && titleEn) {
              for (const suffix of SEASON_SUFFIXES) {
                const variant = `${titleEn} ${suffix(s)}`;
                if (!titles.includes(variant)) titles.push(variant);
              }
            }
            if (s > 0 && titleOriginal && titleOriginal !== titleEn && isLatinText(titleOriginal)) {
              for (const suffix of SEASON_SUFFIXES) {
                const variant = `${titleOriginal} ${suffix(s)}`;
                if (!titles.includes(variant)) titles.push(variant);
              }
            }
          }
        }
        if (altRes) {
          const altJson = yield altRes.json();
          const altData = altJson != null ? altJson : {};
          const altList = type === "movie" ? altData.titles : altData.results;
          if (altList && Array.isArray(altList)) {
            altList.forEach((alt) => {
              var _a2;
              const t = (_a2 = alt.title) == null ? void 0 : _a2.trim();
              if (t && !titles.some((existing) => existing.toLowerCase() === t.toLowerCase()) && isLatinText(t)) {
                titles.push(t);
              }
            });
          }
        }
        if (transRes) {
          const transJson = yield transRes.json();
          const transData = transJson != null ? transJson : {};
          const frTrans = (transData.translations || []).find((t) => t.iso_639_1 === "fr");
          const titleFr = ((_d = (_c = frTrans == null ? void 0 : frTrans.data) == null ? void 0 : _c.name) == null ? void 0 : _d.trim()) || ((_f = (_e = frTrans == null ? void 0 : frTrans.data) == null ? void 0 : _e.title) == null ? void 0 : _f.trim());
          if (titleFr && !titles.some((existing) => existing.toLowerCase() === titleFr.toLowerCase())) {
            titles.splice(1, 0, titleFr);
          }
          if (mediaType !== "movie" && opts.season && titleFr) {
            const s = parseInt(opts.season, 10);
            if (s > 0) {
              const frVar = `${titleFr} Saison ${s}`;
              if (!titles.some((existing) => existing.toLowerCase() === frVar.toLowerCase())) {
                const frIndex = titles.indexOf(titleFr);
                if (frIndex !== -1) {
                  titles.splice(frIndex + 1, 0, frVar);
                } else {
                  titles.splice(2, 0, frVar);
                }
              }
            }
          }
        }
      } catch (e) {
        console.error(`[Metadata] TMDB API error: ${e.message}`);
      }
      const seen = /* @__PURE__ */ new Set();
      const uniqueTitles = titles.filter((t) => {
        const key = t.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      if (metadata) {
        uniqueTitles._metadata = metadata;
      }
      if (uniqueTitles.length > 0 || metadata) {
        metadataCacheSet(cacheKey, uniqueTitles);
      }
      console.log(`[Metadata] Titles for ${tmdbId}: ${uniqueTitles.join(" | ")}`);
      return uniqueTitles;
    });
  }
  function kitsuSearchFallback(tmdbName, mediaType, opts) {
    return __async(this, null, function* () {
      var _a, _b, _c, _d, _e, _f;
      try {
        if (!tmdbName || tmdbName.length < 3) return [];
        const season = opts.season ? parseInt(opts.season, 10) : null;
        const cacheKey = `kitsu-fb:${tmdbName.toLowerCase()}:${mediaType}:${season || ""}`;
        const cached = metadataCacheGet(cacheKey);
        if (cached) {
          console.log(`[Metadata] Kitsu fallback cache HIT for "${tmdbName}"`);
          return cached;
        }
        const url = `https://kitsu.io/api/edge/anime?filter[text]=${encodeURIComponent(tmdbName)}&page[limit]=5`;
        const res = yield safeFetch(url);
        if (!res) return [];
        const data = yield res.json();
        if (!((_a = data == null ? void 0 : data.data) == null ? void 0 : _a.length)) return [];
        for (const anime of data.data) {
          const attrs = anime.attributes || {};
          const jaTitle = (_c = (_b = attrs.titles) == null ? void 0 : _b.ja_jp) == null ? void 0 : _c.trim();
          const canonicalTitle = (_d = attrs.canonicalTitle) == null ? void 0 : _d.trim();
          const enTitle = ((_f = (_e = attrs.titles) == null ? void 0 : _e.en) == null ? void 0 : _f.trim()) || canonicalTitle;
          if (!jaTitle && attrs.originalLanguage !== "ja") continue;
          if (!enTitle) continue;
          console.log(`[Metadata] Kitsu search: "${tmdbName}" \u2192 "${enTitle}" (ja=${!!jaTitle})`);
          const foundTmdbId = yield searchTmdbByTitle(enTitle, mediaType);
          if (foundTmdbId) {
            const altTitles = yield getTMDBTitlesById(String(foundTmdbId), mediaType, opts);
            const meta = altTitles._metadata;
            if (meta && meta.isAnime) {
              console.log(`[Metadata] Fallback success: TMDB ID ${foundTmdbId} for "${enTitle}"`);
              metadataCacheSet(cacheKey, altTitles);
              return altTitles;
            }
          }
          console.log(`[Metadata] Fallback: using Kitsu titles directly for ${anime.id}`);
          const kitsuTitles = yield getKitsuTitles(anime.id, mediaType, opts);
          metadataCacheSet(cacheKey, kitsuTitles);
          return kitsuTitles;
        }
        console.log(`[Metadata] Kitsu search: no valid results for "${tmdbName}"`);
        return [];
      } catch (e) {
        console.warn(`[Metadata] Kitsu fallback error: ${e.message}`);
        return [];
      }
    });
  }
  function getTmdbTitles(_0, _1) {
    return __async(this, arguments, function* (id, mediaType, opts = {}) {
      const strId = (id == null ? "" : String(id).trim()).replace(/^tmdb[:/]/i, "").replace(/^(?:movie|series)[:/]/i, "");
      const kitsuMatch = parseKitsuId(strId);
      let effectiveSeason = opts.season != null ? opts.season : null;
      console.log(`[Metadata] getTmdbTitles: id="${strId}" type="${mediaType}" season=${opts.season}`);
      if (kitsuMatch) {
        const kitsuId = kitsuMatch[1];
        const seasonFromId = kitsuMatch[2] ? parseInt(kitsuMatch[2], 10) : null;
        effectiveSeason = opts.season != null ? opts.season : seasonFromId;
        console.log(`[Metadata] Kitsu ID detected: ${kitsuId}, season=${effectiveSeason}`);
        const titles2 = yield getKitsuTitles(kitsuId, mediaType, __spreadProps(__spreadValues({}, opts), { season: effectiveSeason }));
        titles2.effectiveSeason = effectiveSeason;
        return titles2;
      }
      if (!strId) {
        console.error(`[Metadata] Invalid/null TMDB ID received: "${id}"`);
        const emptyTitles = [];
        emptyTitles.effectiveSeason = effectiveSeason;
        return emptyTitles;
      }
      const tracker = parseTrackerId(strId);
      if (tracker) {
        if (opts.season == null && tracker.absEpisode != null) {
          effectiveSeason = tracker.absEpisode;
        }
        const titles2 = yield trackerTitles(tracker, mediaType, __spreadProps(__spreadValues({}, opts), { season: effectiveSeason }));
        titles2.effectiveSeason = effectiveSeason;
        return titles2;
      }
      let contentId = strId;
      if (!/^\d+$/.test(strId)) {
        const imdbId = /^tt\d+$/i.test(strId) ? strId : /^imdb:/i.test(strId) ? strId.slice(5) : null;
        const resolved = imdbId ? yield resolveImdbToTmdb(imdbId, mediaType) : null;
        if (!resolved) {
          console.warn(`[Metadata] ID non-TMDB non r\xE9solu: "${strId}" \u2192 aucun titre (\xE9chec rapide, 0 requ\xEAte TMDB)`);
          const emptyTitles = [];
          emptyTitles.effectiveSeason = effectiveSeason;
          return emptyTitles;
        }
        console.log(`[Metadata] ID ${strId} \u2192 TMDB ${resolved}`);
        contentId = resolved;
      }
      const titles = yield getTMDBTitlesById(contentId, mediaType, opts);
      if (mediaType !== "movie" && titles.length > 0 && titles._metadata) {
        const meta = titles._metadata;
        if (!meta.isAnime) {
          console.warn(`[Metadata] \u26A0 ID ${contentId} = "${meta.name}" (${meta.originalLanguage}) - not anime!`);
          const hasJapaneseName = /[\u3000-\u9FFF\uF900-\uFAFF]/.test(meta.name || "");
          const hasJapaneseLang = meta.originalLanguage === "ja";
          if (hasJapaneseLang || hasJapaneseName) {
            const altTitles = yield kitsuSearchFallback(titles[0], mediaType, opts);
            if (altTitles.length > 0) {
              console.log(`[Metadata] Fallback success: ${altTitles.length} alternative titles`);
              altTitles.effectiveSeason = effectiveSeason;
              return altTitles;
            }
            console.warn(`[Metadata] Kitsu fallback failed for "${meta.name}", using original titles`);
          } else {
            console.log(`[Metadata] No anime indicators, skipping Kitsu fallback for "${meta.name}"`);
          }
        } else {
          console.log(`[Metadata] \u2713 ID ${contentId}: "${meta.name}" confirmed anime (${meta.originalLanguage})`);
        }
      }
      titles.effectiveSeason = effectiveSeason;
      return titles;
    });
  }
  var TMDB_API_KEY2, TMDB_API_BASE2, METADATA_BUDGET_MS, METADATA_TRANS_MIN_MS, METADATA_ALT_MIN_MS, ANILIST_USER_AGENT, METADATA_CACHE, METADATA_TTL, METADATA_MAX, SEASON_SUFFIXES;
  var init_metadata = __esm({
    "src/utils/metadata.js"() {
      init_resolvers();
      TMDB_API_KEY2 = "8265bd1679663a7ea12ac168da84d2e8";
      TMDB_API_BASE2 = "https://api.themoviedb.org/3";
      METADATA_BUDGET_MS = 2e4;
      METADATA_TRANS_MIN_MS = 4e3;
      METADATA_ALT_MIN_MS = 8e3;
      ANILIST_USER_AGENT = "Nuvio-Providers/1.0";
      METADATA_CACHE = /* @__PURE__ */ new Map();
      METADATA_TTL = 5 * 60 * 1e3;
      METADATA_MAX = 500;
      SEASON_SUFFIXES = [
        (s) => `Season ${s}`,
        (s) => `Saison ${s}`,
        (s) => `S${s}`
      ];
    }
  });

  // src/voiranime/extractor.js
  function expandMacrons(s) {
    if (!s) return s;
    let out = "";
    for (const ch of s) {
      const d = ch.normalize("NFD");
      if (d.length > 1 && d.includes("\u0304") && "aeiouAEIOU".includes(d[0])) out += d[0] + d[0];
      else out += ch;
    }
    return out;
  }
  function isSpinoff(title) {
    const t = title.toLowerCase();
    return SPINOFF_KEYWORDS.some((k) => t.includes(k));
  }
  function normalizeForSearch(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[':!.,?()\[\]]/g, " ").replace(/\b(the|vostfr|vost|vf|french|streaming|anime)\s+/g, "").replace(/\s+/g, " ").trim();
  }
  function scoreSearchResult(resultTitle, resultUrl, searchTitle, searchSeason, altTitles) {
    const queries = [searchTitle, ...altTitles || []].filter((t) => typeof t === "string" && t).map(normalizeForSearch).filter(Boolean);
    const nr = normalizeForSearch(resultTitle);
    if (!nr || queries.length === 0) return 0;
    const GENERIC = /* @__PURE__ */ new Set([
      "saison",
      "saisons",
      "season",
      "seasons",
      "partie",
      "part",
      "film",
      "movie",
      "ova",
      "oav",
      "ona",
      "special",
      "specials",
      "final",
      "arc",
      "saga",
      "complete",
      "integral",
      "integraal",
      "vf",
      "vostfr",
      "vostf",
      "french",
      "version"
    ]);
    const isGenericWord = (w) => w.length <= 2 || GENERIC.has(w) || /^\d+$/.test(w);
    const prefixScore = (ns) => {
      if (!nr.startsWith(ns + " ")) return 0;
      const words = ns.split(/\s+/);
      if (words.length > 1) return 80;
      const rest = nr.slice(ns.length).trim().split(/\s+/).filter(Boolean);
      return rest.every(isGenericWord) ? 80 : 0;
    };
    let score = 0;
    for (const ns of queries) {
      let s = 0;
      if (nr === ns) s = 100;
      else if (ns.startsWith(nr + " ") && nr.length >= 4) s = 80;
      else if (prefixScore(ns)) s = 80;
      else if (ns.split(/\s+/).length > 1 && nr.includes(ns)) s = 80;
      if (s > score) score = s;
      if (score >= 100) break;
    }
    if (isSpinoff(resultTitle) || isSpinoff(resultUrl)) score -= 50;
    if (resultTitle.toLowerCase().includes("x ut")) score -= 30;
    const seasonMatch = resultUrl.match(/[-](\d+)(?:-vf|-vostfr)?\/?$/);
    const saisonMatch = resultUrl.match(/saison[_-](\d+)/i);
    const urlSeason = seasonMatch ? parseInt(seasonMatch[1]) : saisonMatch ? parseInt(saisonMatch[1]) : null;
    if (urlSeason !== null) {
      if (urlSeason === searchSeason) score += 20;
      else score -= 40;
    } else if (searchSeason === 1) {
      score += 10;
    }
    return Math.max(score, 0);
  }
  function titleSeasonNumbers(title) {
    const t = String(title || "").replace(/\((?:VF|VOSTFR)\)/gi, " ");
    const out = [];
    for (const m of t.matchAll(/(?:saison|season)\s*(\d+)/gi)) out.push(parseInt(m[1], 10));
    for (const m of t.matchAll(/(?:^|\s)(\d{1,2})\s*(?::|\s*$)/g)) out.push(parseInt(m[1], 10));
    return out.filter((n) => n >= 1 && n <= 20);
  }
  function urlSeasonNumbers(url) {
    return [...String(url || "").toLowerCase().matchAll(/(?:^|[-/])(?:saison-?|season-?)?(\d+)(?:[-/]|$)/g)].map((m) => parseInt(m[1], 10)).filter((n) => n > 0 && n < 1900);
  }
  function rankMatchesBySeason(matches, season) {
    const want = parseInt(season, 10) || 1;
    const withSeason = [];
    const neutral = [];
    const other = [];
    for (const m of matches) {
      const nums = [...String(m.url).toLowerCase().matchAll(/(?:^|[-/])(?:saison-?|season-?)?(\d+)(?:[-/]|$)/g)].map((x) => parseInt(x[1], 10)).filter((n) => n > 0 && n < 1900);
      if (nums.includes(want)) withSeason.push(m);
      else if (nums.length > 0) other.push(m);
      else neutral.push(m);
    }
    if (withSeason.length + neutral.length === 0) return [];
    return want <= 1 ? [...neutral, ...withSeason] : [...withSeason, ...neutral];
  }
  function slugSimilarity(a, b) {
    const bigrams = (s) => {
      const t = String(s || "").replace(/[^a-z0-9]/g, "");
      const out = /* @__PURE__ */ new Set();
      for (let i = 0; i < t.length - 1; i++) out.add(t.slice(i, i + 2));
      return out;
    };
    const A = bigrams(a), B = bigrams(b);
    if (!A.size || !B.size) return 0;
    let inter = 0;
    for (const g of A) if (B.has(g)) inter++;
    return 2 * inter / (A.size + B.size);
  }
  function hasSpinoffMarker(text) {
    const t = normalizeForSearch(text || "");
    return SPINOFF_MARKERS.some((k) => t.includes(k));
  }
  function collectChapterLinks($) {
    const out = [];
    $(".wp-manga-chapter a, ul.main.version-chap.no-volumn li.wp-manga-chapter a, .listing-chapters a, .list-chapter a").each((_, el) => {
      const href = $(el).attr("href") || "";
      const text = $(el).text().trim();
      if (!href) return;
      if (/\/(special|oav|ova|film|movie|recap)\b/i.test(href)) return;
      if (out.some((x) => x.href === href)) return;
      out.push({ href, text });
    });
    return out;
  }
  function extractSeasonFromEpisodeLink(text, url) {
    const combined = `${text || ""} ${url || ""}`;
    const match = combined.match(/S(?:aison|eason)\s*[:\\(\\s-]*\s*(\d+)/i) || combined.match(/saison[_-](\d+)/i) || combined.match(/S(\d+)\s*(?:E|V|VF|VOSTFR|\b)/i);
    if (match) return parseInt(match[1], 10);
    return null;
  }
  function generateFallbackSlugs(baseSlug, season, year) {
    const slugs = [
      `${baseSlug}-${season}`,
      `${baseSlug}-${season}-vf`,
      `${baseSlug}-saison-${season}`
    ];
    if (year) {
      slugs.push(`${baseSlug}-${year}`);
      slugs.push(`${baseSlug}-${year}-vf`);
    }
    return slugs.filter(Boolean);
  }
  function cleanSlug(slug) {
    return slug.replace(/-(?:1st|2nd|3rd|4th|5th)-season$/, "").replace(/-(?:season|saison)-?\d+$/, "").replace(/-s\d+$/, "").replace(/-(?:part|cour|arc|volume)-?\d+$/, "").replace(/-{2,}/g, "-").replace(/^-|-$/g, "");
  }
  function probeUrl(url) {
    return __async(this, null, function* () {
      if (slugProbeCache.has(url)) return slugProbeCache.get(url);
      if (isRateLimited()) {
        slugProbeCache.set(url, false);
        return false;
      }
      let res = yield safeFetch(url, { method: "HEAD", timeout: PROBE_TIMEOUT });
      if (!res || res.status === 405 || res.status === 501) {
        res = yield safeFetch(url, { method: "GET", timeout: PROBE_TIMEOUT });
      }
      if (!res || !res.ok) {
        slugProbeCache.set(url, false);
        return false;
      }
      const finalUrl = res.url || url;
      if (finalUrl !== url) {
        const origPath = url.replace(/https?:\/\/[^/]+/, "");
        const finalPath = finalUrl.replace(/https?:\/\/[^/]+/, "");
        if (origPath !== finalPath) {
          slugProbeCache.set(url, false);
          return false;
        }
      }
      slugProbeCache.set(url, true);
      return true;
    });
  }
  function batchProbe(urls, batchSize = 5, delayMs = 0, deadline = null, minResults = 1) {
    return __async(this, null, function* () {
      const results = [];
      for (let i = 0; i < urls.length; i += batchSize) {
        if (deadline != null && Date.now() > deadline) break;
        if (isRateLimited()) break;
        const batch = urls.slice(i, i + batchSize);
        const batchResults = yield Promise.allSettled(
          batch.map((url) => __async(null, null, function* () {
            const ok = yield probeUrl(url);
            return ok ? url : null;
          }))
        );
        for (const r of batchResults) {
          if (r.status === "fulfilled" && r.value) results.push(r.value);
        }
        const fullBatch = batch.every((_, idx) => batchResults[idx].status === "fulfilled" && batchResults[idx].value);
        if (results.length >= Math.max(2, minResults) && fullBatch) return results;
        if (results.length >= 4) return results;
        if (delayMs > 0 && i + batchSize < urls.length) yield sleep(delayMs);
      }
      return results;
    });
  }
  function buildSearchQueries(titles) {
    const STOP = /* @__PURE__ */ new Set(["the", "les", "des", "une", "and", "of", "no", "to", "in", "a", "la", "le", "de", "du"]);
    const out = [];
    const push = (q) => {
      const clean = String(q || "").replace(/\((?:VF|VOSTFR)\)/gi, " ").replace(/[^\p{L}\p{N}\s'-]/gu, " ").replace(/\s+/g, " ").trim();
      if (clean.length < 4) return;
      if (out.some((x) => x.toLowerCase() === clean.toLowerCase())) return;
      out.push(clean);
    };
    for (const t of (titles || []).slice(0, 8)) {
      const words = String(t || "").replace(/\((?:VF|VOSTFR)\)/gi, " ").replace(/[^\p{L}\p{N}\s'-]/gu, " ").split(/\s+/).filter((w) => w && !STOP.has(w.toLowerCase()));
      if (words.length === 0) continue;
      if (words[0].length >= 4) push(words[0]);
      else if (words[1]) push(`${words[0]} ${words[1]}`);
      push(String(t));
    }
    return out;
  }
  function madaraAjaxSearch(query) {
    return __async(this, null, function* () {
      try {
        if (isRateLimited()) return [];
        const body = `action=wp-manga-search-manga&title=${encodeURIComponent(sanitizeSearchQuery(query))}`;
        const text = yield fetchText(`${BASE_URL}/wp-admin/admin-ajax.php`, {
          method: "POST",
          timeout: 8e3,
          retries: 1,
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            "X-Requested-With": "XMLHttpRequest",
            Accept: "application/json, text/javascript, */*; q=0.01"
          },
          body
        });
        if (!text) return [];
        const json = JSON.parse(text);
        if (!json || !json.success || !Array.isArray(json.data)) return [];
        return json.data.filter((d) => d && typeof d.url === "string" && /\/anime\//.test(d.url));
      } catch (e) {
        return [];
      }
    });
  }
  function wordpressSearchRaw(query, season, altTitles) {
    return __async(this, null, function* () {
      try {
        if (isRateLimited()) return [];
        const ajaxResults = yield madaraAjaxSearch(query);
        if (ajaxResults.length > 0) {
          const seenAjax = /* @__PURE__ */ new Set();
          const scored = [];
          for (const r of ajaxResults) {
            const m = String(r.url || "").match(/\/anime\/([^/"'#?]+)\/?$/);
            if (!m || seenAjax.has(m[1])) continue;
            seenAjax.add(m[1]);
            const url = `${BASE_URL}/anime/${m[1]}/`;
            scored.push({ title: String(r.title || "").trim(), url, score: scoreSearchResult(r.title, url, query, season, altTitles) });
          }
          if (scored.length > 0) {
            scored.sort((a, b) => b.score - a.score);
            return scored;
          }
        }
        const searchUrl = `${BASE_URL}/?post_type=wp-manga&s=${encodeURIComponent(sanitizeSearchQuery(query))}`;
        const html = yield fetchText(searchUrl, { timeout: 12e3, retries: 1 });
        if (!html) return [];
        const $ = import_cheerio_without_node_native2.default.load(html);
        const results = [];
        const seen = /* @__PURE__ */ new Set();
        const push = (href, title) => {
          if (!href || !title) return;
          const m = String(href).match(/^(https?:\/\/[^/]+)?\/anime\/([^/"'#?]+)\/?$/);
          if (!m) return;
          const url = `${BASE_URL}/anime/${m[2]}/`;
          if (seen.has(url)) return;
          seen.add(url);
          const score = scoreSearchResult(title, url, query, season, altTitles);
          results.push({ title: title.trim(), url, score });
        };
        $('.post-title a[href*="/anime/"], h3 a[href*="/anime/"], .entry-title a[href*="/anime/"], .result-item a[href*="/anime/"]').each((_, el) => {
          const href = $(el).attr("href") || "";
          const title = ($(el).text() || $(el).attr("title") || "").replace(/\s+/g, " ").trim();
          push(href, title);
        });
        $('a[title][href*="/anime/"]').each((_, el) => {
          push($(el).attr("href"), $(el).attr("title"));
        });
        results.sort((a, b) => b.score - a.score);
        return results;
      } catch (e) {
        console.warn(`[VoirAnime] WordPress search failed: ${e == null ? void 0 : e.message}`);
        return [];
      }
    });
  }
  function wordpressSearch(query, season, altTitles) {
    return __async(this, null, function* () {
      const results = yield wordpressSearchRaw(query, season, altTitles);
      const best = results.filter((r) => r.score >= 30).slice(0, 4);
      console.log(`[VoirAnime] WP search "${query}": ${best.length} fiche(s) retenue(s) (sur ${results.length}) ${best.map((r) => `${r.url.split("/anime/")[1]}(${r.score})`).join(", ")}`);
      return best.map((r) => ({ title: r.title, url: r.url }));
    });
  }
  function deriveBaseSlug(title) {
    let t = String(title || "").replace(/\((?:VF|VOSTFR)\)/gi, " ").replace(/\b(?:vf|vostfr)\b/gi, " ").replace(/\s+/g, " ").trim();
    t = t.split(/\s*[:–]\s*/)[0].replace(/\s+(?:saison|season)\s*\d+.*$/i, "").replace(/\s+(?:the\s+)?final\s+seasons?.*$/i, "").replace(/\s+(?:part|cour|arc)\s*\d+.*$/i, "").replace(/\s+(?:ova|oav|film|movie|special|sp[ée]cial)\b.*$/i, "").replace(/\s+\d+\s*$/, "");
    return toSlug(t);
  }
  function rankOracleSlugs(results) {
    const counts = /* @__PURE__ */ new Map();
    for (const r of results || []) {
      const base = deriveBaseSlug(r.title);
      if (!base || base.length <= 3 || hasSpinoffMarker(base)) continue;
      counts.set(base, (counts.get(base) || 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([slug]) => slug);
  }
  function searchAnime(title, season = 1, year, altTitles) {
    return __async(this, null, function* () {
      const baseSlug = toSlug(title);
      const results = [];
      const searchStartTime = Date.now();
      function isProbeBudgetExhausted() {
        return Date.now() - searchStartTime >= 15e3;
      }
      if (season > 1 && baseSlug.length > 3 && !isProbeBudgetExhausted()) {
        const seasonSlugs = generateFallbackSlugs(baseSlug, season, year);
        const seasonUrls = seasonSlugs.map((s) => `${BASE_URL}/anime/${s}/`);
        const validSeasonUrls = yield batchProbe(seasonUrls, 2, 300, Date.now() + PROBE_BUDGET_MS);
        if (validSeasonUrls.length > 0) {
          console.log(`[VoirAnime] Season slugs found (S${season}): ${validSeasonUrls}`);
          validSeasonUrls.forEach((url) => {
            const lang = url.includes("-vf") ? "VF" : "VOSTFR";
            results.push({ title: `${title} S${season} ${lang}`, url });
          });
          return results;
        }
        const cleanBaseSlug = cleanSlug(baseSlug);
        if (cleanBaseSlug !== baseSlug && cleanBaseSlug.length > 3 && !isProbeBudgetExhausted()) {
          const cleanSlugs = generateFallbackSlugs(cleanBaseSlug, season, year);
          const cleanUrls = cleanSlugs.map((s) => `${BASE_URL}/anime/${s}/`);
          const validCleanUrls = yield batchProbe(cleanUrls, 2, 300, Date.now() + PROBE_BUDGET_MS);
          if (validCleanUrls.length > 0) {
            console.log(`[VoirAnime] Clean season slugs found (S${season}): ${validCleanUrls}`);
            validCleanUrls.forEach((url) => {
              const lang = url.includes("-vf") ? "VF" : "VOSTFR";
              results.push({ title: `${title} S${season} ${lang}`, url });
            });
            return results;
          }
        }
      }
      if (baseSlug.length > 3 && !isProbeBudgetExhausted()) {
        const exactUrl = `${BASE_URL}/anime/${baseSlug}/`;
        const exactVfUrl = `${BASE_URL}/anime/${baseSlug}-vf/`;
        const [hasVostfr, hasVf] = yield Promise.all([
          probeUrl(exactUrl),
          probeUrl(exactVfUrl)
        ]);
        if (hasVostfr) results.push({ title, url: exactUrl });
        if (hasVf) results.push({ title: `${title} VF`, url: exactVfUrl });
        if (results.length > 0) return results;
      }
      if (results.length === 0 && !isProbeBudgetExhausted()) {
        const words = title.split(/\s+/).filter((w) => w.length > 2);
        const altSlugs = [];
        const skipPrefixes = ["dealing", "with", "the", "my", "that", "this", "dans", "and", "of", "a", "an"];
        const filtered = words.filter((w) => !skipPrefixes.includes(w.toLowerCase()));
        if (filtered.length >= 2 && filtered.length < words.length) {
          altSlugs.push(filtered.join("-"));
        }
        const longWords = words.filter((w) => w.length >= 4);
        if (longWords.length >= 2) {
          altSlugs.push(longWords.slice(0, 3).join("-"));
        }
        if (longWords.length >= 2) {
          altSlugs.push(longWords.slice(-2).join("-"));
        }
        const compactWords = title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[':!.,?()\[\]]/g, "").replace(/[^a-z0-9\s]/g, "").trim().split(/\s+/).filter(Boolean);
        if (compactWords.length >= 3) {
          const shortPos = [];
          for (let i = 0; i < compactWords.length - 1; i++) {
            if (compactWords[i].length <= 3) shortPos.push(i);
          }
          if (shortPos.length > 0) {
            const compactVariants = [];
            for (const pos of shortPos) {
              const parts = [...compactWords];
              parts[pos] = parts[pos] + parts[pos + 1];
              parts.splice(pos + 1, 1);
              compactVariants.push(parts.join("-"));
            }
            if (shortPos.length > 1) {
              const parts = [...compactWords];
              let offset = 0;
              for (const pos of shortPos) {
                const actualPos = pos - offset;
                parts[actualPos] = parts[actualPos] + parts[actualPos + 1];
                parts.splice(actualPos + 1, 1);
                offset++;
              }
              compactVariants.push(parts.join("-"));
            }
            const uniqueCompact = [...new Set(compactVariants)].filter((v) => v !== baseSlug && v.length > 5);
            for (const v of uniqueCompact.slice(0, 2)) {
              altSlugs.push(v);
              altSlugs.push(v + "-vf");
            }
          }
        }
        const uniqueAltSlugs = [...new Set(altSlugs.filter((s) => s && s.length > 3))];
        if (uniqueAltSlugs.length > 0) {
          console.log(`[VoirAnime] Trying ${uniqueAltSlugs.length} alt slug(s): ${uniqueAltSlugs.slice(0, 3).join(", ")}...`);
          const altUrls = uniqueAltSlugs.flatMap((s) => [
            `${BASE_URL}/anime/${s}/`,
            `${BASE_URL}/anime/${s}-vf/`
          ]);
          const validAltUrls = yield batchProbe(altUrls, 2, 200, Date.now() + PROBE_BUDGET_MS);
          if (validAltUrls.length > 0) {
            console.log(`[VoirAnime] Alt slugs found: ${validAltUrls}`);
            validAltUrls.forEach((url) => {
              const lang = url.includes("-vf") ? "VF" : "VOSTFR";
              results.push({ title: `${title} [alt]`, url });
            });
            return results;
          }
        }
      }
      if (results.length === 0 && !isProbeBudgetExhausted()) {
        const searchResults = yield wordpressSearch(title, season, altTitles);
        for (const r of searchResults) {
          const lang = r.url.includes("-vf") ? "VF" : "VOSTFR";
          if (!results.some((ex) => ex.url === r.url)) {
            results.push(__spreadProps(__spreadValues({}, r), { title: `${r.title}` }));
          }
        }
        if (results.length > 0) return results;
      }
      if (results.length === 0 && !isProbeBudgetExhausted()) {
        const longWords = title.split(/\s+/).filter((w) => w.length > 2);
        const keywordQueries = [
          longWords.slice(-2).join(" "),
          // 2 derniers mots longs
          longWords.slice(0, 2).join(" "),
          // 2 premiers mots longs
          longWords.filter((w) => w.length >= 4).slice(0, 2).join(" ")
          // mots très distinctifs
        ];
        const seenQueries = /* @__PURE__ */ new Set();
        const uniqueQueries = keywordQueries.filter((q) => {
          if (!q || seenQueries.has(q.toLowerCase())) return false;
          seenQueries.add(q.toLowerCase());
          return true;
        });
        if (uniqueQueries.length > 0) {
          console.log(`[VoirAnime] Parallel keyword WP search: ${uniqueQueries.length} queries`);
          const searchResults = yield Promise.allSettled(
            uniqueQueries.map((q) => wordpressSearch(q, season, altTitles))
          );
          for (const r of searchResults) {
            if (r.status === "fulfilled") {
              for (const res of r.value) {
                if (!results.some((ex) => ex.url === res.url)) {
                  results.push(__spreadProps(__spreadValues({}, res), { title: `${res.title}` }));
                }
              }
            }
          }
          if (results.length > 0) {
            console.log(`[VoirAnime] Parallel keyword search found ${results.length} result(s)`);
            return results;
          }
        }
      }
      return [];
    });
  }
  function extractHosts(html) {
    const urls = [];
    const regex = /<option[^>]*value="([^"]+)"[^>]*>/gi;
    let m;
    while ((m = regex.exec(html)) !== null) {
      const val = m[1];
      if (val && val.startsWith("LECTEUR ")) urls.push(val);
    }
    return [...new Set(urls)];
  }
  function fetchHostEmbed(host, episodeUrl) {
    return __async(this, null, function* () {
      try {
        const hostUrl = `${episodeUrl}${episodeUrl.includes("?") ? "&" : "?"}host=${encodeURIComponent(host)}`;
        const hostHtml = yield fetchText(hostUrl, { timeout: HOST_TIMEOUT });
        const iframeMatch = hostHtml.match(/<iframe[^>]+src=["'](https?:\/\/[^"']+)["']/i);
        let embedUrl = iframeMatch ? iframeMatch[1] : null;
        if (!embedUrl) {
          const scriptMatch = hostHtml.match(/https?:\/\/[^"'\s<>]+\/(?:embed|e|v|player)\/[^"'\s<>]+/);
          if (scriptMatch && !scriptMatch[0].includes("voiranime.com")) embedUrl = scriptMatch[0];
        }
        return embedUrl;
      } catch (err) {
        console.warn(`[VoirAnime] fetchHostEmbed(${host}) failed: ${err == null ? void 0 : err.message}`);
        return null;
      }
    });
  }
  function embedDomain(url) {
    return (url || "").replace(/^https?:\/\//, "").split("/")[0];
  }
  function extractChapterSources(html) {
    if (!html || typeof html !== "string" || !html.includes("thisChapterSources")) return [];
    const anchor = html.indexOf("thisChapterSources");
    const eq = html.indexOf("=", anchor);
    if (eq < 0) return [];
    const start = html.indexOf("{", eq);
    if (start < 0) return [];
    let depth = 0;
    let inStr = false;
    let esc = false;
    let end = -1;
    for (let i = start; i < html.length; i++) {
      const c = html[i];
      if (inStr) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') {
        inStr = true;
        continue;
      }
      if (c === "{") depth++;
      else if (c === "}") {
        depth--;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end < 0) return [];
    let obj;
    try {
      obj = JSON.parse(html.slice(start, end + 1));
    } catch (e) {
      return [];
    }
    const out = [];
    for (const host of Object.keys(obj)) {
      const val = obj[host];
      if (typeof val !== "string") continue;
      const m = val.match(/<iframe[^>]+src="([^"]+)"/i) || val.match(/<iframe[^>]+src='([^']+)'/i);
      if (m && m[1].startsWith("http")) out.push({ host, url: m[1] });
    }
    return out;
  }
  function findFilmSubPage(html, lang, ficheUrl) {
    const $ = import_cheerio_without_node_native2.default.load(html);
    const wantVf = String(lang || "").toUpperCase() === "VF";
    const ownSlug = (() => {
      const m = String(ficheUrl || "").match(/\/anime\/([^/]+)\/?$/);
      return m ? m[1] : null;
    })();
    let best = null;
    let other = null;
    $('a[href*="film-"]').each((_, el) => {
      const raw = ($(el).attr("href") || "").split("#")[0].split("?")[0];
      if (!raw || !/\/film-(vostfr|vf)-/i.test(raw)) return;
      let url = raw;
      if (url.startsWith("//")) url = "https:" + url;
      else if (url.startsWith("/")) url = BASE_URL + url;
      if (!/\/anime\//i.test(url)) return;
      const own = ownSlug ? url.includes(`/anime/${ownSlug}/`) : true;
      if (!own) return;
      const isVf = /\/film-vf-/i.test(url);
      if (isVf === wantVf) {
        if (!best) best = url;
      } else if (!other) other = url;
    });
    return best || other;
  }
  function episodeNumbersFromHref(href) {
    const seg = String(href || "").split("?")[0].split("/").filter(Boolean).pop() || "";
    const m = seg.match(/(?:^|-)(\d+(?:x\d+)*)(?:-v(?:ostfr|f))?$/i);
    if (!m) return [];
    return m[1].split("x").map((n) => parseInt(n, 10));
  }
  function pickBalanced(list, n) {
    const isVf = (m) => String(m.title || "").toUpperCase().includes("VF") || String(m.url || "").includes("-vf");
    const vf = list.filter((m) => isVf(m));
    const vostfr = list.filter((m) => !isVf(m));
    const out = [];
    for (let i = 0; out.length < n && (i < vf.length || i < vostfr.length); i++) {
      if (vf[i]) out.push(vf[i]);
      if (out.length < n && vostfr[i]) out.push(vostfr[i]);
    }
    for (const m of list) {
      if (out.length >= n) break;
      if (!out.includes(m)) out.push(m);
    }
    return out;
  }
  function classifyEmbed(url) {
    const u = (url || "").toLowerCase();
    if (PLACEHOLDER_IFRAMES.some((p) => u.includes(p))) return "placeholder";
    if (UNRESOLVABLE_EMBEDS.some((p) => u.includes(p))) return "unresolvable";
    return "resolvable";
  }
  function generateEpisodeUrl(html, targetEp, startTime, effectiveSeason) {
    return __async(this, null, function* () {
      const $ = import_cheerio_without_node_native2.default.load(html);
      const firstLink = $(".wp-manga-chapter a").first();
      if (!firstLink.length) return null;
      const href = firstLink.attr("href") || "";
      const lastSeg = href.split("?")[0].split("/").filter(Boolean).pop() || "";
      if (/^(?:film|oav|ova|special|movie|recap)[-/]/i.test(lastSeg)) return null;
      const match = href.match(/\/anime\/([^/]+)\/(.+?-)(\d+)(-v(?:ostfr|f))?\//);
      if (!match) return null;
      const slugName = match[1];
      const prefix = match[2];
      const suffix = match[4] || "";
      const prefixSeason = prefix.match(/saison-(\d+)/i);
      if (prefixSeason && effectiveSeason != null && parseInt(prefixSeason[1], 10) !== parseInt(effectiveSeason, 10)) {
        return null;
      }
      const paddings = ["00", "0", ""];
      const results = yield Promise.allSettled(
        paddings.map((pad) => __async(null, null, function* () {
          if (isBudgetExhausted(startTime, BUDGET_MS)) return null;
          const url = `${BASE_URL}/anime/${slugName}/${prefix}${pad}${targetEp}${suffix}/`;
          const ok = yield probeUrl(url);
          return ok ? url : null;
        }))
      );
      for (const r of results) {
        if (r.status === "fulfilled" && r.value) return r.value;
      }
      return null;
    });
  }
  function resolveEpisodeStreams(episodeUrl, lang, streamHeaders, startTime, deadline) {
    return __async(this, null, function* () {
      const expired = () => deadline != null && Date.now() > deadline || isBudgetExhausted(startTime, BUDGET_MS);
      try {
        const epRawHtml = yield fetchWithRetry(() => fetchText(episodeUrl, { timeout: PAGE_TIMEOUT }), { retries: 1 });
        const inlineSources = extractChapterSources(epRawHtml);
        const inlineByHost = /* @__PURE__ */ new Map();
        for (const s of inlineSources) if (!inlineByHost.has(s.host)) inlineByHost.set(s.host, s.url);
        const allHosts = [.../* @__PURE__ */ new Set([
          ...extractHosts(epRawHtml),
          ...inlineSources.map((s) => s.host)
        ])];
        if (allHosts.length === 0) {
          console.log(`[VoirAnime] No player options on episode page (anti-bot response or unavailable): ${episodeUrl.slice(0, 70)}`);
        }
        const deadHosts = ["LECTEUR SB"];
        const HOST_ORDER = {
          "LECTEUR myTV": 0,
          "LECTEUR VOE": 1,
          "LECTEUR Stape": 2,
          "LECTEUR FHD1": 3,
          "LECTEUR YU": 4,
          "LECTEUR MOON": 5
        };
        const MAX_HOSTS = 7;
        const filteredHosts = allHosts.filter((h) => !deadHosts.includes(h)).sort((a, b) => {
          var _a, _b;
          return ((_a = HOST_ORDER[a]) != null ? _a : 9) - ((_b = HOST_ORDER[b]) != null ? _b : 9);
        }).slice(0, MAX_HOSTS);
        if (filteredHosts.length === 0) {
          const $ = import_cheerio_without_node_native2.default.load(epRawHtml);
          let iframe = null;
          $("iframe").each((_, el) => {
            const src = $(el).attr("src") || "";
            if (src.startsWith("http") && !src.includes("voiranime.com") && classifyEmbed(src) !== "placeholder") {
              iframe = src;
              return false;
            }
          });
          if (!iframe) return [];
          if (classifyEmbed(iframe) === "resolvable") {
            const stream = yield resolveStream({
              name: `VoirAnime (${lang})`,
              title: `Default Player - ${lang}`,
              quality: "HD",
              url: iframe,
              headers: { Referer: BASE_URL, Origin: BASE_URL, "User-Agent": USER_AGENT },
              language: lang === "VF" ? "fr" : "ja"
            });
            if (stream && stream.isDirect) return [__spreadProps(__spreadValues({}, stream), { language: lang === "VF" ? "fr" : "ja" })];
            console.log(`[VoirAnime] Default player not resolvable, skipping (${embedDomain(iframe)})`);
          } else {
            console.log(`[VoirAnime] Default player is unresolvable, skipping (${embedDomain(iframe)})`);
          }
          return [];
        }
        const collectHosts = filteredHosts;
        const collected = yield Promise.allSettled(
          (collectHosts.length > 0 ? collectHosts : filteredHosts).map((host) => {
            const inline = inlineByHost.get(host);
            if (inline) return inline;
            return fetchHostEmbed(host, episodeUrl);
          })
        );
        const embedUrls = [...new Set(
          collected.filter((r) => r.status === "fulfilled" && r.value).map((r) => r.value)
        )];
        if (embedUrls.length === 0) {
          const $ = import_cheerio_without_node_native2.default.load(epRawHtml);
          const defaultIframe = $('iframe[src*="vidmoly"], iframe[src*="voembed"], iframe[src*="mail.ru"]').first().attr("src");
          if (defaultIframe && classifyEmbed(defaultIframe) === "resolvable") {
            embedUrls.push(defaultIframe);
            console.log(`[VoirAnime] Using default iframe fallback: ${embedDomain(defaultIframe)}`);
          }
        }
        const candidates = embedUrls.map((u) => ({ url: u, cls: classifyEmbed(u) })).filter((e) => e.cls !== "placeholder");
        const order = { resolvable: 0, unresolvable: 1 };
        candidates.sort((a, b) => order[a.cls] - order[b.cls]);
        if (candidates.length === 0) {
          console.log("[VoirAnime] Only placeholder iframes found (anti-bot response), no real players available");
          return [];
        }
        console.log(`[VoirAnime] ${candidates.length} embed(s): ${candidates.map((c) => `${embedDomain(c.url)}[${c.cls}]`).join(", ")}`);
        const unresolved = [];
        const resolvable = [];
        for (const cand of candidates) {
          if (cand.cls === "unresolvable") unresolved.push(cand);
          else resolvable.push(cand);
        }
        const settled = yield Promise.allSettled(resolvable.map((cand) => __async(null, null, function* () {
          if (expired()) return null;
          const stream = yield withTimeout(resolveStream({
            name: `VoirAnime (${lang})`,
            title: `${embedDomain(cand.url)} - ${lang}`,
            quality: "HD",
            url: cand.url,
            headers: __spreadValues({}, streamHeaders),
            language: lang === "VF" ? "fr" : "ja"
          }), HOST_TIMEOUT + 500, `resolve ${embedDomain(cand.url)}`).catch(() => null);
          if (stream && stream.isDirect) {
            console.log(`[VoirAnime] Resolved direct: ${embedDomain(cand.url)} -> ${String(stream.url).slice(0, 70)}`);
            return __spreadProps(__spreadValues({}, stream), { language: lang === "VF" ? "fr" : "ja" });
          }
          console.log(`[VoirAnime] Not resolved: ${embedDomain(cand.url)}`);
          unresolved.push(cand);
          return null;
        })));
        const direct = settled.filter((s) => s.status === "fulfilled" && s.value).map((s) => s.value).filter((s, i, arr) => arr.findIndex((x) => String(x.url).split("?")[0] === String(s.url).split("?")[0]) === i);
        if (direct.length > 0) return direct;
        if (unresolved.length > 0) {
          console.log(`[VoirAnime] No direct streams, returning ${unresolved.length} embed URL(s) as last resort`);
          return unresolved.map((c) => ({
            name: `VoirAnime (${lang})`,
            title: `${embedDomain(c.url)} - ${lang}`,
            url: c.url,
            quality: "HD",
            headers: __spreadValues({}, streamHeaders),
            language: lang === "VF" ? "fr" : "ja",
            isDirect: false
          }));
        }
        return [];
      } catch (e) {
        console.warn(`[VoirAnime] resolveEpisodeStreams failed: ${e == null ? void 0 : e.message}`);
        return [];
      }
    });
  }
  function extractStreams(_0, _1, _2, _3) {
    return __async(this, arguments, function* (tmdbId, mediaType, season, episode, options = {}) {
      var _a, _b, _c, _d, _e, _f;
      const signal = (options == null ? void 0 : options.signal) || null;
      if (isAborted(signal)) return [];
      setCurrentSignal(signal);
      const se = yield resolveSeasonEpisodeInputs(season, episode, tmdbId, {
        mediaType: mediaType === "movie" ? "movie" : "tv"
      });
      season = se.season;
      episode = se.episode;
      const titles = yield getTmdbTitles(tmdbId, mediaType, { season });
      if (titles.length === 0) return [];
      const effectiveSeason = titles.effectiveSeason != null ? titles.effectiveSeason : season;
      const startTime = Date.now();
      slugProbeCache.clear();
      resetRateLimit();
      const resolvedEpsPromise = resolveTargetEpisodes(tmdbId, mediaType, season, episode, { startTime, budgetMs: BUDGET_MS }).catch(() => []);
      const cacheKey = `${tmdbId}-${effectiveSeason}`;
      let matches = [];
      let titlePool = [];
      if (SEARCH_CACHE.has(cacheKey) && Date.now() - SEARCH_CACHE.get(cacheKey).ts < SEARCH_CACHE_TTL) {
        const hit = SEARCH_CACHE.get(cacheKey);
        matches = hit.matches || [];
        titlePool = hit.titlePool || [];
        console.log(`[VoirAnime] Search cache hit for ${cacheKey}`);
      } else {
        const searchTitles = titles.slice(0, 15);
        const baseTitles = searchTitles.filter((t) => !/\bS(?:eason|aison)?\s*\d/i.test(t));
        const seasonTitles = searchTitles.filter((t) => /\bS(?:eason|aison)?\s*\d/i.test(t));
        const allTitles = [...baseTitles, ...seasonTitles];
        titlePool = [...buildSearchQueries(allTitles), baseTitles[0], seasonTitles[0], baseTitles[1]].filter(Boolean).filter((q, i, arr) => arr.findIndex((x) => x.toLowerCase() === q.toLowerCase()) === i);
        if (allTitles.length > 0 && !isBudgetExhausted(startTime, BUDGET_MS)) {
          const uniqueSlugs = [...new Set(
            allTitles.map((t) => toSlug(t)).filter((s) => s && s.length > 3)
          )];
          const year = (_a = titles._metadata) == null ? void 0 : _a.year;
          if (year) {
            const yearVariants = uniqueSlugs.map((s) => `${s}-${year}`);
            for (const v of yearVariants) {
              if (!uniqueSlugs.includes(v)) uniqueSlugs.push(v);
            }
          }
          for (const t of allTitles) {
            const expanded = toSlug(expandMacrons(t));
            if (expanded && expanded.length > 3 && !uniqueSlugs.includes(expanded)) {
              uniqueSlugs.push(expanded);
            }
          }
          const VF_PAIR_SIZE = 2;
          const pairUrls = (slugs) => slugs.flatMap(
            (slug) => slug.endsWith("-vf") ? [`${BASE_URL}/anime/${slug}/`] : [`${BASE_URL}/anime/${slug}/`, `${BASE_URL}/anime/${slug}-vf/`]
          );
          const probeDeadline = startTime + PROBE_BUDGET_MS;
          let validUrls = [];
          {
            const oracleQueries = titlePool.slice(0, 4);
            let oracleResults = [];
            let oracleQuery = null;
            for (const q of oracleQueries.slice(0, 2)) {
              if (isBudgetExhausted(startTime, BUDGET_MS) || isRateLimited()) break;
              const found = yield wordpressSearchRaw(q, effectiveSeason, titles);
              if (found.length > 0) {
                oracleQuery = q;
                oracleResults = found;
                break;
              }
            }
            const oraclePool = oracleResults.filter((r) => (r.score || 0) >= 30);
            const seasonUrls = oraclePool.filter((r) => !(hasSpinoffMarker(r.title) && !hasSpinoffMarker(titles[0] || ""))).filter((r) => {
              const nums = [...urlSeasonNumbers(r.url), ...titleSeasonNumbers(r.title)];
              if (effectiveSeason > 1) return nums.includes(effectiveSeason);
              if (!nums.every((n) => n === 1)) return false;
              const raw = toSlug(String(r.title || "").replace(/\((?:VF|VOSTFR)\)/gi, " "));
              return raw === deriveBaseSlug(r.title) && (r.score || 0) >= 30;
            }).map((r) => (String(r.url).match(/\/anime\/([^/]+)\//) || [])[1]).filter(Boolean);
            const titleSlugs = new Set(
              allTitles.flatMap((t) => [toSlug(t), toSlug(expandMacrons(t))]).filter(Boolean)
            );
            const coreSlug = (url) => {
              var _a2;
              return (((_a2 = String(url).match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _a2[1]) || "").replace(/-vf$/, "").replace(/-(?:saison-)?\d+$/, "");
            };
            const exact = oraclePool.filter((r) => titleSlugs.has(coreSlug(r.url))).map((r) => coreSlug(r.url));
            const oracleSlugs = rankOracleSlugs(oraclePool).slice(0, 2);
            const baseSlug = uniqueSlugs.find((s) => !/-vf$/.test(s)) || uniqueSlugs[0];
            const ordered = [];
            const addSlug = (s) => {
              if (s && !ordered.includes(s)) ordered.push(s);
            };
            const baseAlreadyFound = oraclePool.some((r) => {
              var _a2;
              return (((_a2 = String(r.url).match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _a2[1]) || "").replace(/-vf$/, "") === baseSlug;
            });
            if (effectiveSeason > 1 && baseSlug && !baseAlreadyFound && !/\d+$/.test(baseSlug)) {
              addSlug(`${baseSlug}-${effectiveSeason}`);
            }
            addSlug(baseSlug);
            for (const slug of [...new Set(exact)].slice(0, 2)) addSlug(slug);
            for (const slug of seasonUrls) addSlug(slug);
            for (const slug of oracleSlugs) {
              if (effectiveSeason > 1 && !/\d+$/.test(slug)) addSlug(`${slug}-${effectiveSeason}`);
              addSlug(slug);
            }
            if (ordered.length > 0) {
              console.log(`[VoirAnime] Oracle "${oracleQuery}" \u2192 ${ordered.join(", ")}`);
            }
            const probeUrls = [.../* @__PURE__ */ new Set([
              ...pairUrls(ordered),
              ...pairUrls(uniqueSlugs).slice(0, 4)
            ])].slice(0, 10);
            validUrls = yield batchProbe(probeUrls, VF_PAIR_SIZE, 0, probeDeadline, 2);
          }
          if (effectiveSeason > 1 && validUrls.length > 0) {
            const foundSlugs = [...new Set(validUrls.map(
              (u) => {
                var _a2;
                return (((_a2 = u.match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _a2[1]) || "").replace(/-vf$/, "");
              }
            ))].filter((s) => s && !/-\d+$/.test(s));
            const seasonUrls = pairUrls(foundSlugs.flatMap((s) => [`${s}-${effectiveSeason}`])).slice(0, 16);
            if (seasonUrls.length > 0) {
              const validSeason = yield batchProbe(seasonUrls, VF_PAIR_SIZE, 0, probeDeadline);
              if (validSeason.length > 0) {
                console.log(`[VoirAnime] Saison d\xE9di\xE9e trouv\xE9e: ${validSeason.join(", ")}`);
                validUrls = validSeason;
              }
            }
          }
          if (validUrls.length > 0) {
            for (const url of validUrls) {
              const urlSlug = (_c = (_b = url.match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _b[1]) == null ? void 0 : _c.replace(/-vf$/, "");
              const matchingTitle = allTitles.find((t) => toSlug(t) === urlSlug);
              const detectedLang = url.includes("-vf") ? "VF" : "VOSTFR";
              const baseName = matchingTitle || titles[0] || urlSlug;
              matches.push({
                title: detectedLang === "VF" ? `${baseName} VF` : baseName,
                url
              });
            }
            console.log(`[VoirAnime] Parallel probe found ${matches.length} match(es): ${validUrls.join(", ")}`);
          }
        }
        if (matches.length === 0 && !isBudgetExhausted(startTime, BUDGET_MS)) {
          const seenQueries = /* @__PURE__ */ new Set();
          for (const q of titlePool.slice(0, 2)) {
            if (matches.length > 0 || isBudgetExhausted(startTime, BUDGET_MS)) break;
            if (!q || seenQueries.has(q.toLowerCase())) continue;
            seenQueries.add(q.toLowerCase());
            const found = yield wordpressSearch(q, effectiveSeason, titles);
            for (const r of found) {
              if (!matches.some((ex) => ex.url === r.url)) matches.push(__spreadValues({}, r));
            }
          }
          if (matches.length > 0) {
            console.log(`[VoirAnime] WP search \u2192 ${matches.length} fiche(s): ${matches.map((m) => m.url.split("/anime/")[1]).join(", ")}`);
          }
        }
        if (matches.length === 0) {
          for (const title of allTitles.slice(0, 8)) {
            if (isBudgetExhausted(startTime, BUDGET_MS) || isRateLimited()) break;
            if (Date.now() - startTime > BUDGET_MS - 2e4) break;
            const result = yield searchAnime(title, effectiveSeason, (_d = titles._metadata) == null ? void 0 : _d.year, titles);
            if (result && result.length > 0) {
              matches = result;
              break;
            }
          }
        }
        if (matches.length > 0) {
          SEARCH_CACHE.set(cacheKey, { ts: Date.now(), matches, titlePool });
        }
      }
      if (matches.length === 0) return [];
      const resolvedEps = yield resolvedEpsPromise;
      const targetEpisodes = [...new Set((resolvedEps || []).filter((e) => e != null && e > 0))];
      let waveMatches = pickBalanced(rankMatchesBySeason(matches, effectiveSeason), 4);
      if (mediaType === "movie" && waveMatches.length > 0) {
        const titleSlugs = (Array.isArray(titles) ? titles : []).filter((t) => typeof t === "string").map(toSlug);
        const plausible = waveMatches.filter((m) => {
          var _a2;
          const slug = (((_a2 = String(m.url).match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _a2[1]) || "").replace(/-vf$/, "");
          return titleSlugs.some((t) => t && slugSimilarity(slug, t) >= 0.4);
        });
        if (plausible.length > 0 && plausible.length < waveMatches.length) {
          console.log(`[VoirAnime] Films: ${waveMatches.length - plausible.length} fiche(s) hors sujet \xE9cart\xE9e(s) avant t\xE9l\xE9chargement`);
          waveMatches = plausible;
        } else if (plausible.length === 0 && waveMatches.length > 1) {
          const best = waveMatches.map((m) => ({
            m,
            sim: Math.max(0, ...titleSlugs.map((t) => {
              var _a2;
              return t ? slugSimilarity(
                (((_a2 = String(m.url).match(/\/anime\/([^/]+)\/$/)) == null ? void 0 : _a2[1]) || "").replace(/-vf$/, ""),
                t
              ) : 0;
            }))
          })).sort((a, b) => b.sim - a.sim)[0];
          console.log(`[VoirAnime] Films: ${waveMatches.length - 1} fiche(s) hors sujet \xE9cart\xE9e(s) avant t\xE9l\xE9chargement`);
          waveMatches = [best.m];
        }
      }
      const streams = [];
      const checkedUrls = /* @__PURE__ */ new Set();
      const streamHeaders = { Referer: BASE_URL, Origin: BASE_URL, "User-Agent": USER_AGENT };
      let embedShare = Math.max(6e3, Math.floor(EMBED_BUDGET_MS / Math.max(1, waveMatches.length)));
      const embedTasks = [];
      for (let wave = 0; wave < 2; wave++) {
        if (wave === 1) {
          if (streams.length > 0 || embedTasks.length > 0) break;
          const wp = [];
          const seenQueries = /* @__PURE__ */ new Set();
          for (const q of titlePool.slice(0, 2)) {
            if (isBudgetExhausted(startTime, BUDGET_MS)) break;
            if (seenQueries.has(q.toLowerCase())) continue;
            seenQueries.add(q.toLowerCase());
            const found = yield wordpressSearch(q, effectiveSeason, titles);
            for (const r of found) {
              if (!checkedUrls.has(r.url) && !wp.some((x) => x.url === r.url)) wp.push(r);
            }
          }
          if (wp.length === 0) break;
          waveMatches = pickBalanced(rankMatchesBySeason(wp, effectiveSeason), 3);
          embedShare = Math.max(6e3, Math.floor(EMBED_BUDGET_MS / Math.max(1, waveMatches.length)));
          console.log(`[VoirAnime] 2e vague (WP): ${waveMatches.map((m) => m.url.split("/anime/")[1]).join(", ")}`);
        }
        for (const match of waveMatches) {
          if (isBudgetExhausted(startTime, BUDGET_MS)) break;
          if (isRateLimited()) {
            console.log("[VoirAnime] Rate limit Cloudflare d\xE9tect\xE9 \u2014 arr\xEAt anticip\xE9 (prochaine tentative repartira d'un pied neuf)");
            break;
          }
          if (checkedUrls.has(match.url)) continue;
          checkedUrls.add(match.url);
          const lang = match.title.toUpperCase().includes("VF") || match.url.includes("-vf") ? "VF" : "VOSTFR";
          try {
            const html = yield fetchText(match.url, { timeout: 6e3 });
            if (!html) continue;
            const $ = import_cheerio_without_node_native2.default.load(html);
            const ficheLinks = collectChapterLinks($);
            const ficheSlug = match.url.split("/anime/")[1] || "";
            const ficheName = ($("h1").first().text() || "").trim();
            const expectedCount = ((_f = (_e = titles._metadata) == null ? void 0 : _e.seasonEpisodeCounts) == null ? void 0 : _f[effectiveSeason]) || null;
            const wholeSeries = !!(expectedCount && ficheLinks.length > expectedCount * 3);
            if (mediaType === "movie") {
              const best = (Array.isArray(titles) ? titles : []).filter((t) => typeof t === "string").reduce((max, t) => Math.max(max, slugSimilarity(ficheSlug, toSlug(t))), 0);
              if (best < 0.55) {
                console.log(`[VoirAnime] Fiche rejet\xE9e (film non correspondant): ${ficheSlug} (similarit\xE9 ${best.toFixed(2)})`);
                continue;
              }
            }
            if (mediaType !== "movie") {
              if (hasSpinoffMarker(`${ficheSlug} ${ficheName}`) && !hasSpinoffMarker(titles[0])) {
                console.log(`[VoirAnime] Fiche rejet\xE9e (\u0153uvre d\xE9riv\xE9e): ${ficheSlug}`);
                continue;
              }
              if (!wholeSeries && expectedCount && ficheLinks.length > 0 && ficheLinks.length * 3 < expectedCount && expectedCount - ficheLinks.length >= 6) {
                console.log(`[VoirAnime] Fiche rejet\xE9e: ${ficheSlug} (${ficheLinks.length} \xE9p. vs ${expectedCount} attendus pour S${effectiveSeason})`);
                continue;
              }
              if (effectiveSeason > 1 && expectedCount && ficheLinks.length > 0) {
                const hasSeasonMarker = /(?:^|[-/])(?:saison-?|season-?)?\d+(?:[-/]|$)/.test(ficheSlug.replace(/\d{4}/g, ""));
                if (!wholeSeries && !hasSeasonMarker && Math.abs(ficheLinks.length - expectedCount) > 2) {
                  console.log(`[VoirAnime] Fiche rejet\xE9e: ${ficheSlug} (${ficheLinks.length} \xE9p. pour S${effectiveSeason}, ${expectedCount} attendus) \u2014 autre saison sans marqueur`);
                  continue;
                }
              }
            }
            const paddings = ["00", "0", ""];
            const epPatterns = [];
            for (const ep of targetEpisodes) {
              const epS = ep.toString();
              paddings.forEach((p) => epPatterns.push(p + epS));
            }
            let episodeUrl = null;
            const epSelectors = [
              ".listing-chapters a",
              ".list-chapter a",
              ".wp-manga-chapter a",
              ".episodes a",
              "ul.episodes li a",
              ".episode-list a",
              "ul.main.version-chap.no-volumn li.wp-manga-chapter a",
              'a[href*="/episode/"]',
              'a[href*="/ep/"]'
            ];
            for (const sel of epSelectors) {
              $(sel).each((i, el) => {
                if (episodeUrl) return false;
                const text = $(el).text().trim();
                const href = $(el).attr("href") || "";
                if (href.includes("/special") || href.includes("/oav") || href.includes("/film") || href.includes("/ova")) return;
                const linkSeason = extractSeasonFromEpisodeLink(text, href);
                if (linkSeason !== null && linkSeason !== effectiveSeason) return;
                const cleanText = text.replace(/S(?:aison|eason)\s*\d+/ig, "").trim();
                for (const pattern of epPatterns) {
                  const regex = new RegExp(`(?:^|[^0-9])${pattern}(?:$|[^0-9])`, "i");
                  if (regex.test(cleanText)) {
                    episodeUrl = href;
                    return false;
                  }
                }
              });
              if (episodeUrl) break;
            }
            if (!episodeUrl) {
              const chapterLinks = ficheLinks.filter((l) => {
                const linkSeason = extractSeasonFromEpisodeLink(l.text, l.href);
                return linkSeason === null || linkSeason === effectiveSeason;
              });
              for (const ep of targetEpisodes) {
                for (const link of chapterLinks) {
                  if (episodeNumbersFromHref(link.href).includes(ep)) {
                    episodeUrl = link.href;
                    break;
                  }
                }
                if (episodeUrl) break;
              }
              if (!episodeUrl && chapterLinks.length > 0) {
                const sorted = chapterLinks.map((l) => ({ href: l.href, n: episodeNumbersFromHref(l.href)[0] })).filter((x) => x.n != null).sort((a, b) => a.n - b.n);
                for (const ep of targetEpisodes) {
                  const idx = ep - 1;
                  if (idx >= 0 && idx < sorted.length) {
                    episodeUrl = sorted[idx].href;
                    break;
                  }
                }
              }
            }
            if (mediaType === "movie") {
              const filmUrl = findFilmSubPage(html, lang, match.url);
              if (filmUrl) {
                episodeUrl = filmUrl;
                console.log(`[VoirAnime] Movie sub-page: ${episodeUrl.slice(0, 80)}`);
              } else if (!episodeUrl) {
                episodeUrl = match.url;
                console.log(`[VoirAnime] Movie fallback: using match URL as episode URL`);
              }
            }
            if (!episodeUrl && mediaType !== "movie" && targetEpisodes.length > 0) {
              for (const ep of targetEpisodes) {
                if (isBudgetExhausted(startTime, BUDGET_MS)) break;
                const genUrl = yield generateEpisodeUrl(html, ep, startTime, effectiveSeason);
                if (genUrl) {
                  episodeUrl = genUrl;
                  break;
                }
              }
            }
            if (!episodeUrl) continue;
            const epLabel = mediaType === "movie" ? "film" : `S${effectiveSeason}E${targetEpisodes.join("/")}`;
            console.log(`[VoirAnime] Episode URL (${lang}, ${epLabel}): ${episodeUrl.slice(0, 80)}`);
            const embedDeadline = Math.min(Date.now() + embedShare, startTime + BUDGET_MS - 2e3);
            embedTasks.push(
              resolveEpisodeStreams(episodeUrl, lang, streamHeaders, startTime, embedDeadline).catch(() => [])
            );
          } catch (e) {
            console.warn(`[VoirAnime] Match processing failed: ${e == null ? void 0 : e.message}`);
          }
        }
      }
      for (const chunk of yield Promise.all(embedTasks)) {
        if (Array.isArray(chunk)) streams.push(...chunk);
      }
      const seenUrls = /* @__PURE__ */ new Set();
      const deduped = [];
      for (const s of streams) {
        if (!s || !s.url) continue;
        const baseUrl = s.url.split("?")[0];
        if (seenUrls.has(baseUrl)) continue;
        seenUrls.add(baseUrl);
        deduped.push(s);
      }
      const directStreams = deduped.filter((s) => s && s.isDirect);
      const embedStreams = deduped.filter((s) => s && !s.isDirect && s.url);
      const validStreams = directStreams;
      if (directStreams.length === 0 && embedStreams.length > 0) {
        console.log(`[VoirAnime] 0 direct, ${embedStreams.length} embed(s) non r\xE9solus rejet\xE9s (convention repo)`);
      }
      console.log(`[VoirAnime] Total streams: ${validStreams.length} (${directStreams.length} direct, ${embedStreams.length} embed rejet\xE9)`);
      return sortStreamsByLanguage(validStreams);
    });
  }
  var import_cheerio_without_node_native2, BASE_URL, PAGE_TIMEOUT, HOST_TIMEOUT, BUDGET_MS, PROBE_TIMEOUT, PROBE_BUDGET_MS, SEARCH_CACHE, SEARCH_CACHE_TTL, slugProbeCache, UNRESOLVABLE_EMBEDS, PLACEHOLDER_IFRAMES, SPINOFF_KEYWORDS, SPINOFF_MARKERS, EMBED_BUDGET_MS;
  var init_extractor = __esm({
    "src/voiranime/extractor.js"() {
      init_http();
      import_cheerio_without_node_native2 = __toESM(require_cheerio_without_node_native());
      init_resolvers();
      init_dle_extractor();
      init_metadata();
      BASE_URL = "https://voiranime.cx";
      PAGE_TIMEOUT = 1e4;
      HOST_TIMEOUT = 4e3;
      BUDGET_MS = 36e3;
      PROBE_TIMEOUT = 4500;
      PROBE_BUDGET_MS = 9e3;
      SEARCH_CACHE = /* @__PURE__ */ new Map();
      SEARCH_CACHE_TTL = 3e5;
      slugProbeCache = /* @__PURE__ */ new Map();
      UNRESOLVABLE_EMBEDS = ["streamhide.", "gn1r5n.", "mfw09.", "parklogic", "ds2play", "bigwar5"];
      PLACEHOLDER_IFRAMES = ["youtube.com/embed", "youtu.be/", "facebook.com/plugins", "twitter.com/i/videos", "ok.ru/videoembed"];
      SPINOFF_KEYWORDS = ["fan letter", "log:", "memories", "vigilante", "illegals", "film", "movie", "special", "oav", "ona", "x ut", "collab"];
      SPINOFF_MARKERS = [
        "lost girls",
        "junior high",
        "no regrets",
        "chronicle",
        "picture drama",
        "recap",
        "fan letter",
        "ilse langnar",
        "oav",
        "ova"
      ];
      EMBED_BUDGET_MS = 22e3;
    }
  });

  // src/voiranime/index.js
  var require_index = __commonJS({
    "src/voiranime/index.js"(exports, module) {
      init_extractor();
      init_resolvers();
      module.exports = { getStreams: createProvider("VoirAnime", extractStreams, { timeout: 48e3, quality: { includeCodec: true, includeFps: true, manifestTimeout: 3e3 } }) };
    }
  });
  return require_index();
})();
/*! Bundled license information:

eventemitter2/lib/eventemitter2.js:
  (*!
   * EventEmitter2
   * https://github.com/hij1nx/EventEmitter2
   *
   * Copyright (c) 2013 hij1nx
   * Licensed under the MIT license.
   *)

lodash/lodash.js:
  (**
   * @license
   * Lodash <https://lodash.com/>
   * Copyright OpenJS Foundation and other contributors <https://openjsf.org/>
   * Released under MIT license <https://lodash.com/license>
   * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
   * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
   *)
*/

if (typeof module !== 'undefined' && module.exports) {
    module.exports = __provider;
}
if (__provider && __provider.getStreams) {
    if (typeof globalThis !== 'undefined') {
        globalThis.getStreams = __provider.getStreams;
    }
    if (typeof global !== 'undefined') {
        global.getStreams = __provider.getStreams;
    }
    if (typeof self !== 'undefined') {
        self.getStreams = __provider.getStreams;
    }
}
