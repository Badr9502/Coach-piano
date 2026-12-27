import test from 'node:test';
import assert from 'node:assert/strict';
import { RECETTES, NOTES, ELEMENTS, VISUELS, sort } from '../src/grimoire.js';

const TOUTES = NOTES.flatMap(a => NOTES.flatMap(b => NOTES.map(c => [a, b, c])));

test('les quatre recettes du livre', () => {
  assert.equal(sort(['Mi', 'Fa', 'Mi']).nom, 'Tornade de feu');
  assert.equal(sort(['Ré', 'Sol', 'Sol']).nom, 'Tempête électrique');
  assert.equal(sort(['Do', 'Ré', 'La']).nom, 'Sanctuaire de régénération');
  assert.equal(sort(['Si', 'Si', 'Sol']).nom, 'Éclipse foudroyante');
});

test('au moins 24 recettes, toutes différentes et logiques', () => {
  assert.ok(RECETTES.length >= 24);
  assert.equal(new Set(RECETTES.map(s => s.cle)).size, RECETTES.length);
  for (const s of RECETTES) assert.equal(sort(s.notes), s, s.nom);
});

test('les 343 suites donnent un sort complet, au nom unique', () => {
  assert.equal(TOUTES.length, 343);
  const elements = Object.values(ELEMENTS), noms = new Set();
  for (const n of TOUTES) {
    const s = sort(n);
    assert.deepEqual(s.notes, n);
    assert.ok(s.nom.length > 3 && s.nom.length < 45, s.nom);
    assert.ok(elements.includes(s.element));
    assert.ok(VISUELS.includes(s.visuel));
    assert.ok(/^\p{Lu}.*\.$/u.test(s.effet) && s.effet.length < 110, s.effet);
    assert.ok([1, 2, 3].includes(s.cout));
    assert.ok(['un', 'tous', 'equipe'].includes(s.cible));
    assert.ok(Number.isFinite(s.puissance) && Number.isFinite(s.soin));
    noms.add(s.nom);
  }
  assert.equal(noms.size, 343);
});

test('ce qui n’est pas trois notes ne donne rien', () => {
  for (const n of [null, undefined, [], ['Do'], ['Do', 'Ré', 'Ut'], ['Do', 'Ré', 'Mi', 'Fa'], 'Do Ré Mi']) assert.equal(sort(n), null);
});
