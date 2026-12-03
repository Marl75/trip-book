// node tests/logic.test.js
const L = require('../logic.js');
let ok = 0, ko = 0;
const eq = (name, a, b) => { const p = JSON.stringify(a) === JSON.stringify(b); p ? ok++ : ko++; if (!p) console.log('FAIL', name, '\n  got', JSON.stringify(a), '\n  want', JSON.stringify(b)); };

eq('nuits', L.nightsBetween('2027-01-13', '2027-01-17'), 4);
eq('nuits vides', L.nightsBetween('', '2027-01-17'), 0);
eq('nuits inversées', L.nightsBetween('2027-01-17', '2027-01-13'), 0);
eq('avant', L.tripStatus('2027-01-12', '2027-01-26', '2026-11-29'), { phase: 'before', days: 44 });
eq('pendant', L.tripStatus('2027-01-12', '2027-01-26', '2027-01-14'), { phase: 'during', day: 3, total: 15 });
eq('après', L.tripStatus('2027-01-12', '2027-01-26', '2027-02-01'), { phase: 'after' });
eq('sans dates', L.tripStatus('', '', '2027-02-01'), { phase: 'undated' });
eq('changement d’heure ignoré', L.nightsBetween('2027-03-27', '2027-03-29'), 2);

eq('lien place', L.parseCoords('https://www.google.com/maps/place/Wat+Pho/@13.7465337,100.4901,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d13.7465337!4d100.4926749'), { lat: 13.7465337, lng: 100.4926749 });
eq('lien @', L.parseCoords('https://www.google.com/maps/@8.0110,98.8370,15z'), { lat: 8.011, lng: 98.837 });
eq('lien q=', L.parseCoords('https://maps.google.com/?q=7.55,99.04'), { lat: 7.55, lng: 99.04 });
eq('lien api query', L.parseCoords('https://www.google.com/maps/search/?api=1&query=13.7,100.5'), { lat: 13.7, lng: 100.5 });
eq('texte lat,lng', L.parseCoords('13.7465, 100.4927'), { lat: 13.7465, lng: 100.4927 });
eq('lien court', L.parseCoords('https://maps.app.goo.gl/abcd'), null);
eq('détecte lien court', L.isShortMapsLink('https://maps.app.goo.gl/abcd'), true);
eq('hors limites', L.parseCoords('120.5, 10'), null);
eq('nom du lieu', L.parsePlaceName('https://www.google.com/maps/place/Wat+Pho/@13.7,100.4,17z'), 'Wat Pho');
eq('nom encodé', L.parsePlaceName('https://www.google.com/maps/place/Caf%C3%A9+Tr%C3%A8s+Bien/@1,2,3z'), 'Café Très Bien');

eq('tri par date/heure', L.sortItems([{ title: 'b', date: '2027-01-13', time: '09:00' }, { title: 'sans date' }, { title: 'a', date: '2027-01-12' }]).map(x => x.title), ['a', 'b', 'sans date']);
eq('groupes par endroit', L.groupByArea([{ name: 'Z', area: 'Krabi' }, { name: 'A', area: 'Bangkok' }, { name: 'X' }, { name: 'B', area: 'Krabi' }], 'Autre').map(g => [g.area, g.list.map(p => p.name)]), [['Bangkok', ['A']], ['Krabi', ['B', 'Z']], ['Autre', ['X']]]);
eq('email normalisé', L.normalizeEmail('  Amie@Exemple.COM '), 'amie@exemple.com');
eq('email invalide', L.isEmail('amie@exemple'), false);

// Jour par jour
const days = L.buildDays({ startDate: '2027-01-12', endDate: '2027-01-18' }, [
  { id: 'f', kind: 'flight', date: '2027-01-12', time: '13:20', arrDate: '2027-01-13', arrTime: '06:05' },
  { id: 't', kind: 'transfer', date: '2027-01-13', time: '07:00' },
  { id: 'h', kind: 'stay', title: 'H1', area: 'Bangkok', date: '2027-01-13', endDate: '2027-01-15', time: '14:00' },
  { id: 'h2', kind: 'stay', title: 'H2', area: 'Krabi', date: '2027-01-15', endDate: '2027-01-17' },
  { id: 't2', kind: 'transfer', date: '2027-01-15', time: '09:30' },
  { id: 'o', kind: 'stay', status: 'option', area: 'Lanta', date: '2027-01-17', endDate: '2027-01-18' },
  { id: 'fo', kind: 'flight', status: 'option', date: '2027-01-14' },
  { id: 'p', kind: 'plan', status: 'planned', date: '2027-01-13', moment: 'evening' },
  { id: 'p2', kind: 'plan', status: 'planned', date: '2027-01-13', time: '10:00' },
  { id: 'i', kind: 'plan', status: 'idea', date: '2027-01-14' },
  { id: 'd', kind: 'day', date: '2027-01-12', city: 'Paris' }
]);
const ids = k => days[k].events.map(e => e.type + ':' + e.item.id);
eq('nombre de jours', days.length, 7);
eq('jour d’arrivée dans l’ordre', ids(1), ['arrival:f', 'transfer:t', 'plan:p2', 'checkin:h', 'plan:p']);
eq('changement d’hôtel', ids(3), ['checkout:h', 'transfer:t2', 'checkin:h2']);
eq('propositions hors programme', [ids(2), days[2].flightOptions.length, days[2].ideas.length], [[], 1, 1]);
eq('villes', days.map(d => d.city), ['Paris', 'Bangkok', 'Bangkok', 'Krabi', 'Krabi', 'Lanta', '']);
eq('étapes', L.citySegments(days).map(s => [s.label, s.days.length]), [['Paris', 1], ['Bangkok', 2], ['Krabi', 2], ['Lanta', 1], ['', 1]]);
eq('voyage sans dates ni éléments', L.buildDays({}, []), []);
eq('dates déduites des réservations', L.buildDays({}, [{ kind: 'stay', date: '2027-01-30', endDate: '2027-02-01' }]).map(d => d.date), ['2027-01-30', '2027-01-31', '2027-02-01']);
eq('même endroit sans accents', L.sameArea(' Séoul', 'seoul'), true);

const hs = [{ id: 'a', kind: 'stay', status: 'option', date: '2027-01-10', endDate: '2027-01-15' }, { id: 'b', kind: 'stay', status: 'chosen', date: '2027-01-12', endDate: '2027-01-15' }, { id: 'c', kind: 'stay', status: 'option', date: '2027-01-15', endDate: '2027-01-18' }];
eq('états', [{ status: 'option' }, { status: 'chosen' }, { status: 'booked' }, {}, { kind: 'plan' }, { kind: 'plan', status: 'idea' }].map(L.stage), ['idea', 'chosen', 'booked', 'booked', 'chosen', 'idea']);
eq('hôtels en concurrence sur les mêmes nuits', [L.rivals(hs[0], hs).map(x => x.id), L.decided(hs[0], hs), L.decided(hs[2], hs)], [['b'], true, false]);
const fs2 = [{ id: '1', kind: 'transfer', status: 'option', date: '2027-01-10', from: 'Koh Samui', to: 'Koh Phangan', time: '10:30' }, { id: '2', kind: 'transfer', status: 'option', date: '2027-01-10', from: 'koh samui ', to: 'Koh Phangan', time: '08:00' }, { id: '3', kind: 'transfer', status: 'option', date: '2027-01-15', from: 'Koh Samui', to: 'Koh Phangan' }];
eq('options du même trajet', [L.routeGroups(fs2).map(g => g.items.map(i => i.id)), L.rivals(fs2[0], fs2).map(i => i.id)], [[['2', '1'], ['3']], ['2']]);
eq('trajet à décider, puis choisi', [L.buildDays({ startDate: '2027-01-10' }, fs2)[0].pending.length, L.buildDays({ startDate: '2027-01-10' }, [{ ...fs2[0], status: 'chosen' }, fs2[1]])[0].pending.length], [1, 0]);

const trip10 = [{ id: 'v', kind: 'flight', status: 'chosen', date: '2027-01-10', time: '16:30', from: 'SIN', to: 'USM Koh Samui' }, ...fs2.slice(0, 2), { id: 'hp', kind: 'stay', status: 'option', area: 'Koh Phangan', date: '2027-01-10', endDate: '2027-01-11' }, { id: 'hq', kind: 'stay', status: 'option', area: 'Koh Phangan', date: '2027-01-10', endDate: '2027-01-11' }];
const g10 = L.stayGroups(trip10);
eq('une question d’hôtel par île', g10.map(g => [g.area, g.items.length]), [['Koh Phangan', 2]]);
eq('avion, puis bateau, puis hôtel', L.dayRows(L.buildDays({ startDate: '2027-01-10', endDate: '2027-01-11' }, trip10)[0], g10).map(r => r.type + ':' + (r.item ? r.item.id : r.group.kind)), ['flight:v', 'todo:transfer', 'todo:stay']);

eq('ordre choisi sans heure', L.buildDays({ startDate: '2027-01-11' }, [{ id: 'z', kind: 'plan', status: 'planned', date: '2027-01-11', title: 'Massage', moment: 'afternoon', rank: 2 }, { id: 'y', kind: 'plan', status: 'planned', date: '2027-01-11', title: 'Plage', moment: 'afternoon', rank: 1 }])[0].events.map(e => e.item.id), ['y', 'z']);

const od = [{ id: 'a', kind: 'plan', status: 'planned', date: '2027-01-11', time: '09:00' }, { id: 'b', kind: 'plan', status: 'planned', date: '2027-01-11', time: '10:00' }, { id: 'c', kind: 'plan', status: 'planned', date: '2027-01-11', time: '11:00' }, { id: 'q', kind: 'day', date: '2027-01-11', order: ['plan:c', 'plan:a'] }];
const odDay = L.buildDays({ startDate: '2027-01-11' }, od)[0];
eq('cartes déplacées à la main', [odDay.events.map(e => e.item.id), L.dayRows(odDay, []).map(e => e.item.id)], [['c', 'b', 'a'], ['c', 'b', 'a']]);

eq('titre de jour avec un sous-titre', [L.inTitle('Koh Samui - Chill & temples', 'koh samui'), L.inTitle('Koh Samui', 'Koh Tao'), L.inTitle('Koh Samui', '')], [true, false, false]);

eq('une île par titre', ['Koh Phangan - chill day', 'Koh Phangan - snorkeling à Koh Tao', 'koh samui', 'Paris'].map(x => L.islandOf(x, ['Koh Tao', 'Koh Samui', 'Koh Phangan'])), ['Koh Phangan', 'Koh Phangan', 'Koh Samui', 'Paris']);

eq('jour de trajet : île d’arrivée', ['Koh Phangan -> Koh Samui', 'Koh Phangan → Koh Samui', 'Koh Phangan -> port'].map(x => L.islandOf(x, ['Koh Samui', 'Koh Phangan'])), ['Koh Samui', 'Koh Samui', 'Koh Phangan']);

eq('jours de transfert', ['Koh Phangan -> Koh Samui', 'Koh Phangan - journée transfert', 'Koh Samui - Chill & temples', ''].map(L.isTransferDay), [true, true, false, false]);

eq('prix total et par nuit', [L.splitPrice('≈ 164 SGD / nuit · 820 SGD les 5 nuits'), L.splitPrice('200 SGD / nuit'), L.splitPrice('')], [{ total: '820 SGD', night: '≈ 164 SGD / nuit' }, { total: '200 SGD / nuit', night: '' }, { total: '', night: '' }]);
eq('infos d’hôtel tirées de la note', L.stayInfo('Note Booking 9,7/10 (419 avis). Annulation gratuite. Prix Booking.com du 2 déc. 2026 pour 2 adultes, taxes comprises. Vue mer'), { reviews: '419', freeCancel: true, rest: 'Vue mer' });

const known = [{ name: 'Koh Samui', lat: 9.5, lng: 100 }, { name: 'Koh', lat: 1, lng: 1 }, { name: 'Hôtel Samui', lat: 2, lng: 2 }];
eq('trouve une île dans un texte', L.findPoint('Bateau Koh Samui ', known).name, 'Koh Samui');
eq('nom exact sans accent', L.findPoint('hotel samui', known).name, 'Hôtel Samui');
eq('endroit inconnu', [L.findPoint('Singapour', known), L.findPoint('', known)], [null, null]);
eq('milieu', L.midPoint([{ lat: 0, lng: 2 }, { lat: 2, lng: 4 }]), { lat: 1, lng: 3 });
eq('idées triées par heure', L.buildDays({ startDate: '2027-01-10' }, [{ id: 'b', kind: 'plan', status: 'idea', date: '2027-01-10', time: '12:30' }, { id: 'a', kind: 'plan', status: 'idea', date: '2027-01-10', time: '07:30' }])[0].ideas.map(i => i.id), ['a', 'b']);

const wat = { name: 'Wat Chedi Luang', notes: 'Vieille ville et temples. Fermé à 17h' };
eq('recherche : nom, note, accents, plusieurs mots', ['', 'chedi', 'FERME', 'luang vieille', 'luang plage'].map(q => L.matchesSearch(wat, q)), [true, true, true, true, false]);
eq('recherche sans note', [L.matchesSearch({ name: 'Wat' }, 'wat'), L.matchesSearch({ name: 'Wat' }, 'x')], [true, false]);


// Aéroports et aller-retour
const A = require('../airports.js');
eq('codes uniques', new Set(A.LIST.map(a => a.code)).size, A.LIST.length);
eq('code lu', ['CDG Paris', 'Paris (CDG)', 'paris', 'cdg', 'VOL XXX'].map(A.code), ['CDG', 'CDG', '', 'CDG', '']);
eq('recherche', ['bangk', 'CDG', 'séoul', 'seoul inch', 'x'].map(q => A.search(q).map(a => a.code).slice(0, 2)), [['BKK', 'DMK'], ['CDG'], ['ICN', 'GMP'], ['ICN'], []]);
const fl = (id, from, to, date, status, ticketId = '', leg = 0) => ({ id, kind: 'flight', from, to, date, status, ticketId, leg });
const tk = [fl('r', 'BKK Bangkok', 'CDG Paris', '2027-01-26', 'option', 'T', 2), fl('a', 'CDG Paris', 'BKK Bangkok', '2027-01-12', 'option', 'T', 1),
  fl('a2', 'Paris CDG', 'BKK Bangkok', '2027-01-12', 'chosen', 'U', 1), fl('r2', 'BKK Bangkok', 'CDG Paris', '2027-01-27', 'chosen', 'U', 2), fl('s', 'BKK Bangkok', 'CDG Paris', '2027-01-26', 'booked')];
eq('aller d’abord', L.ticketLegs(tk[0], tk).map(i => i.id), ['a', 'r']);
eq('pas rival de son propre billet', L.rivals(tk[1], tk).map(i => i.id), ['a2']);
const ch = L.stageChange(tk[0], 'chosen', tk);
eq('choisir le retour choisit tout le billet', ch.legs.map(i => i.id), ['a', 'r']);
eq('le billet concurrent entier redevient une idée, jamais le réservé', ch.back.map(i => i.id), ['a2', 'r2']);
eq('remettre en idée ne touche pas les autres', L.stageChange(tk[0], 'idea', tk).back, []);
eq('retour tranché avec son aller', L.decided(tk[0], tk.slice(0, 3)), true);
const gr = L.flightGroups(tk, tk);
eq('une carte par billet', gr.map(g => g.items.map(i => i.id)), [['a'], ['a2'], ['s']]);
eq('titre', [gr[0].title, gr[0].dates], ['CDG Paris ⇄ BKK Bangkok', ['2027-01-12', '2027-01-26']]);
eq('anciens vols inchangés', L.ticketLegs({ id: 'z', kind: 'flight' }, tk).length, 1);
eq('valeurs gardées', [L.joinValues('5 €', '7 €', ' + '), L.joinValues('A', 'A', ' / '), L.joinValues('', 'B', ' / ')], ['5 € + 7 €', 'A', 'B']);

console.log(`${ok} ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
