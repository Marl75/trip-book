// Pure functions shared by the app and the tests (no DOM, no Firebase).
(function (root) {
  const DAY = 86400000;

  // 'YYYY-MM-DD' -> UTC midnight timestamp (null if empty/invalid)
  function dayValue(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
    const [y, m, d] = iso.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  }

  function todayISO(now = new Date()) {
    const y = now.getFullYear(), m = String(now.getMonth() + 1).padStart(2, '0'), d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function nightsBetween(startISO, endISO) {
    const a = dayValue(startISO), b = dayValue(endISO);
    if (a === null || b === null || b < a) return 0;
    return Math.round((b - a) / DAY);
  }

  // Where we are relative to the trip: before (days until), during (day n of total), after
  function tripStatus(startISO, endISO, today = todayISO()) {
    const s = dayValue(startISO), e = dayValue(endISO) ?? s, t = dayValue(today);
    if (s === null || t === null) return { phase: 'undated' };
    if (t < s) return { phase: 'before', days: Math.round((s - t) / DAY) };
    if (t <= e) return { phase: 'during', day: Math.round((t - s) / DAY) + 1, total: Math.round((e - s) / DAY) + 1 };
    return { phase: 'after' };
  }

  // Extracts coordinates from a pasted Google Maps (or other) link or "lat, lng" text.
  // Short links (maps.app.goo.gl) carry no coordinates: returns null.
  function parseCoords(text) {
    if (!text) return null;
    const s = String(text).trim();
    const patterns = [
      /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,          // place data, most precise
      /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,           // viewport center
      /[?&](?:q|query|ll|destination|center)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i,
      /^(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/   // raw "13.75, 100.5"
    ];
    for (const re of patterns) {
      const m = s.match(re);
      if (m) {
        const lat = parseFloat(m[1]), lng = parseFloat(m[2]);
        if (Math.abs(lat) <= 90 && Math.abs(lng) <= 180) return { lat, lng };
      }
    }
    return null;
  }

  // Name in a Google Maps place link: /maps/place/Wat+Pho/@... -> "Wat Pho"
  function parsePlaceName(text) {
    const m = String(text || '').match(/\/maps\/place\/([^/@?]+)/);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')).trim(); } catch { return ''; }
  }

  function isShortMapsLink(text) {
    return /(maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(text || ''));
  }

  // Sort key for logistics items: date + time, undated last
  function itemSortKey(item) {
    const d = item.date || '9999-12-31';
    const t = item.time || '99:99';
    return `${d}T${t}`;
  }

  function sortItems(items) {
    return [...items].sort((a, b) => itemSortKey(a).localeCompare(itemSortKey(b)) || (a.title || '').localeCompare(b.title || ''));
  }

  // Groups places by area (empty area last), each group sorted by name
  function groupByArea(places, otherLabel = '') {
    const groups = new Map();
    for (const p of places) {
      const key = (p.area || '').trim();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(p);
    }
    return [...groups.entries()]
      .sort(([a], [b]) => (a === '') - (b === '') || a.localeCompare(b))
      .map(([area, list]) => ({ area: area || otherLabel, list: list.sort((x, y) => (x.name || '').localeCompare(y.name || '')) }));
  }

  // ---------- Jour par jour ----------
  function addDays(iso, n) { return new Date(dayValue(iso) + n * DAY).toISOString().slice(0, 10); }
  function sameArea(a, b) {
    const n = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase();
    return n(a) !== '' && n(a) === n(b);
  }
  // « Koh Samui - Chill & temples » parle bien de Koh Samui
  function inTitle(title, area) {
    const n = s => ' ' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
    return n(area).trim() !== '' && n(title).includes(n(area));
  }
  // Jour de transfert, d'après son titre : « A -> B » ou « … transfert »
  const isTransferDay = title => /->|→|transfer/i.test(String(title || ''));
  // Île d'un titre de jour : la première île connue qu'il cite, sinon le titre lui-même.
  // Jour de trajet (« A -> B ») : l'île d'arrivée, celle où l'on dort.
  function islandOf(title, areas) {
    const end = String(title || '').split(/->|→/).pop();
    if (end !== title && areas.some(a => inTitle(end, a))) return islandOf(end, areas);
    const at = a => flat(title).indexOf(flat(a));
    const hit = areas.filter(a => inTitle(title, a)).sort((a, b) => at(a) - at(b) || b.length - a.length)[0];
    return hit || title;
  }
  const MOMENT_TIME = { morning: '09:00', afternoon: '14:30', evening: '19:30' };
  const MAX_DAYS = 180;

  // Ordre choisi à la main : les cartes connues échangent leurs places, les nouvelles restent à la leur
  const eventKey = e => (e.item ? e.type + ':' + e.item.id : '');
  function applyOrder(list, order) {
    if (!Array.isArray(order) || !order.length) return list;
    const known = list.filter(e => order.includes(eventKey(e))).sort((a, b) => order.indexOf(eventKey(a)) - order.indexOf(eventKey(b)));
    let k = 0;
    return list.map(e => (order.includes(eventKey(e)) ? known[k++] : e));
  }

  // Un objet par jour : ville, événements dans l'ordre, hôtel de la nuit, idées, propositions.
  // Les vols et hôtels en « proposition » ne font pas partie du programme.
  function buildDays(trip, items, areaOf = i => i.area || '') {
    const booked = items.filter(i => i.status !== 'option');
    const dates = booked.filter(i => i.kind !== 'note' && i.kind !== 'day').flatMap(i => [i.date, i.endDate, i.arrDate]).filter(d => dayValue(d) !== null).sort();
    const start = dayValue(trip.startDate) !== null ? trip.startDate : dates[0];
    if (!start) return [];
    let end = dayValue(trip.endDate) !== null ? trip.endDate : dates[dates.length - 1] || start;
    if (end < start) end = start;
    const isStay = i => i.kind === 'stay' && dayValue(i.date) !== null;
    const stays = booked.filter(isStay);
    const covers = (s, date) => s.date <= date && date < (s.endDate || addDays(s.date, 1));
    const count = Math.min(Math.round((dayValue(end) - dayValue(start)) / DAY) + 1, MAX_DAYS);
    const rank = { arrival: 0, checkout: 1, flight: 2, transfer: 2, checkin: 3, plan: 4 };
    const days = [];
    for (let k = 0; k < count; k++) {
      const date = addDays(start, k);
      const ev = [];
      const push = (type, item, time, sort) => ev.push({ type, item, time: time || '', sort: time || sort });
      for (const i of booked) {
        if (i.kind === 'flight') {
          if (i.date === date) push('flight', i, i.time, '12:00');
          if (i.arrDate && i.arrDate !== i.date && i.arrDate === date) push('arrival', i, i.arrTime, '08:00');
        } else if (i.kind === 'transfer' && i.date === date) push('transfer', i, i.time, '12:00');
        else if (i.kind === 'plan' && i.date === date && i.status !== 'idea') push('plan', i, i.time, MOMENT_TIME[i.moment] || '23:00');
      }
      // Sans heure : on quitte l'hôtel avant le premier trajet, on arrive au suivant après le dernier
      const moves = ev.filter(e => e.type !== 'plan');
      const first = moves.filter(e => e.type !== 'arrival').map(e => e.sort).sort()[0];
      const last = moves.map(e => e.sort).sort().pop();
      for (const s of stays) {
        if (s.endDate === date) push('checkout', s, '', first && first < '11:00' ? first : '11:00');
        if (s.date === date) push('checkin', s, s.time, last && last > '15:00' ? last : '15:00');
      }
      ev.sort((a, b) => a.sort.localeCompare(b.sort) || rank[a.type] - rank[b.type] || (a.item.rank || 0) - (b.item.rank || 0) || String(a.item.title || '').localeCompare(String(b.item.title || '')));
      const nights = stays.filter(s => covers(s, date));
      const stayOptions = items.filter(i => isStay(i) && i.status === 'option' && covers(i, date) && !decided(i, items));
      const doc = items.filter(i => i.kind === 'day' && i.date === date).sort((a, b) => (a.id < b.id ? -1 : 1))[0] || null;
      const optAreas = [...new Set(stayOptions.map(areaOf).filter(Boolean))];
      // Ville : saisie à la main > hôtel de la nuit > hôtel quitté ce jour > propositions toutes au même endroit
      const leaving = stays.find(s => s.endDate === date);
      const city = (doc && doc.city) || nights.map(areaOf).find(Boolean) || (optAreas.length === 1 ? optAreas[0] : '') || (leaving && areaOf(leaving)) || '';
      days.push({
        date, city, doc, events: applyOrder(ev, doc && doc.order), nights, stayOptions,
        ideas: sortItems(booked.filter(i => i.kind === 'plan' && i.status === 'idea' && i.date === date)),
        // Trajets pas encore choisis ce jour-là, un par question
        pending: routeGroups(items.filter(i => (i.kind === 'flight' || i.kind === 'transfer') && i.status === 'option' && i.date === date && !decided(i, items))),
        flightOptions: items.filter(i => i.kind === 'flight' && i.status === 'option' && i.date === date && !decided(i, items))
      });
    }
    return days;
  }

  // Jours consécutifs dans la même ville
  function citySegments(days, labelOf = d => d.city) {
    const out = [];
    for (const d of days) {
      const label = labelOf(d), prev = out[out.length - 1];
      if (prev && prev.label === label) prev.days.push(d); else out.push({ label, days: [d] });
    }
    return out;
  }

  function normalizeEmail(e) { return String(e || '').trim().toLowerCase(); }
  function isEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(e)); }

  // ---------- Décider ----------
  // Les anciens éléments sans statut comptent comme réservés ; une activité sans statut est choisie.
  function stage(i) {
    if (i.status === 'option' || i.status === 'idea') return 'idea';
    if (i.status === 'chosen' || i.status === 'planned' || (i.kind === 'plan' && i.status !== 'booked')) return 'chosen';
    return 'booked';
  }
  const flat = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
  const routeKey = i => [i.kind, i.date || '', flat(i.from), flat(i.to)].join('|');
  // Les autres réponses à la même question : mêmes nuits, ou même trajet le même jour
  function rivals(i, items) {
    if (i.kind === 'stay') {
      if (!i.date) return [];
      const end = s => s.endDate || addDays(s.date, 1);
      return items.filter(s => s.kind === 'stay' && s.id !== i.id && s.date && s.date < end(i) && i.date < end(s));
    }
    if (i.kind === 'flight' || i.kind === 'transfer') return items.filter(x => x.id !== i.id && i.date && routeKey(x) === routeKey(i));
    return [];
  }
  const decided = (i, items) => rivals(i, items).some(r => stage(r) !== 'idea');
  function routeGroups(items) {
    const m = new Map();
    for (const i of sortItems(items)) { const k = routeKey(i); if (!m.has(k)) m.set(k, { key: k, kind: i.kind, date: i.date || '', title: `${i.from || '—'} → ${i.to || '—'}`, items: [] }); m.get(k).items.push(i); }
    return [...m.values()];
  }

  // Hôtels encore à choisir : une question par île, posée le jour d'arrivée
  function stayGroups(items, areaOf = i => i.area || '') {
    const m = new Map();
    for (const s of sortItems(items.filter(i => i.kind === 'stay' && i.date && stage(i) === 'idea' && !decided(i, items)))) {
      const a = areaOf(s);
      if (!m.has(a)) m.set(a, { key: 'stay|' + a, kind: 'stay', area: a, date: s.date, items: [] });
      m.get(a).items.push(s);
    }
    return [...m.values()];
  }
  // Tout ce qui se passe un jour, dans l'ordre : fait, choisi ou à choisir
  function dayRows(d, groups) {
    const rows = d.events.filter(e => e.type !== 'checkout' && e.type !== 'arrival').map(e => ({ type: e.type, item: e.item, time: e.time, sort: e.sort, from: e.item.from, to: e.item.to }));
    d.pending.forEach(g => rows.push({ type: 'todo', group: g, sort: g.items.map(i => i.time || '12:00').sort()[0], from: g.items[0].from, to: g.items[0].to }));
    // On ne prend pas le bateau avant d'avoir atterri, même si les horaires proposés commencent plus tôt
    const moves = rows.filter(r => r.from && r.to);
    for (let k = 0; k < moves.length; k++) for (const a of moves) for (const b of moves) {
      if (a !== b && flat(b.from) && flat(a.to).includes(flat(b.from)) && !flat(b.to).includes(flat(a.from)) && b.sort <= a.sort) b.sort = a.sort + '~';
    }
    const last = moves.map(r => r.sort).sort().pop() || '';
    groups.forEach(g => rows.push({ type: 'todo', group: g, sort: last > '15:00' ? last + '~' : '15:00' }));
    rows.filter(r => r.type === 'checkin' && r.sort <= last).forEach(r => { r.sort = last + '~'; });
    return applyOrder(rows.sort((a, b) => (a.sort < b.sort ? -1 : a.sort > b.sort ? 1 : 0)), d.doc && d.doc.order);
  }

  // ---------- Carte ----------
  function midPoint(list) {
    const avg = k => list.reduce((s, x) => s + x[k], 0) / list.length;
    return { lat: avg('lat'), lng: avg('lng') };
  }
  // Situe un nom écrit à la main : hôtel ou lieu exact d'abord, sinon le nom connu le plus long qu'il contient
  function findPoint(text, known) {
    const n = s => ' ' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
    const q = n(text);
    if (!q.trim()) return null;
    const list = known.map(k => ({ k, name: n(k.name) })).filter(x => x.name.trim());
    const hit = list.find(x => x.name === q) || list.filter(x => x.name.trim().length > 2 && q.includes(x.name)).sort((a, b) => b.name.length - a.name.length)[0];
    return hit ? { lat: hit.k.lat, lng: hit.k.lng, name: hit.k.name } : null;
  }

  // « ≈ 164 SGD / nuit · 820 SGD les 5 nuits » : le total d'abord, le prix par nuit en petit
  function splitPrice(price) {
    const parts = String(price || '').split('·').map(x => x.trim()).filter(Boolean);
    const k = parts.findIndex(p => /\bles\s+\d+\s+nuits?\b|\bfor\s+\d+\s+nights?\b/i.test(p));
    if (parts.length !== 2 || k < 0) return { total: String(price || '').trim(), night: '' };
    return { total: parts[k].replace(/\s*\b(les|for)\s+\d+\s+(nuits?|nights?)\b/i, '').trim(), night: parts[1 - k] };
  }
  // Ce que la carte montre déjà autrement est retiré du texte libre (la note complète reste dans la fiche)
  function stayInfo(notes) {
    const s = String(notes || '');
    const rest = s.replace(/Note Booking [\d.,]+\/10(\s*\([^)]*\))?\.?/i, '').replace(/Annulation gratuite\.?/i, '').replace(/Prix Booking\.com du [^;]*?taxes comprises\.?/i, '').replace(/\s+/g, ' ').trim();
    return { reviews: (s.match(/Note Booking [\d.,]+\/10\s*\(([\d\s\u202f]+) avis\)/i) || [])[1] || '', freeCancel: /Annulation gratuite/i.test(s), rest };
  }

  // Recherche dans le nom et la note : tous les mots, sans tenir compte des accents ni des majuscules
  function matchesSearch(place, query) {
    const words = flat(query).split(/\s+/).filter(Boolean);
    const text = flat(place.name) + ' ' + flat(place.notes);
    return words.every(w => text.includes(w));
  }

  const api = { matchesSearch, splitPrice, stayInfo, isTransferDay, islandOf, inTitle, eventKey, applyOrder, stayGroups, dayRows, stage, rivals, decided, routeGroups, midPoint, findPoint, addDays, sameArea, buildDays, citySegments, dayValue, todayISO, nightsBetween, tripStatus, parseCoords, parsePlaceName, isShortMapsLink, sortItems, groupByArea, normalizeEmail, isEmail };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(this);
