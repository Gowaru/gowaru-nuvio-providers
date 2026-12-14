/**
 * flixvision - Built from src/flixvision/
 * Generated: 2026-12-14T21:38:40.991320962Z
 */
var __provider = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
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
  var init_turnstile = __esm({
    "src/utils/turnstile.js"() {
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
    const delay = Number(ms) > 0 ? Number(ms) : 0;
    if (HAS_NATIVE_TIMERS) {
      return new Promise((resolve) => {
        setTimeout(resolve, delay);
      });
    }
    const capped = Math.min(delay, TV_BUSY_WAIT_MAX_MS);
    if (capped < delay) {
      console.warn(`[sleep] NuvioTV: spin plafonn\xE9 \xE0 ${capped}ms (demand\xE9 ${delay}ms)`);
    }
    const target = Date.now() + capped;
    return new Promise((resolve) => {
      const check = () => Date.now() >= target ? resolve() : Promise.resolve().then(check);
      check();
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
  function getScraperSettings() {
    try {
      if (typeof globalThis !== "undefined" && globalThis.SCRAPER_SETTINGS && typeof globalThis.SCRAPER_SETTINGS === "object") {
        return globalThis.SCRAPER_SETTINGS;
      }
    } catch (e) {
    }
    return {};
  }
  function createSettingsLayout(items) {
    const layout = Array.isArray(items) ? items : [];
    return function onSettings() {
      return __async(this, null, function* () {
        return layout;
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
          const timeoutSignal2 = AbortSignal.timeout(effectiveTimeout);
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
                timeoutSignal2.addEventListener("abort", onAbort);
              } catch (_) {
              }
            } else {
              fetchOpts.signal = externalSignal;
            }
          } else {
            fetchOpts.signal = timeoutSignal2;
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
  var PROVIDER_BUDGET_MS, MAX_STREAMS_PER_PROVIDER, MAX_SAFE_FETCH_BODY_BYTES, RUNTIME_TRUNCATION_SUFFIX, SILENT_TRUNCATION_MIN_CHARS, BUILD_HASH, HAS_NATIVE_CRYPTO, _nodeCrypto, HAS_NATIVE_TIMERS, TV_BUSY_WAIT_MAX_MS, HEADERS, USER_AGENT, BASE_HEADERS, CANONICAL_HEADER_NAMES, CODEC_PREFERENCE, STRICT_QUALITY_TIERS, DEFAULT_QUALITY_TIER, CODEC_PRIORITY, manifestCache, MANIFEST_CACHE_TTL, FETCH_CACHE_TTL, fetchCache, LANGUAGE_CODE_MAP, MAX_MANIFEST_EXPANSIONS, MAX_SIZE_PROBES, TV_MAX_MANIFEST_EXPANSIONS, TV_MAX_SIZE_PROBES, DEFAULT_FETCH_TIMEOUT;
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
      CODEC_PREFERENCE = ["AV1", "H.265", "H.264", "VP9"];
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
    }
  });

  // src/flixvision/crypto.js
  function fmix(e) {
    e >>>= 0;
    e ^= e >>> 16;
    e = Math.imul(e, 2246822507) >>> 0;
    e ^= e >>> 13;
    e = Math.imul(e, 3266489909) >>> 0;
    e ^= e >>> 16;
    return e >>> 0;
  }
  function rotl(e, t) {
    e >>>= 0;
    t &= 31;
    return t === 0 ? e >>> 0 : (e << t | e >>> 32 - t) >>> 0;
  }
  function isEven(e) {
    return (e * (e + 1) & 1) === 0;
  }
  function initState(seed, key) {
    const table = new Array(61);
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h = Math.imul(h ^ seed.charCodeAt(i), 16777619) >>> 0;
    }
    h = fmix(h);
    const k = (typeof key === "number" ? key : Number(key) || 0) >>> 0;
    let s = fmix(h ^ fmix((k ^ 2654435769) >>> 0)) >>> 0;
    for (let i = 0; i < 8; i++) {
      if (isEven(i)) {
        const idx = s % 61;
        s = rotl(s + 2654435769 >>> 0, 7 + (7 & i));
        table[idx] = (s ^ fmix(s)) >>> 0;
        s = fmix(s + idx >>> 0);
      } else {
        table[i] = CONSTS[15 & i];
      }
    }
    return { S: table, acc: fmix(2779096485 ^ s) >>> 0 };
  }
  function nextWord(state, n) {
    const S = state.S;
    let acc = state.acc;
    const d = acc % 61;
    const missing = 0 - Number(d in S);
    const i = S[d] >>> 0;
    const s = (i ^ Math.imul(2654435769, n + 1)) >>> 0;
    let l = ((acc ^ s) >>> 0 | (acc & s & missing) >>> 0) >>> 0;
    l = (rotl(l + acc >>> 0, 31 & d) ^ rotl(acc, 31 & Math.imul(d, 7))) >>> 0;
    acc = fmix(l + 2654435769 >>> 0);
    S[d] = acc >>> 0;
    state.acc = acc;
    return acc >>> 0;
  }
  function decodeBase64(text) {
    const clean = String(text || "").trim().replace(/-/g, "+").replace(/_/g, "/");
    const padded = clean + "=".repeat((4 - clean.length % 4) % 4);
    if (typeof atob === "function") {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const bytes = [];
    let buffer = 0;
    let bits = 0;
    for (let i = 0; i < padded.length; i++) {
      const c = padded[i];
      if (c === "=") break;
      const v = chars.indexOf(c);
      if (v < 0) continue;
      buffer = buffer << 6 | v;
      bits += 6;
      if (bits >= 8) {
        bits -= 8;
        bytes.push(buffer >> bits & 255);
      }
    }
    return new Uint8Array(bytes);
  }
  function utf8Decode(bytes) {
    let out = "";
    let i = 0;
    while (i < bytes.length) {
      const b = bytes[i++];
      let code;
      if (b < 128) code = b;
      else if (b >= 192 && b < 224) code = (b & 31) << 6 | bytes[i++] & 63;
      else if (b >= 224 && b < 240) code = (b & 15) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
      else if (b >= 240) {
        code = (b & 7) << 18 | (bytes[i++] & 63) << 12 | (bytes[i++] & 63) << 6 | bytes[i++] & 63;
      } else code = 65533;
      if (code > 65535) {
        code -= 65536;
        out += String.fromCharCode(55296 + (code >> 10), 56320 + (code & 1023));
      } else {
        out += String.fromCharCode(code);
      }
    }
    return out;
  }
  function decryptPayload(payload, seed, key) {
    const data = decodeBase64(payload);
    if (!data.length) throw new Error("payload vide");
    const state = initState(String(seed || ""), key);
    const stream = new Uint8Array(data.length);
    let n = 0;
    for (let i = 0; i < data.length; ) {
      const w = nextWord(state, n++);
      stream[i++] = w & 255;
      if (i < data.length) stream[i++] = w >>> 8 & 255;
      if (i < data.length) stream[i++] = w >>> 16 & 255;
      if (i < data.length) stream[i++] = w >>> 24 & 255;
    }
    for (let i = 0; i < stream.length; i++) stream[i] ^= data[i];
    for (let i = 0; i < MAGIC.length; i++) {
      if (stream[i] !== MAGIC[i]) throw new Error("cl\xE9 ou graine invalide");
    }
    return utf8Decode(stream.subarray(MAGIC.length));
  }
  var CONSTS, MAGIC;
  var init_crypto = __esm({
    "src/flixvision/crypto.js"() {
      CONSTS = [
        1116352408,
        1899447441,
        3049323471,
        3921009573,
        961987163,
        1508970993,
        2453635748,
        2870763221,
        3624381080,
        310598401,
        607225278,
        1426881987,
        1925078388,
        2162078206,
        2614888103,
        3248222580
      ];
      MAGIC = [109, 118, 109, 49];
    }
  });

  // src/flixvision/config.js
  var VIDY, USER_AGENT2, SOURCES, TIMEOUTS, BUDGET_MS, SEED_TTL_MS, PROVIDER_GAP_MS, API_HEADERS, STREAM_HEADERS;
  var init_config = __esm({
    "src/flixvision/config.js"() {
      VIDY = {
        API: "https://api.wecollege.net",
        /** Proxy TMDB public de vidy (métadonnées, non utilisé par défaut) */
        DB: "https://db.wecollege.net/3",
        /** Origine/Referer exigés par l'API et par les CDN vidéo (sinon 403) */
        ORIGIN: "https://www.vidy.st",
        REFERER: "https://www.vidy.st/"
      };
      USER_AGENT2 = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
      SOURCES = [
        { id: "paris", label: "VF", lang: "fr", flag: "VFF", primary: true },
        { id: "miami", label: "VO", lang: "en", flag: "VO", primary: true },
        { id: "boise", label: "VO", lang: "en", flag: "VO (miroir)", primary: false },
        { id: "seattle", label: "VO", lang: "en", flag: "VO (secours)", primary: false },
        { id: "phoenix", label: "VO", lang: "en", flag: "VO (secours)", primary: false },
        { id: "austin", label: "VO", lang: "en", flag: "VO (secours)", primary: false }
      ];
      TIMEOUTS = {
        SEED: 8e3,
        SOURCES: 12e3,
        PROVIDER: 4e4
      };
      BUDGET_MS = 36e3;
      SEED_TTL_MS = 25e3;
      PROVIDER_GAP_MS = 150;
      API_HEADERS = {
        "User-Agent": USER_AGENT2,
        Accept: "*/*",
        "Accept-Language": "en-US,en;q=0.9",
        Origin: VIDY.ORIGIN,
        Referer: VIDY.REFERER,
        "Sec-Fetch-Dest": "empty",
        "Sec-Fetch-Mode": "cors",
        "Sec-Fetch-Site": "cross-site"
      };
      STREAM_HEADERS = {
        "User-Agent": USER_AGENT2,
        Referer: VIDY.REFERER,
        Origin: VIDY.ORIGIN
      };
    }
  });

  // src/flixvision/http.js
  function timeoutSignal(ms) {
    try {
      if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
        return AbortSignal.timeout(ms);
      }
    } catch (e) {
    }
    return void 0;
  }
  function request(_0) {
    return __async(this, arguments, function* (url, { timeout = TIMEOUTS.SOURCES, signal } = {}) {
      if (isAborted(signal)) return null;
      const controller = typeof AbortController === "function" ? (() => {
        try {
          return new AbortController();
        } catch (e) {
          return null;
        }
      })() : null;
      const signals = [signal, controller && controller.signal, timeoutSignal(timeout)].filter(Boolean);
      const effective = signals[0];
      let res;
      try {
        res = yield fetch(url, {
          headers: API_HEADERS,
          redirect: "follow",
          signal: effective
        });
      } catch (e) {
        if (isAborted(signal)) return null;
        throw new Error(`r\xE9seau: ${e && e.message ? e.message : "pas de r\xE9ponse"} (${url.slice(0, 90)})`);
      }
      if (!res) throw new Error(`r\xE9seau: pas de r\xE9ponse (${url.slice(0, 90)})`);
      let text = "";
      try {
        text = yield res.text();
      } catch (e) {
        text = "";
      }
      return { status: typeof res.status === "number" ? res.status : 0, text: text || "" };
    });
  }
  var API_BASE;
  var init_http = __esm({
    "src/flixvision/http.js"() {
      init_resolvers();
      init_config();
      API_BASE = VIDY.API;
    }
  });

  // src/flixvision/extractor.js
  function isNumericId(id) {
    return /^\d+$/.test(String(id == null ? "" : id).trim());
  }
  function getSeed(_0) {
    return __async(this, arguments, function* (tmdbId, ctx = {}) {
      const key = String(tmdbId);
      const now = Date.now();
      const cached = seedCache.get(key);
      if (cached && cached.expiresAt > now) return cached.seed;
      if (rateLimitedUntil.get(key) > now) return null;
      const res = yield request(`${API_BASE}/seed?mediaId=${encodeURIComponent(key)}`, {
        timeout: TIMEOUTS.SEED,
        signal: ctx.signal
      });
      if (!res) return null;
      if (res.status === 429) {
        rateLimitedUntil.set(key, now + 5 * 60 * 1e3);
        console.log(`[FlixVision] graine rate-limit\xE9e pour ${key} (429) \u2014 5 min de pause`);
        return null;
      }
      if (res.status !== 200) {
        console.log(`[FlixVision] /seed ${res.status} pour ${key}`);
        return null;
      }
      let data = null;
      try {
        data = JSON.parse(res.text);
      } catch (e) {
        return null;
      }
      const seed = data && data.seed ? String(data.seed) : "";
      if (!seed) return null;
      const ttl = Number(data.ttlMs) > 0 ? Number(data.ttlMs) : 3e4;
      seedCache.set(key, { seed, expiresAt: now + Math.min(ttl - 5e3, SEED_TTL_MS) });
      return seed;
    });
  }
  function buildSourcesUrl(providerId, params, seed) {
    const q = [
      "mediaType=" + encodeURIComponent(params.mediaType),
      "tmdbId=" + encodeURIComponent(params.tmdbId),
      "seasonId=" + encodeURIComponent(params.season),
      "episodeId=" + encodeURIComponent(params.episode),
      "seed=" + encodeURIComponent(seed),
      "title=",
      "year=",
      "imdbId=",
      "totalSeasons="
    ].join("&");
    return `${API_BASE}/${providerId}/sources?${q}`;
  }
  function fetchServerSource(_0, _1) {
    return __async(this, arguments, function* (providerId, params, ctx = {}) {
      let seed = yield getSeed(params.tmdbId, ctx);
      if (!seed) return { status: 0, data: null };
      let res = yield request(buildSourcesUrl(providerId, params, seed), {
        timeout: TIMEOUTS.SOURCES,
        signal: ctx.signal
      });
      if (!res) return { status: 0, data: null };
      if (res.status === 401) {
        seedCache.delete(String(params.tmdbId));
        seed = yield getSeed(params.tmdbId, ctx);
        if (!seed) return { status: 401, data: null };
        res = yield request(buildSourcesUrl(providerId, params, seed), {
          timeout: TIMEOUTS.SOURCES,
          signal: ctx.signal
        });
        if (!res) return { status: 0, data: null };
      }
      if (res.status === 429) {
        rateLimitedUntil.set(String(params.tmdbId), Date.now() + 5 * 60 * 1e3);
        console.log(`[FlixVision] ${providerId} rate-limit\xE9 (429) pour ${params.tmdbId}`);
        return { status: 429, data: null };
      }
      if (res.status !== 200) {
        if (res.status !== 500) console.log(`[FlixVision] ${providerId} HTTP ${res.status}`);
        return { status: res.status, data: null };
      }
      let data = null;
      try {
        data = JSON.parse(decryptPayload(res.text, seed, params.tmdbId));
      } catch (e) {
        console.log(`[FlixVision] ${providerId} d\xE9chiffrement impossible: ${e && e.message}`);
        return { status: 200, data: null };
      }
      return { status: 200, data };
    });
  }
  function normalizeQuality(quality, url) {
    const raw = String(quality || "").trim();
    const m = /(\d{3,4})\s*p/i.exec(raw);
    if (m) return `${m[1]}p`;
    if (/4k|2160/i.test(raw)) return "2160p";
    return /\d{3,4}p/i.test(url) ? (url.match(/(\d{3,4})p/i) || [])[0] : "HD";
  }
  function subtitleLanguage(raw) {
    const key = String(raw || "").trim().toLowerCase();
    if (key === "fre" || key === "fra" || key === "french") return "fr";
    if (key === "eng" || key === "english") return "en";
    return normalizeLanguageCode(raw) || "Unknown";
  }
  function buildSubtitles(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    const seen = /* @__PURE__ */ new Set();
    for (const sub of list) {
      const url = sub && (sub.url || sub.file);
      if (!url || typeof url !== "string" || !/^https?:\/\//.test(url)) continue;
      const code = subtitleLanguage(sub.language || sub.lang || "Unknown");
      const key = `${code}|${url}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({
        url,
        language: code,
        name: `${sub.lang || sub.language || code} (FlixVision)`,
        headers: __spreadValues({}, STREAM_HEADERS)
      });
    }
    return out;
  }
  function capSubtitles(list) {
    const arr = Array.isArray(list) ? list : [];
    const priority = (s) => s.language === "fr" ? 0 : s.language === "en" ? 1 : 2;
    const byLang = /* @__PURE__ */ new Map();
    for (const s of [...arr].sort((a, b) => priority(a) - priority(b))) {
      if (!byLang.has(s.language)) byLang.set(s.language, s);
    }
    return [...byLang.values()].slice(0, 6);
  }
  function masterSubtitles(url, ctx) {
    return __async(this, null, function* () {
      if (!/\.m3u8(\?|$)/i.test(String(url))) return [];
      const res = yield request(url, { timeout: TIMEOUTS.SOURCES, signal: ctx.signal });
      if (!res || res.status !== 200 || res.text.indexOf("EXT-X-MEDIA") === -1) return [];
      const out = [];
      const seenLang = /* @__PURE__ */ new Set();
      const lines = res.text.split(/\r?\n/);
      for (const line of lines) {
        if (line.indexOf("TYPE=SUBTITLES") === -1) continue;
        const uri = /URI="([^"]+)"/.exec(line);
        const lang = /LANGUAGE="([^"]+)"/.exec(line);
        const name = /NAME="([^"]+)"/.exec(line);
        if (!uri) continue;
        let sub = uri[1];
        if (!/^https?:\/\//.test(sub)) {
          try {
            sub = new URL(sub, url).toString();
          } catch (e) {
            sub = url.replace(/[^/]*$/, "") + sub;
          }
        }
        const code = subtitleLanguage(lang ? lang[1] : "");
        if (seenLang.has(code)) continue;
        seenLang.add(code);
        out.push({
          url: sub,
          language: code,
          name: name ? name[1] : "FlixVision",
          headers: __spreadValues({}, STREAM_HEADERS)
        });
      }
      return out;
    });
  }
  function buildStreams(server, data) {
    const sources = Array.isArray(data && data.sources) ? data.sources : [];
    const subtitles = capSubtitles(buildSubtitles(data && data.subtitles));
    const streams = [];
    for (const src of sources) {
      const url = src && src.url;
      if (!url || typeof url !== "string" || !/^https?:\/\//.test(url)) continue;
      const quality = normalizeQuality(src.quality, url);
      streams.push(__spreadValues({
        url,
        name: `FlixVision \xB7 ${server.flag}`,
        title: server.label,
        quality,
        language: server.lang,
        type: "hls",
        provider: "FlixVision",
        headers: __spreadValues({}, STREAM_HEADERS)
      }, subtitles.length ? { subtitles } : {}));
    }
    return streams;
  }
  function extractStreams(_0, _1, _2, _3) {
    return __async(this, arguments, function* (tmdbId, mediaType, season, episode, ctx = {}) {
      if (!isNumericId(tmdbId)) {
        console.log(`[FlixVision] id non num\xE9rique ignor\xE9: ${tmdbId}`);
        return [];
      }
      const type = mediaType === "movie" ? "movie" : "tv";
      const params = {
        tmdbId: String(tmdbId).trim(),
        mediaType: type,
        season: type === "movie" ? 1 : Math.max(1, parseInt(season, 10) || 1),
        episode: type === "movie" ? 1 : Math.max(1, parseInt(episode, 10) || 1)
      };
      const deadline = Date.now() + BUDGET_MS;
      const streams = [];
      const pref = String((getScraperSettings() || {}).language || "all").toLowerCase();
      const wanted = SOURCES.filter((s) => pref === "vf" ? s.lang === "fr" : pref === "vo" ? s.lang === "en" : true);
      const primary = wanted.filter((s) => s.primary);
      const fallback = wanted.filter((s) => !s.primary);
      yield getSeed(params.tmdbId, ctx);
      const results = primary.length ? yield Promise.allSettled(primary.map((srv) => fetchServerSource(srv.id, params, ctx))) : [];
      for (let i = 0; i < results.length; i++) {
        const r = results[i];
        if (r.status !== "fulfilled" || !r.value || !r.value.data) continue;
        const built = buildStreams(primary[i], r.value.data);
        if (primary[i].lang === "fr") {
          for (const stream of built) {
            const subs = yield masterSubtitles(stream.url, ctx);
            if (subs.length) stream.subtitles = (stream.subtitles || []).concat(subs);
          }
        }
        streams.push(...built);
      }
      if (streams.length === 0) {
        for (const server of fallback) {
          if (Date.now() > deadline) break;
          yield sleep(PROVIDER_GAP_MS);
          try {
            const res = yield fetchServerSource(server.id, params, ctx);
            if (res && res.data) {
              const built = buildStreams(server, res.data);
              if (built.length) {
                streams.push(...built);
                break;
              }
            }
          } catch (e) {
            console.log(`[FlixVision] ${server.id} en \xE9chec: ${e && e.message}`);
          }
        }
      }
      console.log(`[FlixVision] ${type} ${params.tmdbId}${type === "tv" ? ` S${params.season}E${params.episode}` : ""} \u2192 ${streams.length} flux`);
      return streams;
    });
  }
  var seedCache, rateLimitedUntil;
  var init_extractor = __esm({
    "src/flixvision/extractor.js"() {
      init_resolvers();
      init_crypto();
      init_http();
      init_config();
      seedCache = /* @__PURE__ */ new Map();
      rateLimitedUntil = /* @__PURE__ */ new Map();
    }
  });

  // src/flixvision/index.js
  var require_index = __commonJS({
    "src/flixvision/index.js"(exports, module) {
      init_extractor();
      init_resolvers();
      init_config();
      module.exports = {
        getStreams: createProvider("FlixVision", extractStreams, { timeout: TIMEOUTS.PROVIDER }),
        // NuvioMobile uniquement ; NuvioTV injecte les réglages sans UI.
        onSettings: createSettingsLayout([
          { type: "header", label: "Pr\xE9f\xE9rences FlixVision" },
          {
            type: "info",
            label: "Les flux viennent de l\u2019API du lecteur Vidy utilis\xE9e par flixvision.xyz. Le serveur Paris fournit la piste fran\xE7aise (VF), Miami la version originale."
          },
          {
            type: "select",
            key: "language",
            label: "Langue pr\xE9f\xE9r\xE9e",
            description: "Filtre les serveurs interrog\xE9s (aucun impact sur la qualit\xE9).",
            defaultValue: "all",
            options: [
              { label: "Tout (VF + VO)", value: "all" },
              { label: "VF uniquement", value: "vf" },
              { label: "VO uniquement", value: "vo" }
            ]
          }
        ])
      };
    }
  });
  return require_index();
})();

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
