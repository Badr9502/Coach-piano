import test from 'node:test';
import assert from 'node:assert/strict';
import { REGIONS, MODES, PLAGES, composer } from '../src/partitions.js';
import { arranger, PASSES } from '../src/son.js';

const CADRES = [...Object.keys(REGIONS).flatMap(r => [[r, 'explore', 1], [r, 'combat', 1], ...[1, 2, 3].map(p => [r, 'boss', p])]), ...Object.keys(MODES).map(m => ['sylvaria', m, 1])];
test('chaque reprise reste dans la gamme, dans les tessitures et dans la boucle', () => {
  for (const [r, cadre, phase] of CADRES) { const p = composer(r, cadre, phase); for (let i = 0; i < PASSES; i++) { const V = arranger(p, i, cadre, phase), ou = `${r} ${cadre} ${phase} passe ${i}`; assert.equal(V.length, p.mesures * p.temps, ou);
    V.forEach((l, b) => l.forEach(e => { assert.ok(e.pos >= 0 && e.pos < 1 && e.duree > 0 && e.v > 0 && e.v < 1.2 && b + e.pos + e.duree <= V.length + 1e-6, `${ou} : ${JSON.stringify(e)}`);
      if (e.midi) { const [bas, haut] = PLAGES[e.inst]; assert.ok(e.midi >= bas && e.midi <= haut, `${ou} : ${e.inst} ${e.midi}`); assert.ok(p.permises.has(e.midi % 12), `${ou} : fausse note ${e.midi}`); } })); } }
});
test('arranger n’abîme pas la partition d’origine', () => {
  for (const [r, cadre, phase] of CADRES) { const p = composer(r, cadre, phase), avant = JSON.stringify(p.parTemps); for (let i = 0; i < PASSES; i++) arranger(p, i, cadre, phase); assert.equal(JSON.stringify(p.parTemps), avant, r); }
});
