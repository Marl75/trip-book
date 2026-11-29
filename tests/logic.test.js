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

console.log(`${ok} ok, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
