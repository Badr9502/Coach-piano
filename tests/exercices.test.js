// Lancer avec : node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../exercices.js');

test('chaque mesure de chaque main est complète, et les mains ont le même nombre de mesures', () => {
  for (const ex of E.TOUS) {
    const mains = ['droite', 'gauche'].filter(m => ex[m]).map(m => [m, E.lire(ex[m])]);
    assert.ok(mains.length, ex.id);
    for (const [main, mesures] of mains) {
      assert.equal(mesures.length, mains[0][1].length, ex.id);
      mesures.forEach((m, i) => assert.equal(m.reduce((s, n) => s + n.long, 0), E.infosMesure(ex).long, `${ex.id} ${main} mesure ${i + 1}`));
    }
  }
});

test('80 échauffements et 90 lectures, 20 nouveaux de chaque par groupe, identifiants uniques', () => {
  assert.equal(E.ECHAUFFEMENT.length, 80);
  assert.equal(E.LECTURE.length, 90);
  assert.equal(new Set(E.TOUS.map(e => e.id)).size, 190);
  const compte = (re, groupe) => E.TOUS.filter(e => re.test(e.id) && e.groupe === groupe).length;
  for (const [g, lettre] of [['debutant', 'd'], ['intermediaire', 'i'], ['avance', 'a']]) {
    assert.equal(compte(new RegExp('^' + lettre), g), 20, g);
    assert.equal(compte(/^p/, g), 20, g);
  }
  for (const ex of E.LECTURE) assert.ok([2, 3].includes(E.lire(ex.droite || ex.gauche).length), ex.id);
  for (const ex of [...E.ECHAUFFEMENT, ...E.HANON]) for (const m of ['droite', 'gauche']) for (const n of E.lire(ex[m]).flat()) {
    assert.equal(n.doigts.length, n.noms.length, ex.id);
    assert.ok(n.doigts.every(d => d >= 1 && d <= 5), ex.id);
  }
});

test('niveaux de 1 à 10, listes rangées du plus facile au plus difficile', () => {
  assert.deepEqual(E.GROUPES.flatMap(g => g.niveaux), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (const l of [E.ECHAUFFEMENT, E.LECTURE]) l.forEach((e, i) => assert.ok(!i || e.niveau >= l[i - 1].niveau, e.id));
  for (const g of E.GROUPES) for (const n of g.niveaux) for (const t of ['echauffement', 'lecture'])
    assert.ok(E.liste(t, g.id).some(e => e.niveau === n), `${t} niveau ${n}`);
});

test('échauffement : doigtés jouables (le même doigt ne change pas de touche dans une mesure sauf passage du pouce)', () => {
  for (const ex of [...E.ECHAUFFEMENT, ...E.HANON]) for (const main of ['droite', 'gauche']) for (const mesure of E.lire(ex[main])) {
    for (let i = 1; i < mesure.length; i++) {
      const a = mesure[i - 1], b = mesure[i], dm = b.midis[0] - a.midis[0], dd = (b.doigts[0] - a.doigts[0]) * (main === 'droite' ? 1 : -1);
      if (ex.glisse) continue; // même main déplacée en bloc
      if (dm === 0) { if (!ex.relais) assert.equal(Math.abs(dd), 0, ex.id); continue; }
      const passage = a.doigts[0] === 1 || b.doigts[0] === 1;
      assert.ok(Math.sign(dm) === Math.sign(dd) || (ex.passage && passage), `${ex.id} ${main} note ${i}`);
    }
  }
});

test('lecture de la notation : altérations, accords, durée qui se répète', () => {
  assert.equal(E.midi('C4'), 60); assert.equal(E.midi('E#3'), 53); assert.equal(E.midi('Bb3'), 58);
  const [m1, m2] = E.lire('G3+B3:4. R:8 C4@2 | D4');
  assert.deepEqual(m1[0].midis, [55, 59]); assert.equal(m1[0].long, 1.5);
  assert.deepEqual(m1[1].midis, []); assert.equal(m1[2].duree, '8'); assert.deepEqual(m1[2].doigts, [2]);
  assert.equal(m2[0].debut, 2.5);
  assert.throws(() => E.lire('H4'));
});

test('progression : 50, 75 puis 100 %, et seulement alors l’exercice suivant', () => {
  let p = E.progressionVide(); const [a, b, c] = E.ECHAUFFEMENT;
  assert.ok(E.estOuvert(p, a)); assert.ok(!E.estOuvert(p, b)); assert.ok(E.estOuvert(p, E.LECTURE[0]));
  assert.equal(E.valider(p, a.id, 2), p, 'pas de saut de palier');
  p = E.valider(p, a.id, 0); p = E.valider(p, a.id, 1);
  assert.ok(!E.estOuvert(p, b));
  p = E.valider(p, a.id, 2);
  assert.ok(E.termine(p, a.id)); assert.ok(E.estOuvert(p, b)); assert.ok(!E.estOuvert(p, c));
  assert.equal(E.aFaire(p, E.ECHAUFFEMENT), b);
  assert.equal(E.valider(p, a.id, 0), p, 'rejouer ne change rien');
  for (const g of E.GROUPES) for (const t of ['echauffement', 'lecture']) {
    const l = E.liste(t, g.id);
    assert.ok(E.estOuvert(E.progressionVide(), l[0]), 'chaque série commence ouverte');
    assert.equal(E.suivant(l[l.length - 1]), null);
  }
});

test('progression enregistrée abîmée : on repart de zéro sans planter', () => {
  for (const s of [null, '', '{', 'null', '{"valides":{"e1":"x","zz":3}}']) assert.deepEqual(E.lireProgression(s), E.progressionVide());
  assert.deepEqual(E.lireProgression('{"valides":{"e1":9},"toutOuvert":true}'), { valides: { e1: 3 }, toutOuvert: true });
});

test('tempo des paliers', () => {
  assert.deepEqual([0, 1, 2].map(i => E.bpmPalier({ tempo: 100 }, i)), [50, 75, 100]);
});

test('gammes : les bonnes altérations, et les deux mains à distance d’octaves', () => {
  const notes = (id, main) => E.lire(E.TOUS.find(e => e.id === id)[main])[0].map(n => n.noms[0]).join(' ');
  assert.equal(notes('e15', 'droite'), 'G4 A4 B4 C5 D5 E5 F#5 G5');
  assert.equal(notes('e16', 'gauche'), 'F2 G2 A2 Bb2 C3 D3 E3 F3');
  assert.equal(notes('e17', 'droite'), 'A3 B3 C4 D4 E4 F4 G#4 A4');
  // le Hanon nº 20 finit sur une sixte à droite et une octave à gauche
  for (const ex of [...E.ECHAUFFEMENT, ...E.HANON]) {
    if (ex.contraire) continue;
    const g = E.lire(ex.gauche).flat();
    E.lire(ex.droite).flat().forEach((n, i) => (ex.id === 'h20' && n.long === 2) || assert.equal((n.midis[0] - g[i].midis[0]) % 12, 0, ex.id));
  }
});

test('jouabilité : aucun accord plus large qu’une octave par main, notes dans un registre lisible', () => {
  for (const ex of E.TOUS) for (const main of ['droite', 'gauche']) if (ex[main]) for (const n of E.lire(ex[main]).flat()) {
    if (!n.midis.length) continue;
    const ecart = Math.max(...n.midis) - Math.min(...n.midis);
    assert.ok(ecart <= 12, `${ex.id} ${main} ${n.noms}`);
    const [bas, haut] = main === 'droite' ? [55, 89] : [36, 70];
    assert.ok(n.midis.every(m => m >= bas && m <= haut), `${ex.id} ${main} ${n.noms}`);
  }
});

test('Hanon : 20 exercices dans l’ordre, qui montent d’un degré par mesure puis redescendent, sans trou', () => {
  assert.deepEqual(E.HANON.map(e => e.id), Array.from({ length: 20 }, (_, i) => 'h' + (i + 1)));
  assert.ok(E.estOuvert(E.progressionVide(), E.HANON[0])); assert.ok(!E.estOuvert(E.progressionVide(), E.HANON[1]));
  assert.equal(E.suivant(E.HANON[9]).id, 'h11'); assert.equal(E.suivant(E.HANON[19]), null);
  const notes = (id, main, i) => E.lire(E.HANON.find(e => e.id === id)[main])[i].map(n => n.noms[0][0] + n.doigts[0]).join(' ');
  assert.equal(notes('h1', 'droite', 0), 'C1 E2 F3 G4 A5 G4 F3 E2');
  assert.equal(notes('h1', 'gauche', 0), 'C5 E4 F3 G2 A1 G2 F3 E4');
  const degre = n => 'CDEFGAB'.indexOf(n.noms[0][0]) + 7 * Number(n.noms[0].slice(-1));
  for (const ex of E.HANON) for (const main of ['droite', 'gauche']) {
    const m = E.lire(ex[main]), corps = m.slice(0, -1), pas = corps.slice(1).map((x, i) => degre(x[2]) - degre(corps[i][2]));
    assert.ok(corps.every(x => x.length === 8), ex.id);
    assert.ok(pas.filter(p => p === 1).length >= 5 && pas.filter(p => p === -1).length >= 5, `${ex.id} ${pas}`);
    assert.equal(m.at(-1)[0].noms[0][0], ex.id === 'h20' && main === 'droite' ? 'E' : 'C', ex.id);
    m.flat().slice(1).forEach((n, i) => assert.ok(Math.abs(degre(n) - degre(m.flat()[i])) <= 7, `${ex.id} ${main} saut`));
  }
});
