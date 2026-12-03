// ============================================================
// Décider : Idée → Choisi → Réservé, pour vols, hôtels, transferts et activités.
// Fiche à lire (on ne tombe plus directement sur le formulaire).
// ============================================================

const CHOOSABLE = ['flight', 'stay', 'transfer', 'plan'];
const CHOSEN_OF = { plan: 'planned' };
const IDEA_OF = { plan: 'idea' };
const chosenWord = k => CHOSEN_OF[k] || 'chosen';
const ideaWord = k => IDEA_OF[k] || 'option';

function statusTag(i) {
  if (!CHOOSABLE.includes(i.kind)) return '';
  const s = Logic.stage(i);
  return `<span class="tag-st ${s}">${s === 'booked' ? icon('check', 12) : ''}${esc(t('st.' + s))}</span>`;
}
// Le bouton suivant dans le parcours ; « choisi » peut redevenir une idée
function statusButtons(i, small) {
  if (!CHOOSABLE.includes(i.kind)) return '';
  const s = Logic.stage(i), cls = small ? 'btn small' : 'btn';
  const b = (to, label, main) => `<button class="${cls} ${main ? 'primary' : ''}" data-action="set-stage" data-id="${esc(i.id)}" data-to="${to}">${esc(t(label))}</button>`;
  if (s === 'idea') return `<div class="st-row">${b('chosen', 'choose', true)}</div>`;
  if (s === 'chosen') return `<div class="st-row">${b('booked', 'markBooked', true)}${b('idea', 'unchoose')}</div>`;
  return ''; // réservé : on ne revient en arrière que dans le formulaire (champ Statut)
}
function setStage(i, to) {
  const trip = currentTrip();
  const word = to === 'booked' ? 'booked' : to === 'chosen' ? chosenWord(i.kind) : ideaWord(i.kind);
  // Un seul choix à la fois : l'ancien choix redevient une idée (jamais ce qui est réservé) ; un aller-retour bouge en entier
  const { legs, back } = Logic.stageChange(i, to, state.items);
  Store.saveItems(trip.id, [...legs.map(x => ({ id: x.id, data: { status: word } })), ...back.map(x => ({ id: x.id, data: { status: 'option' } }))]);
  toast(back.length ? t('swapped', { name: itemTitle(back[0]) }) : t('toast.' + to));
}
const itemTitle = i => i.title || `${i.from || '—'} → ${i.to || '—'}`;

// Liste : ce qui est décidé d'abord ; les options d'une question déjà tranchée se replient
function decideList(list, card) {
  const done = list.filter(i => Logic.stage(i) !== 'idea');
  const ideas = list.filter(i => Logic.stage(i) === 'idea');
  const late = ideas.filter(i => Logic.decided(i, state.items));
  const open = ideas.filter(i => !late.includes(i));
  return done.map(card).join('') + (open.length ? `<div class="is-options">${open.map(card).join('')}</div>` : '')
    + (late.length ? `<details class="others"><summary>${esc(t(late.length > 1 ? 'otherOptsPl' : 'otherOpts', { n: late.length }))}</summary><div class="is-options">${late.map(card).join('')}</div></details>` : '');
}
// Transferts (vols : flights.js) : un bloc par trajet et par jour
function renderRoutes(list) {
  return Logic.routeGroups(list).map(g => `<section class="section"><h2 class="section-title">${icon(g.items[0].kind === 'flight' ? 'flight' : MODE_ICON[g.items[0].mode] || 'car', 18)} ${esc(g.title)} <span class="count">${esc(fmtDate(g.date) || t('undated'))}</span></h2>${decideList(g.items, itemCard)}</section>`).join('');
}

// ---------- Fiche à lire ----------
function openView(x, kind) {
  const trip = currentTrip();
  const isPlace = kind === 'place';
  const rows = [];
  const add = (label, v) => { if (v) rows.push(`<div class="vw-row"><span>${esc(label)}</span><b>${esc(v)}</b></div>`); };
  let img = '', title = '', badge = '';
  if (isPlace) {
    title = x.name; img = safeImg(x.photo) ? `<div class="stay-gallery"><img src="${esc(safeImg(x.photo))}" alt=""></div>` : '';
    badge = recoBadge(x);
    add(t('category'), t('cats.' + placeCat(x))); add(t('cityFilter'), x.area);
    if (typeof x.rating === 'number') add(t('googleRating'), '★ ' + x.rating);
  } else {
    title = itemTitle(x); badge = statusTag(x);
    if (x.kind === 'stay') img = stayGallery(x);
    const when = [fmtDate(x.date), x.endDate && fmtDate(x.endDate)].filter(Boolean).join(' → ');
    add(t('date'), when);
    add(t('depTime'), x.kind === 'stay' ? '' : x.time); add(t('checkInTime'), x.kind === 'stay' ? x.time : '');
    add(t('arrTime'), x.arrTime); add(t('moment'), x.kind === 'plan' && x.moment ? t('moments.' + x.moment) : '');
    const pair = x.kind === 'flight' ? legsOf(x).find(l => l.id !== x.id) : null;
    if (pair) add(t(pair.leg === 1 ? 'outbound' : 'returnLeg'), [fmtDate(pair.date), itemTitle(pair)].filter(Boolean).join(' · '));
    add(t('price'), flightPrice(x)); add(t('address'), x.address); add(t('mode'), x.kind === 'transfer' ? t('modes.' + (x.mode || 'other')) : '');
    add(t('airline'), x.airline); add(t('flightNo'), x.number); add(t('company'), x.company); add(t('terminal'), x.terminal); add(t('seat'), x.seat); add(t('baggage'), x.baggage);
  }
  const place = !isPlace && x.kind === 'plan' ? planPlace(x) : null;
  const edit = isPlace ? 'form-place' : x.kind === 'plan' ? 'form-plan' : 'form-item';
  openSheet(title, `<div class="vw">${img}${badge}${rows.join('')}${isPlace ? '' : refRow(x.ref)}${notesHtml(x.notes)}${linkRow(place ? { ...x, lat: place.lat, lng: place.lng } : x)}
    ${isPlace ? `<div class="st-row">${planButton(x)}</div>` : statusButtons(x)}
    ${isPlace || x.kind === 'plan' ? `<button class="btn" data-action="${isPlace ? 'note-place' : 'note-plan'}" data-id="${esc(x.id)}">${icon('note', 18)} ${esc(t(x.notes ? 'editNote' : 'addNote'))}</button>` : ''}
    ${!isPlace && x.kind === 'plan' ? `<button class="btn" data-action="star-plan" data-id="${esc(x.id)}" aria-pressed="${!!x.star}">${esc(t(x.star ? 'unstar' : 'star'))}</button>` : ''}
    <button class="btn" data-action="${edit}" data-id="${esc(x.id)}">${icon('edit', 18)} ${esc(t('edit'))}</button></div>`);
}

function handleChooseAction(a, el, trip) {
  if (!trip) return false;
  const item = state.items.find(x => x.id === el.dataset.id);
  const place = state.places.find(x => x.id === el.dataset.id);
  switch (a) {
    case 'set-stage': if (item) { closeSheet(); state.openRow = null; setStage(item, el.dataset.to); } return true;
    case 'edit-item': case 'edit-plan': if (item) openView(item, item.kind); return true;
    case 'edit-place': if (place) openView(place, 'place'); return true;
    case 'form-item': if (item) openItemForm(item.kind, item); return true;
    case 'form-plan': if (item) openPlanForm(item); return true;
    case 'form-place': if (place) openPlaceForm(place); return true;
  }
  return false;
}
