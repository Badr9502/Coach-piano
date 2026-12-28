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

test('20 échauffements avec doigtés, 30 lectures de 2 ou 3 mesures, identifiants uniques', () => {
  assert.equal(E.ECHAUFFEMENT.length, 20);
  assert.equal(E.LECTURE.length, 30);
  assert.equal(new Set(E.TOUS.map(e => e.id)).size, 50);
  for (const ex of E.LECTURE) assert.ok([2, 3].includes(E.lire(ex.droite || ex.gauche).length), ex.id);
  for (const ex of E.ECHAUFFEMENT) for (const m of ['droite', 'gauche'])
    for (const n of E.lire(ex[m]).flat()) assert.ok(n.doigt >= 1 && n.doigt <= 5, ex.id);
});

test('échauffement : doigtés jouables (le même doigt ne change pas de touche dans une mesure sauf passage du pouce)', () => {
  for (const ex of E.ECHAUFFEMENT) for (const main of ['droite', 'gauche']) for (const mesure of E.lire(ex[main])) {
    for (let i = 1; i < mesure.length; i++) {
      const a = mesure[i - 1], b = mesure[i], dm = b.midis[0] - a.midis[0], dd = (b.doigt - a.doigt) * (main === 'droite' ? 1 : -1);
      if (dm === 0) { assert.equal(Math.abs(dd), 0, ex.id); continue; }
      const passage = a.doigt === 1 || b.doigt === 1;
      assert.ok(Math.sign(dm) === Math.sign(dd) || (ex.passage && passage), `${ex.id} ${main} note ${i}`);
    }
  }
});

test('lecture de la notation : altérations, accords, durée qui se répète', () => {
  assert.equal(E.midi('C4'), 60); assert.equal(E.midi('E#3'), 53); assert.equal(E.midi('Bb3'), 58);
  const [m1, m2] = E.lire('G3+B3:4. R:8 C4@2 | D4');
  assert.deepEqual(m1[0].midis, [55, 59]); assert.equal(m1[0].long, 1.5);
  assert.deepEqual(m1[1].midis, []); assert.equal(m1[2].duree, '8'); assert.equal(m1[2].doigt, 2);
  assert.equal(m2[0].debut, 2.5);
  assert.throws(() => E.lire('H4'));
});

test('progression : 50, 75 puis 100 %, et seulement alors l’exercice suivant', () => {
  let p = E.progressionVide(); const [a, b] = E.ECHAUFFEMENT;
  assert.ok(E.estOuvert(p, a)); assert.ok(!E.estOuvert(p, b)); assert.ok(E.estOuvert(p, E.LECTURE[0]));
  assert.equal(E.valider(p, a.id, 2), p, 'pas de saut de palier');
  p = E.valider(p, a.id, 0); p = E.valider(p, a.id, 1);
  assert.ok(!E.estOuvert(p, b));
  p = E.valider(p, a.id, 2);
  assert.ok(E.termine(p, a.id)); assert.ok(E.estOuvert(p, b)); assert.ok(!E.estOuvert(p, E.ECHAUFFEMENT[2]));
  assert.equal(E.aFaire(p, E.ECHAUFFEMENT), b);
  assert.equal(E.valider(p, a.id, 0), p, 'rejouer ne change rien');
  assert.equal(E.suivant(E.ECHAUFFEMENT[19]), null);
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
  for (const ex of E.ECHAUFFEMENT) {
    const g = E.lire(ex.gauche).flat();
    E.lire(ex.droite).flat().forEach((n, i) => assert.equal((n.midis[0] - g[i].midis[0]) % 12, 0, ex.id));
  }
});
