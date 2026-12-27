import test from 'node:test'; import assert from 'node:assert/strict'; import { hauteur, nomNote } from '../src/piano.js';
const son = (f, sr) => Float32Array.from({ length: 4096 }, (_, i) => [1, .6, .35, .2].reduce((s, a, k) => s + a * Math.sin(2 * Math.PI * f * (k + 1) * i / sr), 0) * .2);
test('Do, Mi, Sol, La reconnus de l’octave 2 à 5', () => { for (const sr of [44100, 48000]) for (const [n, m] of [['Do', 36], ['Mi', 40], ['Sol', 43], ['La', 45]]) for (let o = 0; o < 4; o++) assert.equal(nomNote(hauteur(son(440 * 2 ** ((m + 12 * o - 69) / 12), sr), sr)), n, `${n} octave ${o + 2}`); });
test('autres notes et silence ignorés', () => { assert.equal(nomNote(hauteur(son(349.23, 48000), 48000)), null); assert.equal(nomNote(hauteur(new Float32Array(4096), 48000)), null); });
