/* Flash Bass - sw.js (service worker)
 * Caches the app so it works offline after the first visit (only when served over http/https).
 * IMPORTANT: when you add, rename or remove a file, update FILES below AND bump CACHE,
 * or phones will keep the old version. See docs/ARCHITECTURE.md.
 */
var CACHE = 'flashbass-v1.3.0';
var FILES = [
  './', './index.html', './manifest.webmanifest', './css/styles.css', './assets/icon.svg',
  './assets/icons/apple-touch-icon-180.png', './assets/icons/icon-192.png', './assets/icons/icon-512.png', './assets/icons/icon-maskable-512.png',
  './js/core/util.js', './js/core/theory.js', './js/core/storage.js', './js/core/audio.js', './js/core/svg.js', './js/core/diagrams.js', './js/core/art.js',
  './js/content/levels.js', './js/content/cards-basics.js', './js/content/cards-theory.js', './js/content/cards-history.js', './js/content/study.js',
  './js/quiz/generators.js', './js/quiz/builder.js', './js/quiz/engine.js',
  './js/modes/common.js', './js/modes/multiple-choice.js', './js/modes/ear-training.js', './js/modes/fill-blank.js',
  './js/modes/fretboard-tap.js', './js/modes/flashcards.js', './js/modes/matching.js',
  './js/screens/home.js', './js/screens/level.js', './js/screens/explore.js', './js/screens/library.js', './js/screens/glossary.js', './js/screens/transfer.js', './js/screens/settings.js',
  './js/app.js'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    // Only our own old caches: other apps on the same site (github.io) may have theirs.
    return Promise.all(keys.filter(function (k) { return k.indexOf('flashbass-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Network first (so updates show up), cache as fallback when offline.
// cache: 'no-cache' makes the browser re-check each file with the server instead of
// silently reusing its own HTTP cache, so edits always reach the phone.
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () { return caches.match(e.request); }));
});
