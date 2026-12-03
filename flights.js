// ============================================================
// Vols : aller simple ou aller-retour (deux vols liés par ticketId),
// formulaire court, aéroports proposés.
// ============================================================

// Propres à chaque vol / communs au billet (écrits sur les deux vols)
const LEG_FIELDS = ['from', 'to', 'date', 'time', 'arrDate', 'arrTime', 'airline', 'number', 'terminal', 'seat', 'link', 'notes'];
const TICKET_FIELDS = ['status', 'price', 'ref', 'baggage'];
const legsOf = i => Logic.ticketLegs(i, state.items);
const isRound = i => legsOf(i).length > 1;
// « 812 € · A/R » : le prix d'un vol lié est celui de tout le billet
const flightPrice = i => (i.price && i.kind === 'flight' && isRound(i) ? `${i.price} · ${t('roundShort')}` : i.price || '');

// ---------- Cartes ----------
function legHtml(x, label) {
  const plus = dayDiff(x.date, x.arrDate);
  return `<div class="leg">${label ? `<div class="leg-head"><b>${esc(label)}</b> ${esc(fmtDate(x.date) || t('undated'))}${x.airline ? ` · ${esc(x.airline)}` : ''}</div>` : ''}
    <div class="route"><span class="route-end">${esc(x.from || '—')}</span><span class="route-line">${icon('flight', 16)}</span><span class="route-end right">${esc(x.to || '—')}</span></div>
    ${x.time || x.arrTime ? `<div class="route-times"><span>${esc(x.time || '')}</span><span>${esc(x.arrTime || '')}${plus ? ` <sup>+${plus}</sup>` : ''}</span></div>` : ''}</div>`;
}
function ticketCard(item) {
  const legs = legsOf(item), [a] = legs;
  const opened = state.openFlights.has(a.id);
  const names = [t('outbound'), t('returnLeg')];
  const detail = (x, n) => {
    const extra = [x.number, x.terminal && `${t('terminal')} ${x.terminal}`, x.seat && `${t('seat')} ${x.seat}`].filter(Boolean);
    const site = safeUrl(x.link);
    return extra.length || x.notes || site ? `<div class="card-meta"><b>${esc(names[n])}</b>${extra.length ? ' · ' + extra.map(esc).join(' · ') : ''}</div>${notesHtml(x.notes)}
      ${site ? `<div class="link-row"><a class="pill-link" href="${esc(site)}" target="_blank" rel="noopener">${icon('link', 16)} ${esc(t('bookOn', { airline: x.airline || t('airline') }))}</a></div>` : ''}` : '';
  };
  return `<article class="card flight-card ticket ${opened ? 'is-open' : ''}" data-action="toggle-flight" data-id="${esc(a.id)}" tabindex="0" aria-expanded="${opened}">
    <div class="card-kicker">${esc(t('roundTrip'))}${statusTag(a)}</div>
    ${legs.map((x, n) => legHtml(x, names[n])).join('')}
    ${a.price ? `<div class="flight-sum"><span class="card-meta"></span><span class="price-row">${esc(a.price)}</span></div>` : ''}
    ${statusButtons(a, true)}
    ${opened ? `<div class="flight-details">${legs.map(detail).join('')}${a.baggage ? `<div class="card-meta">${esc(a.baggage)}</div>` : ''}${refRow(a.ref)}
      <div class="link-row"><button class="pill-link" data-action="form-item" data-id="${esc(a.id)}">${icon('edit', 16)} ${esc(t('edit'))}</button></div></div>` : ''}
    <div class="details-toggle">${esc(opened ? t('hideDetails') : t('details'))} ${icon('back', 14)}</div></article>`;
}
// Un bloc par trajet ; un aller-retour ne compte qu'une fois
function renderFlights(list) {
  return Logic.flightGroups(list, state.items).map(g => `<section class="section"><h2 class="section-title">${icon('flight', 18)} ${esc(g.title)} <span class="count">${esc(g.dates.map(d => fmtDate(d) || t('undated')).join(' → '))}</span></h2>${decideList(g.items, itemCard)}</section>`).join('');
}

// ---------- Formulaire ----------
function openFlightForm(item) {
  const trip = currentTrip();
  const legs = item ? legsOf(item) : [];
  const a = legs[0] || { status: 'option' };
  let back = legs[1] || null; // vol retour déjà enregistré
  let round = !!back, linked = null;
  const second = n => n + '2';
  const b = {};
  if (back) LEG_FIELDS.forEach(n => { b[second(n)] = back[n]; });
  const values = { ...a, ...b, status: a.status || 'booked' };
  // Vols simples plus tardifs, au même stade, qui peuvent devenir le retour
  const candidates = item && !back ? Logic.sortItems(state.items.filter(x => x.kind === 'flight' && x.id !== a.id && !isRound(x) && Logic.stage(x) === Logic.stage(a) && (!a.date || !x.date || x.date >= a.date))) : [];
  const main = s => [
    { name: 'from' + s, label: t('from'), ph: t('fromPh'), required: true, half: true, airport: true },
    { name: 'to' + s, label: t('to'), ph: t('toPh'), required: true, half: true, airport: true },
    { name: 'date' + s, label: t('depDate'), type: 'date', half: true },
    { name: 'time' + s, label: t('depTime'), type: 'time', half: true },
    { name: 'arrDate' + s, label: t('arrDate'), type: 'date', half: true },
    { name: 'arrTime' + s, label: t('arrTime'), type: 'time', half: true },
    { name: 'airline' + s, label: t('airline'), half: true },
    { name: 'number' + s, label: t('flightNo'), ph: 'TG931', half: true },
  ];
  const more = s => [
    { name: 'terminal' + s, label: t('terminal'), half: true },
    { name: 'seat' + s, label: t('seat'), half: true },
    { name: 'link' + s, label: t('airlineLink'), type: 'url', ph: t('linkPh') },
    { name: 'notes' + s, label: t('notesField'), type: 'textarea' },
  ];
  const common = [
    { name: 'price', label: t('price'), ph: '374 SGD', half: true },
    { name: 'status', label: t('status'), type: 'select', options: stageOptions(), half: true },
  ];
  const commonMore = [
    { name: 'ref', label: t('bookingRef'), half: true },
    { name: 'baggage', label: t('baggage'), half: true },
  ];
  const html = list => `<div class="fields">${list.map(f => fieldHtml(f, values[f.name])).join('')}</div>`;
  const filled = ['ref', 'baggage', 'terminal', 'seat', 'link', 'notes', 'terminal2', 'seat2', 'link2', 'notes2'].some(n => values[n]);
  const body = `<form class="form flight-form" novalidate>
    <div class="seg" role="radiogroup" aria-label="${esc(t('flight'))}">${[['one', 'oneWay'], ['round', 'roundTrip']].map(([v, k]) => `<label><input type="radio" name="trip" value="${v}" ${(v === 'round') === round ? 'checked' : ''}><span>${esc(t(k))}</span></label>`).join('')}</div>
    <p class="form-hint hidden" data-unlink>${esc(t('unlinkHint'))}</p>
    <h3 class="form-sub" data-round>${esc(t('outbound'))}</h3>${html(main(''))}
    <div data-round><h3 class="form-sub">${esc(t('returnLeg'))}</h3>
      ${candidates.length ? `<div class="field link-existing"><label for="f-existing">${esc(t('returnFrom'))}</label><select id="f-existing" name="existing" class="input"><option value="">${esc(t('newReturn'))}</option>${candidates.map(x => `<option value="${esc(x.id)}">${esc([fmtDate(x.date) || t('undated'), itemTitle(x), x.airline].filter(Boolean).join(' · '))}</option>`).join('')}</select></div>` : ''}
      ${html(main('2'))}</div>
    <h3 class="form-sub" data-round>${esc(t('wholeTicket'))}</h3><div class="after-legs">${html(common)}</div>
    <details class="form-more" ${filled ? 'open' : ''}><summary>${esc(t('moreDetails'))}</summary>
      ${html(commonMore)}
      <h3 class="form-sub" data-round>${esc(t('outbound'))}</h3>${html(more(''))}
      <div data-round><h3 class="form-sub">${esc(t('returnLeg'))}</h3>${html(more('2'))}</div></details>
    <div class="form-actions">${item ? `<button type="button" class="btn danger" data-form-delete>${icon('trash', 18)} ${esc(t('delete'))}</button>` : ''}<button type="submit" class="btn primary">${esc(t('save'))}</button></div></form>`;

  openSheet(item ? t('flight') : t('addKind.flight'), body, sheet => {
    const form = $('form', sheet), el = form.elements;
    // Un champ rempli par la personne n'est plus jamais complété à sa place
    const touched = new Set(Object.keys(values).filter(n => values[n]));
    const auto = (name, v) => { if (!touched.has(name) && el[name]) el[name].value = v; };
    const mirror = () => {
      auto('from2', el.to.value); auto('to2', el.from.value); auto('airline2', el.airline.value);
      ['', '2'].forEach(s => {
        const d = el['date' + s].value, late = el['time' + s].value && el['arrTime' + s].value && el['arrTime' + s].value < el['time' + s].value;
        auto('arrDate' + s, d ? (late ? Logic.addDays(d, 1) : d) : '');
      });
    };
    const show = () => {
      round = el.trip.value === 'round';
      $$('[data-round]', form).forEach(x => x.classList.toggle('hidden', !round));
      $('[data-unlink]', form).classList.toggle('hidden', round || !back);
      if (round) mirror();
    };
    form.addEventListener('input', e => {
      if (e.target.name && e.target.name !== 'trip' && e.target.name !== 'existing') e.target.value ? touched.add(e.target.name) : touched.delete(e.target.name);
      mirror();
    });
    $$('[name=trip]', form).forEach(r => r.addEventListener('change', show));
    mountAirports(form, mirror);

    // Reprendre un vol déjà enregistré comme retour
    if (el.existing) {
      let before = null;
      el.existing.addEventListener('change', () => {
        if (before) { TICKET_FIELDS.forEach(n => { el[n].value = before[n]; }); before = null; }
        linked = candidates.find(x => x.id === el.existing.value) || null;
        LEG_FIELDS.forEach(n => { el[second(n)].value = linked ? linked[n] || '' : ''; linked && linked[n] ? touched.add(second(n)) : touched.delete(second(n)); });
        if (linked) {
          before = Object.fromEntries(TICKET_FIELDS.map(n => [n, el[n].value]));
          ['price', 'ref', 'baggage'].forEach(n => { el[n].value = Logic.joinValues(el[n].value, linked[n], n === 'price' ? ' + ' : ' / '); });
        }
        mirror();
      });
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      const fields = [...main(''), ...more(''), ...common, ...commonMore, ...(round ? [...main('2'), ...more('2')] : [])];
      const d = readForm(form, fields);
      if (!d) { const bad = $('.form-error:not(.hidden)', form); if (bad) bad.scrollIntoView({ block: 'center' }); return; }
      if (round && d.date && d.date2 && d.date2 < d.date) {
        const err = $('[data-err="date2"]', form);
        err.textContent = t('errReturn'); err.classList.remove('hidden'); err.scrollIntoView({ block: 'center' });
        return;
      }
      const pick = (list, s) => Object.fromEntries(list.map(n => [n, d[n + s]]));
      const ticketId = round ? a.ticketId || Logic.newId() : '';
      const shared = pick(TICKET_FIELDS, '');
      const other = back || linked;
      const ops = [{ id: a.id, data: { kind: 'flight', ...pick(LEG_FIELDS, ''), ...shared, ticketId, leg: round ? 1 : 0 } }];
      if (round) ops.push({ id: other && other.id, data: { kind: 'flight', ...pick(LEG_FIELDS, '2'), ...shared, ticketId, leg: 2 } });
      // Le retour reste un vol à part ; le prix total reste sur l'aller
      else if (back) ops.push({ id: back.id, data: { ticketId: '', leg: 0, price: '' } });
      Store.saveItems(trip.id, ops);
      closeSheet();
      toast(t('saved'));
    });
    const del = $('[data-form-delete]', form);
    if (del) del.addEventListener('click', () => {
      if (!confirm(back ? t('confirmDeleteTicket') : t('confirmDelete', { name: itemTitle(a) }))) return;
      Store.saveItems(trip.id, legs.map(x => ({ id: x.id, remove: true })));
      closeSheet();
      toast(t('deleted'));
    });
    show();
    if (!item && matchMedia('(pointer:fine)').matches) el.from.focus();
  });
}

// Liste d'aéroports sous le champ ; le texte libre reste accepté
function mountAirports(form, onPick) {
  ['from', 'to', 'from2', 'to2'].forEach(name => {
    const input = form.elements[name], field = input.closest('.field');
    const box = document.createElement('div');
    box.className = 'ap-list hidden'; box.id = 'ap-' + name; box.setAttribute('role', 'listbox');
    field.appendChild(box);
    input.autocomplete = 'off';
    input.setAttribute('role', 'combobox'); input.setAttribute('aria-controls', box.id); input.setAttribute('aria-autocomplete', 'list'); input.setAttribute('aria-expanded', 'false');
    let list = [], at = -1;
    const close = () => { list = []; at = -1; box.classList.add('hidden'); box.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
    const draw = () => {
      box.innerHTML = list.map((x, n) => `<button type="button" role="option" id="${box.id}-${n}" tabindex="-1" class="ap-opt ${n === at ? 'on' : ''}" aria-selected="${n === at}" data-n="${n}"><b>${esc(x.code)}</b><span>${esc(currentLang === 'en' ? x.en : x.fr)}${x.name ? `<small>${esc(x.name)}</small>` : ''}</span></button>`).join('');
      box.classList.toggle('hidden', !list.length);
      input.setAttribute('aria-expanded', String(!!list.length));
      at >= 0 ? input.setAttribute('aria-activedescendant', `${box.id}-${at}`) : input.removeAttribute('aria-activedescendant');
    };
    const pick = n => {
      input.value = Airports.label(list[n], currentLang);
      close();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      close();
      onPick();
    };
    input.addEventListener('input', e => { if (!e.isTrusted) return; list = Airports.search(input.value); at = -1; draw(); });
    input.addEventListener('keydown', e => {
      if (!list.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length; draw(); }
      else if (e.key === 'Enter') { e.preventDefault(); pick(Math.max(at, 0)); }
      else if (e.key === 'Escape') { e.stopPropagation(); close(); }
    });
    input.addEventListener('blur', close);
    box.addEventListener('pointerdown', e => e.preventDefault()); // garde le focus dans le champ
    box.addEventListener('click', e => { const o = e.target.closest('[data-n]'); if (o) pick(+o.dataset.n); });
  });
}
