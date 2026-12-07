// ============================================================
// Carnet de voyage / Travel Book
// Un voyage = vols, hébergements, transferts, notes + lieux épinglés,
// partagé avec d'autres personnes (accès complet en lecture/écriture).
// ============================================================

// Même projet Firebase que My Trips : un seul compte pour les deux applis.
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBHwzRBffLsMpMOarwlQL5O44vVCNXYyS0",
  authDomain: "mes-voyages-acea0.firebaseapp.com",
  projectId: "mes-voyages-acea0",
  storageBucket: "mes-voyages-acea0.firebasestorage.app",
  messagingSenderId: "427321810486",
  appId: "1:427321810486:web:15b2e48476b191dc598297"
};

const DEMO = new URLSearchParams(location.search).has('demo');
const NOMINATIM = 'https://nominatim.openstreetmap.org';
const COMMONS = 'https://commons.wikimedia.org/w/api.php';
// Fond de carte : OpenFreeMap (vectoriel, gratuit, sans clé), noms des lieux en anglais.
// Si MapLibre ou WebGL n'est pas disponible, repli sur les tuiles OpenStreetMap.
const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
const MAP_ATTR = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILES_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
const LABEL_EN = ['coalesce', ['get', 'name:en'], ['get', 'name_en'], ['get', 'name:latin'], ['get', 'name']];

let mapStylePromise = null;
function englishMapStyle() {
  mapStylePromise ||= fetch(MAP_STYLE_URL).then(r => r.json()).then(style => {
    for (const layer of style.layers) {
      const tf = layer.layout && layer.layout['text-field'];
      if (tf && JSON.stringify(tf).includes('name')) layer.layout['text-field'] = LABEL_EN;
    }
    // Liberty n'affiche pas les lignes de ferry : on les ajoute sous les libellés
    const firstLabel = style.layers.findIndex(l => l.type === 'symbol');
    style.layers.splice(firstLabel < 0 ? style.layers.length : firstLabel, 0, {
      id: 'ferry-routes', type: 'line', source: 'openmaptiles', 'source-layer': 'transportation', minzoom: 6,
      filter: ['==', ['get', 'class'], 'ferry'],
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': '#3F7CC4',
        'line-width': ['interpolate', ['linear'], ['zoom'], 6, 1, 10, 1.6, 14, 2.4],
        'line-dasharray': [2, 2],
        'line-opacity': 0.85
      }
    });
    return style;
  });
  return mapStylePromise;
}

function addBaseLayer(map) {
  const fallback = () => { if (map._mapPane) L.tileLayer(TILES, { attribution: TILES_ATTR, maxZoom: 19 }).addTo(map); };
  if (typeof L.maplibreGL !== 'function' || typeof maplibregl === 'undefined') return fallback();
  englishMapStyle().then(style => {
    if (!map._mapPane) return;
    try { L.maplibreGL({ style, attribution: MAP_ATTR }).addTo(map); } catch { fallback(); }
  }).catch(() => { mapStylePromise = null; fallback(); });
}
const MAX_MEMBERS = 10;

const CATEGORIES = ['food', 'cafe', 'beach', 'temple', 'nature', 'activity', 'market', 'other'];
const CAT_COLORS = { food: '#D9962B', cafe: '#A8642A', beach: '#1BA8A0', temple: '#2F6B4F', nature: '#6E9E3A', activity: '#E8613C', market: '#8E4A7A', other: '#6B7670' };
const KINDS = ['flight', 'stay', 'transfer', 'note'];
const KIND_SECTION = { flight: 'flights', stay: 'stays', transfer: 'transfers', note: 'notes' };
const TRANSFER_MODES = ['taxi', 'van', 'bus', 'train', 'ferry', 'car', 'other'];

// ---------- Icônes (tracés Tabler, licence MIT ; transports et hébergement : Lucide, licence ISC) ----------
const ICON_PATHS = {
  flight: 'M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2',
  stay: 'M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8 M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4 M12 4v6 M2 18h20',
  car: 'M21 8 l-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8 M7 14h.01 M17 14h.01 M5 10h14a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z M5 18v2 M19 18v2',
  bus: 'M4 6 2 7 M10 6h4 M22 7 l-2-1 M6 3h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2z M4 11h16 M8 15h.01 M16 15h.01 M6 19v2 M18 21v-2',
  train: 'M8 3.1V7a4 4 0 0 0 8 0V3.1 M9 15 l-1-1 M15 15 l1-1 M9 19c-2.8 0-5-2.2-5-5v-4a8 8 0 0 1 16 0v4c0 2.8-2.2 5-5 5Z M8 19 l-2 3 M16 19 l2 3',
  ferry: 'M12 2v2 M12 9.189V13 M19 12V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6 M19.38 19A11.6 11.6 0 0 0 21 13l-8.188-3.639a2 2 0 0 0-1.624 0L3 13.001a11.6 11.6 0 0 0 2.81 7.76 M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1',
  takeoff: 'M2 22h20 M6.36 17.4 4 17l-2-4 1.1-.55a2 2 0 0 1 1.8 0l.17.1a2 2 0 0 0 1.8 0L8 12 5 6l.9-.45a2 2 0 0 1 2.09.2l4.02 3a2 2 0 0 0 2.1.2l4.19-2.06a2.4 2.4 0 0 1 1.73-.17L21 7a1.4 1.4 0 0 1 .87 1.99l-.38.76c-.23.46-.6.84-1.07 1.08L7.58 17.2a2 2 0 0 1-1.22.18Z',
  landing: 'M2 22h20 M3.77 10.77 2 9l2-4.5 1.1.55c.55.28.9.84.9 1.45s.35 1.17.9 1.45L8 8.5l3-6 1.05.53a2 2 0 0 1 1.09 1.52l.72 5.4a2 2 0 0 0 1.09 1.52l4.4 2.2c.42.22.78.55 1.01.96l.6 1.03c.49.88-.06 1.98-1.06 2.1l-1.18.15c-.47.06-.95-.02-1.37-.24L4.29 11.15a2 2 0 0 1-.52-.38',
  taxi: 'M10 2h4 M21 8 l-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8 M7 14h.01 M17 14h.01 M5 10h14a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z M5 18v2 M19 18v2',
  van: 'M13 6v5a1 1 0 0 0 1 1h6.102a1 1 0 0 1 .712.298l.898.91a1 1 0 0 1 .288.702V17a1 1 0 0 1-1 1h-3 M5 18H3a1 1 0 0 1-1-1V8a2 2 0 0 1 2-2h12c1.1 0 2.1.8 2.4 1.8l1.176 4.2 M9 18h5 M14 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M5 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
  route: 'M9 5h8.5a1 1 0 0 1 0 7h-11a1 1 0 0 0 0 7H15 M15 19a3 3 0 1 0 6 0a3 3 0 1 0 -6 0 M3 5a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
  note: 'M5 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z M9 7l6 0 M9 11l6 0 M9 15l4 0',
  pin: 'M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0 M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z',
  camera: 'M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2 M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0',
  share: 'M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0 M16 19h6 M19 16v6 M6 21v-2a4 4 0 0 1 4 -4h4',
  back: 'M15 6l-6 6l6 6',
  plus: 'M12 5l0 14 M5 12l14 0',
  check: 'M5 12l5 5l10 -10',
  x: 'M18 6l-12 12 M6 6l12 12',
  edit: 'M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4 M13.5 6.5l4 4',
  copy: 'M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2',
  search: 'M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0 M21 21l-6 -6',
  link: 'M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6 M11 13l9 -9 M15 4h5v5',
  phone: 'M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2',
  photo: 'M15 8h.01 M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5 M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3',
  menu: 'M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0 M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0',
  list: 'M9 6l11 0 M9 12l11 0 M9 18l11 0 M5 6l0 .01 M5 12l0 .01 M5 18l0 .01',
  map: 'M3 7l6 -3l6 3l6 -3v13l-6 3l-6 -3l-6 3v-13 M9 4v13 M15 7v13',
  bag: 'M3 7m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z M8 7v-2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v2 M12 12l0 .01 M3 13a20 20 0 0 0 18 0',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0 M3.6 9h16.8 M3.6 15h16.8 M11.5 3a17 17 0 0 0 0 18 M12.5 3a17 17 0 0 1 0 18',
  logout: 'M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2 M9 12h12l-3 -3 M18 15l3 -3',
  trash: 'M4 7l16 0 M10 11l0 6 M14 11l0 6 M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12 M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3',
  food: 'M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12zm0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3',
  cafe: 'M3 14c.83 .642 2.077 1.017 3.5 1c1.423 .017 2.67 -.358 3.5 -1c.83 -.642 2.077 -1.017 3.5 -1c1.423 -.017 2.67 .358 3.5 1 M8 3a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2 M12 3a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2 M3 10h14v5a6 6 0 0 1 -6 6h-2a6 6 0 0 1 -6 -6v-5z M16.746 16.726a3 3 0 1 0 .252 -5.555',
  beach: 'M4 12a8 8 0 0 1 16 0z M12 12v6a2 2 0 0 0 4 0',
  temple: 'M3 21h18 M5 21v-8 M19 21v-8 M9 21v-8 M15 21v-8 M3 13h18 M12 3l-9 6h18z',
  nature: 'M5 21c.5 -4.5 2.5 -8 7 -10 M9 18c6.218 0 10.5 -3.288 11 -12v-2h-4.014c-9 0 -11.986 4 -12 9c0 1 0 3 2 5h3z',
  star: 'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z',
  activity: 'M15 5l0 2 M15 11l0 2 M15 17l0 2 M5 5h14a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-3a2 2 0 0 0 0 -4v-3a2 2 0 0 1 2 -2',
  market: 'M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z M9 11v-5a3 3 0 0 1 6 0v5',
};
ICON_PATHS.heart = 'M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572';
ICON_PATHS.calendar = 'M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z M16 3v4 M8 3v4 M4 11h16';
ICON_PATHS.other = ICON_PATHS.pin;
ICON_PATHS.transfer = ICON_PATHS.car;
const MODE_ICON = { taxi: 'taxi', van: 'van', car: 'car', bus: 'bus', train: 'train', ferry: 'ferry', other: 'route' };

function icon(name, size = 20, filled = false) {
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON_PATHS[name] || ICON_PATHS.pin}"/></svg>`;
}

// ---------- Utilitaires ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function safeUrl(u) {
  const s = String(u || '').trim();
  return /^https?:\/\//i.test(s) ? s : '';
}
function safeImg(u) {
  const s = String(u || '');
  return /^(https:\/\/|data:image\/)/i.test(s) || (DEMO && /^demo\/[\w-]+\.jpg$/.test(s)) ? s : '';
}
function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }

function fmtDate(iso, opts = { weekday: 'short', day: 'numeric', month: 'short' }) {
  const v = Logic.dayValue(iso);
  if (v === null) return '';
  const s = new Intl.DateTimeFormat(currentLang === 'fr' ? 'fr-FR' : 'en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(v));
  return s.charAt(0).toUpperCase() + s.slice(1);
}
function fmtRange(a, b) {
  if (!a) return '';
  if (!b || a === b) return fmtDate(a, { day: 'numeric', month: 'short', year: 'numeric' });
  return `${fmtDate(a, { day: 'numeric', month: 'short' })} – ${fmtDate(b, { day: 'numeric', month: 'short', year: 'numeric' })}`;
}
function nightsLabel(n) { return t(n > 1 ? 'nightsPl' : 'nights', { n }); }
function statusLabel(trip) {
  const s = Logic.tripStatus(trip.startDate, trip.endDate);
  if (s.phase === 'before') return t('daysBefore', { n: s.days });
  if (s.phase === 'during') return t('dayDuring', { n: s.day, total: s.total });
  if (s.phase === 'after') return t('tripOver');
  return '';
}
function mapsUrl(lat, lng, q) {
  if (lat != null && lng != null) return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q || '')}`;
}
function nameFromEmail(e) { return String(e || '').split('@')[0]; }

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}
function fail(e) { console.error(e); toast(t('errGeneric')); }

// ---------- Stockage : Firebase ou démo ----------
function createFirebaseStore() {
  firebase.initializeApp(FIREBASE_CONFIG);
  const db = firebase.firestore();
  db.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  const ts = () => firebase.firestore.FieldValue.serverTimestamp();
  const trips = () => db.collection('trips');
  const snap = s => s.docs.map(d => ({ id: d.id, ...d.data() }));
  // Les écritures ne sont pas attendues : hors connexion, Firestore les garde et les envoie plus tard.
  return {
    auth: firebase.auth(),
    watchTrips(email, cb, err) { return trips().where('memberEmails', 'array-contains', email).onSnapshot(s => cb(snap(s)), err); },
    addTrip(data) { const ref = trips().doc(); ref.set({ ...data, createdAt: ts(), updatedAt: ts() }).catch(fail); return ref.id; },
    updateTrip(id, data) { return trips().doc(id).update({ ...data, updatedAt: ts() }).catch(fail); },
    async deleteTrip(id) {
      for (const sub of ['items', 'places']) {
        const s = await trips().doc(id).collection(sub).get();
        for (let i = 0; i < s.docs.length; i += 400) {
          const b = db.batch();
          s.docs.slice(i, i + 400).forEach(d => b.delete(d.ref));
          await b.commit();
        }
      }
      await trips().doc(id).delete();
    },
    watchSub(tripId, sub, cb, err) { return trips().doc(tripId).collection(sub).onSnapshot(s => cb(snap(s)), err); },
    addSub(tripId, sub, data) { trips().doc(tripId).collection(sub).add({ ...data, createdAt: ts() }).catch(fail); },
    updateSub(tripId, sub, id, data) { trips().doc(tripId).collection(sub).doc(id).update({ ...data, updatedAt: ts() }).catch(fail); },
    // Favoris : chaque personne ajoute ou retire seulement son propre e-mail, sans écraser ceux des autres
    setFav(tripId, sub, id, email, on) {
      const FV = firebase.firestore.FieldValue;
      trips().doc(tripId).collection(sub).doc(id).update({ favBy: on ? FV.arrayUnion(email) : FV.arrayRemove(email) }).catch(fail);
    },
    // Plusieurs éléments d'un coup (les deux vols d'un billet) : tout est écrit, ou rien
    saveItems(tripId, ops) {
      const col = trips().doc(tripId).collection('items'), b = db.batch();
      ops.forEach(o => o.remove ? b.delete(col.doc(o.id)) : o.id ? b.update(col.doc(o.id), { ...o.data, updatedAt: ts() }) : b.set(col.doc(), { ...o.data, createdAt: ts() }));
      b.commit().catch(fail);
    },
    deleteSub(tripId, sub, id) { trips().doc(tripId).collection(sub).doc(id).delete().catch(fail); },
    // Suppression du compte : liste à jour depuis le serveur (pas la copie locale)
    async myTrips(email) { return snap(await trips().where('memberEmails', 'array-contains', email).get({ source: 'server' })); },
    // Quitter un voyage d'une autre personne : retirer d'abord son e-mail des favoris (tant qu'on est membre)
    async leaveTrip(id, email) {
      const FV = firebase.firestore.FieldValue;
      for (const sub of ['items', 'places']) {
        const s = await trips().doc(id).collection(sub).where('favBy', 'array-contains', email).get({ source: 'server' });
        for (const d of s.docs) await d.ref.update({ favBy: FV.arrayRemove(email) });
      }
      const t = (await trips().doc(id).get({ source: 'server' })).data();
      await trips().doc(id).update({ memberEmails: t.memberEmails.filter(e => e !== email), updatedAt: ts() });
    },
    // Appareil partagé : efface la copie des voyages gardée pour le hors connexion
    async clearLocal() { try { await db.terminate(); await db.clearPersistence(); } catch (e) { console.warn('Copie locale non effacée :', e); } },
  };
}

function createDemoStore() {
  const data = demoData(currentLang);
  const listeners = new Map();
  const key = (...p) => p.join('/');
  const emit = k => (listeners.get(k) || []).forEach(cb => cb(structuredClone(get(k))));
  const get = k => {
    const [kind, tripId] = k.split('/');
    if (kind === 'trips') return data.trips;
    return (data[kind][tripId] ||= []);
  };
  const on = (k, cb) => {
    if (!listeners.has(k)) listeners.set(k, []);
    listeners.get(k).push(cb);
    setTimeout(() => cb(structuredClone(get(k))), 0);
    return () => listeners.set(k, listeners.get(k).filter(x => x !== cb));
  };
  return {
    demoUser: data.user,
    watchTrips(email, cb) { return on('trips', cb); },
    addTrip(d) { const id = uid(); data.trips.push({ id, ...d }); emit('trips'); return id; },
    updateTrip(id, d) { Object.assign(data.trips.find(x => x.id === id), d); emit('trips'); },
    async deleteTrip(id) { data.trips = data.trips.filter(x => x.id !== id); emit('trips'); },
    watchSub(tripId, sub, cb) { return on(key(sub, tripId), cb); },
    addSub(tripId, sub, d) { get(key(sub, tripId)).push({ id: uid(), ...d }); emit(key(sub, tripId)); },
    updateSub(tripId, sub, id, d) { Object.assign(get(key(sub, tripId)).find(x => x.id === id), d); emit(key(sub, tripId)); },
    setFav(tripId, sub, id, email, on) {
      const p = get(key(sub, tripId)).find(x => x.id === id);
      const set = new Set(p.favBy || []); on ? set.add(email) : set.delete(email);
      p.favBy = [...set]; emit(key(sub, tripId));
    },
    saveItems(tripId, ops) {
      const k = key('items', tripId);
      ops.forEach(o => {
        if (o.remove) data.items[tripId] = get(k).filter(x => x.id !== o.id);
        else if (o.id) Object.assign(get(k).find(x => x.id === o.id), o.data);
        else get(k).push({ id: uid(), ...o.data });
      });
      emit(k);
    },
    deleteSub(tripId, sub, id) { const k = key(sub, tripId); data[sub][tripId] = get(k).filter(x => x.id !== id); emit(k); },
  };
}

const Store = DEMO ? createDemoStore() : createFirebaseStore();

// ---------- État ----------
const state = {
  user: null, email: '',
  trips: [], tripsLoaded: false,
  tripId: null, tab: 'essentials',
  items: [], places: [], unsubs: [],
  cat: 'all', area: 'all', fav: 'all', q: '',
  sort: (() => { try { return localStorage.getItem('tripbook-sort') === 'rating' ? 'rating' : 'name'; } catch { return 'name'; } })(),
  openFlights: new Set(), airline: 'all', stayArea: 'all',
  staySort: (() => { try { return localStorage.getItem('tripbook-staysort') || 'date'; } catch { return 'date'; } })(),
  ess: (() => { try { const v = localStorage.getItem('tripbook-ess'); return ['flight', 'stay', 'transfer', 'note'].includes(v) ? v : 'flight'; } catch { return 'flight'; } })(),
  day: null, moreIdeas: null,
  daysView: (() => { try { return localStorage.getItem('tripbook-days') === 'one' ? 'one' : 'all'; } catch { return 'all'; } })(),
  map: null, mapView: null, mapSel: null, overlay: false, openRow: null, openPick: null,
  mapOn: (() => { try { return (localStorage.getItem('tripbook-mapon') || '').split(',').filter(Boolean); } catch { return []; } })(),
};

const currentTrip = () => state.trips.find(x => x.id === state.tripId) || null;
const isOwner = trip => trip && state.user && trip.ownerUid === state.user.uid;

// ---------- Navigation (#/ et #/trip/<id>/<onglet>) ----------
function parseRoute() {
  const m = location.hash.match(/^#\/trip\/([^/]+)(?:\/(essentials|days|places|map))?/);
  return m ? { tripId: decodeURIComponent(m[1]), tab: m[2] === 'map' ? 'places' : m[2] || 'days', oldMap: m[2] === 'map' } : { tripId: null, tab: 'days' };
}
function go(hash) { if (location.hash !== hash) location.hash = hash; else onRoute(); }

function onRoute() {
  const r = parseRoute();
  if (r.tripId !== state.tripId) {
    state.unsubs.forEach(u => u());
    state.unsubs = [];
    state.items = []; state.places = []; state.cat = 'all'; state.area = 'all'; state.fav = 'all'; state.q = ''; state.airline = 'all'; state.stayArea = 'all'; state.day = null; state.moreIdeas = null; resetMap();
    state.tripId = r.tripId;
    if (r.tripId) {
      state.unsubs.push(Store.watchSub(r.tripId, 'items', list => { state.items = list; render(); }, fail));
      state.unsubs.push(Store.watchSub(r.tripId, 'places', list => { state.places = list; render(); }, fail));
    }
  }
  if (r.tab !== state.tab) { state.fav = 'all'; state.q = ''; resetMap(); }
  if (r.oldMap && !state.mapOn.includes('places')) setMapOn('places', true); // anciens liens vers l'onglet Carte
  state.tab = r.tab;
  render();
  window.scrollTo(0, 0);
  showMap();
}

// ---------- Connexion ----------
function show(id) {
  ['auth-screen', 'verify-screen', 'app'].forEach(x => $('#' + x).classList.toggle('hidden', x !== id));
}

function authError(msg) {
  const el = $('#auth-error');
  el.textContent = msg;
  el.classList.toggle('hidden', !msg);
}

function readCreds() {
  const email = $('#auth-email').value.trim(), password = $('#auth-password').value;
  if (!Logic.isEmail(email)) { authError(t('errEmail')); return null; }
  if (password.length < 6) { authError(t('errPassword')); return null; }
  return { email, password };
}

function setupAuth() {
  const auth = Store.auth;
  auth.languageCode = currentLang;
  $('#auth-form').addEventListener('submit', async e => {
    e.preventDefault();
    const c = readCreds(); if (!c) return;
    try { await auth.signInWithEmailAndPassword(c.email, c.password); }
    catch (err) { authError(['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(err.code) ? t('errLogin') : t('errGeneric')); }
  });
  $('#btn-register').addEventListener('click', async () => {
    const c = readCreds(); if (!c) return;
    try {
      const cred = await auth.createUserWithEmailAndPassword(c.email, c.password);
      await cred.user.sendEmailVerification();
      showVerify(cred.user);
    } catch (err) { authError(err.code === 'auth/email-already-in-use' ? t('errExists') : t('errGeneric')); }
  });
  $('#btn-forgot').addEventListener('click', async () => {
    const email = $('#auth-email').value.trim();
    if (!Logic.isEmail(email)) return authError(t('errEmail'));
    try { await auth.sendPasswordResetEmail(email); authError(''); toast(t('resetSent')); } catch { authError(t('errGeneric')); }
  });
  $('#btn-google').addEventListener('click', async () => {
    try { await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
    catch (err) { if (err.code !== 'auth/popup-closed-by-user') authError(t('errGeneric')); }
  });
  ['#auth-email', '#auth-password'].forEach(s => $(s).addEventListener('input', () => authError('')));
  $('#btn-verified').addEventListener('click', async () => {
    const u = auth.currentUser; if (!u) return;
    await u.reload();
    if (auth.currentUser.emailVerified) {
      await auth.currentUser.getIdToken(true); // les règles lisent email_verified dans le jeton
      start(auth.currentUser);
    } else $('#verify-msg').textContent = t('notYet');
  });
  $('#btn-resend').addEventListener('click', async () => {
    try { await auth.currentUser.sendEmailVerification(); $('#verify-msg').textContent = t('resent'); }
    catch { $('#verify-msg').textContent = t('errGeneric'); }
  });
  auth.onAuthStateChanged(user => {
    if (!user) { stop(); show('auth-screen'); return; }
    if (!user.emailVerified) { showVerify(user); return; }
    start(user);
  });
}

function showVerify(user) {
  $('#verify-text').textContent = t('verifyText', { email: user.email });
  $('#verify-msg').textContent = '';
  show('verify-screen');
}

let tripsUnsub = null;
function start(user) {
  if (state.user && state.user.uid === user.uid && tripsUnsub) return;
  state.user = user;
  state.email = Logic.normalizeEmail(user.email);
  show('app');
  tripsUnsub = Store.watchTrips(state.email, list => {
    state.trips = list;
    state.tripsLoaded = true;
    render();
  }, fail);
  onRoute();
}

function stop() {
  if (tripsUnsub) tripsUnsub();
  tripsUnsub = null;
  state.unsubs.forEach(u => u());
  state.unsubs = [];
  Object.assign(state, { user: null, trips: [], tripsLoaded: false, tripId: null, items: [], places: [] });
  closeSheet();
}

async function logout() {
  if (DEMO) { location.href = location.pathname; return; }
  await Store.auth.signOut();
  await Store.clearLocal();
  location.reload();
}

// Suppression du compte. Firebase exige une connexion récente : mot de passe, ou Google à nouveau.
// Les voyages créés par ce compte sont supprimés pour tous leurs membres ; les autres, on les quitte.
const usesGoogle = () => Store.auth.currentUser.providerData.some(p => p.providerId === 'google.com');
function openDeleteAccount() {
  const user = Store.auth.currentUser;
  const mine = state.trips.filter(tr => tr.ownerUid === user.uid);
  const sharedMine = mine.filter(tr => (tr.memberEmails || []).length > 1).length;
  const others = state.trips.length - mine.length;
  const google = usesGoogle();
  openSheet(t('deleteAccount'), `
    <p>${esc(t('deleteAccountBody', { mine: mine.length, others }))}</p>
    ${sharedMine ? `<p class="form-error">${esc(t('deleteAccountShared', { n: sharedMine }))}</p>` : ''}
    <form id="delete-account-form" novalidate>
      ${google ? `<p class="form-hint">${esc(t('deleteAccountGoogle'))}</p>` : `<div class="field"><label for="delete-pw">${esc(t('passwordPh'))}</label><input id="delete-pw" class="input" type="password" autocomplete="current-password"></div>`}
      <div class="form-error hidden" id="delete-err"></div>
      <button class="btn danger" type="submit">${esc(t('deleteForGood'))}</button>
    </form>`, sheet => {
    const form = $('#delete-account-form', sheet), err = $('#delete-err', sheet), btn = $('button[type=submit]', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      btn.disabled = true; err.classList.add('hidden');
      try { await deleteAccount(google ? null : $('#delete-pw', sheet).value); }
      catch (x) {
        console.error(x);
        err.textContent = ['auth/invalid-credential', 'auth/wrong-password', 'auth/invalid-login-credentials', 'auth/missing-password'].includes(x && x.code) ? t('errLogin')
          : (x && x.code) === 'auth/network-request-failed' ? t('errOffline') : t('errGeneric');
        err.classList.remove('hidden'); btn.disabled = false;
      }
    });
  });
}
async function deleteAccount(password) {
  if (navigator.onLine === false) throw { code: 'auth/network-request-failed' };
  const user = Store.auth.currentUser, email = state.email;
  if (password === null) await user.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider());
  else await user.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(user.email, password));
  const trips = await Store.myTrips(email);
  stop();
  for (const trip of trips) {
    if (trip.ownerUid === user.uid) await Store.deleteTrip(trip.id);
    else await Store.leaveTrip(trip.id, email);
  }
  await user.delete();
  await Store.clearLocal();
  location.reload();
}

// ---------- Rendu principal ----------
function render() {
  if (!state.user) return;
  const trip = currentTrip();
  if (state.tripId && !trip) {
    if (state.tripsLoaded && state.tripId !== state.pendingTripId) { go('#/'); return; }
    $('#app').innerHTML = '';
    return;
  }
  // PC : la carte à côté de la liste n'est pas recréée à chaque changement
  const kept = trip && split() && state.map && state.mapKey === mapKey() ? $('#trip-map') : null;
  if (state.map && !kept) {
    if (state.mapTouched) state.mapView = { center: state.map.getCenter(), zoom: state.map.getZoom() };
    state.map.stop(); state.map.remove(); state.map = null; state.mapHover = null;
  }
  // L'écran est redessiné pendant la frappe : on garde le curseur dans la recherche
  const was = document.activeElement && document.activeElement.id === 'place-q' ? document.activeElement : null;
  const caret = was ? [was.selectionStart, was.selectionEnd] : null;
  $('#app').classList.toggle('in-trip', !!trip);
  $('#app').innerHTML = (DEMO ? demoBanner() : '') + (trip ? renderTrip(trip) : renderHome());
  if (kept) { $('#trip-map').replaceWith(kept); mountTripMap(trip, true); }
  else if (trip && (onMap() || split())) mountTripMap(trip);
  if (trip && state.tab === 'days') scrollStrip();
  if (caret && $('#place-q')) { $('#place-q').focus({ preventScroll: true }); $('#place-q').setSelectionRange(...caret); }
}

function demoBanner() {
  return `<div class="demo-banner">${esc(t('demoBanner'))} <a href="${esc(location.pathname)}">${esc(t('demoExit'))}</a> · <a href="demo/credits.html">Photos</a></div>`;
}

function coverHtml(trip, cls) {
  const src = safeImg(trip.cover);
  return src
    ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy">`
    : `<div class="${cls} cover-empty">${icon('photo', 28)}</div>`;
}

function renderHome() {
  const trips = [...state.trips].sort((a, b) => {
    const pa = Logic.tripStatus(a.startDate, a.endDate).phase === 'after', pb = Logic.tripStatus(b.startDate, b.endDate).phase === 'after';
    if (pa !== pb) return pa ? 1 : -1;
    return pa ? (b.startDate || '').localeCompare(a.startDate || '') : (a.startDate || '9999').localeCompare(b.startDate || '9999');
  });
  const cards = trips.map(trip => {
    const others = (trip.memberEmails || []).filter(e => e !== state.email);
    const shared = isOwner(trip)
      ? (others.length ? t('sharedWith', { names: others.map(nameFromEmail).join(', ') }) : '')
      : t('sharedBy', { name: nameFromEmail(trip.ownerEmail) });
    const status = statusLabel(trip);
    return `<a class="trip-card" href="#/trip/${encodeURIComponent(trip.id)}">
      ${coverHtml(trip, 'trip-card-cover')}
      <div class="trip-card-band">
        <div class="trip-card-title">${esc(trip.title)}</div>
        <div class="trip-card-sub">${esc(fmtRange(trip.startDate, trip.endDate) || t('undated'))}</div>
        ${status ? `<span class="chip-status">${esc(status)}</span>` : ''}
      </div>
      ${shared ? `<div class="trip-card-shared">${icon('share', 14)} ${esc(shared)}</div>` : ''}
    </a>`;
  }).join('');
  const empty = state.tripsLoaded && !trips.length
    ? `<div class="empty"><img src="icons/icon.svg" alt="" width="64" height="64"><h2>${esc(t('noTrips'))}</h2><p>${esc(t('noTripsText'))}</p><button class="btn primary" data-action="new-trip">${icon('plus', 18)} ${esc(t('newTrip'))}</button></div>`
    : '';
  return `
    <header class="topbar">
      <div class="brand"><img src="icons/icon.svg" alt="" width="28" height="28"><span>${esc(t('appName'))}</span></div>
      <button class="icon-btn" data-action="menu" aria-label="${esc(t('menu'))}">${icon('menu')}</button>
    </header>
    <div class="page">
      ${trips.length ? `<h1 class="page-title">${esc(t('myTrips'))}</h1><div class="trip-grid">${cards}</div>` : empty}
    </div>
    ${trips.length ? `<button class="fab" data-action="new-trip">${icon('plus')} <span>${esc(t('newTrip'))}</span></button>` : ''}`;
}

function renderTrip(trip) {
  const nights = Logic.nightsBetween(trip.startDate, trip.endDate);
  const status = statusLabel(trip);
  const members = trip.memberEmails || [];
  const tabs = [['days', 'calendar', t('tabDays')], ['essentials', 'bag', t('tabEssentials')], ['places', 'list', t('tabPlaces')]];
  let body = '';
  if (state.tab === 'essentials') body = renderEssentials();
  else if (state.tab === 'days') body = renderDays(trip);
  else body = renderPlaces();
  const fabLabel = state.tab === 'essentials' ? t('addKind.' + state.ess) : state.tab === 'days' ? t('addActivity') : t('addPlace');
  if (split()) body = `<div class="split-list">${body}${renderMissing(mapData(trip, screenKey()).missing)}</div><aside class="split-map">${renderSplitMap()}</aside>`;
  return `
    <div class="trip-side"><div class="hero ${onMap() || state.tab === 'days' ? 'compact' : ''}">
      ${coverHtml(trip, 'hero-img')}
      <div class="hero-actions">
        <a class="icon-btn glass" href="#/" aria-label="${esc(t('back'))}">${icon('back')}</a>
        <div class="hero-right">
          <button class="icon-btn glass" data-action="cover" aria-label="${esc(t('cover'))}">${icon('camera')}</button>
          <button class="icon-btn glass" data-action="share" aria-label="${esc(t('share'))}">${icon('share')}</button>
          <button class="icon-btn glass" data-action="edit-trip" aria-label="${esc(t('editTrip'))}">${icon('edit')}</button>
        </div>
      </div>
      ${trip.coverCredit ? `<div class="hero-credit">${esc(trip.coverCredit)}</div>` : ''}
    </div>
    <div class="band">
      <div class="band-main">
        <h1>${esc(trip.title)}</h1>
        <div class="band-sub">${esc(fmtRange(trip.startDate, trip.endDate) || t('undated'))}${nights ? ' · ' + esc(nightsLabel(nights)) : ''}</div>
      </div>
      <div class="band-side">
        ${status ? `<span class="chip-status">${esc(status)}</span>` : ''}
        <button class="avatars" data-action="share" aria-label="${esc(t('share'))}">${members.slice(0, 4).map(e => `<span class="avatar" title="${esc(e)}">${esc(nameFromEmail(e).slice(0, 1).toUpperCase())}</span>`).join('')}</button>
      </div>
    </div>
    ${trip.description ? `<p class="trip-desc">${esc(trip.description)}</p>` : ''}
    <nav class="tabs" role="tablist">
      ${tabs.map(([k, ic, label]) => `<a role="tab" aria-selected="${state.tab === k}" class="tab ${state.tab === k ? 'active' : ''}" href="#/trip/${encodeURIComponent(trip.id)}/${k}">${icon(ic, 18)}<span>${esc(label)}</span></a>`).join('')}
    </nav></div>
    <div class="page tab-page ${onMap() ? 'map-page' : ''} ${split() ? 'split' : ''}">${body}</div>
    ${onMap() ? '' : `<button class="fab ${state.tab === 'days' ? 'mini' : ''}" aria-label="${esc(fabLabel)}" data-action="${state.tab === 'essentials' ? 'new-item' : state.tab === 'days' ? 'new-plan' : 'add-place'}" data-kind="${state.ess}">${icon('plus')} <span>${esc(fabLabel)}</span></button>`}`;
}

// ---------- Onglet Essentiel ----------
function renderEssentials() {
  if (!state.items.some(i => KINDS.includes(i.kind))) return `<div class="empty small"><p>${esc(t('emptyEssentials'))}</p><div class="kind-row">${KINDS.map(k => `<button class="btn" data-action="new-item" data-kind="${k}">${icon(k === 'transfer' ? 'car' : k, 18)} ${esc(t(k))}</button>`).join('')}</div></div>`;
  const section = (ic, title, list, cls = '') => list.length
    ? `<section class="section ${cls}"><h2 class="section-title">${icon(ic, 18)} ${esc(title)} <span class="count">${list.length}</span></h2>${list.map(itemCard).join('')}</section>` : '';
  const isOption = i => i.status === 'option';
  // Filtre par compagnie (vols uniquement), affiché dès qu'il y a au moins deux compagnies
  const airlines = [...new Set(state.items.filter(i => i.kind === 'flight' && i.airline).map(i => i.airline.trim()))].sort((a, b) => a.localeCompare(b));
  if (state.airline !== 'all' && !airlines.includes(state.airline)) state.airline = 'all';
  const airlineChipsOld = airlines.length >= 2 ? `<div class="chips" role="group" aria-label="${esc(t('airline'))}">
    <button class="chip ${state.airline === 'all' ? 'on' : ''}" data-action="airline" data-airline="all">${icon('flight', 16)} ${esc(t('allAirlines'))}</button>
    ${airlines.map(a => `<button class="chip ${state.airline === a ? 'on' : ''}" data-action="airline" data-airline="${esc(a)}">${esc(a)}</button>`).join('')}
  </div>` : '';
  const byAirline = i => i.kind !== 'flight' || state.airline === 'all' || (i.airline || '').trim() === state.airline;
  // Sous-onglets : Vols / Hôtels / Transferts / Notes, un seul affiché à la fois
  const kind = state.ess;
  const kindIcon = k => k === 'transfer' ? 'car' : k;
  const tabs = `<div class="ess-tabs" role="tablist">${KINDS.map(k => {
    const n = state.items.filter(i => i.kind === k).length;
    return `<button role="tab" class="ess-tab ${k === kind ? 'on' : ''}" aria-selected="${k === kind}" data-action="ess-tab" data-kind="${k}">${icon(kindIcon(k), 18)}<span>${esc(t('essTabs.' + k))}</span>${n ? `<span class="ess-n">${n}</span>` : ''}</button>`;
  }).join('')}</div>`;
  const all = Logic.sortItems(state.items.filter(i => i.kind === kind && byAirline(i)));
  const ic = kindIcon(kind);
  let body = '';
  if (!state.items.some(i => i.kind === kind)) {
    body = `<div class="empty small"><p>${esc(t('emptyKind.' + kind))}</p><button class="btn primary" data-action="new-item" data-kind="${kind}">${icon('plus', 18)} ${esc(t('addKind.' + kind))}</button></div>`;
  } else {
    // Réservés d'abord, puis les propositions (vols et hébergements)
    if (kind === 'stay') {
      // Hôtels rangés par île / ville (dans l'ordre du voyage), réservés avant propositions
      if (onMap()) return tabs + viewBar(filterBar(['stayArea', 'fav', 'staySort'])) + renderMapView(currentTrip());
      const stays = all.filter(i => state.stayArea === 'all' || stayArea(i) === state.stayArea);
      const groups = new Map();
      for (const i of stays) { const a = stayArea(i) || t('otherArea'); if (!groups.has(a)) groups.set(a, []); groups.get(a).push(i); }
      const firstDate = list => list.map(i => i.date || '9999').sort()[0];
      const ordered = [...groups.entries()].sort((x, y) => firstDate(x[1]).localeCompare(firstDate(y[1])) || x[0].localeCompare(y[0]));
      const cmp = staySorts[state.staySort] || (() => 0);
      return tabs + viewBar(filterBar(['stayArea', 'fav', 'staySort'])) + ordered.map(([area, list]) => {
        list = list.filter(inFav);
        if (!list.length) return '';
        const sorted = [...favsFirst(list.filter(i => !isOption(i)).sort(cmp)), ...favsFirst(list.filter(isOption).sort(cmp))];
        const booked = list.filter(i => Logic.stage(i) === 'booked').length;
        return `<section class="section"><h2 class="section-title">${icon('pin', 18)} ${esc(area)} <span class="count">${list.length}</span>${booked ? `<span class="booked-badge">${icon('check', 14)} ${esc(t('bookedN', { n: booked }))}</span>` : ''}</h2>${decideList(sorted, itemCard)}</section>`;
      }).join('');
    }
    const shownItems = all;
    if (kind === 'transfer' && onMap()) return tabs + viewBar('') + renderMapView(currentTrip());
    body = (kind === 'flight' ? filterBar(['airline']) : kind === 'transfer' ? viewBar('') : '')
      + (kind === 'flight' ? renderFlights(shownItems) : kind === 'transfer' ? renderRoutes(shownItems) : section(ic, t(KIND_SECTION[kind]), favsFirst(shownItems)));
  }
  return tabs + body;
}

function refRow(ref) {
  if (!ref) return '';
  return `<div class="ref-row"><span class="ref-label">${esc(t('bookingRef'))}</span><code>${esc(ref)}</code><button class="mini-btn" data-action="copy" data-text="${esc(ref)}" aria-label="${esc(t('copy'))}">${icon('copy', 16)}</button></div>`;
}
function linkRow(item) {
  const parts = [];
  if (item.lat != null || item.address) parts.push(`<a class="pill-link" href="${esc(mapsUrl(item.lat, item.lng, item.address || item.title))}" target="_blank" rel="noopener">${icon('pin', 16)} ${esc(t('openMaps'))}</a>`);
  if (safeUrl(item.link)) parts.push(`<a class="pill-link" href="${esc(safeUrl(item.link))}" target="_blank" rel="noopener">${icon('link', 16)} ${esc(t('openLink'))}</a>`);
  if (item.phone) parts.push(`<a class="pill-link" href="tel:${esc(item.phone.replace(/[^\d+]/g, ''))}">${icon('phone', 16)} ${esc(item.phone)}</a>`);
  return parts.length ? `<div class="link-row">${parts.join('')}</div>` : '';
}
// Photos d'un hébergement : galerie qui défile au doigt
function stayGallery(item) {
  const list = (Array.isArray(item.photos) && item.photos.length ? item.photos : [item.photo]).map(safeImg).filter(Boolean);
  if (!list.length) return '';
  const nav = (dir, label) => `<button class="gal-nav ${dir}" data-action="gallery" data-dir="${dir}" aria-label="${esc(label)}">${icon('back', 18)}</button>`;
  return `<div class="gal"><div class="stay-gallery">${list.map(u => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>${list.length > 1 ? nav('prev', t('prevPhoto')) + nav('next', t('nextPhoto')) : ''}</div>`
    + (list.length > 1 ? `<div class="gallery-count">${icon('photo', 14)} ${list.length}</div>` : '');
}
// Bouton ♥ personnel + cœurs des autres membres
function favRow(x, action) {
  const mine = isMyFav(x);
  const others = favsOf(x).filter(e => e !== state.email);
  return `<div class="fav-row"><button class="mini-btn fav-btn ${mine ? 'on' : ''}" data-action="${action}" data-id="${esc(x.id)}" aria-pressed="${mine}" aria-label="${esc(mine ? t('removeFav') : t('addFav'))}">${icon('heart', 16, mine)} ${esc(t('favorite'))}</button>
    ${others.length ? `<span class="fav-others">${icon('heart', 14, true)} ${esc(others.map(firstName).join(', '))}</span>` : ''}
    ${favsOf(x).length >= 2 ? `<span class="fav-agree">${esc(t('favAgree'))}</span>` : ''}</div>`;
}
function notesHtml(n) { return n ? `<p class="card-notes">${esc(n)}</p>` : ''; }
function dayDiff(a, b) {
  const x = Logic.dayValue(a), y = Logic.dayValue(b);
  return x !== null && y !== null && y > x ? Math.round((y - x) / 86400000) : 0;
}

// Hôtel : photo, nom et note, prix à droite, détails en pastilles, actions sur une ligne
function stayCard(item, open) {
  const n = Logic.nightsBetween(item.date, item.endDate);
  const { total, night } = Logic.splitPrice(item.price);
  const info = Logic.stayInfo(item.notes);
  const mine = isMyFav(item), others = favsOf(item).filter(e => e !== state.email);
  const score = stayScore(item);
  const heart = `<button class="sc-fav ${mine ? 'on' : ''}" data-action="toggle-item-fav" data-id="${esc(item.id)}" aria-pressed="${mine}" aria-label="${esc(mine ? t('removeFav') : t('addFav'))}">${icon('heart', 20, mine)}</button>`;
  const photos = stayGallery(item);
  const maps = item.lat != null || item.address ? `<a class="sc-ic" href="${esc(mapsUrl(item.lat, item.lng, item.address || item.title))}" target="_blank" rel="noopener" aria-label="${esc(t('openMaps'))}">${icon('pin', 20)}</a>` : '';
  const site = safeUrl(item.link) ? `<a class="sc-ic" href="${esc(safeUrl(item.link))}" target="_blank" rel="noopener" aria-label="${esc(t('openLink'))}">${icon('link', 20)}</a>` : '';
  const chips = [info.freeCancel && `<span class="sc-chip ok">${icon('check', 14)} ${esc(t('freeCancel'))}</span>`, item.time && `<span class="sc-chip">${esc(t('checkInTime'))} ${esc(item.time)}</span>`].filter(Boolean).join('');
  return `<article class="card sc" ${open} tabindex="0">
    <div class="sc-ph ${photos ? '' : 'none'}">${photos}${statusTag(item)}${heart}</div>
    <div class="sc-row"><h3 class="card-title">${esc(item.title)}</h3>${score != null ? `<div class="sc-score"><b>${esc(String(score).replace('.', currentLang === 'fr' ? ',' : '.'))}</b>${info.reviews ? `<small>${esc(info.reviews)} ${esc(t('reviews'))}</small>` : ''}</div>` : ''}</div>
    <div class="sc-row"><div class="sc-where"><span>${esc(item.address || '')}</span><span>${esc(fmtDate(item.date))}${item.endDate ? ' → ' + esc(fmtDate(item.endDate)) : ''}${n ? ' · ' + esc(nightsLabel(n)) : ''}</span></div>${total ? `<div class="sc-price"><b>${esc(total)}</b>${night ? `<small>${esc(night)}</small>` : ''}</div>` : ''}</div>
    ${chips ? `<div class="sc-chips">${chips}</div>` : ''}${refRow(item.ref)}${info.rest ? `<p class="card-notes">${esc(info.rest)}</p>` : ''}
    ${others.length ? `<div class="fav-others">${icon('heart', 14, true)} ${esc(others.map(firstName).join(', '))}${favsOf(item).length >= 2 ? ' · ' + esc(t('favAgree')) : ''}</div>` : ''}
    <div class="sc-foot">${statusButtons(item, true)}<div class="sc-links">${maps}${site}${item.phone ? `<a class="sc-ic" href="tel:${esc(item.phone.replace(/[^\d+]/g, ''))}" aria-label="${esc(item.phone)}">${icon('phone', 20)}</a>` : ''}</div></div></article>`;
}

function itemCard(item) {
  const open = `data-action="edit-item" data-id="${esc(item.id)}"`;
  if (item.kind === 'flight') {
    if (isRound(item)) return ticketCard(item);
    // Vol : l'essentiel d'abord (trajet, horaires, compagnie, prix) ; le reste se déplie
    const plus = dayDiff(item.date, item.arrDate);
    const opened = state.openFlights.has(item.id);
    const extra = [item.number, item.terminal && `${t('terminal')} ${item.terminal}`, item.seat && `${t('seat')} ${item.seat}`, item.baggage].filter(Boolean);
    const site = safeUrl(item.link);
    const details = opened ? `<div class="flight-details">
        ${extra.length ? `<div class="card-meta">${extra.map(esc).join(' · ')}</div>` : ''}
        ${refRow(item.ref)}${notesHtml(item.notes)}
        <div class="link-row">
          ${site ? `<a class="pill-link" href="${esc(site)}" target="_blank" rel="noopener">${icon('link', 16)} ${esc(t('bookOn', { airline: item.airline || t('airline') }))}</a>` : ''}
          <button class="pill-link" data-action="edit-item" data-id="${esc(item.id)}">${icon('edit', 16)} ${esc(t('edit'))}</button>
        </div></div>` : '';
    return `<article class="card flight-card ${opened ? 'is-open' : ''}" data-action="toggle-flight" data-id="${esc(item.id)}" tabindex="0" aria-expanded="${opened}">
      <div class="card-kicker">${esc(fmtDate(item.date) || '')}${statusTag(item)}</div>
      <div class="route"><span class="route-end">${esc(item.from || '—')}</span><span class="route-line">${icon('flight', 16)}</span><span class="route-end right">${esc(item.to || '—')}</span></div>
      ${item.time || item.arrTime ? `<div class="route-times"><span>${esc(item.time || '')}</span><span>${esc(item.arrTime || '')}${plus ? ` <sup>+${plus}</sup>` : ''}</span></div>` : ''}
      <div class="flight-sum"><span class="card-meta">${esc(item.airline || '')}</span>${item.price ? `<span class="price-row">${esc(item.price)}</span>` : ''}</div>
      ${statusButtons(item, true)}
      ${details}
      <div class="details-toggle">${esc(opened ? t('hideDetails') : t('details'))} ${icon('back', 14)}</div></article>`;
  }
  if (item.kind === 'stay') {
    return stayCard(item, open);
  }
  if (item.kind === 'transfer') {
    return `<article class="card" ${open} tabindex="0">
      <div class="card-kicker">${icon(MODE_ICON[item.mode] || 'car', 14)} ${esc(t('modes.' + (item.mode || 'other')))} · ${esc(fmtDate(item.date))}${item.time ? ' · ' + esc(item.time) + (item.arrTime ? ' → ' + esc(item.arrTime) : '') : ''}${statusTag(item)}</div>
      <div class="route small"><span class="route-end">${esc(item.from || '—')}</span><span class="route-line"></span><span class="route-end right">${esc(item.to || '—')}</span></div>
      ${item.company ? `<div class="card-meta">${esc(item.company)}</div>` : ''}${item.price ? `<div class="price-row">${esc(item.price)}</div>` : ''}
      ${refRow(item.ref)}${notesHtml(item.notes)}${statusButtons(item, true)}${linkRow({ link: item.link, phone: item.phone })}</article>`;
  }
  return `<article class="card" ${open} tabindex="0"><h3 class="card-title">${esc(item.title)}</h3>${notesHtml(item.notes)}${linkRow({ link: item.link })}</article>`;
}

// ---------- Onglet Lieux ----------
// Filtres : ville / endroit (ligne 1) puis catégorie (ligne 2)
const inSearch = p => Logic.matchesSearch(p, state.q);
const inArea = p => state.area === 'all' || (p.area || '').trim() === state.area;
const favsOf = p => p.favBy || [];
const isMyFav = p => favsOf(p).includes(state.email);
function inFav(p) {
  if (state.fav === 'all') return true;
  if (state.fav === 'me') return isMyFav(p);
  if (state.fav === 'common') return favsOf(p).length >= 2;
  return favsOf(p).includes(state.fav);
}
// Prénom lisible à partir de l'e-mail : « gabi.martin@… » -> « Gabi »
function firstName(email) {
  const n = nameFromEmail(email).split(/[._\-+0-9]/)[0] || nameFromEmail(email);
  return n.charAt(0).toUpperCase() + n.slice(1);
}
function favChips() {
  if (!state.places.some(p => favsOf(p).length)) return '';
  const others = ((currentTrip() || {}).memberEmails || []).filter(e => e !== state.email);
  const chip = (val, label) => `<button class="chip ${state.fav === val ? 'on' : ''}" data-action="fav-filter" data-fav="${esc(val)}">${label}</button>`;
  return `<div class="chips chips-fav" role="group" aria-label="${esc(t('favorites'))}">
    ${chip('me', `${icon('heart', 16, true)} ${esc(t('myFavs'))}`)}
    ${others.map(e => chip(e, `${icon('heart', 16, true)} ${esc(t(/^[aeiouyhéèêâî]/i.test(firstName(e)) ? 'favsOfV' : 'favsOf', { name: firstName(e) }))}`)).join('')}
    ${others.length ? chip('common', esc(t('favsCommon'))) : ''}
  </div>`;
}
function areaChips() {
  const areas = [...new Set(state.places.map(p => (p.area || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  if (areas.length < 2) return '';
  return `<div class="chips chips-area" role="group" aria-label="${esc(t('area'))}">
    <button class="chip ${state.area === 'all' ? 'on' : ''}" data-action="area" data-area="all">${icon('pin', 16)} ${esc(t('allAreas'))}</button>
    ${areas.map(a => `<button class="chip ${state.area === a ? 'on' : ''}" data-action="area" data-area="${esc(a)}">${esc(a)}</button>`).join('')}
  </div>`;
}
function catChips() {
  const present = CATEGORIES.filter(c => state.places.some(p => inArea(p) && (p.category || 'other') === c));
  if (present.length < 2 && state.cat === 'all') return areaChips() + favChips();
  return areaChips() + favChips() + `<div class="chips" role="group" aria-label="${esc(t('category'))}">
    <button class="chip ${state.cat === 'all' ? 'on' : ''}" data-action="cat" data-cat="all">${esc(t('all'))}</button>
    ${present.map(c => `<button class="chip ${state.cat === c ? 'on' : ''}" data-action="cat" data-cat="${c}"><span class="dot" style="background:${CAT_COLORS[c]}"></span>${esc(t('cats.' + c))}</button>`).join('')}
  </div>`;
}
// ---------- Filtres : une ligne de pastilles, chacune ouvre ses options ----------
const placeCat = p => p.category || 'other';
// Lieux qui passent tous les filtres sauf celui qu'on est en train de choisir (pour les compteurs)
const firstNumber = s => { const m = String(s || '').replace(/[\u202f\s]/g, '').match(/(\d+(?:[.,]\d+)?)/); return m ? parseFloat(m[1].replace(',', '.')) : null; };
// Favoris en haut : d'abord ceux de tout le monde, puis les miens, puis ceux des autres (tri stable)
const favRank = x => favsOf(x).length * 2 + (isMyFav(x) ? 1 : 0);
const favsFirst = list => list.sort((a, b) => favRank(b) - favRank(a));
const stayNight = i => typeof i.priceNight === 'number' ? i.priceNight : firstNumber(i.price);
const stayScore = i => typeof i.score === 'number' ? i.score : firstNumber((String(i.notes || '').match(/Note [^0-9]*([0-9]+[.,][0-9])\/10/) || [])[1]);
// Tri et filtres des hôtels, communs à la liste et à la carte
const STAGE_RANK = { booked: 0, chosen: 1, idea: 2 };
const staySorts = {
  date: (a, b) => (a.date || '').localeCompare(b.date || ''),
  price: (a, b) => (stayNight(a) ?? 1e9) - (stayNight(b) ?? 1e9),
  score: (a, b) => (stayScore(b) ?? -1) - (stayScore(a) ?? -1),
  favs: (a, b) => favsOf(b).length - favsOf(a).length || Number(isMyFav(b)) - Number(isMyFav(a)) || (stayScore(b) ?? -1) - (stayScore(a) ?? -1),
};
function staysShown() {
  const list = state.items.filter(i => i.kind === 'stay' && (state.stayArea === 'all' || stayArea(i) === state.stayArea) && inFav(i));
  return Logic.sortItems(list).sort(staySorts[state.staySort] || (() => 0)).sort((a, b) => STAGE_RANK[Logic.stage(a)] - STAGE_RANK[Logic.stage(b)]);
}
function knownAreas() {
  return [...new Set([...state.places.map(p => (p.area || '').trim()), ...state.items.map(i => (i.area || '').trim())].filter(Boolean))];
}
function stayArea(i) {
  if ((i.area || '').trim()) return i.area.trim();
  const addr = (i.address || '').toLowerCase();
  return knownAreas().find(a => addr.includes(a.toLowerCase())) || '';
}
function placesMatching(except) {
  return state.places.filter(p => inSearch(p) && (except === 'area' || inArea(p)) && (except === 'fav' || inFav(p))
    && (except === 'cat' || state.cat === 'all' || placeCat(p) === state.cat));
}
function filterOptions(dim) {
  if (dim === 'airline') {
    const flights = state.items.filter(i => i.kind === 'flight');
    const names = [...new Set(flights.map(i => (i.airline || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return [{ v: 'all', label: t('allAirlines'), n: flights.length }, ...names.map(a => ({ v: a, label: a, n: flights.filter(i => (i.airline || '').trim() === a).length }))];
  }
  if (dim === 'sort') return [{ v: 'name', label: t('sortName') }, { v: 'rating', label: '★ ' + t('sortRating') }];
  if (dim === 'staySort') return [{ v: 'date', label: t('sortDate') }, { v: 'price', label: t('sortPrice') }, { v: 'score', label: '★ ' + t('sortRating') }, { v: 'favs', label: '♥ ' + t('favorites') }];
  if (dim === 'stayArea') {
    const stays = state.items.filter(i => i.kind === 'stay');
    const areas = [...new Set(stays.map(stayArea).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return [{ v: 'all', label: t('allAreas'), n: stays.length }, ...areas.map(a => ({ v: a, label: a, n: stays.filter(i => stayArea(i) === a).length }))];
  }
  const base = placesMatching(dim);
  if (dim === 'area') {
    const areas = [...new Set(state.places.map(p => (p.area || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return [{ v: 'all', label: t('allAreas'), n: base.length }, ...areas.map(a => ({ v: a, label: a, n: base.filter(p => (p.area || '').trim() === a).length }))];
  }
  if (dim === 'cat') {
    const cats = CATEGORIES.filter(c => state.places.some(p => placeCat(p) === c));
    return [{ v: 'all', label: t('allCats'), n: base.length }, ...cats.map(c => ({ v: c, label: t('cats.' + c), dot: CAT_COLORS[c], n: base.filter(p => placeCat(p) === c).length }))];
  }
  if (dim === 'fav') {
    if (state.tab === 'essentials') {
      const stays = state.items.filter(i => i.kind === state.ess);
      const others = ((currentTrip() || {}).memberEmails || []).filter(e => e !== state.email);
      return [{ v: 'all', label: t(state.ess === 'flight' ? 'allFlights' : 'allHotels'), n: stays.length }, { v: 'me', label: t('myFavs'), heart: true, n: stays.filter(isMyFav).length },
        ...others.map(e => ({ v: e, label: t(/^[aeiouyhéèêâî]/i.test(firstName(e)) ? 'favsOfV' : 'favsOf', { name: firstName(e) }), heart: true, n: stays.filter(i => favsOf(i).includes(e)).length })),
        ...(others.length ? [{ v: 'common', label: t('favsCommon'), heart: true, n: stays.filter(i => favsOf(i).length >= 2).length }] : [])];
    }
    const others = ((currentTrip() || {}).memberEmails || []).filter(e => e !== state.email);
    return [{ v: 'all', label: t('allPlaces'), n: base.length },
      { v: 'me', label: t('myFavs'), heart: true, n: base.filter(isMyFav).length },
      ...others.map(e => ({ v: e, label: t(/^[aeiouyhéèêâî]/i.test(firstName(e)) ? 'favsOfV' : 'favsOf', { name: firstName(e) }), heart: true, n: base.filter(p => favsOf(p).includes(e)).length })),
      ...(others.length ? [{ v: 'common', label: t('favsCommon'), heart: true, n: base.filter(p => favsOf(p).length >= 2).length }] : [])];
  }
  return [];
}
const FILTER_META = {
  area: { icon: 'pin', title: () => t('cityFilter') },
  cat: { icon: 'list', title: () => t('category') },
  fav: { icon: 'heart', title: () => t('favorites') },
  sort: { icon: 'star', title: () => t('sortBy') },
  airline: { icon: 'flight', title: () => t('airline') },
  stayArea: { icon: 'pin', title: () => t('cityFilter') },
  staySort: { icon: 'star', title: () => t('sortBy') },
};
function filterPill(dim) {
  const cur = state[dim];
  const def = dim === 'sort' ? 'name' : 'all';
  const active = dim === 'sort' ? cur === 'rating' : dim === 'staySort' ? cur !== 'date' : cur !== def;
  const opt = filterOptions(dim).find(o => o.v === cur);
  const label = dim === 'staySort' ? t('sortPill', { v: (filterOptions('staySort').find(o => o.v === cur) || {}).label || '' }) : dim === 'sort' ? t(cur === 'rating' ? 'sortPillRating' : 'sortPillName') : (active && opt ? opt.label : FILTER_META[dim].title());
  const dot = dim === 'cat' && active ? `<span class="dot" style="background:${CAT_COLORS[cur]}"></span>` : icon(FILTER_META[dim].icon, 16, dim === 'fav' && active);
  return `<button class="fpill ${active ? 'on' : ''} fpill-${dim}" data-action="filter-open" data-dim="${dim}" aria-haspopup="dialog">${dot}<span>${esc(label)}</span>${icon('back', 14)}</button>`;
}
function filterBar(dims) {
  const shown = dims.filter(d => filterOptions(d).length > 2 || (d === 'staySort' && state.items.filter(i => i.kind === 'stay').length > 1) || (d === 'sort' && state.places.some(p => typeof p.rating === 'number')) || (d === 'fav' && (state.tab === 'essentials' ? state.items.some(i => i.kind === state.ess && favsOf(i).length) : state.places.some(p => favsOf(p).length))));
  if (!shown.length) return '';
  const any = shown.some(d => d !== 'sort' && d !== 'staySort' && state[d] !== 'all');
  return `<div class="filter-bar" role="toolbar" aria-label="${esc(t('filters'))}">${shown.map(filterPill).join('')}
    ${any ? `<button class="fclear" data-action="filter-clear" data-dims="${shown.join(',')}">${esc(t('filterClear'))}</button>` : ''}</div>`;
}
function openFilterSheet(dim, anchor) {
  const cur = state[dim];
  const body = `<div class="opt-list">${filterOptions(dim).map(o => `
    <button class="opt ${o.v === cur ? 'on' : ''}" data-action="filter-set" data-dim="${dim}" data-v="${esc(o.v)}" aria-pressed="${o.v === cur}">
      ${o.dot ? `<span class="dot" style="background:${o.dot}"></span>` : o.heart ? icon('heart', 16, true) : ''}
      <span class="opt-label">${esc(o.label)}</span>
      ${o.n !== undefined ? `<span class="opt-n">${o.n}</span>` : ''}
      <span class="opt-check">${o.v === cur ? icon('check', 18) : ''}</span>
    </button>`).join('')}</div>`;
  openSheet(FILTER_META[dim].title(), body);
  if (wide() && anchor) { // PC : menu déroulant sous la pastille
    const r = anchor.getBoundingClientRect(), s = $('#sheet');
    s.classList.add('popover'); $('#sheet-backdrop').classList.add('clear');
    s.style.setProperty('--px', Math.min(r.left, innerWidth - 336) + 'px');
    s.style.setProperty('--py', Math.max(8, Math.min(r.bottom + 6, innerHeight - 320)) + 'px');
  }
}
function setFilter(dim, v) {
  state[dim] = v;
  if (dim === 'sort') { try { localStorage.setItem('tripbook-sort', v); } catch {} }
  if (dim === 'staySort') { try { localStorage.setItem('tripbook-staysort', v); } catch {} }
  if (dim === 'area' && state.cat !== 'all' && !state.places.some(p => inArea(p) && placeCat(p) === state.cat)) state.cat = 'all';
  if (!['sort', 'airline', 'staySort'].includes(dim)) resetMap();
}

// Note Google : « ★ 4,8 · 1 304 avis »
function ratingHtml(p) {
  if (typeof p.rating !== 'number') return '';
  const nf = new Intl.NumberFormat(currentLang === 'fr' ? 'fr-FR' : 'en-GB');
  const r = p.rating.toLocaleString(currentLang === 'fr' ? 'fr-FR' : 'en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const n = p.ratingCount ? ` · ${nf.format(p.ratingCount)} ${t('reviews')}` : '';
  return `<span class="rating" title="${esc(t('googleRating'))}">★ ${esc(r)}<small>${esc(n)}</small></span>`;
}
const filteredPlaces = () => state.places.filter(p => inSearch(p) && inArea(p) && inFav(p) && (state.cat === 'all' || (p.category || 'other') === state.cat));

function placeGroups() {
  const groups = Logic.groupByArea(filteredPlaces(), t('otherArea'));
  // Tri par note : meilleure note d'abord, puis le plus d'avis ; les lieux sans note à la fin
  if (state.sort === 'rating') groups.forEach(g => g.list.sort((a, b) =>
    (b.rating ?? -1) - (a.rating ?? -1) || (b.ratingCount || 0) - (a.ratingCount || 0) || (a.name || '').localeCompare(b.name || '')));
  // Dans chaque ville : par type, puis mes favoris, puis le nom ou la note (tri stable)
  groups.forEach(g => favsFirst(g.list).sort((a, b) => CATEGORIES.indexOf(placeCat(a)) - CATEGORIES.indexOf(placeCat(b))));
  return groups;
}
const placesShown = () => placeGroups().flatMap(g => g.list);

function placeSearch() {
  return `<div class="place-search">${icon('search', 18)}<input class="input" type="search" id="place-q" value="${esc(state.q)}" placeholder="${esc(t('placeSearchPh'))}" aria-label="${esc(t('placeSearchPh'))}" autocomplete="off" enterkeyhint="search"></div>`;
}

function renderPlaces() {
  if (!state.places.length) return `<div class="empty small"><p>${esc(t('emptyPlaces'))}</p></div>`;
  if (onMap()) return placeSearch() + viewBar(filterBar(['area', 'cat', 'fav', 'sort'])) + renderMapView(currentTrip());
  const groups = placeGroups();
  const sortBar = state.places.some(p => typeof p.rating === 'number') ? `<div class="sort-bar" role="group" aria-label="${esc(t('sortBy'))}">
    <span>${esc(t('sortBy'))}</span>
    <button class="seg ${state.sort === 'name' ? 'on' : ''}" data-action="sort" data-sort="name" aria-pressed="${state.sort === 'name'}">${esc(t('sortName'))}</button>
    <button class="seg ${state.sort === 'rating' ? 'on' : ''}" data-action="sort" data-sort="rating" aria-pressed="${state.sort === 'rating'}">★ ${esc(t('sortRating'))}</button>
  </div>` : '';
  return placeSearch() + viewBar(filterBar(['area', 'cat', 'fav', 'sort'])) + (groups.length ? '' : `<p class="map-empty">${esc(t('locNone'))}</p>`) + groups.map(g => `
    <section class="section"><h2 class="section-title">${icon('pin', 18)} ${esc(g.area)} <span class="count">${g.list.length}</span></h2>
      <div class="place-list">${g.list.map(placeCard).join('')}</div></section>`).join('');
}

function placeCard(p) {
  const c = p.category || 'other';
  const img = safeImg(p.photo);
  const mine = isMyFav(p);
  const others = favsOf(p).filter(e => e !== state.email);
  return `<article class="place" data-action="edit-place" data-id="${esc(p.id)}" tabindex="0">
    ${img ? `<img class="place-img" src="${esc(img)}" alt="" loading="lazy">` : `<div class="place-img place-img-empty">${icon(c, 24)}</div>`}
    <div class="place-body">
      <div class="place-cat"><span class="dot" style="background:${CAT_COLORS[c]}"></span>${esc(t('cats.' + c))}${ratingHtml(p)}</div>
      <div class="place-top"><h3 class="place-name">${esc(p.name)}</h3>${recoBadge(p)}</div>
      ${p.notes ? `<p class="place-notes">${esc(p.notes)}</p>` : ''}
      <div class="place-actions">
        <button class="mini-btn fav-btn ${mine ? 'on' : ''}" data-action="toggle-fav" data-id="${esc(p.id)}" aria-pressed="${mine}" aria-label="${esc(mine ? t('removeFav') : t('addFav'))}">${icon('heart', 18, mine)}</button>
        ${others.length ? `<span class="fav-others" title="${esc(others.join(', '))}">${icon('heart', 14, true)} ${esc(others.map(firstName).join(', '))}</span>` : ''}
        ${planButton(p)}
        ${p.notes ? '' : `<button class="mini-btn" data-action="note-place" data-id="${esc(p.id)}">${icon('plus', 14)} ${esc(t('note'))}</button>`}
        ${p.lat != null ? `<a class="mini-btn" href="${esc(mapsUrl(p.lat, p.lng))}" target="_blank" rel="noopener">${icon('pin', 16)} Maps</a>` : ''}
        ${safeUrl(p.link) ? `<a class="mini-btn" href="${esc(safeUrl(p.link))}" target="_blank" rel="noopener">${icon('link', 16)}</a>` : ''}
      </div>
    </div></article>`;
}

// ---------- Feuilles (bottom sheets) ----------
let sheetCleanup = null;
function openSheet(title, bodyHtml, onMount) {
  closeSheet();
  const sheet = $('#sheet');
  sheet.innerHTML = `<div class="sheet-handle"></div><header class="sheet-head"><h2 id="sheet-title">${esc(title)}</h2><button class="icon-btn" data-action="close-sheet" aria-label="${esc(t('close'))}">${icon('x')}</button></header><div class="sheet-body">${bodyHtml}</div>`;
  sheet.classList.remove('hidden');
  $('#sheet-backdrop').classList.remove('hidden');
  document.body.classList.add('sheet-open');
  requestAnimationFrame(() => sheet.classList.add('open'));
  sheetCleanup = onMount ? onMount(sheet) : null;
}
function closeSheet() {
  if (typeof sheetCleanup === 'function') sheetCleanup();
  sheetCleanup = null;
  const sheet = $('#sheet');
  if (!sheet) return;
  sheet.classList.remove('open', 'popover');
  $('#sheet-backdrop').classList.remove('clear');
  sheet.classList.add('hidden');
  sheet.innerHTML = '';
  $('#sheet-backdrop').classList.add('hidden');
  document.body.classList.remove('sheet-open');
}

// Champs de formulaire
function fieldHtml(f, v) {
  const id = 'f-' + f.name;
  const val = v ?? '';
  const req = f.required ? ' required' : '';
  let input;
  if (f.type === 'textarea') input = `<textarea id="${id}" name="${f.name}" class="input" rows="3" placeholder="${esc(f.ph || '')}"${f.max ? ` maxlength="${f.max}"` : ''}>${esc(val)}</textarea>`;
  else if (f.type === 'select') input = `<select id="${id}" name="${f.name}" class="input">${f.options.map(([k, l]) => `<option value="${esc(k)}" ${k === val ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  else if (f.type === 'cats') input = `<div class="cat-picker" role="radiogroup">${CATEGORIES.map(c => `<label class="cat-opt"><input type="radio" name="${f.name}" value="${c}" ${c === (val || 'other') ? 'checked' : ''}><span style="--c:${CAT_COLORS[c]}">${icon(c, 16)} ${esc(t('cats.' + c))}</span></label>`).join('')}</div>`;
  else input = `<input id="${id}" name="${f.name}" class="input" type="${f.type || 'text'}" value="${esc(val)}" placeholder="${esc(f.ph || '')}"${f.list ? ` list="${f.list}"` : ''}${f.type === 'email' ? ' autocomplete="email"' : ''}${req}>`;
  return `<div class="field ${f.half ? 'half' : ''}"><label for="${id}">${esc(f.label)}</label>${input}${f.hint ? `<div class="form-hint">${esc(f.hint)}</div>` : ''}<div class="form-error hidden" data-err="${f.name}"></div></div>`;
}

function readForm(form, fields) {
  const out = {};
  let ok = true;
  for (const f of fields) {
    let v;
    if (f.type === 'cats') v = (form.querySelector(`input[name="${f.name}"]:checked`) || {}).value || 'other';
    else v = (form.elements[f.name]?.value ?? '').trim();
    const err = form.querySelector(`[data-err="${f.name}"]`);
    if (f.required && !v) { ok = false; err.textContent = t('required'); err.classList.remove('hidden'); }
    else if (err) err.classList.add('hidden');
    out[f.name] = v;
  }
  return ok ? out : null;
}

// Formulaire générique avec composants optionnels (emplacement, photo)
function openForm({ title, fields, values = {}, withLocation, withPhoto, withFav, onSave, onDelete, deleteConfirm, datalist }) {
  const loc = withLocation ? { lat: values.lat ?? null, lng: values.lng ?? null } : null;
  const photo = withPhoto ? { photo: values.photo || '', photoCredit: values.photoCredit || '' } : null;
  const body = `<form class="form" novalidate>
      <div class="fields">${fields.map(f => fieldHtml(f, values[f.name])).join('')}</div>
      ${datalist ? `<datalist id="${datalist.id}">${datalist.options.map(o => `<option value="${esc(o)}">`).join('')}</datalist>` : ''}
      ${withLocation ? locationPickerHtml() : ''}
      ${withPhoto ? `<div class="field"><label>${esc(t('photo'))}</label><div class="photo-slot" data-photo-slot></div></div>` : ''}
      ${withFav ? `<div class="field form-fav"><button type="button" class="btn fav-btn" data-form-fav aria-pressed="false"></button></div>` : ''}
      <div class="form-actions">
        ${onDelete ? `<button type="button" class="btn danger" data-form-delete>${icon('trash', 18)} ${esc(t('delete'))}</button>` : ''}
        <button type="submit" class="btn primary">${esc(t('save'))}</button>
      </div></form>`;
  openSheet(title, body, sheet => {
    const form = $('form', sheet);
    const cleanups = [];
    if (loc) cleanups.push(mountLocationPicker(sheet, loc, form));
    if (photo) mountPhotoSlot($('[data-photo-slot]', sheet), photo, () => form.elements.name?.value || form.elements.title?.value || form.elements.area?.value || '');
    let fav = false;
    const favBtn = $('[data-form-fav]', form);
    if (favBtn) {
      const drawFav = () => {
        favBtn.classList.toggle('on', fav);
        favBtn.setAttribute('aria-pressed', fav);
        favBtn.innerHTML = `${icon('heart', 18, fav)} <span>${esc(t(fav ? 'favorite' : 'addFav'))}</span>`;
      };
      favBtn.addEventListener('click', () => { fav = !fav; drawFav(); });
      drawFav();
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = readForm(form, fields);
      if (!data) return;
      if (loc) Object.assign(data, { lat: loc.lat, lng: loc.lng });
      if (photo) Object.assign(data, photo);
      onSave(data, fav);
      closeSheet();
      toast(t('saved'));
    });
    const del = $('[data-form-delete]', sheet);
    if (del) del.addEventListener('click', () => {
      if (!confirm(deleteConfirm || t('confirmDelete', { name: values.title || values.name || values.from || '' }))) return;
      onDelete();
      closeSheet();
      toast(t('deleted'));
    });
    const first = $('input:not([type=radio]), textarea', form);
    if (first && !values.id && matchMedia('(pointer:fine)').matches) first.focus();
    return () => cleanups.forEach(c => c && c());
  });
}

// ---------- Emplacement : recherche, lien Google Maps ou clic sur la carte ----------
function locationPickerHtml() {
  return `<div class="field"><label>${esc(t('location'))}</label>
    <div class="loc-search"><input class="input" type="text" data-loc-q placeholder="${esc(t('locSearchPh'))}"><button type="button" class="btn" data-loc-go>${icon('search', 18)}<span class="sr-only">${esc(t('locSearch'))}</span></button></div>
    <div class="form-hint" data-loc-msg>${esc(t('locHint'))}</div>
    <div class="loc-results" data-loc-results></div>
    <div class="mini-map" data-loc-map></div>
    <button type="button" class="btn link small" data-loc-clear>${esc(t('locClear'))}</button></div>`;
}

function guessCenter() {
  const pts = [...state.places, ...state.items].filter(p => p.lat != null);
  if (pts.length) return { lat: pts.reduce((s, p) => s + p.lat, 0) / pts.length, lng: pts.reduce((s, p) => s + p.lng, 0) / pts.length, zoom: 7 };
  const c = currentTrip()?.center;
  return c ? { ...c, zoom: 6 } : { lat: 20, lng: 10, zoom: 2 };
}

function mountLocationPicker(sheet, loc, form) {
  const q = $('[data-loc-q]', sheet), msg = $('[data-loc-msg]', sheet), results = $('[data-loc-results]', sheet);
  let map = null, marker = null;
  const setLoc = (lat, lng, zoom) => {
    loc.lat = lat == null ? null : Math.round(lat * 1e6) / 1e6;
    loc.lng = lng == null ? null : Math.round(lng * 1e6) / 1e6;
    if (!map) return;
    if (loc.lat == null) { if (marker) { marker.remove(); marker = null; } return; }
    if (!marker) {
      marker = L.marker([loc.lat, loc.lng], { draggable: true, icon: pinIcon('#E8613C', 'pin') }).addTo(map);
      marker.on('dragend', () => { const p = marker.getLatLng(); setLoc(p.lat, p.lng); });
    } else marker.setLatLng([loc.lat, loc.lng]);
    map.setView([loc.lat, loc.lng], zoom || Math.max(map.getZoom(), 14));
  };
  if (typeof L !== 'undefined') {
    const c = loc.lat != null ? { lat: loc.lat, lng: loc.lng, zoom: 15 } : guessCenter();
    map = L.map($('[data-loc-map]', sheet), { zoomControl: false, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView([c.lat, c.lng], c.zoom);
    addBaseLayer(map);
    map.on('click', e => setLoc(e.latlng.lat, e.latlng.lng, map.getZoom()));
    if (loc.lat != null) setLoc(loc.lat, loc.lng, 15);
    setTimeout(() => { if (map._mapPane) map.invalidateSize(); }, 300);
  }
  const tryLink = () => {
    const v = q.value.trim();
    if (!v) return false;
    const c = Logic.parseCoords(v);
    if (c) {
      setLoc(c.lat, c.lng, 15);
      const nm = Logic.parsePlaceName(v);
      const nameInput = form.elements.name || form.elements.title;
      if (nm && nameInput && !nameInput.value) nameInput.value = nm;
      msg.textContent = t('locFound');
      results.innerHTML = '';
      return true;
    }
    if (Logic.isShortMapsLink(v)) { msg.textContent = t('locShortLink'); return true; }
    return false;
  };
  const search = async () => {
    if (tryLink()) return;
    const v = q.value.trim();
    if (!v) return;
    msg.textContent = t('searching');
    try {
      const r = await fetch(`${NOMINATIM}/search?format=json&limit=5&accept-language=${currentLang}&q=${encodeURIComponent(v)}`);
      const list = await r.json();
      msg.textContent = list.length ? '' : t('locNone');
      results.innerHTML = list.map((x, i) => `<button type="button" class="loc-result" data-i="${i}">${icon('pin', 16)} <span>${esc(x.display_name)}</span></button>`).join('');
      $$('.loc-result', results).forEach(b => b.addEventListener('click', () => {
        const x = list[+b.dataset.i];
        setLoc(parseFloat(x.lat), parseFloat(x.lon), 15);
        const addr = form.elements.address;
        if (addr && !addr.value) addr.value = x.display_name.split(',').slice(0, 3).join(',');
        results.innerHTML = '';
        msg.textContent = t('locFound');
      }));
    } catch { msg.textContent = t('errGeneric'); }
  };
  q.addEventListener('paste', () => setTimeout(tryLink, 0));
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); search(); } });
  $('[data-loc-go]', sheet).addEventListener('click', search);
  $('[data-loc-clear]', sheet).addEventListener('click', () => { setLoc(null, null); msg.textContent = t('locHint'); });
  return () => { if (map) { map.stop(); map.remove(); } };
}

// ---------- Images : photos du téléphone ou recherche Wikimedia Commons ----------
function loadImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}

// Redimensionne et compresse en JPEG pour tenir dans un document Firestore (limite 1 Mo).
async function compressImage(file, maxSide, maxBytes) {
  const img = await loadImage(file);
  let side = maxSide;
  for (let attempt = 0; attempt < 6; attempt++) {
    const scale = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const q of [0.8, 0.7, 0.6, 0.5]) {
      const url = canvas.toDataURL('image/jpeg', q);
      if (url.length * 0.75 <= maxBytes) return url;
    }
    side = Math.round(side * 0.75);
  }
  throw new Error('too-big');
}

async function searchCommons(query) {
  const params = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '24',
    gsrsearch: `${query} filetype:bitmap`, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '1280',
    iiextmetadatafilter: 'Artist|LicenseShortName'
  });
  const r = await fetch(`${COMMONS}?${params}`);
  const data = await r.json();
  const pages = Object.values(data.query?.pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  return pages.map(p => {
    const ii = p.imageinfo?.[0];
    if (!ii?.thumburl) return null;
    const artist = (ii.extmetadata?.Artist?.value || '').replace(/<[^>]+>/g, '').trim().split('\n')[0].replace(/\s+/g, ' ').slice(0, 60);
    const license = ii.extmetadata?.LicenseShortName?.value || '';
    return {
      url: ii.thumburl,
      thumb: ii.thumburl.replace(/\/\d+px-/, '/330px-'),
      credit: t('imgCredit', { who: [artist || 'Wikimedia', license].filter(Boolean).join(', ') })
    };
  }).filter(Boolean);
}

// Sélecteur d'image réutilisable (couverture et photos des lieux)
function imagePickerHtml(defaultQuery) {
  return `<div class="img-picker">
    <label class="btn file-btn">${icon('photo', 18)} ${esc(t('fromPhone'))}<input type="file" accept="image/*" data-img-file hidden></label>
    <div class="loc-search"><input class="input" type="search" data-img-q value="${esc(defaultQuery || '')}" placeholder="${esc(t('searchPh'))}"><button type="button" class="btn" data-img-go>${icon('search', 18)} ${esc(t('searchImages'))}</button></div>
    <div class="form-hint" data-img-msg></div>
    <div class="img-grid" data-img-grid></div></div>`;
}

function mountImagePicker(root, { maxSide, maxBytes, onPick }) {
  const msg = $('[data-img-msg]', root), grid = $('[data-img-grid]', root), q = $('[data-img-q]', root);
  $('[data-img-file]', root).addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    msg.textContent = '…';
    try { onPick({ src: await compressImage(file, maxSide, maxBytes), credit: '' }); }
    catch { msg.textContent = t('photoTooBig'); }
  });
  const run = async () => {
    const v = q.value.trim();
    if (!v) return;
    msg.textContent = t('searching');
    grid.innerHTML = '';
    try {
      const list = await searchCommons(v);
      msg.textContent = list.length ? '' : t('locNone');
      grid.innerHTML = list.map((x, i) => `<button type="button" class="img-cell" data-i="${i}"><img src="${esc(x.thumb)}" alt="" loading="lazy"></button>`).join('');
      $$('.img-cell', grid).forEach(b => b.addEventListener('click', () => onPick({ src: list[+b.dataset.i].url, credit: list[+b.dataset.i].credit })));
    } catch { msg.textContent = t('errGeneric'); }
  };
  $('[data-img-go]', root).addEventListener('click', run);
  q.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
}

function mountPhotoSlot(slot, photo, queryFn) {
  const draw = (pickerOpen) => {
    const src = safeImg(photo.photo);
    slot.innerHTML = `${src ? `<img class="photo-preview" src="${esc(src)}" alt="">` : ''}
      <div class="photo-btns">
        <button type="button" class="btn small" data-ph-toggle>${icon('photo', 16)} ${esc(src ? t('changePhoto') : t('addPhoto'))}</button>
        ${src ? `<button type="button" class="btn link small" data-ph-remove>${esc(t('removePhoto'))}</button>` : ''}
      </div>${pickerOpen ? imagePickerHtml(queryFn()) : ''}`;
    $('[data-ph-toggle]', slot).addEventListener('click', () => draw(!pickerOpen));
    const rm = $('[data-ph-remove]', slot);
    if (rm) rm.addEventListener('click', () => { photo.photo = ''; photo.photoCredit = ''; draw(false); });
    if (pickerOpen) mountImagePicker(slot, {
      maxSide: 900, maxBytes: 120000,
      onPick: ({ src, credit }) => { photo.photo = src; photo.photoCredit = credit; draw(false); }
    });
  };
  draw(false);
}

// ---------- Actions : voyages ----------
function tripFields() {
  return [
    { name: 'title', label: t('tripTitle'), ph: t('tripTitlePh'), required: true },
    { name: 'destination', label: t('tripDest'), ph: t('tripDestPh'), hint: t('tripDestHint') },
    { name: 'startDate', label: t('start'), type: 'date', half: true },
    { name: 'endDate', label: t('end'), type: 'date', half: true },
    { name: 'description', label: t('tripDesc'), type: 'textarea', ph: t('tripDescPh'), max: 500 },
  ];
}

async function geocodeCenter(q) {
  if (!q) return null;
  try {
    const r = await fetch(`${NOMINATIM}/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
    const [x] = await r.json();
    return x ? { lat: +(+x.lat).toFixed(4), lng: +(+x.lon).toFixed(4) } : null;
  } catch { return null; }
}

function newTrip() {
  openForm({
    title: t('newTrip'), fields: tripFields(),
    onSave: data => {
      const id = Store.addTrip({ ...data, cover: '', coverCredit: '', ownerUid: state.user.uid, ownerEmail: state.email, memberEmails: [state.email] });
      geocodeCenter(data.destination || data.title).then(c => { if (c) Store.updateTrip(id, { center: c }); });
      state.pendingTripId = id;
      go(`#/trip/${encodeURIComponent(id)}`);
      setTimeout(openCoverPicker, 400);
    }
  });
}

function editTrip() {
  const trip = currentTrip();
  openForm({
    title: t('editTrip'), fields: tripFields(), values: trip,
    onSave: data => {
      Store.updateTrip(trip.id, data);
      if ((data.destination || data.title) !== (trip.destination || trip.title) || !trip.center)
        geocodeCenter(data.destination || data.title).then(c => { if (c) Store.updateTrip(trip.id, { center: c }); });
    },
    deleteConfirm: t('confirmDeleteTrip', { name: trip.title }),
    onDelete: isOwner(trip) ? async () => {
      go('#/');
      try { await Store.deleteTrip(trip.id); } catch (e) { fail(e); }
    } : null
  });
}

function openCoverPicker() {
  const trip = currentTrip();
  if (!trip) return;
  const body = `${safeImg(trip.cover) ? `<img class="photo-preview wide" src="${esc(safeImg(trip.cover))}" alt="">` : ''}
    ${imagePickerHtml(trip.destination || trip.title)}
    ${trip.cover ? `<button type="button" class="btn link small" data-cover-remove>${esc(t('noCover'))}</button>` : ''}`;
  openSheet(t('cover'), body, sheet => {
    mountImagePicker(sheet, {
      maxSide: 1600, maxBytes: 450000,
      onPick: ({ src, credit }) => { Store.updateTrip(trip.id, { cover: src, coverCredit: credit }); closeSheet(); toast(t('saved')); }
    });
    const rm = $('[data-cover-remove]', sheet);
    if (rm) rm.addEventListener('click', () => { Store.updateTrip(trip.id, { cover: '', coverCredit: '' }); closeSheet(); });
  });
}

// ---------- Partage ----------
function openShare() {
  const trip = currentTrip();
  if (!trip) return;
  const owner = isOwner(trip);
  const members = trip.memberEmails || [];
  const appUrl = location.origin + location.pathname;
  const body = `<p class="sheet-text">${esc(t('shareText'))}</p>
    <ul class="members">${members.map(e => `<li>
      <span class="avatar">${esc(nameFromEmail(e).slice(0, 1).toUpperCase())}</span>
      <span class="member-email">${esc(e)}${e === state.email ? ` <em>(${esc(t('you'))})</em>` : ''}</span>
      ${e === trip.ownerEmail ? `<span class="tag">${esc(t('owner'))}</span>` : ''}
      ${owner && e !== trip.ownerEmail ? `<button class="mini-btn" data-member-invite="${esc(e)}" aria-label="${esc(t('invite'))}">${icon('share', 14)}</button><button class="mini-btn" data-member-remove="${esc(e)}" aria-label="${esc(t('removeMember'))}">${icon('x', 14)}</button>` : ''}
    </li>`).join('')}</ul>
    ${owner ? `<form class="share-add" novalidate><input class="input" type="email" name="email" placeholder="${esc(t('emailInvitePh'))}" autocomplete="off"><button class="btn primary" type="submit">${esc(t('addEmail'))}</button></form><div class="form-error hidden" data-share-err></div>`
      : `<p class="form-hint">${esc(t('onlyOwner'))}</p><button class="btn danger small" data-leave>${esc(t('leaveTrip'))}</button>`}`;
  const invite = email => {
    const text = t('inviteMsg', { trip: trip.title, email, url: appUrl });
    if (navigator.share) navigator.share({ title: t('appName'), text }).catch(() => {});
    else location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(t('appName') + ' · ' + trip.title)}&body=${encodeURIComponent(text)}`;
  };
  openSheet(t('shareTitle'), body, sheet => {
    const form = $('.share-add', sheet);
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const email = Logic.normalizeEmail(form.elements.email.value);
      const err = $('[data-share-err]', sheet);
      const show = m => { err.textContent = m; err.classList.remove('hidden'); };
      if (!Logic.isEmail(email)) return show(t('errEmail'));
      if (members.includes(email)) return show(t('alreadyMember'));
      if (members.length >= MAX_MEMBERS) return show(t('maxMembers'));
      Store.updateTrip(trip.id, { memberEmails: [...members, email] });
      setTimeout(() => { openShare(); }, 50);
      invite(email);
    });
    $$('[data-member-invite]', sheet).forEach(b => b.addEventListener('click', () => invite(b.dataset.memberInvite)));
    $$('[data-member-remove]', sheet).forEach(b => b.addEventListener('click', () => {
      const e = b.dataset.memberRemove;
      if (!confirm(t('confirmDelete', { name: e }))) return;
      Store.updateTrip(trip.id, { memberEmails: members.filter(x => x !== e) });
      setTimeout(openShare, 50);
    }));
    const leave = $('[data-leave]', sheet);
    if (leave) leave.addEventListener('click', () => {
      if (!confirm(t('confirmLeave', { name: trip.title }))) return;
      Store.updateTrip(trip.id, { memberEmails: members.filter(x => x !== state.email) });
      closeSheet();
      go('#/');
    });
  });
}

// ---------- Actions : éléments logistiques ----------
const stageOptions = () => [['option', t('st.idea')], ['chosen', t('st.chosen')], ['booked', t('st.booked')]];
function itemFields(kind) {
  if (kind === 'stay') return [
    { name: 'status', label: t('status'), type: 'select', options: stageOptions(), half: true },
    { name: 'price', label: t('price'), ph: '200 SGD / nuit', half: true },
    { name: 'title', label: t('hotelName'), required: true },
    { name: 'area', label: t('island'), ph: 'Koh Phangan', list: 'areas-list', half: true },
    { name: 'address', label: t('address'), half: true },
    { name: 'date', label: t('checkIn'), type: 'date', half: true },
    { name: 'endDate', label: t('checkOut'), type: 'date', half: true },
    { name: 'time', label: t('checkInTime'), type: 'time', half: true },
    { name: 'ref', label: t('bookingRef'), half: true },
    { name: 'phone', label: t('phone'), type: 'tel', half: true },
    { name: 'link', label: t('link'), type: 'url', ph: t('linkPh'), half: true },
    { name: 'notes', label: t('notesField'), type: 'textarea' },
  ];
  if (kind === 'transfer') return [
    { name: 'status', label: t('status'), type: 'select', options: stageOptions(), half: true },
    { name: 'price', label: t('price'), ph: '300 THB', half: true },
    { name: 'mode', label: t('mode'), type: 'select', options: TRANSFER_MODES.map(m => [m, t('modes.' + m)]) },
    { name: 'from', label: t('from'), required: true, half: true },
    { name: 'to', label: t('to'), required: true, half: true },
    { name: 'date', label: t('date'), type: 'date', half: true },
    { name: 'time', label: t('time'), type: 'time', half: true },
    { name: 'arrTime', label: t('arrTime'), type: 'time', half: true },
    { name: 'company', label: t('company'), half: true },
    { name: 'ref', label: t('bookingRef'), half: true },
    { name: 'phone', label: t('phone'), type: 'tel', half: true },
    { name: 'link', label: t('link'), type: 'url', ph: t('linkPh'), half: true },
    { name: 'notes', label: t('notesField'), type: 'textarea' },
  ];
  return [
    { name: 'title', label: t('noteTitle'), ph: t('noteTitlePh'), required: true },
    { name: 'notes', label: t('text'), type: 'textarea' },
    { name: 'link', label: t('link'), type: 'url', ph: t('linkPh') },
  ];
}

function openItemForm(kind, item) {
  if (kind === 'flight') return openFlightForm(item);
  const trip = currentTrip();
  openForm({
    title: item ? t(kind) : `${t('add')} · ${t(kind)}`,
    fields: itemFields(kind), values: item ? { status: 'booked', ...item } : { status: 'option' },
    withLocation: kind === 'stay', withPhoto: kind === 'stay',
    datalist: kind === 'stay' ? { id: 'areas-list', options: knownAreas().sort() } : null,
    onSave: data => {
      // Une photo changée à la main remplace la galerie
      if (kind === 'stay' && data.photo !== ((item && item.photos && item.photos[0]) || (item && item.photo) || '')) data.photos = data.photo ? [data.photo] : [];
      item ? Store.updateSub(trip.id, 'items', item.id, data) : Store.addSub(trip.id, 'items', { kind, ...data });
    },
    onDelete: item ? () => Store.deleteSub(trip.id, 'items', item.id) : null
  });
}

function chooseItemKind() {
  openSheet(t('addWhat'), `<div class="kind-grid">${KINDS.map(k => `<button class="kind-btn" data-action="new-item" data-kind="${k}">${icon(k === 'transfer' ? 'car' : k, 26)}<span>${esc(t(k))}</span></button>`).join('')}</div>`);
}

// ---------- Actions : lieux ----------
function openPlaceForm(place, at) {
  const trip = currentTrip();
  const areas = [...new Set(state.places.map(p => p.area).filter(Boolean))].sort();
  openForm({
    title: place ? place.name : t('addPlace'),
    fields: [
      { name: 'name', label: t('placeName'), ph: t('placeNamePh'), required: true },
      { name: 'category', label: t('category'), type: 'cats' },
      { name: 'area', label: t('area'), ph: t('areaPh'), hint: t('areaHint'), list: 'areas-list' },
      { name: 'reco', label: t('reco'), ph: t('recoPh') },
      { name: 'notes', label: t('notesField'), type: 'textarea' },
      { name: 'link', label: t('link'), type: 'url', ph: t('linkPh') },
    ],
    datalist: { id: 'areas-list', options: areas },
    values: place || { ...(at || {}), category: state.cat !== 'all' ? state.cat : 'other', area: state.area !== 'all' ? state.area : '' },
    withLocation: true, withPhoto: true, withFav: !place,
    onSave: (data, fav) => place ? Store.updateSub(trip.id, 'places', place.id, data) : Store.addSub(trip.id, 'places', { ...data, done: false, favBy: fav ? [state.email] : [] }),
    onDelete: place ? () => Store.deleteSub(trip.id, 'places', place.id) : null
  });
}

// ---------- Menu ----------
function changeLang(pref) {
  const before = currentLang;
  setLang(pref);
  closeSheet();
  if (currentLang === before) return;
  if (DEMO) { location.reload(); return; } // le voyage d'exemple est écrit dans une seule langue
  refreshLang();
}
function refreshLang() {
  if (!DEMO && window.firebase && firebase.apps.length) firebase.auth().languageCode = currentLang; // e-mails de connexion
  render();
}
window.addEventListener('languagechange', () => {
  if (langPref !== 'auto') return;
  useLang();
  refreshLang();
});

function openMenu() {
  openSheet(t('appName'), `
    <div class="menu-user">${icon('share', 18)} ${esc(state.user.email)}</div>
    <div class="menu-lang" role="group" aria-label="${esc(t('language'))}">
      <div class="menu-lang-title">${icon('globe')} ${esc(t('language'))}</div>
      <div class="opt-list">${[['auto', t('langAuto')], ['fr', 'Français'], ['en', 'English']].map(([v, label]) => `<button class="opt ${langPref === v ? 'on' : ''}" data-action="set-lang" data-lang="${v}" aria-pressed="${langPref === v}"><span class="opt-label"${v === 'auto' ? '' : ` lang="${v}"`}>${esc(label)}</span><span class="opt-check">${langPref === v ? icon('check', 18) : ''}</span></button>`).join('')}</div>
    </div>
    <button class="menu-item" data-action="logout">${icon('logout')} ${esc(t('logout'))}</button>
    ${DEMO ? '' : `<button class="menu-item" data-action="delete-account">${icon('trash')} ${esc(t('deleteAccount'))}</button>`}
    <a class="menu-privacy" href="privacy-policy.html?lang=${currentLang}">${esc(t('privacy'))}</a>`);
}

// ---------- Délégation des clics ----------
// Phase de capture : les popups Leaflet bloquent la propagation des clics.
document.addEventListener('click', e => {
  const link = e.target.closest('a[href]');
  if (link && !link.dataset.action) return;
  if (e.target.closest('.stay-gallery')) return; // liens normaux (Maps, onglets…), y compris dans une carte
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  const trip = currentTrip();
  e.preventDefault();
  if (handleMapAction(a, el) || handleChooseAction(a, el, trip) || handleDayAction(a, el, trip)) return;
  switch (a) {
    case 'close-sheet': closeSheet(); break;
    case 'gallery': { const g = el.parentElement.querySelector('.stay-gallery'); g.scrollBy({ left: (el.dataset.dir === 'next' ? 1 : -1) * g.clientWidth, behavior: 'smooth' }); break; }
    case 'menu': openMenu(); break;
    case 'logout': closeSheet(); logout(); break;
    case 'delete-account': openDeleteAccount(); break;
    case 'toggle-lang': changeLang(currentLang === 'fr' ? 'en' : 'fr'); break; // écran de connexion
    case 'set-lang': changeLang(el.dataset.lang); break;
    case 'new-trip': newTrip(); break;
    case 'edit-trip': editTrip(); break;
    case 'cover': openCoverPicker(); break;
    case 'share': openShare(); break;
    case 'add-item': chooseItemKind(); break;
    case 'new-item': openItemForm(el.dataset.kind); break;
    case 'add-place': openPlaceForm(); break;
    case 'add-place-at': if (state.map) state.map.closePopup(); openPlaceForm(null, { lat: +el.dataset.lat, lng: +el.dataset.lng }); break;
    case 'toggle-item-fav': {
      const it = state.items.find(x => x.id === el.dataset.id);
      if (it && trip) Store.setFav(trip.id, 'items', it.id, state.email, !isMyFav(it));
      break;
    }
    case 'toggle-fav': {
      const p = state.places.find(x => x.id === el.dataset.id);
      if (p && trip) Store.setFav(trip.id, 'places', p.id, state.email, !isMyFav(p));
      break;
    }
    case 'fav-filter': state.fav = state.fav === el.dataset.fav ? 'all' : el.dataset.fav; state.mapTouched = false; state.mapView = null; render(); break;
    case 'toggle-done': {
      const p = state.places.find(x => x.id === el.dataset.id);
      if (p && trip) Store.updateSub(trip.id, 'places', p.id, { done: !p.done });
      break;
    }
    case 'filter-open': openFilterSheet(el.dataset.dim, el); break;
    case 'filter-set': setFilter(el.dataset.dim, el.dataset.v); closeSheet(); render(); break;
    case 'filter-clear': el.dataset.dims.split(',').filter(d => d !== 'sort' && d !== 'staySort').forEach(d => setFilter(d, 'all')); render(); break;
    case 'cat': state.cat = el.dataset.cat; render(); break;
    case 'airline': state.airline = el.dataset.airline; render(); break;
    case 'ess-tab': state.fav = 'all'; resetMap(); state.ess = el.dataset.kind; try { localStorage.setItem('tripbook-ess', state.ess); } catch {} render(); showMap(); break;
    case 'sort': state.sort = el.dataset.sort; try { localStorage.setItem('tripbook-sort', state.sort); } catch {} render(); break;
    case 'toggle-flight': { const id = el.dataset.id; state.openFlights.has(id) ? state.openFlights.delete(id) : state.openFlights.add(id); render(); break; }
    case 'area': {
      state.area = el.dataset.area;
      // Une catégorie absente de cette ville ne doit pas tout masquer
      if (state.cat !== 'all' && !state.places.some(p => inArea(p) && (p.category || 'other') === state.cat)) state.cat = 'all';
      state.mapTouched = false; state.mapView = null; // recadrer la carte sur la ville
      render(); break;
    }
    case 'copy': {
      navigator.clipboard?.writeText(el.dataset.text).then(() => toast(t('copied'))).catch(() => {});
      break;
    }
  }
}, true);

// Garde ouverte la liste d'options d'un jour quand l'écran se redessine
let searchTimer = null;
function onSearch(e) {
  if (e.target.id !== 'place-q') return;
  clearTimeout(searchTimer);
  if (e.isComposing) return;
  state.q = e.target.value;
  searchTimer = setTimeout(() => { resetMap(); render(); }, 180);
}
document.addEventListener('input', onSearch);
document.addEventListener('compositionend', onSearch);
document.addEventListener('toggle', e => {
  if (!e.target.matches || !e.target.matches('.pick')) return;
  if (e.target.open) state.openPick = e.target.dataset.key;
  else if (state.openPick === e.target.dataset.key) state.openPick = null;
}, true);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card[tabindex], .place[tabindex], .mc[tabindex]')) { e.preventDefault(); e.target.click(); }
});
$('#sheet-backdrop').addEventListener('click', closeSheet);
window.addEventListener('hashchange', () => { closeSheet(); onRoute(); });
window.addEventListener('offline', () => toast(t('offline')));

// ---------- Démarrage ----------
document.documentElement.lang = currentLang;
applyStaticI18n();
if (DEMO) start(Store.demoUser);
else setupAuth();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    // Appli installée : vérifier s'il y a une nouvelle version à chaque retour dessus
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
  // Nouvelle version prise en main : recharger une fois, sauf si un formulaire est ouvert
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading || document.body.classList.contains('sheet-open')) return;
    reloading = true;
    location.reload();
  });
}
