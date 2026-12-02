// ============================================================
// Vue « Carte » : la même liste que l'écran (mêmes filtres, même tri), posée sur une carte.
// Écrans : hôtels, transferts, lieux, jours. Sous la carte, une fiche par repère.
// ============================================================

const MAP_SCREENS = ['stay', 'transfer', 'places', 'days'];
function screenKey() {
  const k = state.tab === 'essentials' ? state.ess : state.tab;
  return MAP_SCREENS.includes(k) ? k : null;
}
// PC : menu à gauche dès 1000 px ; liste et carte côte à côte dès 1200 px (mêmes seuils que style.css)
const mqWide = matchMedia('(min-width: 1000px)'), mqSplit = matchMedia('(min-width: 1200px)');
const wide = () => mqWide.matches;
const split = () => mqSplit.matches && !!screenKey();
[mqWide, mqSplit].forEach(q => q.addEventListener('change', () => { if (typeof render === 'function') { closeSheet(); render(); } }));
const onMap = () => { if (split()) return false; const k = screenKey(); return !!k && state.mapOn.includes(k); };
function resetMap() { state.mapTouched = false; state.mapView = null; state.mapSel = null; }
function setMapOn(key, on) {
  state.mapOn = state.mapOn.filter(k => k !== key).concat(on ? [key] : []);
  try { localStorage.setItem('tripbook-mapon', state.mapOn.join(',')); } catch {}
  resetMap();
}

// Barre du haut : filtres à gauche, Liste | Carte à droite
function viewBar(left) {
  const on = onMap();
  const b = (v, ic, label) => `<button class="vt-btn ${on === v ? 'on' : ''}" data-action="view-mode" data-v="${v ? 'map' : 'list'}" aria-pressed="${on === v}" aria-label="${esc(label)}">${icon(ic, 18)}</button>`;
  return `<div class="view-bar"><div class="view-left">${left}</div><div class="vt" role="group" aria-label="${esc(t('viewMode'))}">${b(false, 'list', t('viewList'))}${b(true, 'map', t('viewMap'))}</div></div>`;
}

// ---------- Repères ----------
const hasLoc = x => typeof x.lat === 'number' && typeof x.lng === 'number';
function stayPoint(s, extra = {}) {
  const st = Logic.stage(s), opt = st === 'idea';
  const price = stayNight(s), cur = (String(s.price || '').match(/[A-Z]{3}|[€$£฿]/) || [''])[0];
  return {
    key: 'i-' + s.id, id: s.id, lat: s.lat, lng: s.lng, kind: 'stay', title: s.title || '', img: safeImg((s.photos && s.photos[0]) || s.photo),
    sub: [t('st.' + st), stayScore(s) != null ? '★ ' + String(stayScore(s)).replace('.', currentLang === 'fr' ? ',' : '.') : '', s.price].filter(Boolean).join(' · '),
    icon: 'stay', color: opt ? '#FFFFFF' : st === 'chosen' ? '#0F7568' : '#0E2E54', price: price ? `${Math.round(price)} ${cur}`.trim() : '', opt, fav: isMyFav(s),
    edit: `data-action="edit-item" data-id="${esc(s.id)}"`, link: safeUrl(s.link), ...extra
  };
}
function placePoint(p, extra = {}) {
  const c = placeCat(p);
  return {
    key: 'p-' + p.id, id: p.id, lat: p.lat, lng: p.lng, kind: 'place', title: p.name || '', img: safeImg(p.photo),
    sub: [p.reco && t('recoBy', { who: p.reco }), t('cats.' + c), typeof p.rating === 'number' ? '★ ' + p.rating : '', favsOf(p).length ? '♥ ' + favsOf(p).map(e => e === state.email ? t('you') : firstName(e)).join(', ') : ''].filter(Boolean).join(' · '),
    icon: c, color: CAT_COLORS[c], fav: isMyFav(p),
    edit: `data-action="edit-place" data-id="${esc(p.id)}"`, link: safeUrl(p.link), ...extra
  };
}
// Endroits connus du voyage, pour situer « Koh Samui → Koh Phangan » écrit en texte
function knownPoints() {
  const list = [];
  state.items.filter(i => i.kind === 'stay' && hasLoc(i)).forEach(s => list.push({ name: s.title, lat: s.lat, lng: s.lng }));
  state.places.filter(hasLoc).forEach(p => list.push({ name: p.name, lat: p.lat, lng: p.lng }));
  const areas = new Map();
  const add = (a, x) => { if (a && hasLoc(x)) areas.set(a, (areas.get(a) || []).concat(x)); };
  state.places.forEach(p => add((p.area || '').trim(), p));
  state.items.filter(i => i.kind === 'stay').forEach(s => add(stayArea(s), s));
  for (const [name, xs] of areas) list.push({ name, ...Logic.midPoint(xs), area: true });
  return list;
}
function routeOf(i) {
  const [a, b] = i.kind === 'plan' ? String(i.title || '').split('→') : [i.from, i.to];
  if (!a || !b) return null;
  const known = knownPoints();
  return { from: Logic.findPoint(a, known), to: Logic.findPoint(b, known) };
}

// Ce que montre chaque écran : points, traits, éléments sans emplacement
function mapData(trip, key) {
  const points = [], lines = [], missing = [];
  const item = i => ({ title: i.title || `${i.from || '—'} → ${i.to || '—'}`, edit: `data-action="${i.kind === 'plan' ? 'edit-plan' : 'edit-item'}" data-id="${esc(i.id)}"` });
  const opt = s => Logic.stage(s) === 'idea' && Logic.decided(s, state.items) ? { faded: true } : {};
  if (key === 'stay') {
    staysShown().forEach(s => hasLoc(s) ? points.push(stayPoint(s, opt(s))) : missing.push(item(s)));
    if (state.overlay) state.places.filter(p => hasLoc(p) && (state.stayArea === 'all' || Logic.sameArea(p.area, state.stayArea))).forEach(p => points.push(placePoint(p, { faded: true })));
  } else if (key === 'places') {
    placesShown().forEach(p => hasLoc(p) ? points.push(placePoint(p)) : missing.push({ title: p.name, edit: `data-action="edit-place" data-id="${esc(p.id)}"` }));
    if (state.overlay) state.items.filter(i => i.kind === 'stay' && hasLoc(i) && (state.area === 'all' || Logic.sameArea(stayArea(i), state.area))).forEach(s => points.push(stayPoint(s, { faded: true })));
  } else if (key === 'transfer') {
    Logic.routeGroups(state.items.filter(i => i.kind === 'transfer')).forEach((g, n) => {
      const done = g.items.filter(i => Logic.stage(i) !== 'idea');
      const list = done.length ? done : [pendingItem(g)];
      list.forEach(i => { if (!addRoute(i, String(n + 1), '#1D5FA8', points, lines)) missing.push(item(i)); });
    });
  } else daysData(trip, points, lines, missing, item);
  return { points, lines, missing };
}
// Trajet pas encore choisi : un seul repère pour toutes ses options
function pendingItem(g) { return { ...g.items[0], id: 'todo-' + g.key, time: '', company: t(g.items.length === 1 ? 'oneOption' : 'toDecide', { n: g.items.length }), link: '', todo: true, firstId: g.items[0].id, row: g.key }; }
function routeIcon(i) {
  if (i.kind === 'flight' || /avion|\bvol\b|flight|plane/i.test(i.title || '')) return 'flight';
  if (i.kind === 'plan') return /bateau|ferry|boat/i.test(i.title || '') ? 'ferry' : planCat(i);
  return MODE_ICON[i.mode] || 'car';
}
function addRoute(i, num, color, points, lines) {
  const r = routeOf(i);
  const at = r && (r.to || r.from);
  if (!at) return false;
  if (r.from && r.to) lines.push({ pts: [r.from, r.to], color, dash: !!i.todo });
  points.push({
    key: 'i-' + i.id, id: i.todo ? i.firstId : i.id, row: i.todo ? i.row : '', lat: at.lat, lng: at.lng, kind: 'route', num, color, icon: routeIcon(i),
    title: i.kind === 'plan' ? i.title : `${i.from} → ${i.to}`, sub: [fmtDate(i.date), i.time, i.company, i.kind === 'transfer' && t('modes.' + (i.mode || 'other'))].filter(Boolean).join(' · '),
    edit: i.todo ? `data-action="see-options" data-kind="${i.kind}"` : `data-action="${i.kind === 'plan' ? 'edit-plan' : 'edit-item'}" data-id="${esc(i.id)}"`, link: safeUrl(i.link)
  });
  return true;
}
function daysData(trip, points, lines, missing, item) {
  const days = tripDays(trip);
  const one = state.daysView === 'one' ? currentDay(days) : null;
  const color = cityColors(days);
  (one ? [one] : days).forEach(d => {
    let n = 0;
    const c = color(d.city);
    d.events.forEach(e => {
      const it = e.item, num = one ? String(++n) : fmtDate(d.date, { day: 'numeric' });
      if (['arrival', 'checkout'].includes(e.type)) { n--; return; }
      const extra = { num, color: c, id: it.id, key: e.type + '-' + it.id + '-' + d.date };
      const when = [fmtDate(d.date), e.time].filter(Boolean).join(' · ');
      if (e.type === 'checkin') hasLoc(it) ? points.push(stayPoint(it, { ...extra, price: '', opt: false, sub: when })) : missing.push(item(it));
      else if (e.type === 'plan' && planPlace(it) && hasLoc(planPlace(it))) points.push(placePoint(planPlace(it), { ...extra, title: it.title, sub: when, edit: item(it).edit }));
      else if (e.type === 'plan' || e.type === 'transfer' || e.type === 'flight') { if (!addRoute(it, num, c, points, lines)) missing.push(item(it)); }
    });
    d.pending.forEach(g => { addRoute(pendingItem(g), one ? String(++n) : fmtDate(d.date, { day: 'numeric' }), c, points, lines); });
    if (one) {
      const used = new Set(points.map(p => p.key));
      d.nights.filter(s => hasLoc(s) && !d.events.some(e => e.type === 'checkin' && e.item.id === s.id)).forEach(s => points.push(stayPoint(s, { price: '' })));
      if (!d.nights.length) d.stayOptions.filter(hasLoc).forEach(s => points.push(stayPoint(s, { faded: true })));
      suggestions(d).filter(p => hasLoc(p) && !used.has('p-' + p.id)).forEach(p => points.push(placePoint(p, { faded: true })));
    } else d.nights.filter(s => hasLoc(s) && s.date < days[0].date && d === days[0]).forEach(s => points.push(stayPoint(s, { price: '' })));
  });
  // Séjour entier : le chemin d'une ville à l'autre
  if (!one) {
    const known = knownPoints();
    const stops = Logic.citySegments(days).filter(s => s.label).map(s => ({ s, at: Logic.findPoint(s.label, known) })).filter(x => x.at);
    for (let k = 1; k < stops.length; k++) if (stops[k].s.label !== stops[k - 1].s.label) lines.push({ pts: [stops[k - 1].at, stops[k].at], color: '#0E2E54', dash: true });
    const shown = new Set(), cities = [];
    stops.forEach(({ s, at }) => {
      if (shown.has(s.label)) return; shown.add(s.label);
      const n = days.filter(d => d.city === s.label).length;
      cities.push({ key: 'c-' + s.label, date: s.days[0].date, lat: at.lat, lng: at.lng, kind: 'city', title: s.label, label: s.label, color: color(s.label), icon: 'pin', sub: t(n > 1 ? 'nDays' : 'nDay', { n }), edit: `data-action="open-day" data-date="${s.days[0].date}"` });
    });
    points.unshift(...cities);
  }
}

// ---------- Affichage ----------
function renderMapView(trip) {
  const key = screenKey();
  const { points, missing } = mapData(trip, key);
  const other = key === 'stay' ? 'showPlaces' : key === 'places' ? 'showStays' : '';
  const card = p => `<article class="mc ${state.mapSel === p.key ? 'on' : ''}" data-action="map-select" data-key="${esc(p.key)}" tabindex="0">
    ${p.img ? `<img src="${esc(p.img)}" alt="" loading="lazy">` : `<span class="mc-ic" style="color:${p.color === '#FFFFFF' ? '#1D5FA8' : p.color}">${icon(p.icon, 22)}</span>`}
    <div class="mc-body"><strong>${p.num ? `<b class="mc-num" style="background:${p.color}">${esc(p.num)}</b> ` : ''}${esc(p.title)}</strong><small>${esc(p.sub)}</small>
      <div class="mc-actions"><button class="mini-btn" ${p.edit}>${esc(t('details'))}</button>${p.kind === 'route' ? '' : `<a class="mini-btn" href="${esc(mapsUrl(p.lat, p.lng))}" target="_blank" rel="noopener">Maps</a>`}${p.link ? `<a class="mini-btn" href="${esc(p.link)}" target="_blank" rel="noopener" aria-label="${esc(t('openLink'))}">${icon('link', 16)}</a>` : ''}</div></div></article>`;
  return `<div class="map-wrap"><div id="trip-map" class="trip-map"></div>
    ${other ? `<button class="map-over ${state.overlay ? 'on' : ''}" data-action="map-overlay" aria-pressed="${state.overlay}">${icon(key === 'stay' ? 'pin' : 'stay', 16)} ${esc(t(other))}</button>` : ''}</div>
    ${points.length ? `<div class="map-strip" id="map-strip">${[...points].sort((a, b) => !!a.faded - !!b.faded).map(card).join('')}</div>` : `<p class="map-empty">${esc(t('mapEmpty'))}</p>`}
    ${missing.length ? `<details class="map-missing"><summary>${esc(t(missing.length > 1 ? 'notOnMapPl' : 'notOnMap', { n: missing.length }))}</summary>${missing.map(m => `<button class="idea-main" ${m.edit}><strong>${esc(m.title)}</strong></button>`).join('')}</details>` : ''}`;
}

// PC : la carte reste affichée à droite de la liste
function renderSplitMap() {
  const key = screenKey(), other = key === 'stay' ? 'showPlaces' : key === 'places' ? 'showStays' : '';
  return `<div class="map-wrap"><div id="trip-map" class="trip-map"></div>
    ${other ? `<button class="map-over ${state.overlay ? 'on' : ''}" data-action="map-overlay" aria-pressed="${state.overlay}">${icon(key === 'stay' ? 'pin' : 'stay', 16)} ${esc(t(other))}</button>` : ''}</div>`;
}
function renderMissing(missing) {
  return missing.length ? `<details class="map-missing"><summary>${esc(t(missing.length > 1 ? 'notOnMapPl' : 'notOnMap', { n: missing.length }))}</summary>${missing.map(m => `<button class="idea-main" ${m.edit}><strong>${esc(m.title)}</strong></button>`).join('')}</details>` : '';
}
function popupHtml(p) {
  return `<div class="popup">${p.img ? `<img class="popup-img" src="${esc(p.img)}" alt="">` : ''}<strong>${esc(p.title)}</strong><div class="popup-sub">${esc(p.sub)}</div>
    <div class="popup-actions"><button class="mini-btn" ${p.edit}>${esc(t('details'))}</button>${p.kind === 'route' ? '' : `<a class="mini-btn" href="${esc(mapsUrl(p.lat, p.lng))}" target="_blank" rel="noopener">Maps</a>`}</div></div>`;
}
// Ligne de la liste qui correspond à un repère
function listItem(p) {
  const list = $('.split-list');
  const find = (attr, v) => v && list ? [...list.querySelectorAll(`[data-${attr}]`)].find(e => e.dataset[attr] === v) : null;
  const el = find('key', p.row) || find('id', p.id) || find('date', p.date);
  return el ? el.closest('.card, .place, .vr, .tl-row, .idea, .pick, .fr-seg') || el : null;
}
function showInList(p) {
  const el = listItem(p);
  if (!el) return;
  const closed = el.closest('details:not([open])');
  if (closed) closed.open = true;
  el.scrollIntoView({ behavior: 'smooth', block: p.kind === 'city' ? 'start' : 'center' });
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 1600);
}
// Survoler une ligne met son repère en avant
document.addEventListener('mouseover', e => {
  if (!state.mapHover || !e.target.closest) return;
  const row = e.target.closest('.split-list .card, .split-list .place, .split-list .vr, .split-list .tl-row, .split-list .idea, .split-list .pk');
  state.mapHover(row ? row.dataset.id || row.dataset.key || (row.querySelector('[data-id]') || { dataset: {} }).dataset.id || null : null);
});

function pinIcon(color, ic) {
  return L.divIcon({ className: 'pin-wrap', iconSize: [30, 30], iconAnchor: [15, 15], html: `<div class="pin" style="background:${color}">${icon(ic, 15)}</div>` });
}
function markerIcon(p) {
  const cls = `${p.faded ? 'faded' : ''}`;
  const heart = p.fav ? `<span class="pin-fav">${icon('heart', 10, true)}</span>` : '';
  if (p.label || (p.price && !p.num)) {
    const text = p.label || p.price;
    return L.divIcon({ className: 'pin-wrap', iconSize: null, html: `<div class="pin-tag ${p.opt ? 'is-opt' : ''} ${p.kind === 'city' ? 'city' : ''} ${cls}" style="background:${p.color}">${esc(text)}${heart}</div>` });
  }
  const bg = p.opt ? '#5B8FD0' : p.color;
  return L.divIcon({ className: 'pin-wrap', iconSize: [30, 30], iconAnchor: [15, 15], html: `<div class="pin ${p.kind === 'stay' ? 'square' : ''} ${cls}" style="background:${bg}">${p.num ? `<b>${esc(p.num)}</b>` : icon(p.icon, 15)}${heart}</div>` });
}

const mapKey = () => state.tripId + '/' + screenKey();
function mountTripMap(trip, reuse) {
  const el = $('#trip-map');
  if (!el || typeof L === 'undefined') return;
  const map = reuse ? state.map : L.map(el, { zoomControl: false, tap: true });
  if (reuse) { state.mapLayer.clearLayers(); map.closePopup(); }
  else {
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    addBaseLayer(map);
    state.map = map;
    state.mapKey = mapKey();
  }
  const { points, lines } = mapData(trip, screenKey());
  // La vue avant les repères : Leaflet en a besoin pour les placer
  const main = points.filter(p => !p.faded);
  const fit = (main.length ? main : points).map(p => [p.lat, p.lng]).concat(lines.flatMap(l => l.pts.map(p => [p.lat, p.lng])));
  const sig = JSON.stringify(fit), side = split();
  const still = reuse && (state.mapTouched || sig === state.mapSig); // on ne recadre que si les repères ont changé
  state.mapSig = sig;
  if (!still) state.mapReady = false;
  if (still) map.invalidateSize();
  else if (state.mapView) map.setView(state.mapView.center, state.mapView.zoom);
  else if (fit.length) map.fitBounds(fit, { padding: [44, 44], maxZoom: 14, animate: false });
  else if (trip.center) map.setView([trip.center.lat, trip.center.lng], 6);
  else map.setView([20, 10], 2);
  if (!reuse) state.mapLayer = L.layerGroup().addTo(map);
  lines.forEach(l => L.polyline(l.pts.map(p => [p.lat, p.lng]), { color: l.color, weight: 3, opacity: .75, dashArray: l.dash ? '2 8' : null }).addTo(state.mapLayer));
  // Même endroit exact (hôtel d'arrivée + trajet…) : on écarte un peu
  const seen = {}, markers = {};
  const look = (key, pan) => {
    Object.entries(markers).forEach(([k, m]) => { const e = m.getElement(); if (e) e.classList.toggle('sel', k === key); m.setZIndexOffset(k === key ? 2000 : m.baseZ); });
    document.querySelectorAll('#map-strip .mc').forEach(c => c.classList.toggle('on', c.dataset.key === key));
    if (pan && markers[key]) { state.mapTouched = true; map.panTo(markers[key].getLatLng()); }
  };
  points.forEach(p => {
    const at = p.lat.toFixed(4) + p.lng.toFixed(4);
    const k = seen[at] = (seen[at] || 0) + 1;
    const spot = k > 1 ? map.unproject(map.project([p.lat, p.lng]).add([(k - 1) * 22, 0])) : [p.lat, p.lng];
    const baseZ = p.faded ? -500 : p.kind === 'city' ? 1000 : p.opt ? 0 : 500;
    const m = L.marker(spot, { icon: markerIcon(p), zIndexOffset: baseZ, title: p.title, alt: p.title }).addTo(state.mapLayer);
    m.baseZ = baseZ;
    m.on('click', () => { state.mapSel = p.key; look(p.key, false); if (side) showInList(p); else scrollToCard(p.key); });
    if (side) m.bindPopup(popupHtml(p), { offset: [0, -8] });
    markers[p.key] = m;
  });
  state.mapHover = side ? id => points.forEach(p => {
    const e = markers[p.key].getElement(), on = id && (p.id === id || p.row === id);
    if (e) e.classList.toggle('hover', !!on);
    markers[p.key].setZIndexOffset(on || state.mapSel === p.key ? 2000 : markers[p.key].baseZ);
  }) : null;
  state.mapLook = key => look(key, true);
  if (state.mapSel) { look(state.mapSel, false); scrollToCard(state.mapSel); }
  if (reuse) { setTimeout(() => { state.mapReady = true; }, 400); return; }
  map.on('dragstart', () => { state.mapTouched = true; });
  map.on('zoomstart', () => { if (map._loaded && state.mapReady) state.mapTouched = true; });
  state.mapReady = false;
  setTimeout(() => { if (map._mapPane) { map.invalidateSize(); state.mapReady = true; } }, 400);
  // Ajouter un lieu en touchant la carte : seulement sur l'écran Lieux
  if (screenKey() === 'places') map.on('click', e => {
    const { lat, lng } = e.latlng;
    L.popup().setLatLng(e.latlng).setContent(`<button class="btn primary small" data-action="add-place-at" data-lat="${lat}" data-lng="${lng}">${icon('plus', 16)} ${esc(t('addHere'))}</button>`).openOn(map);
  });
}
function scrollToCard(key) {
  const strip = $('#map-strip');
  const c = strip && [...strip.children].find(x => x.dataset.key === key);
  if (c) strip.scrollTo({ left: c.offsetLeft - strip.offsetLeft - 16, behavior: 'smooth' });
}

// Amène la carte et ses fiches entières à l'écran
function showMap() {
  if (wide()) { if (onMap()) window.scrollTo(0, 0); return; }
  const tabs = onMap() && $('.tabs');
  const band = tabs && $('.band');
  if (band) window.scrollTo(0, band.offsetTop + band.offsetHeight);
}

function handleMapAction(a, el) {
  switch (a) {
    case 'view-mode': setMapOn(screenKey(), el.dataset.v === 'map'); render(); showMap(); return true;
    case 'map-overlay': state.overlay = !state.overlay; render(); return true;
    case 'map-select': state.mapSel = el.dataset.key; if (state.mapLook) state.mapLook(state.mapSel); return true;
  }
  return false;
}
