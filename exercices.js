// =====================================================================
//  Exercices et progression (sans affichage : testable avec Node)
//  Notation : "C4:8@1" = Do4, croche, doigt 1. La durée et ":" se répètent
//  jusqu'au prochain changement. Accord "G3+B3+D4", silence "R", mesure "|".
//  Durées : 1 ronde, 2 blanche, 4 noire, 8 croche, 16 double, "." = pointée.
// =====================================================================
(function (global) {
'use strict';

const DEGRES = 'CDEFGAB';
const DEMI_TONS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PALIERS = [50, 75, 100];

function midi(nom) {
  const m = /^([A-G])(##|bb|#|b)?(\d)$/.exec(nom);
  if (!m) throw new Error('Note illisible : ' + nom);
  const alt = { '#': 1, b: -1, '##': 2, bb: -2 }[m[2]] || 0;
  return (Number(m[3]) + 1) * 12 + DEMI_TONS[m[1]] + alt;
}

function longueur(duree) { // en noires
  return 4 / parseFloat(duree) * (duree.endsWith('.') ? 1.5 : 1);
}

// Texte -> [[{ noms, midis, duree, long, debut, doigt }]], une liste par mesure
function lire(texte) {
  let duree = '4', debut = 0;
  return texte.split('|').map(mesure => mesure.trim().split(/\s+/).map(mot => {
    const m = /^([^:@]+)(?::(\d+\.?))?(?:@(\d))?$/.exec(mot);
    if (!m) throw new Error('Mot illisible : ' + mot);
    if (m[2]) duree = m[2];
    const noms = m[1] === 'R' ? [] : m[1].split('+');
    const n = { noms, midis: noms.map(midi), duree, long: longueur(duree), debut, doigt: m[3] ? Number(m[3]) : null };
    debut += n.long;
    return n;
  }));
}

// ---------------------------------------------------------------------
//  Échauffement : les deux mains jouent la même chose à une octave d'écart
// ---------------------------------------------------------------------
const ARMURES = { C: '', G: 'F#', D: 'F# C#', F: 'Bb', Eb: 'Bb Eb Ab' };
function nomDegre(d, octave, alterations) { // degré 0 = Do ; alterations : 'F# Bb'...
  const lettre = DEGRES[((d % 7) + 7) % 7];
  return (alterations.split(' ').find(a => a[0] === lettre) || lettre) + (octave + Math.floor(d / 7));
}

// mesures : [degrés, doigts main droite, doigts main gauche, durées éventuelles]
function deuxMains(mesures, { armure = 'C', accidents = '', octaves = [4, 3] } = {}) {
  const alterations = (accidents + ' ' + ARMURES[armure]).trim();
  const ecrire = (octave, main) => mesures.map(([degres, d, g, durees]) =>
    degres.map((x, i) => `${nomDegre(x, octave, alterations)}:${durees ? durees[i] : 8}@${(main === 'd' ? d : g)[i]}`).join(' ')).join(' | ');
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
  const [dm, gm, dd, gd] = doigts;
  return { passage: true, ...deuxMains([
    [[0, 1, 2, 3, 4, 5, 6, 7].map(d => d + tonique), dm, gm], [[6, 5, 4, 3, 2, 1, 0].map(d => d + tonique), dd, gd, FINALE],
    [[tonique], '1', '5', ['1']]], options) };
}
const DOIGTS_DO = ['12312345', '54321321', '4321321', '2312345'];

// Range une liste dans l'ordre de travail voulu ; les identifiants ne changent jamais (progression enregistrée)
function ranger(liste, ordre) { return ordre.split(' ').map(id => liste.find(e => e.id === id)); }

const ECHAUFFEMENT = ranger([
  { id: 'e1', titre: 'Cinq doigts', but: 'Un doigt par touche, main immobile. Chaque note a la même force.', tempo: 100,
    ...deuxMains([[[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234'], [[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234'], RONDE_DO]) },
  { id: 'e2', titre: 'Notes répétées', but: 'Le poignet reste souple, le doigt garde le contact avec la touche.', tempo: 100,
    ...deuxMains([[[0, 0, 1, 1, 2, 2, 3, 3], '11223344', '55443322'], [[4, 4, 3, 3, 2, 2, 1, 1], '55443322', '11223344'], RONDE_DO]) },
  { id: 'e3', titre: 'Tierces brisées', but: 'Un doigt sur deux : écoute que les notes ne se chevauchent pas.', tempo: 104,
    ...deuxMains([[[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124'], [[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124'], RONDE_DO]) },
  { id: 'e4', titre: 'Montée et descente', source: "D'après Hanon", but: "Écarte les deux premiers doigts, puis avance d'une touche à chaque mesure.", tempo: 108,
    ...hanon([0, 2, 3, 4, 5, 4, 3, 2], '12345432', '54321234') },
  { id: 'e5', titre: 'Grand écart', source: "D'après Hanon", but: 'Ouvre la main du pouce au petit doigt sans la crisper.', tempo: 108,
    ...hanon([0, 2, 5, 4, 3, 4, 3, 2], '12543432', '53123234') },
  { id: 'e6', titre: 'Aller-retour', source: "D'après Hanon", but: 'Le 3 et le 4 travaillent : lève-les autant que les autres.', tempo: 112,
    ...hanon([0, 2, 5, 4, 3, 2, 3, 4], '12543234', '53123432') },
  { id: 'e7', titre: 'Doigts croisés 4 et 5', source: "D'après Hanon", but: 'Les doigts faibles alternent. Ralentis si le son devient inégal.', tempo: 112,
    ...hanon([0, 5, 4, 5, 3, 4, 2, 3], '15453423', '51213243') },
  { id: 'e8', titre: 'Trilles lents', but: 'Deux doigts voisins alternent, le reste de la main ne bouge pas.', tempo: 116,
    ...deuxMains([[[0, 1, 0, 1, 1, 2, 1, 2], '12122323', '54544343'], [[2, 3, 2, 3, 3, 4, 3, 4], '34344545', '32322121'], RONDE_DO]) },
  { id: 'e9', titre: 'Gamme de Do', but: 'Le pouce passe sous la main sans la faire sursauter.', tempo: 116, ...gamme(0, DOIGTS_DO) },
  { id: 'e10', titre: 'Arpèges', but: "La main accompagne le mouvement, le coude suit. Do, Fa, Sol, puis Do.", tempo: 112,
    ...deuxMains([[[0, 2, 4, 7, 4, 2, 0], '1235321', '5421245', FINALE], [[0, 3, 5, 7, 5, 3, 0], '1245421', '5321235', FINALE],
      [[-1, 1, 4, 6, 4, 1, -1], '1245421', '5421245', FINALE], RONDE_DO]) },
  { id: 'e11', titre: 'Note pivot', but: 'Le petit doigt répète Sol tout doucement, les autres doigts chantent.', tempo: 104,
    ...deuxMains([[[0, 4, 1, 4, 2, 4, 3, 4], '15253545', '51413121'], [[0, 4, 1, 4, 2, 4, 3, 4], '15253545', '51413121'], RONDE_DO]) },
  { id: 'e12', titre: 'Sixte ouverte', source: 'À la manière de Hanon', but: "Un grand saut, puis les doigts reviennent un par un.", tempo: 108,
    ...hanon([0, 5, 4, 3, 2, 3, 4, 2], '15432342', '51234324') },
  { id: 'e13', titre: 'Zigzag', source: 'À la manière de Hanon', but: 'Deux pas en avant, un pas en arrière. Garde les croches bien égales.', tempo: 108,
    ...hanon([0, 2, 3, 2, 4, 3, 5, 4], '12324354', '54342312') },
  { id: 'e14', titre: 'Ciseaux', source: 'À la manière de Hanon', but: 'Les doigts se croisent en tierces : joue près des touches.', tempo: 112,
    ...hanon([0, 3, 2, 4, 3, 5, 4, 2], '13243542', '53423124') },
  { id: 'e15', titre: 'Gamme de Sol', but: 'Mêmes doigtés que Do. Le Fa est dièse : avance un peu la main vers les touches noires.', tempo: 116,
    ...gamme(4, DOIGTS_DO, { armure: 'G', octaves: [4, 2] }) },
  { id: 'e16', titre: 'Gamme de Fa', but: 'Attention, à droite le pouce passe après le 4, juste après le Si bémol.', tempo: 112,
    ...gamme(3, ['12341234', '54321321', '3214321', '2312345'], { armure: 'F', octaves: [4, 2] }) },
  { id: 'e17', titre: 'Gamme de La mineur', but: 'Mineure harmonique : le Sol dièse crée un grand pas entre Fa et Sol.', tempo: 108,
    ...gamme(5, DOIGTS_DO, { accidents: 'G#', octaves: [3, 2] }) },
  { id: 'e18', titre: 'Doubles croches', but: 'Quatre notes par clic. Pense par groupes, pas note par note.', tempo: 76, mesure: '2/4',
    ...deuxMains([[[0, 1, 2, 3, 4, 3, 2, 1], '12345432', '54321234', Array(8).fill('16')], [[0, 2, 1, 3, 2, 4, 3, 1], '13243542', '53423124', Array(8).fill('16')], [[0], '1', '5', ['2']]]) },
  { id: 'e19', titre: 'Arpège sur deux octaves', but: "Le bras emmène la main ; le passage du pouce ne s'entend pas.", tempo: 104, passage: true,
    ...deuxMains([[[0, 2, 4, 7, 9, 11, 14], '1231235', '5421421', FINALE], [[11, 9, 7, 4, 2, 0], '321321', '241245', ['8', '8', '8', '8', '8', '4.']]], { octaves: [4, 2] }) },
  { id: 'e20', titre: 'Gamme chromatique', but: 'Toutes les touches, une par une. Le 3 joue les noires, la main reste petite.', tempo: 104, passage: true, armure: 'C',
    droite: 'C4:8@1 C#4@3 D4@1 D#4@3 E4@1 F4@2 F#4@3 G4@1 | G#4:8@3 A4@1 A#4@3 B4@1 C5:2@2 | B4:8@1 Bb4@3 A4@1 Ab4@3 G4@1 Gb4@3 F4@2 E4@1 | Eb4:8@3 D4@1 Db4:4@3 C4:2@1',
    gauche: 'C3:8@1 C#3@3 D3@1 D#3@3 E3@2 F3@1 F#3@3 G3@1 | G#3:8@3 A3@1 A#3@3 B3@2 C4:2@1 | B3:8@2 Bb3@3 A3@1 Ab3@3 G3@1 Gb3@3 F3@1 E3@2 | Eb3:8@3 D3@1 Db3:4@3 C3:2@1' },
].map(e => ({ mesure: '4/4', ...e, type: 'echauffement' })),
'e1 e2 e3 e11 e4 e5 e12 e6 e13 e7 e14 e8 e9 e15 e16 e10 e17 e18 e19 e20');

// ---------------------------------------------------------------------
//  Lecture : extraits de 2 ou 3 mesures, œuvres du domaine public,
//  regravés ici (parfois transposés ou simplifiés, c'est alors indiqué)
// ---------------------------------------------------------------------
const LECTURE = ranger([
  { id: 'l1', titre: 'Au clair de la lune', source: 'Air traditionnel', depart: 'Pouce droit sur Do.', tempo: 80,
    droite: 'C4:8 C4 C4 D4 E4:4 D4 | C4:8 E4 D4 D4 C4:2' },
  { id: 'l2', titre: "Ode à la joie", source: 'Beethoven, transposé en Do', depart: 'Troisième doigt droit sur Mi.', tempo: 108,
    droite: 'E4:4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4' },
  { id: 'l3', titre: 'Frère Jacques', source: 'Air traditionnel', depart: 'Pouce droit sur Do.', tempo: 112,
    droite: 'C4:4 D4 E4 C4 | C4 D4 E4 C4 | E4 F4 G4:2' },
  { id: 'l4', titre: "J'ai du bon tabac", source: 'Air traditionnel', depart: 'Petit doigt gauche sur Do, en clé de fa.', tempo: 112,
    gauche: 'C3:4 D3 E3 C3 | D3:2 D3:4 E3 | F3:2 F3' },
  { id: 'l5', titre: 'Ah ! vous dirai-je, maman', source: 'Air traditionnel', depart: 'Pouce droit sur Do. La main se déplace pour le La.', tempo: 84,
    droite: 'C4:8 C4 G4 G4 A4 A4 G4:4 | F4:8 F4 E4 E4 D4 D4 C4:4' },
  { id: 'l6', titre: 'Jingle Bells', source: 'Pierpont', depart: 'Troisième doigt droit sur Mi.', tempo: 120,
    droite: 'E4:4 E4 E4:2 | E4:4 G4 C4:4. D4:8 | E4:1' },
  { id: 'l7', titre: 'Ode à la joie, deux mains', source: 'Beethoven, accompagnement simplifié', depart: 'Main droite sur Mi, petit doigt gauche sur Do.', tempo: 100,
    droite: 'E4:4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4', gauche: 'C3:1 | G3:2 G3 | C3:1' },
  { id: 'l8', titre: 'Symphonie du Nouveau Monde', source: 'Dvořák, transposé en Do', depart: 'Troisième doigt droit sur Mi. Attention aux notes pointées.', tempo: 60,
    droite: 'E4:8. G4:16 G4:4 E4:8. D4:16 C4:4 | D4:8. E4:16 G4:8. E4:16 D4:2' },
  { id: 'l9', titre: 'Menuet en Sol', source: 'Petzold, cahier d’Anna Magdalena Bach', depart: 'Petit doigt droit sur Ré. Fa est dièse.', tempo: 112, mesure: '3/4', armure: 'G',
    droite: 'D5:4 G4:8 A4 B4 C5 | D5:4 G4 G4 | E5 C5:8 D5 E5 F#5' },
  { id: 'l10', titre: 'Canon, la basse', source: 'Pachelbel', depart: 'Main gauche, commence sur Ré. Fa et Do sont dièses.', tempo: 80, armure: 'D',
    gauche: 'D3:4 A2 B2 F#2 | G2 D2 G2 A2 | D3:1' },
  { id: 'l11', titre: 'Greensleeves', source: 'Air traditionnel', depart: 'Main droite, commence sur Do aigu. Compte six croches par mesure.', tempo: 144, mesure: '6/8',
    droite: 'C5:4 D5:8 E5:8. F5:16 E5:8 | D5:4 B4:8 G4:8. A4:16 B4:8 | C5:4 A4:8 A4:8. G#4:16 A4:8' },
  { id: 'l12', titre: 'Menuet en Sol, deux mains', source: 'Petzold, cahier d’Anna Magdalena Bach', depart: 'Petit doigt droit sur Ré, accord de Sol à gauche.', tempo: 104, mesure: '3/4', armure: 'G',
    droite: 'D5:4 G4:8 A4 B4 C5 | D5:4 G4 G4', gauche: 'G3+B3+D4:2 A3:4 | B3:2.' },
  { id: 'l13', titre: "Dans l'antre du roi de la montagne", source: 'Grieg', depart: 'Main gauche, commence sur Si. Surveille les altérations de la mesure 2.', tempo: 112, armure: 'D',
    gauche: 'B2:8 C#3 D3 E3 F#3 D3 F#3:4 | E#3:8 C#3 E#3:4 E3:8 C3 E3:4 | B2:8 C#3 D3 E3 F#3 D3 F#3 B3' },
  { id: 'l14', titre: 'Sonate facile', source: 'Mozart, K. 545, main gauche une octave plus bas', depart: 'Main droite sur Do aigu, petit doigt gauche sur Do.', tempo: 112,
    droite: 'C5:2 E5:4 G5 | B4:4. C5:16 D5 C5:4 R', gauche: 'C3:8 G3 E3 G3 C3 G3 E3 G3 | D3 G3 F3 G3 C3 G3 E3 G3' },
  { id: 'l15', titre: 'La lettre à Élise', source: 'Beethoven', depart: 'Main droite sur Mi aigu. La gauche entre à la mesure 2.', tempo: 120, mesure: '3/8',
    droite: 'E5:16 D#5 E5 B4 D5 C5 | A4:8 R:16 C4 E4 A4 | B4:8 R:16 E4 G#4 B4', gauche: 'R:4. | A2:16 E3 A3 R:8. | E2:16 E3 G#3 R:8.' },
  { id: 'l16', titre: 'When the Saints Go Marching In', source: 'Air traditionnel', depart: 'Pouce droit sur Do. Compte le silence du début.', tempo: 132,
    droite: 'R:4 C4 E4 F4 | G4:1 | R:4 C4 E4 F4' },
  { id: 'l17', titre: "Sur le pont d'Avignon", source: 'Air traditionnel', depart: 'Deuxième doigt droit sur Do. La mélodie descend jusqu’au Sol grave.', tempo: 92,
    droite: 'C4:8 C4 C4:4 D4:8 D4 D4:4 | E4:8 F4 G4 C4 B3 C4 D4 G3' },
  { id: 'l18', titre: 'La Surprise', source: 'Haydn, symphonie n° 94, à la main gauche', depart: 'Petit doigt gauche sur Do.', tempo: 72, mesure: '2/4',
    gauche: 'C3:8 C3 E3 E3 | G3 G3 E3:4 | F3:8 F3 D3 D3' },
  { id: 'l19', titre: 'Cancan', source: 'Offenbach, Orphée aux Enfers, transposé en Do', depart: 'Pouce droit sur Do.', tempo: 116, mesure: '2/4',
    droite: 'C4:2 | D4:8 F4 E4 D4 | G4:4 G4' },
  { id: 'l20', titre: 'Au matin', source: 'Grieg, Peer Gynt, transposé en Do', depart: 'Petit doigt droit sur Sol. Compte six croches par mesure.', tempo: 138, mesure: '6/8',
    droite: 'G4:8 E4 D4 C4 D4 E4 | G4:8 E4 D4 C4 D4:16 E4 D4 E4 | G4:8 E4 G4 A4 E4 A4' },
  { id: 'l21', titre: 'Le Printemps', source: 'Vivaldi, Les Quatre Saisons, transposé en Do', depart: 'Troisième doigt droit sur Mi.', tempo: 88,
    droite: 'E4:8 E4 E4 D4:16 C4 G4:4. G4:16 F4 | E4:8 E4 E4 D4:16 C4 G4:2' },
  { id: 'l22', titre: 'Joyeux anniversaire', source: 'Mildred et Patty Hill', depart: 'Pouce droit sur Sol. La mélodie part sur le troisième temps.', tempo: 100, mesure: '3/4',
    droite: 'R:2 G4:8. G4:16 | A4:4 G4 C5 | B4:2.' },
  { id: 'l23', titre: 'Berceuse', source: 'Brahms, transposée en Do', depart: 'Deuxième doigt droit sur Mi. Départ sur le troisième temps.', tempo: 84, mesure: '3/4',
    droite: 'R:2 E4:8 E4 | G4:4. E4:8 E4:4 | G4:4 R E4:8 G4' },
  { id: 'l24', titre: 'Petite musique de nuit', source: 'Mozart, une octave plus bas', depart: 'Main droite sur Sol, pouce prêt sur Ré. Coupe bien les silences.', tempo: 120, armure: 'G',
    droite: 'G4:4 R:8 D4 G4:4 R:8 D4 | G4:8 D4 G4 B4 D5:4 R | C5:4 R:8 A4 C5:4 R:8 A4' },
  { id: 'l25', titre: 'Air du toréador', source: 'Bizet, Carmen', depart: 'Quatrième doigt droit sur Do aigu. Si est bémol.', tempo: 104, armure: 'F',
    droite: 'C5:4 D5:8. C5:16 A4:4 A4 | A4:8. G4:16 A4:8. Bb4:16 A4:2' },
  { id: 'l26', titre: 'Le Lac des cygnes', source: 'Tchaïkovski, transposé en La mineur', depart: 'Petit doigt droit sur Mi aigu.', tempo: 92,
    droite: 'E5:2 A4:8 B4 C5 D5 | E5:4. C5:8 E5:4. C5:8 | E5:4. A4:8 C5 A4 F4 C5' },
  { id: 'l27', titre: 'Cinquième symphonie', source: 'Beethoven', depart: 'Les deux mains à l’octave, sur Sol. Si, Mi et La sont bémols.', tempo: 144, mesure: '2/4', armure: 'Eb',
    droite: 'R:8 G4 G4 G4 | Eb4:2 | R:8 F4 F4 F4', gauche: 'R:8 G3 G3 G3 | Eb3:2 | R:8 F3 F3 F3' },
  { id: 'l28', titre: 'Canon, deux mains', source: 'Pachelbel', depart: 'Main droite sur Fa dièse aigu, main gauche sur Ré.', tempo: 80, armure: 'D',
    droite: 'F#5:4 E5 D5 C#5 | B4 A4 B4 C#5 | D5:1', gauche: 'D3:4 A2 B2 F#2 | G2 D2 G2 A2 | D3:1' },
  { id: 'l29', titre: 'Gymnopédie n° 1', source: 'Satie', depart: 'La main gauche joue la basse, puis saute vers l’accord. Lent et doux.', tempo: 76, mesure: '3/4', armure: 'D',
    droite: 'R:4 F#5 A5 | G5 F#5 C#5 | B4 C#5 D5', gauche: 'G2:4 B3+D4+F#4:2 | D2:4 A3+C#4+F#4:2 | G2:4 B3+D4+F#4:2' },
  { id: 'l30', titre: 'Invention n° 1', source: 'Bach, sans les ornements', depart: 'La main gauche répond à la droite, une demi-mesure plus tard.', tempo: 66,
    droite: 'R:16 C4 D4 E4 F4 D4 E4 C4 G4:8 C5 B4 C5 | D5:16 G4 A4 B4 C5 A4 B4 G4 D5:8 G5 F5 G5',
    gauche: 'R:2 R:16 C3 D3 E3 F3 D3 E3 C3 | G3:8 G2 R:4 R:16 G3 A3 B3 C4 A3 B3 G3' },
].map(e => ({ mesure: '4/4', armure: 'C', ...e, type: 'lecture' })),
'l1 l2 l3 l16 l4 l17 l5 l18 l6 l19 l7 l20 l8 l21 l22 l9 l23 l10 l24 l11 l25 l12 l26 l27 l13 l28 l14 l15 l29 l30');

const TOUS = [...ECHAUFFEMENT, ...LECTURE];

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
function serie(ex) { return ex.type === 'lecture' ? LECTURE : ECHAUFFEMENT; }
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
function aFaire(p, liste) { return liste.find(e => !termine(p, e.id)) || null; }

const api = { PALIERS, ECHAUFFEMENT, LECTURE, TOUS, midi, lire, infosMesure, bpmPalier,
  progressionVide, lireProgression, reussis, termine, estOuvert, valider, suivant, aFaire };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else global.Exercices = api;
})(typeof window !== 'undefined' ? window : globalThis);
