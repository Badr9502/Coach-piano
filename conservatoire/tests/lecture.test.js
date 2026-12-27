import test from 'node:test'; import assert from 'node:assert/strict'; import * as L from '../src/lecture.js';
import { NOTES, COULEURS } from '../src/regles.js';
test('hauteurs exactes en clé de sol', () => { assert.deepEqual(NOTES.map(n => L.yNote(n)), [50, 45, 40, 35, 30, 25, 20]); }); // lignes à y = 0, 10, 20, 30, 40
test('le nom disparaît, puis la couleur, puis tout revient après une erreur', () => {
  const l = L.neuve(), v = () => [L.montreNom(l, 'Mi', 'progres'), L.montreCouleur(l, 'Mi', 'progres')]; assert.deepEqual(v(), [true, true]);
  for (let i = 0; i < 3; i++) L.apprendre(l, 'Mi', true); assert.deepEqual(v(), [false, true]); assert.deepEqual(L.sues(l), ['Mi']);
  for (let i = 0; i < 20; i++) L.apprendre(l, 'Mi', true); assert.deepEqual(v(), [false, false]);
  for (let i = 0; i < 3; i++) L.apprendre(l, 'Mi', false); assert.deepEqual(v(), [true, true]); assert.equal(l.Do, 0);
});
test('réglages toujours et jamais', () => { const l = L.neuve(); assert.equal(L.montreNom(l, 'Do', 'jamais'), false); l.Do = 8; assert.equal(L.montreNom(l, 'Do', 'toujours'), true); });
test('la consigne ne révèle le nom que s’il est affiché', () => { const l = L.neuve(); assert.match(L.svgLecture(['Sol'], l, 'progres', COULEURS), />Sol</); l.Sol = 3; assert.doesNotMatch(L.svgLecture(['Sol'], l, 'progres', COULEURS), /Sol/); });
test('progrès abîmés réparés', () => { assert.deepEqual(L.valider({ Do: 'x', Mi: 99, Sol: -4 }), { ...L.neuve(), Mi: 8 }); assert.deepEqual(L.valider(null), L.neuve()); });
test('le soupir s’affiche sans note et les notes jouées s’estompent', () => { const s = L.svgLecture(['Soupir'], L.neuve(), 'jamais', COULEURS); assert.match(s, /chut/); assert.doesNotMatch(s, /ellipse/); assert.equal(L.svgLecture(['Do', 'Mi'], L.neuve(), 'progres', COULEURS, false, 1).match(/opacity="0.28"/g).length, 1); });
test('hauteurs exactes en clé de fa : Fa sur la ligne de la clé, La en haut, Do dans le deuxième interligne', () => {
  assert.deepEqual(NOTES.map(n => L.yNote(n, 'fa')), [25, 20, 15, 10, 5, 0, -5]); // lignes : Sol 40, Si 30, Ré 20, Fa 10, La 0
  const s = L.svgLecture(['Fa'], L.neuve(), 'progres', COULEURS, false, 0, 'fa'); assert.match(s, /cy="10" rx/); assert.doesNotMatch(L.svgLecture(['Do'], L.neuve(), 'progres', COULEURS, false, 0, 'fa'), /H61"/); assert.match(L.svgLecture(['Fa'], { ...L.neuve(), Fa: 8 }, 'progres', COULEURS, false, 0, 'fa'), /quatrième ligne/);
});
test('grande portée : chaque note sur sa portée, réponse donnée pour une seule', () => {
  const s = L.svgGrande(['Do', 'Do'], ['sol', 'fa'], COULEURS); assert.doesNotMatch(s, /<text|ff7a4d/); assert.match(s, /clé de sol, sous la portée.* ; clé de fa, dans le deuxième interligne/); assert.equal(s.match(/<ellipse/g).length, 2); assert.equal(L.svgGrande(['Do', 'Do'], ['sol', 'fa'], COULEURS, 1).match(/<text/g).length, 1);
  assert.equal(L.svgLecture(['Ré', 'Fa', 'Ré'], {}, 'toujours', COULEURS, false, 0, 'fa', 0).match(/<text/g).length, 1); assert.doesNotMatch(L.svgLecture(['Ré'], {}, 'toujours', COULEURS, false, 0, 'fa', -1), /<text|aria-label="Ré/);
});
test('altérations : même touche, noms, place sur la portée et signe dessiné', () => {
  assert.deepEqual(L.BEMOLS.map(L.touche), ['Do♯', 'Ré♯', 'Fa♯', 'Sol♯', 'La♯']); assert.deepEqual(NOTES.map(L.demi), [0, 2, 4, 5, 7, 9, 11]); assert.equal(L.demi('Do♯'), 1); assert.equal(L.demi('Ré♭'), 1); assert.equal(L.autreNom('Si♭'), 'La♯'); assert.equal(L.dire('Mi♭'), 'Mi bémol'); assert.equal(L.touche('Mi'), 'Mi');
  assert.equal(L.yNote('Sol♯'), L.yNote('Sol')); assert.equal(L.yNote('Si♭', 'fa'), L.yNote('Si', 'fa')); assert.match(L.situer('Fa♯', 'sol'), /droite du Fa/); assert.match(L.situer('Si♭', 'sol'), /gauche du Si/);
  const s = L.svgLecture(['Fa♯', 'Sol'], {}, 'toujours', COULEURS, false, 0, 'sol', -1); assert.equal(s.match(/class="alt"/g).length, 1); assert.match(s, /avec un dièse/); assert.doesNotMatch(s, /<text|undefined|NaN/); assert.doesNotMatch(L.svgGrande(['Mi♭', 'Do'], ['fa', 'sol'], COULEURS, 0), /undefined|NaN/); assert.deepEqual(L.sues({ ...L.neuve(), 'Do♯': 8, Do: 8 }), ['Do']);
});
