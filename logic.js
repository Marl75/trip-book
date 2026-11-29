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

  function normalizeEmail(e) { return String(e || '').trim().toLowerCase(); }
  function isEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(e)); }

  const api = { dayValue, todayISO, nightsBetween, tripStatus, parseCoords, parsePlaceName, isShortMapsLink, sortItems, groupByArea, normalizeEmail, isEmail };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(this);
