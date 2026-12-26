/**
 * sw.js  â€”  OSIRIS Lehrer-Portfolio Service Worker
 * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
 * Strategies:
 *   /icons/        â†’ Cache-First  (static, never change)
 *   /fonts/        â†’ Cache-First  (large, stable)
 *   /lib/          â†’ Cache-First  (versioned vendor libs)
 *   /screenshots/  â†’ Cache-First  (static)
 *   /js/core/      â†’ Stale-While-Revalidate  (updated regularly)
 *   /js/apps/      â†’ Stale-While-Revalidate
 *   /js/utils/     â†’ Stale-While-Revalidate
 *   /pages/        â†’ Stale-While-Revalidate  (always fresh, works offline)
 *   /shelves/      â†’ Stale-While-Revalidate
 *   offline.html   â†’ Pre-cached, served on any navigation failure
 *   AI API calls   â†’ Network-Only (never cache LLM responses)
 *
 * To bust all caches: bump CACHE_VERSION below.
 * â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
 */

const CACHE_VERSION = 'v55';
const CACHE_NAME    = `osiris-pwa-${CACHE_VERSION}`;

const AI_HOSTNAMES = [
  'gen.pollinations.ai',
  'text.pollinations.ai',
  'api.cerebras.ai',
  'api.groq.com',
  'generativelanguage.googleapis.com',
  'integrate.api.nvidia.com',
  'models.github.ai',
  'api.cloudflare.com',
  'openrouter.ai',
  'router.huggingface.co',
  'de.wiktionary.org',
  'en.wiktionary.org',
  'de.wikipedia.org',
  'www.wikidata.org',
  'www.openthesaurus.de',
  'translate.googleapis.com',
];

const PRECACHE_URLS = [

  './',
  './index.html',
  './offline.html',
  './manifest.json', 
  './data/LEHRERPORTFOLIO_Tutoriel_PWA_DE.pdf',
  './data/LEHRERPORTFOLIO_Tutoriel_PWA_FR.pdf',
  './data/covers/vorwaerts_3e.webp',
  './data/covers/vorwaerts_3e_guide.webp',
  './data/covers/textbuch_3e.webp',
  './data/covers/arbeitsheft_3e.webp',
  './data/covers/jd_allemand_4e.webp',
  './data/covers/jd_allemand_4e_guide.webp',
  './data/covers/allemand_2nd_dnk.webp',
  './data/covers/allemand_2nd_dnk_guide.webp',
  './data/covers/allemand_1ere_dnk.webp',
  './data/covers/allemand_1ere_dnk_guide.webp',
  './data/covers/tutoriel_pwa_fr.webp',
  './data/covers/tutoriel_pwa_de.webp',
  './db/manifest.json',
  './db/Dict_db.json',
  './db/default_fachwoerterbuch.json',
  './db/default_testbank.json',

  './pages/home.html',
  './pages/dashboard.html',
  './pages/test-generator.html',
  './pages/test-bank.html',
  './pages/wiki.html',
  './pages/library.html',
  './pages/edu-hub.html',
  './pages/woerterbuch.html',
  './pages/fachwoerterbuch.html',
  './pages/deutschland-radio.html',
  './pages/autobahn_racer.html',
  './pages/api-anleitung.html',
  './pages/portfolio-subpage.html',
  './pages/lehrskizze-editor.html',
  './pages/cahier-notes.html',
  './pages/appreciations-chart.html',

  './assets/library-bg.webp',
  './assets/wiki-globe.webp',
  './icons/cahier-notes.png',
  './icons/switch_fach.png',
  './icons/switch_woerterbuch.png',
  './icons/icon_deutschland_radio.svg',
  './icons/icon_autobahn_racer.svg',

  './js/smart_tutor.js',
  './js/core/deutschthek-sync.js',
  './js/core/portfolio-ocr.js',
  './js/core/cahier-sync.js',
  './js/core/osiris-core.js',
  './js/core/osiris-sync.js',
  './js/core/osiris-pdf-optimizer.js',
  './js/core/osiris-educore.js',
  './js/core/class-roster.js',
  './js/core/epub-pdf-extractor.js',
  './js/core/vault-crypto.js',
  './js/apps/wiki-app.js',
  './js/apps/dashboard-pointeur.js',

  './lib/chart/v4.5.1/chart.umd.min.js',
  './lib/qrcode/qrcode.min.js',
  './lib/qrcode/jsQR.min.js',
  './lib/peerjs/peerjs.min.js',
  './lib/tesseract/v5/tesseract.min.js',
  './lib/tesseract/v5/worker.min.js',
  './lib/sqljs/v1.10.3/sql-wasm.js',
  './lib/sqljs/v1.10.3/sql-wasm.wasm',
  './lib/htmldocx/v1/html-docx.js',
  './lib/pdf/v1/pdf.min.js',
  './lib/pdf/v1/pdf.worker.min.js',
  './lib/pdf/v1/pdf-lib.min.js',
  './lib/jszip/v1/jszip.min.js',
  './lib/mammoth/v1/mammoth.browser.js',

  './shelves/classique.html',
  './shelves/the_codex_collection.html',
  './shelves/the_dark_shelf.html',
  './shelves/the_lit_circle.html',
  './shelves/OSIRIS_PDF_READER.html',
];


self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {


        return Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            fetch(url)
              .then((res) => {
                if (res.ok) return cache.put(url, res);
              })
              .catch(() => { /* skip missing files during install */ })
          )
        );
      })
      .then(() => self.skipWaiting())
  );
});


self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.info(`[OSIRIS SW] Deleting old cache: ${name}`);
              return caches.delete(name);
            })
        )
      )
      .then(() => self.clients.claim())
  );
});


self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;

  if (url.origin !== self.location.origin || url.pathname.endsWith('official-catalog.json')) {
    return;
  }

  if (AI_HOSTNAMES.includes(url.hostname)) {

    return;
  }

  if (url.pathname.endsWith('/manifest.json')) {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }

  if (
    url.pathname.includes('/assets/')      ||
    url.pathname.includes('/data/covers/') ||
    url.pathname.includes('/lib/')         ||
    url.pathname.includes('/fonts/')       ||
    url.pathname.includes('/icons/')       ||
    url.pathname.includes('/db/')          ||
    url.pathname.includes('/screenshots/')
  ) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (
    url.pathname.includes('/pages/')      ||
    url.pathname.includes('/js/')         ||
    url.pathname.includes('/shelves/')    ||
    url.pathname === '/'                  ||
    url.pathname.endsWith('/index.html')  ||
    url.pathname.endsWith('/offline.html')
  ) {
    event.respondWith(staleWhileRevalidate(event));
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(navigationHandler(request));
    return;
  }

  event.respondWith(networkWithCacheFallback(request));
});


/** Cache-First: return cache instantly; fetch+update in background if miss */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const networkRes = await fetch(request);
    if (networkRes.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkRes.clone());
    }
    return networkRes;
  } catch {
    return new Response('Asset offline.', { status: 503 });
  }
}

/** Stale-While-Revalidate: return cache immediately, update cache async */
async function staleWhileRevalidate(event) {
  const request = event.request;
  const cache   = await caches.open(CACHE_NAME);
  const cached  = await cache.match(request);

  const fetchPromise = fetch(request)
    .then((networkRes) => {
      if (networkRes.ok) cache.put(request, networkRes.clone());
      return networkRes;
    })
    .catch(() => null);

  event.waitUntil(fetchPromise);

  return cached || await fetchPromise || offlineFallback();
}

/** Navigation handler with offline.html fallback */
async function navigationHandler(request) {
  try {
    const networkRes = await fetch(request);
    if (networkRes.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkRes.clone());
      return networkRes;
    }
  } catch { /* offline */ }

  const cached = await caches.match(request);
  if (cached) return cached;

  return offlineFallback();
}

/** Network with cache fallback */
async function networkWithCacheFallback(request) {
  try {
    const networkRes = await fetch(request);
    if (networkRes.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, networkRes.clone());
    }
    return networkRes;
  } catch {
    const cached = await caches.match(request);
    return cached || offlineFallback();
  }
}

/** Return the pre-cached offline page */
async function offlineFallback() {
  const offlineUrl = new URL('offline.html', self.location).href;
  const cached = await caches.match(offlineUrl);
  return cached || new Response(
    '<h1>Offline</h1><p>Die App ist offline und die Seite wurde noch nicht gecacht.</p>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' }, status: 503 }
  );
}
