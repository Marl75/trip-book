// ============================================================
// Onglet « Jours » : frise du séjour et programme de chaque jour.
// Les vols, hôtels et transferts viennent de l'onglet Essentiel (rien à ressaisir).
// Activités et idées : items kind 'plan'. Ville / note d'un jour : items kind 'day'.
// ============================================================

const CITY_COLORS = ['#1D5FA8', '#0F7568', '#B0501C', '#7A4680', '#56731F', '#A33B55'];
const MOMENTS = ['morning', 'afternoon', 'evening'];
const SUGGEST_MAX = 4;

const plans = () => state.items.filter(i => i.kind === 'plan');
const bookedItems = () => state.items.filter(i => i.status !== 'option');
const planCat = p => (CATEGORIES.includes(p.category) ? p.category : 'other');
const tripDays = trip => Logic.buildDays(trip, state.items, stayArea);

function currentDay(days) {
  const want = state.day || Logic.todayISO();
  return days.find(d => d.date === want) || days[0] || null;
}
function cityColors(days) {
  const areas = knownAreas();
  const isle = city => Logic.islandOf(city, areas); // même île, même couleur
  const cities = [...new Set(days.map(d => d.city).filter(c => c && !Logic.isTransferDay(c)).map(isle))];
  return city => (city && !Logic.isTransferDay(city) ? CITY_COLORS[Math.max(0, cities.indexOf(isle(city))) % CITY_COLORS.length] : '#667180');
}
// Jour sans ville : en voyage s'il y a un vol, sinon à définir
function cityLabel(d) {
  return d.city || ((d.events.some(e => e.type === 'flight' || e.type === 'arrival') || d.pending.some(g => g.kind === 'flight')) ? t('traveling') : t('cityTodo'));
}

function renderDays(trip) {
  const days = tripDays(trip);
  if (!days.length) return `<div class="empty small"><p>${esc(t('daysNoDates'))}</p><button class="btn primary" data-action="edit-trip">${icon('edit', 18)} ${esc(t('editTrip'))}</button></div>`;
  const seg = v => `<button class="dseg ${state.daysView === v ? 'on' : ''}" data-action="days-view" data-v="${v}" aria-pressed="${state.daysView === v}">${esc(t(v === 'all' ? 'daysAll' : 'daysOne'))}</button>`;
  const bar = viewBar(`<div class="dsegs">${seg('all')}${seg('one')}</div>`);
  if (onMap()) return bar + (state.daysView === 'one' ? dayStrip(days) : '') + renderMapView(trip);
  return bar + (state.daysView === 'all' ? renderFrise(days) : renderOneDay(days)) + renderOutside(days);
}

// ---------- Frise de tout le séjour ----------
function dayIcons(d) {
  return [...new Set(d.events.map(e => e.type === 'flight' || e.type === 'arrival' ? 'flight' : e.type === 'transfer' ? (MODE_ICON[e.item.mode] || 'car') : null).filter(Boolean))];
}
// Une ligne du voyage : choisie (on peut changer) ou à choisir (pointillés)
function tripRow(r) {
  if (r.type === 'todo') {
    const g = r.group, k = g.key, open = state.openRow === k;
    const ic = g.kind === 'stay' ? 'stay' : g.kind === 'flight' ? 'flight' : MODE_ICON[g.items[0].mode] || 'car';
    const title = g.kind === 'stay' ? t('hotelAt', { city: g.area }) : g.title;
    return `<button class="vr todo" data-action="row-toggle" data-key="${esc(k)}" aria-expanded="${open}">${icon(ic, 20)}<span class="vr-t">${esc(title)}</span><span class="vr-n">${esc(t(g.items.length === 1 ? 'oneOption' : 'toDecide', { n: g.items.length }))}</span></button>${open ? rowOptions(g.items) : ''}`;
  }
  const it = r.item;
  if (r.type === 'plan') {
    const p = planPlace(it), c = planCat(it);
    return `<button class="vr ${it.star ? 'hl' : ''}" data-action="edit-plan" data-id="${esc(it.id)}"><span class="vr-ic" style="color:${CAT_COLORS[c]}">${icon(c, 20)}</span><span class="vr-t">${esc([r.time, it.title].filter(Boolean).join(' · '))}${it.notes ? `<small>${esc(it.notes)}</small>` : ''}</span>${p ? recoBadge(p) : ''}</button>`;
  }
  const st = Logic.stage(it), others = st === 'chosen' ? Logic.rivals(it, state.items).filter(x => Logic.stage(x) === 'idea') : [];
  const k = 'sel|' + it.id, open = state.openRow === k && others.length;
  const ic = it.kind === 'stay' ? 'stay' : it.kind === 'flight' ? 'flight' : MODE_ICON[it.mode] || 'car';
  const title = it.kind === 'stay' ? it.title : [it.time, itemTitle(it)].filter(Boolean).join(' · ');
  const sub = it.kind === 'stay' ? it.price : [it.airline || it.company, flightPrice(it)].filter(Boolean).join(' · ');
  return `<div class="vr"><button class="vr-main" data-action="edit-item" data-id="${esc(it.id)}">${icon(ic, 20)}<span class="vr-t">${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>${statusTag(it)}${others.length ? `<button class="vr-ch" data-action="row-toggle" data-key="${esc(k)}" aria-expanded="${!!open}">${esc(t('change'))}</button>` : ''}</div>${open ? rowOptions(others) : ''}`;
}
function rowOptions(items) {
  const sorted = items[0].kind === 'stay' ? [...items].sort(staySorts.price) : Logic.sortItems(items);
  return `<div class="vr-opts">${sorted.map(pickRow).join('')}</div>`;
}
function pickRow(i) {
  const main = i.kind === 'stay' ? i.title : [i.time, i.arrTime].filter(Boolean).join(' → ') || itemTitle(i);
  const score = i.kind === 'stay' && stayScore(i) != null ? '★ ' + String(stayScore(i)).replace('.', currentLang === 'fr' ? ',' : '.') : '';
  const fav = i.kind !== 'flight' && favsOf(i).length ? '♥ ' + favsOf(i).map(e => e === state.email ? t('you') : firstName(e)).join(', ') : '';
  return `<div class="pk"><button class="pk-main" data-action="edit-item" data-id="${esc(i.id)}"><strong>${esc(main)}</strong><small>${esc([i.airline || i.company, score, flightPrice(i), fav].filter(Boolean).join(' · '))}</small></button><button class="btn small primary" data-action="set-stage" data-id="${esc(i.id)}" data-to="chosen">${esc(t('choose'))}</button></div>`;
}
function renderFrise(days) {
  const color = cityColors(days);
  const groups = Logic.stayGroups(state.items, stayArea).filter(g => g.date <= days[days.length - 1].date && g.items.some(i => (i.endDate || i.date) >= days[0].date));
  const at = g => (g.date < days[0].date ? days[0].date : g.date);
  const n = groups.length + days.reduce((s, d) => s + d.pending.length, 0);
  const num = d => esc(fmtDate(d.date, { day: 'numeric' }));
  return `<p class="vr-count">${esc(n ? t(n > 1 ? 'choicesPl' : 'choices', { n }) : t('noChoices'))}</p><div class="frise">${Logic.citySegments(days, cityLabel).map(s => {
    // Jours libres qui se suivent : une seule ligne
    const blocks = [];
    for (const d of s.days) {
      const rows = Logic.dayRows(d, groups.filter(g => at(g) === d.date));
      const prev = blocks[blocks.length - 1];
      if (!rows.length && !d.ideas.length && prev && prev.free) prev.days.push(d);
      else blocks.push({ days: [d], rows, free: !rows.length && !d.ideas.length });
    }
    return `<section class="fr-seg" style="--c:${color(s.days[0].city)}">
      <header class="fr-head"><h2>${esc(s.label)}</h2><span>${esc(t(s.days.length > 1 ? 'nDays' : 'nDay', { n: s.days.length }))}</span></header>
      ${blocks.map(b => {
        const d = b.days[0], z = b.days[b.days.length - 1];
        const names = d.ideas.length ? d.ideas.map(p => p.title) : b.free ? suggestions(d).map(p => p.name) : [];
        const idea = names.length ? `<button class="idea-strip" data-action="open-day" data-date="${d.date}"><b>${esc((b.rows.length ? '' : t('free') + ' · ') + t('ideasTitle'))}</b><span>${names.slice(0, 3).map(esc).join('<br>')}${names.length > 3 ? `<br>+${names.length - 3}` : ''}</span></button>` : !b.rows.length ? `<button class="vr idea-line" data-action="open-day" data-date="${d.date}">${icon('calendar', 20)}<span class="vr-t">${esc(t('free'))}</span></button>` : '';
        return `<div class="vd ${b.days.some(x => x.date === Logic.todayISO()) ? 'today' : ''}"><button class="vd-date" data-action="open-day" data-date="${d.date}"><b>${num(d)}${z !== d ? '–' + num(z) : ''}</b>${z === d ? `<small>${esc(fmtDate(d.date, { weekday: 'short' }))}</small>` : ''}</button><div class="vd-body">${b.rows.map(tripRow).join('')}${idea}</div></div>`;
      }).join('')}</section>`;
  }).join('')}</div>`;
}

// ---------- Un jour ----------
function dayStrip(days) {
  const d = currentDay(days), color = cityColors(days), today = Logic.todayISO();
  return `<div class="strip" id="day-strip">${days.map(x => `<button class="st-day ${x === d ? 'on' : ''} ${x.date === today ? 'today' : ''}" style="--c:${color(x.city)}" data-action="open-day" data-date="${x.date}" aria-pressed="${x === d}" aria-label="${esc(fmtDate(x.date) + ', ' + cityLabel(x))}"><span>${esc(fmtDate(x.date, { weekday: 'short' }))}</span><b>${esc(fmtDate(x.date, { day: 'numeric' }))}</b><i class="${x.events.some(e => e.type === 'plan') ? 'full' : ''}"></i></button>`).join('')}</div>`;
}
function renderOneDay(days) {
  const d = currentDay(days);
  const i = days.indexOf(d);
  const color = cityColors(days);
  const strip = dayStrip(days);
  const nav = (x, dir) => x ? `<button class="icon-btn ${dir}" data-action="open-day" data-date="${x.date}" aria-label="${esc(t(dir === 'prev' ? 'prevDay' : 'nextDay'))}">${icon('back')}</button>` : '<span class="icon-btn"></span>';
  const head = `<div class="day-head" style="--c:${color(d.city)}">${nav(days[i - 1], 'prev')}
    <button class="day-title" data-action="edit-day" data-date="${d.date}"><small>${esc(t('dayN', { n: i + 1, total: days.length }))} · ${esc(fmtDate(d.date, { weekday: 'long', day: 'numeric', month: 'long' }))}</small><strong>${esc(cityLabel(d))} ${icon('edit', 14)}</strong></button>
    ${nav(days[i + 1], 'next')}</div>${d.doc && d.doc.notes ? `<p class="day-notes">${esc(d.doc.notes)}</p>` : ''}`;
  const n = d.events.length;
  const tools = `<div class="mv-bar"><h2 class="section-title">${esc(t('programme'))}</h2>${n > 1 ? `<button class="${state.moving ? 'mini-btn on' : 'mv-link'}" data-action="move-mode" aria-pressed="${!!state.moving}">${icon('list', 16)} ${esc(t(state.moving ? 'moveDone' : 'moveCards'))}</button>${state.moving && d.doc && d.doc.order && d.doc.order.length ? `<button class="mini-btn" data-action="move-reset">${esc(t('moveReset'))}</button>` : ''}` : ''}</div>`;
  return strip + head + tools + `<div class="tl">${d.events.map(e => eventRow(e, d)).join('') || `<p class="day-empty">${esc(t('dayEmpty'))}</p>`}${nightRow(d)}</div>` + optionHint(d) + renderIdeas(d);
}

function eventRow(e, d) {
  const it = e.item;
  const isPlan = e.type === 'plan';
  let ic = 'stay', title = '', sub = [], color = '#111111';
  if (e.type === 'flight') {
    const plus = dayDiff(it.date, it.arrDate);
    ic = 'takeoff'; title = `${it.from || '—'} → ${it.to || '—'}`;
    sub = [it.airline, it.number, it.terminal && `${t('terminal')} ${it.terminal}`, it.arrTime && t('arrivesAt', { time: it.arrTime }) + (plus ? ` +${plus}` : '')];
  } else if (e.type === 'arrival') {
    ic = 'landing'; title = t('landing', { to: it.to || '' }); sub = [it.airline, it.number];
  } else if (e.type === 'transfer') {
    ic = MODE_ICON[it.mode] || 'car'; title = `${it.from || '—'} → ${it.to || '—'}`; sub = [t('modes.' + (it.mode || 'other')), it.company];
  } else if (isPlan) {
    ic = planCat(it); color = CAT_COLORS[ic]; title = it.title; sub = [it.area && !Logic.inTitle(d.city, it.area) ? it.area : '']; // la ville du jour est déjà en titre
  } else {
    title = t(e.type === 'checkin' ? 'checkinAt' : 'checkoutAt', { name: it.title || '' }); sub = [it.address];
  }
  sub = sub.filter(Boolean);
  const custom = d.doc && d.doc.order && d.doc.order.length; // ordre à la main : « Matin » ne voudrait plus rien dire
  const time = e.time || (isPlan && !custom && MOMENTS.includes(it.moment) ? t('moments.' + it.moment) : '');
  const place = isPlan ? planPlace(it) : null;
  const brief = e.type === 'arrival' || e.type === 'checkout'; // déjà détaillé plus tôt
  const where = e.type === 'checkin' ? it : place;
  const maps = where && (where.lat != null || where.address) ? mapsUrl(where.lat, where.lng, where.address) : '';
  const site = brief ? '' : safeUrl(it.link);
  const links = [maps && `<a class="pill-link" href="${esc(maps)}" target="_blank" rel="noopener">${icon('pin', 16)} Maps</a>`,
    site && `<a class="pill-link" href="${esc(site)}" target="_blank" rel="noopener">${icon('link', 16)} ${esc(t('openLink'))}</a>`].filter(Boolean).join('');
  const key = Logic.eventKey(e), at = d.events.indexOf(e);
  const mv = (dir, label, off) => `<button class="mv-btn ${dir}" data-action="move-card" data-key="${esc(key)}" data-dir="${dir}" aria-label="${esc(t(label, { name: title }))}" ${off ? 'disabled' : ''}>${icon('back', 18)}</button>`;
  const arrows = state.moving && d.events.length > 1 ? `<div class="mv">${mv('up', 'moveUp', at === 0)}${mv('down', 'moveDown', at === d.events.length - 1)}</div>` : '';
  return `<div class="tl-row"><div class="tl-time ${e.time ? '' : 'word'}">${esc(time)}</div><div class="tl-ic" style="background:${color}">${icon(ic, 16)}</div>
    <div class="tl-body ${isPlan ? 'is-plan' : ''}"><div class="tl-top"><button class="tl-main" data-action="${isPlan ? 'edit-plan' : 'edit-item'}" data-id="${esc(it.id)}"><strong>${esc(title)}</strong>${sub.length ? `<small>${esc(sub.join(' · '))}</small>` : ''}</button>${place ? recoBadge(place) : ''}</div>
    ${brief ? '' : refRow(it.ref)}${isPlan ? planFoot(it, links) : `${it.notes && !brief ? `<p class="tl-notes">${esc(it.notes)}</p>` : ''}${links ? `<div class="link-row">${links}</div>` : ''}`}</div>${arrows}</div>`;
}
// Bas de carte : la note à gauche, les boutons à droite
function planFoot(it, links) {
  const note = it.notes
    ? `<button class="tl-notes" data-action="note-plan" data-id="${esc(it.id)}" aria-label="${esc(t('editNote'))}">${esc(it.notes)}</button>`
    : `<button class="mini-btn" data-action="note-plan" data-id="${esc(it.id)}">${icon('plus', 14)} ${esc(t('note'))}</button>`;
  return `<div class="tl-foot">${note}${links ? `<div class="link-row">${links}</div>` : ''}</div>`;
}
function openNote(x, sub) {
  openForm({
    title: x.title || x.name,
    fields: [{ name: 'notes', label: t('notesField'), type: 'textarea' }],
    values: { notes: x.notes || '' },
    onSave: data => Store.updateSub(currentTrip().id, sub, x.id, data)
  });
}
function nightRow(d) {
  return d.nights.map(n => `<div class="tl-row night"><div class="tl-time word">${esc(t('nightWord'))}</div><div class="tl-ic">${icon('stay', 16)}</div><div class="tl-body"><button class="tl-main" data-action="edit-item" data-id="${esc(n.id)}"><strong>${esc(n.title)}</strong></button></div></div>`).join('');
}
// Ce qu'il reste à décider ce jour-là : on choisit ici, sans changer d'écran
function optionHint(d) {
  const opt = pickRow;
  const box = (key, ic, title, items) => `<details class="pick" ${state.openPick === key ? 'open' : ''} data-key="${esc(key)}"><summary>${icon(ic, 16)}<span>${esc(title)} · ${esc(t(items.length === 1 ? 'oneOption' : 'toDecide', { n: items.length }))}</span></summary>${items.map(opt).join('')}</details>`;
  return d.pending.map(g => box(g.key, g.kind === 'flight' ? 'flight' : MODE_ICON[g.items[0].mode] || 'car', g.title, g.items)).join('')
    + (!d.nights.length && d.stayOptions.length ? box('stay' + d.date, 'stay', t('nightHotel'), d.stayOptions) : '');
}

// ---------- Idées ----------
function planPlace(p) { return p.placeId ? state.places.find(x => x.id === p.placeId) || null : null; }
function suggestions(d) {
  if (!d.city) return [];
  const used = new Set(plans().map(p => p.placeId).filter(Boolean));
  return state.places.filter(p => Logic.inTitle(d.city, p.area) && !p.done && !used.has(p.id))
    .sort((a, b) => favRank(b) - favRank(a) || Number(!!b.reco) - Number(!!a.reco) || (b.rating ?? -1) - (a.rating ?? -1) || (a.name || '').localeCompare(b.name || ''));
}
function ideaRow(cat, name, sub, main, btn, badge = '') {
  return `<div class="idea"><span class="idea-ic" style="color:${CAT_COLORS[cat]}">${icon(cat, 18)}</span><div class="idea-col"><button class="idea-main" ${main}><strong>${esc(name)}</strong>${sub ? `<small>${esc(sub)}</small>` : ''}</button></div>${badge}${btn ? `<button class="btn small" ${btn}>${esc(t('plan'))}</button>` : ''}</div>`;
}
function renderIdeas(d) {
  const sug = suggestions(d);
  const open = state.moreIdeas === d.date;
  const hasPlan = d.events.some(e => e.type === 'plan');
  const list = open ? sug : hasPlan ? [] : sug.slice(0, SUGGEST_MAX); // journée vide : on propose d'office
  const rest = sug.length - list.length;
  const placeRow = p => ideaRow(placeCat(p), p.name,
    [favsOf(p).length ? '♥ ' + favsOf(p).map(e => e === state.email ? t('you') : firstName(e)).join(', ') : '', typeof p.rating === 'number' ? '★ ' + p.rating : '', p.notes].filter(Boolean).join(' · '),
    `data-action="edit-place" data-id="${esc(p.id)}"`, `data-action="plan-place" data-id="${esc(p.id)}" data-date="${d.date}"`, recoBadge(p));
  return `<section class="ideas maybe"><h2 class="section-title">${esc(t('ideasTitle'))} <button class="mini-btn" data-action="new-plan" data-status="idea">${icon('plus', 14)} ${esc(t('addIdea'))}</button></h2>
    ${d.ideas.map(p => ideaRow(planCat(p), p.title, p.notes, `data-action="edit-plan" data-id="${esc(p.id)}"`, `data-action="confirm-idea" data-id="${esc(p.id)}"`)).join('')}
    ${list.length ? `<p class="ideas-sub">${esc(t('fromPlaces', { city: d.city }))}</p>${list.map(placeRow).join('')}` : ''}
    ${rest > 0 ? `<button class="btn link small" data-action="more-ideas" data-date="${d.date}">${esc(t('moreIdeas', { n: rest, city: d.city }))}</button>` : ''}
    ${!d.ideas.length && !sug.length ? `<p class="day-empty">${esc(t(d.city ? 'noIdeas' : 'noCityIdeas'))}</p>` : ''}</section>`;
}

// Rien ne disparaît : ce qui n'a pas de date, ou une date hors du voyage, reste visible en bas
function renderOutside(days) {
  const ok = new Set(days.map(d => d.date));
  const inTrip = i => ok.has(i.date) || (i.kind === 'stay' && days.some(d => d.nights.some(n => n.id === i.id)));
  const list = Logic.sortItems(bookedItems().filter(i => ['plan', 'flight', 'stay', 'transfer'].includes(i.kind) && !inTrip(i)));
  if (!list.length) return '';
  const row = i => ideaRow(i.kind === 'plan' ? planCat(i) : 'other', i.title || `${i.from || '—'} → ${i.to || '—'}`, fmtDate(i.date) || t('undated'), `data-action="${i.kind === 'plan' ? 'edit-plan' : 'edit-item'}" data-id="${esc(i.id)}"`);
  return `<section class="ideas"><h2 class="section-title">${esc(t('outside'))}</h2>${list.map(row).join('')}</section>`;
}

// ---------- Formulaires ----------
function dayOptions(days, value) {
  const opts = [['', t('undated')], ...days.map(d => [d.date, `${fmtDate(d.date)} · ${cityLabel(d)}`])];
  if (value && !days.some(d => d.date === value)) opts.push([value, fmtDate(value)]);
  return opts;
}
function openPlanForm(plan, preset = {}) {
  const trip = currentTrip();
  const values = plan || preset;
  openForm({
    title: plan ? plan.title : t(preset.status === 'idea' ? 'addIdea' : 'addActivity'),
    fields: [
      { name: 'title', label: t('activityName'), required: true, list: 'plan-places' },
      { name: 'status', label: t('status'), type: 'select', options: [['idea', t('st.idea')], ['planned', t('st.chosen')], ['booked', t('st.booked')]], half: true },
      { name: 'date', label: t('day'), type: 'select', options: dayOptions(tripDays(trip), values.date), half: true },
      { name: 'moment', label: t('moment'), type: 'select', options: [['', t('anyTime')], ...MOMENTS.map(m => [m, t('moments.' + m)])], half: true },
      { name: 'time', label: t('exactTime'), type: 'time', half: true },
      { name: 'category', label: t('category'), type: 'cats' },
      { name: 'ref', label: t('bookingRef'), half: true },
      { name: 'link', label: t('link'), type: 'url', ph: t('linkPh'), half: true },
      { name: 'notes', label: t('notesField'), type: 'textarea' },
    ],
    values: { status: 'planned', category: 'activity', ...values },
    datalist: { id: 'plan-places', options: state.places.map(p => p.name).filter(Boolean).sort() },
    onSave: data => {
      // Le nom d'un lieu de la liste relie l'activité à ce lieu (Maps, catégorie, plus proposé en idée)
      const named = state.places.find(p => (p.name || '').trim().toLowerCase() === data.title.toLowerCase());
      const linked = state.places.find(p => p.id === values.placeId);
      const place = linked && data.title === values.title ? linked : named;
      data.placeId = place ? place.id : '';
      data.area = place ? place.area || '' : '';
      if (place && place.id !== values.placeId) data.category = placeCat(place);
      if (data.date) state.day = data.date;
      if (plan) Store.updateSub(trip.id, 'items', plan.id, data);
      else Store.addSub(trip.id, 'items', { kind: 'plan', star: false, ...data });
    },
    onDelete: plan ? () => Store.deleteSub(trip.id, 'items', plan.id) : null
  });
}
function planFromPlace(p, date) {
  return { title: p.name, date, status: 'planned', category: placeCat(p), placeId: p.id, area: p.area || '', notes: '', moment: '', time: '' };
}
function openDayForm(date) {
  const trip = currentTrip();
  const d = tripDays(trip).find(x => x.date === date);
  if (!d) return;
  openForm({
    title: fmtDate(date),
    fields: [
      { name: 'city', label: t('city'), ph: d.city, hint: t('cityHint'), list: 'areas-list' },
      { name: 'notes', label: t('notesField'), type: 'textarea' },
    ],
    values: d.doc || {},
    datalist: { id: 'areas-list', options: knownAreas().sort() },
    onSave: data => d.doc ? Store.updateSub(trip.id, 'items', d.doc.id, data) : Store.addSub(trip.id, 'items', { kind: 'day', date, ...data })
  });
}

// ---------- Cartes de lieux : reco et bouton « Planifier » ----------
function recoBadge(p) {
  return p.reco ? `<span class="reco">${esc(t('recoBy', { who: p.reco }))}</span>` : '';
}
function planButton(p) {
  const pl = plans().find(x => x.placeId === p.id && x.date && x.status !== 'idea');
  return pl ? `<button class="mini-btn on" data-action="edit-plan" data-id="${esc(pl.id)}">${icon('calendar', 16)} ${esc(fmtDate(pl.date))}</button>`
    : `<button class="mini-btn" data-action="plan-place-form" data-id="${esc(p.id)}">${icon('calendar', 16)} ${esc(t('plan'))}</button>`;
}

// Garde le jour choisi visible dans la bande de dates
function scrollStrip() {
  const strip = $('#day-strip'), on = strip && $('.on', strip);
  if (on) strip.scrollLeft = on.offsetLeft - strip.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2;
}

// Renvoie true si l'action a été traitée ici
function handleDayAction(a, el, trip) {
  if (!trip) return false;
  const item = state.items.find(x => x.id === el.dataset.id);
  const place = state.places.find(x => x.id === el.dataset.id);
  const set = data => { if (item) Store.updateSub(trip.id, 'items', item.id, data); };
  switch (a) {
    case 'days-view':
      state.daysView = el.dataset.v; resetMap();
      try { localStorage.setItem('tripbook-days', state.daysView); } catch {}
      render();
      return true;
    case 'open-day': {
      const fromAll = state.daysView === 'all';
      state.day = el.dataset.date;
      state.daysView = 'one'; resetMap();
      render();
      if (fromAll && wide()) window.scrollTo(0, 0);
      else if (fromAll) { const band = $('.band'); window.scrollTo(0, Math.min(window.scrollY, band.offsetTop + band.offsetHeight)); }
      return true;
    }
    case 'row-toggle': state.openRow = state.openRow === el.dataset.key ? null : el.dataset.key; render(); return true;
    case 'edit-day': openDayForm(el.dataset.date); return true;
    case 'more-ideas': state.moreIdeas = el.dataset.date; render(); return true;
    case 'new-plan': {
      const d = state.daysView === 'one' ? currentDay(tripDays(trip)) : null;
      openPlanForm(null, { date: d ? d.date : '', status: el.dataset.status || 'planned' });
      return true;
    }
    case 'move-mode': state.moving = !state.moving; render(); return true;
    case 'move-card': case 'move-reset': {
      const d = currentDay(tripDays(trip));
      let order = [];
      if (a === 'move-card') {
        order = d.events.map(Logic.eventKey);
        const i = order.indexOf(el.dataset.key), j = i + (el.dataset.dir === 'up' ? -1 : 1);
        if (i < 0 || j < 0 || j >= order.length) return true;
        [order[i], order[j]] = [order[j], order[i]];
      }
      d.doc ? Store.updateSub(trip.id, 'items', d.doc.id, { order }) : Store.addSub(trip.id, 'items', { kind: 'day', date: d.date, order });
      return true;
    }
    case 'note-plan': if (item) openNote(item, 'items'); return true;
    case 'note-place': if (place) openNote(place, 'places'); return true;
    case 'star-plan': closeSheet(); set({ star: !(item && item.star) }); return true;
    case 'confirm-idea': if (item) setStage(item, 'chosen'); return true;
    case 'plan-place':
      if (place) { Store.addSub(trip.id, 'items', { kind: 'plan', star: false, ...planFromPlace(place, el.dataset.date) }); toast(t('planAdded')); }
      return true;
    case 'plan-place-form': if (place) openPlanForm(null, planFromPlace(place, '')); return true;
    case 'see-options':
      state.ess = el.dataset.kind; state.fav = 'all'; setMapOn(el.dataset.kind, false);
      go(`#/trip/${encodeURIComponent(trip.id)}/essentials`);
      return true;
  }
  return false;
}
