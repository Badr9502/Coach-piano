// =====================================================================
//  Exercices et progression (sans affichage : testable avec Node)
//  Notation : "C4:8@1" = Do4, croche, doigt 1. La durée et ":" se répètent
//  jusqu'au prochain changement. Accord "G3+B3+D4", silence "R", mesure "|".
//  Durées : 1 ronde, 2 blanche, 4 noire, 8 croche, 16 double, "." = pointée.
// =====================================================================
(function (global) {
'use strict';

const LECTURES = typeof require === 'function' ? require('./lectures.js') : global.LECTURES;
const HANON_20 = typeof require === 'function' ? require('./hanon.js') : global.HANON;
const DEGRES = 'CDEFGAB';
const DEMI_TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PALIERS = [50, 75, 100];
const GROUPES = [
  { id: 'debutant', nom: 'Débutant', niveaux: [1, 2, 3] },
  { id: 'intermediaire', nom: 'Intermédiaire', niveaux: [4, 5, 6, 7] },
  { id: 'avance', nom: 'Avancé', niveaux: [8, 9, 10] },
];

function midi(nom) {
  const m = /^([A-G])(##|bb|#|b)?(\d)$/.exec(nom);
  if (!m) throw new Error('Note illisible : ' + nom);
  const alt = { '#': 1, b: -1, '##': 2, bb: -2 }[m[2]] || 0;
  return (Number(m[3]) + 1) * 12 + DEMI_TONS[m[1]] + alt;
}

function longueur(duree) { // en noires
  return 4 / parseFloat(duree) * (duree.endsWith('.') ? 1.5 : 1);
}

// Un accord a un doigt par note, du grave à l'aigu : "C4+E4:4@13".
// Texte -> [[{ noms, midis, duree, long, debut, doigts }]], une liste par mesure
function lire(texte) {
  let duree = '4', debut = 0;
  return texte.split('|').map(mesure => mesure.trim().split(/\s+/).map(mot => {
    const m = /^([^:@]+)(?::(\d+\.?))?(?:@(\d+))?$/.exec(mot);
    if (!m) throw new Error('Mot illisible : ' + mot);
    if (m[2]) duree = m[2];
    const noms = m[1] === 'R' ? [] : m[1].split('+');
    const n = { noms, midis: noms.map(midi), duree, long: longueur(duree), debut, doigts: [...(m[3] || '')].map(Number) };
    debut += n.long;
    return n;
  }));
}

// ---------------------------------------------------------------------
//  Échauffement : les deux mains jouent la même chose à une octave d'écart
// ---------------------------------------------------------------------
const ARMURES = { C: '', G: 'F#', D: 'F# C#', A: 'F# C# G#', E: 'F# C# G# D#', F: 'Bb', Bb: 'Bb Eb', Eb: 'Bb Eb Ab', Ab: 'Bb Eb Ab Db' };
function nomDegre(d, octave, alterations) { // degré 0 = Do ; alterations : 'F# Bb'...
  const lettre = DEGRES[((d % 7) + 7) % 7];
  return (alterations.split(' ').find(a => a[0] === lettre) || lettre) + (octave + Math.floor(d / 7));
}

// mesures : [degrés, doigts main droite, doigts main gauche, durées éventuelles]
function deuxMains(mesures, { armure = 'C', accidents = '', octaves = [4, 3] } = {}) {
  const alterations = (accidents + ' ' + ARMURES[armure]).trim();
  const ecrire = (octave, main) => mesures.map(([degres, d, g, durees]) =>
    degres.map((x, i) => `${[x].flat().map(y => nomDegre(y, octave, alterations)).join('+')}:${durees ? durees[i] : 8}@${(main === 'd' ? d : g)[i]}`).join(' ')).join(' | ');
  return { armure, droite: ecrire(octaves[0], 'd'), gauche: ecrire(octaves[1], 'g') };
}

// Formule à la Hanon : elle monte d'un degré à chaque mesure, puis redescend
// en miroir (les doigtés des deux mains s'échangent).
function hanon(ecarts, d, g) {
  const D = [...d], G = [...g];
  return deuxMains([
    ...[0, 1, 2].map(k => [ecarts.map(e => k + e), D, G]),
    ...[7, 6, 5].map(k => [ecarts.map(e => k - e), G, D]),
    [[0], '1', '5', ['1']],
  ]);
}

const RONDE_DO = [[0], '1', '5', ['1']];
const FINALE = ['8', '8', '8', '8', '8', '8', '4'];

// Gamme d'une octave, montée puis descente, à partir du degré donné
function gamme(tonique, doigts, options) {
  const [dm, gm, dd, gd, df = '1', gf = '5'] = doigts;
  return { passage: true, ...deuxMains([
    [[0, 1, 2, 3, 4, 5, 6, 7].map(d => d + tonique), dm, gm], [[6, 5, 4, 3, 2, 1, 0].map(d => d + tonique), dd, gd, FINALE],
    [[tonique], df, gf, ['1']]], options) };
}
const DOIGTS_DO = ['12312345', '54321321', '4321321', '2312345'];

const ECHAUFFEMENT_BASE = [
  { id: 'e1', niveau: 1, titre: 'Cinq doigts', but: 'Un doigt par touche, main immobile. Chaque note a la même force.', tempo: 100,
    ...deuxMains([[[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234'], [[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234'], RONDE_DO]) },
  { id: 'e2', niveau: 1, titre: 'Notes répétées', but: 'Le poignet reste souple, le doigt garde le contact avec la touche.', tempo: 100,
    ...deuxMains([[[0, 0, 1, 1, 2, 2, 3, 3], '11223344', '55443322'], [[4, 4, 3, 3, 2, 2, 1, 1], '55443322', '11223344'], RONDE_DO]) },
  { id: 'e3', niveau: 2, titre: 'Tierces brisées', but: 'Un doigt sur deux : écoute que les notes ne se chevauchent pas.', tempo: 104,
    ...deuxMains([[[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124'], [[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124'], RONDE_DO]) },
  { id: 'e4', niveau: 2, titre: 'Montée et descente', source: "D'après Hanon", but: "Écarte les deux premiers doigts, puis avance d'une touche à chaque mesure.", tempo: 108,
    ...hanon([0, 2, 3, 4, 5, 4, 3, 2], '12345432', '54321234') },
  { id: 'e5', niveau: 3, titre: 'Grand écart', source: "D'après Hanon", but: 'Ouvre la main du pouce au petit doigt sans la crisper.', tempo: 108,
    ...hanon([0, 2, 5, 4, 3, 4, 3, 2], '12543432', '53123234') },
  { id: 'e6', niveau: 4, titre: 'Aller-retour', source: "D'après Hanon", but: 'Le 3 et le 4 travaillent : lève-les autant que les autres.', tempo: 112,
    ...hanon([0, 2, 5, 4, 3, 2, 3, 4], '12543234', '53123432') },
  { id: 'e7', niveau: 6, titre: 'Doigts croisés 4 et 5', source: "D'après Hanon", but: 'Les doigts faibles alternent. Ralentis si le son devient inégal.', tempo: 112,
    ...hanon([0, 5, 4, 5, 3, 4, 2, 3], '15453423', '51213243') },
  { id: 'e8', niveau: 3, titre: 'Trilles lents', but: 'Deux doigts voisins alternent, le reste de la main ne bouge pas.', tempo: 116,
    ...deuxMains([[[0, 1, 0, 1, 1, 2, 1, 2], '12122323', '54544343'], [[2, 3, 2, 3, 3, 4, 3, 4], '34344545', '32322121'], RONDE_DO]) },
  { id: 'e9', niveau: 4, titre: 'Gamme de Do', but: 'Le pouce passe sous la main sans la faire sursauter.', tempo: 116, ...gamme(0, DOIGTS_DO) },
  { id: 'e10', niveau: 5, titre: 'Arpèges', but: "La main accompagne le mouvement, le coude suit. Do, Fa, Sol, puis Do.", tempo: 112,
    ...deuxMains([[[0, 2, 4, 7, 4, 2, 0], '1235321', '5421245', FINALE], [[0, 3, 5, 7, 5, 3, 0], '1245421', '5321235', FINALE],
      [[-1, 1, 4, 6, 4, 1, -1], '1245421', '5421245', FINALE], RONDE_DO]) },
  { id: 'e11', niveau: 1, titre: 'Note pivot', but: 'Le petit doigt répète Sol tout doucement, les autres doigts chantent.', tempo: 104,
    ...deuxMains([[[0, 4, 1, 4, 2, 4, 3, 4], '15253545', '51413121'], [[0, 4, 1, 4, 2, 4, 3, 4], '15253545', '51413121'], RONDE_DO]) },
  { id: 'e12', niveau: 3, titre: 'Sixte ouverte', source: 'À la manière de Hanon', but: "Un grand saut, puis les doigts reviennent un par un.", tempo: 108,
    ...hanon([0, 5, 4, 3, 2, 3, 4, 2], '15432342', '51234324') },
  { id: 'e13', niveau: 4, titre: 'Zigzag', source: 'À la manière de Hanon', but: 'Deux pas en avant, un pas en arrière. Garde les croches bien égales.', tempo: 108,
    ...hanon([0, 2, 3, 2, 4, 3, 5, 4], '12324354', '54342312') },
  { id: 'e14', niveau: 6, titre: 'Ciseaux', source: 'À la manière de Hanon', but: 'Les doigts se croisent en tierces : joue près des touches.', tempo: 112,
    ...hanon([0, 3, 2, 4, 3, 5, 4, 2], '13243542', '53423124') },
  { id: 'e15', niveau: 5, titre: 'Gamme de Sol', but: 'Mêmes doigtés que Do. Le Fa est dièse : avance un peu la main vers les touches noires.', tempo: 116,
    ...gamme(4, DOIGTS_DO, { armure: 'G', octaves: [4, 2] }) },
  { id: 'e16', niveau: 5, titre: 'Gamme de Fa', but: 'Attention, à droite le pouce passe après le 4, juste après le Si bémol.', tempo: 112,
    ...gamme(3, ['12341234', '54321321', '3214321', '2312345'], { armure: 'F', octaves: [4, 2] }) },
  { id: 'e17', niveau: 6, titre: 'Gamme de La mineur', but: 'Mineure harmonique : le Sol dièse crée un grand pas entre Fa et Sol.', tempo: 108,
    ...gamme(5, DOIGTS_DO, { accidents: 'G#', octaves: [3, 2] }) },
  { id: 'e18', niveau: 7, titre: 'Doubles croches', but: 'Quatre notes par clic. Pense par groupes, pas note par note.', tempo: 76, mesure: '2/4',
    ...deuxMains([[[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234', Array(8).fill('16')], [[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124', Array(8).fill('16')], [[0], '1', '5', ['2']]]) },
  { id: 'e19', niveau: 8, titre: 'Arpège sur deux octaves', but: "Le bras emmène la main ; le passage du pouce ne s'entend pas.", tempo: 104, passage: true,
    ...deuxMains([[[0, 2, 4, 7, 9, 11, 14], '1231235', '5421421', FINALE], [[11, 9, 7, 4, 2, 0], '321321', '241245', ['8', '8', '8', '8', '8', '4.']]], { octaves: [4, 2] }) },
  { id: 'e20', niveau: 8, titre: 'Gamme chromatique', but: 'Toutes les touches, une par une. Le 3 joue les noires, la main reste petite.', tempo: 104, passage: true, armure: 'C',
    droite: 'C4:8@1 C#4@3 D4@1 D#4@3 E4@1 F4@2 F#4@3 G4@1 | G#4:8@3 A4@1 A#4@3 B4@1 C5:2@2 | B4:8@1 Bb4@3 A4@1 Ab4@3 G4@1 Gb4@3 F4@2 E4@1 | Eb4:8@3 D4@1 Db4:4@3 C4:2@1',
    gauche: 'C3:8@1 C#3@3 D3@1 D#3@3 E3@2 F3@1 F#3@3 G3@1 | G#3:8@3 A3@1 A#3@3 B3@2 C4:2@1 | B3:8@2 Bb3@3 A3@1 Ab3@3 G3@1 Gb3@3 F3@1 E3@2 | Eb3:8@3 D3@1 Db3:4@3 C3:2@1' },
];

// ---------------------------------------------------------------------
//  Vingt échauffements de plus par groupe de niveaux
// ---------------------------------------------------------------------
// Motif sur cinq touches : "0:8 1 2+4 | 0:1", degrés à partir de la tonique, un doigt par touche.
function motif(texte, tonique = 0, options) {
  let duree = '4';
  return deuxMains(texte.split('|').map(m => {
    const notes = m.trim().split(/\s+/).map(mot => {
      const [d, l] = mot.split(':'); if (l) duree = l;
      return { d: d.split('+').map(Number), l: duree };
    });
    return [notes.map(n => n.d.map(x => x + tonique)), notes.map(n => n.d.map(x => x + 1).join('')), notes.map(n => n.d.map(x => 5 - x).join('')), notes.map(n => n.l)];
  }), options);
}
// Formule à la Hanon sur six touches, doigtés déduits (pas de doigt sur la deuxième touche)
function formule(ecarts) {
  const d = ecarts.map(e => e || 1).join(''), g = ecarts.map(e => 6 - (e || 1)).join('');
  return hanon(ecarts, d, g);
}
const DOUBLES = Array(8).fill('16');
// Suite de notes montante, puis redescendue à l'envers, en doubles croches à 2/4 (ou croches à 4/4)
function allerRetour(degres, d, g, options, duree = '16') {
  const retour = x => [...x].slice(0, -1).reverse();
  const notes = [...degres, ...retour(degres)], dd = [...d, ...retour(d)], gg = [...g, ...retour(g)];
  const mesures = [], cases = 8;
  for (let i = 0; i < notes.length; i += cases) mesures.push([notes.slice(i, i + cases), dd.slice(i, i + cases), gg.slice(i, i + cases), notes.slice(i, i + cases).map(() => duree)]);
  // la dernière note complète la mesure
  const reste = cases - mesures[mesures.length - 1][0].length + 1, u = duree === '16' ? 0.25 : 0.5;
  const longue = { 0.25: '16', 0.5: '8', 0.75: '8.', 1: '4', 1.5: '4.', 2: '2', 4: '1' }[reste * u];
  mesures[mesures.length - 1][3].splice(-1, 1, longue);
  return { passage: true, mesure: duree === '16' ? '2/4' : '4/4', ...deuxMains(mesures, options) };
}
const suite = n => Array.from({ length: n }, (_, i) => i);
function gamme2(tonique, d, g, options, duree) { return allerRetour(suite(15).map(x => x + tonique), d, g, options, duree); }
const DROITE2 = '123123412312345', GAUCHE2 = '543213214321321';
function arpege2(tonique, d, g, options) { return allerRetour([0, 2, 4, 7, 9, 11, 14].map(x => x + tonique), d, g, options); }

const DEBUTANT = [
  ['Pouce et index', 'Deux doigts seulement. Laisse le poids du bras tomber dans chaque touche.', 1, 88, motif('0:4 1 0 1 | 0 1 0 1 | 0:1')],
  ['Index et majeur', 'La main reste ronde, comme si elle tenait une balle.', 1, 88, motif('1:4 2 1 2 | 1 2 1 2 | 1:1')],
  ['Trois doigts', 'Lève un doigt au moment exact où le suivant se pose.', 1, 92, motif('0:4 1 2 1 | 0 1 2 1 | 0:1')],
  ['Pouce et petit doigt', 'Balance la main d’un bord à l’autre sans la soulever.', 1, 88, motif('0:2 4 | 0:4 4 0 4 | 0:1')],
  ['Monter, descendre', 'Compte à voix haute : une note par clic.', 1, 96, motif('0:4 1 2 3 | 4 3 2 1 | 0:1')],
  ['Blanches et noires', 'Tiens les blanches deux clics entiers.', 1, 96, motif('0:2 1:4 2 | 3:2 2:4 1 | 0:1')],
  ['Pas de trois', 'Trois temps par mesure, le premier un peu plus appuyé.', 1, 100, { mesure: '3/4', ...motif('0:4 1 2 | 2 1 0 | 0:2.') }],
  ['Valse', 'Le premier temps est profond, les deux autres sont légers.', 2, 108, { mesure: '3/4', ...motif('0:4 2 2 | 1 3 3 | 0:2.') }],
  ['Question et réponse', 'La première mesure monte et interroge, la deuxième répond.', 2, 92, motif('0:4 1:8 2 3:4 4 | 4 3:8 2 1:4 0 | 0:1')],
  ['Accord égrené', 'Do, Mi, Sol : prépare les trois doigts avant de jouer.', 2, 92, motif('0:8 2 4 2 0 2 4 2 | 0 2 4 2 0:2')],
  ['Position de Sol', 'Même geste que les cinq doigts, posé sur Sol.', 2, 96, motif('0:8 1 2 3 4:4 4 | 4:8 3 2 1 0:4 0 | 0:1', 4, { octaves: [4, 2] })],
  ['Position de Fa', 'Le quatrième doigt droit joue Si bémol, une touche noire.', 2, 92, motif('0:8 2 1 3 2:4 4 | 4:8 2 3 1 0:4 0 | 0:1', 3, { armure: 'F', octaves: [4, 2] })],
  ['Position de La mineur', 'Que des touches blanches, mais une couleur plus sombre.', 2, 96, motif('0:8 1 2 1 2 3 4 3 | 4 3 2 1 0:2', 5, { octaves: [4, 2] })],
  ['Position de Ré majeur', 'Le majeur joue Fa dièse : avance la main vers les touches noires.', 3, 96, motif('0:8 2 1 3 2 4 3 1 | 0 1 2 3 4:4 0 | 0:1', 1, { armure: 'D' })],
  ['Position de Ré mineur', 'Compare avec Ré majeur : seul le Fa change.', 3, 96, motif('0:8 1 2 3 4 3 2 1 | 0 2 4 2 0:2', 1)],
  ['Quatrième et cinquième doigts', 'Les plus faibles. Joue doucement et arrête si la main se fatigue.', 3, 88, motif('3:8 4 3 4 2 3 4 3 | 3 4 3 4 2:2')],
  ['Rythme pointé', 'Longue, courte : la double croche est collée à la note suivante.', 3, 80, motif('0:8. 1:16 2:8. 3:16 4:4 4 | 4:8. 3:16 2:8. 1:16 0:2')],
  ['Deux notes ensemble', 'Les deux touches descendent exactement en même temps.', 3, 80, motif('0+2:4 1+3 2+4 1+3 | 0+2 1+3 0+2:2')],
  ['Syncope', 'La noire commence entre deux clics. Garde le pouls dans le pied.', 3, 88, motif('0:8 2:4 4:8 3:4 1 | 0:8 2:4 4:8 0:2')],
  ['Barcarolle', 'Six croches par mesure, en deux vagues de trois.', 3, 132, { mesure: '6/8', ...motif('0:8 2 4 3 2 1 | 0 2 4 2:4 0:8 | 0:2.') }],
].map(([titre, but, niveau, tempo, notes], i) => ({ id: 'd' + (i + 1), titre, but, niveau, tempo, ...notes }));

const HANON2 = 'À la manière de Hanon';
const INTERMEDIAIRE = [
  ['Vague', 'La main s’ouvre, se referme, puis avance d’une touche.', 4, 108, { source: HANON2, ...formule([0, 3, 5, 4, 3, 4, 2, 3]) }],
  ['Cascade', 'Grand saut au départ, puis des doigts voisins bien égaux.', 4, 108, { source: HANON2, ...formule([0, 4, 5, 4, 2, 3, 4, 3]) }],
  ['Spirale', 'Écoute le dessin tourner : aucun doigt ne domine.', 4, 108, { source: HANON2, ...formule([0, 2, 4, 3, 5, 4, 3, 2]) }],
  ['Gamme de Ré', 'Deux touches noires, Fa dièse et Do dièse. Doigtés de la gamme de Do.', 4, 112, gamme(1, DOIGTS_DO, { armure: 'D' })],
  ["Basse d'Alberti", 'L’accompagnement des sonates classiques. Garde le pouce léger.', 4, 108,
    deuxMains([[[0, 4, 2, 4, 0, 4, 2, 4], '15351535', '51315131'], [[0, 5, 3, 5, 0, 5, 3, 5], '15351535', '51215121'], RONDE_DO])],
  ['Gamme de Mi mineur', 'Mineure harmonique : Ré dièse mène vers Mi.', 5, 108, gamme(2, DOIGTS_DO, { armure: 'G', accidents: 'D#' })],
  ['Gamme de Ré mineur', 'Si bémol, puis Do dièse : un grand pas entre les deux.', 5, 108, gamme(1, DOIGTS_DO, { armure: 'F', accidents: 'C#' })],
  ['Arpège de Sol', 'Le poignet glisse de côté, les doigts restent près des touches.', 5, 104,
    deuxMains([[[4, 6, 8, 11, 8, 6, 4], '1235321', '5421245', FINALE], [[4, 6, 8, 11, 8, 6, 4], '1235321', '5421245', FINALE], [[4], '1', '5', ['1']]], { armure: 'G', octaves: [4, 2] })],
  ['Arpège de La mineur', 'Même geste que l’arpège de Sol, en touches blanches.', 5, 104,
    deuxMains([[[5, 7, 9, 12, 9, 7, 5], '1235321', '5421245', FINALE], [[5, 7, 9, 12, 9, 7, 5], '1235321', '5421245', FINALE], [[5], '1', '5', ['1']]], { octaves: [3, 2] })],
  ['Mouvement contraire', 'Les mains s’écartent puis se rejoignent, avec les mêmes doigts en même temps.', 5, 100, { passage: true, contraire: true,
    droite: 'C4:8@1 D4@2 E4@3 F4@1 G4@2 A4@3 B4@4 C5@5 | B4@4 A4@3 G4@2 F4@1 E4@3 D4@2 C4:4@1 | C4:1@1',
    gauche: 'C3:8@1 B2@2 A2@3 G2@1 F2@2 E2@3 D2@4 C2@5 | D2@4 E2@3 F2@2 G2@1 A2@3 B2@2 C3:4@1 | C3:1@1' }],
  ['Gamme de Si bémol', 'On commence sur une touche noire : le pouce attend la première blanche.', 6, 100,
    gamme(6, ['21231234', '32143213', '3213212', '1234123', '2', '3'], { armure: 'Bb', octaves: [3, 2] })],
  ['Gamme de La majeur', 'Trois dièses, et toujours les doigtés de Do.', 6, 112, gamme(5, DOIGTS_DO, { armure: 'A', octaves: [4, 2] })],
  ['Tierces en croches', 'Deux voix parfaitement ensemble. Commence très doucement.', 6, 84, motif('0+2:8 1+3 2+4 1+3 0+2 1+3 2+4 1+3 | 0+2 2+4 1+3 2+4 0+2:2')],
  ['Septième de dominante', 'Sol, Si, Ré, Fa : quatre doigts, quatre sons qui demandent à se résoudre.', 6, 104,
    deuxMains([[[4, 6, 8, 10, 8, 6, 4], '1234321', '4321234', FINALE], [[4, 6, 8, 10, 8, 6, 4], '1234321', '4321234', FINALE], [[4], '1', '4', ['1']]], { octaves: [4, 2] })],
  ['Doigts qui se relaient', 'Une même touche, un doigt différent à chaque fois. Le poignet ne bouge pas.', 6, 72, { mesure: '2/4', relais: true, passage: true,
    ...deuxMains([[[0, 0, 0, 0, 1, 1, 1, 1], '43214321', '43214321', DOUBLES], [[2, 2, 2, 2, 1, 1, 1, 1], '43214321', '43214321', DOUBLES], [[0], '1', '1', ['2']]]) }],
  ['Zigzag en doubles croches', 'Deux groupes de quatre par mesure, sans accent sur le pouce.', 7, 72, { mesure: '2/4', source: HANON2,
    ...deuxMains([0, 1, 2].map(k => [[0, 2, 3, 2, 4, 3, 5, 4].map(e => e + k), '12324354', '54342312', DOUBLES]).concat([[[0], '1', '5', ['2']]])) }],
  ['Do sur deux octaves', 'Le pouce passe trois fois. Prépare-le dès que la main avance.', 7, 116, gamme2(0, DROITE2, GAUCHE2, { octaves: [4, 2] }, '8')],
  ['Sixtes', 'Le même écart se déplace en bloc : c’est le bras qui bouge.', 7, 92, { glisse: true,
    ...deuxMains([[[[0, 5], [1, 6], [2, 7], [3, 8]], ['15', '15', '15', '15'], ['51', '51', '51', '51'], ['4', '4', '4', '4']],
      [[[2, 7], [1, 6], [0, 5]], ['15', '15', '15'], ['51', '51', '51'], ['4', '4', '2']]]) }],
  ['Accord de Do renversé', 'Le même accord monte par trois positions. Vise la première note.', 7, 100, { source: 'Arpèges brisés',
    ...deuxMains([[[0, 2, 4, 7, 2, 4, 7, 9], '12351245', '54215421'], [[4, 7, 9, 11, 7], '12452', '53213', ['8', '8', '8', '8', '2']]]) }],
  ['Gamme de Sol pointée', 'Rythme longue-courte : il égalise les doigts mieux que la vitesse.', 7, 88, { passage: true,
    ...deuxMains([[suite(8).map(x => x + 4), DOIGTS_DO[0], DOIGTS_DO[1], suite(8).map(i => i % 2 ? '16' : '8.')],
      [[10, 9, 8, 7, 6, 5, 4], DOIGTS_DO[2], DOIGTS_DO[3], ['8.', '16', '8.', '16', '8.', '16', '4']]], { armure: 'G', octaves: [4, 2] }) }],
].map(([titre, but, niveau, tempo, notes], i) => ({ id: 'i' + (i + 1), titre, but, niveau, tempo, ...notes }));

const AVANCE = [
  ['Spirale en doubles croches', 'Vise l’égalité avant la vitesse : enregistre-toi et écoute.', 8, 88, { mesure: '2/4', source: HANON2,
    ...deuxMains([0, 1, 2].map(k => [[0, 2, 4, 3, 5, 4, 3, 2].map(e => e + k), '12435432', '54231234', DOUBLES]).concat([[[0], '1', '5', ['2']]])) }],
  ['Do, deux octaves en doubles', 'Pense par groupes de quatre, le regard sur le groupe suivant.', 8, 84, gamme2(0, DROITE2, GAUCHE2, { octaves: [4, 2] })],
  ['Sol, deux octaves en doubles', 'Fa dièse deux fois à la montée : la main avance vers les noires.', 8, 84, gamme2(4, DROITE2, GAUCHE2, { armure: 'G', octaves: [3, 2] })],
  ['Ré, deux octaves en doubles', 'Même doigté que Do, le relief des touches noires en plus.', 8, 84, gamme2(1, DROITE2, GAUCHE2, { armure: 'D', octaves: [4, 2] })],
  ['La mineur, deux octaves en doubles', 'Ne laisse pas l’écart entre Fa et Sol dièse casser la ligne.', 8, 80, gamme2(5, DROITE2, GAUCHE2, { accidents: 'G#', octaves: [3, 2] })],
  ['Trilles en doubles croches', 'Petits mouvements, doigts au contact. Relâche entre deux groupes.', 8, 84, { mesure: '2/4',
    ...motif('0:16 1 0 1 1 2 1 2 | 2 3 2 3 3 4 3 4 | 0:2') }],
  ['Arpège de Sol, deux octaves', 'Le pouce arrive par le côté, sans que le coude se lève.', 8, 72, arpege2(4, '1231235', '5421421', { armure: 'G', octaves: [3, 2] })],
  ['Fa, deux octaves en doubles', 'À droite, le pouce passe après le 4, puis après le 3.', 9, 84, gamme2(3, '123412312341234', GAUCHE2, { armure: 'F', octaves: [4, 2] })],
  ['Mi majeur, deux octaves', 'Quatre dièses. Les doigts longs tombent naturellement sur les noires.', 9, 84, gamme2(2, DROITE2, GAUCHE2, { armure: 'E', octaves: [4, 2] })],
  ['Si bémol, deux octaves', 'Départ sur une touche noire. À droite, le pouce joue toujours Do et Fa.', 9, 80, gamme2(6, '212312341231234', '321432132143213', { armure: 'Bb', octaves: [3, 2] })],
  ['Mi bémol, deux octaves', 'À droite, le pouce joue Fa et Do. Repère-les avant de commencer.', 9, 80, gamme2(2, '312341231234123', '321432132143213', { armure: 'Eb', octaves: [4, 2] })],
  ['Arpège de La mineur, deux octaves', 'Relie les deux octaves comme une seule courbe.', 9, 76, arpege2(5, '1231235', '5421421', { octaves: [3, 2] })],
  ['Arpège de Ré majeur, deux octaves', 'Fa dièse au milieu : la main avance puis recule.', 9, 76, arpege2(1, '1231235', '5321321', { armure: 'D', octaves: [4, 2] })],
  ['Tierces détachées', 'Toujours les doigts 2 et 4 : le poignet rebondit.', 9, 88, { glisse: true,
    ...deuxMains([[suite(8).map(x => [x, x + 2]), Array(8).fill('24'), Array(8).fill('42')], [[6, 5, 4, 3, 2, 1, 0].map(x => [x, x + 2]), Array(7).fill('24'), Array(7).fill('42'), FINALE]]) }],
  ['Chromatique en doubles croches', 'Doigts près des touches, main compacte, aucun accent.', 10, 88, { mesure: '2/4', passage: true,
    droite: 'C4:16@1 C#4@3 D4@1 D#4@3 E4@1 F4@2 F#4@3 G4@1 | G#4@3 A4@1 A#4@3 B4@1 C5@2 B4@1 Bb4@3 A4@1 | Ab4@3 G4@1 Gb4@3 F4@2 E4@1 Eb4@3 D4@1 Db4@3 | C4:2@1',
    gauche: 'C3:16@1 C#3@3 D3@1 D#3@3 E3@2 F3@1 F#3@3 G3@1 | G#3@3 A3@1 A#3@3 B3@2 C4@1 B3@2 Bb3@3 A3@1 | Ab3@3 G3@1 Gb3@3 F3@1 E3@2 Eb3@3 D3@1 Db3@3 | C3:2@1' }],
  ['Septième de dominante, deux octaves', 'Quatre notes par octave : le pouce passe après le 4.', 10, 80,
    allerRetour([0, 2, 4, 6, 7, 9, 11, 13, 14].map(x => x + 4), '123412345', '543214321', { octaves: [3, 2] })],
  ['Septième diminuée', 'Des écarts tous égaux. La main reste ouverte, sans se raidir.', 10, 84, { mesure: '2/4',
    ...deuxMains([[[-1, 1, 3, 5, 6, 5, 3, 1], '12345432', '54321234', DOUBLES], [[-1, 1, 3, 5, 6, 5, 3, 1], '12345432', '54321234', DOUBLES], [[-1], '1', '5', ['2']]], { accidents: 'Ab' }) }],
  ['Octaves brisées', 'Le poignet bascule entre le pouce et le petit doigt. Arrête à la première tension.', 10, 72, { mesure: '2/4',
    ...deuxMains([[[0, 7, 1, 8, 2, 9, 3, 10], '15151515', '51515151', DOUBLES], [[4, 11, 3, 10, 2, 9, 1, 8], '15151515', '51515151', DOUBLES], [[0], '1', '5', ['2']]]) }],
  ['Octaves', 'La main garde sa forme, le bras la transporte. Joue léger.', 10, 84, { glisse: true,
    ...deuxMains([[suite(8).map(x => [x, x + 7]), Array(8).fill('15'), Array(8).fill('51')], [[6, 5, 4, 3, 2, 1, 0].map(x => [x, x + 7]), Array(7).fill('15'), Array(7).fill('51'), FINALE]], { octaves: [4, 2] }) }],
  ['La bémol, deux octaves', 'Quatre bémols. À droite, le pouce joue Do et Fa.', 10, 84, gamme2(5, '341231234123123', '321432132143213', { armure: 'Ab', octaves: [3, 2] })],
].map(([titre, but, niveau, tempo, notes], i) => ({ id: 'a' + (i + 1), titre, but, niveau, tempo, ...notes }));

// ---------------------------------------------------------------------
//  Lecture : extraits de 2 ou 3 mesures, œuvres du domaine public,
//  regravés ici (parfois transposés ou simplifiés, c'est alors indiqué)
// ---------------------------------------------------------------------
const LECTURE_BASE = [
  { id: 'l1', niveau: 1, titre: 'Au clair de la lune', source: 'Air traditionnel', depart: 'Pouce droit sur Do.', tempo: 80,
    droite: 'C4:8 C4 C4 D4 E4:4 D4 | C4:8 E4 D4 D4 C4:2' },
  { id: 'l2', niveau: 1, titre: "Ode à la joie", source: 'Beethoven, transposé en Do', depart: 'Troisième doigt droit sur Mi.', tempo: 108,
    droite: 'E4:4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4' },
  { id: 'l3', niveau: 1, titre: 'Frère Jacques', source: 'Air traditionnel', depart: 'Pouce droit sur Do.', tempo: 112,
    droite: 'C4:4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2' },
  { id: 'l4', niveau: 2, titre: "J'ai du bon tabac", source: 'Air traditionnel', depart: 'Petit doigt gauche sur Do, en clé de fa.', tempo: 112,
    gauche: 'C3:4 D3 E3 C3 | D3:2 D3:4 E3 | F3:2 F3' },
  { id: 'l5', niveau: 2, titre: 'Ah ! vous dirai-je, maman', source: 'Air traditionnel', depart: 'Pouce droit sur Do. La main se déplace pour le La.', tempo: 84,
    droite: 'C4:8 C4 G4 G4 A4 A4 G4:4 | F4:8 F4 E4 E4 D4 D4 C4:4' },
  { id: 'l6', niveau: 2, titre: 'Jingle Bells', source: 'Pierpont', depart: 'Troisième doigt droit sur Mi.', tempo: 120,
    droite: 'E4:4 E4 E4:2 | E4:4 G4 C4:4. D4:8 | E4:1' },
  { id: 'l7', niveau: 3, titre: 'Ode à la joie, deux mains', source: 'Beethoven, accompagnement simplifié', depart: 'Main droite sur Mi, petit doigt gauche sur Do.', tempo: 100,
    droite: 'E4:4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4', gauche: 'C3:1 | G3:2 G3 | C3:1' },
  { id: 'l8', niveau: 3, titre: 'Symphonie du Nouveau Monde', source: 'Dvořák, transposé en Do', depart: 'Troisième doigt droit sur Mi. Attention aux notes pointées.', tempo: 60,
    droite: 'E4:8. G4:16 G4:4 E4:8. D4:16 C4:4 | D4:8. E4:16 G4:8. E4:16 D4:2' },
  { id: 'l9', niveau: 3, titre: 'Menuet en Sol', source: 'Petzold, cahier d’Anna Magdalena Bach', depart: 'Petit doigt droit sur Ré. Fa est dièse.', tempo: 112, mesure: '3/4', armure: 'G',
    droite: 'D5:4 G4:8 A4 B4 C5 | D5:4 G4 G4 | E5 C5:8 D5 E5 F#5' },
  { id: 'l10', niveau: 4, titre: 'Canon, la basse', source: 'Pachelbel', depart: 'Main gauche, commence sur Ré. Fa et Do sont dièses.', tempo: 80, armure: 'D',
    gauche: 'D3:4 A2 B2 F#2 | G2 D2 G2 A2 | D3:1' },
  { id: 'l11', niveau: 4, titre: 'Greensleeves', source: 'Air traditionnel', depart: 'Main droite, commence sur Do aigu. Compte six croches par mesure.', tempo: 144, mesure: '6/8',
    droite: 'C5:4 D5:8 E5:8. F5:16 E5:8 | D5:4 B4:8 G4:8. A4:16 B4:8 | C5:4 A4:8 A4:8. G#4:16 A4:8' },
  { id: 'l12', niveau: 5, titre: 'Menuet en Sol, deux mains', source: 'Petzold, cahier d’Anna Magdalena Bach', depart: 'Petit doigt droit sur Ré, accord de Sol à gauche.', tempo: 104, mesure: '3/4', armure: 'G',
    droite: 'D5:4 G4:8 A4 B4 C5 | D5:4 G4 G4', gauche: 'G3+B3+D4:2 A3:4 | B3:2.' },
  { id: 'l13', niveau: 6, titre: "Dans l'antre du roi de la montagne", source: 'Grieg', depart: 'Main gauche, commence sur Si. Surveille les altérations de la mesure 2.', tempo: 112, armure: 'D',
    gauche: 'B2:8 C#3 D3 E3 F#3 D3 F#3:4 | E#3:8 C#3 E#3:4 E3:8 C3 E3:4 | B2:8 C#3 D3 E3 F#3 D3 F#3 B3' },
  { id: 'l14', niveau: 7, titre: 'Sonate facile', source: 'Mozart, K. 545, main gauche une octave plus bas', depart: 'Main droite sur Do aigu, petit doigt gauche sur Do.', tempo: 112,
    droite: 'C5:2 E5:4 G5 | B4:4. C5:16 D5 C5:4 R', gauche: 'C3:8 G3 E3 G3 C3 G3 E3 G3 | D3 G3 F3 G3 C3 G3 E3 G3' },
  { id: 'l15', niveau: 8, titre: 'La lettre à Élise', source: 'Beethoven', depart: 'Main droite sur Mi aigu. La gauche entre à la mesure 2.', tempo: 120, mesure: '3/8',
    droite: 'E5:16 D#5 E5 B4 D5 C5 | A4:8 R:16 C4 E4 A4 | B4:8 R:16 E4 G#4 B4', gauche: 'R:4. | A2:16 E3 A3 R:8. | E2:16 E3 G#3 R:8.' },
  { id: 'l16', niveau: 1, titre: 'When the Saints Go Marching In', source: 'Air traditionnel', depart: 'Pouce droit sur Do. Compte le silence du début.', tempo: 132,
    droite: 'R:4 C4 E4 F4 | G4:1 | R:4 C4 E4 F4' },
  { id: 'l17', niveau: 2, titre: "Sur le pont d'Avignon", source: 'Air traditionnel', depart: 'Deuxième doigt droit sur Do. La mélodie descend jusqu’au Sol grave.', tempo: 92,
    droite: 'C4:8 C4 C4:4 D4:8 D4 D4:4 | E4:8 F4 G4 C4 B3 C4 D4 G3' },
  { id: 'l18', niveau: 2, titre: 'La Surprise', source: 'Haydn, symphonie n° 94, à la main gauche', depart: 'Petit doigt gauche sur Do.', tempo: 72, mesure: '2/4',
    gauche: 'C3:8 C3 E3 E3 | G3 G3 E3:4 | F3:8 F3 D3 D3' },
  { id: 'l19', niveau: 1, titre: 'Cancan', source: 'Offenbach, Orphée aux Enfers, transposé en Do', depart: 'Pouce droit sur Do.', tempo: 116, mesure: '2/4',
    droite: 'C4:2 | D4:8 F4 E4 D4 | G4:4 G4' },
  { id: 'l20', niveau: 2, titre: 'Au matin', source: 'Grieg, Peer Gynt, transposé en Do', depart: 'Petit doigt droit sur Sol. Compte six croches par mesure.', tempo: 138, mesure: '6/8',
    droite: 'G4:8 E4 D4 C4 D4 E4 | G4:8 E4 D4 C4 D4:16 E4 D4 E4 | G4:8 E4 G4 A4 E4 A4' },
  { id: 'l21', niveau: 3, titre: 'Le Printemps', source: 'Vivaldi, Les Quatre Saisons, transposé en Do', depart: 'Troisième doigt droit sur Mi.', tempo: 88,
    droite: 'E4:8 E4 E4 D4:16 C4 G4:4. G4:16 F4 | E4:8 E4 E4 D4:16 C4 G4:2' },
  { id: 'l22', niveau: 3, titre: 'Joyeux anniversaire', source: 'Mildred et Patty Hill', depart: 'Pouce droit sur Sol. La mélodie part sur le troisième temps.', tempo: 100, mesure: '3/4',
    droite: 'R:2 G4:8. G4:16 | A4:4 G4 C5 | B4:2.' },
  { id: 'l23', niveau: 3, titre: 'Berceuse', source: 'Brahms, transposée en Do', depart: 'Deuxième doigt droit sur Mi. Départ sur le troisième temps.', tempo: 84, mesure: '3/4',
    droite: 'R:2 E4:8 E4 | G4:4. E4:8 E4:4 | G4:4 R E4:8 G4' },
  { id: 'l24', niveau: 4, titre: 'Petite musique de nuit', source: 'Mozart, une octave plus bas', depart: 'Main droite sur Sol, pouce prêt sur Ré. Coupe bien les silences.', tempo: 120, armure: 'G',
    droite: 'G4:4 R:8 D4 G4:4 R:8 D4 | G4:8 D4 G4 B4 D5:4 R | C5:4 R:8 A4 C5:4 R:8 A4' },
  { id: 'l25', niveau: 5, titre: 'Air du toréador', source: 'Bizet, Carmen', depart: 'Quatrième doigt droit sur Do aigu. Si est bémol.', tempo: 104, armure: 'F',
    droite: 'C5:4 D5:8. C5:16 A4:4 A4 | A4:8. G4:16 A4:8. Bb4:16 A4:2' },
  { id: 'l26', niveau: 5, titre: 'Le Lac des cygnes', source: 'Tchaïkovski, transposé en La mineur', depart: 'Petit doigt droit sur Mi aigu.', tempo: 92,
    droite: 'E5:2 A4:8 B4 C5 D5 | E5:4. C5:8 E5:4. C5:8 | E5:4. A4:8 C5 A4 F4 C5' },
  { id: 'l27', niveau: 5, titre: 'Cinquième symphonie', source: 'Beethoven', depart: 'Les deux mains à l’octave, sur Sol. Si, Mi et La sont bémols.', tempo: 144, mesure: '2/4', armure: 'Eb',
    droite: 'R:8 G4 G4 G4 | Eb4:2 | R:8 F4 F4 F4', gauche: 'R:8 G3 G3 G3 | Eb3:2 | R:8 F3 F3 F3' },
  { id: 'l28', niveau: 6, titre: 'Canon, deux mains', source: 'Pachelbel', depart: 'Main droite sur Fa dièse aigu, main gauche sur Ré.', tempo: 80, armure: 'D',
    droite: 'F#5:4 E5 D5 C#5 | B4 A4 B4 C#5 | D5:1', gauche: 'D3:4 A2 B2 F#2 | G2 D2 G2 A2 | D3:1' },
  { id: 'l29', niveau: 7, titre: 'Gymnopédie n° 1', source: 'Satie', depart: 'La main gauche joue la basse, puis saute vers l’accord. Lent et doux.', tempo: 76, mesure: '3/4', armure: 'D',
    droite: 'R:4 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5', gauche: 'G2:4 B3+D4+F#4:2 | D2:4 A3+C#4+F#4:2 | G2:4 B3+D4+F#4:2' },
  { id: 'l30', niveau: 9, titre: 'Invention n° 1', source: 'Bach, sans les ornements', depart: 'La main gauche répond à la droite, une demi-mesure plus tard.', tempo: 66,
    droite: 'R:16 C4 D4 E4 F4 D4 E4 C4 G4:8 C5 B4 C5 | D5:16 G4 A4 B4 C5 A4 B4 G4 D5:8 G5 F5 G5',
    gauche: 'R:2 R:16 C3 D3 E3 F3 D3 E3 C3 | G3:8 G2 R:4 R:16 G3 A3 B3 C4 A3 B3 G3' },
];

// Classe du plus facile au plus difficile ; à niveau égal, l'ordre d'écriture est gardé.
// Les identifiants ne changent jamais : la progression enregistrée en dépend.
function classer(liste, type) {
  return liste.map(e => ({ mesure: '4/4', armure: 'C', ...e, type, groupe: GROUPES.find(g => g.niveaux.includes(e.niveau)).id }))
    .sort((a, b) => a.niveau - b.niveau);
}
const ECHAUFFEMENT = classer([...ECHAUFFEMENT_BASE, ...DEBUTANT, ...INTERMEDIAIRE, ...AVANCE], 'echauffement');
const LECTURE = classer([...LECTURE_BASE, ...LECTURES], 'lecture');

const HANON = classer(HANON_20, 'hanon'); // une seule série, dans l'ordre du recueil

const TOUS = [...ECHAUFFEMENT, ...LECTURE, ...HANON];

function infosMesure(ex) { // temps : durée d'un clic, en noires (croche en 3/8 et 6/8)
  const [n, d] = ex.mesure.split('/').map(Number);
  return { clics: n, temps: 4 / d, long: n * 4 / d };
}
function bpmPalier(ex, palier) { return Math.round(ex.tempo * PALIERS[palier] / 100); }

// ---------------------------------------------------------------------
//  Progression : { valides: { id: nombre de paliers réussis }, toutOuvert }
// ---------------------------------------------------------------------
function progressionVide() { return { valides: {}, toutOuvert: false }; }
function lireProgression(json) {
  const p = progressionVide();
  try {
    const x = JSON.parse(json);
    for (const e of TOUS) {
      const n = x.valides && x.valides[e.id];
      if (Number.isInteger(n) && n > 0) p.valides[e.id] = Math.min(PALIERS.length, n);
    }
    p.toutOuvert = x.toutOuvert === true;
  } catch (e) { /* rien d'enregistré ou données abîmées : on repart de zéro */ }
  return p;
}
function reussis(p, id) { return p.valides[id] || 0; }
function termine(p, id) { return reussis(p, id) >= PALIERS.length; }
// Une série = un type et un groupe de niveaux, ou les 20 Hanon ; le premier exercice de chaque série est toujours ouvert
function liste(type, groupe) { return type === 'hanon' ? HANON : (type === 'lecture' ? LECTURE : ECHAUFFEMENT).filter(e => e.groupe === groupe); }
function serie(ex) { return liste(ex.type, ex.groupe); }
function estOuvert(p, ex) {
  const s = serie(ex), i = s.findIndex(e => e.id === ex.id);
  return p.toutOuvert || i === 0 || reussis(p, ex.id) > 0 || termine(p, s[i - 1].id);
}
// On ne valide que le palier en cours ; rejouer un palier déjà réussi ne change rien.
function valider(p, id, palier) {
  if (palier !== reussis(p, id) || palier >= PALIERS.length) return p;
  return { ...p, valides: { ...p.valides, [id]: palier + 1 } };
}
function suivant(ex) { const s = serie(ex); return s[s.findIndex(e => e.id === ex.id) + 1] || null; }
function aFaire(p, exercices) { return exercices.find(e => !termine(p, e.id)) || null; }

const api = { PALIERS, GROUPES, liste, ECHAUFFEMENT, LECTURE, HANON, TOUS, midi, lire, infosMesure, bpmPalier,
  progressionVide, lireProgression, reussis, termine, estOuvert, valider, suivant, aFaire };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else global.Exercices = api;
})(typeof window !== 'undefined' ? window : globalThis);
