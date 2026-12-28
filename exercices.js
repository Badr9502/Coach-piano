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
function nomDegre(d, octave) { return DEGRES[((d % 7) + 7) % 7] + (octave + Math.floor(d / 7)); }

// mesures : [degrés, doigts main droite, doigts main gauche, durées éventuelles]
function deuxMains(mesures) {
  const ecrire = (octave, main) => mesures.map(([degres, d, g, durees]) =>
    degres.map((x, i) => `${nomDegre(x, octave)}:${durees ? durees[i] : 8}@${(main === 'd' ? d : g)[i]}`).join(' ')).join(' | ');
  return { droite: ecrire(4, 'd'), gauche: ecrire(3, 'g') };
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

const ECHAUFFEMENT = [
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
  { id: 'e9', titre: 'Gamme de Do', but: 'Le pouce passe sous la main sans la faire sursauter.', tempo: 116,
    ...deuxMains([[[0, 1, 2, 3, 4, 5, 6, 7], '12312345', '54321321'], [[6, 5, 4, 3, 2, 1, 0], '4321321', '2312345', FINALE], RONDE_DO]) },
  { id: 'e10', titre: 'Arpèges', but: "La main accompagne le mouvement, le coude suit. Do, Fa, Sol, puis Do.", tempo: 112,
    ...deuxMains([[[0, 2, 4, 7, 4, 2, 0], '1235321', '5421245', FINALE], [[0, 3, 5, 7, 5, 3, 0], '1245421', '5321235', FINALE],
      [[-1, 1, 4, 6, 4, 1, -1], '1245421', '5421245', FINALE], RONDE_DO]) },
].map(e => ({ ...e, type: 'echauffement', mesure: '4/4', armure: 'C' }));

// ---------------------------------------------------------------------
//  Lecture : extraits de 2 ou 3 mesures, œuvres du domaine public,
//  regravés ici (parfois transposés ou simplifiés, c'est alors indiqué)
// ---------------------------------------------------------------------
const LECTURE = [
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
].map(e => ({ mesure: '4/4', armure: 'C', ...e, type: 'lecture' }));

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
