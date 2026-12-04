// Fichiers de l'appli : réseau d'abord, en revalidant toujours auprès du serveur (pas de copie HTTP périmée),
// cache si hors connexion. index.html charge style.css?v=… et app.js?v=… : tools/bump-version.sh change ce numéro.
// Bibliothèques, polices et tuiles : cache d'abord. Changer CACHE_NAME seulement si la liste ci-dessous change.
const CACHE_NAME = 'trip-book-v7'; // v7 : bibliothèques avec contrôle d'intégrité (SRI), recopiées en mode CORS
const STATIC_ASSETS = [
  './', './index.html', './manifest.json',
  './icons/icon.svg', './icons/icon-192.png',
  'https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css',
  'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js',
  'https://unpkg.com/@maplibre/maplibre-gl-leaflet@0.1.3/leaflet-maplibre-gl.js'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(STATIC_ASSETS)).then(() => self.skipWaiting()));
});

// Le site marl75.github.io est partagé entre plusieurs applis : on ne supprime que nos propres caches (préfixe trip-book-)
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('trip-book-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const NEVER_CACHE = ['firestore.googleapis.com', 'www.googleapis.com', 'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com', 'nominatim.openstreetmap.org', 'commons.wikimedia.org'];
// Tuiles OpenStreetMap : laissées au cache HTTP du navigateur (règles d'usage OSM)
NEVER_CACHE.push('tile.openstreetmap.org');

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (NEVER_CACHE.includes(url.hostname) || url.pathname.startsWith('/__/auth')) return;

  if (url.origin === self.location.origin) {
    event.respondWith(
      // Les pages passent par un paramètre unique : le CDN de GitHub Pages garde sinon l'ancienne page jusqu'à 10 min
      fetch(new Request(req.mode === 'navigate' ? req.url.split('#')[0] + (url.search ? '&' : '?') + '_sw=' + Date.now() : req.url,
        { cache: 'no-cache', credentials: 'same-origin' })).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: req.mode === 'navigate' })
        .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined)))
    );
    return;
  }

  // Photos Wikimedia et tuiles de carte : cache d'abord pour les revoir hors connexion
  event.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const ok = res.ok || (res.type === 'opaque' && ['script', 'style', 'font', 'image'].includes(req.destination));
      if (ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req, copy)); }
      return res;
    }))
  );
});
