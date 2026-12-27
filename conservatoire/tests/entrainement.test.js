import test from 'node:test'; import assert from 'node:assert/strict';
import * as E from '../src/entrainement.js'; import { neuve, touche } from '../src/lecture.js'; import { graine } from '../outils/equilibre.mjs';
const toutes = v => Object.fromEntries(Object.keys(neuve()).map(n => [n, v])), sues = () => ({ sol: toutes(8), fa: toutes(8) }), rien = () => ({ sol: neuve(), fa: neuve() });
test('chaque palier se termine, avec ses seules notes et jamais deux fois la même de suite', () => {
  for (const clef of E.CLEFS) for (const c of Object.keys(E.PALIERS)) for (let g = 0; g < 40; g++) { const l = E.creer(c, g % 2 ? rien() : sues(), graine(g), clef), r = graine(g + 99); let avant, tours = 0;
    while (!l.fini && tours++ < 200) { const n = E.attendue(l), carte = l.suite[l.k]; assert.ok(l.notes.includes(n)); if (!l.faute) { assert.notEqual(carte, avant); } if (r() < .3) { E.repondre(l, l.notes.find(x => x !== n)); assert.equal(E.attendue(l), n); } avant = carte; E.repondre(l, n, 1); }
    assert.ok(l.fini); assert.equal(l.fait, l.questions); assert.equal(E.repondre(l, 'Do'), null); }
});
test('une note inconnue est montrée d’abord, sans compter ; une note connue ne l’est pas', () => {
  const l = E.creer('trois', rien(), graine(1)); assert.ok(l.presente); assert.equal(E.repondre(l, E.attendue(l), 1).compte, false); assert.equal(l.lues, 0); assert.equal(E.creer('trois', sues(), graine(1)).presente, false); assert.equal(E.creer('phrases', rien(), graine(1)).presente, false);
});
test('une erreur compte une fois, il faut jouer la bonne note, et elle revient', () => {
  const l = E.creer('gamme', sues(), graine(3)), n = E.attendue(l), faux = l.notes.find(x => x !== n); assert.deepEqual(E.repondre(l, faux), { juste: false, note: n, clef: 'sol', compte: true }); assert.equal(E.repondre(l, faux).compte, false); assert.equal(E.repondre(l, n).compte, false);
  const suite = []; for (let i = 0; i < 6; i++) { suite.push(E.attendue(l)); E.repondre(l, E.attendue(l), 1); } assert.ok(suite.includes(n)); assert.equal(l.ratees['sol:' + n], 1); assert.deepEqual(E.bilan(l).revoir, [{ clef: 'sol', note: n }]);
});
test('bilan : taux, temps et conseil', () => {
  const l = E.creer('trois', sues(), graine(5)); while (!l.fini) E.repondre(l, E.attendue(l), 2); assert.deepEqual(E.bilan(l), { lues: 12, justes: 12, taux: 100, secondes: 2, revoir: [], conseil: 'cinq' }); assert.equal(E.suivant('phrasesnoires'), null);
});
test('les notes mal connues reviennent plus souvent', () => {
  const s = { ...sues(), sol: { ...toutes(8), La: 1 } }; let la = 0, d = 0; for (let g = 0; g < 60; g++) { const l = E.creer('gamme', s, graine(g)); while (!l.fini) { const n = E.attendue(l); la += n === 'La'; d += n === 'Do'; E.repondre(l, n, 1); } } assert.ok(la > d * 1.4, `${la} contre ${d}`);
});
test('records abîmés réparés', () => assert.deepEqual(E.validerRecords({ trois: 250, cinq: 'x' }), { trois: 100, cinq: null, gamme: null, phrases: null, dieses: null, bemols: null, noires: null, phrasesnoires: null }));
test('clé de fa : ses repères, les mêmes règles', () => { const l = E.creer('trois', rien(), graine(2), 'fa'); assert.deepEqual(l.notes, ['Do', 'Fa', 'La']); assert.equal(l.clef, 'fa'); while (!l.fini) E.repondre(l, E.attendue(l), 1); assert.equal(E.bilan(l).taux, 100); assert.deepEqual(E.creer('trois', rien()).notes, ['Do', 'Mi', 'Sol']); });
test('deux clés : les deux portées sont demandées, chacune selon ses propres progrès', () => {
  let sol = 0, fa = 0; for (let g = 0; g < 40; g++) { const l = E.creer('gamme', { sol: toutes(8), fa: toutes(2) }, graine(g), 'deux'); assert.equal(l.cartes.length, 14); while (!l.fini) { l.clefs[l.k] === 'fa' ? fa++ : sol++; const r = E.repondre(l, E.attendue(l), 1); assert.ok(['sol', 'fa'].includes(r.clef)); } } assert.ok(sol > 200 && fa > sol * 1.3, `${sol} et ${fa}`);
  const m = E.creer('trois', { sol: toutes(8), fa: neuve() }, graine(4), 'deux'); assert.ok(m.presente); assert.equal(m.clefs[0], 'fa'); assert.deepEqual(m.notes, ['Do', 'Mi', 'Fa', 'Sol', 'La']);
});
test('dièses et bémols : exercices complets, les deux noms acceptés, jamais besoin d’un bécarre', () => {
  for (const clef of E.CLEFS) for (const c of Object.keys(E.ALTERES)) for (let g = 0; g < 30; g++) { const l = E.creer(c, g % 2 ? rien() : sues(), graine(g), clef); let alt = 0, tours = 0; assert.equal(l.notes.length, 7);
    while (!l.fini && tours++ < 200) { if (l.k === 0 && l.long > 1) assert.equal(new Set(l.suite.map(x => x.replace(/[♯♭]/, ''))).size, 4); const n = E.attendue(l); if (/[♯♭]/.test(n)) alt++; assert.ok(E.repondre(l, touche(n), 1).juste); } assert.ok(l.fini); assert.ok(alt >= 4, `${clef} ${c} ${alt}`); if (g % 2 && l.long === 1) assert.ok(l.lues >= l.questions * .3, `${clef} ${c} : ${l.lues} questions comptées`); }
  const l = E.creer('bemols', { ...sues(), sol: { ...toutes(8), 'Ré♭': 0 } }, graine(1)); assert.equal(E.attendue(l), 'Ré♭'); assert.ok(l.presente); assert.equal(E.repondre(l, 'Ré').juste, false); assert.ok(E.repondre(l, 'Do♯').juste);
});
test('deux clés : un débutant voit les deux portées dans chaque exercice', () => { for (const c of Object.keys(E.paliers('deux'))) for (let g = 0; g < 30; g++) { const l = E.creer(c, rien(), graine(g), 'deux'), vu = { sol: 0, fa: 0 }; while (!l.fini) { vu[l.clefs[l.k]]++; E.repondre(l, E.attendue(l), 1); } assert.ok(vu.sol >= 3 && vu.fa >= 3, `${c} ${g} ${vu.sol} ${vu.fa}`); } });
