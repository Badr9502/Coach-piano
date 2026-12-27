import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../src/entrainement.js'; import { neuve } from '../src/lecture.js'; import { graine } from '../outils/equilibre.mjs';
const sues = () => Object.fromEntries(Object.keys(neuve()).map(n => [n, 8]));
test('chaque palier se termine, avec ses seules notes et jamais deux fois la même de suite', () => {
  for (const c of Object.keys(E.PALIERS)) for (let g = 0; g < 40; g++) { const l = E.creer(c, g % 2 ? neuve() : sues(), graine(g)), r = graine(g + 99); let avant, tours = 0;
    while (!l.fini && tours++ < 200) { const n = E.attendue(l); assert.ok(l.notes.includes(n)); if (!l.faute) { assert.notEqual(n, avant); } if (r() < .3) { E.repondre(l, l.notes.find(x => x !== n)); assert.equal(E.attendue(l), n); } avant = n; E.repondre(l, n, 1); }
    assert.ok(l.fini); assert.equal(l.fait, l.questions); assert.equal(E.repondre(l, 'Do'), null); }
});
test('une note inconnue est montrée d’abord, sans compter ; une note connue ne l’est pas', () => {
  const l = E.creer('trois', neuve(), graine(1)); assert.ok(l.presente); assert.equal(E.repondre(l, E.attendue(l), 1).compte, false); assert.equal(l.lues, 0); assert.equal(E.creer('trois', sues(), graine(1)).presente, false); assert.equal(E.creer('phrases', neuve(), graine(1)).presente, false);
});
test('une erreur compte une fois, il faut jouer la bonne note, et elle revient', () => {
  const l = E.creer('gamme', sues(), graine(3)), n = E.attendue(l), faux = l.notes.find(x => x !== n); assert.deepEqual(E.repondre(l, faux), { juste: false, note: n, compte: true }); assert.equal(E.repondre(l, faux).compte, false); assert.equal(E.repondre(l, n).compte, false);
  const suite = []; for (let i = 0; i < 6; i++) { suite.push(E.attendue(l)); E.repondre(l, E.attendue(l), 1); } assert.ok(suite.includes(n)); assert.equal(l.ratees[n], 1); assert.deepEqual(E.bilan(l).revoir, [n]);
});
test('bilan : taux, temps et conseil', () => {
  const l = E.creer('trois', sues(), graine(5)); while (!l.fini) E.repondre(l, E.attendue(l), 2); assert.deepEqual(E.bilan(l), { lues: 12, justes: 12, taux: 100, secondes: 2, revoir: [], conseil: 'cinq' }); assert.equal(E.suivant('phrases'), null);
});
test('les notes mal connues reviennent plus souvent', () => {
  const s = { ...sues(), La: 1 }; let la = 0, d = 0; for (let g = 0; g < 60; g++) { const l = E.creer('gamme', s, graine(g)); while (!l.fini) { const n = E.attendue(l); la += n === 'La'; d += n === 'Do'; E.repondre(l, n, 1); } } assert.ok(la > d * 1.4, `${la} contre ${d}`);
});
test('records abîmés réparés', () => assert.deepEqual(E.validerRecords({ trois: 250, cinq: 'x' }), { trois: 100, cinq: null, gamme: null, phrases: null }));
test('clé de fa : ses repères, les mêmes règles', () => { const l = E.creer('trois', neuve(), graine(2), 'fa'); assert.deepEqual(l.notes, ['Do', 'Fa', 'La']); assert.equal(l.clef, 'fa'); while (!l.fini) E.repondre(l, E.attendue(l), 1); assert.equal(E.bilan(l).taux, 100); assert.deepEqual(E.creer('trois', neuve()).notes, ['Do', 'Mi', 'Sol']); });
