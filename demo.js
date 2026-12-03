// Données d'exemple pour ?demo (rien n'est enregistré).
function demoCover() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 400"><rect width="800" height="400" fill="#F6C28B"/><rect y="150" width="800" height="90" fill="#F8D2A4"/><circle cx="610" cy="120" r="56" fill="#FCE3B0"/><polygon points="190,400 190,250 240,250 240,190 280,190 320,90 360,190 400,190 400,250 450,250 450,400" fill="#3A2A20"/><polygon points="500,400 500,300 530,300 555,230 580,300 610,300 610,400" fill="#4A3628"/><rect y="340" width="800" height="60" fill="#1D5FA8"/></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

function demoData(lang) {
  const fr = lang === 'fr';
  const me = 'toi@exemple.com', friend = 'amie@exemple.com';
  return {
    user: { uid: 'demo-user', email: me, displayName: fr ? 'Toi' : 'You', emailVerified: true },
    trips: [{
      id: 'demo-th', title: fr ? 'Thaïlande' : 'Thailand', destination: fr ? 'Thaïlande' : 'Thailand',
      startDate: '2027-01-12', endDate: '2027-01-26', cover: demoCover(), coverCredit: '',
      description: fr ? 'Temples à Bangkok, puis plages et îles dans le sud.' : 'Temples in Bangkok, then beaches and islands in the south.',
      ownerUid: 'demo-user', ownerEmail: me, memberEmails: [me, friend]
    }],
    items: {
      'demo-th': [
        { id: 'f1', kind: 'flight', from: 'CDG Paris', to: 'BKK Bangkok', airline: 'Thai Airways', number: 'TG931', date: '2027-01-12', time: '13:20', arrDate: '2027-01-13', arrTime: '06:05', ref: 'K7QX2M', terminal: '1', seat: '42A, 42B', baggage: '1 × 30 kg', notes: '' },
        { id: 'f2', kind: 'flight', from: 'HKT Phuket', to: 'CDG Paris', airline: 'Thai Airways', number: 'TG208 + TG930', date: '2027-01-26', time: '10:15', arrDate: '2027-01-26', arrTime: '19:40', ref: 'K7QX2M', notes: fr ? 'Escale à Bangkok, 2 h 10' : 'Layover in Bangkok, 2 h 10' },
        { id: 'h1', kind: 'stay', title: 'Riverside Bangkok', address: 'Charoen Krung Rd, Bangkok', date: '2027-01-13', endDate: '2027-01-17', time: '14:00', ref: '4521 889 310', lat: 13.7230, lng: 100.5130, link: 'https://www.booking.com', notes: fr ? 'Petit-déjeuner inclus' : 'Breakfast included' },
        { id: 'h2', kind: 'stay', title: 'Ao Nang Cliff Resort', address: 'Ao Nang, Krabi', date: '2027-01-17', endDate: '2027-01-21', time: '15:00', ref: 'AGD-77120', lat: 8.0320, lng: 98.8240 },
        { id: 'h3', kind: 'stay', title: 'Lanta Sea Bungalows', address: 'Phra Ae Beach, Koh Lanta', date: '2027-01-21', endDate: '2027-01-25', time: '14:00', lat: 7.5620, lng: 99.0390, notes: fr ? 'Payer sur place en bahts' : 'Pay on site in baht' },
        { id: 't1', kind: 'transfer', mode: 'taxi', from: 'BKK', to: 'Riverside Bangkok', date: '2027-01-13', time: '07:00', company: 'Grab', notes: fr ? 'Commander à la sortie, porte 7' : 'Book at exit, gate 7' },
        { id: 't2', kind: 'transfer', mode: 'van', from: 'Ao Nang', to: 'Koh Lanta', date: '2027-01-21', time: '11:00', company: 'Lanta Transport', ref: 'LT-5531', notes: fr ? 'Ferry inclus, pick-up à l’hôtel' : 'Ferry included, hotel pick-up' },
        { id: 'a1', kind: 'plan', status: 'planned', star: true, title: 'Wat Pho', placeId: 'p1', category: 'temple', area: 'Bangkok', date: '2027-01-14', moment: 'morning' },
        { id: 'a2', kind: 'plan', status: 'planned', star: false, title: 'Jay Fai', placeId: 'p4', category: 'food', area: 'Bangkok', date: '2027-01-14', time: '19:00' },
        { id: 'a3', kind: 'plan', status: 'planned', star: true, title: 'Railay Beach', placeId: 'p5', category: 'beach', area: 'Krabi', date: '2027-01-18', moment: 'morning' },
        { id: 'a4', kind: 'plan', status: 'idea', star: false, title: fr ? 'Massage thaï' : 'Thai massage', category: 'activity', date: '2027-01-15' },
        { id: 'a5', kind: 'plan', status: 'idea', star: false, title: fr ? 'Louer un scooter' : 'Rent a scooter', category: 'activity', date: '2027-01-22' },
        { id: 'n1', kind: 'note', title: fr ? 'Visa et assurance' : 'Visa and insurance', notes: fr ? 'Pas de visa sous 60 jours. Assurance : contrat 88-2031, +33 1 23 45 67 89' : 'No visa under 60 days. Insurance: policy 88-2031, +33 1 23 45 67 89' }
      ]
    },
    places: {
      'demo-th': [
        { id: 'p1', name: 'Wat Pho', rating: 4.6, ratingCount: 52000, favBy: [me], category: 'temple', area: 'Bangkok', lat: 13.7465, lng: 100.4927, notes: fr ? 'Le grand Bouddha couché. Y aller tôt.' : 'The reclining Buddha. Go early.', done: false },
        { id: 'p2', name: 'Wat Arun', reco: 'Lonely Planet', category: 'temple', area: 'Bangkok', lat: 13.7437, lng: 100.4889, notes: fr ? 'Au coucher du soleil depuis l’autre rive' : 'At sunset from the other bank', done: false },
        { id: 'p3', name: 'Chatuchak Market', category: 'market', area: 'Bangkok', lat: 13.7999, lng: 100.5500, notes: fr ? 'Seulement le week-end' : 'Weekends only', done: false },
        { id: 'p4', name: 'Jay Fai', rating: 4.0, ratingCount: 6100, favBy: [friend], category: 'food', area: 'Bangkok', lat: 13.7527, lng: 100.5047, notes: fr ? 'Omelette au crabe, réserver' : 'Crab omelette, book ahead', done: false },
        { id: 'p5', name: 'Railay Beach', rating: 4.6, ratingCount: 9800, favBy: [me, friend], category: 'beach', area: 'Krabi', lat: 8.0110, lng: 98.8370, notes: fr ? 'Longtail depuis Ao Nang, 15 min' : 'Longtail from Ao Nang, 15 min', done: false },
        { id: 'p6', name: 'Tiger Cave Temple', favBy: [friend], category: 'temple', area: 'Krabi', lat: 8.1226, lng: 98.9246, notes: fr ? '1 260 marches, partir avant 9 h' : '1,260 steps, start before 9 am', done: false },
        { id: 'p7', name: 'Emerald Pool', category: 'nature', area: 'Krabi', lat: 7.9265, lng: 99.2665, done: false },
        { id: 'p8', name: fr ? 'Excursion 4 îles' : '4 islands tour', category: 'activity', area: 'Krabi', lat: 7.9860, lng: 98.8050, notes: fr ? 'Snorkeling, ~1 200 THB' : 'Snorkelling, ~1,200 THB', done: false },
        { id: 'p9', name: 'Long Beach', favBy: [me, friend], category: 'beach', area: 'Koh Lanta', lat: 7.5530, lng: 99.0430, done: false },
        { id: 'p10', name: 'Mu Ko Lanta National Park', category: 'nature', area: 'Koh Lanta', lat: 7.4800, lng: 99.0950, notes: fr ? 'Phare et singes au bout de l’île' : 'Lighthouse and monkeys at the tip', done: false },
        { id: 'p11', name: 'Time for Lime', category: 'food', area: 'Koh Lanta', lat: 7.6040, lng: 99.0290, notes: fr ? 'Cours de cuisine thaï' : 'Thai cooking class', done: false }
      ]
    }
  };
}
