/* ============================================================================
   osiris-pdf-optimizer.js — Offline Adobe-Grade PDF Optimizer for Bibliothek Hub
   Zero external CDN dependencies. Uses local lib/pdf/v1/pdf-lib.min.js +
   browser-native CompressionStream('deflate') (RFC 1950 zlib) + Web Crypto SHA-256.

   Presets:
     1. 'lossless' (default — 100% bit/visual lossless):
        - Strip non-rendering bloat (/PieceInfo, /Thumb, /SpiderInfo, XMP /Metadata)
        - Decode /ASCII85Decode & /ASCIIHexDecode -> /FlateDecode
        - Compress uncompressed content/font/data streams -> /FlateDecode
        - Re-deflate weak /FlateDecode streams (kept only if strictly smaller)
        - SHA-256 content-addressed indirect stream deduplication
        - Full reachability orphan garbage collection
        - PDF 1.5+ Object Streams (/ObjStm) & Cross-Reference Streams (/XRef)
     2. 'visually-lossless' (hybrid — images only, text & vectors 100% lossless):
        - Runs all lossless passes above + selectively optimizes oversized RGB/Gray
          raster /Image XObjects (>1600px or huge raw Flate bitmaps) to Q=0.84 JPEG,
          never rasterizing text, fonts, vectors, bookmarks, or annotations.

   Safety Guarantees:
     - Skips encrypted/password-protected PDFs safely.
     - Monotonic "Never Inflate" guard (keeps original if output >= input).
     - Re-parses output PDF to assert identical page count before returning.
   ============================================================================ */
(function (global) {
  'use strict';

  var PREFS_KEY = 'osiris_pdf_opt_prefs_v1';
  var DEFAULT_PREFS = {
    autoOptimize: true,
    preset: 'lossless' // 'lossless' | 'visually-lossless'
  };

  var MAX_IMAGE_EDGE = 1600;       // ~150-190 DPI for A4 pages
  var JPEG_QUALITY = 0.84;
  var MIN_RAW_IMG_BYTES = 120 * 1024;
  var MIN_JPEG_IMG_BYTES = 180 * 1024;
  var MIN_IMG_SAVING_RATIO = 0.85; // Keep re-encoded image only if >=15% smaller

  function loadPrefs() {
    try {
      var raw = global.localStorage.getItem(PREFS_KEY);
      if (!raw) return Object.assign({}, DEFAULT_PREFS);
      var parsed = JSON.parse(raw);
      return {
        autoOptimize: parsed && typeof parsed.autoOptimize === 'boolean' ? parsed.autoOptimize : DEFAULT_PREFS.autoOptimize,
        preset: parsed && (parsed.preset === 'lossless' || parsed.preset === 'visually-lossless') ? parsed.preset : DEFAULT_PREFS.preset
      };
    } catch (_) {
      return Object.assign({}, DEFAULT_PREFS);
    }
  }

  function savePrefs(patch) {
    var cur = loadPrefs();
    var next = {
      autoOptimize: typeof patch.autoOptimize === 'boolean' ? patch.autoOptimize : cur.autoOptimize,
      preset: (patch.preset === 'lossless' || patch.preset === 'visually-lossless') ? patch.preset : cur.preset
    };
    try {
      global.localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch (_) {}
    return next;
  }

  function yieldFrame() {
    return new Promise(function (resolve) { setTimeout(resolve, 0); });
  }

  function formatBytes(bytes, lang) {
    var b = Number(bytes) || 0;
    var isDe = String(lang || '').toUpperCase() === 'DE';
    if (b >= 1024 * 1024) return (b / (1024 * 1024)).toFixed(2) + (isDe ? ' MB' : ' Mo');
    if (b >= 1024) return (b / 1024).toFixed(1) + (isDe ? ' KB' : ' Ko');
    return b + (isDe ? ' B' : ' o');
  }

  /* ---------------- RFC 1950 zlib (PDF /FlateDecode) via CompressionStream ---------------- */

  function hasNativeZlib() {
    return typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  }

  async function zlibCompress(u8) {
    if (!hasNativeZlib()) return null;
    try {
      var stream = new Blob([u8]).stream().pipeThrough(new CompressionStream('deflate'));
      var buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch (_) {
      return null;
    }
  }

  async function zlibDecompress(u8) {
    if (!hasNativeZlib()) return null;
    try {
      var stream = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate'));
      var buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    } catch (_) {
      return null;
    }
  }

  /* ---------------- Pure-JS ASCII85 & ASCIIHex Decoders (ISO 32000 §7.4.2-3) ---------------- */

  function decodeASCIIHex(bytes) {
    var out = [];
    var hi = -1;
    for (var i = 0; i < bytes.length; i++) {
      var c = bytes[i];
      if (c === 0x3E) break; // '>' EOD
      if (c <= 0x20) continue; // whitespace
      var v = -1;
      if (c >= 0x30 && c <= 0x39) v = c - 0x30;
      else if (c >= 0x41 && c <= 0x46) v = c - 0x41 + 10;
      else if (c >= 0x61 && c <= 0x66) v = c - 0x61 + 10;
      else return null;
      if (hi === -1) {
        hi = v;
      } else {
        out.push((hi << 4) | v);
        hi = -1;
      }
    }
    if (hi !== -1) out.push(hi << 4);
    return new Uint8Array(out);
  }

  function decodeASCII85(bytes) {
    var out = [];
    var tuple = [0, 0, 0, 0, 0];
    var count = 0;
    for (var i = 0; i < bytes.length; i++) {
      var c = bytes[i];
      if (c <= 0x20) continue; // whitespace
      if (c === 0x7E) { // '~>' EOD
        if (i + 1 < bytes.length && bytes[i + 1] === 0x3E) break;
        return null;
      }
      if (c === 0x7A) { // 'z' -> four zero bytes
        if (count !== 0) return null;
        out.push(0, 0, 0, 0);
        continue;
      }
      if (c < 0x21 || c > 0x75) return null;
      tuple[count++] = c - 0x21;
      if (count === 5) {
        var val = (((tuple[0] * 85 + tuple[1]) * 85 + tuple[2]) * 85 + tuple[3]) * 85 + tuple[4];
        if (val > 0xFFFFFFFF) return null;
        out.push((val >>> 24) & 0xFF, (val >>> 16) & 0xFF, (val >>> 8) & 0xFF, val & 0xFF);
        count = 0;
      }
    }
    if (count === 1) return null;
    if (count > 1) {
      for (var p = count; p < 5; p++) tuple[p] = 84; // pad with 'u' (84)
      var pval = (((tuple[0] * 85 + tuple[1]) * 85 + tuple[2]) * 85 + tuple[3]) * 85 + tuple[4];
      var nBytes = count - 1;
      if (nBytes >= 1) out.push((pval >>> 24) & 0xFF);
      if (nBytes >= 2) out.push((pval >>> 16) & 0xFF);
      if (nBytes >= 3) out.push((pval >>> 8) & 0xFF);
    }
    return new Uint8Array(out);
  }

  /* ---------------- SHA-256 Hashing for Stream Deduplication ---------------- */

  async function sha256Hex(u8) {
    if (global.crypto && crypto.subtle) {
      try {
        var hashBuf = await crypto.subtle.digest('SHA-256', u8);
        var arr = new Uint8Array(hashBuf);
        var hex = '';
        for (var i = 0; i < arr.length; i++) {
          hex += arr[i].toString(16).padStart(2, '0');
        }
        return hex;
      } catch (_) {}
    }
    // Lightweight fallback FNV-1a 64-bit-ish pair if crypto.subtle unavailable (file://)
    var h1 = 0x811c9dc5, h2 = 0x9e3779b9;
    for (var j = 0; j < u8.length; j++) {
      h1 ^= u8[j];
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= u8[j] + (j & 0xFF);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16) + '_' + (h2 >>> 0).toString(16) + '_' + u8.length;
  }

  /* ---------------- pdf-lib Object Helpers ---------------- */

  function getFilterNames(dict, context, PDFLib) {
    var raw = dict.get(PDFLib.PDFName.of('Filter'));
    if (!raw) return [];
    var resolved = context.lookup(raw);
    if (resolved instanceof PDFLib.PDFName) {
      return [resolved.decodeText()];
    }
    if (resolved instanceof PDFLib.PDFArray) {
      var names = [];
      for (var i = 0; i < resolved.size(); i++) {
        var item = context.lookup(resolved.get(i));
        if (item instanceof PDFLib.PDFName) names.push(item.decodeText());
        else return null; // unknown filter element
      }
      return names;
    }
    return null;
  }

  function getNameVal(dict, keyName, context, PDFLib) {
    var raw = dict.get(PDFLib.PDFName.of(keyName));
    if (!raw) return '';
    var res = context.lookup(raw);
    return (res instanceof PDFLib.PDFName) ? res.decodeText() : '';
  }

  function getNumVal(dict, keyName, context, PDFLib) {
    var raw = dict.get(PDFLib.PDFName.of(keyName));
    if (!raw) return null;
    var res = context.lookup(raw);
    return (res instanceof PDFLib.PDFNumber) ? res.asNumber() : null;
  }

  function dictCanonicalMeta(dict, PDFLib) {
    var entries = dict.entries();
    var parts = [];
    for (var i = 0; i < entries.length; i++) {
      var k = entries[i][0].toString();
      if (k === '/Length') continue;
      var v = entries[i][1];
      parts.push(k + '=' + (v ? v.toString() : 'null'));
    }
    parts.sort();
    return parts.join(';');
  }

  function isStreamObj(obj, PDFLib) {
    if (!obj) return false;
    if (obj instanceof PDFLib.PDFRawStream) return true;
    if (PDFLib.PDFStream && obj instanceof PDFLib.PDFStream) return true;
    return false;
  }

  function resolveImageColorSpace(dict, context, PDFLib) {
    var raw = dict.get(PDFLib.PDFName.of('ColorSpace'));
    if (!raw) return null;
    var cs = context.lookup(raw);
    if (cs instanceof PDFLib.PDFName) {
      var name = cs.decodeText();
      if (name === 'DeviceRGB') return { comps: 3, kind: 'DeviceRGB' };
      if (name === 'DeviceGray') return { comps: 1, kind: 'DeviceGray' };
      return null;
    }
    if (cs instanceof PDFLib.PDFArray && cs.size() >= 2) {
      var tag = context.lookup(cs.get(0));
      if (tag instanceof PDFLib.PDFName && tag.decodeText() === 'ICCBased') {
        var prof = context.lookup(cs.get(1));
        if (isStreamObj(prof, PDFLib) && prof.dict) {
          var n = getNumVal(prof.dict, 'N', context, PDFLib);
          if (n === 3) return { comps: 3, kind: 'ICCBasedRGB' };
          if (n === 1) return { comps: 1, kind: 'ICCBasedGray' };
        }
      }
    }
    return null;
  }

  function getFlatePredictor(dict, context, PDFLib) {
    var raw = dict.get(PDFLib.PDFName.of('DecodeParms'));
    if (!raw) return 1;
    var dp = context.lookup(raw);
    if (dp instanceof PDFLib.PDFArray && dp.size() > 0) {
      dp = context.lookup(dp.get(0));
    }
    if (dp instanceof PDFLib.PDFDict) {
      var pred = getNumVal(dp, 'Predictor', context, PDFLib);
      return pred === null ? 1 : pred;
    }
    return 1;
  }

  function unwrapSecondDecodeParm(dict, context, PDFLib) {
    var key = PDFLib.PDFName.of('DecodeParms');
    var raw = dict.get(key);
    if (!raw) return;
    var dp = context.lookup(raw);
    if (dp instanceof PDFLib.PDFArray) {
      if (dp.size() >= 2) {
        var second = dp.get(1);
        var resolved = context.lookup(second);
        if (!resolved || (PDFLib.PDFNull && resolved === PDFLib.PDFNull) || String(resolved) === 'null') {
          dict.delete(key);
        } else {
          dict.set(key, second);
        }
      } else {
        dict.delete(key);
      }
    }
  }

  function replaceStreamData(ref, oldStream, newBytes, newFilterName, context, PDFLib, deleteDecodeParms) {
    var dict = oldStream.dict;
    if (newFilterName) {
      dict.set(PDFLib.PDFName.of('Filter'), PDFLib.PDFName.of(newFilterName));
    } else {
      dict.delete(PDFLib.PDFName.of('Filter'));
    }
    if (deleteDecodeParms) {
      dict.delete(PDFLib.PDFName.of('DecodeParms'));
    }
    dict.set(PDFLib.PDFName.of('Length'), PDFLib.PDFNumber.of(newBytes.length));
    var replacement = PDFLib.PDFRawStream.of(dict, newBytes);
    context.assign(ref, replacement);
  }

  /* ---------------- Pass 1: Strip Adobe Non-Rendering Bloat ---------------- */

  function passStripMetadataBloat(pdfDoc, PDFLib) {
    var stripped = 0;
    var context = pdfDoc.context;
    var catalog = pdfDoc.catalog;

    // Strip catalog-level XMP Metadata, SpiderInfo, PieceInfo (preserve /Info Title & Author!)
    var catDrop = ['Metadata', 'PieceInfo', 'SpiderInfo'];
    catDrop.forEach(function (k) {
      var nm = PDFLib.PDFName.of(k);
      if (catalog.has(nm)) {
        catalog.delete(nm);
        stripped++;
      }
    });

    // Walk all indirect dictionaries: strip /PieceInfo, /Thumb (embedded page thumbs), /Metadata
    var pairs = context.enumerateIndirectObjects();
    var nmPiece = PDFLib.PDFName.of('PieceInfo');
    var nmThumb = PDFLib.PDFName.of('Thumb');
    var nmMeta = PDFLib.PDFName.of('Metadata');
    var nmType = PDFLib.PDFName.of('Type');

    for (var i = 0; i < pairs.length; i++) {
      var obj = pairs[i][1];
      var dict = (obj instanceof PDFLib.PDFDict) ? obj : (isStreamObj(obj, PDFLib) ? obj.dict : null);
      if (!dict) continue;
      if (dict.has(nmPiece)) { dict.delete(nmPiece); stripped++; }
      if (dict.has(nmThumb)) { dict.delete(nmThumb); stripped++; }
      var tObj = dict.get(nmType);
      if (dict.has(nmMeta) && (!tObj || tObj.toString() !== '/Metadata')) {
        dict.delete(nmMeta);
        stripped++;
      }
    }
    return stripped;
  }

  /* ---------------- Pass 2: Lossless Stream Re-Compression ---------------- */

  var SKIP_CODECS = {
    DCTDecode: true,
    JPXDecode: true,
    JBIG2Decode: true,
    CCITTFaxDecode: true,
    Crypt: true
  };

  async function passOptimizeStreamsLossless(pdfDoc, PDFLib, onProgress) {
    var context = pdfDoc.context;
    var pairs = context.enumerateIndirectObjects();
    var optimizedCount = 0;
    var bytesSaved = 0;
    var canZlib = hasNativeZlib();

    for (var i = 0; i < pairs.length; i++) {
      if (i % 40 === 0) {
        await yieldFrame();
        if (onProgress) onProgress('streams', i, pairs.length);
      }
      var ref = pairs[i][0];
      var obj = pairs[i][1];
      if (!(obj instanceof PDFLib.PDFRawStream)) continue;

      var dict = obj.dict;
      var typeName = getNameVal(dict, 'Type', context, PDFLib);
      if (typeName === 'ObjStm' || typeName === 'XRef' || typeName === 'Metadata') continue;

      var filters = getFilterNames(dict, context, PDFLib);
      if (filters === null) continue;

      // Skip already-compressed image/crypt codecs
      var skip = false;
      for (var f = 0; f < filters.length; f++) {
        if (SKIP_CODECS[filters[f]]) { skip = true; break; }
      }
      if (skip) continue;

      var raw = obj.contents;
      if (!raw || raw.length < 32) continue;

      // Case A: [/ASCII85Decode, /FlateDecode] or [/ASCIIHexDecode, /FlateDecode]
      if (filters.length === 2 && filters[1] === 'FlateDecode' &&
          (filters[0] === 'ASCII85Decode' || filters[0] === 'ASCIIHexDecode')) {
        var decoded = filters[0] === 'ASCII85Decode' ? decodeASCII85(raw) : decodeASCIIHex(raw);
        if (decoded && decoded.length > 0 && decoded.length < raw.length) {
          // Optionally try re-deflating decoded bytes too if no DecodeParms
          var finalBytes = decoded;
          if (canZlib && !dict.has(PDFLib.PDFName.of('DecodeParms'))) {
            var plainA = await zlibDecompress(decoded);
            if (plainA) {
              var reA = await zlibCompress(plainA);
              if (reA && reA.length < finalBytes.length) finalBytes = reA;
            }
          }
          bytesSaved += (raw.length - finalBytes.length);
          unwrapSecondDecodeParm(dict, context, PDFLib);
          replaceStreamData(ref, obj, finalBytes, 'FlateDecode', context, PDFLib, false);
          optimizedCount++;
        }
        continue;
      }

      // Case B: Single /ASCII85Decode or /ASCIIHexDecode -> decode + Flate
      if (filters.length === 1 && (filters[0] === 'ASCII85Decode' || filters[0] === 'ASCIIHexDecode')) {
        var bin = filters[0] === 'ASCII85Decode' ? decodeASCII85(raw) : decodeASCIIHex(raw);
        if (bin && bin.length > 0 && canZlib) {
          var flated = await zlibCompress(bin);
          if (flated && flated.length + 16 < raw.length) {
            bytesSaved += (raw.length - flated.length);
            replaceStreamData(ref, obj, flated, 'FlateDecode', context, PDFLib, true);
            optimizedCount++;
          }
        }
        continue;
      }

      // Case C: Uncompressed stream (filters.length === 0) -> FlateDecode
      if (filters.length === 0 && canZlib && raw.length >= 64) {
        var comp = await zlibCompress(raw);
        if (comp && comp.length + 20 < raw.length) {
          bytesSaved += (raw.length - comp.length);
          replaceStreamData(ref, obj, comp, 'FlateDecode', context, PDFLib, false);
          optimizedCount++;
        }
        continue;
      }

      // Case D: Existing /FlateDecode stream -> re-deflate and keep strictly smaller
      if (filters.length === 1 && filters[0] === 'FlateDecode' && canZlib && raw.length >= 256 && raw.length <= 6 * 1024 * 1024) {
        var decomp = await zlibDecompress(raw);
        if (decomp && decomp.length > 0) {
          var recomp = await zlibCompress(decomp);
          if (recomp && recomp.length < raw.length - 8) {
            bytesSaved += (raw.length - recomp.length);
            replaceStreamData(ref, obj, recomp, 'FlateDecode', context, PDFLib, false);
            optimizedCount++;
          }
        }
      }
    }

    return { optimizedCount: optimizedCount, bytesSaved: bytesSaved };
  }

  /* ---------------- Pass 3: Optional Visually-Lossless Raster Image Pass ---------------- */

  async function reencodeImageToJpeg(imgBitmap, maxEdge, quality) {
    var w = imgBitmap.width;
    var h = imgBitmap.height;
    var scale = Math.min(1, maxEdge / Math.max(w, h));
    var nw = Math.max(1, Math.round(w * scale));
    var nh = Math.max(1, Math.round(h * scale));

    var canvas = document.createElement('canvas');
    canvas.width = nw;
    canvas.height = nh;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, nw, nh);
    ctx.drawImage(imgBitmap, 0, 0, nw, nh);

    var blob = await new Promise(function (resolve) {
      canvas.toBlob(resolve, 'image/jpeg', quality);
    });
    if (!blob) return null;
    var ab = await blob.arrayBuffer();
    return { bytes: new Uint8Array(ab), width: nw, height: nh };
  }

  async function reencodeRawPixelsToJpeg(rawPixels, w, h, comps, maxEdge, quality) {
    var expected = w * h * comps;
    if (rawPixels.length < expected) return null;
    var srcCanvas = document.createElement('canvas');
    srcCanvas.width = w;
    srcCanvas.height = h;
    var sctx = srcCanvas.getContext('2d');
    var imgData = sctx.createImageData(w, h);
    var dst = imgData.data;

    if (comps === 3) {
      for (var p = 0, q = 0; p < expected; p += 3, q += 4) {
        dst[q] = rawPixels[p];
        dst[q + 1] = rawPixels[p + 1];
        dst[q + 2] = rawPixels[p + 2];
        dst[q + 3] = 255;
      }
    } else if (comps === 1) {
      for (var p1 = 0, q1 = 0; p1 < expected; p1++, q1 += 4) {
        var g = rawPixels[p1];
        dst[q1] = g; dst[q1 + 1] = g; dst[q1 + 2] = g; dst[q1 + 3] = 255;
      }
    } else {
      return null;
    }
    sctx.putImageData(imgData, 0, 0);

    var scale = Math.min(1, maxEdge / Math.max(w, h));
    var nw = Math.max(1, Math.round(w * scale));
    var nh = Math.max(1, Math.round(h * scale));
    var outCanvas = srcCanvas;
    if (nw !== w || nh !== h) {
      outCanvas = document.createElement('canvas');
      outCanvas.width = nw;
      outCanvas.height = nh;
      outCanvas.getContext('2d').drawImage(srcCanvas, 0, 0, nw, nh);
    }

    var blob = await new Promise(function (resolve) {
      outCanvas.toBlob(resolve, 'image/jpeg', quality);
    });
    if (!blob) return null;
    var ab = await blob.arrayBuffer();
    return { bytes: new Uint8Array(ab), width: nw, height: nh };
  }

  async function passOptimizeImagesVisuallyLossless(pdfDoc, PDFLib, onProgress) {
    if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
      return { imagesOptimized: 0, bytesSaved: 0 };
    }
    var context = pdfDoc.context;
    var pairs = context.enumerateIndirectObjects();
    var imagesOptimized = 0;
    var bytesSaved = 0;

    for (var i = 0; i < pairs.length; i++) {
      if (i % 15 === 0) {
        await yieldFrame();
        if (onProgress) onProgress('images', i, pairs.length);
      }
      var ref = pairs[i][0];
      var obj = pairs[i][1];
      if (!(obj instanceof PDFLib.PDFRawStream)) continue;

      var dict = obj.dict;
      if (getNameVal(dict, 'Subtype', context, PDFLib) !== 'Image') continue;
      // Preserve transparency masks, stencils, custom /Decode transforms, CMYK/Indexed color spaces
      if (dict.has(PDFLib.PDFName.of('SMask')) || dict.has(PDFLib.PDFName.of('Mask')) ||
          dict.has(PDFLib.PDFName.of('ImageMask')) || dict.has(PDFLib.PDFName.of('Decode'))) continue;
      var csInfo = resolveImageColorSpace(dict, context, PDFLib);
      if (!csInfo) continue;
      var bpc = getNumVal(dict, 'BitsPerComponent', context, PDFLib);
      if (bpc !== 8) continue;

      var w = getNumVal(dict, 'Width', context, PDFLib);
      var h = getNumVal(dict, 'Height', context, PDFLib);
      if (!w || !h || w < 64 || h < 64 || w * h > 36000000) continue;

      var filters = getFilterNames(dict, context, PDFLib);
      if (!filters) continue;
      var raw = obj.contents;
      if (!raw) continue;

      var result = null;
      // 1) Oversized JPEG (/DCTDecode)
      if (filters.length === 1 && filters[0] === 'DCTDecode' && raw.length >= MIN_JPEG_IMG_BYTES) {
        try {
          var bmp = await createImageBitmap(new Blob([raw], { type: 'image/jpeg' }));
          result = await reencodeImageToJpeg(bmp, MAX_IMAGE_EDGE, JPEG_QUALITY);
          if (bmp.close) bmp.close();
        } catch (_) {}
      }
      // 2) Huge raw or FlateDecode bitmap without Predictor > 1 (e.g. 1.7MB uncompressed photo!)
      else if ((filters.length === 0 || (filters.length === 1 && filters[0] === 'FlateDecode')) &&
               raw.length >= MIN_RAW_IMG_BYTES &&
               getFlatePredictor(dict, context, PDFLib) === 1) {
        try {
          var pixels = filters.length === 0 ? raw : await zlibDecompress(raw);
          if (pixels) {
            result = await reencodeRawPixelsToJpeg(pixels, w, h, csInfo.comps, MAX_IMAGE_EDGE, JPEG_QUALITY);
          }
        } catch (_) {}
      }

      if (result && result.bytes && result.bytes.length < raw.length * MIN_IMG_SAVING_RATIO) {
        bytesSaved += (raw.length - result.bytes.length);
        dict.set(PDFLib.PDFName.of('Width'), PDFLib.PDFNumber.of(result.width));
        dict.set(PDFLib.PDFName.of('Height'), PDFLib.PDFNumber.of(result.height));
        dict.set(PDFLib.PDFName.of('ColorSpace'), PDFLib.PDFName.of('DeviceRGB'));
        dict.set(PDFLib.PDFName.of('BitsPerComponent'), PDFLib.PDFNumber.of(8));
        dict.delete(PDFLib.PDFName.of('Decode'));
        replaceStreamData(ref, obj, result.bytes, 'DCTDecode', context, PDFLib, true);
        imagesOptimized++;
      }
    }

    return { imagesOptimized: imagesOptimized, bytesSaved: bytesSaved };
  }

  /* ---------------- Pass 4: SHA-256 Content-Addressed Stream Deduplication ---------------- */

  async function passDeduplicateStreams(pdfDoc, PDFLib) {
    var context = pdfDoc.context;
    var pairs = context.enumerateIndirectObjects();
    var seen = new Map(); // signature -> canonical PDFRef
    var remap = new Map(); // duplicate ref.toString() -> canonical PDFRef
    var dupRefs = [];

    for (var i = 0; i < pairs.length; i++) {
      if (i % 60 === 0) await yieldFrame();
      var ref = pairs[i][0];
      var obj = pairs[i][1];
      if (!(obj instanceof PDFLib.PDFRawStream)) continue;
      var tName = getNameVal(obj.dict, 'Type', context, PDFLib);
      if (tName === 'ObjStm' || tName === 'XRef') continue;
      if (!obj.contents || obj.contents.length < 64) continue;

      var hash = await sha256Hex(obj.contents);
      var sig = hash + '|' + obj.contents.length + '|' + dictCanonicalMeta(obj.dict, PDFLib);
      if (seen.has(sig)) {
        remap.set(ref.toString(), seen.get(sig));
        dupRefs.push(ref);
      } else {
        seen.set(sig, ref);
      }
    }

    if (dupRefs.length === 0) return 0;

    function rewriteObj(val) {
      if (val instanceof PDFLib.PDFRef) {
        return remap.get(val.toString()) || val;
      }
      if (val instanceof PDFLib.PDFArray) {
        for (var a = 0; a < val.size(); a++) {
          var el = val.get(a);
          if (el instanceof PDFLib.PDFRef) {
            var rep = remap.get(el.toString());
            if (rep) val.set(a, rep);
          } else {
            rewriteObj(el);
          }
        }
      } else if (val instanceof PDFLib.PDFDict) {
        var ents = val.entries();
        for (var d = 0; d < ents.length; d++) {
          var k = ents[d][0];
          var v = ents[d][1];
          if (v instanceof PDFLib.PDFRef) {
            var repD = remap.get(v.toString());
            if (repD) val.set(k, repD);
          } else {
            rewriteObj(v);
          }
        }
      } else if (isStreamObj(val, PDFLib)) {
        rewriteObj(val.dict);
      }
      return val;
    }

    for (var j = 0; j < pairs.length; j++) {
      var r = pairs[j][0];
      if (remap.has(r.toString())) continue;
      rewriteObj(pairs[j][1]);
    }

    for (var k = 0; k < dupRefs.length; k++) {
      try { context.delete(dupRefs[k]); } catch (_) {}
    }
    return dupRefs.length;
  }

  /* ---------------- Pass 5: Reachability Orphan Garbage Collection ---------------- */

  function passGarbageCollectOrphans(pdfDoc, PDFLib) {
    var context = pdfDoc.context;
    var reachable = new Set();
    var queue = [];

    function enqueue(val) {
      if (!val) return;
      if (val instanceof PDFLib.PDFRef) {
        var key = val.toString();
        if (!reachable.has(key)) {
          reachable.add(key);
          queue.push(val);
        }
      } else if (val instanceof PDFLib.PDFArray) {
        for (var i = 0; i < val.size(); i++) enqueue(val.get(i));
      } else if (val instanceof PDFLib.PDFDict) {
        var ents = val.entries();
        for (var j = 0; j < ents.length; j++) enqueue(ents[j][1]);
      } else if (isStreamObj(val, PDFLib)) {
        enqueue(val.dict);
      }
    }

    var ti = context.trailerInfo || {};
    enqueue(ti.Root);
    enqueue(ti.Info);
    enqueue(ti.Encrypt);

    while (queue.length > 0) {
      var ref = queue.pop();
      var obj = context.lookup(ref);
      if (obj) enqueue(obj);
    }

    if (reachable.size === 0) return 0; // safety guard: never delete everything

    var pairs = context.enumerateIndirectObjects();
    var removed = 0;
    for (var p = 0; p < pairs.length; p++) {
      var curRef = pairs[p][0];
      if (!reachable.has(curRef.toString())) {
        try {
          context.delete(curRef);
          removed++;
        } catch (_) {}
      }
    }
    return removed;
  }

  /* ---------------- Public Optimize Entry Point ---------------- */

  async function optimizePdfBytes(inputBuffer, options) {
    var opts = options || {};
    var preset = opts.preset || loadPrefs().preset || 'lossless';
    var onProgress = typeof opts.onProgress === 'function' ? opts.onProgress : null;
    var origBytes = inputBuffer instanceof Uint8Array ? inputBuffer : new Uint8Array(inputBuffer);
    var origSize = origBytes.byteLength;
    var t0 = performance.now ? performance.now() : Date.now();

    var PDFLib = global.PDFLib;
    if (!PDFLib || !PDFLib.PDFDocument) {
      return {
        bytes: origBytes,
        originalBytes: origSize,
        optimizedBytes: origSize,
        savedBytes: 0,
        savedPct: 0,
        skipped: true,
        reason: 'pdflib_unavailable'
      };
    }

    // Quick PDF header sanity check (%PDF-)
    if (origSize < 16 || origBytes[0] !== 0x25 || origBytes[1] !== 0x50 || origBytes[2] !== 0x44 || origBytes[3] !== 0x46) {
      return {
        bytes: origBytes,
        originalBytes: origSize,
        optimizedBytes: origSize,
        savedBytes: 0,
        savedPct: 0,
        skipped: true,
        reason: 'not_pdf'
      };
    }

    var pdfDoc;
    try {
      pdfDoc = await PDFLib.PDFDocument.load(origBytes, {
        updateMetadata: false,
        ignoreEncryption: false
      });
    } catch (loadErr) {
      var msg = String(loadErr && loadErr.message || '');
      return {
        bytes: origBytes,
        originalBytes: origSize,
        optimizedBytes: origSize,
        savedBytes: 0,
        savedPct: 0,
        skipped: true,
        reason: /encrypt/i.test(msg) ? 'encrypted' : 'parse_error',
        error: msg
      };
    }

    var origPageCount = pdfDoc.getPageCount();
    var stats = {
      preset: preset,
      pages: origPageCount,
      bloatRemoved: 0,
      streamsOptimized: 0,
      imagesOptimized: 0,
      duplicatesMerged: 0,
      orphansRemoved: 0
    };

    try {
      if (onProgress) onProgress('bloat', 0, 1);
      stats.bloatRemoved = passStripMetadataBloat(pdfDoc, PDFLib);
      await yieldFrame();

      var sRes = await passOptimizeStreamsLossless(pdfDoc, PDFLib, onProgress);
      stats.streamsOptimized = sRes.optimizedCount;

      if (preset === 'visually-lossless') {
        var iRes = await passOptimizeImagesVisuallyLossless(pdfDoc, PDFLib, onProgress);
        stats.imagesOptimized = iRes.imagesOptimized;
      }

      if (onProgress) onProgress('dedupe', 0, 1);
      stats.duplicatesMerged = await passDeduplicateStreams(pdfDoc, PDFLib);
      await yieldFrame();

      if (onProgress) onProgress('gc', 0, 1);
      stats.orphansRemoved = passGarbageCollectOrphans(pdfDoc, PDFLib);
      await yieldFrame();

      if (onProgress) onProgress('save', 0, 1);
      var outBytes = await pdfDoc.save({
        useObjectStreams: true,
        addDefaultPage: false,
        objectsPerTick: 100
      });

      // Pass 7: Monotonic Never-Inflate & Structural Integrity Guard
      if (!outBytes || outBytes.byteLength >= origSize) {
        return {
          bytes: origBytes,
          originalBytes: origSize,
          optimizedBytes: origSize,
          savedBytes: 0,
          savedPct: 0,
          skipped: false,
          keptOriginal: true,
          stats: stats,
          elapsedMs: Math.round((performance.now ? performance.now() : Date.now()) - t0)
        };
      }

      // Verify output PDF reloads cleanly with exact same page count
      var verifyDoc = await PDFLib.PDFDocument.load(outBytes, { updateMetadata: false });
      if (verifyDoc.getPageCount() !== origPageCount) {
        throw new Error('Page count mismatch after optimization');
      }

      var saved = origSize - outBytes.byteLength;
      return {
        bytes: outBytes,
        originalBytes: origSize,
        optimizedBytes: outBytes.byteLength,
        savedBytes: saved,
        savedPct: +((saved / origSize) * 100).toFixed(1),
        skipped: false,
        keptOriginal: false,
        stats: stats,
        elapsedMs: Math.round((performance.now ? performance.now() : Date.now()) - t0)
      };
    } catch (optErr) {
      return {
        bytes: origBytes,
        originalBytes: origSize,
        optimizedBytes: origSize,
        savedBytes: 0,
        savedPct: 0,
        skipped: true,
        reason: 'optimize_error',
        error: String(optErr && optErr.message || optErr)
      };
    }
  }

  async function optimizePdfBlob(blob, options) {
    if (!blob) return { blob: blob, originalBytes: 0, optimizedBytes: 0, savedBytes: 0, savedPct: 0, skipped: true };
    var ab = await blob.arrayBuffer();
    var res = await optimizePdfBytes(ab, options);
    if (res.skipped || res.keptOriginal) {
      res.blob = blob;
      return res;
    }
    var outBlob = new Blob([res.bytes], { type: 'application/pdf' });
    if (blob.name) {
      try { outBlob.name = blob.name; } catch (_) {}
    }
    res.blob = outBlob;
    return res;
  }

  global.OsirisPdfOptimizer = {
    loadPrefs: loadPrefs,
    savePrefs: savePrefs,
    formatBytes: formatBytes,
    optimizePdfBytes: optimizePdfBytes,
    optimizePdfBlob: optimizePdfBlob
  };
})(typeof window !== 'undefined' ? window : this);
