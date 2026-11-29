// Teste firestore.rules sans rien publier, dans l'émulateur Firestore.
// Lancer :  firebase emulators:exec --only firestore --project demo-tripbook "node tests/rules.cjs"
// (avec @firebase/rules-unit-testing et firebase installés : npm i -D @firebase/rules-unit-testing firebase)
const fs = require('fs');
const path = require('path');
const { initializeTestEnvironment, assertSucceeds, assertFails } = require('@firebase/rules-unit-testing');

const OWNER = { uid: 'u-owner', email: 'owner@example.com' };
const FRIEND = { uid: 'u-friend', email: 'friend@example.com' };
const STRANGER = { uid: 'u-stranger', email: 'stranger@example.com' };

let passed = 0, failed = 0;
async function check(name, p) {
  try { await p; passed++; console.log('  ok  ', name); }
  catch (e) { failed++; console.log('  FAIL', name, '\n       ', e.message.split('\n')[0]); }
}

(async () => {
  const env = await initializeTestEnvironment({
    projectId: 'demo-tripbook',
    firestore: { rules: fs.readFileSync(path.join(__dirname, '..', 'firestore.rules'), 'utf8') }
  });
  const as = (u, verified = true) => env.authenticatedContext(u.uid, { email: u.email, email_verified: verified }).firestore();
  const owner = as(OWNER), friend = as(FRIEND), stranger = as(STRANGER);
  const unverifiedFriend = as(FRIEND, false);
  const anon = env.unauthenticatedContext().firestore();
  const trip = { title: 'Thaïlande', ownerUid: OWNER.uid, ownerEmail: OWNER.email, memberEmails: [OWNER.email, FRIEND.email] };

  console.log('Création');
  await check('la propriétaire crée un voyage', assertSucceeds(owner.doc('trips/t1').set(trip)));
  await check('impossible de créer au nom de quelqu’un d’autre', assertFails(stranger.doc('trips/t2').set({ ...trip, memberEmails: [STRANGER.email] })));
  await check('impossible sans être dans memberEmails', assertFails(owner.doc('trips/t3').set({ ...trip, memberEmails: [FRIEND.email] })));
  await check('compte non vérifié refusé', assertFails(as(OWNER, false).doc('trips/t4').set(trip)));
  await check('11 membres refusés', assertFails(owner.doc('trips/t5').set({ ...trip, memberEmails: [OWNER.email, ...Array.from({ length: 10 }, (_, i) => `p${i}@x.com`)] })));

  console.log('Lecture');
  await check('l’amie invitée lit le voyage', assertSucceeds(friend.doc('trips/t1').get()));
  await check('l’amie liste ses voyages', assertSucceeds(friend.collection('trips').where('memberEmails', 'array-contains', FRIEND.email).get()));
  await check('un inconnu ne lit pas', assertFails(stranger.doc('trips/t1').get()));
  await check('un inconnu ne liste pas les voyages des autres', assertFails(stranger.collection('trips').where('memberEmails', 'array-contains', FRIEND.email).get()));
  await check('compte non vérifié avec l’e-mail de l’amie refusé', assertFails(unverifiedFriend.doc('trips/t1').get()));
  await check('non connecté refusé', assertFails(anon.doc('trips/t1').get()));

  console.log('Modification');
  await check('l’amie modifie le titre et la couverture', assertSucceeds(friend.doc('trips/t1').update({ title: 'Thaïlande 2027', cover: 'https://x/y.jpg' })));
  await check('l’amie ne peut pas ajouter quelqu’un', assertFails(friend.doc('trips/t1').update({ memberEmails: [OWNER.email, FRIEND.email, STRANGER.email] })));
  await check('l’amie ne peut pas retirer la propriétaire', assertFails(friend.doc('trips/t1').update({ memberEmails: [FRIEND.email] })));
  await check('l’amie ne peut pas prendre la propriété', assertFails(friend.doc('trips/t1').update({ ownerUid: FRIEND.uid })));
  await check('la propriétaire ajoute un membre', assertSucceeds(owner.doc('trips/t1').update({ memberEmails: [OWNER.email, FRIEND.email, 'third@example.com'] })));
  await check('la propriétaire ne peut pas se retirer', assertFails(owner.doc('trips/t1').update({ memberEmails: [FRIEND.email] })));
  await check('un inconnu ne modifie pas', assertFails(stranger.doc('trips/t1').update({ title: 'x' })));

  console.log('Contenu (vols, hôtels, lieux)');
  await check('l’amie ajoute un lieu', assertSucceeds(friend.doc('trips/t1/places/p1').set({ name: 'Wat Pho' })));
  await check('la propriétaire ajoute un vol', assertSucceeds(owner.doc('trips/t1/items/i1').set({ kind: 'flight', from: 'CDG', to: 'BKK' })));
  await check('l’amie lit les vols', assertSucceeds(friend.collection('trips/t1/items').get()));
  await check('l’amie supprime un lieu', assertSucceeds(friend.doc('trips/t1/places/p1').delete()));
  await check('un inconnu ne lit pas les vols', assertFails(stranger.collection('trips/t1/items').get()));
  await check('un inconnu n’ajoute rien', assertFails(stranger.doc('trips/t1/places/p2').set({ name: 'x' })));
  await check('sous-collection inconnue refusée', assertFails(owner.doc('trips/t1/secrets/s1').set({ a: 1 })));

  console.log('Quitter et supprimer');
  await check('l’amie ne supprime pas le voyage', assertFails(friend.doc('trips/t1').delete()));
  await check('l’amie quitte le voyage', assertSucceeds(friend.doc('trips/t1').update({ memberEmails: [OWNER.email, 'third@example.com'] })));
  await check('après avoir quitté, elle ne lit plus', assertFails(friend.doc('trips/t1').get()));
  await check('la propriétaire supprime le voyage', assertSucceeds(owner.doc('trips/t1').delete()));

  console.log('My Trips inchangé');
  await check('chacun écrit ses destinations', assertSucceeds(owner.doc(`users/${OWNER.uid}/destinations/d1`).set({ name: 'Japon' })));
  await check('personne ne lit celles des autres', assertFails(friend.doc(`users/${OWNER.uid}/destinations/d1`).get()));

  await env.cleanup();
  console.log(`\n${passed} ok, ${failed} échec(s)`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
