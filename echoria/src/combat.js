// Règles pures du combat tour par tour : aucun affichage, aucun son, aucun temps réel.
// Un tour : Lior (c.actions fois), chaque Écho, preparerEnnemis → subir pour chaque attaque, puis finTour.
import { NOTES, ELEMENTS, sort, cle } from './grimoire.js';

// ───────────── Bestiaire ─────────────
// pv, force : proportions autour de 1. effet : état posé si le coup porte sans geste.
// gros : nombre de tours entre deux grands coups. trait : comportement propre (voir comporter()).
const a = (nom, geste, effet = null) => ({ nom, geste, effet });
const f = (nom, pv, force, faible, resiste, trait, description, attaques, grand, gros = 3) =>
  ({ nom, pv, force, faible, resiste, trait, description, attaques, grand, gros });

export const ENNEMIS = {
  ronce: f('Ronce', 0.95, 0.95, ['feu', 'vent'], ['eau', 'terre'], null, 'Une liane qui a oublié le printemps.',
    [a("Fouet d'épines", 'parade'), a('Racine sournoise', 'esquive')], a('Étreinte de ronces', 'esquive')),
  pupitre: f('Pupitre', 0.9, 1, ['feu', 'vent'], ['terre'], null, 'Il tourne ses pages avec colère.',
    [a('Volée de pages', 'esquive'), a('Coup de pied de bois', 'parade')], a('Partition furieuse', 'parade')),
  metronome: f('Métronome', 1.15, 0.85, ['foudre', 'eau'], ['vent'], 'cadence', 'Son tic-tac presse ses alliés tous les 3 tours.',
    [a('Tic', 'parade'), a('Tac', 'parade')], a('Balancier lourd', 'esquive')),
  trompeur: f('Trompeur', 0.9, 1, ['lumiere', 'foudre'], ['ombre'], 'vol', 'Ses coups volent du souffle si tu les laisses passer.',
    [a('Doigts agiles', 'esquive'), a('Fausse note', 'parade')], a('Grand cambriolage', 'parade')),
  contretemps: f('Contretemps', 0.95, 1.05, ['lumiere', 'feu'], ['ombre', 'terre'], 'rythme', 'Une ombre dansante : une attaque hors tempo la touche mal.',
    [a('Pas glissé', 'esquive'), a('Croche-pied', 'esquive')], a('Danse à contretemps', 'esquive')),
  ampliroc: f('Ampliroc', 1.25, 1, ['eau', 'vent'], ['feu', 'foudre'], 'sursaut', 'Sous la moitié de ses PV, il monte le volume.',
    [a('Poing de lave', 'parade', 'brulure'), a('Larsen', 'esquive')], a('Mur du son', 'parade', 'brulure')),
  cymbalier: f('Cymbalier', 1, 1.1, ['foudre', 'eau'], ['feu'], null, 'Il frappe fort, et souvent sur le temps.',
    [a('Cymbale tranchante', 'parade'), a('Double choc', 'parade')], a('Fracas', 'parade'), 2),
  meduson: f('Méduson', 0.95, 0.95, ['foudre', 'terre'], ['eau'], null, 'Une méduse-lustre dont la lumière éblouit.',
    [a('Filament', 'esquive'), a('Éclat de lustre', 'parade', 'aveugle')], a('Illumination', 'esquive', 'aveugle')),
  conquin: f('Conquin', 1.05, 1, ['foudre', 'lumiere'], ['eau', 'terre'], 'carapace', 'Il rentre régulièrement dans sa conque.',
    [a('Pince', 'parade'), a('Jet de sel', 'esquive')], a('Corne de brume', 'parade')),
  oudin: f('Oudin', 1, 1.05, ['eau', 'terre'], ['feu'], null, 'Son dard affaiblit les imprudents.',
    [a('Dard pincé', 'esquive', 'affaibli'), a('Corde cinglante', 'parade')], a('Solo venimeux', 'esquive', 'affaibli')),
  sablier: f('Sablier', 1.05, 1, ['eau', 'vent'], ['terre', 'feu'], 'carapace', 'Un djinn abrité derrière son verre.',
    [a('Poignée de sable', 'parade', 'aveugle'), a('Grain qui file', 'esquive')], a('Temps écoulé', 'esquive')),
  glitchon: f('Glitchon', 0.95, 1.05, ['eau', 'terre'], ['foudre'], 'brouille', 'Ses faiblesses changent tous les 2 tours.',
    [a('Parasite', 'esquive'), a('Pic de volume', 'parade')], a('Saturation', 'parade')),
  basseur: f('Basseur', 1.2, 1.05, ['terre', 'lumiere'], ['foudre', 'ombre'], 'sursaut', 'Plus il est blessé, plus il gronde.',
    [a('Boum', 'parade'), a('Coup de patte', 'esquive')], a('Descente de basse', 'parade')),
  choriste: f('Choriste', 0.95, 0.95, ['lumiere', 'feu'], ['ombre'], 'choeur', 'Son chant soigne ses alliés, deux fois au plus.',
    [a('Plainte', 'esquive'), a('Note spectrale', 'parade')], a('Requiem', 'esquive', 'affaibli')),
  gargorgue: f('Gargorgue', 1.15, 1.05, ['terre', 'lumiere'], ['vent', 'ombre'], 'carapace', 'Sa peau redevient pierre par moments.',
    [a('Griffe de pierre', 'parade'), a('Souffle de tuyau', 'esquive')], a('Grandes orgues', 'parade')),

  // Boss : phase 1, une attaque ; phase 2, deux ; phase 3, une attaque et un duel de trois notes.
  violoniste: f('Violoniste déchu', 1, 1, ['feu', 'lumiere'], ['vent'], null, 'Un ancien virtuose, géant aux six bras.',
    [a('Archet solitaire', 'parade'), a('Pizzicato', 'esquive'), a('Trille acérée', 'parade')], a('Grand crescendo', 'esquive')),
  baron: f('Baron Contre-Jour', 1, 1, ['lumiere', 'foudre'], ['ombre'], 'vol', 'Un chef de big band sans visage, amateur de souffle volé.',
    [a('Coup de baguette', 'parade'), a('Riff de cuivres', 'esquive'), a('Chapeau tranchant', 'esquive')], a('Extinction des feux', 'parade', 'aveugle')),
  forgeron: f('Forgefer', 1.05, 1, ['eau', 'vent'], ['feu', 'terre'], 'carapace', 'Un forgeron de riffs cuirassé de métal.',
    [a('Marteau-riff', 'parade'), a("Gerbe d'étincelles", 'esquive', 'brulure'), a('Accord écrasé', 'parade')], a('Coulée en fusion', 'esquive', 'brulure')),
  abyssine: f('Abyssine', 1, 1, ['foudre', 'lumiere'], ['eau'], 'choeur', 'La diva des abysses et son piano-corail ; elle se soigne deux fois au plus.',
    [a('Arpège noyé', 'esquive'), a('Contre-ut', 'parade'), a('Lame de fond', 'esquive')], a('Aria des profondeurs', 'parade', 'affaibli')),
  mirage: f('Mirage', 0.95, 1, ['eau', 'vent'], ['feu', 'terre'], 'rythme', 'Un vizir aux miroirs : une attaque hors tempo frappe un reflet.',
    [a('Reflet tranchant', 'esquive'), a('Sceptre de verre', 'parade'), a('Souffle du désert', 'esquive', 'aveugle')], a('Mille miroirs', 'parade')),
  algorythme: f('Algorythme', 1, 1, ['eau', 'ombre'], ['foudre'], 'brouille', 'Une machine au tempo parfait, qui corrige ses faiblesses.',
    [a('Impulsion', 'parade'), a('Boucle', 'parade'), a('Balayage laser', 'esquive')], a('Mise à jour forcée', 'parade'), 4),
  cantor: f('Cantor', 1, 1, ['lumiere', 'feu'], ['ombre', 'terre'], 'drain', "Un chantre d'os et de vitraux qui se nourrit des coups portés.",
    [a("Bâton d'os", 'parade'), a('Pluie de vitraux', 'esquive'), a('Psaume noir', 'parade')], a('Dies irae', 'esquive', 'affaibli')),
  maestro: f('Maestro du Silence', 1.05, 1, ['lumiere', 'foudre'], ['ombre'], 'silence', 'Dès la phase 2, il fait taire une note à chaque tour.',
    [a('Baguette muette', 'parade'), a('Mesure effacée', 'esquive'), a('Point final', 'parade')], a('Long silence', 'esquive', 'affaibli')),
};
export const BOSS = ['violoniste', 'baron', 'forgeron', 'abyssine', 'mirage', 'algorythme', 'cantor', 'maestro'];
for (const [id, e] of Object.entries(ENNEMIS)) { e.id = id; e.boss = BOSS.includes(id); }

// ───────────── Échos ─────────────
// soutien : le pouvoir vise l'équipe, l'interface n'a pas de cible à demander.
export const ECHOS = {
  lyrea: { nom: 'Lyréa', instrument: 'harpe', element: 'lumiere', pv: 1, force: 0.85, attaque: 'Corde claire', pouvoir: 'Arpège guérisseur', soutien: true,
    effets: ["Soigne toute l'équipe.", "Soigne toute l'équipe et la protège.", "Soigne et protège l'équipe, et ranime les Échos tombés."] },
  sylpheo: { nom: 'Sylphéo', instrument: 'flûte', element: 'vent', pv: 0.85, force: 1, attaque: 'Trille coupante', pouvoir: 'Vent porteur', soutien: true,
    effets: ['Lior aura une action de plus au tour suivant.', 'Une action de plus pour Lior, et 1 souffle.', "Une action de plus, 1 souffle, et de l'élan pour l'équipe."] },
  drakhor: { nom: 'Drakhor', instrument: 'guitare électrique', element: 'foudre', pv: 1, force: 1.15, attaque: 'Riff', pouvoir: 'Solo foudroyant', soutien: false,
    effets: ['Une foudre énorme sur un ennemi.', 'Une foudre énorme, qui rebondit sur les autres.', "La foudre rebondit, et étourdit l'ennemi visé."] },
  astreon: { nom: 'Astréon', instrument: 'cloche céleste', element: 'eau', pv: 0.95, force: 0.95, attaque: 'Coup de cloche', pouvoir: 'Temps suspendu', soutien: false,
    effets: ['Étourdit un ennemi.', 'Étourdit un ennemi et ralentit les autres.', 'Étourdit, ralentit, et avance le pouvoir des autres Échos.'] },
  tambora: { nom: 'Tambora', instrument: 'tambour', element: 'terre', pv: 1.2, force: 1, attaque: 'Roulement', pouvoir: 'Séisme', soutien: false,
    effets: ['La terre frappe tous les ennemis.', 'La terre frappe tous les ennemis et les ralentit.', "Un séisme qui ralentit, et étourdit l'ennemi visé."] },
  gravorn: { nom: 'Gravorn', instrument: 'contrebasse', element: 'terre', pv: 1.25, force: 0.95, attaque: 'Note pesante', pouvoir: 'Puits de gravité', soutien: false,
    effets: ['Écrase un ennemi et fissure ses défenses.', 'Écrase un ennemi et fissure toutes les défenses.', 'Écrase tous les ennemis et fissure leurs défenses.'] },
  violyn: { nom: 'Violyn', instrument: 'violon', element: 'ombre', pv: 0.9, force: 1.05, attaque: "Coup d'archet", pouvoir: 'Doubles illusoires', soutien: true,
    effets: ['Aveugle tous les ennemis.', "Aveugle les ennemis et protège l'équipe.", "Aveugle et blesse les ennemis, et protège l'équipe."] },
};

// ───────────── Instruments légendaires ─────────────
export const INSTRUMENTS = {
  harpe_aube: { nom: "Harpe de l'aube", region: 'sylvaria', effet: "À chaque fin de tour, l'équipe retrouve 2 % de ses PV." },
  saxo_lune: { nom: 'Saxophone de lune', region: 'jazzara', effet: 'Une attaque pile sur le tempo te rend 1 souffle.' },
  medaillon_volcan: { nom: 'Médaillon du volcan', region: 'volkaris', effet: "L'explosion chargée est 40 % plus forte et brûle l'ennemi visé." },
  orgue_corail: { nom: 'Orgue de corail', region: 'nereide', effet: "L'équipe a 15 % de PV en plus." },
  oud_sables: { nom: 'Oud des sables', region: 'solmara', effet: 'Une parade parfaite renvoie deux fois plus de vibrations.' },
  theremin_neon: { nom: 'Thérémine de néon', region: 'neonys', effet: "L'harmonie monte 25 % plus vite." },
  rosace_ombre: { nom: "Rosace d'ombre", region: 'noctaria', effet: 'Une fois par combat, un coup fatal te laisse avec un quart de tes PV.' },
};

export const ETATS = {
  brulure: 'Brûlure', etourdi: 'Étourdi', ralenti: 'Ralenti', aveugle: 'Aveuglé', affaibli: 'Défenses fissurées',
  bouclier: 'Bouclier', regeneration: 'Régénération', elan: 'Élan',
};
const NEFASTES = ['brulure', 'etourdi', 'ralenti', 'aveugle', 'affaibli'];

// ───────────── Réglages (vérifiés par outils/equilibre.mjs) ─────────────
export const NIVEAUX = {
  douce: { nom: 'Douce', pv: 0.85, force: 0.6 },
  normale: { nom: 'Normale', pv: 1, force: 1 },
  virtuose: { nom: 'Virtuose', pv: 1.15, force: 1.35 },
};
export const REGLAGES = {
  croissance: 0.18, // gain par rang de l'équipe
  pvLior: 100, attaqueLior: 12, pvEcho: 62, attaqueEcho: 7,
  pvEnnemi: 40, forceEnnemi: 11, pvBoss: 190, forceBoss: 13,
  // Par rang de 1 à 8 : compense les stades et les instruments gagnés en route
  rangPv: [2.13, 2.47, 2.37, 3.61, 2.79, 3.23, 3.54, 3.6],
  rangForce: [2.33, 2.39, 2.25, 2.37, 2.8, 3.18, 3.18, 5.03],
  rangPvBoss: [2.69, 2.92, 2.82, 3.5, 3.23, 3.87, 3.58, 4.17],
  rangForceBoss: [1.95, 2.06, 2.5, 2.46, 3.41, 3.49, 3.34, 4.04],
};
// Plus les ennemis sont nombreux, moins chacun pèse : une zone reste juste quel que soit son effectif.
const FOULE_PV = [1, 1.75, 1.1, 0.85, 0.7];
const FOULE_FORCE = [1, 1.5, 0.95, 0.72, 0.6];
// Idem pour l'équipe, selon le nombre d'Échos : le tout premier combat se joue sans eux.
const RENFORT_PV = [0.6, 0.78, 1, 1.18];
const RENFORT_FORCE = [0.46, 0.68, 0.86, 1];
// Une équipe en retard (stades, instruments) est un peu ménagée : progresser aide, sans jamais être un péage.
const STADES_ATTENDUS = [1, 1, 2, 2, 2, 3, 3, 3];
function menager(rang, echos, instruments) {
  const stade = echos.length ? echos.reduce((s, q) => s + q.stade, 0) / echos.length / STADES_ATTENDUS[rang - 1] : 1;
  return (0.72 + 0.28 * Math.min(1, stade)) * (1 - 0.035 * Math.max(0, rang - 1 - instruments.length));
}
const SEUILS = { 1: 0.66, 2: 0.33 }; // part de PV sous laquelle la phase change
const PLANCHERS = { 1: 0.4, 2: 0.12 }; // un boss ne tombe pas avant son duel
const SILENCE = 30; // au-delà de ce tour, le Silence ronge Lior : aucun combat n'est sans fin

// ───────────── Outils ─────────────
const borne = (v, min, max) => Math.min(max, Math.max(min, v));
const nombre = (v, defaut) => (typeof v === 'number' && Number.isFinite(v) ? v : defaut);
const vivants = c => c.ennemis.map((e, i) => i).filter(i => !c.ennemis[i].vaincu);
const debout = c => c.echos.map((e, k) => k).filter(k => !c.echos[k].ko);
const equipe = c => [['l', 0, c.lior], ...debout(c).map(k => ['c', k, c.echos[k]])];
const possede = (c, instrument) => c.instruments.includes(instrument);
const tirer = (c, liste) => liste[Math.min(liste.length - 1, Math.floor(c.hasard() * liste.length))];
const viser = (c, i) => (c.ennemis[i] && !c.ennemis[i].vaincu ? i : vivants(c)[0]);
const refus = texte => [{ type: 'texte', texte, refus: true }];
const element = n => ELEMENTS[n];

function harmoniser(c, points) {
  c.harmonie = borne(c.harmonie + Math.round(points * (possede(c, 'theremin_neon') ? 1.25 : 1)), 0, 100);
}
function souffler(c, n) { c.souffle = borne(c.souffle + n, 0, 3); }

function poser(c, ev, sur, i, nom, tours, force) {
  const q = sur === 'e' ? c.ennemis[i] : sur === 'l' ? c.lior : c.echos[i];
  if (!q || q.vaincu || q.ko) return;
  if (nom === 'etourdi' && sur === 'e') {
    // Un boss ne perd pas son tour, et nul ne reste étourdi deux tours de suite.
    if (q.boss || q.immunite > 0) { nom = 'ralenti'; tours = 2; } else { q.immunite = 3; q.menace = false; }
  }
  const ancien = q.etats[nom];
  const e = { tours: Math.max(tours, ancien ? ancien.tours : 0) };
  if (nom === 'bouclier') e.force = Math.max(Math.round(q.pvMax * (force || 0.15)), ancien ? ancien.force : 0);
  if (nom === 'regeneration') e.force = Math.max(force || 0.05, ancien ? ancien.force : 0);
  q.etats[nom] = e;
  ev.push({ type: 'etat', sur, i, nom, libelle: ETATS[nom], tours: e.tours });
}

function soigner(ev, sur, i, q, part) {
  if (q.ko || q.vaincu || q.pv <= 0) return;
  const valeur = Math.min(q.pvMax - q.pv, Math.max(1, Math.round(q.pvMax * part)));
  if (valeur <= 0) return;
  q.pv += valeur;
  ev.push({ type: 'soin', sur, i, valeur });
}
const soignerEquipe = (c, ev, part) => equipe(c).forEach(([sur, i, q]) => soigner(ev, sur, i, q, part));
const protegerEquipe = (c, ev, nom, tours, force) => equipe(c).forEach(([sur, i]) => poser(c, ev, sur, i, nom, tours, force));

function rappeler(c, ev, part) {
  c.echos.forEach((q, i) => {
    if (!q.ko) return;
    q.ko = false;
    q.pv = Math.max(1, Math.round(q.pvMax * part));
    ev.push({ type: 'soin', sur: 'c', i, valeur: q.pv, rappel: true });
  });
}

// Le bouclier encaisse d'abord ; renvoie ce qui passe.
function traverser(q, valeur) {
  const b = q.etats.bouclier;
  if (!b) return valeur;
  const pris = Math.min(b.force, valeur);
  b.force -= pris;
  if (b.force <= 0) delete q.etats.bouclier;
  return valeur - pris;
}

// Un coup porté à un ennemi. Renvoie les PV réellement perdus.
function frapper(c, ev, i, brut, el, { parfait = false, net = false } = {}) {
  const e = c.ennemis[i];
  if (!e || e.vaincu) return 0;
  const faible = !net && !!el && e.faible.includes(el), resiste = !net && !!el && e.resiste.includes(el);
  let v = brut * (faible ? 1.5 : resiste ? 0.6 : 1);
  if (!net) v *= (e.etats.affaibli ? 1.3 : 1) * (0.94 + 0.12 * c.hasard());
  v = Math.max(1, Math.round(v));
  const passe = net ? v : traverser(e, v), avant = e.pv;
  e.pv = Math.max(e.boss && e.phase < 3 ? Math.ceil(e.pvMax * PLANCHERS[e.phase]) : 0, e.pv - passe);
  if (e.pv > avant) e.pv = avant;
  ev.push({ type: 'degats', sur: 'e', i, valeur: v, absorbe: v - passe, element: el || null, parfait, faible, resiste });
  if (e.pv <= 0) {
    Object.assign(e, { pv: 0, vaincu: true, etats: {}, menace: false });
    ev.push({ type: 'vaincu', sur: 'e', i });
  }
  return avant - e.pv;
}

// Un coup reçu par l'équipe. Renvoie les PV réellement perdus.
function blesser(c, ev, sur, i, brut, { net = false } = {}) {
  const q = sur === 'l' ? c.lior : c.echos[i];
  if (!q || q.ko || q.pv <= 0) return 0;
  const v = Math.max(1, Math.round(brut)), passe = net ? v : traverser(q, v), avant = q.pv;
  q.pv = Math.max(0, q.pv - passe);
  ev.push({ type: 'degats', sur, i, valeur: v, absorbe: v - passe, element: null, parfait: false, faible: false, resiste: false });
  if (q.pv <= 0) {
    if (sur === 'l' && possede(c, 'rosace_ombre') && !c.rosaceServie) {
      c.rosaceServie = true;
      q.pv = Math.max(1, Math.round(q.pvMax * 0.25));
      ev.push({ type: 'soin', sur, i, valeur: q.pv, rappel: true }, { type: 'texte', texte: "La Rosace d'ombre retient ton dernier souffle." });
    } else {
      q.etats = {};
      if (sur === 'c') q.ko = true;
      ev.push({ type: 'vaincu', sur, i });
    }
  }
  return avant - q.pv;
}

const elan = q => (q.etats.elan ? 1.25 : 1) * (q.etats.aveugle ? 0.8 : 1) * (q.etats.ralenti ? 0.85 : 1);

// ───────────── Création ─────────────
export function creerCombat(options = {}) {
  const { hasard = Math.random, ennemis = [] } = options;
  const R = REGLAGES, rang = borne(Math.round(nombre(options.rang, 1)), 1, 8), niveau = NIVEAUX[options.niveau] ? options.niveau : 'normale';
  const defaites = borne(Math.floor(nombre(options.defaites, 0)), 0, 4);
  const instruments = [...new Set(options.instruments || [])].filter(id => INSTRUMENTS[id]);
  const notes = NOTES.filter(n => (options.notes || NOTES).includes(n));
  const inconnu = ennemis.find(id => !Object.hasOwn(ENNEMIS, id));
  if (!ennemis.length || inconnu !== undefined) throw new Error(ennemis.length ? `Ennemi inconnu : ${inconnu}` : 'Un combat demande au moins un ennemi.');

  const g = 1 + R.croissance * (rang - 1), corail = instruments.includes('orgue_corail') ? 1.15 : 1;
  const pvLior = Math.round(R.pvLior * g * corail);
  const choisis = (options.equipe || []).filter((e, i, t) => e && Object.hasOwn(ECHOS, e.id) && t.findIndex(o => o && o.id === e.id) === i).slice(0, 3);
  const echos = choisis.map(e => {
    const d = ECHOS[e.id], stade = borne(Math.round(nombre(e.stade, 1)), 1, 3), lien = borne(nombre(e.lien, 0), 0, 100);
    const elever = (1 + 0.2 * (stade - 1)) * (1 + 0.0015 * lien) * g;
    const pv = Math.round(R.pvEcho * d.pv * elever * corail);
    return { id: e.id, nom: d.nom, stade, lien, element: d.element, pv, pvMax: pv, attaque: R.attaqueEcho * d.force * elever, ko: false, attente: 0, joue: false, etats: {} };
  });

  const N = NIVEAUX[niveau], n = Math.min(4, ennemis.length), aide = 1 - 0.1 * defaites, egard = menager(rang, echos, instruments);
  const adversaires = ennemis.map(id => {
    const d = ENNEMIS[id], seul = d.boss && ennemis.length === 1;
    const rp = d.boss ? R.rangPvBoss : R.rangPv, rf = d.boss ? R.rangForceBoss : R.rangForce;
    const pv = Math.max(1, Math.round((d.boss ? R.pvBoss : R.pvEnnemi * FOULE_PV[n]) * d.pv * g * rp[rang - 1] * N.pv * RENFORT_PV[echos.length] * (1 - 0.04 * defaites)));
    const force = (d.boss ? R.forceBoss * (seul ? 1 : 0.8) : R.forceEnnemi * FOULE_FORCE[n]) * d.force * g * rf[rang - 1] * N.force
      * aide * RENFORT_FORCE[echos.length] * egard;
    return { id, nom: d.nom, boss: d.boss, trait: d.trait, pv, pvMax: pv, force, faible: [...d.faible], resiste: [...d.resiste], etats: {}, vaincu: false,
      phase: 1, menace: false, immunite: 0, soins: 0, sursaut: false };
  });
  // Un décalage de départ évite que tous frappent fort au même tour.
  adversaires.forEach((e, i) => { e.decalage = e.boss ? 0 : i % ENNEMIS[e.id].gros; });

  const suites = (options.duel || []).filter(s => sort(s)).map(s => [...s]);
  return {
    tour: 1, niveau, rang, defaites, instruments, notes: notes.length ? notes : [...NOTES], hasard,
    lior: { pv: pvLior, pvMax: pvLior, garde: false, charge: false, attaque: R.attaqueLior * g, etats: {} },
    echos, ennemis: adversaires, souffle: defaites ? 3 : 2, harmonie: borne(Math.round(nombre(options.harmonie, 0)), 0, 100),
    grimoire: (options.grimoire || []).map(s => (Array.isArray(s) ? cle(s) : String(s))),
    actions: 1, bonus: 0, muette: null, annonces: null, duel: { suites, rang: 0, notes: null }, rosaceServie: false,
  };
}

/** null | 'victoire' | 'defaite' */
export function issue(c) {
  if (c.lior.pv <= 0) return 'defaite';
  return vivants(c).length ? null : 'victoire';
}

/** Ce que l'interface peut proposer maintenant. */
export function actionsPossibles(c) {
  const peut = !issue(c) && c.actions > 0;
  return {
    actions: issue(c) ? 0 : c.actions,
    lior: { attaque: peut, charge: peut && !c.lior.charge, sort: peut && c.souffle > 0, garde: peut && !c.lior.garde, ultime: peut && c.harmonie >= 100 },
    cibles: vivants(c), souffle: c.souffle, notes: c.notes.filter(n => n !== c.muette),
    echos: c.echos.map((q, k) => {
      const d = ECHOS[q.id], pret = !issue(c) && !q.ko && !q.joue;
      return { k, id: q.id, attaque: pret, pouvoir: pret && q.attente === 0, attente: q.attente, nomAttaque: d.attaque, nomPouvoir: d.pouvoir,
        effet: d.effets[q.stade - 1], soutien: d.soutien };
    }),
  };
}

// ───────────── Tour de Lior ─────────────
export function agirLior(c, action, geste = null) {
  if (issue(c)) return [];
  if (c.actions <= 0) return refus("Lior a déjà joué ce tour-ci.");
  const ev = [], l = c.lior, type = action && action.type;
  if (type === 'attaque') attaquer(c, ev, viser(c, action.cible), geste);
  else if (type === 'charge') {
    if (l.charge) return refus('Ton diapason vibre déjà de toutes ses forces.');
    l.charge = true;
    harmoniser(c, 6);
    ev.push({ type: 'etat', sur: 'l', i: 0, nom: 'charge', libelle: 'Résonance', tours: 1 });
  } else if (type === 'garde') {
    if (l.garde) return refus('La garde est déjà levée.');
    l.garde = true;
    souffler(c, 1);
    harmoniser(c, 6);
    ev.push({ type: 'etat', sur: 'l', i: 0, nom: 'garde', libelle: 'Garde', tours: 1 });
  } else if (type === 'sort') {
    const s = sort(action.notes);
    if (!s || !s.notes.every(n => c.notes.includes(n))) return refus('Il te manque une note pour ce sort.');
    if (s.notes.includes(c.muette)) return refus(`Le ${c.muette} est réduit au silence ce tour-ci.`);
    if (c.souffle < s.cout) return refus('Pas assez de souffle pour ce sort.');
    lancer(c, ev, s, viser(c, action.cible), action.lecture === 'parfaite');
  } else if (type === 'ultime') {
    if (c.harmonie < 100) return refus("L'harmonie n'est pas encore pleine.");
    symphonie(c, ev);
  } else return refus('Cette action est inconnue.');
  c.actions--;
  return ev;
}

function attaquer(c, ev, i, geste) {
  const l = c.lior, tempo = geste === 'parfait' ? 1.5 : geste === 'bien' ? 1.2 : 1, parfait = geste === 'parfait';
  const base = l.attaque * tempo * elan(l), decale = tempo === 1 ? 0.7 : 1;
  const esquif = k => (c.ennemis[k].trait === 'rythme' ? decale : 1); // ces ennemis-là se touchent sur le tempo
  if (l.charge) {
    l.charge = false;
    const volcan = possede(c, 'medaillon_volcan');
    for (const k of vivants(c)) frapper(c, ev, k, base * esquif(k) * (k === i ? 2.5 : 1) * (volcan ? 1.4 : 1), null, { parfait });
    if (volcan) poser(c, ev, 'e', i, 'brulure', 3);
  } else frapper(c, ev, i, base * esquif(i), null, { parfait });
  harmoniser(c, parfait ? 13 : geste === 'bien' ? 10 : 7);
  if (parfait && possede(c, 'saxo_lune')) souffler(c, 1);
}

function lancer(c, ev, s, i, parfaite) {
  const l = c.lior, plus = parfaite ? 1.25 : 1;
  c.souffle -= s.cout;
  ev.push({ type: 'sort', nom: s.nom, element: s.element, visuel: s.visuel, cible: s.cible === 'un' ? i : null, parfait: parfaite });
  if (s.recette && !c.grimoire.includes(s.cle)) {
    c.grimoire.push(s.cle);
    ev.push({ type: 'decouverte', notes: [...s.notes], nom: s.nom }, { type: 'texte', texte: `${s.nom} rejoint ton grimoire.` });
  }
  if (s.rappel) rappeler(c, ev, s.rappel * plus);
  if (s.purifie) equipe(c).forEach(([, , q]) => NEFASTES.forEach(n => delete q.etats[n]));
  if (s.soin) soignerEquipe(c, ev, s.soin * plus);
  if (s.soinLior) soigner(ev, 'l', 0, l, s.soinLior * plus);
  if (s.puissance) {
    let pris = 0;
    for (const k of s.cible === 'tous' ? vivants(c) : [i]) pris += frapper(c, ev, k, l.attaque * s.puissance * plus * elan(l), s.element, { parfait: parfaite });
    if (s.vol && pris) soigner(ev, 'l', 0, l, Math.min(0.3, (pris * s.vol) / l.pvMax));
  }
  if (s.etat) for (const k of s.cible === 'tous' ? vivants(c) : [i]) poser(c, ev, 'e', k, s.etat.nom, s.etat.tours, s.etat.force);
  if (s.etatEquipe) protegerEquipe(c, ev, s.etatEquipe.nom, s.etatEquipe.tours, (s.etatEquipe.force || 0) * plus);
  if (s.etatLior) poser(c, ev, 'l', 0, s.etatLior.nom, s.etatLior.tours, s.etatLior.force * plus);
  harmoniser(c, 9 + (parfaite ? 4 : 0) + (s.harmonie || 0));
}

function symphonie(c, ev) {
  const presents = debout(c).map(k => c.echos[k]);
  c.harmonie = 0;
  ev.push({ type: 'texte', texte: presents.length ? 'La symphonie des Échos emporte tout !' : 'Ton diapason chante pour tout un orchestre !' });
  const total = c.lior.attaque * 2.6 * elan(c.lior) + presents.reduce((s, q) => s + q.attaque * 1.4, 0);
  const cibles = vivants(c), partage = cibles.length > 1 ? 0.8 : 1;
  for (const k of cibles) frapper(c, ev, k, total * partage, null, { parfait: true });
  soignerEquipe(c, ev, 0.08);
}

// ───────────── Tour des Échos ─────────────
export function agirEcho(c, k, action) {
  const q = c.echos[k], type = action && action.type;
  if (issue(c) || !q || q.ko) return [];
  if (q.joue) return refus(`${q.nom} a déjà joué ce tour-ci.`);
  if (type !== 'attaque' && type !== 'pouvoir') return refus('Cette action est inconnue.');
  if (type === 'pouvoir' && q.attente > 0) return refus(`Le pouvoir de ${q.nom} revient dans ${q.attente} tour${q.attente > 1 ? 's' : ''}.`);
  const ev = [], i = viser(c, action.cible);
  q.joue = true;
  if (type === 'attaque') frapper(c, ev, i, q.attaque * elan(q), q.element);
  else {
    q.attente = 3;
    ev.push({ type: 'pouvoir', sur: 'c', i: k, nom: ECHOS[q.id].pouvoir, element: q.element });
    POUVOIRS[q.id](c, ev, q, i, q.attaque * elan(q), k);
  }
  harmoniser(c, 4);
  return ev;
}

const tous = (c, faire) => vivants(c).forEach(faire);
const POUVOIRS = {
  lyrea(c, ev, q) {
    if (q.stade > 2) rappeler(c, ev, 0.3);
    soignerEquipe(c, ev, 0.11 + 0.02 * q.stade + 0.0003 * q.lien);
    if (q.stade > 1) protegerEquipe(c, ev, 'bouclier', 2, 0.07);
  },
  sylpheo(c, ev, q) {
    c.bonus = Math.min(2, c.bonus + 1);
    ev.push({ type: 'etat', sur: 'l', i: 0, nom: 'action', libelle: 'Action de plus', tours: 1 });
    if (q.stade > 1) souffler(c, 1);
    if (q.stade > 2) protegerEquipe(c, ev, 'elan', 2);
  },
  drakhor(c, ev, q, i, force) {
    frapper(c, ev, i, force * 2.5, 'foudre');
    if (q.stade > 1) tous(c, j => j !== i && frapper(c, ev, j, force * 0.9, 'foudre'));
    if (q.stade > 2) poser(c, ev, 'e', i, 'etourdi', 1);
  },
  astreon(c, ev, q, i, force, k) {
    frapper(c, ev, i, force * 0.9, 'eau');
    poser(c, ev, 'e', i, 'etourdi', 1);
    if (q.stade > 1) tous(c, j => j !== i && poser(c, ev, 'e', j, 'ralenti', 2));
    if (q.stade > 2) c.echos.forEach((o, j) => { if (j !== k) o.attente = Math.max(0, o.attente - 1); });
  },
  tambora(c, ev, q, i, force) {
    tous(c, j => frapper(c, ev, j, force * 1.4, 'terre'));
    if (q.stade > 1) tous(c, j => poser(c, ev, 'e', j, 'ralenti', 2));
    if (q.stade > 2) poser(c, ev, 'e', i, 'etourdi', 1);
  },
  gravorn(c, ev, q, i, force) {
    for (const j of q.stade > 2 ? vivants(c) : [i]) frapper(c, ev, j, force * 1.5, 'terre');
    for (const j of q.stade > 1 ? vivants(c) : [i]) poser(c, ev, 'e', j, 'affaibli', 2);
  },
  violyn(c, ev, q, i, force) {
    if (q.stade > 2) tous(c, j => frapper(c, ev, j, force, 'ombre'));
    tous(c, j => poser(c, ev, 'e', j, 'aveugle', 2));
    if (q.stade > 1) protegerEquipe(c, ev, 'bouclier', 2, 0.07);
  },
};

// ───────────── Tour des ennemis ─────────────
/** Annonce les attaques du tour. Rappelée dans le même tour, elle rend la même liste. */
export function preparerEnnemis(c) {
  if (issue(c)) return [];
  if (c.annonces) return c.annonces;
  c.annonces = [];
  const lassitude = 1 + 0.08 * Math.max(0, c.tour - 16); // un combat qui traîne devient pressant
  for (const i of vivants(c)) {
    const e = c.ennemis[i], d = ENNEMIS[e.id];
    if (e.etats.etourdi) continue;
    const freine = !!e.etats.ralenti, coups = e.boss && e.phase === 2 ? 2 : 1;
    for (let n = 0; n < coups; n++) {
      const grand = e.menace && n === 0, coup = grand ? d.grand : tirer(c, d.attaques), autres = debout(c);
      const cible = !autres.length || c.hasard() < 0.6 ? 'lior' : tirer(c, autres);
      const force = e.force * (grand ? 1.7 : 1) * (coups > 1 ? 0.72 : 1) * (freine ? 0.7 : 1) * (e.etats.elan ? 1.25 : 1) * lassitude;
      annoncer(c, { de: i, cible, degats: Math.max(1, Math.round(force * (0.92 + 0.16 * c.hasard()))), geste: coup.geste, notes: null, nom: coup.nom, effet: coup.effet, grand });
    }
    if (e.boss && e.phase === 3) {
      if (!c.duel.notes) c.duel.notes = c.duel.suites.length ? c.duel.suites[c.duel.rang % c.duel.suites.length] : [0, 1, 2].map(() => tirer(c, c.notes));
      annoncer(c, { de: i, cible: 'lior', degats: 0, geste: 'parade', notes: [...c.duel.notes], nom: 'Duel symphonique', effet: null, grand: false });
    }
  }
  return c.annonces;
}
function annoncer(c, attaque) { c.annonces.push({ id: `${c.tour}-${c.annonces.length}`, faite: false, ...attaque }); }

/** Résout une attaque annoncée. Pour un duel, geste 'bien' ou 'parfait' = bonne réponse ; on peut aussi donner les trois notes jouées. */
export function subir(c, attaque, geste = null) {
  const annonce = attaque && c.annonces && c.annonces.find(x => x.id === attaque.id);
  if (!annonce || annonce.faite || issue(c)) return [];
  annonce.faite = true;
  const ev = [], e = c.ennemis[annonce.de], l = c.lior;
  if (e.vaincu) return ev; // une parade l'a fait taire entre-temps
  if (annonce.notes) return repondre(c, ev, annonce, geste);
  if (e.etats.aveugle && c.hasard() < 0.35) {
    ev.push({ type: 'rate', de: annonce.de }, { type: 'texte', texte: `${e.nom} frappe à côté.` });
    return ev;
  }
  if (geste === 'parfait') {
    harmoniser(c, 12);
    if (annonce.geste === 'parade') {
      const valeur = Math.max(1, Math.round(annonce.degats * 0.7 * (possede(c, 'oud_sables') ? 2 : 1)));
      ev.push({ type: 'renvoi', sur: 'e', i: annonce.de, valeur });
      frapper(c, ev, annonce.de, valeur, null, { parfait: true });
    } else {
      c.bonus = Math.min(2, c.bonus + 1);
      ev.push({ type: 'etat', sur: 'l', i: 0, nom: 'action', libelle: 'Le temps ralentit : une action de plus', tours: 1 });
    }
    return ev;
  }
  if (geste === 'bien') harmoniser(c, 6);
  const surLior = annonce.cible === 'lior' || c.echos[annonce.cible].ko, sur = surLior ? 'l' : 'c', i = surLior ? 0 : annonce.cible;
  const q = surLior ? l : c.echos[i];
  const v = annonce.degats * (geste === 'bien' ? 0.5 : 1) * (l.garde ? (surLior ? 0.45 : 0.65) : 1) * (q.etats.affaibli ? 1.2 : 1);
  const pris = blesser(c, ev, sur, i, v);
  if (geste !== 'bien' && !l.garde) {
    if (annonce.effet) poser(c, ev, sur, i, annonce.effet, 2);
    if (e.trait === 'vol' && c.souffle > 0) {
      souffler(c, -1);
      ev.push({ type: 'texte', texte: `${e.nom} te vole un souffle.` });
    }
  }
  if (e.trait === 'drain' && pris) soigner(ev, 'e', annonce.de, e, (pris * 0.3) / e.pvMax);
  return ev;
}

function repondre(c, ev, annonce, geste) {
  const i = annonce.de, juste = Array.isArray(geste) ? cle(geste) === cle(annonce.notes) : geste === 'bien' || geste === 'parfait';
  ev.push({ type: 'duel', i, reussi: juste, notes: [...annonce.notes] });
  if (!juste) {
    ev.push({ type: 'texte', texte: 'Presque ! Écoute encore : la même phrase va revenir.' });
    return ev;
  }
  c.duel.rang++;
  c.duel.notes = null;
  frapper(c, ev, i, c.ennemis[i].pvMax * 0.09, null, { parfait: true, net: true });
  poser(c, ev, 'e', i, 'affaibli', 2);
  poser(c, ev, 'e', i, 'ralenti', 2);
  harmoniser(c, 15);
  return ev;
}

// ───────────── Fin de tour ─────────────
export function finTour(c) {
  if (issue(c)) return [];
  const ev = [];
  for (const i of vivants(c)) {
    const e = c.ennemis[i];
    if (e.etats.brulure) frapper(c, ev, i, c.lior.attaque * 0.3, null, { net: true });
  }
  for (const [sur, i, q] of equipe(c)) {
    if (q.etats.brulure) blesser(c, ev, sur, i, q.pvMax * 0.04, { net: true });
    if (q.etats.regeneration) soigner(ev, sur, i, q, q.etats.regeneration.force);
  }
  if (possede(c, 'harpe_aube')) soignerEquipe(c, ev, 0.02);
  if (c.tour >= SILENCE) {
    ev.push({ type: 'texte', texte: 'Le Silence gagne du terrain et ronge tes forces.' });
    blesser(c, ev, 'l', 0, c.lior.pvMax * 0.06 * (c.tour - SILENCE + 1), { net: true });
  }
  for (const q of [c.lior, ...c.echos, ...c.ennemis]) {
    for (const nom of Object.keys(q.etats)) if (--q.etats[nom].tours <= 0) delete q.etats[nom];
    if (q.immunite > 0) q.immunite--;
  }
  c.annonces = null;
  c.muette = null;
  if (issue(c)) return ev;

  c.tour++;
  for (const i of vivants(c)) {
    changerPhase(c, ev, i);
    comporter(c, ev, i);
  }
  for (const q of c.echos) { q.joue = false; q.attente = Math.max(0, q.attente - 1); }
  c.actions = 1 + c.bonus;
  c.bonus = 0;
  c.lior.garde = false;
  souffler(c, 1);
  return ev;
}

function changerPhase(c, ev, i) {
  const e = c.ennemis[i];
  if (!e.boss || e.phase > 2 || e.pv > e.pvMax * SEUILS[e.phase]) return;
  e.phase++;
  e.menace = false;
  ev.push({ type: 'phase', i, phase: e.phase });
}

function changerFaiblesse(c, ev, i) {
  const e = c.ennemis[i], libres = c.notes.map(element).filter(x => !e.faible.includes(x) && !e.resiste.includes(x));
  if (!libres.length) return;
  e.faible = [tirer(c, libres)];
  ev.push({ type: 'etat', sur: 'e', i, nom: 'brouille', libelle: 'Faiblesse changée', tours: 0, element: e.faible[0] });
}

// Ce que chaque ennemi prépare pour le tour qui commence.
function comporter(c, ev, i) {
  const e = c.ennemis[i], d = ENNEMIS[e.id], t = c.tour + e.decalage;
  e.menace = t % d.gros === 0;
  if (e.menace) ev.push({ type: 'etat', sur: 'e', i, nom: 'charge', libelle: `Prépare ${d.grand.nom}`, tours: 1 });
  if (e.trait === 'cadence' && c.tour % 3 === 0) vivants(c).forEach(j => j !== i && poser(c, ev, 'e', j, 'elan', 1));
  if (e.trait === 'carapace' && c.tour % 4 === 0) poser(c, ev, 'e', i, 'bouclier', 2, e.boss ? 0.05 : 0.15);
  if (e.trait === 'brouille' && c.tour % (e.boss ? 4 : 2) === 1) changerFaiblesse(c, ev, i);
  if (e.trait === 'sursaut' && !e.sursaut && e.pv < e.pvMax / 2) { e.sursaut = true; poser(c, ev, 'e', i, 'elan', 3); }
  if (e.trait === 'choeur' && e.soins < 2 && c.tour % 3 === 0) {
    const j = vivants(c).reduce((m, k) => (c.ennemis[k].pv / c.ennemis[k].pvMax < c.ennemis[m].pv / c.ennemis[m].pvMax ? k : m), i);
    if (c.ennemis[j].pv < c.ennemis[j].pvMax) { e.soins++; soigner(ev, 'e', j, c.ennemis[j], e.boss ? 0.05 : 0.15); }
  }
  if (e.trait === 'silence' && e.phase > 1 && c.notes.length > 3) {
    c.muette = tirer(c, c.notes);
    ev.push({ type: 'etat', sur: 'l', i: 0, nom: 'silence', libelle: `Le ${c.muette} se tait`, tours: 1, note: c.muette });
  }
}
