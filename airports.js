// Aéroports proposés dans le formulaire de vol, disponibles hors connexion : CODE|ville FR/ville EN|nom si la ville en a plusieurs.
(function (root) {
  const RAW = `CDG|Paris|Charles de Gaulle
ORY|Paris|Orly
BVA|Paris|Beauvais
NCE|Nice
LYS|Lyon
MRS|Marseille
TLS|Toulouse
BOD|Bordeaux
NTE|Nantes
SXB|Strasbourg
LIL|Lille
MPL|Montpellier
RNS|Rennes
BES|Brest
BIQ|Biarritz
AJA|Ajaccio
BIA|Bastia
FSC|Figari
CLY|Calvi
RUN|La Réunion/Reunion
PTP|Pointe-à-Pitre
FDF|Fort-de-France
CAY|Cayenne
PPT|Papeete
NOU|Nouméa/Noumea
LHR|Londres/London|Heathrow
LGW|Londres/London|Gatwick
STN|Londres/London|Stansted
LTN|Londres/London|Luton
LCY|Londres/London|City
MAN|Manchester
EDI|Édimbourg/Edinburgh
DUB|Dublin
KEF|Reykjavik
BRU|Bruxelles/Brussels|Zaventem
CRL|Bruxelles/Brussels|Charleroi
AMS|Amsterdam
LUX|Luxembourg
GVA|Genève/Geneva
ZRH|Zurich
BSL|Bâle-Mulhouse/Basel-Mulhouse
FRA|Francfort/Frankfurt
MUC|Munich
BER|Berlin
HAM|Hambourg/Hamburg
DUS|Düsseldorf
CGN|Cologne
VIE|Vienne/Vienna
PRG|Prague
BUD|Budapest
WAW|Varsovie/Warsaw
KRK|Cracovie/Krakow
CPH|Copenhague/Copenhagen
ARN|Stockholm|Arlanda
OSL|Oslo
BGO|Bergen
HEL|Helsinki
RIX|Riga
TLL|Tallinn
VNO|Vilnius
MAD|Madrid
BCN|Barcelone/Barcelona
VLC|Valence/Valencia
SVQ|Séville/Seville
AGP|Malaga
BIO|Bilbao
PMI|Palma de Majorque/Palma de Mallorca
IBZ|Ibiza
TFS|Ténérife/Tenerife|Sud / South
TFN|Ténérife/Tenerife|Nord / North
LPA|Grande Canarie/Gran Canaria
LIS|Lisbonne/Lisbon
OPO|Porto
FAO|Faro
FNC|Funchal, Madère/Funchal, Madeira
PDL|Ponta Delgada, Açores/Ponta Delgada, Azores
FCO|Rome|Fiumicino
CIA|Rome|Ciampino
MXP|Milan|Malpensa
LIN|Milan|Linate
BGY|Milan|Bergame / Bergamo
VCE|Venise/Venice
FLR|Florence
PSA|Pise/Pisa
NAP|Naples
BLQ|Bologne/Bologna
CTA|Catane/Catania
PMO|Palerme/Palermo
CAG|Cagliari
BRI|Bari
MLA|Malte/Malta
ATH|Athènes/Athens
SKG|Thessalonique/Thessaloniki
HER|Héraklion/Heraklion
CHQ|La Canée/Chania
JTR|Santorin/Santorini
JMK|Mykonos
RHO|Rhodes
CFU|Corfou/Corfu
LCA|Larnaca
DBV|Dubrovnik
SPU|Split
ZAG|Zagreb
BEG|Belgrade
TIV|Tivat
TIA|Tirana
OTP|Bucarest/Bucharest
SOF|Sofia
IST|Istanbul|Istanbul Airport
SAW|Istanbul|Sabiha Gökçen
AYT|Antalya
ASR|Cappadoce, Kayseri/Cappadocia, Kayseri
TBS|Tbilissi/Tbilisi
EVN|Erevan/Yerevan
CMN|Casablanca
RAK|Marrakech
AGA|Agadir
FEZ|Fès/Fez
TUN|Tunis
DJE|Djerba
ALG|Alger/Algiers
CAI|Le Caire/Cairo
HRG|Hurghada
SSH|Charm el-Cheikh/Sharm el-Sheikh
LXR|Louxor/Luxor
DSS|Dakar
ABJ|Abidjan
NBO|Nairobi
ZNZ|Zanzibar
JRO|Kilimandjaro/Kilimanjaro
ADD|Addis-Abeba/Addis Ababa
JNB|Johannesburg
CPT|Le Cap/Cape Town
MRU|Maurice/Mauritius
SEZ|Seychelles
TNR|Antananarivo
WDH|Windhoek
TLV|Tel Aviv
AMM|Amman
BEY|Beyrouth/Beirut
DXB|Dubaï/Dubai|International
DWC|Dubaï/Dubai|Al Maktoum
AUH|Abou Dabi/Abu Dhabi
DOH|Doha
MCT|Mascate/Muscat
RUH|Riyad/Riyadh
JED|Djeddah/Jeddah
KWI|Koweït/Kuwait
BAH|Bahreïn/Bahrain
DEL|Delhi
BOM|Mumbai
BLR|Bangalore
MAA|Chennai
CCU|Kolkata
COK|Kochi
GOI|Goa|Dabolim
GOX|Goa|Mopa
JAI|Jaipur
CMB|Colombo
MLE|Malé, Maldives/Male, Maldives
KTM|Katmandou/Kathmandu
DAC|Dacca/Dhaka
SIN|Singapour/Singapore
KUL|Kuala Lumpur|KLIA
SZB|Kuala Lumpur|Subang
PEN|Penang
LGK|Langkawi
BKI|Kota Kinabalu
KCH|Kuching
JHB|Johor Bahru
BKK|Bangkok|Suvarnabhumi
DMK|Bangkok|Don Mueang
HKT|Phuket
KBV|Krabi
USM|Koh Samui
CNX|Chiang Mai
CEI|Chiang Rai
URT|Surat Thani
HDY|Hat Yai
UTP|Pattaya
TDX|Trat
CGK|Jakarta|Soekarno-Hatta
DPS|Bali, Denpasar
LOP|Lombok
JOG|Yogyakarta|Adisutjipto
YIA|Yogyakarta|International
SUB|Surabaya
LBJ|Labuan Bajo
KNO|Medan
BTH|Batam
MNL|Manille/Manila
CEB|Cebu
PPS|Puerto Princesa
MPH|Boracay|Caticlan
KLO|Boracay|Kalibo
SGN|Hô Chi Minh-Ville/Ho Chi Minh City
HAN|Hanoï/Hanoi
DAD|Da Nang
CXR|Nha Trang
PQC|Phu Quoc
HUI|Hué/Hue
PNH|Phnom Penh|Pochentong
KTI|Phnom Penh|Techo
SAI|Siem Reap|Angkor
VTE|Vientiane
LPQ|Luang Prabang
RGN|Yangon
MDL|Mandalay
BWN|Brunei
HKG|Hong Kong
MFM|Macao/Macau
TPE|Taipei|Taoyuan
TSA|Taipei|Songshan
KHH|Kaohsiung
PEK|Pékin/Beijing|Capital
PKX|Pékin/Beijing|Daxing
PVG|Shanghai|Pudong
SHA|Shanghai|Hongqiao
CAN|Canton/Guangzhou
SZX|Shenzhen
CTU|Chengdu|Shuangliu
TFU|Chengdu|Tianfu
XIY|Xi’an
ICN|Séoul/Seoul|Incheon
GMP|Séoul/Seoul|Gimpo
PUS|Busan
CJU|Jeju
NRT|Tokyo|Narita
HND|Tokyo|Haneda
KIX|Osaka|Kansai
ITM|Osaka|Itami
NGO|Nagoya
FUK|Fukuoka
CTS|Sapporo
OKA|Okinawa
HIJ|Hiroshima
SYD|Sydney
MEL|Melbourne
BNE|Brisbane
PER|Perth
ADL|Adélaïde/Adelaide
CNS|Cairns
OOL|Gold Coast
AKL|Auckland
CHC|Christchurch
ZQN|Queenstown
WLG|Wellington
NAN|Fidji, Nadi/Fiji, Nadi
JFK|New York|JFK
EWR|New York|Newark
LGA|New York|LaGuardia
BOS|Boston
IAD|Washington|Dulles
DCA|Washington|Reagan
MIA|Miami
FLL|Fort Lauderdale
MCO|Orlando
ATL|Atlanta
ORD|Chicago|O’Hare
DFW|Dallas
IAH|Houston
MSY|La Nouvelle-Orléans/New Orleans
DEN|Denver
LAS|Las Vegas
PHX|Phoenix
LAX|Los Angeles
SFO|San Francisco
SAN|San Diego
SEA|Seattle
HNL|Honolulu
OGG|Maui
YUL|Montréal/Montreal
YQB|Québec/Quebec
YYZ|Toronto|Pearson
YVR|Vancouver
YYC|Calgary
MEX|Mexico/Mexico City
CUN|Cancún
TQO|Tulum
HAV|La Havane/Havana
PUJ|Punta Cana
SXM|Saint-Martin
SJO|San José, Costa Rica
PTY|Panama
BOG|Bogota
CTG|Carthagène/Cartagena
MDE|Medellín
UIO|Quito
LIM|Lima
CUZ|Cusco
LPB|La Paz
SCL|Santiago
EZE|Buenos Aires|Ezeiza
AEP|Buenos Aires|Aeroparque
MVD|Montevideo
GRU|São Paulo|Guarulhos
GIG|Rio de Janeiro|Galeão
SSA|Salvador`;
  const flat = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'-]/g, ' ').trim().toLowerCase();
  const LIST = RAW.split('\n').map(l => {
    const [code, city, name = ''] = l.split('|'), [fr, en = fr] = city.split('/');
    return { code, fr, en, name, text: flat([code, fr, en, name].join(' ')) };
  });
  const CODES = new Set(LIST.map(a => a.code));

  // « CDG Paris », « Paris (CDG) », « Paris CDG » ou « cdg » -> « CDG »
  function code(text) {
    const s = String(text || '').trim();
    if (/^[a-z]{3}$/i.test(s)) return CODES.has(s.toUpperCase()) ? s.toUpperCase() : '';
    return (s.match(/(?<![\p{L}\p{N}])[A-Z]{3}(?![\p{L}\p{N}])/gu) || []).find(c => CODES.has(c)) || '';
  }
  const label = (a, lang) => `${a.code} ${lang === 'en' ? a.en : a.fr}`;
  // Le code exact d'abord, puis les villes qui commencent ainsi, puis le reste
  function search(query, max = 5) {
    const q = flat(query);
    if (q.length < 2) return [];
    const words = q.split(/\s+/);
    const rank = a => (a.code.toLowerCase() === q ? 0 : flat(a.fr).startsWith(q) || flat(a.en).startsWith(q) ? 1 : 2);
    return LIST.filter(a => words.every(w => a.text.split(/[\s,]+/).some(x => x.startsWith(w)))).map((a, n) => ({ a, n }))
      .sort((x, y) => rank(x.a) - rank(y.a) || x.n - y.n).slice(0, max).map(x => x.a);
  }
  const api = { LIST, code, label, search };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Airports = api;
})(this);
