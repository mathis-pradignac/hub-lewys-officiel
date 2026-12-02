/* =========================================================
   Espace LEWYS — contenu de départ, repris du Notion de Lewys
   (LEWYS - Général, Lewys - Support technique, Deep Work › Organisation Semaine)
   Import du 02/12/2026. Utilisé une seule fois, à la création de l'espace.
   ========================================================= */
import { mdToBlocks, rid } from '../../public/espace-core.mjs';

const md = s => mdToBlocks(s);
let ORD = 0; const ord = () => ++ORD * 1000;
const page = (id, parent, title, icon, kind, extra = {}) => Object.assign({ id, parent, title, icon, kind, order:ord(), blocks:[] }, extra);
const opt = (id, name, color) => ({ id, name, color });

/* ---------- Distributeurs (ordre d'affichage) ---------- */
export const OTAS = ['Booking.com', 'Expedia', 'Egencia', 'Airbnb', 'Trip.com', 'Agoda', 'RHN', 'W2M', 'Hotelbeds', 'Emerging Travel', 'eDreams', 'Lastminute', 'Infinite',
  'Djoca Travel', 'GoGlobal', 'Didatravel', 'G2 Travel', 'Miki Travel', 'Goelett', 'Rydoo', 'ATEL', 'HRS', 'Maeva', 'Smartbox', 'Wonderbox', 'Weekendesk', 'Staycation',
  'Sport & Découverte', 'GreenGo', 'Let’s go my love', 'Spa Prestige Collection', 'Thalasseo', 'Verychic', 'Voyage Privé', 'Outspot', 'KeensLife', 'Unic Stay', 'AlohaCamp',
  'Abritel', 'Holidu', 'Homes & Villas', 'Plum Guide', 'Muchosol', 'Oliver’s Travel'];
const ST = { C:'Connecté', H:'Connecté (HC)', E:'En cours', N:'Non connecté', X:'Pas possible', T:'Terminé' };
/* def = statut par défaut de tous les distributeurs, puis exceptions par statut */
function dist(def, ex){ const d = {}; if(def) OTAS.forEach(o => d[o] = { s:ST[def] });
  Object.keys(ex || {}).forEach(k => ex[k].split(',').map(x => x.trim()).filter(Boolean).forEach(o => { if(!OTAS.includes(o)) throw new Error('OTA inconnu : ' + o); d[o] = { s:ST[k] } })); return d }
const NOPE = 'GoGlobal, Didatravel, G2 Travel, Miki Travel, Lastminute, Outspot, Spa Prestige Collection';
const EMPREINTE = { C:'W2M, Expedia, Maeva, GoGlobal, Hotelbeds, Didatravel, G2 Travel, Trip.com, Booking.com, eDreams, Airbnb, Emerging Travel, RHN, Miki Travel, Goelett, Egencia, Lastminute, Smartbox, Djoca Travel, Rydoo, Infinite', E:'Wonderbox', N:'HRS, Agoda, Verychic, Thalasseo, ATEL' };
const MINI = { C:'Expedia, Booking.com', N:'HRS, Goelett, Thalasseo, ATEL' };

/* ---------- Hôtels (Fiche Hôtels et Distribution + Info Hôtels + Distribution + Méthode paiement) ---------- */
const HOTELS = [
  { n:'La Closerie des Arts', st:'onb', rm:['etienne'], code:'E04', adr:'Lieu-dit Le Bourg, 18 Rue du Forgeron, 24210 Gabillou', ch:4, prop:'Thierry Lecocq', eco:'Amenitiz', pms:'Amenitiz', usp:['piscine', 'spa'], mkg:'pc',
    contacts:'Thierry LE COCQ - PROPRIETAIRE\nTel : 06 07 23 26 40\nMail : info@closeriedesarts.com', extras:'PDJ : 14€\nTable d’hôte : 25€\nPanier-repas : 17€ par adulte et 14 par enfant\nTrottinette élec : 20€\nDP : 39€\nAccès Spa : 20€', pexp:'VCC', pbkg:'Pas activé',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, Smartbox', H:'GreenGo, Unic Stay, Wonderbox, AlohaCamp', X:NOPE }) },
  { n:'Hôtel Bahia', st:'onb', rm:['etienne'], code:'L07', adr:'23 Bd Eric Tabarly, 06270 Villeneuve-Loubet', ch:48, prop:'Tiphaine NOEL-COULON', eco:'D-Edge', pms:'Fiducial', usp:['piscine'], mkg:'eca', tds:'2.28€',
    contacts:'Tiphaine NOEL-COULON - PROPRIETAIRE\nTel : 06 03 26 55 82\nMail : sastiki06@gmail.com', extras:'PDJ adulte : 16€ // Enfant : 8€', pexp:'VCC', pbkg:'VCC',
    dist:dist('X', Object.assign({}, EMPREINTE, { C:EMPREINTE.C + ', Verychic', N:'HRS, Agoda, Thalasseo, ATEL' })) },
  { n:'Hôtel L’Empreinte', st:'onb', rm:['etienne'], code:'L08', adr:'41 Bd Maréchal Juin, 06800 Cagnes-sur-Mer', ch:26, prop:'Tiphaine NOEL-COULON', eco:'D-Edge', pms:'Fiducial', mkg:'eca', tds:'2.28€',
    contacts:'Tiphaine NOEL-COULON - PROPRIETAIRE\nTel : 06 03 26 55 82\nMail : sastiki06@gmail.com', extras:'PDJ adulte : 14€ // Enfant : 7€', pexp:'VCC', pbkg:'VCC', dist:dist('X', EMPREINTE) },
  { n:'La Côte Océane', st:'onb', rm:['etienne'], code:'L04', adr:'32 Rue Neuve, 85160 Saint-Jean-de-Monts', ch:29, prop:'Stéphanie CREPELLIERE', eco:'Roomcloud', pms:'Chloé', mkg:'eca', tds:'0.99€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, RHN, Hotelbeds, Emerging Travel, GoGlobal, G2 Travel, Djoca Travel, Smartbox, Outspot', H:'Wonderbox', X:'Didatravel, Miki Travel, Lastminute, Spa Prestige Collection' }) },
  { n:'Come Inn Poitiers', st:'onb', rm:['etienne'], code:'L15', adr:'Pôle république II, 13 Rue Albin Haller, 86000 Poitiers', ch:44, prop:'Germain De Lajartre', eco:'Reservit', pms:'Medialog', usp:['resto'], mkg:'eca', tds:'0.90€', grp:'Immovation',
    contacts:'Réception Come Inn\n+33 5 49 88 42 42\ninfo@hotel-comeinn.com\n——————————\nGermain Delajartre - DG Immovation\nTel : 06.73.66.22.23\nMail : germain.delajartre@immovation.cc',
    extras:'Arrivée matinale 10€\nAnimal 6€\nDépart tardif 16h 20€\nDépart tardif 14h 10€\nPDJ adulte 11€ (13€ OTA)\nPDJ enfant 7€ (9€ OTA)\nDP 36€ (40€ OTA)\nMenu 25€ (20€ enfant)', pexp:'Virement bancaire', pbkg:'VCC',
    dist:dist('X', { C:'Expedia, Booking.com, ATEL', N:'HRS, Goelett, Thalasseo' }) },
  { n:'Brit Hôtel - Argentan', st:'onb', rm:['etienne'], pexp:'Pas de compte créé', pbkg:'Pas de compte' },
  { n:'Le Moulin de Mitou', st:'onb', rm:['etienne'], code:'L02', adr:'La Borie, 1040 Rte de Montignac, 24290 Auriac-du-Périgord', ch:17, prop:'Christophe MODESTO', eco:'Roomcloud', pms:'Thaïs', usp:['piscine'], mkg:'pc', tds:'0.70€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, RHN, W2M, Emerging Travel, Infinite, Djoca Travel, Smartbox, Weekendesk, GreenGo, Verychic, Staycation', H:'Sport & Découverte, Let’s go my love, Wonderbox', X:NOPE }) },
  { n:'Kyriad Arpajon', st:'onb', rm:['mathis'], code:'L01', adr:'23 Bd Jean Jaurès, 91290 Arpajon', ch:48, prop:'Elies HATTOU', eco:'Webplanning', pms:'Geho', mkg:'pc', tds:'2.93€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Trip.com, Agoda, RHN', X:NOPE }) },
  { n:'Hôtel France Louvre', st:'onb', rm:['mathis'], code:'L03', adr:'40 Rue de Rivoli, 75004 Paris', ch:34, prop:'Paul-Arnaud BOITEL', eco:'D-Edge', pms:'Mews', mkg:'eca', tds:'5.53€', extras:'PDJ : 14€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, RHN, W2M, Emerging Travel, eDreams, Djoca Travel, Maeva, Goelett, Rydoo', E:'Lastminute, Infinite', X:'GoGlobal, Didatravel, G2 Travel, Miki Travel, Outspot, Spa Prestige Collection' }) },
  { n:'Les Clés du 27', st:'onb', rm:['mathis'], code:'E05', adr:'27 Rue de Tocqueville, 75017 Paris', ch:9, prop:'Christian Albinet', eco:'Roomcloud', pms:'Thaïs', mkg:'eca', tds:'3.25€', pexp:'VCC', pbkg:'VCC',
    contacts:'Christian ALBINET - PROPRIETAIRE\nTel : 06 33 30 27 25\nMail : calbinet@free.fr',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, RHN, W2M, Emerging Travel, eDreams, Infinite, Djoca Travel, Smartbox, Rydoo', E:'Wonderbox, Lastminute', X:'GoGlobal, Didatravel, G2 Travel, Miki Travel, Outspot, Spa Prestige Collection' }) },
  { n:'Sure Hôtel Reims', st:'onb', rm:['mathis', 'theophile'], code:'L06', adr:'1 Rue de Bernex, 51370 Saint-Brice-Courcelles', ch:61, prop:'Patrick CHU\nmazen.dalati@bestwestern.fr', eco:'Memberweb', pms:'Mews', mkg:'conn', tds:'1.76€', extras:'PDJ - 13.50€\nAnimal - 10€ / nuit', pexp:'VCC', pbkg:'VCC',
    contacts:'Yacine SOUIDI - DIRECTEUR\nTel : 03 26 04 88 88\nMail : contact@surehotelreims.fr',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Trip.com, Agoda, RHN, W2M, Hotelbeds, Emerging Travel, eDreams, GoGlobal, Djoca Travel, Smartbox', E:'Didatravel, Weekendesk, Goelett, Wonderbox, Outspot', X:'G2 Travel, Miki Travel, Lastminute, Spa Prestige Collection, Staycation' }) },
  { n:'Best Western Auray Le Loch', st:'onb', rm:['mathis', 'theophile'], code:'L17', adr:'2 Rue François Guhur, 56400 Auray', ch:30, prop:'Germain De Lajartre', eco:'Hotsoft + D-Edge & Memberweb - alexandre.cherel@bestwestern.fr', usp:['spa', 'sauna', 'resto'], mkg:'pc', tds:'1.50€', grp:'Immovation',
    contacts:'Réception Auray Le Loch\n+33 2 97 56 48 33\ninfo@aurayleloch.com\n——————————\nMaiwenn\nTel : +33 6 15 07 81 32', extras:'PDJ : 15.50€\nDP : 47€', pexp:'VCC', pbkg:'VCC', dist:dist('X', MINI) },
  { n:'Ibis Budget Concarneau', st:'conf', rm:['mathis', 'mateo'], pexp:'Pas de compte créé', pbkg:'Pas activé' },
  { n:'Ibis Budget Caen Mémorial', st:'conf', rm:['mathis', 'mateo'], pexp:'Pas de compte créé', pbkg:'Pas de compte' },
  { n:'Hôtel Ligaro', st:'onb', rm:['mateo'], code:'E02', adr:'74 Grand Rue, 16200 Jarnac', ch:10, prop:'Irène Doreau', eco:'Roomcloud', pms:'Thaïs', mkg:'pc', tds:'1.2€', extras:'PDJ buffet 16€ /pax', pexp:'VCC', pbkg:'VCC',
    contacts:'Irène Doreau - PROPRIETAIRE\nTel : 06 08 85 95 42\nMail : contact@hotel-ligaro.com',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, RHN, W2M, Hotelbeds, Emerging Travel, Infinite, Djoca Travel, Staycation', H:'Sport & Découverte, Wonderbox', E:'KeensLife, Smartbox', X:NOPE }) },
  { n:'Ibis Saint-Brieuc Yffiniac', st:'onb', rm:['mateo', 'mathis'], code:'L19', pexp:'Pas de compte créé', pbkg:'VCC & VCC', dist:dist('X', MINI) },
  { n:'Ibis Budget Saint-Brieuc Yffiniac', st:'onb', rm:['mathis', 'mateo'], code:'L18', pexp:'Pas de compte créé', pbkg:'VCC & VCC', dist:dist('X', MINI) },
  { n:'1ère Conciergerie', st:'', rm:['mateo'], code:'E06',
    dist:dist('N', { C:'Booking.com, Airbnb, Maeva, Holidu, Homes & Villas, Plum Guide, Muchosol, Abritel, Oliver’s Travel', X:NOPE }) },
  { n:'Auberge des Rois', st:'onb', rm:['paulemile'], code:'L11', adr:'10 Pl. Jeanne d’Arc, 37500 Chinon', ch:73, prop:'Germain De Lajartre', eco:'D-Edge', pms:'Medialog', usp:['resto'], mkg:'eca', tds:'1€', grp:'Immovation',
    contacts:'Germain Delajartre - DG Immovation\nTel : 06.73.66.22.23\nMail : germain.delajartre@immovation.cc', extras:'PDJ - 12€ (14€ OTA)\nPDJ enfant - 6.50€ (8€ OTA)\nDîner - 35€ (36€ OTA)\nDîner enfant - 25€ (27€ OTA)', pexp:'Pas de compte créé', pbkg:'Pas de compte créé',
    dist:dist('N', { C:'Booking.com, Expedia, Trip.com, GoGlobal, Didatravel, Weekendesk, Emerging Travel, RHN, Goelett, ATEL, Djoca Travel, Infinite', H:'Sport & Découverte', E:'G2 Travel, HRS, Airbnb, Miki Travel, Egencia' }) },
  { n:'Hôtel Ginkgo', st:'onb', rm:['paulemile'], code:'L16', adr:'1 rue du Chanoine Moreau, 29000 Quimper', ch:35, prop:'Denis Trautmann', eco:'Misterbooking / D-Edge', pms:'D-Edge', usp:['spa', 'resto', 'sauna'], mkg:'eca', tds:'2,15€', extras:'PDJ : 20€', pexp:'VCC', pbkg:'VCC',
    contacts:'Denis Trautmann - Propriétaire\ndenis.trautmann@denthi.eu',
    dist:dist('X', { C:'Expedia, Didatravel, HRS, Trip.com, Booking.com, Emerging Travel, RHN, Goelett, Outspot, Djoca Travel, Staycation', T:'Thalasseo', N:'ATEL' }) },
  { n:'Logis Hôtel - Alizéa Le Mans', st:'onb', rm:['paulemile'], pexp:'Pas de compte créé', pbkg:'VCC' },
  { n:'Le Mercator', st:'onb', rm:['paulemile'], code:'L13', adr:'34 Route de Blois, 41100 Vendôme', ch:54, prop:'Germain De Lajartre', eco:'D-Edge', pms:'Medialog', usp:['resto'], mkg:'pc', tds:'0.55€', grp:'Immovation',
    contacts:'CAMART GEOFFREY - Responsable\nTel : 02 54 89 08 08\nMail : reception@lemercator.fr', extras:'PDJ : 15€ / 17€ pour OTA’s\nDP : 48€ / 50€\nPDJ enfant : 10€\nDP enfant : 40€\n10 viennoiseries : 8€\n5 viennoiseries : 4.50€', pexp:'VCC', pbkg:'VCC',
    dist:dist('X', { C:'Expedia, GoGlobal, Didatravel, Trip.com, Booking.com, Emerging Travel, RHN, Goelett, Djoca Travel, Infinite', E:'Wonderbox, Outspot, Smartbox', N:'HRS, Thalasseo, ATEL' }) },
  { n:'Hôtel des Châteaux', st:'onb', rm:['paulemile'], code:'L10', adr:'2 Rte de Villandry, 37190 Azay-le-Rideau', ch:25, prop:'Germain De Lajartre', eco:'Reservit / Siteminder', pms:'Medialog', usp:['resto'], mkg:'eca', tds:'1.06€', grp:'Immovation',
    contacts:'Germain Delajartre - DG Immovation\nTel : 06.73.66.22.23\nMail : germain.delajartre@immovation.cc', extras:'PDJ - 15€\nRestaurant DP : 35€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Trip.com, GreenGo, ATEL, Djoca Travel, Infinite', H:'Sport & Découverte', E:'GoGlobal, Hotelbeds, G2 Travel, Weekendesk, Airbnb, Emerging Travel, Agoda, Miki Travel, Wonderbox, Egencia, Smartbox', X:'Didatravel, RHN, Outspot' }) },
  { n:'Fleur de Lune', st:'onb', rm:['paulemile'], dist:{ ATEL:{ c:'cindy@atel-hotels.com' } } },
  { n:'Le Pavillon des Millésimes', st:'onb', rm:['theophile'], code:'E03', adr:'3 Rue de Lincent, 33570 Lussac', ch:7, prop:'Nathalie Hervieux', eco:'Amenitiz', pms:'Amenitiz', usp:['piscine', 'spa'], mkg:'pc', tds:'1.13€',
    contacts:'Nathalie HERVIEUX - PROPRIETAIRE\nTel : 06 33 30 27 25\nMail : nathalie.hervieux@pavillon-des-millesimes.fr', extras:'PDJ inclus dans l’offre (maison d’hôtes)\nDîner à 59€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Airbnb, Trip.com, Smartbox, Abritel', H:'Sport & Découverte, Weekendesk, GreenGo, Let’s go my love, Spa Prestige Collection, RHN, Unic Stay, Wonderbox, Staycation', E:'KeensLife', X:'GoGlobal, Didatravel, G2 Travel, Miki Travel, Lastminute, Outspot' }) },
  { n:'Les Terrasses de Saumur', st:'onb', rm:['theophile'], code:'L14', adr:'2 rue des Lilas, 49400 Saumur', ch:35, prop:'Germain De Lajartre', eco:'Reservit', pms:'Medialog', usp:['spa', 'resto'], mkg:'eca', grp:'Immovation',
    contacts:'Germain Delajartre - DG Immovation\nTel : 06.73.66.22.23\nMail : germain.delajartre@immovation.cc', pexp:'VCC', pbkg:'VCC',
    dist:dist('X', { C:'Expedia, Didatravel, Booking.com, Emerging Travel, Goelett, Djoca Travel, Infinite', E:'W2M, GoGlobal, Sport & Découverte, eDreams, Verychic, RHN, Wonderbox, Thalasseo', N:'HRS, Smartbox, ATEL' }) },
  { n:'Best Western Château-Thierry (BW Hotel IDF)', st:'onb', rm:['theophile'], code:'L05', adr:'60 Rue Léon Lhermitte, 02400 Château-Thierry', ch:41, prop:'Patrick CHU\nalexandre.martin@bestwestern.fr', eco:'Memberweb', pms:'Mews', usp:['spa'], mkg:'eca', tds:'1.98€', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Trip.com, Agoda, RHN, Hotelbeds', H:'Weekendesk, Wonderbox, Smartbox', E:'Staycation', X:NOPE }) },
  { n:'Best Western Plouescat', st:'onb', rm:['theophile'], code:'L09', adr:'8 Rue de Pont Christ, 29430 Plouescat', ch:41, prop:'Germain De Lajartre\nmathilde.petitjean@bestwestern.fr', eco:'Memberweb', pms:'Mews', usp:['spa'], mkg:'eca', tds:'1.20€', grp:'Immovation',
    contacts:'Germain Delajartre - DG Immovation\nTel : 06.73.66.22.23\nMail : germain.delajartre@immovation.cc', extras:'PDJ - 17€\nAnimal - 15€ / nuit\nDemi-pension (repas) : 29€\nAccès spa 1h30 : 15€ /pax', pexp:'VCC', pbkg:'VCC',
    dist:dist('N', { C:'Booking.com, Expedia, Egencia, Trip.com, Agoda, Hotelbeds, Emerging Travel, Sport & Découverte, Weekendesk, Verychic, Smartbox, Djoca Travel', H:'Wonderbox', X:NOPE }) },
  { n:'Secret d’Uzès', st:'aband', rm:['theophile'], code:'L12', pexp:'VCC', pbkg:'Virement bancaire',
    dist:dist('N', { C:'Booking.com, Airbnb', E:'Expedia, Weekendesk, Trip.com, Abritel, Staycation', X:'Maeva, GoGlobal, Didatravel, G2 Travel, Spa Prestige Collection, Holidu, Homes & Villas, Plum Guide, KeensLife, Unic Stay, Miki Travel, AlohaCamp, Muchosol, Lastminute, Outspot, Oliver’s Travel' }) },
  { n:'Hôtel Hémen', st:'conf', rm:[] }
];

function hotelsDb(){
  const PMS = [...new Set(HOTELS.map(h => h.pms).filter(Boolean))], PEX = [...new Set(HOTELS.map(h => h.pexp).filter(Boolean))], PBK = [...new Set(HOTELS.map(h => h.pbkg).filter(Boolean))];
  const pal = ['blue', 'purple', 'green', 'orange', 'pink', 'brown', 'yellow', 'red', 'gray'];
  const sid = v => 'o' + v.normalize('NFD').replace(/[^\w]/g, '').toLowerCase().slice(0, 20);
  const cols = [
    { id:'title', name:'Hôtel', type:'title', w:260 },
    { id:'c_statut', name:'Statut', type:'select', opts:[opt('onb', '🟢 Onboardé', 'green'), opt('enc', '🔵 En cours d’onboarding', 'blue'), opt('conf', '🟣 Confirmé / En attente', 'purple'), opt('aband', 'Abandonné', 'red')] },
    { id:'c_rm', name:'Responsable RM', type:'multi', opts:[opt('mathis', 'Mathis', 'orange'), opt('etienne', 'Étienne', 'pink'), opt('mateo', 'Matéo', 'purple'), opt('theophile', 'Théophile', 'blue'), opt('paulemile', 'Paul-Émile', 'green')] },
    { id:'c_grp', name:'Groupe', type:'select', opts:[opt('immo', 'Immovation', 'brown')] },
    { id:'c_ch', name:'Chambres', type:'number', w:100 },
    { id:'c_adr', name:'Adresse', type:'text', w:260 },
    { id:'c_pms', name:'PMS', type:'select', opts:PMS.map((v, i) => opt(sid(v), v, pal[i % pal.length])) },
    { id:'c_eco', name:'Écosystème / CM', type:'text', w:220 },
    { id:'c_tds', name:'Taxe de séjour', type:'text', w:120 },
    { id:'c_prop', name:'Propriétaire', type:'text', w:200 },
    { id:'c_contacts', name:'Contacts', type:'text', w:280, wrap:true },
    { id:'c_extras', name:'Extras', type:'text', w:260, wrap:true },
    { id:'c_usp', name:'USP', type:'multi', opts:[opt('spa', 'SPA', 'brown'), opt('piscine', 'Piscine', 'blue'), opt('sauna', 'Sauna', 'pink'), opt('resto', 'Restaurant', 'red')] },
    { id:'c_mkg', name:'MKG', type:'status', opts:[opt('pc', 'Pas commencé', 'default'), opt('eca', 'En cours d’ajout', 'blue'), opt('conn', 'Connecté', 'green'), opt('nc', 'En ligne (NC)', 'yellow')] },
    { id:'c_pexp', name:'Paiement Expedia', type:'select', opts:PEX.map((v, i) => opt(sid(v), v, v === 'VCC' ? 'green' : pal[(i + 3) % pal.length])) },
    { id:'c_pbkg', name:'Paiement Booking', type:'select', opts:PBK.map((v, i) => opt(sid(v), v, v === 'VCC' ? 'green' : pal[(i + 4) % pal.length])) },
    { id:'c_code', name:'Code', type:'text', w:90 }
  ];
  const rows = HOTELS.map((h, i) => { const v = { title:h.n };
    if(h.st) v.c_statut = h.st; if(h.rm && h.rm.length) v.c_rm = h.rm; if(h.grp) v.c_grp = 'immo'; if(h.ch) v.c_ch = h.ch; if(h.adr) v.c_adr = h.adr;
    if(h.pms) v.c_pms = sid(h.pms); if(h.eco) v.c_eco = h.eco; if(h.tds) v.c_tds = h.tds; if(h.prop) v.c_prop = h.prop; if(h.contacts) v.c_contacts = h.contacts;
    if(h.extras) v.c_extras = h.extras; if(h.usp) v.c_usp = h.usp; if(h.mkg) v.c_mkg = h.mkg; if(h.pexp) v.c_pexp = sid(h.pexp); if(h.pbkg) v.c_pbkg = sid(h.pbkg); if(h.code) v.c_code = h.code;
    if(h.dist) v.__dist = h.dist;
    return { id:'h' + (i + 1), v } });
  return { special:'hotels', otas:OTAS, cols, rows, views:[
    { id:'v_fiches', name:'Fiches', type:'gallery', props:['c_statut', 'c_rm', 'c_ch', 'c_pms'], sort:{ col:'title', dir:'asc' } },
    { id:'v_dist', name:'Distribution', type:'dist', sort:{ col:'title', dir:'asc' } },
    { id:'v_rm', name:'Portefeuille RM', type:'board', group:'c_rm', props:['c_statut', 'c_ch'] },
    { id:'v_statut', name:'Par statut', type:'board', group:'c_statut', props:['c_rm'] },
    { id:'v_pay', name:'Paiements BKG / EXP', type:'table', order:['title', 'c_pexp', 'c_pbkg', 'c_rm', 'c_contacts'], hidden:['c_statut', 'c_grp', 'c_ch', 'c_adr', 'c_pms', 'c_eco', 'c_tds', 'c_prop', 'c_extras', 'c_usp', 'c_mkg', 'c_code'], sort:{ col:'title', dir:'asc' } },
    { id:'v_all', name:'Toutes les infos', type:'table', sort:{ col:'title', dir:'asc' } }
  ] };
}

/* ---------- Contacts OTAs & agences ---------- */
const CONTACTS = `1 lieu 1 salle||||contact@1lieu1salle.com||Autre
1001 Salles||||Catherine.bourgeois@1001salles.com||Autre
Abritel / VRBO||||acuccuru@expediagroup.com||OTAs
Agoda||||||
Airbnb||||ela.lucsok@airbnb.com||
Airbnb||||victor.kobeh@airbnb.com||
Airbnb|Romain|THEVENET|Supply Operations|romain.thevenet@airbnb.com||
Airbnb|Victor|KOBEH|HotelTonight|victor.kobeh@airbnb.com||
ALEOU||||info@aleou.fr||
ALEOU||||seminaire-11@aleou.fr||
Alfred Meeting||||contact@alfredmeeting.com||
Amenitiz||||pierre@amenitiz.com||
Amenitiz||||lois@amenitiz.com||
Atel Hotels Network||||cindy@atel-hotels.com||
BEDOUK||||Cyril.STITZ@bedouk.com||
BEDOUK||||Sos-seminaire@bedouk.com||
Blent|Tanaïs|BARECHE||tanais.bareche@blent.io||
Blent|Christopher|MEIGNIER|CEO|christopher.meignier@blent.io|+417 91 36 55 02|
Booking.com|Florette|SCHULTE|Account Manager Les Etincelles|florette.schulte@booking.com||
Booking.com||||maud.molas@booking.com||
C the World|Benno|COETZEE|General Manager|benno@ctheworld.co.za||
CadenzaLux|Wanda|von Breisky|CEO - Co Founder|wvb@cadenzalux.com||
Choose & Work||||service.clients@chooseandwork.com||
Djoca Travel||||ak@djocatravel.com||
Duetto|Quentin|VUILIN|Director of Sales (France)|quentin.vuilin@duettoresearch.com|(+33) 7 60 03 99 20|
eDreams||||marion.dastugue@edreamsodigeo.com||
eDreams||||romain.sillaro@edreamsodigeo.com||
Expedia||||jdegrolard@expediagroup.com||
G2 Travel||||stephane.zeppieri@g2-travel.com||
G2 Travel|||AM Paris|hela.ferchichi@g2-travel.com||
Golfy|Martial|HUGUES|Responsable Régional Nord, Grand Est et Centre|Martial.Hugues@golfy.fr|06 85 63 53 12|
Heidi|Maria|LOPEZ|Commercial Manager|maria@heidi.com|01 17 205 3004|
Hotelbeds||||x.margarit@hotelbeds.com||
Hotelbeds||||macau@hotelbeds.com||
Hyperguest||||hugo.serres@hyperguest.com||
Infinite||||lucie@infinitehotel.com||
Infinite||||hotelsupport@infinitehotel.com||
Issta|Sharon|KOHEN|Manager|sharonkohen@issta.co.il|972-3-7777260|
Kactus||||hello@kactus.com||
Kactus||||partnerships@katus.com||
Kactus||||louis.bedel@kactus.com||
Koedia|Maxime|MEOUCHY||maxime.meouchy@koedia.com|+334 83 28 82 30|
Koedia|José|MAGRO|Othyssia Customer Support Coordinator|jose.magro@koedia.com|(+34) 603 769 524|
Lastminute||||carole.bimbaudleroy@lastminute.com||
Les Arcs / Paradiski|Mélanie|CALVET|Destination Manager|m.cavlet@lesarcs.com|06 16 40 05 15|
MountVacation|Dejan|ROMIH||dejan@mountvacation.com|+3860 59 07 98 22|
NABOO||||hello@naboo.app||
Oliver’s Travel|Alice|FULLER|Product Manager|alice@oliverstravels.com||
Oliver’s Travel|Mia|RASZEWSKI|Content and Product Assistant|mia@oliverstravels.com|+44 (0) 0333 888 0205|
OT Alpe d’Huez|Valérie|DE ROSA|Chargée Évènementiel|v.DeRosa@alpedhuez.com|06 27 48 24 75|
OT Alpe d’Huez|François|BADJILY|Directeur OT|f.Badjily@alpedhuez.com|+33 (0)6 81 81 40 21|
OT Val Thorens|Anne-Lyse|ROMAN|Responsable service accueil|aroman@valthorens.com|+33 (0)4 79 00 08 08|
OTA Insight|Antoine|CHOAIN|Business Development Manager|antoine@otainsight.com|+33 (0)7 63 33 10 44|
PeakRetreats|Melanie|||Mel@peakretreats.com||
Plum Guide|Laura|IGLESIAS|Head of Business Development|laura.iglesias@plumguide.com||
Priceline / Getaroom||||xisca.sanchez@priceline.com||
Roomcloud||||stefanoch@tecnes.com||
Rydoo (Goelett)||||Anna.Nowicka@goelett.com||
Scott Dunn|Jenny|JAMES|Ski Destination Manager / Senior Travel Consultant|jenny.james@scottdunn.com|+44 20 8682 5019|
Ski 4 Less Limited|Tony|LEECE|Director|tony.leece@ski4less.com|(+44) 0 1492 532752|
Ski Solutions|James|ELLIOT|Key Account Manager|james@skisolutions.com|(+44) 207 471 7721|
SkiMax Holidays|Mark|BROOKER|Product Manager|Mark@skimax.com.au|+61 2 92671655|
SkiMax Holidays|Casandra|FOISTER||casandra@skimax.com.au||
SkiNetworks|Morten|BRINKMANN||mbh@skinetworks.com||
SkiWeekends|Louise|GILIATT||louisegilliatt@skiweekends.com|0 23 8020 6971|
SKAPIT|Amy|PERRY|Product Manager|amy.perry@skapit.com|+44 (0)20 8877 8884|
Smartbox|Manon|CLAUDIO||manon.claudio@smartbox.com||
Sport & Découverte|Fanny|PATRON|Chargée de Partenariats|fanny.p@sport-decouverte.com|04 82 78 54 97|
STAIRWAY Management|Julien|PASQUET|Cluster Revenue Manager|jpasquet@stairway-management.com|+337 62 63 26 81|
Staycation||||julia.mary@staycation.co||
Staycation||||lola.pittion@staycation.co||
Staycation||||camille.mouret@staycation.co||
Staycation||||marie.courmont@staycation.co||
Staycation||||mathilde.brossier@staycation.co||
Staycation||||laurie@staycation.co||
Tignes Reservation|Nathalie|ROY|Responsable Adjointe Tignes Reservation|NRoy@tignes.net|+33 (0)4 79 40 03 03|
To the Blue Moon|Oliver|BENNETT|CEO|oliver@usebluemoon.com||
TravelFactory|Zasmina|TAFADAR||zasmina.tafadar@travelfactory.fr||
TTW Group|Gabriela|VOLPI|Operations Department|gabriela.volpi@ttwgroup.com|(+55) 11 2196 9360|
Verychic|Sophie|DOUILLET|Senior Area Sales Manager|sophie.douillet@verychic.com|+33 1 70 91 85 13|
Verychic|Augustin|ROUILLARD|Connectivity Assistant|augustin.rouillard@verychic.com|+331 70 98 87 99|
Verychic||||verychic@verychic.com||
Verychic||||arianna.vassallo@verychic.com||
Vertu Hotels and Resorts||||amandine.allaire@vertu-hospitality.com||
Ville de Nice|Kelian|DUBAS|Affaires Européennes, Rayonnement de la Ville et Attractivité du territoire|kelian.dubas@nicecotedazur.org|0497133631 ou 0612797798|
Ville de Nice|Magali|ALTOUNIAN|Adjointe au Maire de Nice, déléguée aux Affaires Européennes, au Rayonnement de la Ville ; conseillère métropolitaine déléguée aux affaires européennes|magali.altounian@ville-nice.fr|0497133228|
Voyage Privé|Perrine|DEMAUGRE|Global Buyer|pdemaugre@voyageprive.com|06 50 56 22 33|
Voyage Privé|Melissa|BOURRAGUE||mbourrague@voyageprive.com||
Voyage Privé|Marine|JURY||mjury@voyageprive.com||
Voyage Privé||||aszeferowicz@voyageprive.com||
VRBO|Dimitri|SOCRATOUS||dsocratous@expediagroup.com||
Webbeds||||partnersupport@webbeds.com||
Webbeds||||sophie.berassen@webbeds.com||
Webbeds||||Mayra.Ruiz@webbeds.com||
Webbeds||||laury.hervas@webbeds.com||
Weekendesk||||anae.vidaillac@weekendesk.fr||
Weekendesk||||emma.thuderoz@weekendesk.fr||
Weekendesk|Marie|HAUSTRATE|Contracting Manager|marie.haustrate@weekendesk.fr|(+33) 01 87 21 05 36|
WeSki|Weston|JASMIN|Head of Strategic Partnerships|weston@weski.com||`;
function contactsDb(){
  const cols = [{ id:'title', name:'Société', type:'title', w:200 }, { id:'c_pre', name:'Prénom', type:'text', w:120 }, { id:'c_nom', name:'Nom', type:'text', w:130 }, { id:'c_poste', name:'Poste', type:'text', w:240 },
    { id:'c_mail', name:'Mail', type:'email', w:260 }, { id:'c_tel', name:'Téléphone', type:'phone', w:170 }, { id:'c_cat', name:'Catégorie', type:'select', opts:[opt('ota', 'OTAs', 'blue'), opt('autre', 'Autre', 'gray')] }];
  const rows = CONTACTS.split('\n').map((l, i) => { const [soc, pre, nom, poste, mail, tel, cat] = l.split('|'); const v = { title:soc };
    if(pre) v.c_pre = pre; if(nom) v.c_nom = nom; if(poste) v.c_poste = poste; if(mail) v.c_mail = mail; if(tel) v.c_tel = tel; if(cat) v.c_cat = cat === 'OTAs' ? 'ota' : 'autre';
    return { id:'k' + (i + 1), v } });
  return { cols, rows, views:[{ id:'v1', name:'Tous les contacts', type:'table' }, { id:'v2', name:'Par société', type:'board', group:'c_cat', props:['c_pre', 'c_nom', 'c_mail'] }] };
}

/* ---------- Architecture tarifaire & conditions d'annulation (hôtel) ---------- */
const ARCHI = `BARSIT|Tarif du jour - Meilleur Tarif Disponible|site|//||J-3|
BARSITBB|Tarif du jour - PDJ inclus|site|+PDJ BARSIT||J-3|
BARSITNANR|Tarif du jour - Meilleur Tarif Disponible NANR|site|-5% BARSIT|J-8 à J-29|NANR|MAX 3
BARSITNANRBB|Tarif du jour - Non remboursable avec petit-déjeuner|site|-5% BARSIT + PDJ|J-8 à J-29|NANR|MAX 3
EARLY|Offre spéciale anticipée|site|-10% BARSIT|J+30|NANR|MAX 3
EARLYBB|Offre spéciale anticipée avec petit-déjeuner|site|-10% BARSIT + PDJ|J+30|NANR|MAX 3
LASTMIN|Offre spéciale de dernière minute|site|-10% BARSIT|J-2 et J-7|NANR|MAX 3
LASTMINBB|Offre spéciale de dernière minute avec petit-déjeuner|site|-10% BARSIT + PDJ|J-2 et J-7|NANR|MAX 3
SMART 3 NUITS|Offre 3 nuits et +|site|-10%||1ère nuit NANR|MIN 3
SMART 3 NUITS BB|Offre 3 nuits et + avec petit-déjeuner|site|-10% BARSIT + PDJ||1ère nuit NANR|MIN 3
WELCOMEBACK|HOTELBACK - Remise fidélité -10%|site|-10% BARSIT||J-3|
BARDIS|Meilleur tarif distributeurs - Chambre seule|ota|+15% BARSIT||J-5|Max 6
BARDISBB|Meilleur tarif distributeurs - PDJ inclus|ota|+15% BARSIT + PDJ||J-5|Max 6
BARDISNANR|Meilleur tarif distributeurs - Non annulable non remboursable|ota|+10% BARSIT|J-8|NANR|
BARDISBBNANR|Meilleur tarif distributeurs - Non remboursable avec petit-déjeuner|ota|+10% BARSIT + PDJ|J-8|NANR|
EGENCIA|EGENCIA - Chambre seule & TDS|ota|+15% + 5,53€ BARSIT||J-1|Max 6
EGENCIABB|EGENCIA - Petit-déjeuner & TDS inclus|ota|+15% +19,53€ BARSIT||J-1|Max 6`;
function archiDb(){
  const cols = [{ id:'title', name:'Abréviation', type:'title', w:170 }, { id:'c_nom', name:'Nom', type:'text', w:330 }, { id:'c_dist', name:'Distribution', type:'select', opts:[opt('site', 'Site en direct', 'blue'), opt('ota', 'OTAs', 'orange')] },
    { id:'c_pct', name:'%', type:'text', w:180 }, { id:'c_resa', name:'Conditions de réservation', type:'text', w:170 }, { id:'c_ann', name:'Conditions d’annulation', type:'text', w:160 }, { id:'c_stay', name:'MinStay - MaxStay', type:'text', w:130 }, { id:'c_com', name:'Commentaires', type:'text', w:200 }];
  const rows = ARCHI.split('\n').map((l, i) => { const [ab, nom, d, pct, resa, ann, stay] = l.split('|'); const v = { title:ab, c_nom:nom, c_dist:d }; if(pct) v.c_pct = pct; if(resa) v.c_resa = resa; if(ann) v.c_ann = ann; if(stay) v.c_stay = stay; return { id:'a' + (i + 1), v } });
  return { cols, rows, views:[{ id:'v1', name:'Toute l’architecture', type:'table' }, { id:'v2', name:'Par canal', type:'board', group:'c_dist', props:['c_nom', 'c_pct', 'c_ann'] }] };
}

/* ---------- Modèles d'onboarding (Lewys - Support technique) ---------- */
const TPL_HOTEL = `## Procédure
[ ] Demander connectivité RMS
[ ] Attente infos onboarding (Vincent)
[ ] Choix de la nouvelle architecture (à enregistrer dans le dossier hôtel)
[ ] Mail hôtel : onboarding
[ ] Paramétrage PMS
[ ] Paramétrage CM
[ ] Paramétrage OTAs BKG/EXP/existants
[ ] Vérification post mise en place : tarifs, affichage côté client
[ ] Mail hôtel : finalisation des paramétrages, en ligne
## Infos onboarding
[ ] Écosystème
[ ] Identifiants
[ ] Template onboarding information
[ ] Infos légales
[ ] Procuration
[ ] Budget
[ ] Résultats N-1 et N-2
[ ] Passerelle de paiement ?
[ ] Ajout des infos dans la fiche hôtel (Espace LEWYS › Hôtels)
## Paramétrage PMS
[ ] Catégories : configuration, photos, description
[ ] Architecture tarifaire
[ ] Conditions d’annulation
[ ] Conditions de réservation (fenêtre early, lastmin, …)
[ ] Règles de calcul
[ ] Min. et Max. stay
[ ] Extras
[ ] Ventilation produits
[ ] Mailing
[ ] Taxe de séjour
[ ] Connectivité CM & RMS
## Paramétrage CM
[ ] Infos compte
[ ] Catégories de chambre
[ ] Extras
[ ] Option Repas
[ ] Taxes
[ ] Architecture tarifaire
[ ] Conditions d’annulation
[ ] Conditions de vente
[ ] Groupe de canaux
[ ] Moteur de réservation
[ ] Connectivité PMS & OTAs
[ ] Classe de canaux & règles de tarification
## Paramétrage OTAs
[ ] Catégories
[ ] MAJ des annonces : photos, description, caractéristiques
[ ] MAJ des infos établissements
[ ] Architecture tarifaire
[ ] Conditions d’annulation
[ ] Tarification par occupation
[ ] Taxe de séjour
[ ] Promotions / Offre membre / offre preferred member`;
const TPL_RMS = `## Informer les développeurs
[ ] PMS / CM à connecter
[ ] Donner les accès
[ ] Noms des catégories de chambre & allotement
[ ] Type d’établissement
[ ] Tension de marché
[ ] Tarif et chambre de référence
[ ] Si non connecté : faire matrice import RMS
## Vérifier paramétrage
[ ] Vérifier catégories
[ ] Vérifier tension & types d’établissement
[ ] Vérifier tarif & chambre de référence
[ ] Ajouts gaps tarifaires entre catégories + tarif minimum
[ ] Prix min et max
[ ] Ajouts des concurrents
[ ] Loading des tarifs
[ ] Test / vérification avec PMS
[ ] Stats N-1 et N-2 à loader`;
const TPL_OTAS = `## Procédure
[ ] Mailing onboarding avec les différents OTAs à connecter
[ ] Mailing distributeurs (modèle : Templates › Mail - Distributeur demande partenariat)
[ ] Si package : demande de package au RM
[ ] Réaliser la connectivité avec les distributeurs
[ ] Demander accès & lien extranet
[ ] Passation mail au RM chargé de compte
[ ] MAJ de la fiche hôtel : accès + en ligne + méthode de paiement
[ ] Demander mise en ligne à l’OTA
## OTAs principaux
[ ] Expedia / Egencia - CLASSE CANAL OTA MARKUP
[ ] Booking - CLASSE CANAL OTA MARKUP
[ ] Airbnb hotels / Airbnb
[ ] Trip - CLASSE CANAL OTA MARKUP
[ ] RHN
[ ] Emerging Travel - CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] Infinite
[ ] eDreams - CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] Lastminute - NET + CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] Djoca Travel
## OTAs secondaires
[ ] Didatravel - CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] Goelett
[ ] Miki
[ ] Go Global - CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] G2 Travel
[ ] W2M
[ ] HotelBeds
[ ] Webbeds
[ ] Maeva
[ ] HRS
[ ] Michelin
[ ] HotelSpecials
## OTAs loisirs / spécifiques (à définir par le RM)
[ ] Smartbox - CLASSE CANAL PACKAGE + mapping tarif BB
[ ] Outspot
[ ] Weekendesk - CLASSE CANAL PACKAGE + mapping tarif BB ou RO (à voir avec Weekendesk)
[ ] Wonderbox
[ ] Staycation - CLASSE CANAL PACKAGE + mapping tarif BB
[ ] Thalasseo
[ ] Spaprestige / Spa de France
[ ] Thalasso N°1
[ ] Greengo
[ ] Verychic
[ ] Voyage privé - CLASSE CANAL 2 PAX (fermer 3 et +)
[ ] Sport & découverte`;

/* ---------- Modèles de mails (Template - Onboarding & paramétrages) ---------- */
const MAIL_ONBOARDING = `Bonjour [Prénom],
J’espère que vous allez bien.
Vous trouverez ci-dessous un point détaillé des actions que nous allons mettre en place pour l’hôtel [Hôtel].
---
### 1. Refonte complète de l’architecture tarifaire
Objectif : capter l’ensemble de la demande existante en adaptant précisément l’offre à chaque comportement d’achat.
Une refonte intégrale de l’architecture tarifaire sera menée. L’objectif sera de passer d’une logique simplifiée (peu segmentée) à une logique avancée permettant de maximiser la conversion et la valeur de chaque réservation.
**Segmentation fine de la demande**
Nous mettrons en place une diversité de types de tarifs : flexible, non-remboursable, packages spécifiques (séjour prolongé, offres week-end, promotions ponctuelles).
Chaque type de tarif répondra à un comportement client précis :
- Tarifs flexibles : rassureront les clients qui veulent sécurité et souplesse dans leurs réservations.
- Tarifs non-remboursables : capteront la clientèle sensible au prix et permettront de sécuriser le revenu à l’avance : lastminute, early…
- Packages et offres promotionnelles : cibleront des clients spécifiques (offre spa, offre romantique, courts séjours, offres saisonnières).
- Tarifs fidélité [CODE]10 : seront intégrés dans les mails d’après-séjour clients ; ils cibleront les clients souhaitant revenir séjourner ou les clients appelant la réception afin de demander une remise pour séjour régulier.
Les conditions de réservation et de fermeture des tarifs seront calibrées pour optimiser la conversion tout en protégeant le chiffre d’affaires.
- LASTMINUTE : ouverture -10% entre 5 et 9 jours avant arrivée
- EARLY : ouverture -10% à 35 jours et + avant arrivée
- NANR basique : ouverture -5% entre 10 et 35 jours avant arrivée
- Fermeture des tarifs NANR ci-dessus 2 nuits lorsque le client recherche 3 nuits et + afin de garder une lisibilité sur le moteur de réservation.
Impact attendu : meilleure adéquation offre / client, augmentation du remplissage, protection du prix moyen.
**Tarification cohérente et harmonisée sur tous les canaux**
Les tarifs seront déployés et synchronisés sur toutes les plateformes : site direct, OTA, grossistes.
Chaque canal bénéficiera d’une architecture claire, cohérente et attractive, permettant de :
- Éviter les incohérences de prix ou de produits
- Maintenir la confiance client
- Faciliter la comparaison et la décision d’achat
Les promotions seront calibrées pour valoriser les réservations directes tout en restant compétitives sur les OTA.
Impact attendu : confiance client renforcée, meilleure conversion, base saine pour piloter le revenue management.
**Valorisation du produit par le pricing**
- Les tarifs seront ajustés pour mettre en avant les nuits à forte valeur et les séjours plus longs, sans sacrifier le remplissage.
- Les packages et promotions ponctuelles permettront de stimuler la demande sur les périodes creuses, sans dégrader la valeur perçue du produit.
- Les tarifs seront conçus pour répondre à tous les segments clients, du voyageur leisure au client business, tout en maintenant un prix moyen optimisé.
Impact attendu : maximisation de la valeur par réservation, meilleure occupation sur toutes les périodes, protection du chiffre d’affaires.
**Préparation et structure pour le Revenue Management**
L’architecture tarifaire constituera le socle indispensable pour la tarification dynamique (point 2).
Chaque catégorie et type de tarif sera paramétré pour permettre :
- Ajustements quotidiens automatisés
- Application du yield management
- Pilotage stratégique des promotions et packages
Cette structure offrira une flexibilité totale pour réagir rapidement à la demande et aux événements imprévus.
Impact attendu : base robuste pour la stratégie RM, meilleure visibilité sur la performance future, contrôle total sur les revenus.
---
### 2. Mise en place d’une tarification dynamique avancée
Une stratégie de tarification dynamique avancée sera mise en place. L’objectif est clair : maximiser le revenu généré par chaque nuit disponible (RevPAR) tout en ajustant finement les prix selon la demande réelle et les comportements clients.
Grâce à cette approche, la tarification deviendra un levier stratégique capable de combiner volume et valeur, avec une gestion adaptée des périodes creuses comme des périodes à forte demande.
**Ajustements tarifaires automatisés et quotidiens**
Les prix seront ajustés et analysés grâce au suivi de notre RMS, en fonction de :
- La demande réelle constatée (pickup)
- Le rythme de réservation
- Le positionnement concurrentiel
- Les tendances de marché et événements locaux
Les tarifs flexibles et non-remboursables seront pilotés selon les comportements clients, avec des règles différentes selon la période de réservation.
Impact attendu :
- Maximisation du prix moyen sur les périodes de forte demande
- Réduction des ventes sous-valorisées
- Optimisation du RevPAR global
- Protection des périodes à fort potentiel
Les dates stratégiques (week-ends, vacances, événements locaux) seront protégées contre les ventes prématurées à bas prix.
Nous ajusterons les tarifs en fonction de l’évolution du remplissage et de la demande prévisionnelle.
Les offres seront optimisées pour capter la valeur maximale sans perdre de clients.
Impact attendu :
- Optimisation du chiffre d’affaires sur les périodes clés
- Meilleure valorisation de l’inventaire
- Limitation des ventes à prix trop bas sur les dates à forte contribution
**Repositionnement progressif grâce au yield management**
Les tarifs seront ajustés de manière dynamique, à la hausse ou à la baisse, selon le comportement réel du marché et les opportunités de remplissage.
Nous utiliserons le yield management pour :
- Récompenser la forte demande avec des hausses de prix ciblées
- Stimuler la demande sur les périodes creuses avec des ajustements temporaires à la baisse
- Maintenir un équilibre entre volume et valeur
Impact attendu :
- Réduction des chambres invendues
- Maintien du prix moyen tout au long de l’année
- Capacité à s’adapter aux fluctuations saisonnières et aux comportements clients
**Activation du levier final de performance**
Grâce à l’ensemble des actions menées sur :
- La distribution (visibilité multi-canaux)
- Le moteur de réservation et le funnel de conversion
- L’architecture tarifaire et les packages
La tarification deviendra le levier final pour surperformer, en ajustant en continu le mix prix / volume.
Impact attendu :
- Amélioration simultanée du taux de remplissage et du prix moyen
- Montée en puissance progressive
- Capacité à atteindre le chiffre d’affaires cible tout en optimisant la rentabilité
---
### 3. Stratégie commerciale
Objectif : piloter activement la demande et orienter les ventes vers les canaux les plus rentables.
**Différenciation directe vs OTA**
Nous mettrons en place un écart tarifaire moyen de +15% sur les OTA :
- Pour encourager les clients à réserver en direct via le site web ou le moteur de réservation de l’hôtel
- Pour réduire les coûts de commission et augmenter la marge nette
Des avantages exclusifs en direct seront valorisés :
- Offres remisées
- Promotions ciblées
Une surveillance continue sera assurée pour garantir la cohérence des prix entre canaux et éviter la cannibalisation des ventes.
Impact attendu : augmentation du revenu direct, meilleure fidélisation client, protection du prix moyen.
**Gestion des promotions de manière ciblée**
Les promotions seront planifiées uniquement sur les périodes creuses ou en basse saison :
- Pour stimuler la demande sans dégrader la valeur perçue du produit
- Pour remonter algorithmiquement et compenser les notes un peu plus basses sur les OTAs
Un contrôle strict des niveaux de remise sera appliqué afin d’éviter toute promotion excessive qui diminuerait le prix moyen.
Impact attendu : meilleure occupation sur les périodes à faible demande tout en préservant la rentabilité.
**Pilotage saisonnier (TO & PM)**
- Basse saison : priorité au remplissage, activation de promotions ciblées et de packages attractifs.
- Haute saison et événements : priorité au prix moyen, ajustement dynamique des tarifs selon la demande et la concurrence.
Un arbitrage constant entre volume et valeur sera assuré grâce à un suivi hebdomadaire des performances pour ajuster la stratégie commerciale en temps réel.
Impact attendu : optimisation continue du chiffre d’affaires, meilleure maîtrise du mix volume / prix.
**Mise en place d’indicateurs de performance et suivi actif**
Nous procéderons à une analyse quotidienne des performances par canal et par type de clientèle.
Des ajustements rapides seront opérés pour :
- Maximiser le revenu sur les dates à fort potentiel
- Accélérer les ventes en périodes creuses
- Maintenir un positionnement tarifaire optimal
Le panier moyen, le taux de conversion et le gap entre direct et OTA feront l’objet d’un suivi régulier.
Impact attendu : prise de décision basée sur les données, réactivité maximale, optimisation continue des revenus.
---
### 4. Distribution – Déploiement massif et structuré
Objectif : maximiser la visibilité, diversifier les sources de revenus et sécuriser le chiffre d’affaires.
Un travail très important sera réalisé sur la distribution avec l’intégration, l’optimisation et la négociation de nombreux partenaires.
Distributeurs actifs ou en cours de déploiement :
- Booking
- Expedia
- Egencia
- W2M
- Wonderbox
- Staycation
- Trip
- Verychic
- Weekendesk
- Djoca Travel
- RHN
- Smartbox
- Airbnb
- Sport découverte
- Emerging Travel
- Miki Travel
- G2 Travel
- Go Global
- Goelett
- Infinite
- Edreams
- Michelin Hotels via TABLET HOTELS
- Thalasseo
*(récapitulatif paiements OTAs en pièce jointe)*
Les OTAs listés ci-dessus sont soumis à validation des plateformes avant distribution, certains ne souhaitant pas distribuer des destinations peu productives en termes de réservations. L’objectif est également de faire évoluer les distributeurs selon le marché et les nouveaux apporteurs performants.
**Diversification et sécurisation des revenus**
La présence sur plusieurs OTA et grossistes permettra de réduire fortement la dépendance à Booking et Expedia.
La multiplication des canaux permettra de répartir le risque commercial, garantissant des revenus plus stables même en cas de fluctuation de la demande sur un canal.
Les plateformes de coffrets cadeaux (Smartbox, Wonderbox, Weekendesk) et loisirs permettront de lisser la demande sur les périodes creuses, augmentant ainsi le taux d’occupation annuel.
En PJ le récapitulatif des méthodes de paiement.
Impact attendu : stabilité du chiffre d’affaires, réduction de l’effet de saisonnalité, meilleure capacité à absorber les variations du marché.
**Optimisation de la visibilité et du positionnement**
Chaque fiche sera retravaillée pour maximiser le score de visibilité et le référencement interne des plateformes.
Les offres et packages seront valorisés pour la clientèle cible de chaque canal.
Les prix seront cohérents et compétitifs, tout en protégeant le chiffre d’affaires et le prix moyen.
Les promotions seront utilisées de manière ciblée, uniquement pour stimuler la demande sur des périodes spécifiques, afin d’éviter de dégrader la valeur perçue.
Impact attendu : meilleure conversion, remplissage plus rapide, augmentation du chiffre d’affaires par réservation.
---
### 5. Paramétrage & écosystème technique
Depuis la reprise en gestion, un travail de paramétrage sera réalisé :
**[PMS] :**
- Tarifs fluctuants et optimisés : fin des saisonnalités rigides, optimisation du yield et adaptation aux comportements clients.
- Optimisation des catégories : toutes les catégories disponibles dans l’hôtel seront paramétrées pour garantir une offre complète.
- Ventilation des tarifs améliorée : les tarifs seront correctement ventilés pour éviter toute dilution du chiffre d’affaires.
- Optimisation de l’architecture tarifaire : lisibilité renforcée, hiérarchisation claire et tarification optimisée pour la conversion OTAs.
Impact attendu : meilleure valorisation de chaque chambre et gain direct sur la rentabilité globale.
**D-Edge (recommandé) :**
- Architecture tarifaire : lisibilité renforcée, hiérarchisation claire et tarification optimisée pour la conversion OTAs.
- Optimisation du mapping vers les distributeurs : chaque tarif sera correctement mappé vers l’ensemble des OTAs les plus performants : loisirs, corpos, grossistes, agences…
- Paramétrage du moteur de réservation : conversion et référencement web optimisé.
- Free google link & metasearch : référencement optimisé du moteur de réservation, pour favoriser la vente en direct.
Impact attendu : taux de conversion augmenté, meilleure expérience client et valorisation optimale des chambres.
**Optimisation des OTA et distributeurs**
- Contenus améliorés : photos retravaillées, descriptions détaillées, équipements valorisés.
- Score et visibilité optimisés : chaque fiche sera configurée pour maximiser le référencement sur les OTAs.
- Architecture tarifaire alignée : les prix affichés sur chaque plateforme seront cohérents et logiques, avec priorité à la rentabilité.
Impact attendu : augmentation de la visibilité, meilleure conversion et maîtrise des revenus indirects.
Pour terminer, voici comment procéder pour toute demande d’assistance / question :
- Envoyez un mail à yield@lewys.fr afin que toute l’équipe reçoive votre demande ;
- [RM référent] sera votre contact référent et revenue manager de votre stratégie quotidienne : yield, tarifs, packages, etc. ;
- Je traiterai vos demandes techniques : paramétrages, connectivités, problèmes de synchronisation, etc. ;
- Vincent Soulier s’occupera de toutes vos demandes commerciales & contractuelles.
Nous restons bien entendu à votre disposition pour échanger en détail sur ces éléments.
Cordialement,`;
const MAIL_PARTENARIAT = `Bonjour,
Je souhaite commercialiser un nouvel établissement sur votre plateforme :
- [Nom de l’hôtel] - [Ville]
- [Nombre] chambres
- Hôtel [x] étoiles
- [Point fort : spa privatif, piscine…]
- Channel Manager : [D-Edge…]
Vous trouverez en pièce jointe un document avec les informations relatives à l’établissement ainsi qu’un lien SwissTransfer avec les photos de ce dernier et des chambres.
---
Pouvons-nous avancer sur la commercialisation de l’établissement ? Pourriez-vous aussi, s’il vous plaît, nous envoyer, une fois la connexion établie, les accès extranets pour Lewys ainsi que pour les équipes opérationnelles ?
Je vous remercie par avance pour votre retour et je vous souhaite une très belle journée !
Bien cordialement,
---
### Mails distributeurs
"Ewan Reynolds" ewan.reynolds@trip.com; "Sonja Cartier | Rez:Online Hotel Network OHG" s.cartier@r-h-n.com; "Anne Lorieau" anne.lorieau@w2m.com; "Assistance DJOCATRAVEL" ak@djocatravel.com; "Solène CLEQUIN" solene.clequin@gekko-holding.com; "Agata Lesniarek" agata.lesniarek@goelett.com; "Christelle Nadraoui" christelle.nadraoui@weekendesk.fr; "Chloe Bouquin" chloe.bouquin@smartbox.com; "Elodie LAO" elodie.lao@wonderbox.com; "Fanny Patron" fanny.p@sport-decouverte.com; "Hela Ferchichi" hela.ferchichi@g2-travel.com; doris.bogatzky@maeva.com; "Stephanie Tan" stephanie.tan@goglobal.travel; "Laurence Dobbels" l.dobbels@group-miki.com`;
const TARIFS_ANNULATION = `### Configuration TARIFS
**Flex J-2 :**
Annulation gratuite jusqu’à J-2 avant arrivée. Au-delà, 100% de la réservation vous sera facturé.
Free cancellation up to two days before arrival. After that, you will be charged 100% of the booking.
**Flex J-3 :**
Annulation gratuite jusqu’à J-3 avant arrivée. Au-delà, 100% de la réservation vous sera facturé.
Free cancellation up to three days before arrival. After that, you will be charged 100% of the booking.
**NANR :**
Réservation non annulable non remboursable. 100% de la réservation est facturé.
This reservation is non-cancellable and non-refundable. 100% of the reservation amount will be charged.`;
const MAIL_MISE_EN_LIGNE = `Bonjour [Prénom],
Nous avons le plaisir de vous informer que les paramétrages techniques de votre établissement sont finalisés et en ligne. Votre nouvelle architecture tarifaire est désormais active.
Rappel des tarifs et conditions :
- Flexible : tarif de référence, annulable selon les conditions en vigueur.
- Non remboursable (NANR) : -5 %, ouvert entre 10 et 35 jours avant l’arrivée.
- Early Booking : -10 %, ouvert à 35 jours et plus avant l’arrivée.
- Last Minute : -10 %, ouvert entre 5 et 9 jours avant l’arrivée.
- Les tarifs Early, Last Minute et NANR sont prépayés, non modifiables et non remboursables.
- Code fidélité : -10 %, envoyé dans les e-mails post-séjour et transmissible par la réception aux clients réguliers.
- Les tarifs OTA sont positionnés en moyenne à +15 % par rapport au direct.
- Les prix sont ajustés quotidiennement selon la demande via notre RMS.
Distribution :
Nous avons débuté le déploiement de vos canaux de distribution. Certaines plateformes validant les établissements au cas par cas, les mises en ligne se feront progressivement. Nous vous préviendrons par e-mail à chaque activation d’un nouveau distributeur, avec ses modalités de paiement.
Pour le détail complet de la stratégie, des conditions et de l’organisation, nous vous invitons à vous référer au mail « Onboarding - Lewys ».
Merci de partager ces informations avec vos équipes de réception et de nous signaler toute anomalie (prix, disponibilités, réservation mal intégrée) à yield@lewys.fr.
Nous restons à votre disposition.
Cordialement,`;
const MAIL_SWITCH_CM = `**Switch channel manager :**
Bonjour,
Je vous informe qu’aujourd’hui nous avons connecté le channel manager DEDGE, et que nous procédons à la bascule de Booking et Expedia sur DEDGE (en quittant Reservit).
Un point de vigilance à avoir en tête suite à ce changement : pour toutes les réservations prises avant le [date] via Booking ou Expedia, et qui restent encore actives, une annulation ou une modification ne se répercutera pas automatiquement dans le PMS.
Cela s’explique simplement : ces réservations avaient été créées lorsque Booking était encore connecté à Reservit. Depuis la bascule, Booking est connecté à DEDGE, qui ne reconnaît pas ces anciennes réservations. En cas d’annulation, Booking ne pourra donc pas transmettre l’information correctement à DEDGE.
Concrètement, si cela se produit, vous recevrez bien un mail d’annulation de la part de DEDGE, mais celui-ci sera vide ou incomplet, puisque DEDGE ne connaît pas la réservation d’origine. Dans ce cas, il faudra aller vérifier directement sur l’extranet Booking ou Expedia pour identifier la réservation concernée, puis effectuer l’annulation ou la modification manuellement dans le PMS.
Bonne nouvelle : il ne devrait rester que très peu de réservations dans ce cas de figure, le stock se résorbant naturellement au fil du temps.
En dehors de ces cas précis, je vous confirme que toutes les intégrations (annulations, modifications, nouvelles réservations) sont désormais automatisées avec DEDGE. Il convient simplement de rester attentif à ces quelques réservations résiduelles antérieures au [date].
N’hésitez pas à revenir vers moi si vous avez la moindre question.`;
const MAIL_DEDGE_BW = `Bonjour l’équipe,
J’espère que vous allez bien.
Pour votre information, l’hôtel est désormais connecté à D-EDGE.
Voici votre compte :
- ID : [identifiant]
- MDP : un lien vous a été envoyé pour créer votre mot de passe
- Lien extranet : https://login.availpro.com/fr
- DEDGE va vous contacter pour vous proposer une formation concernant l’outil. Celle-ci vous permettra de prendre en main le logiciel pour principalement utiliser les outils du quotidien : réservations et CB clients.
- Pour voir les CB clients, nous avons demandé au support DEDGE de vous ajouter le « card vault », c’est-à-dire le coffre-fort CB. Pour votre première connexion, vous devrez créer un mot de passe. Merci par avance de bien vouloir le garder précieusement.
Voici ci-dessous les infos complémentaires concernant DEDGE pour l’architecture tarifaire, afin de mieux comprendre la stratégie adoptée.
**Objectif** : capter l’ensemble de la demande existante en adaptant précisément l’offre à chaque comportement d’achat, et éviter les commissions BW.
**Segmentation fine de la demande**
Nous mettrons en place une diversité de types de tarifs : flexible, non-remboursable, packages spécifiques (séjour prolongé, offres week-end, promotions ponctuelles).
Chaque type de tarif répondra à un comportement client précis :
- Tarifs flexibles : rassureront les clients qui veulent sécurité et souplesse dans leurs réservations.
- Tarifs non-remboursables : capteront la clientèle sensible au prix et permettront de sécuriser le revenu à l’avance : lastminute, early…
- Packages et offres promotionnelles : cibleront des clients spécifiques (courts séjours, offres saisonnières).
Les conditions de réservation et de fermeture des tarifs seront calibrées pour optimiser la conversion tout en protégeant le chiffre d’affaires.
- LASTMINUTE : ouverture -10% entre 5 et 9 jours avant arrivée
- EARLY : ouverture -10% à 35 jours et + avant arrivée
- NANR basique : ouverture -5% entre 10 et 35 jours avant arrivée
- Fermeture des tarifs NANR ci-dessus 2 nuits lorsque le client recherche 3 nuits et + afin de garder une lisibilité sur le moteur de réservation.
Pour les tarifs en direct via le moteur : garantie CB débitable manuellement dès la réservation effectuée / vérification CB selon vos habitudes.
Pour les tarifs OTAs (tous ceux ne pouvant passer par la centrale Best Western) : VCC pour la plupart, virement / paiement sur place possible dans certains cas, que nous vous préciserons. Nous vous ferons un récapitulatif des OTAs ainsi que de leur moyen de paiement.
**Quelles sont les prochaines étapes :**
Moteur de réservation : [lien du moteur] ; celui-ci va être mis en ligne sous peu sur votre site web pour recevoir des réservations directes.
Distribution : nous débutons le développement de votre distribution via DEDGE. Nous reviendrons vers vous une fois les distributeurs connectés, avec accès, leur utilité et méthode de paiement.
Pour toute demande, merci de contacter yield@lewys.fr
Nous restons disponibles si besoin,
Cordialement,`;
/* ---------- Activation OTAs ---------- */
const OTA_WONDERBOX = `Bonjour à toute l’équipe du [Hôtel],
J’espère que vous allez bien. Je vous informe que le distributeur Wonderbox a été connecté à l’établissement. **Un email vous a été envoyé plus tôt dans le mois pour que vous puissiez créer votre compte et accéder à l’extranet.**
*Modalités de paiement client :* les clients vous contactent et vous transmettent un bon cadeau à entrer sur votre extranet Wonderbox, pour le valider.
*Modalités de paiement Wonderbox pour l’hôtel :* virement
Pour toute demande nous restons entièrement disponibles au mail yield@lewys.fr.
Excellente soirée,
Cordialement,`;
const OTA_SMARTBOX = `Bonjour,
J’espère que vous allez bien.
Je vous informe que je viens de connecter l’hôtel à Smartbox.
- Accès à l’extranet : les accès à votre compte vous ont été envoyés par e-mail. Lors de votre première connexion, il vous suffira de réinitialiser le mot de passe.
- Réservations : l’hôtel est en connectivité avec votre channel manager. Vos chambres sont donc réservables en ligne et les disponibilités sont bloquées automatiquement à chaque réservation, sans action de votre part.
- Paiement : un virement automatique vous est envoyé tous les 30 jours. Vous retrouverez également les factures sur votre extranet, les 15 et 30 de chaque mois.
Je reste à disposition si besoin et vous souhaite une très bonne journée !`;
const OTA_DJOCA = `Bonjour à toute l’équipe du [Hôtel],
J’espère que vous allez bien.
Je vous informe que le distributeur Djoca Travel a été connecté à l’établissement. Vous trouverez ci-dessous les identifiants pour accéder à leur extranet, si vous souhaitez y accéder pour voir vos différentes réservations provenant de ce distributeur. **Il vous suffit de vous y connecter une fois avec les identifiants communiqués pour confirmer la création de votre compte et de vous reconnecter via le lien qui vous sera envoyé.**
Djoca Travel est une centrale hôtelière B2B membre du réseau Manor. Elle distribue en corporate via les SBT (Amadeus, Concur, KDS, Traveldoo) auprès de grands comptes publics et privés, ainsi qu’en loisirs via des agences et TO, notamment auprès d’une clientèle étrangère. La commission sur chaque réservation est à hauteur de 15%. Le paiement s’effectue via VCC.
Concernant les tarifs qu’on envoie, ce sont les mêmes que les tarifs des distributeurs classiques en Flex et en NANR (BARDIS, BARDISBB, BARDISDP, BARDISNANR, BARDISBBNANR, BARDISDPNANR). Vous pouvez d’ailleurs voir lesquels sont connectés depuis l’extranet ainsi que lorsqu’ils sont ouverts/fermés.`;
const OTA_EMERGING = `Bonjour à l’équipe du [Hôtel],
J’espère que vous allez bien.
Je vous informe que je viens de connecter l’hôtel à Emerging Travel. Vous avez normalement dû recevoir un e-mail pour accéder à l’extranet.
Pour information : Emerging Travel est un distributeur en ligne qui vend vos chambres via deux canaux :
1. *RateHawk (B2B)* : un bedbank qui revend vos chambres en tarif net à plus de 25 000 agences de voyage, TMC et tour-opérateurs. Cela vous amène une clientèle loisirs et affaires réservée par des professionnels.
2. *ZenHotels (B2C)* : une OTA pour les voyageurs individuels.
Cela apporte de la visibilité sur plus de 180 marchés émetteurs, dont certains sont peu couverts par Booking ou Expedia (CEI, Moyen-Orient notamment).
- Au niveau de l’architecture tarifaire, nous utilisons la même que celle des autres distributeurs, à savoir les BARDIS en RO, BB, HB en Flex et NANR.
- Pour le moyen de paiement, ce dernier fonctionne en VCC. Je vous joins ci-dessous les informations importantes transmises par le distributeur :
> 1) Centre d’aide de notre extranet (https://help.extranet.emergingtravel.com/en/) : vous y trouverez des réponses à toutes vos questions concernant l’extranet.
> 2) Paramètres VCC : pour les réservations non remboursables, les informations relatives au VCC seront disponibles sur l’extranet **le jour même de la réservation** ; pour les réservations remboursables, elles seront disponibles **un jour avant l’arrivée**.
> **Il est important de débiter le paiement avant la fin du mois au cours duquel le client quitte l’établissement.** Par exemple, si la réservation couvre la période du 20 au 23 octobre, le paiement par carte de crédit virtuelle doit être prélevé avant le 31 octobre.
> 3) Nos coordonnées : questions générales hotels@emergingtravel.com · VCC et paiements vcc.support@emergingtravel.com · assistance hôtelière +33-9-70-01-97-63 · WhatsApp +13022445646
Je reste à disposition si besoin et vous souhaite une très bonne journée !
Bien à vous,`;
const OTA_INFINITE = `Bonjour à l’équipe du [Hôtel],
J’espère que vous allez bien.
Nous avons déployé un nouveau distributeur : https://infinitehotel.com/vous-etes-un-hotel/
Je viens donc de créer l’accès pour vous :
- **Identifiant :** [identifiant]
- **Adresse mail associée au compte :** [mail de l’hôtel]
- **Lien de connexion :** https://extranet.infinitehotel.com/index.htm
Pour la première connexion, vous devrez renseigner son identifiant puis cliquer sur « Mot de passe oublié » afin de générer un e-mail de réinitialisation.
Comment cela fonctionne ?
- Canal / OTA : Infinite
- Présentation & cible : grossiste hôtelier français 100 % B2B
- Statut : Connecté - Type de tarif : NANR / Flexible
- Mode de paiement : VCC du distributeur. Quand débiter ? Check-in ou check-out selon le distributeur
- Taxe de séjour : au départ du client
- Paiement de la commission : débiteur à la source - pas d’action
- Contact OTAs : contact@infinitehotel.com
- Notes : NANR encaissable dans tous les cas
À votre disposition pour tout complément d’information,
Sincèrement,`;

/* ---------- Ressources & administratif ---------- */
const SPECIFICITES = `## Best Western
[ ] Restrictions possibles sur la centrale BW seulement via groupes tarifaires, tarifs seuls impossibles
## CM D-EDGE
[ ] EMERGING / DIDATRAVEL / EDREAMS / OLYMPIA / INFINITE / GOGLOBAL / SMARTBOX : tarif envoyé pour 1 PAX, à envoyer toujours pour max pax → ajouter supplément seconde personne dans règle de tarification & fermer 3 personnes & + en BB et DP
## À compléter
Ajoutez ici toute particularité d’un hôtel, d’un PMS ou d’un channel manager à connaître avant d’intervenir.`;
const ASTREINTE = `! 📣 Liste des adresses à mettre en copie en cas d’astreinte (à jour du 21/11/2026).
- Réception Kyriad Arpajon : arpajon@kyriaddirect.fr
- Le Moulin de Mitou : contact@lemoulindemitou.fr
- Hôtel France Louvre : hotel@francelouvre.com
- Hôtel La Côte Océane : info.lacoteoceane@gmail.com
- Benjamin Ricque : br@apchotels.com
- Sure Hôtel - Direction : direction@surehotelreims.fr
- BW IDF : contact@bwidf.com
- Direction Hôtel Côte des Sables : direction@hotel-cotedessables.com
- Germain De Lajartre : germain.delajartre@immovation.cc
- Pavillon des Millésimes : nathalie.hervieux@pavillon-des-millesimes.fr
- Closerie des Arts : info@closeriedesarts.com
- Hôtel Ligaro : contact@hotel-ligaro.com
- Première Conciergerie : office@premiere-conciergerie.com
- Maintenance et Logistique Linge - Première Conciergerie : maintenance@premiere-conciergerie.com
- Première Conciergerie : rc@premiere-conciergerie.com
- Hôtel Bahia : contact@hotelbahia06.fr
- sastiki06@gmail.com
- Hôtel L’Empreinte : contact@lempreinte-hotel.com
- Lion d’Or : liondor@brithotel.fr
- Hôtel des Châteaux : info@hoteldeschateaux.com
- Ginkgo : reservation@hotelginkgo.com
- thomas.debiard@immovation.cc
- Come Inn : philippe.artault@hotel-comeinn.com
- H1755@accor.com
- Le Mercator : elsa.lebreton@lemercator.fr
- claudine.diby@immovation.cc
- Les Terrasses de Saumur : contact@lesterrassesdesaumur.fr
- maiwenn.drevillon@immovation.cc
- Pauline.breard@immovation.cc
- Geoffrey.camart@immovation.cc
- baptiste.huveline@immovation.cc
- Brit Hôtel Argentan : argentan@brithotel.fr
- Fleur de Lune : reception@st-barth-fleurdelune.com
- julie.santana@accor.com
- BW Auray Le Loch : info@aurayleloch.com
### Liste prête à copier
arpajon@kyriaddirect.fr, contact@lemoulindemitou.fr, hotel@francelouvre.com, info.lacoteoceane@gmail.com, br@apchotels.com, direction@surehotelreims.fr, contact@bwidf.com, direction@hotel-cotedessables.com, germain.delajartre@immovation.cc, nathalie.hervieux@pavillon-des-millesimes.fr, info@closeriedesarts.com, contact@hotel-ligaro.com, office@premiere-conciergerie.com, maintenance@premiere-conciergerie.com, rc@premiere-conciergerie.com, contact@hotelbahia06.fr, sastiki06@gmail.com, contact@lempreinte-hotel.com, liondor@brithotel.fr, info@hoteldeschateaux.com, reservation@hotelginkgo.com, thomas.debiard@immovation.cc, philippe.artault@hotel-comeinn.com, H1755@accor.com, elsa.lebreton@lemercator.fr, claudine.diby@immovation.cc, contact@lesterrassesdesaumur.fr, maiwenn.drevillon@immovation.cc, Pauline.breard@immovation.cc, Geoffrey.camart@immovation.cc, baptiste.huveline@immovation.cc, argentan@brithotel.fr, reception@st-barth-fleurdelune.com, julie.santana@accor.com, info@aurayleloch.com`;
const ENTREPRISE = `## Lewys
- **SIRET :** 99048384400017
- **N° TVA intracom. :** FR07990483844
- **Code NAF/APE :** 7022Z
- **IBAN :** (à compléter)
- **Siège social :** 11 rue des Archives, 75004 Paris
- **Mail équipe yield :** yield@lewys.fr`;
const MARKETING = `## Charte Lewys
! 🎨 Couleurs et polices utilisées par le Hub (relevées sur lewys.fr).
- **Électrik** (bleu principal) : #3721CA
- **Lavande** : #ADB7F9
- **Or** : #B28958
- **Sable** : #D9B68E
- **Nuit** (titres) : #1D1D1B
- Polices : Plus Jakarta Sans (textes, titres) et Lexend Zetta (sur-titres)
## Fichiers (restés dans Notion)
Les logos, symboles, polices et brand guidelines sont des fichiers : ils sont encore dans Notion. Liens directs :
@[Lewys — Logo](https://app.notion.com/p/305a156c12a88094a78dccc671e58599)
@[Lewys — Symbole](https://app.notion.com/p/305a156c12a88025813be18e8714cdcb)
@[Lewys — Police](https://app.notion.com/p/305a156c12a880a8b7eac98cde93abca)
@[Lewys — Brand Guidelines](https://app.notion.com/p/305a156c12a8806cbc64c745968aef70)
@[Ex Efficient Hospitality — Logo](https://app.notion.com/p/305a156c12a8805facbae20f3643e9af)
@[Ex Efficient Hospitality — Brand Guidelines](https://app.notion.com/p/305a156c12a8809ea7a5e37175eb3757)
## Réseaux
@[Instagram](https://www.instagram.com/lewys_hospitality/)
@[LinkedIn](https://fr.linkedin.com/company/lewys-hospitality)
@[Site lewys.fr](https://lewys.fr/)`;

/* ---------- Infos du mois ---------- */
const MKG = `[ ] BW Hotel IDF
[ ] Brit Hotel Argentan
[ ] Come Inn Poitiers
[ ] Hôtel Lion d’Or
[ ] Hôtel des Châteaux
[ ] Mercator
[ ] Alizéa
[ ] Kyriad Arpajon
[ ] Bahia
[ ] Empreinte`;
const MOIS_TPL = `## 🚀 Onboardings du mois
[ ]
## 🔁 Switch
[ ]
## 💶 Budgets
[ ]
## 📌 Points importants
[ ]
## ☑️ Fin de mois - Missions équipe
### Envoi des statistiques MKG
${MKG}
### Commentaires du mois - Rapport
[ ] Commentaire marché France (hors IDF)
[ ] Commentaire marché IDF`;
const DECEMBRE = `! 📌 Les points importants du mois, visibles par toute l’équipe. Cochez quand c’est fait : votre nom et la date s’affichent.
## 🚀 Onboardings du mois
[ ] Terrasson - Onboarding hôtel
[ ] Pavillon des Millésimes - connexion mardi 08/12
[ ] Côte Océane - connexion 28-29 décembre
[ ] Le Moulin de Mitou - nouvelles catégories : paramétrage (attente retour mail du 27/11)
[ ] Thaïs - formation : questions à préparer
## 🔁 Switch
[ ] Come Inn Poitiers - bascule vers Reservit LCBS avant le 15/12
## 💶 Budgets
[ ] Budgets 2027 : à préparer et faire valider (ajoutez un hôtel par ligne)
## 📌 Points importants
[ ] Package Nouvel An - Pavillon des Millésimes
[ ] Soirée étape - Best Western Auray (avant le 11/12)
## ☑️ Fin de mois - Missions équipe
### Envoi des statistiques MKG
${MKG}
### Commentaires du mois - Rapport
[ ] Commentaire marché France (hors IDF)
[ ] Commentaire marché IDF`;
const NOVEMBRE = `## Commentaire du mois marché France (hors IDF) - Rapport d’octobre
Octobre a commencé dans le prolongement de l’été. Le mois a été doux (+1,0 °C par rapport à la normale, src. Météo-France) et la première quinzaine a été l’une des plus chaudes jamais enregistrées, avec des pointes au-delà de 30 °C dans le Sud-Ouest jusqu’au 15 octobre. Cette douceur a soutenu les week-ends loisir en début de mois. La seconde quinzaine a marqué une vraie rupture : retour à des températures de saison, épisodes méditerranéens intenses (Gard, Hérault, Aude, Bouches-du-Rhône) et première tempête de la saison, Austen, les 22 et 23 octobre sur la Bretagne, la Normandie et les Hauts-de-France. La demande loisir de dernière minute, très dépendante de la météo, en a été pénalisée. Les vacances de la Toussaint, qui ont commencé tôt (dès le 17 octobre pour toutes les zones), ont apporté un relais familial sur les destinations loisir.
## Commentaire du mois marché IDF - Rapport d’octobre
Le marché parisien a profité de l’élan d’une rentrée exceptionnelle (RevPAR Paris de septembre à +11,2 %, src. Extendam). En octobre, la demande a été portée par un calendrier de salons très dense : le Mondial de l’Auto à la Porte de Versailles du 12 au 18 octobre, les concerts de Céline Dion puis le SIAL. Le cœur du mois a ainsi bénéficié d’une forte compression, favorable au prix moyen. Le segment affaires a confirmé son retour en semaine. La fin du mois a été plus calme : les vacances de la Toussaint ont réduit la clientèle corporate, et la clientèle loisir domestique a pris le relais, tout comme les événements culturels.
## ☑️ Fin de mois - Missions équipe
### Envoi des statistiques MKG
${MKG}`;
const PORTEFEUILLE = `! 📋 Répartition du portefeuille au 01/11/2026, reprise telle quelle de Notion. La répartition à jour se lit dans Hôtels › vue « Portefeuille RM » (champ Responsable RM des fiches).
## Étienne
[ ] Closerie des Arts
[ ] Kyriad Arpajon
[ ] Bahia
[ ] Empreinte
[ ] Côte Océane
[ ] Argentan
[ ] Come Inn
## Mathis
[ ] France Louvre
[ ] Moulin de Mitou
[ ] GREET Châtellerault
[ ] IBIS Caen
## Matéo
[ ] IBIS Yffiniac
[ ] IBIS Budget Yffiniac
[ ] Première Conciergerie
[ ] Hôtel Ligaro
## Paul-Émile
[ ] Auberge des Rois
[ ] Ginkgo Hôtel
[ ] Alizéa
[ ] Mercator
[ ] Hôtel des Châteaux
[ ] Fleur de Lune (dès fin de formation)
## Théophile
[ ] Pavillon des Millésimes
[ ] Terrasses de Saumur
[ ] BW Hotel IDF
[ ] Sure Reims
[ ] BW Plouescat
[ ] BW Auray Le Loch`;

/* =========================================================
   Espace partagé
   ========================================================= */
export function seedShared(){
  ORD = 0; const P = [];
  const add = p => { P.push(p); return p.id };
  add(page('home', null, 'LEWYS', '🏠', 'home', { meta:{ fixed:true }, blocks:md(`! 👋 Bienvenue dans l’espace partagé de l’équipe Lewys : tout ce qui était dans « LEWYS - Général » sur Notion. Chaque modification est enregistrée avec le nom de la personne et la date.
Utilisez le menu à gauche pour naviguer. Tapez « / » dans une page pour ajouter un titre, une case à cocher, une liste…`) }));
  add(page('mois', null, 'Infos du mois', '📌', 'months', { meta:{ fixed:true }, blocks:md('Onboardings, switchs, budgets et points importants de chaque mois. Visible par toute l’équipe : cochez quand c’est fait.') }));
  add(page('mois-2026-12', 'mois', 'Décembre 2026', '❄️', 'doc', { meta:{ month:'2026-12' }, blocks:md(DECEMBRE) }));
  add(page('mois-2026-11', 'mois', 'Novembre 2026', '🍂', 'doc', { meta:{ month:'2026-11' }, blocks:md(NOVEMBRE) }));
  add(page('mois-modele', 'mois', 'Modèle d’un nouveau mois', '🧩', 'doc', { meta:{ tpl:true }, blocks:md(MOIS_TPL) }));

  add(page('hotels', null, 'Hôtels', '🏨', 'db', { meta:{ fixed:true }, db:hotelsDb(), blocks:md('Fiches hôtels et distribution : infos de l’hôtel, statut de chaque distributeur, packages, paiements et répartition du portefeuille. Cliquez sur un hôtel pour ouvrir sa fiche.') }));
  add(page('portefeuille', 'hotels', 'Répartition portefeuille RM 01/11', '📋', 'doc', { blocks:md(PORTEFEUILLE) }));

  add(page('onboarding', null, 'Onboarding', '🚀', 'onboarding', { meta:{ fixed:true }, blocks:md('Lancez un onboarding à partir des modèles : la liste de tâches est copiée pour l’hôtel et chacun peut cocher. Les modèles se modifient comme une page.') }));
  add(page('tpl-hotel', 'onboarding', 'Onboarding hôtel', '🏨', 'doc', { meta:{ tpl:true }, blocks:md(TPL_HOTEL) }));
  add(page('tpl-rms', 'onboarding', 'Onboarding RMS', '📈', 'doc', { meta:{ tpl:true }, blocks:md(TPL_RMS) }));
  add(page('tpl-otas', 'onboarding', 'Mailing OTAs', '📨', 'doc', { meta:{ tpl:true }, blocks:md(TPL_OTAS) }));
  add(page('ob-terrasson', 'onboarding', 'Terrasson — Onboarding hôtel', '🏨', 'doc', { meta:{ ob:true, hotel:'Terrasson', tpls:['Onboarding hôtel'], start:'2026-12-01' }, blocks:md(TPL_HOTEL) }));

  add(page('templates', null, 'Templates', '📄', 'folder', { meta:{ fixed:true }, blocks:md('Modèles de mails et de messages. Ouvrez un modèle puis « Copier le texte » : remplacez les [crochets] avant d’envoyer.') }));
  add(page('tpl-onb', 'templates', 'Onboarding & paramétrages', '📁', 'folder', { blocks:md(`**Onboarding :** Mail - Onboarding · Mail - Distributeur demande partenariat
**Paramétrage :** Création tarifs - conditions d’annulation
**Après paramétrage :** Mail - Suite mise en ligne paramétrage
**Avant switch :** Mail - Prévention switch
**Après switch :** Mail - Suite switch CM
**Nouveau PMS/CM :** Mail - Connectivité D-EDGE x BW`) }));
  add(page('m-onboarding', 'tpl-onb', 'Mail - Onboarding', '📧', 'doc', { blocks:md(MAIL_ONBOARDING) }));
  add(page('m-partenariat', 'tpl-onb', 'Mail - Distributeur demande partenariat', '📧', 'doc', { blocks:md(MAIL_PARTENARIAT) }));
  add(page('m-tarifs', 'tpl-onb', 'Création tarifs - conditions d’annulation', '📧', 'doc', { blocks:md(TARIFS_ANNULATION) }));
  add(page('m-miseenligne', 'tpl-onb', 'Mail - Suite mise en ligne paramétrage', '📧', 'doc', { blocks:md(MAIL_MISE_EN_LIGNE) }));
  add(page('m-prevswitch', 'tpl-onb', 'Mail - Prévention switch', '📧', 'doc', { blocks:md('! ✍️ Modèle encore vide dans Notion : à rédiger.') }));
  add(page('m-switch', 'tpl-onb', 'Mail - Suite switch CM', '📧', 'doc', { blocks:md(MAIL_SWITCH_CM) }));
  add(page('m-dedge', 'tpl-onb', 'Mail - Connectivité D-EDGE x BW', '📧', 'doc', { blocks:md(MAIL_DEDGE_BW) }));
  add(page('tpl-ota', 'templates', 'Activation OTAs', '📁', 'folder', { blocks:md(`Pour chaque nouveau distributeur connecté, à envoyer à l’hôtel :
- Envoi lien extranet
- Envoi accès OTA
- Envoi méthode de paiement
- Envoi explication rapide OTA`) }));
  add(page('ota-wonderbox', 'tpl-ota', 'Wonderbox', '🎁', 'doc', { blocks:md(OTA_WONDERBOX) }));
  add(page('ota-smartbox', 'tpl-ota', 'Smartbox', '🎁', 'doc', { blocks:md(OTA_SMARTBOX) }));
  add(page('ota-djoca', 'tpl-ota', 'Djoca Travel', '🌍', 'doc', { blocks:md(OTA_DJOCA) }));
  add(page('ota-emerging', 'tpl-ota', 'Emerging Travel', '🌍', 'doc', { blocks:md(OTA_EMERGING) }));
  add(page('ota-infinite', 'tpl-ota', 'Infinite Hotel', '🌍', 'doc', { blocks:md(OTA_INFINITE) }));

  add(page('ressources', null, 'Ressources', '📚', 'folder', { meta:{ fixed:true }, blocks:md('Références utiles au quotidien.') }));
  add(page('archi', 'ressources', 'Architecture tarifaire & conditions — Hôtel', '🌠', 'db', { db:archiDb(), blocks:md('@[Version conciergerie (restée dans Notion)](https://app.notion.com/p/310a156c12a8808ab914fa03a74245b1)') }));
  add(page('specificites', 'ressources', 'Spécificités hôtels', '🔧', 'doc', { blocks:md(SPECIFICITES) }));
  add(page('astreinte', 'ressources', 'Liste contact - Astreinte', '📞', 'doc', { blocks:md(ASTREINTE) }));
  add(page('contacts', 'ressources', 'Contacts OTAs & agences', '👍', 'db', { db:contactsDb() }));
  add(page('paiements', 'ressources', 'Recap mode de paiement', '💸', 'doc', { blocks:md(`Le récapitulatif des modes de paiement par OTA est un fichier Google Sheets :
@[Ouvrir le récap des modes de paiement](https://docs.google.com/spreadsheets/d/1rc6lu_3l8Uq8qsIgF5rjb7K5--92K_nk/edit?gid=437784011#gid=437784011)
Le mode de paiement Booking / Expedia de chaque hôtel est dans Hôtels › vue « Paiements BKG / EXP ».`) }));

  add(page('admin', null, 'Administratif', '🗂️', 'folder', { meta:{ fixed:true } }));
  add(page('entreprise', 'admin', 'Information Entreprise', '🏢', 'doc', { blocks:md(ENTREPRISE) }));

  add(page('marketing', null, 'Marketing', '🎨', 'folder', { meta:{ fixed:true } }));
  add(page('mkt-infos', 'marketing', 'Marketing Informations', '💬', 'doc', { blocks:md(MARKETING) }));

  return P;
}

/* =========================================================
   Espace personnel : modèle « Organisation semaine » (Deep Work)
   ========================================================= */
export function weekDb(){
  return {
    cols:[
      { id:'title', name:'Nom', type:'title', w:300 },
      { id:'c_jour', name:'Colonne', type:'status', opts:[opt('notes', 'Notes', 'red'), opt('onb', 'Onboarding du mois', 'pink'), opt('fu', 'Follow-up', 'purple'), opt('lun', 'Lundi', 'green'), opt('mar', 'Mardi', 'brown'), opt('mer', 'Mercredi', 'blue'), opt('jeu', 'Jeudi', 'yellow'), opt('ven', 'Vendredi', 'orange')] },
      { id:'c_etat', name:'État', type:'status', opts:[opt('nv', 'Nouveau', 'gray'), opt('pl', 'Planifié', 'orange'), opt('ec', 'En cours', 'blue'), opt('fu', 'Follow-up', 'brown'), opt('done', 'Done', 'green')] },
      { id:'c_prio', name:'Priorité', type:'select', opts:[opt('hi', 'Élevée', 'red'), opt('mid', 'Moyenne', 'yellow'), opt('lo', 'Faible', 'default')] },
      { id:'c_hotel', name:'Hôtel', type:'text', w:180 },
      { id:'c_ech', name:'Échéance', type:'date' }
    ],
    rows:[],
    views:[
      { id:'v_sem', name:'Semaine', type:'board', group:'c_jour', props:['c_etat', 'c_prio', 'c_ech'] },
      { id:'v_etat', name:'Par état', type:'board', group:'c_etat', props:['c_jour', 'c_prio'] },
      { id:'v_tab', name:'Tableau', type:'table' }
    ]
  };
}
const DEEPWORK = [
  ['Stratégie GREET & ACCOR IMMOVATION', 'notes', 'nv', '423a156c12a88000842ee29f44b6cdbe'], ['Outil de comparaison direct vs différents OTAs', 'notes', 'nv', '411a156c12a8805badcec6bee7d729ec'],
  ['Point RMS', 'notes', 'ec', '3a4a156c12a88094a1e9caf9c75dbccf'], ['Vérifier booking casa pinare appartement T2 remise en ligne', 'notes', 'nv', '3dea156c12a880818b0ce3fcf6adc0e5'],
  ['Côte Océane - connexion 28-29 décembre', 'onb', 'nv', '424a156c12a8809bac4efffe6b3dce18'], ['Mitou - Nouvelles catégories paramétrage // attente retour mail 27/11', 'onb', 'nv', '425a156c12a880febc09fed2b2562176'],
  ['Thais formation - Questions', 'onb', 'nv', '41ba156c12a880b8a1a5d0c1d10c0a5b'], ['Terrasson - Onboarding hôtel', 'onb', 'nv', '429a156c12a880f68c88c572e0e13882'],
  ['FDL - Mailing OTAs 29/10', 'fu', 'nv', '3e3a156c12a8808e9b01c3fb88ec7953'], ['Modifications studio lewys - Attente retour Neil suite appel 26/11', 'fu', 'nv', '415a156c12a880e69864f3cbaf77c902'],
  ['Hub', 'lun', 'nv', '417a156c12a8808abcbde526c8ff19a0'], ['Partenariats / référencement', 'lun', 'nv', '41ba156c12a8807e9fbaf85b7a133b0e'], ['Tâches du mois', 'lun', 'nv', '428a156c12a88012b4e1da82f61d44d9'],
  ['Pavillon des Millésimes - connexion mardi 08/12', 'mar', 'nv', '412a156c12a88079b6a6d15b42b19363'],
  ['Bascule Come Inn vers RESERVIT LCBS avant 15/12', 'mer', 'nv', '420a156c12a88077b08adb7c2b299959'],
  ['reporting', 'jeu', 'nv', '42aa156c12a880da9423fccec3061f09']
];
export function seedPersonal(user){
  ORD = 0; const P = [];
  P.push(page('accueil', null, 'Mon espace', '🧭', 'home', { meta:{ fixed:true }, blocks:md(`! 🔒 Cet espace est privé : vous seul le voyez. Créez autant de tableaux et de pages que vous voulez pour vos projets.`) }));
  const db = weekDb();
  if(user && user.login === 'mathis') db.rows = DEEPWORK.map(([n, j, e, nid], i) => ({ id:'dw' + (i + 1), v:{ title:n, c_jour:j, c_etat:e }, blocks:md(`@[Ouvrir la page d’origine dans Notion](https://app.notion.com/p/${nid})`) }));
  P.push(page('semaine', null, 'Organisation semaine', '💻', 'db', { db, blocks:md('Mes tickets et infos de la semaine : glissez les cartes d’une colonne à l’autre.') }));
  return P;
}
export { rid };
