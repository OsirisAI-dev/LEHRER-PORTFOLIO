

(function (global) {
  "use strict";

  var LIB_KEY = "osiris_library_books_v2";
  var CATALOG_VER_KEY = "osiris_catalog_ver";
  var CATALOG_VER = "v4_2026_11";

  var BUNDLED_CATALOG = [
    {
      title: "Vorwärts 3e",
      author: "Manuel Officiel",
      category: "Manuel",
      description: "Manuel d'Allemand — Classe de 3e",
      link: "../data/manuels/Vorwärts 3e.pdf",
      cover: "../data/covers/vorwaerts_3e.webp",
      size: 11404466,
      color: "#2e5a44"
    },
    {
      title: "Vorwärts 3e — Guide",
      author: "Guide Pédagogique",
      category: "Guide",
      description: "Guide pédagogique — Vorwärts 3e",
      link: "../data/manuels/Vorwärts 3e_Guide.pdf",
      cover: "../data/covers/vorwaerts_3e_guide.webp",
      size: 1966905,
      color: "#3f6a52"
    },
    {
      title: "Textbuch 3e",
      author: "Manuel Officiel",
      category: "Manuel",
      description: "Textbuch — Classe de 3e",
      link: "../data/manuels/TEXTBUCH_3.pdf",
      cover: "../data/covers/textbuch_3e.webp",
      size: 36241357,
      color: "#7a3b2e"
    },
    {
      title: "Arbeitsheft 3e",
      author: "Cahier d'Exercices",
      category: "Manuel",
      description: "Arbeitsheft — Classe de 3e",
      link: "../data/manuels/ARBEITSHEFT_3.pdf",
      cover: "../data/covers/arbeitsheft_3e.webp",
      size: 18092687,
      color: "#8b5a2b"
    },
    {
      title: "JD Editions — Allemand 4e",
      author: "JD Editions",
      category: "Manuel",
      description: "Manuel d'Allemand — Classe de 4e",
      link: "../data/manuels/JD Editions_ALLEMAND-4e.pdf",
      cover: "../data/covers/jd_allemand_4e.webp",
      size: 8467127,
      color: "#2b4c7e"
    },
    {
      title: "JD Editions — Allemand 4e (Guide)",
      author: "JD Editions",
      category: "Guide",
      description: "Guide pédagogique — Allemand 4e",
      link: "../data/manuels/JD Editions_ALLEMAND-4e_Guide.pdf",
      cover: "../data/covers/jd_allemand_4e_guide.webp",
      size: 1394125,
      color: "#3e6496"
    },
    {
      title: "Allemand 2nde (DNK)",
      author: "DNK",
      category: "Manuel",
      description: "Manuel d'Allemand — Classe de Seconde",
      link: "../data/manuels/Allemand 2nd_DNK.pdf",
      cover: "../data/covers/allemand_2nd_dnk.webp",
      size: 3803182,
      color: "#5b3a6e"
    },
    {
      title: "Allemand 2nde — Guide (DNK)",
      author: "DNK",
      category: "Guide",
      description: "Guide pédagogique — Allemand Seconde",
      link: "../data/manuels/Allemand 2nd_DNK_Guide.pdf",
      cover: "../data/covers/allemand_2nd_dnk_guide.webp",
      size: 11173490,
      color: "#744f8a"
    },
    {
      title: "Allemand 1ère (DNK)",
      author: "DNK",
      category: "Manuel",
      description: "Manuel d'Allemand — Classe de Première",
      link: "../data/manuels/Allemand 1ère_DNK.pdf",
      cover: "../data/covers/allemand_1ere_dnk.webp",
      size: 3330579,
      color: "#8a2c44"
    },
    {
      title: "Allemand 1ère — Guide (DNK)",
      author: "DNK",
      category: "Guide",
      description: "Guide pédagogique — Allemand Première",
      link: "../data/manuels/Allemand 1ère_DNK_Guide.pdf",
      cover: "../data/covers/allemand_1ere_dnk_guide.webp",
      size: 8252058,
      color: "#a3435b"
    },
    {
      title: "Tutoriel PWA (FR)",
      author: "Osiris",
      category: "Guide",
      description: "Guide rapide sur l'utilisation des outils IA et des clés API.",
      link: "../data/LEHRERPORTFOLIO_Tutoriel_PWA_FR.pdf",
      cover: "../data/covers/tutoriel_pwa_fr.webp",
      size: 82839,
      color: "#4a5d23"
    },
    {
      title: "Tutoriel PWA (DE)",
      author: "Osiris",
      category: "Guide",
      description: "Kurzanleitung zur Nutzung der KI-Tools und API-Schlüssel.",
      link: "../data/LEHRERPORTFOLIO_Tutoriel_PWA_DE.pdf",
      cover: "../data/covers/tutoriel_pwa_de.webp",
      size: 84624,
      color: "#3a4f66"
    }
  ];

  var LEGACY_LINK_MAP = {
    "../data/Erste_Schritte.pdf": "../data/LEHRERPORTFOLIO_Tutoriel_PWA_DE.pdf",
    "../data/Guide_de_Demarrage.pdf": "../data/LEHRERPORTFOLIO_Tutoriel_PWA_FR.pdf",
    "../data/manuels/Allemand 2nd-VF_060825 (1).pdf": "../data/manuels/Allemand 2nd_DNK.pdf",
    "../data/manuels/Allemand PREMIE\u011aRE-VF_060825 (3).pdf": "../data/manuels/Allemand 1ère_DNK.pdf",
    "../data/manuels/Allemand PREMIE\u0300RE 2025_251002_161539.pdf": "../data/manuels/Allemand 1ère_DNK_Guide.pdf",
    "../data/manuels/ALLEMAND_Manuel 3e du 26092024 Specimen-1.pdf": "../data/manuels/Vorwärts 3e.pdf",
    "../data/manuels/ARBEITSHEFT.pdf": "../data/manuels/ARBEITSHEFT_3.pdf",
    "../data/manuels/GUIDE Allemand 2nd-1_\u00e0 diffuser_251002_071502.pdf": "../data/manuels/Allemand 2nd_DNK_Guide.pdf",
    "../data/manuels/Guide-Allemand-4e-20-09-240001.pdf": "../data/manuels/JD Editions_ALLEMAND-4e_Guide.pdf",
    "../data/manuels/TEXTBUCH 3 REDUIT_125626.pdf": "../data/manuels/TEXTBUCH_3.pdf",
    "../data/manuels/Guide-Allemand 2-3e-20-09-24.pdf": null,
    "../data/manuels/JD Editions_ALLEMAND-3e.pdf": null
  };

  function safeBookUrl(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    if (/^https?:\/\//i.test(s)) return s;
    if (/^\.\.\/data\/(?:manuels\/)?[^\\?#<>"]+$/i.test(s) && s.indexOf("..", 3) === -1) {
      try { s = decodeURI(s); } catch (_) {}
      return encodeURI(s);
    }
    return "";
  }

  function _normLink(u) {
    var s = String(u || "").trim();
    if (!s) return "";
    try { s = decodeURI(s); } catch (_) {}
    return s;
  }

  /* ---------------- id helper ---------------- */


  function makeBookId() {
    return "b_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 9);
  }

  /* ---------------- load / save ---------------- */


  function loadLibrary() {
    try {
      var raw = global.localStorage.getItem(LIB_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      var arr = Array.isArray(parsed) ? parsed : [];

      if (global.localStorage.getItem(CATALOG_VER_KEY) !== CATALOG_VER) {
        var catalogByLink = {};
        BUNDLED_CATALOG.forEach(function (item) {
          catalogByLink[_normLink(item.link)] = item;
        });

        var cleaned = [];
        var seenLinks = {};
        for (var i = 0; i < arr.length; i++) {
          var book = arr[i];
          if (!book) continue;
          var rawLink = _normLink(book.link);
          if (rawLink && Object.prototype.hasOwnProperty.call(LEGACY_LINK_MAP, rawLink)) {
            var mapped = LEGACY_LINK_MAP[rawLink];
            if (mapped === null) continue;
            book.link = mapped;
            rawLink = _normLink(mapped);
            var catMatch = catalogByLink[rawLink];
            if (catMatch) {
              book.title = catMatch.title;
              book.author = catMatch.author;
              book.category = book.category || catMatch.category;
              book.description = book.description || catMatch.description;
            }
          }
          if (rawLink && catalogByLink[rawLink]) {
            if (seenLinks[rawLink]) continue;
            var spec = catalogByLink[rawLink];
            if (!book.cover && spec.cover) {
              book.cover = spec.cover;
              book.coverIsReal = true;
            }
            book.fileMeta = Object.assign({}, book.fileMeta || {}, {
              name: spec.link.split("/").pop(),
              size: spec.size,
              type: "application/pdf"
            });
            seenLinks[rawLink] = true;
          }
          cleaned.push(book);
        }

        var now = Date.now();
        BUNDLED_CATALOG.forEach(function (item, idx) {
          var key = _normLink(item.link);
          if (!seenLinks[key]) {
            cleaned.push({
              id: makeBookId() + "_" + idx,
              title: item.title,
              author: item.author,
              category: item.category,
              description: item.description,
              comment: item.description,
              note: item.description,
              color: item.color,
              cover: item.cover || "",
              coverIsReal: !!item.cover,
              type: "application/pdf",
              link: item.link,
              addedAt: now - (idx * 1000),
              timestamp: now - (idx * 1000),
              openCount: 0,
              fileMeta: {
                name: item.link.split("/").pop(),
                size: item.size,
                type: "application/pdf"
              }
            });
            seenLinks[key] = true;
          }
        });

        arr = cleaned;
        try {
          global.localStorage.setItem(LIB_KEY, JSON.stringify(arr));
          global.localStorage.setItem(CATALOG_VER_KEY, CATALOG_VER);
          global.localStorage.setItem("osiris_onboarded_pdf_v2", "true");
          global.localStorage.removeItem("osiris_library_shelf");
        } catch (_) {}
      }

      return arr;
    } catch (e) {
      return [];
    }
  }


  function saveLibrary(books) {
    try {
      global.localStorage.setItem(LIB_KEY, JSON.stringify(books || []));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------- hub api dependencies ---------------- */

  var MSG = {
    SHELF_READY: "OSIRIS_SHELF_READY",
    SET_SORT: "OSIRIS_SET_SORT",
    LIBRARY_UPDATED: "OSIRIS_LIBRARY_UPDATED",


    OPEN_BOOK: "OSIRIS_OPEN_BOOK",


    SET_OPEN_MODE: "OSIRIS_SET_OPEN_MODE",


    REQUEST_READER_OPEN: "OSIRIS_REQUEST_READER_OPEN",


    SET_LANG: "SET_LANG"
  };


  function _debugOn() {
    try { return global.localStorage && global.localStorage.getItem("osirisDebug") === "1"; }
    catch (e) { return false; }
  }
  function _debugLog() {
    if (!_debugOn()) return;
    var args = ["[osiris-core]"].concat(Array.prototype.slice.call(arguments));
    (global.console && global.console.log || function () {}).apply(global.console, args);
  }

  function _sameOriginTarget() {
    var orig = global.location && global.location.origin;
    return (orig && orig !== "null") ? orig : "*";
  }

  function _isTrustedOrigin(origin) {
    var selfOrig = global.location && global.location.origin;
    if (!selfOrig || selfOrig === "null") return true;
    return origin === selfOrig;
  }

  function send(targetWindow, type, payload) {
    if (targetWindow && targetWindow.postMessage) {
      if (_debugOn()) {
        var label = targetWindow === global.parent ? "parent" : (targetWindow === global ? "self" : "iframe");
        _debugLog("SEND ->", label, type, payload);
      }
      targetWindow.postMessage({ type: type, payload: payload }, _sameOriginTarget());
    }
  }


  var _listeners = [];

  function listen(win, handlers) {
    var listenerObj = { target: win, handlers: handlers };
    _listeners.push(listenerObj);
    if (_listeners.length === 1) {
      global.addEventListener("message", function (e) {
        if (!_isTrustedOrigin(e.origin)) return;
        for (var i = 0; i < _listeners.length; i++) {
          var lstn = _listeners[i];
          if (lstn.target && e.source === lstn.target) {
            if (e.data && e.data.type && lstn.handlers && lstn.handlers[e.data.type]) {
              _debugLog("RECV <-", e.data.type, e.data.payload, "(handled)");
              lstn.handlers[e.data.type](e.data.payload);
              return;
            }
          }
        }
        if (e.data && e.data.type && _debugOn()) {
          _debugLog("RECV <-", e.data.type, e.data.payload, "(unhandled)");
        }
      });
    }
  }


  function matchProviderId(displayName) {
    var norm = String(displayName || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!norm) return null;
    for (var i = 0; i < PROVIDERS.length; i++) {
      var id = PROVIDERS[i].id;
      if (norm.indexOf(id) !== -1) return id;
    }
    return null;
  }


  function onVaultKeysReceived(cb) {
    global.addEventListener("message", function (e) {
      if (!e.data || e.data.type !== "osirisVaultKeys" || !Array.isArray(e.data.keys)) return;
      if (e.origin !== global.location.origin) return;
      
      var applied = {};
      var count = 0;
      e.data.keys.forEach(function (k) {
        var id = matchProviderId(k && k.provider);
        if (id && k.key) {
          applied[id] = k.key;
          count++;
        }
      });
      _debugLog("RECV <- (vault)", "osirisVaultKeys", { rawCount: e.data.keys.length, matchedCount: count, matchedIds: Object.keys(applied) });
      cb(applied, count);
      if (e.source && e.source.postMessage) {
        _debugLog("SEND -> (vault)", "osirisVaultKeysApplied", { count: count });
        e.source.postMessage({ type: "osirisVaultKeysApplied", count: count }, global.location.origin);
      }
    });
  }

  /* ---------------- Manual API Keys Store ---------------- */


  var PROVIDERS = [
    { id: "pollinations", label: "Pollinations AI" },
    { id: "cerebras", label: "Cerebras" },
    { id: "groq", label: "Groq" },
    { id: "google", label: "Google AI Studio" },
    { id: "nvidia", label: "NVIDIA NIM" },
    { id: "github", label: "GitHub Models" },
    { id: "cloudflare", label: "Cloudflare Workers AI" },
    { id: "openrouter", label: "OpenRouter" },
    { id: "huggingface", label: "Hugging Face" }
  ];

  var FREE_MODELS = {
    cerebras: [
      { id: "llama-3.3-70b", label: "Llama 3.3 70B (Cerebras, ultra-fast)" },
      { id: "llama3.1-8b", label: "Llama 3.1 8B (Cerebras)" }
    ],
    groq: [
      { id: "llama3-70b-8192", label: "Llama 3 70B" },
      { id: "llama3-8b-8192", label: "Llama 3 8B (fast)" },
      { id: "mixtral-8x7b-32768", label: "Mixtral 8x7B" }
    ],
    google: [
      { id: "gemini-1.5-flash", label: "Gemini 1.5 Flash" },
      { id: "gemini-1.5-pro", label: "Gemini 1.5 Pro" },
      { id: "gemini-2.0-flash-exp", label: "Gemini 2.0 Flash Exp (cheap)" }
    ],
    nvidia: [
      { id: "deepseek-ai/deepseek-r1", label: "DeepSeek R1 (NIM)" },
      { id: "nvidia/llama-3.1-nemotron-70b-instruct", label: "Nemotron 70B" },
      { id: "meta/llama-3.1-70b-instruct", label: "Llama 3.1 70B (NIM)" }
    ],
    github: [
      { id: "gpt-4o-mini", label: "GPT-4o mini (GitHub Models)" },
      { id: "Meta-Llama-3.1-70B-Instruct", label: "Llama 3.1 70B (GitHub Models)" }
    ],
    cloudflare: [
      { id: "@cf/meta/llama-3.1-8b-instruct", label: "Llama 3.1 8B (Workers AI, 10k/day)" },
      { id: "@cf/qwen/qwen1.5-14b-chat-awq", label: "Qwen 1.5 14B (Workers AI)" }
    ],
    openrouter: [
      { id: "meta-llama/llama-3-8b-instruct:free", label: "Llama 3 70B (:free)" },
      { id: "google/gemma-2-9b-it:free", label: "Llama 3 8B (:free, fast)" },
      { id: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B (:free)" }
    ],
    huggingface: [
      { id: "meta-llama/Llama-3.1-8B-Instruct", label: "Llama 3.1 8B (HF Router)" },
      { id: "Qwen/Qwen2.5-72B-Instruct", label: "Qwen 2.5 72B (HF Router)" }
    ],
    pollinations: [
      { id: "openai", label: "OpenAI (Pollinations)" },
      { id: "mistral", label: "Mistral (Pollinations)" },
      { id: "llama", label: "Llama (Pollinations)" }
    ]
  };

  var FREE_KEY_LINKS = {
    cerebras: "https://cloud.cerebras.ai/platform/api-keys",
    groq: "https://console.groq.com/keys",
    google: "https://aistudio.google.com/apikey",
    nvidia: "https://build.nvidia.com/explore/discover",
    github: "https://github.com/settings/tokens",
    cloudflare: "https://dash.cloudflare.com/profile/api-tokens",
    openrouter: "https://openrouter.ai/keys",
    huggingface: "https://huggingface.co/settings/tokens",
    pollinations: "https://enter.pollinations.ai"
  };


  var KEYLESS_PROVIDERS = ['pollinations'];


  var API_KEY_PATTERNS = {
    cerebras: { re: /^csk-[a-zA-Z0-9]{20,}$/, hint: 'starts with "csk-"' },
    openrouter: { re: /^sk-or-[a-zA-Z0-9-]{16,}$/, hint: 'starts with "sk-or-"' },
    groq: { re: /^gsk_[a-zA-Z0-9]{20,}$/, hint: 'starts with "gsk_"' },


    google: { re: /^(AIza[a-zA-Z0-9_-]{35}|AQ\.[a-zA-Z0-9_.-]{20,})$/, hint: 'starts with "AIza" (39 chars) or "AQ." (new Google key format)' },
    nvidia: { re: /^nvapi-[a-zA-Z0-9_-]{20,}$/, hint: 'starts with "nvapi-"' },
    github: { re: /^(ghp_[a-zA-Z0-9]{36}|github_pat_[a-zA-Z0-9_]{20,})$/, hint: 'starts with "ghp_" or "github_pat_"' },


    cloudflare: { re: /^[a-f0-9]{32}:[a-zA-Z0-9_-]{20,}$/, hint: 'format "AccountID:APIToken" (Account ID = 32 hex chars)' },
    huggingface: { re: /^hf_[a-zA-Z0-9]{20,}$/, hint: 'starts with "hf_"' },


    pollinations: { re: /^(sk|pk)_[a-zA-Z0-9]{16,}$/, hint: 'starts with "sk_" or "pk_"' }
  };

  function validateApiKey(provider, rawKey) {
    var key = (rawKey || "").trim();
    var keyed = KEYLESS_PROVIDERS.indexOf(provider) === -1;
    if (!keyed) return { status: "empty", message: "" };
    if (!key) return { status: "warning", message: "A key is required for " + provider + "." };
    var pattern = API_KEY_PATTERNS[provider];
    if (pattern && !pattern.re.test(key)) {
      return { status: "invalid", message: "Invalid format: a " + provider + " key " + pattern.hint + "." };
    }
    if (/\s/.test(rawKey)) {
      return { status: "invalid", message: "The key contains whitespace â€” please check it." };
    }
    return { status: "valid", message: "Key format looks valid." };
  }

  function loadManualKeys() {
    var keys = {};
    try {
      keys = JSON.parse(global.localStorage.getItem("osiris_manual_keys") || "{}");
    } catch(err) {
      keys = {};
    }
    return Promise.resolve(keys);
  }

  function saveManualKeys(keys) {
    global.localStorage.setItem("osiris_manual_keys", JSON.stringify(keys));
  }

  function clearManualKeys() {
    global.localStorage.removeItem("osiris_manual_keys");
  }

  function loadManualModels() {
    try {
      return JSON.parse(global.localStorage.getItem("osiris_manual_models") || "{}");
    } catch(err) {
      return {};
    }
  }

  function saveManualModels(models) {
    global.localStorage.setItem("osiris_manual_models", JSON.stringify(models));
  }


  var FH_DB_NAME = "osiris_file_handles_db";
  var FH_STORE = "handles";


  var BLOB_STORE = "blobs";
  var _fhDbPromise = null;

  function _openHandleDb() {
    if (_fhDbPromise) return _fhDbPromise;
    _fhDbPromise = new Promise(function (resolve, reject) {
      if (!global.indexedDB) { reject(new Error("indexedDB unavailable")); return; }
      var req = global.indexedDB.open(FH_DB_NAME, 2);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(FH_STORE)) {
          req.result.createObjectStore(FH_STORE);
        }
        if (!req.result.objectStoreNames.contains(BLOB_STORE)) {
          req.result.createObjectStore(BLOB_STORE);
        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return _fhDbPromise;
  }


  function _getPdfOptimizer() {
    if (global.OsirisPdfOptimizer && typeof global.OsirisPdfOptimizer.optimizePdfBlob === "function") {
      return global.OsirisPdfOptimizer;
    }
    try {
      if (global.parent && global.parent !== global && global.parent.OsirisPdfOptimizer &&
          typeof global.parent.OsirisPdfOptimizer.optimizePdfBlob === "function") {
        return global.parent.OsirisPdfOptimizer;
      }
    } catch (_) {}
    return null;
  }

  function _putFileBlobRaw(bookId, blob) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(BLOB_STORE, "readwrite");
        tx.objectStore(BLOB_STORE).put(blob, bookId);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    }).catch(function () { return false; });
  }

  function _updateBookSizeMeta(bookId, newSize, optMeta) {
    try {
      var lib = loadLibrary();
      var changed = false;
      for (var i = 0; i < lib.length; i++) {
        if (lib[i] && lib[i].id === bookId) {
          lib[i].fileMeta = Object.assign({}, lib[i].fileMeta || {}, { size: newSize });
          if (typeof lib[i].fileSize === "number") lib[i].fileSize = newSize;
          if (optMeta) lib[i].pdfOptimized = optMeta;
          changed = true;
          break;
        }
      }
      if (changed) saveLibrary(lib);
    } catch (_) {}
  }

  function _notifyPdfOptimized(detail) {
    try {
      if (typeof global.CustomEvent === "function") {
        global.dispatchEvent(new global.CustomEvent("osirisPdfAutoOptimized", { detail: detail }));
      }
    } catch (_) {}
    try {
      if (global.parent && global.parent !== global) {
        var targetOrigin = (global.location && global.location.origin && global.location.origin !== "null")
          ? global.location.origin : "*";
        global.parent.postMessage({ type: "osirisPdfAutoOptimized", payload: detail }, targetOrigin);
      }
    } catch (_) {}
  }

  function saveFileBlob(bookId, blob, opts) {
    return _putFileBlobRaw(bookId, blob).then(function (saved) {
      if (!saved) return false;
      var skip = !!(opts && opts.skipOptimize);
      var isPdf = !!blob && (blob.type === "application/pdf" || /\.pdf$/i.test(blob.name || ""));
      if (skip || !isPdf) return true;

      var opt = _getPdfOptimizer();
      if (!opt) return true;
      var prefs = typeof opt.loadPrefs === "function" ? opt.loadPrefs() : { autoOptimize: true, preset: "lossless" };
      if (!prefs.autoOptimize) return true;

      return opt.optimizePdfBlob(blob, { preset: prefs.preset }).then(function (res) {
        if (res && !res.skipped && !res.keptOriginal && res.savedBytes > 0 && res.blob) {
          return _putFileBlobRaw(bookId, res.blob).then(function (ok) {
            if (ok) {
              _updateBookSizeMeta(bookId, res.optimizedBytes, {
                preset: prefs.preset,
                savedBytes: res.savedBytes,
                savedPct: res.savedPct,
                at: Date.now()
              });
              _notifyPdfOptimized({
                bookId: bookId,
                preset: prefs.preset,
                originalBytes: res.originalBytes,
                optimizedBytes: res.optimizedBytes,
                savedBytes: res.savedBytes,
                savedPct: res.savedPct,
                stats: res.stats || null
              });
            }
            return true;
          });
        }
        return true;
      }).catch(function () { return true; });
    });
  }

  function listFileBlobKeys() {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(BLOB_STORE, "readonly");
        var req = tx.objectStore(BLOB_STORE).getAllKeys();
        req.onsuccess = function () { resolve(req.result || []); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return []; });
  }

  function getFileBlob(bookId) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(BLOB_STORE, "readonly");
        var req = tx.objectStore(BLOB_STORE).get(bookId);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return null; });
  }

  function deleteFileBlob(bookId) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(BLOB_STORE, "readwrite");
        tx.objectStore(BLOB_STORE).delete(bookId);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    }).catch(function () { return false; });
  }


  var READER_WINDOW_NAME = "osirisReader";
  function _openUrl(url, mode) {
    if (mode === "popup") {
      global.open(url, READER_WINDOW_NAME, "width=820,height=1040");
    } else {
      global.open(url, "_blank");
    }
  }

  function openFileBlob(bookId, mode) {
    return getFileBlob(bookId).then(function (blob) {
      if (!blob) return "unavailable";
      var url = URL.createObjectURL(blob);
      _openUrl(url, mode);
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return "opened";
    });
  }


  function fileHandlesSupported() {
    return typeof global.showOpenFilePicker === "function";
  }

  function saveFileHandle(bookId, handle) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(FH_STORE, "readwrite");
        tx.objectStore(FH_STORE).put(handle, bookId);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    }).catch(function () { return false; });
  }

  function getFileHandle(bookId) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(FH_STORE, "readonly");
        var req = tx.objectStore(FH_STORE).get(bookId);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error); };
      });
    }).catch(function () { return null; });
  }

  function deleteFileHandle(bookId) {
    return _openHandleDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(FH_STORE, "readwrite");
        tx.objectStore(FH_STORE).delete(bookId);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    }).catch(function () { return false; });
  }


  function pickFileHandle(options) {
    if (!fileHandlesSupported()) return Promise.resolve(null);
    return global.showOpenFilePicker(options || {}).then(function (handles) {
      return handles && handles[0] ? handles[0] : null;
    }).catch(function (err) {
      if (err && err.name === "AbortError") return null; // user cancelled â€” not an error


      throw err;
    });
  }


  function resolveFileHandle(handle) {
    if (!handle || typeof handle.queryPermission !== "function") return Promise.resolve(null);
    return handle.queryPermission({ mode: "read" }).then(function (state) {
      if (state === "granted") return true;
      return handle.requestPermission({ mode: "read" }).then(function (s) { return s === "granted"; });
    }).then(function (granted) {
      if (!granted) return null;
      return handle.getFile();
    }).catch(function () {
      return null;
    });
  }


  function openFileHandle(handle, mode) {
    return resolveFileHandle(handle).then(function (file) {
      if (!file) return "unavailable";
      var url = URL.createObjectURL(file);
      _openUrl(url, mode);
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      return "opened";
    });
  }


  var CHAT_ENDPOINTS = {
    cerebras: "https://api.cerebras.ai/v1/chat/completions",
    groq: "https://api.groq.com/openai/v1/chat/completions",
    nvidia: "https://integrate.api.nvidia.com/v1/chat/completions",
    github: "https://models.github.ai/inference/chat/completions",
    openrouter: "https://openrouter.ai/api/v1/chat/completions",
    huggingface: "https://router.huggingface.co/v1/chat/completions",
    pollinations: "https://text.pollinations.ai/openai",
    google: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
  };


  var PROVIDER_FAILOVER_ORDER = [
    "cerebras", "groq", "google", "nvidia", "github",
    "cloudflare", "openrouter", "huggingface", "pollinations"
  ];

  function _extractJson(text) {
    var cleaned = String(text || "").replace(/```json/gi, "").replace(/```/g, "").trim();
    var start = cleaned.indexOf("[");
    var end = cleaned.lastIndexOf("]");
    if (start === -1 || end === -1 || end < start) throw new Error("no JSON array in response");
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  function _callOpenAiCompatible(provider, key, model, systemPrompt, userPrompt) {
    return fetch(CHAT_ENDPOINTS[provider], {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.2
      })
    }).then(function (res) {
      if (!res.ok) throw new Error(provider + " HTTP " + res.status);
      return res.json();
    }).then(function (data) {
      var text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!text) throw new Error(provider + " returned an empty response");
      return text;
    });
  }


  function _callCloudflare(key, model, systemPrompt, userPrompt) {
    var parts = String(key || "").split(":");
    var accountId = parts[0], token = parts[1];
    var url = "https://api.cloudflare.com/client/v4/accounts/" + accountId + "/ai/v1/chat/completions";
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + token },
      body: JSON.stringify({ model: model, messages: [{ role: "system", content: systemPrompt }, { role: "user", content: userPrompt }] })
    }).then(function (res) {
      if (!res.ok) throw new Error("cloudflare HTTP " + res.status);
      return res.json();
    }).then(function (data) {
      var text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!text) throw new Error("cloudflare returned an empty response");
      return text;
    });
  }

  function _callProvider(provider, key, model, systemPrompt, userPrompt) {
    if (provider === "cloudflare") return _callCloudflare(key, model, systemPrompt, userPrompt);
    return _callOpenAiCompatible(provider, key, model, systemPrompt, userPrompt);
  }

  var CLASSIFY_SYSTEM_PROMPT =
    "You are a librarian tagging books for a personal library app. Given a JSON array of " +
    "books, reply with ONLY a JSON array of the same length, in the same order, of objects: " +
    "{\"theme\": string, \"cecr\": one of \"A1\",\"A2\",\"B1\",\"B2\",\"C1\",\"C2\", or null if " +
    "not applicable (e.g. non-fiction reference, or the language level can't reasonably be " +
    "guessed)}. theme is a short 1-3 word genre/subject label. Some entries include an " +
    "`excerpt` field with real text pulled from the book itself â€” when present, weight it " +
    "over title/author/category/comment, since it's a far more reliable signal for both genre " +
    "and reading-level than metadata alone; when absent, judge from title/author/category/" +
    "comment as before. No prose, no markdown fences, just the JSON array.";


  function aiClassifyBatch(entries) {
    return loadManualKeys().then(function (keys) {
      keys = keys || {};
      var candidates = PROVIDER_FAILOVER_ORDER.filter(function (p) { return !!keys[p] || KEYLESS_PROVIDERS.indexOf(p) !== -1; });
      if (!candidates.length) return Promise.reject(new Error("no API key available"));

      var hasExcerpt = entries.map(function (e) { return !!(e.excerpt && String(e.excerpt).trim()); });

      var userPrompt = JSON.stringify(entries.map(function (e, i) {
        var payload = { title: e.title || "", author: e.author || "", category: e.category || "", comment: e.comment || "" };
        if (hasExcerpt[i]) payload.excerpt = String(e.excerpt).trim();
        return payload;
      }));

      function tryNext(i) {
        if (i >= candidates.length) return Promise.reject(new Error("all providers failed"));
        var provider = candidates[i];
        var models = FREE_MODELS[provider];
        var model = models && models[0] && models[0].id;
        if (!model) return tryNext(i + 1);
        return _callProvider(provider, keys[provider], model, CLASSIFY_SYSTEM_PROMPT, userPrompt)
          .then(function (text) {
            var parsed = _extractJson(text);
            if (!Array.isArray(parsed) || parsed.length !== entries.length) {
              throw new Error(provider + " returned a malformed/mismatched array");
            }
            return parsed.map(function (tag, i) {
              return {
                theme: (tag && tag.theme) || null,
                cecr: (tag && tag.cecr) || null,
                confidence: hasExcerpt[i] ? "excerpt" : "estimated",
                provider: provider,
                taggedAt: Date.now()
              };
            });
          })
          .catch(function () { return tryNext(i + 1); });
      }
      return tryNext(0);
    });
  }

  /* ---------------- Core Utilities ---------------- */
  function escapeHtml(str) {
    if (!str) return "";
    return String(str).replace(/[&<>"'`=\/]/g, function (s) {
      return {
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "/": "&#x2F;", "`": "&#x60;", "=": "&#x3D;"
      }[s];
    });
  }


  var SORT_KEY_PATHS = {
    name: "title",
    date: "addedAt",
    size: "fileMeta.size",
    opens: "openCount",
    category: "category",
    theme: "aiTags.theme",
    cecr: "aiTags.cecr"
  };

  function getField(obj, path) {
    var parts = path.split(".");
    var val = obj;
    for (var i = 0; i < parts.length; i++) {
      if (val === null || val === undefined) return undefined;
      val = val[parts[i]];
    }
    return val;
  }

  function sortBooks(books, key, dir) {
    if (!books || !Array.isArray(books)) return [];
    var path = SORT_KEY_PATHS[key] || key; // fall back to key itself if an unmapped/flat key is passed
    var sorted = books.slice().sort(function(a, b) {
       var valA = getField(a, path);
       var valB = getField(b, path);
       var aMissing = valA === undefined || valA === null || valA === "";
       var bMissing = valB === undefined || valB === null || valB === "";
       if (aMissing && bMissing) return 0;
       if (aMissing) return 1;  // missing values sort last regardless of asc/desc
       if (bMissing) return -1;
       if (typeof valA === "string" && typeof valB === "string") {
         return valA.localeCompare(valB);
       }
       if (valA < valB) return -1;
       if (valA > valB) return 1;
       return 0;
    });
    if (dir === 'desc') sorted.reverse();
    return sorted.map(function(b) { return b.id; });
  }

  global.OsirisCore = {
    LIB_KEY: LIB_KEY,
    makeBookId: makeBookId,
    loadLibrary: loadLibrary,
    saveLibrary: saveLibrary,
    MSG: MSG,
    send: send,
    listen: listen,
    onVaultKeysReceived: onVaultKeysReceived,
    matchProviderId: matchProviderId,
    PROVIDERS: PROVIDERS,
    FREE_MODELS: FREE_MODELS,
    FREE_KEY_LINKS: FREE_KEY_LINKS,
    KEYLESS_PROVIDERS: KEYLESS_PROVIDERS,
    API_KEY_PATTERNS: API_KEY_PATTERNS,
    validateApiKey: validateApiKey,
    loadManualKeys: loadManualKeys,
    saveManualKeys: saveManualKeys,
    clearManualKeys: clearManualKeys,
    loadManualModels: loadManualModels,
    saveManualModels: saveManualModels,
    escapeHtml: escapeHtml,
    safeBookUrl: safeBookUrl,
    sortBooks: sortBooks,
    fileHandlesSupported: fileHandlesSupported,
    pickFileHandle: pickFileHandle,
    saveFileHandle: saveFileHandle,
    getFileHandle: getFileHandle,
    deleteFileHandle: deleteFileHandle,
    resolveFileHandle: resolveFileHandle,
    openFileHandle: openFileHandle,
    saveFileBlob: saveFileBlob,
    getFileBlob: getFileBlob,
    listFileBlobKeys: listFileBlobKeys,
    deleteFileBlob: deleteFileBlob,
    openFileBlob: openFileBlob,
    aiClassifyBatch: aiClassifyBatch
  };
})(typeof window !== "undefined" ? window : this);