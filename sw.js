/* 365 Jogos — service worker (network-first com fallback offline).
   O build troca bmy6xn692 por um identificador único: cada build novo limpa o cache antigo. */
'use strict';
const BUILD = 'bmy6xn692';
const GAMES = ["2027-01-04-buraco-voraz","2027-01-03-punbola","2027-01-02-horda-90","2027-01-01-arco-turbo","lab-05-zero","lab-04-fita","lab-03-nevoa","lab-02-mira","lab-01-furtivo","2026-12-27-piloto-multiplica"];
const CACHE = 'j365-' + BUILD;
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'favicon-32.png',
  'favicon.svg',
  'og-image.png',
  'privacidade.html',
  'feed/'
].concat(GAMES.slice(0, 7).map((s) => s + '/')).concat(GAMES.slice(0, 7).map((s) => s + '/cover.png'));

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('j365-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(req, { ignoreSearch: true });
        if (hit) return hit;
        if (req.mode === 'navigate') {
          const idx = await caches.match('index.html');
          if (idx) return idx;
        }
        return new Response('Sem conexão', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      })
  );
});
