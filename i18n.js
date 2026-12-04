// Textes FR / EN. La langue suit le navigateur ; ?lang=fr|en la force et le menu Langue (ou FR · EN à la connexion) mémorise un choix.
const I18N = {
  fr: {
    appName: 'Carnet de voyage',
    appTagline: 'Tout le voyage au même endroit, à partager',
    emailPh: 'E-mail', passwordPh: 'Mot de passe',
    login: 'Se connecter', register: 'Créer un compte', forgot: 'Mot de passe oublié ?', or: 'ou',
    google: 'Continuer avec Google', tryDemo: 'Essayer sans compte', privacy: 'Confidentialité', logout: 'Se déconnecter',
    deleteAccount: 'Supprimer mon compte', deleteForGood: 'Supprimer définitivement',
    deleteAccountBody: 'Ton compte sera effacé pour de bon. Les {mine} voyage(s) que tu as créés seront supprimés, avec leurs vols, hôtels et lieux. Tu quitteras les {others} voyage(s) des autres.',
    deleteAccountShared: '{n} de tes voyages sont partagés : ils disparaîtront aussi pour les personnes invitées.',
    deleteAccountGoogle: 'Pour confirmer, Google va te demander de te reconnecter.',
    errOffline: 'Pas de connexion internet. Réessaie une fois en ligne.',
    verifyTitle: 'Vérifie ton e-mail',
    verifyText: 'Un lien a été envoyé à {email}. Il sert à protéger les voyages partagés : seule la personne qui reçoit les e-mails de cette adresse peut y accéder.',
    verifiedDone: "J'ai cliqué sur le lien", resend: "Renvoyer l'e-mail", resent: 'E-mail renvoyé', notYet: "L'adresse n'est pas encore vérifiée.",
    errEmail: 'Entre une adresse e-mail valide.', errPassword: 'Le mot de passe doit faire au moins 6 caractères.',
    errLogin: 'E-mail ou mot de passe incorrect.', errExists: 'Un compte existe déjà avec cet e-mail.',
    errGeneric: "Ça n'a pas marché. Réessaie.", resetSent: 'E-mail de réinitialisation envoyé.',
    demoBanner: 'Mode démo : rien n’est enregistré', demoExit: 'Quitter',
    myTrips: 'Mes voyages', newTrip: 'Nouveau voyage', noTrips: 'Ton premier voyage',
    noTripsText: 'Crée un voyage pour y noter vols, hôtels, transferts et lieux à voir.',
    sharedWith: 'Partagé avec {names}', sharedBy: 'Partagé par {name}',
    daysBefore: 'J-{n}', dayDuring: 'Jour {n}/{total}', tripOver: 'Terminé', undated: 'Sans dates',
    nights: '{n} nuit', nightsPl: '{n} nuits',
    tabEssentials: 'Essentiel', tabPlaces: 'Lieux', tabMap: 'Carte',
    st: { idea: 'Idée', chosen: 'Choisi', booked: 'Réservé' }, toast: { idea: 'Remis en idée', chosen: 'Choisi', booked: 'Marqué comme réservé' }, choose: 'Choisir', unchoose: 'Ne plus choisir', markBooked: 'C’est réservé', swapped: 'Choisi. « {name} » redevient une idée', otherOpts: '{n} autre option', otherOptsPl: '{n} autres options', toDecide: '{n} à comparer', nightHotel: 'Hôtel de la nuit',
    moveCards: 'Changer l’ordre', moveDone: 'Terminé', moveReset: 'Ordre automatique', moveUp: 'Monter {name}', moveDown: 'Descendre {name}', programme: 'Programme', freeCancel: 'Annulation gratuite', addNote: 'Ajouter une note', editNote: 'Modifier la note', oneOption: '1 option', hotelAt: 'Hôtel {city}', change: 'Changer', free: 'Libre', choices: '{n} choix à faire', choicesPl: '{n} choix à faire', noChoices: 'Tout est choisi',
    viewMode: 'Affichage', viewList: 'Liste', viewMap: 'Carte', showStays: 'Hôtels', showPlaces: 'Lieux', notOnMap: '{n} élément sans emplacement', notOnMapPl: '{n} éléments sans emplacement',
    tabDays: 'Voyage', daysAll: 'Tout le séjour', daysOne: 'Jour par jour', dayN: 'Jour {n}/{total}', nDay: '{n} jour', nDays: '{n} jours', day: 'Jour', prevPhoto: 'Photo précédente', nextPhoto: 'Photo suivante', prevDay: 'Jour précédent', nextDay: 'Jour suivant',
    daysNoDates: 'Indique les dates du voyage pour voir ton séjour jour par jour.', traveling: 'En voyage', cityTodo: 'Ville à définir', travelDay: 'Trajet', freeDay: 'Rien de prévu', dayEmpty: 'Rien de prévu pour l’instant.',
    landing: 'Atterrissage {to}', arrivesAt: 'arrivée {time}', checkinAt: 'Arrivée à l’hôtel : {name}', checkoutAt: 'Départ de l’hôtel : {name}', nightWord: 'Nuit',
    stayOpts: '{n} hôtel proposé pour cette nuit', stayOptsPl: '{n} hôtels proposés pour cette nuit', flightOpts: '{n} vol proposé ce jour', flightOptsPl: '{n} vols proposés ce jour',
    ideasTitle: 'Idées', ideasLabel: 'Idées :', addIdea: 'Ajouter une idée', plan: 'Planifier', planned: 'Prévu', idea: 'Idée', planAdded: 'Ajouté au programme', fromPlaces: 'Dans tes lieux à {city}', moreIdeas: 'Voir plus de lieux à {city} ({n})', noIdeas: 'Aucune idée pour ce jour.', noCityIdeas: 'Indique la ville du jour (en haut) pour voir les lieux que tu y as repérés.',
    addActivity: 'Ajouter une activité', activityName: 'Activité ou lieu de ta liste', moment: 'Moment', anyTime: 'À caler', moments: { morning: 'Matin', afternoon: 'Après-midi', evening: 'Soir' }, exactTime: 'Heure précise', star: 'Mettre en avant', unstar: 'Ne plus mettre en avant',
    city: 'Ville', cityHint: 'Laisse vide pour reprendre la ville de l’hôtel.', outside: 'Sans date ou hors du voyage',
    reco: 'Recommandé par', recoPh: 'Lonely Planet, une amie…', recoBy: 'Reco {who}',
    flights: 'Vols', stays: 'Hébergements', transfers: 'Transferts', notes: 'Notes',
    essTabs: { flight: 'Vols', stay: 'Hôtels', transfer: 'Transferts', note: 'Notes' },
    addKind: { flight: 'Ajouter un vol', stay: 'Ajouter un hôtel', transfer: 'Ajouter un transfert', note: 'Ajouter une note' },
    emptyKind: { flight: 'Aucun vol pour l’instant.', stay: 'Aucun hébergement pour l’instant.', transfer: 'Aucun transfert pour l’instant.', note: 'Aucune note pour l’instant.' },
    island: 'Île / ville', sortDate: 'Par date', sortPrice: 'Prix / nuit', sortPill: 'Tri : {v}', allHotels: 'Tous les hôtels', allFlights: 'Tous les vols', favAgree: 'Vous êtes d’accord', book: 'Réserver', bookedN: '{n} réservé', flightOptions: 'Vols proposés', stayOptions: 'Hébergements proposés', status: 'Statut', booked: 'Réservé', option: 'Proposition', price: 'Prix', flight: 'Vol', stay: 'Hébergement', transfer: 'Transfert', note: 'Note',
    add: 'Ajouter', addWhat: 'Ajouter au voyage', addPlace: 'Ajouter un lieu',
    emptyEssentials: 'Ajoute tes vols, hôtels et transferts : tout sera trié par date.',
    emptyPlaces: 'Note les restos, plages, temples et activités repérés, rangés par endroit.',
    all: 'Tout', allAreas: 'Partout', reviews: 'avis', allAirlines: 'Toutes les compagnies', allCats: 'Toutes les catégories', allPlaces: 'Tous les lieux', filters: 'Filtres', cityFilter: 'Ville', sortPillName: 'Tri : nom', sortPillRating: 'Tri : note', filterClear: 'Effacer', sortBy: 'Trier', sortName: 'Par nom', sortRating: 'Par note', details: 'Détails', hideDetails: 'Masquer', bookOn: 'Voir sur le site de {airline}', airlineLink: 'Lien vers le vol (site de la compagnie)', googleRating: 'Note Google', favorite: 'Favori', favorites: 'Favoris', myFavs: 'Mes favoris', favsOf: 'Favoris de {name}', favsOfV: 'Favoris d’{name}', favsCommon: 'En commun', addFav: 'Ajouter aux favoris', removeFav: 'Retirer des favoris', toDo: 'À faire', done: 'Fait', markDone: 'Marquer comme fait', markTodo: 'Remettre à faire',
    otherArea: 'Sans endroit',
    // Formulaires
    save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', close: 'Fermer', edit: 'Modifier',
    confirmDelete: 'Supprimer « {name} » ?', confirmDeleteTrip: 'Supprimer le voyage « {name} » et tout son contenu ? Les personnes avec qui tu l’as partagé n’y auront plus accès.',
    required: 'Ce champ est obligatoire.',
    tripTitle: 'Nom du voyage', tripTitlePh: 'Thaïlande', tripDest: 'Destination', tripDestPh: 'Thaïlande',
    tripDesc: 'Description (facultatif)', tripDescPh: 'Quelques mots sur ce voyage',
    placeSearchPh: 'Chercher un nom ou une note',
    tripDestHint: 'Sert à centrer la carte et à chercher des photos.',
    start: 'Début', end: 'Fin', editTrip: 'Modifier le voyage', deleteTrip: 'Supprimer le voyage',
    from: 'Départ', to: 'Arrivée', fromPh: 'CDG Paris', toPh: 'BKK Bangkok',
    oneWay: 'Aller simple', roundTrip: 'Aller-retour', roundShort: 'A/R', outbound: 'Aller', returnLeg: 'Retour', wholeTicket: 'Tout le billet', moreDetails: 'Plus de détails', returnFrom: 'Vol retour', newReturn: 'Nouveau vol', errReturn: 'Le retour est avant l’aller.', unlinkHint: 'Le retour restera un vol séparé. Le prix total reste sur l’aller.', confirmDeleteTicket: 'Supprimer l’aller et le retour ?',
    airline: 'Compagnie', flightNo: 'N° de vol', depDate: 'Date de départ', depTime: 'Heure de départ',
    arrDate: "Date d'arrivée", arrTime: "Heure d'arrivée", bookingRef: 'Référence de réservation',
    seat: 'Sièges', baggage: 'Bagages', terminal: 'Terminal',
    hotelName: 'Nom', address: 'Adresse', checkIn: 'Arrivée', checkOut: 'Départ',
    checkInTime: 'Heure d’arrivée', phone: 'Téléphone', link: 'Lien', linkPh: 'https://…',
    mode: 'Moyen', company: 'Compagnie / chauffeur', date: 'Date', time: 'Heure',
    modes: { taxi: 'Taxi / VTC', van: 'Minivan', bus: 'Bus', train: 'Train', ferry: 'Ferry / bateau', car: 'Voiture', other: 'Autre' },
    noteTitle: 'Titre', noteTitlePh: 'Visa, assurance, budget…', text: 'Texte', notesField: 'Notes',
    copy: 'Copier', copied: 'Copié', openMaps: 'Ouvrir dans Maps', openLink: 'Ouvrir le lien',
    // Lieux
    placeName: 'Nom du lieu', placeNamePh: 'Wat Pho', category: 'Catégorie', area: 'Endroit',
    areaPh: 'Bangkok, Krabi, Koh Lanta…', areaHint: 'Les lieux sont regroupés par endroit.',
    location: 'Emplacement', locSearchPh: 'Chercher une adresse ou coller un lien Google Maps',
    locSearch: 'Chercher', locHint: 'Ou touche la carte pour placer le pin.', locNone: 'Aucun résultat.',
    locShortLink: 'Ce lien court ne contient pas de coordonnées : ouvre-le, puis copie le lien complet depuis la barre d’adresse, ou cherche le nom.',
    locFound: 'Emplacement trouvé', locClear: 'Retirer le pin',
    photo: 'Photo', addPhoto: 'Ajouter une photo', changePhoto: 'Changer la photo', removePhoto: 'Retirer la photo',
    cats: { food: 'Resto', cafe: 'Café / bar', beach: 'Plage', temple: 'Temple / culture', nature: 'Nature', activity: 'Activité', market: 'Marché / shopping', other: 'Autre' },
    // Couverture
    cover: 'Photo de couverture', fromPhone: 'Mes photos', searchImages: 'Rechercher', searchPh: 'Krabi, Phi Phi…',
    searching: 'Recherche…', imgCredit: 'Photo : {who}, Wikimedia Commons', noCover: 'Retirer la photo',
    photoTooBig: 'Image trop lourde, essaie une autre.',
    // Partage
    share: 'Partager', shareTitle: 'Partager le voyage', shareText: 'Les personnes ajoutées voient et modifient tout le voyage. Elles se connectent avec cette adresse e-mail.',
    owner: 'Propriétaire', you: 'toi', addEmail: 'Ajouter', emailInvitePh: 'adresse@exemple.com',
    invite: 'Envoyer l’invitation', inviteMsg: 'Tu as maintenant accès au voyage « {trip} » sur Carnet de voyage. Connecte-toi avec {email} : {url}',
    removeMember: 'Retirer', alreadyMember: 'Cette personne a déjà accès.', maxMembers: '10 personnes maximum.',
    onlyOwner: 'Seule la personne qui a créé le voyage peut gérer le partage.', leaveTrip: 'Quitter ce voyage',
    confirmLeave: 'Quitter « {name} » ? Tu n’y auras plus accès.',
    offline: 'Hors connexion : les changements seront envoyés au retour du réseau.',
    saved: 'Enregistré', deleted: 'Supprimé', back: 'Retour', menu: 'Menu', language: 'Langue', langAuto: 'Automatique (langue de l’appareil)',
    mapEmpty: 'Les lieux et hôtels avec un emplacement apparaissent ici.', addHere: 'Ajouter un lieu ici',
  },
  en: {
    appName: 'Travel Book',
    appTagline: 'Your whole trip in one place, ready to share',
    emailPh: 'Email', passwordPh: 'Password',
    login: 'Sign in', register: 'Create account', forgot: 'Forgot password?', or: 'or',
    google: 'Continue with Google', tryDemo: 'Try without an account', privacy: 'Privacy', logout: 'Sign out',
    deleteAccount: 'Delete my account', deleteForGood: 'Delete for good',
    deleteAccountBody: 'Your account will be erased for good. The {mine} trip(s) you created will be deleted, with their flights, hotels and places. You will leave the {others} trip(s) of other people.',
    deleteAccountShared: '{n} of your trips are shared: they will also disappear for the people you invited.',
    deleteAccountGoogle: 'To confirm, Google will ask you to sign in again.',
    errOffline: 'No internet connection. Try again once online.',
    verifyTitle: 'Check your email',
    verifyText: 'We sent a link to {email}. It protects shared trips: only whoever receives this address’s emails can open them.',
    verifiedDone: 'I clicked the link', resend: 'Resend email', resent: 'Email sent again', notYet: 'This address isn’t verified yet.',
    errEmail: 'Enter a valid email address.', errPassword: 'Passwords need at least 6 characters.',
    errLogin: 'Wrong email or password.', errExists: 'An account already uses this email.',
    errGeneric: 'That didn’t work. Try again.', resetSent: 'Reset email sent.',
    demoBanner: 'Demo mode: nothing is saved', demoExit: 'Exit',
    myTrips: 'Your trips', newTrip: 'New trip', noTrips: 'Your first trip',
    noTripsText: 'Create a trip to keep flights, hotels, transfers and places to see.',
    sharedWith: 'Shared with {names}', sharedBy: 'Shared by {name}',
    daysBefore: 'In {n} d', dayDuring: 'Day {n}/{total}', tripOver: 'Over', undated: 'No dates',
    nights: '{n} night', nightsPl: '{n} nights',
    tabEssentials: 'Essentials', tabPlaces: 'Places', tabMap: 'Map',
    st: { idea: 'Idea', chosen: 'Chosen', booked: 'Booked' }, toast: { idea: 'Back to ideas', chosen: 'Chosen', booked: 'Marked as booked' }, choose: 'Choose', unchoose: 'Undo choice', markBooked: 'It’s booked', swapped: 'Chosen. “{name}” is an idea again', otherOpts: '{n} other option', otherOptsPl: '{n} other options', toDecide: '{n} to compare', nightHotel: 'Hotel for the night',
    moveCards: 'Change order', moveDone: 'Done', moveReset: 'Automatic order', moveUp: 'Move {name} up', moveDown: 'Move {name} down', programme: 'Schedule', freeCancel: 'Free cancellation', addNote: 'Add a note', editNote: 'Edit the note', oneOption: '1 option', hotelAt: 'Hotel {city}', change: 'Change', free: 'Free', choices: '{n} choice to make', choicesPl: '{n} choices to make', noChoices: 'Everything is chosen',
    viewMode: 'View', viewList: 'List', viewMap: 'Map', showStays: 'Hotels', showPlaces: 'Places', notOnMap: '{n} item without a location', notOnMapPl: '{n} items without a location',
    tabDays: 'Trip', daysAll: 'Whole trip', daysOne: 'Day by day', dayN: 'Day {n}/{total}', nDay: '{n} day', nDays: '{n} days', day: 'Day', prevPhoto: 'Previous photo', nextPhoto: 'Next photo', prevDay: 'Previous day', nextDay: 'Next day',
    daysNoDates: 'Set the trip dates to see your stay day by day.', traveling: 'Traveling', cityTodo: 'City to set', travelDay: 'Travel', freeDay: 'Nothing planned', dayEmpty: 'Nothing planned yet.',
    landing: 'Landing {to}', arrivesAt: 'arrives {time}', checkinAt: 'Check in: {name}', checkoutAt: 'Check out: {name}', nightWord: 'Night',
    stayOpts: '{n} hotel option for this night', stayOptsPl: '{n} hotel options for this night', flightOpts: '{n} flight option this day', flightOptsPl: '{n} flight options this day',
    ideasTitle: 'Ideas', ideasLabel: 'Ideas:', addIdea: 'Add an idea', plan: 'Plan', planned: 'Planned', idea: 'Idea', planAdded: 'Added to the day', fromPlaces: 'From your places in {city}', moreIdeas: 'See more places in {city} ({n})', noIdeas: 'No ideas for this day.', noCityIdeas: 'Set the day’s city (above) to see the places you saved there.',
    addActivity: 'Add an activity', activityName: 'Activity, or a place from your list', moment: 'Time of day', anyTime: 'Any time', moments: { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }, exactTime: 'Exact time', star: 'Highlight', unstar: 'Remove highlight',
    city: 'City', cityHint: 'Leave empty to use the hotel’s city.', outside: 'No date, or outside the trip',
    reco: 'Recommended by', recoPh: 'Lonely Planet, a friend…', recoBy: '{who}’s reco',
    flights: 'Flights', stays: 'Stays', transfers: 'Transfers', notes: 'Notes',
    essTabs: { flight: 'Flights', stay: 'Hotels', transfer: 'Transfers', note: 'Notes' },
    addKind: { flight: 'Add a flight', stay: 'Add a hotel', transfer: 'Add a transfer', note: 'Add a note' },
    emptyKind: { flight: 'No flights yet.', stay: 'No stays yet.', transfer: 'No transfers yet.', note: 'No notes yet.' },
    island: 'Island / city', sortDate: 'By date', sortPrice: 'Price / night', sortPill: 'Sort: {v}', allHotels: 'All hotels', allFlights: 'All flights', favAgree: 'You agree', book: 'Book', bookedN: '{n} booked', flightOptions: 'Flight options', stayOptions: 'Stay options', status: 'Status', booked: 'Booked', option: 'Option', price: 'Price', flight: 'Flight', stay: 'Stay', transfer: 'Transfer', note: 'Note',
    add: 'Add', addWhat: 'Add to the trip', addPlace: 'Add a place',
    emptyEssentials: 'Add your flights, hotels and transfers: everything is sorted by date.',
    emptyPlaces: 'Keep the restaurants, beaches, temples and activities you spot, grouped by area.',
    all: 'All', allAreas: 'Everywhere', reviews: 'reviews', allAirlines: 'All airlines', allCats: 'All categories', allPlaces: 'All places', filters: 'Filters', cityFilter: 'City', sortPillName: 'Sort: name', sortPillRating: 'Sort: rating', filterClear: 'Clear', sortBy: 'Sort', sortName: 'By name', sortRating: 'By rating', details: 'Details', hideDetails: 'Hide', bookOn: 'See on {airline}’s site', airlineLink: 'Flight link (airline site)', googleRating: 'Google rating', favorite: 'Favorite', favorites: 'Favorites', myFavs: 'My favorites', favsOf: '{name}’s favorites', favsOfV: '{name}’s favorites', favsCommon: 'In common', addFav: 'Add to favorites', removeFav: 'Remove from favorites', toDo: 'To do', done: 'Done', markDone: 'Mark as done', markTodo: 'Mark as to do',
    otherArea: 'No area',
    save: 'Save', cancel: 'Cancel', delete: 'Delete', close: 'Close', edit: 'Edit',
    confirmDelete: 'Delete “{name}”?', confirmDeleteTrip: 'Delete the trip “{name}” and everything in it? People you shared it with lose access too.',
    required: 'This field is required.',
    tripTitle: 'Trip name', tripTitlePh: 'Thailand', tripDest: 'Destination', tripDestPh: 'Thailand',
    tripDesc: 'Description (optional)', tripDescPh: 'A few words about this trip',
    placeSearchPh: 'Search names or notes',
    tripDestHint: 'Used to center the map and search for photos.',
    start: 'Start', end: 'End', editTrip: 'Edit trip', deleteTrip: 'Delete trip',
    from: 'From', to: 'To', fromPh: 'CDG Paris', toPh: 'BKK Bangkok',
    oneWay: 'One way', roundTrip: 'Round trip', roundShort: 'round trip', outbound: 'Outbound', returnLeg: 'Return', wholeTicket: 'Whole ticket', moreDetails: 'More details', returnFrom: 'Return flight', newReturn: 'New flight', errReturn: 'The return is before the outbound flight.', unlinkHint: 'The return will stay as a separate flight. The total price stays on the outbound.', confirmDeleteTicket: 'Delete both the outbound and return flights?',
    airline: 'Airline', flightNo: 'Flight no.', depDate: 'Departure date', depTime: 'Departure time',
    arrDate: 'Arrival date', arrTime: 'Arrival time', bookingRef: 'Booking reference',
    seat: 'Seats', baggage: 'Baggage', terminal: 'Terminal',
    hotelName: 'Name', address: 'Address', checkIn: 'Check-in', checkOut: 'Check-out',
    checkInTime: 'Check-in time', phone: 'Phone', link: 'Link', linkPh: 'https://…',
    mode: 'Type', company: 'Company / driver', date: 'Date', time: 'Time',
    modes: { taxi: 'Taxi / ride', van: 'Minivan', bus: 'Bus', train: 'Train', ferry: 'Ferry / boat', car: 'Car', other: 'Other' },
    noteTitle: 'Title', noteTitlePh: 'Visa, insurance, budget…', text: 'Text', notesField: 'Notes',
    copy: 'Copy', copied: 'Copied', openMaps: 'Open in Maps', openLink: 'Open link',
    placeName: 'Place name', placeNamePh: 'Wat Pho', category: 'Category', area: 'Area',
    areaPh: 'Bangkok, Krabi, Koh Lanta…', areaHint: 'Places are grouped by area.',
    location: 'Location', locSearchPh: 'Search an address or paste a Google Maps link',
    locSearch: 'Search', locHint: 'Or tap the map to drop the pin.', locNone: 'No results.',
    locShortLink: 'Short links carry no coordinates: open it, copy the full link from the address bar, or search the name.',
    locFound: 'Location found', locClear: 'Remove pin',
    photo: 'Photo', addPhoto: 'Add a photo', changePhoto: 'Change photo', removePhoto: 'Remove photo',
    cats: { food: 'Food', cafe: 'Café / bar', beach: 'Beach', temple: 'Temple / culture', nature: 'Nature', activity: 'Activity', market: 'Market / shopping', other: 'Other' },
    cover: 'Cover photo', fromPhone: 'Your photos', searchImages: 'Search', searchPh: 'Krabi, Phi Phi…',
    searching: 'Searching…', imgCredit: 'Photo: {who}, Wikimedia Commons', noCover: 'Remove photo',
    photoTooBig: 'Image too large, try another one.',
    share: 'Share', shareTitle: 'Share the trip', shareText: 'People you add can see and edit the whole trip. They sign in with this email address.',
    owner: 'Owner', you: 'you', addEmail: 'Add', emailInvitePh: 'name@example.com',
    invite: 'Send invitation', inviteMsg: 'I added you to the trip “{trip}” on Travel Book. Sign in with {email}: {url}',
    removeMember: 'Remove', alreadyMember: 'This person already has access.', maxMembers: '10 people at most.',
    onlyOwner: 'Only the trip owner can manage sharing.', leaveTrip: 'Leave this trip',
    confirmLeave: 'Leave “{name}”? You’ll lose access.',
    offline: 'Offline: changes will sync when you’re back online.',
    saved: 'Saved', deleted: 'Deleted', back: 'Back', menu: 'Menu', language: 'Language', langAuto: 'Automatic (device language)',
    mapEmpty: 'Places and stays with a location show up here.', addHere: 'Add a place here',
  }
};

// Choix de la personne : 'auto' (langue de l'appareil), 'fr' ou 'en'. Gardé sur cet appareil.
let langPref = (() => {
  const q = new URLSearchParams(location.search).get('lang');
  if (q === 'fr' || q === 'en') return q;
  try { const s = localStorage.getItem('tripbook-lang'); if (s === 'fr' || s === 'en') return s; } catch {}
  return 'auto';
})();
// Première langue de l'appareil que l'appli connaît ; anglais si aucune.
function deviceLang() {
  const list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr'];
  const known = list.map(l => l.toLowerCase().slice(0, 2)).find(l => l === 'fr' || l === 'en');
  return known || 'en';
}
const resolveLang = pref => (pref === 'auto' ? deviceLang() : pref);
let currentLang = resolveLang(langPref);

function t(key, vars) {
  const path = key.split('.');
  let v = path.reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), I18N[currentLang]);
  if (v === undefined) v = path.reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), I18N.fr);
  if (typeof v !== 'string') return key;
  return vars ? v.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? '')) : v;
}

function setLang(pref) {
  langPref = pref;
  try { pref === 'auto' ? localStorage.removeItem('tripbook-lang') : localStorage.setItem('tripbook-lang', pref); } catch {}
  // Le choix fait dans l'appli passe avant un ?lang= resté dans l'adresse
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) { url.searchParams.delete('lang'); history.replaceState(history.state, '', url); }
  useLang();
}
function useLang() {
  currentLang = resolveLang(langPref);
  document.documentElement.lang = currentLang;
  applyStaticI18n();
}

function applyStaticI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.title = t('appName');
}
