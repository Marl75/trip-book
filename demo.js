// Données d'exemple pour ?demo (rien n'est enregistré).
// Photos : dossier demo/, auteurs et licences dans demo/credits.html.
const DEMO_CREDITS = {
  "wat-arun": "Chainwit., CC BY 4.0",
  "wat-pho": "Diego Delso, CC BY-SA 3.0",
  "chatuchak": "Christophe95, CC BY-SA 4.0",
  "jay-fai": "Streets of Food, CC BY 2.0",
  "railay": "Vyacheslav Argenberg, CC BY 4.0",
  "tiger-cave": "Vyacheslav Argenberg, CC BY 4.0",
  "emerald-pool": "Maksym Kozlenko, CC BY-SA 4.0",
  "koh-poda": "kallerna, CC BY-SA 3.0",
  "klong-khong": "Marcin Konsek, CC BY-SA 4.0",
  "lighthouse": "Krzysztof Golik, CC BY-SA 4.0",
  "cooking": "Elmschrat, CC BY-SA 4.0",
  "grand-palace": "Basile Morin, CC BY-SA 4.0",
  "yaowarat": "Ninara from Helsinki, Finland, CC BY 2.0",
  "jim-thompson": "Don Ramey Logan, CC BY-SA 3.0",
  "lumphini": "Caspar, CC BY-SA 2.5",
  "ao-nang": "kallerna, CC BY-SA 3.0",
  "old-town": "Stefan Fussan, CC BY-SA 3.0",
  "krabi-market": "Stefan Fussan, CC BY-SA 4.0",
  "cafe": "Takeaway, CC BY-SA 3.0",
  "nui": "Alexey Komarov, CC BY-SA 4.0",
  "h-room1": "Marcus Andersson, CC BY 2.0",
  "h-pool2": "Pixabay user keikiwai, CC0",
  "h-pool1b": "Christophe95, CC BY-SA 4.0",
  "h-room4": "Andy Mitchell from Glasgow, UK, CC BY-SA 2.0",
  "h-pool3": "Slyronit, CC BY-SA 4.0",
  "h-pool4": "Jaakko H., CC BY-SA 3.0",
  "h-bung": "Flickr user: roweeena Brighton, England, CC BY-SA 2.0",
  "kyoto": "Basile Morin, CC BY-SA 4.0",
  "lisbon": "Yvesdebxl, CC BY-SA 4.0"
};

function demoData(lang) {
  const fr = lang === 'fr';
  const L = (f, e) => (fr ? f : e);
  const src = k => `demo/${k}.jpg`;
  const pic = k => ({ photo: src(k), photoCredit: 'Photo : ' + DEMO_CREDITS[k] });
  const pics = (...ks) => ({ ...pic(ks[0]), photos: ks.map(src) });
  const cover = k => ({ cover: src(k), coverCredit: 'Photo : ' + DEMO_CREDITS[k] });
  const price = (night, n) => L(`≈ ${night} € / nuit · ${night * n} € les ${n} nuits`, `≈ €${night} / night · €${night * n} for ${n} nights`);
  const me = L('toi@exemple.com', 'you@example.com'), lea = 'lea@exemple.com', tom = 'tom@exemple.com';
  const BK = 'Bangkok', KR = 'Krabi', LA = 'Koh Lanta', PH = 'Phuket';
  const flight = o => ({ kind: 'flight', status: 'booked', ...o });
  const stay = o => ({ kind: 'stay', status: 'booked', ...o });
  const move = o => ({ kind: 'transfer', status: 'booked', ...o });
  const plan = o => ({ kind: 'plan', status: 'planned', star: false, ...o });
  return {
    user: { uid: 'demo-user', email: me, displayName: L('Toi', 'You'), emailVerified: true },
    trips: [
      { id: 'demo-th', title: L('Thaïlande', 'Thailand'), destination: L('Thaïlande', 'Thailand'), startDate: '2027-01-12', endDate: '2027-01-26', ...cover('koh-poda'),
        description: L('Temples et street food à Bangkok, puis plages et îles dans le sud.', 'Temples and street food in Bangkok, then beaches and islands in the south.'),
        ownerUid: 'demo-user', ownerEmail: me, memberEmails: [me, lea, tom] },
      { id: 'demo-pt', title: L('Lisbonne', 'Lisbon'), destination: 'Portugal', startDate: '2026-05-14', endDate: '2026-05-17', ...cover('lisbon'),
        description: L('Long week-end de l’Ascension à trois.', 'A long weekend for three.'), ownerUid: 'lea', ownerEmail: lea, memberEmails: [me, lea, tom] },
      { id: 'demo-jp', title: 'Kyoto', destination: L('Japon', 'Japan'), startDate: '2025-11-08', endDate: '2025-11-13', ...cover('kyoto'),
        description: L('Les érables rouges d’automne.', 'Red maples in autumn.'), ownerUid: 'demo-user', ownerEmail: me, memberEmails: [me, lea] }
    ],
    items: {
      'demo-th': [
        flight({ id: 'f1', ticketId: 'tk1', leg: 1, from: 'CDG Paris', to: 'BKK Bangkok', airline: 'Thai Airways', number: 'TG931', date: '2027-01-12', time: '13:20', arrDate: '2027-01-13', arrTime: '06:05', ref: 'K7QX2M', terminal: '1', seat: '42A, 42B, 42C', baggage: '1 × 25 kg', price: L('812 € / pers.', '€812 / person'), notes: L('Enregistrement en ligne 24 h avant', 'Online check-in 24 h before') }),
        flight({ id: 'f3', from: 'DMK Bangkok', to: 'KBV Krabi', airline: 'AirAsia', number: 'FD3167', date: '2027-01-17', time: '10:40', arrDate: '2027-01-17', arrTime: '12:00', ref: 'P4RT9W', baggage: '1 × 20 kg', price: L('58 € / pers.', '€58 / person'), notes: L('Départ de Don Mueang, pas de Suvarnabhumi', 'Leaves from Don Mueang, not Suvarnabhumi') }),
        flight({ id: 'f2', ticketId: 'tk1', leg: 2, from: 'HKT Phuket', to: 'CDG Paris', airline: 'Thai Airways', number: 'TG208 + TG930', date: '2027-01-26', time: '10:15', arrDate: '2027-01-26', arrTime: '19:40', ref: 'K7QX2M', baggage: '1 × 25 kg', price: L('812 € / pers.', '€812 / person'), notes: L('Escale à Bangkok, 2 h 10.', 'Layover in Bangkok, 2 h 10.') }),

        stay({ id: 'h1', title: 'Riverside Bangkok', area: BK, address: 'Charoen Krung Rd, Bangkok', date: '2027-01-13', endDate: '2027-01-17', time: '14:00', ref: '4521 889 310', score: 8.9, price: price(92, 4), favBy: [me, lea], lat: 13.7230, lng: 100.5130, notes: L('Petit-déjeuner inclus. Navette gratuite en bateau.', 'Breakfast included. Free shuttle boat.'), ...pics('h-pool2', 'h-room1') }),
        stay({ id: 'h1b', status: 'option', title: 'Sukhumvit Garden Hotel', area: BK, address: 'Sukhumvit Soi 11, Bangkok', date: '2027-01-13', endDate: '2027-01-17', score: 8.4, price: price(71, 4), favBy: [tom], lat: 13.7420, lng: 100.5560, notes: L('Près du métro, loin des temples', 'Near the metro, far from the temples'), ...pics('h-pool1b') }),
        stay({ id: 'h2', title: 'Ao Nang Palm Resort', area: KR, address: 'Ao Nang, Krabi', date: '2027-01-17', endDate: '2027-01-21', time: '15:00', ref: 'AGD-77120', score: 9.1, price: price(84, 4), favBy: [me, lea, tom], lat: 8.0320, lng: 98.8240, notes: L('Annulation gratuite. Chambre triple, vue jardin.', 'Free cancellation. Triple room, garden view.'), ...pics('h-pool3', 'ao-nang') }),
        stay({ id: 'h3', status: 'option', title: 'Lanta Sea Bungalows', area: LA, address: 'Phra Ae Beach, Koh Lanta', date: '2027-01-21', endDate: '2027-01-25', time: '14:00', score: 8.7, price: price(46, 4), favBy: [me, tom], lat: 7.5620, lng: 99.0390, notes: L('Payer sur place en bahts', 'Pay on site in baht'), ...pics('h-bung') }),
        stay({ id: 'h4', status: 'option', title: 'Klong Khong Beach House', area: LA, address: 'Klong Khong, Koh Lanta', date: '2027-01-21', endDate: '2027-01-25', time: '15:00', score: 9.2, price: price(68, 4), favBy: [lea], lat: 7.5280, lng: 99.0560, notes: L('Annulation gratuite. Face au coucher de soleil.', 'Free cancellation. Faces the sunset.'), ...pics('h-room4', 'klong-khong') }),
        stay({ id: 'h5', status: 'chosen', title: 'Nai Yang Bay Hotel', area: PH, address: 'Nai Yang, Phuket', date: '2027-01-25', endDate: '2027-01-26', time: '14:00', score: 8.2, price: L('64 €', '€64'), lat: 8.0900, lng: 98.2980, notes: L('À 10 min de l’aéroport. À réserver.', '10 min from the airport. To book.'), ...pics('h-pool4') }),

        move({ id: 't1', mode: 'taxi', from: 'BKK', to: 'Riverside Bangkok', date: '2027-01-13', time: '07:00', company: 'Grab', price: '≈ 400 THB', notes: L('Commander à la sortie, porte 7', 'Book at exit, gate 7') }),
        move({ id: 't3', mode: 'taxi', from: 'Riverside Bangkok', to: 'DMK', date: '2027-01-17', time: '07:45', company: 'Grab', price: '≈ 350 THB' }),
        move({ id: 't4', mode: 'van', from: 'KBV', to: 'Ao Nang', date: '2027-01-17', time: '12:45', price: '150 THB', notes: L('Billet au comptoir des arrivées', 'Ticket at the arrivals desk') }),
        move({ id: 't2', mode: 'van', from: 'Ao Nang', to: 'Koh Lanta', date: '2027-01-21', time: '11:00', arrTime: '14:00', company: 'Lanta Transport', ref: 'LT-5531', price: '450 THB', notes: L('Ferry inclus, pick-up à l’hôtel', 'Ferry included, hotel pick-up') }),
        move({ id: 't5', status: 'option', mode: 'ferry', from: 'Koh Lanta', to: 'Phuket', date: '2027-01-25', time: '08:00', arrTime: '12:30', price: '1 100 THB', favBy: [lea], notes: L('Arrêt à Koh Phi Phi', 'Stops at Koh Phi Phi') }),
        move({ id: 't6', status: 'option', mode: 'van', from: 'Koh Lanta', to: 'Phuket', date: '2027-01-25', time: '09:30', arrTime: '14:30', price: '700 THB', notes: L('Moins cher, par la route', 'Cheaper, by road') }),
        move({ id: 't7', mode: 'taxi', from: 'Nai Yang Bay Hotel', to: 'HKT', date: '2027-01-26', time: '07:45', price: '≈ 200 THB' }),

        plan({ id: 'a6', title: L('Sieste et piscine', 'Nap and pool'), category: 'other', area: BK, date: '2027-01-13', moment: 'afternoon', notes: L('Chambre prête à 14 h', 'Room ready at 2 pm') }),
        plan({ id: 'a7', title: 'Yaowarat (Chinatown)', placeId: 'p13', category: 'food', area: BK, date: '2027-01-13', time: '19:30' }),
        plan({ id: 'a8', title: L('Grand Palais', 'Grand Palace'), placeId: 'p12', star: true, category: 'temple', area: BK, date: '2027-01-14', time: '08:30', notes: L('Épaules et genoux couverts', 'Cover shoulders and knees') }),
        plan({ id: 'a1', title: 'Wat Pho', placeId: 'p1', star: true, category: 'temple', area: BK, date: '2027-01-14', time: '11:00' }),
        plan({ id: 'a2', title: 'Jay Fai', placeId: 'p4', category: 'food', area: BK, date: '2027-01-14', time: '19:00', notes: L('Table pour 3', 'Table for 3') }),
        plan({ id: 'a9', title: L('Maison de Jim Thompson', 'Jim Thompson House'), placeId: 'p14', category: 'activity', area: BK, date: '2027-01-15', time: '10:00' }),
        plan({ id: 'a10', title: 'Wat Arun', placeId: 'p2', star: true, category: 'temple', area: BK, date: '2027-01-15', time: '17:00' }),
        plan({ id: 'a11', title: L('Marché de Chatuchak', 'Chatuchak Market'), placeId: 'p3', category: 'market', area: BK, date: '2027-01-16', moment: 'morning' }),
        plan({ id: 'a12', title: L('Coucher de soleil à Ao Nang', 'Sunset in Ao Nang'), placeId: 'p16', category: 'beach', area: KR, date: '2027-01-17', time: '18:00' }),
        plan({ id: 'a3', title: 'Railay Beach', placeId: 'p5', star: true, category: 'beach', area: KR, date: '2027-01-18', moment: 'morning' }),
        plan({ id: 'a13', title: L('Excursion 4 îles', '4 islands tour'), placeId: 'p8', star: true, category: 'activity', area: KR, date: '2027-01-19', time: '08:30', notes: L('Crème solaire, sac étanche', 'Sunscreen, dry bag') }),
        plan({ id: 'a14', title: 'Tiger Cave Temple', placeId: 'p6', category: 'temple', area: KR, date: '2027-01-20', time: '07:30' }),
        plan({ id: 'a15', title: 'Emerald Pool', placeId: 'p7', category: 'nature', area: KR, date: '2027-01-20', moment: 'afternoon' }),
        plan({ id: 'a16', title: L('Parc national et phare', 'National park and lighthouse'), placeId: 'p10', star: true, category: 'nature', area: LA, date: '2027-01-22', moment: 'morning' }),
        plan({ id: 'a17', title: L('Cours de cuisine thaï', 'Thai cooking class'), placeId: 'p11', category: 'food', area: LA, date: '2027-01-23', time: '16:00' }),
        plan({ id: 'a4', status: 'idea', title: L('Massage thaï', 'Thai massage'), category: 'activity', date: '2027-01-15' }),
        plan({ id: 'a5', status: 'idea', title: L('Louer un scooter', 'Rent a scooter'), category: 'activity', date: '2027-01-22', notes: L('≈ 250 THB par jour', '≈ 250 THB a day') }),
        plan({ id: 'a18', status: 'idea', title: L('Kayak dans la mangrove', 'Mangrove kayaking'), category: 'nature', date: '2027-01-24' }),

        { id: 'n1', kind: 'note', title: L('Entrée et assurance', 'Entry and insurance'), notes: L('Vérifier les règles d’entrée un mois avant. Assurance : contrat 88-2031.', 'Check the entry rules a month ahead. Insurance: policy 88-2031.') },
        { id: 'n2', kind: 'note', title: L('À mettre dans la valise', 'Packing list'), notes: L('Adaptateur, anti-moustique, crème solaire, foulard pour les temples, sac étanche.', 'Adapter, mosquito repellent, sunscreen, scarf for temples, dry bag.') },
        { id: 'n3', kind: 'note', title: L('Budget commun', 'Shared budget'), notes: L('Cagnotte : 300 € chacun. Tom tient les comptes.', 'Kitty: €300 each. Tom keeps track.') }
      ],
      'demo-pt': [
        flight({ id: 'lf1', from: 'ORY Paris', to: 'LIS Lisbonne', airline: 'Transavia', date: '2026-05-14', time: '07:10', arrDate: '2026-05-14', arrTime: '08:45', ref: 'M2VB8C' }),
        stay({ id: 'lh1', title: 'Casa Alfama', area: 'Alfama', address: 'Alfama, Lisboa', date: '2026-05-14', endDate: '2026-05-17', score: 9.0, price: price(110, 3), lat: 38.7118, lng: -9.1300 }),
        plan({ id: 'la1', title: 'Tram 28', placeId: 'lp1', star: true, category: 'activity', area: 'Alfama', date: '2026-05-15', moment: 'morning' })
      ],
      'demo-jp': [
        stay({ id: 'jh1', title: 'Ryokan Momiji', area: 'Kyoto', address: 'Gion, Kyoto', date: '2025-11-08', endDate: '2025-11-13', score: 9.3, price: price(125, 5), lat: 35.0037, lng: 135.7751 }),
        plan({ id: 'ja1', title: 'Fushimi Inari', placeId: 'jp1', star: true, category: 'temple', area: 'Kyoto', date: '2025-11-09', time: '07:00' })
      ]
    },
    places: {
      'demo-th': [
        { id: 'p1', name: 'Wat Pho', rating: 4.6, ratingCount: 52000, favBy: [me], category: 'temple', area: BK, lat: 13.7465, lng: 100.4927, notes: L('Le grand Bouddha couché. Y aller tôt.', 'The reclining Buddha. Go early.'), ...pic('wat-pho') },
        { id: 'p2', name: 'Wat Arun', reco: 'Lonely Planet', favBy: [me, lea], category: 'temple', area: BK, lat: 13.7437, lng: 100.4889, notes: L('Au coucher du soleil depuis l’autre rive', 'At sunset from the other bank'), ...pic('wat-arun') },
        { id: 'p12', name: L('Grand Palais', 'Grand Palace'), favBy: [me, lea, tom], category: 'temple', area: BK, lat: 13.7500, lng: 100.4913, notes: L('Arriver à l’ouverture', 'Be there at opening time'), ...pic('grand-palace') },
        { id: 'p3', name: L('Marché de Chatuchak', 'Chatuchak Market'), favBy: [lea], category: 'market', area: BK, lat: 13.7999, lng: 100.5500, notes: L('Seulement le week-end', 'Weekends only'), ...pic('chatuchak') },
        { id: 'p4', name: 'Jay Fai', rating: 4.0, ratingCount: 6100, favBy: [tom], category: 'food', area: BK, lat: 13.7527, lng: 100.5047, notes: L('Omelette au crabe, réserver', 'Crab omelette, book ahead'), ...pic('jay-fai') },
        { id: 'p13', name: 'Yaowarat (Chinatown)', favBy: [me, tom], category: 'food', area: BK, lat: 13.7407, lng: 100.5090, notes: L('Street food, à partir de 18 h', 'Street food, from 6 pm'), ...pic('yaowarat') },
        { id: 'p14', name: L('Maison de Jim Thompson', 'Jim Thompson House'), category: 'activity', area: BK, lat: 13.7492, lng: 100.5283, notes: L('Maisons en teck et jardin', 'Teak houses and garden'), ...pic('jim-thompson') },
        { id: 'p15', name: L('Parc Lumphini', 'Lumphini Park'), category: 'nature', area: BK, lat: 13.7314, lng: 100.5414, notes: L('Varans au bord du lac', 'Monitor lizards by the lake'), ...pic('lumphini') },
        { id: 'p17', name: L('Pause café filtre', 'Drip coffee stop'), favBy: [lea], category: 'cafe', area: BK, lat: 13.7290, lng: 100.5150, notes: L('Adresse de Léa, près de l’hôtel', 'Léa’s tip, near the hotel'), ...pic('cafe') },
        { id: 'p5', name: 'Railay Beach', rating: 4.6, ratingCount: 9800, favBy: [me, lea], category: 'beach', area: KR, lat: 8.0110, lng: 98.8370, notes: L('Longtail depuis Ao Nang, 15 min', 'Longtail from Ao Nang, 15 min'), ...pic('railay') },
        { id: 'p16', name: 'Ao Nang', category: 'beach', area: KR, lat: 8.0300, lng: 98.8200, notes: L('À pied de l’hôtel', 'Walk from the hotel'), ...pic('ao-nang') },
        { id: 'p6', name: 'Tiger Cave Temple', favBy: [tom], category: 'temple', area: KR, lat: 8.1226, lng: 98.9246, notes: L('1 260 marches, partir avant 9 h', '1,260 steps, start before 9 am'), ...pic('tiger-cave') },
        { id: 'p7', name: 'Emerald Pool', favBy: [lea], category: 'nature', area: KR, lat: 7.9265, lng: 99.2665, notes: L('Maillot et chaussures d’eau', 'Swimsuit and water shoes'), ...pic('emerald-pool') },
        { id: 'p8', name: L('Excursion 4 îles', '4 islands tour'), favBy: [me, lea, tom], category: 'activity', area: KR, lat: 7.9700, lng: 98.8050, notes: L('Snorkeling, ~1 200 THB', 'Snorkelling, ~1,200 THB'), ...pic('koh-poda') },
        { id: 'p18', name: L('Marché de nuit de Krabi', 'Krabi night market'), category: 'market', area: KR, lat: 8.0630, lng: 98.9170, notes: L('Brochettes et jus frais', 'Skewers and fresh juice'), ...pic('krabi-market') },
        { id: 'p9', name: L('Plage de Klong Khong', 'Klong Khong Beach'), favBy: [me, lea], category: 'beach', area: LA, lat: 7.5290, lng: 99.0540, notes: L('Bars les pieds dans le sable', 'Bars right on the sand'), ...pic('klong-khong') },
        { id: 'p19', name: 'Nui Beach', favBy: [tom], category: 'beach', area: LA, lat: 7.5060, lng: 99.0640, notes: L('Petite crique, quelques marches', 'Small cove, a few steps down'), ...pic('nui') },
        { id: 'p10', name: 'Mu Ko Lanta National Park', favBy: [me], category: 'nature', area: LA, lat: 7.4710, lng: 99.0970, notes: L('Phare et singes au bout de l’île', 'Lighthouse and monkeys at the tip'), ...pic('lighthouse') },
        { id: 'p20', name: 'Lanta Old Town', category: 'activity', area: LA, lat: 7.5330, lng: 99.0960, notes: L('Maisons sur pilotis côté est', 'Stilt houses on the east side'), ...pic('old-town') },
        { id: 'p11', name: 'Time for Lime', favBy: [lea], category: 'food', area: LA, lat: 7.6040, lng: 99.0290, notes: L('Cours de cuisine thaï', 'Thai cooking class'), ...pic('cooking') }
      ].map(p => ({ done: false, ...p })),
      'demo-pt': [
        { id: 'lp1', name: 'Tram 28', favBy: [me, lea], category: 'activity', area: 'Alfama', lat: 38.7110, lng: -9.1300, done: true, notes: L('Y aller avant 9 h', 'Go before 9 am'), ...pic('lisbon') }
      ],
      'demo-jp': [
        { id: 'jp1', name: 'Fushimi Inari', favBy: [me, lea], category: 'temple', area: 'Kyoto', lat: 34.9671, lng: 135.7727, done: true, notes: L('Presque personne à 7 h', 'Almost empty at 7 am'), ...pic('kyoto') }
      ]
    }
  };
}
