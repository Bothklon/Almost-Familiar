/**
 * Service Worker — หน้าคุ้นนะ แต่... (Almost Familiar)
 * Network-first with offline cache fallback for same-origin static assets.
 * Never caches Supabase /auth/v1/ or /rest/v1/, GoatCounter, or non-GET requests.
 */

const CACHE_NAME = 'af-v1.2.1';
const CACHE_PREFIX = 'af-';

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './favicon.svg',
  './og-cover.png',
  './donate-qr.jpg',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon-180.png',
  './css/tokens.css',
  './css/layout.css',
  './css/horror-fx.css',
  './css/game-ui.css',
  './css/tape2.css',
  './src/main.js',
  './src/audio/synthAudio.js',
  './src/audio/tape2Audio.js',
  './src/cloud/cloudConfig.js',
  './src/cloud/cloudSave.js',
  './src/ui/cloudPwaView.js',
  './src/core/constants.js',
  './src/core/content.js',
  './src/core/prng.js',
  './src/core/state.js',
  './src/core/storage.js',
  './src/engine/dormSim.js',
  './src/engine/endless.js',
  './src/engine/gameMachine.js',
  './src/engine/horrorDirector.js',
  './src/engine/inspector.js',
  './src/engine/lines.js',
  './src/engine/monsterRush.js',
  './src/engine/queueGen.js',
  './src/engine/roommate.js',
  './src/engine/story.js',
  './src/engine/tutorial.js',
  './src/tape2/castPool.js',
  './src/tape2/ghostDirector.js',
  './src/tape2/horrorTricks.js',
  './src/tape2/ruleEngine.js',
  './src/tape2/shiftRunner.js',
  './src/tape2/stageRenderer.js',
  './src/tape2/state.js',
  './src/tape2/tutorial.js',
  './src/ui/boothView.js',
  './src/ui/deskView.js',
  './src/ui/dom.js',
  './src/ui/heroFloor1.js',
  './src/ui/heroFloor2.js',
  './src/ui/heroFloor3.js',
  './src/ui/heroFloor4.js',
  './src/ui/heroGuests.js',
  './src/ui/heroKit.js',
  './src/ui/heroMuek.js',
  './src/ui/heroNamwan.js',
  './src/ui/heroRiders.js',
  './src/ui/heroTape2.js',
  './src/ui/heroWit.js',
  './src/ui/inspectModal.js',
  './src/ui/monsterKit.js',
  './src/ui/monsters.js',
  './src/ui/morningView.js',
  './src/ui/sceneArt.js',
  './src/ui/spotlight.js',
  './src/ui/svgRig.js',
  './src/ui/tape2Ghosts.js',
  './src/ui/tape2SceneArt.js',
  './src/ui/tape2View.js',
  './src/ui/tapeLoop.js',
  './src/ui/trayView.js',
  './src/ui/walker.js',
  './src/ui/walkKit.js',
  './data/anomalies.json',
  './data/hero_art.json',
  './data/monster_qa_th.json',
  './data/morning_feed_th.json',
  './data/night0_script_th.json',
  './data/night_config.json',
  './data/roommates_th.json',
  './data/roster_th.json',
  './data/star_lines_th.json',
  './data/story_th.json',
  './data/tape2_dialogue_th.json',
  './data/tape_endless_th.json',
];

function isBypassRequest(request, url) {
  if (!request || request.method !== 'GET') return true;
  if (!url || url.origin !== self.location.origin) return true;
  const path = url.pathname.toLowerCase();
  if (path.includes('/auth/v1/') || path.includes('/rest/v1/')) return true;
  return false;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map(async (relUrl) => {
          try {
            const res = await fetch(new Request(relUrl, { cache: 'reload' }));
            if (res && res.ok) await cache.put(relUrl, res.clone());
          } catch {}
        })
      );
    }).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .catch(() => {})
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  let url;
  try { url = new URL(request.url); } catch { return; }
  if (isBypassRequest(request, url)) return;

  event.respondWith((async () => {
    try {
      const networkRes = await fetch(request);
      if (networkRes && networkRes.ok && networkRes.type === 'basic') {
        const clone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)).catch(() => {});
      }
      return networkRes;
    } catch {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(request) || await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const fallback = await cache.match('./index.html') || await cache.match('./');
        if (fallback) return fallback;
      }
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});
