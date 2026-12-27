import test from 'node:test'; import assert from 'node:assert/strict';
import { REGIONS, MODES, PLAGES, PERCUSSIONS, ECHOS, composer, hauteur, lireChant } from '../src/partitions.js';
const SEPT = ['sylvaria', 'jazzara', 'volkaris', 'nereide', 'solmara', 'neonys', 'noctaria'];
const toutes = () => [...Object.keys(REGIONS).flatMap(r => [composer(r), composer(r, 'combat'), ...[1, 2, 3].map(p => composer(r, 'boss', p))]),
  ...Object.keys(MODES).map(m => composer('sylvaria', m))];
const notes = p => p.parTemps.flatMap((l, b) => l.map(e => ({ ...e, t: b + e.pos })));

test('chaque mesure de chant dure exactement son nombre de temps', () => {
  for (const p of toutes()) { assert.ok(p.mesures >= 8 && p.mesures <= 16, p.cle);
    p.chants.forEach((m, i) => assert.ok(Math.abs(m.duree - p.temps) < 1e-9, `${p.cle} mesure ${i + 1} : ${m.duree}`)); }
});
test('toutes les notes sont dans la gamme ou parmi les altérations déclarées', () => {
  for (const p of toutes()) for (const e of notes(p)) if (e.midi) assert.ok(p.permises.has(e.midi % 12), `${p.cle} ${e.role} ${e.inst} : ${e.midi} au temps ${e.t}`);
});
test('le joueur, qui joue les sept notes naturelles, est chez lui partout', () => {
  for (const p of toutes()) assert.ok(['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'].every(n => p.permises.has(hauteur(n))), p.cle);
});
test('chaque instrument reste dans sa plage, chaque percussion est connue', () => {
  for (const p of toutes()) for (const e of notes(p)) if (e.midi) { const pl = PLAGES[e.inst]; assert.ok(pl, e.inst);
    assert.ok(e.midi >= pl[0] && e.midi <= pl[1], `${p.cle} ${e.role} ${e.inst} : ${e.midi}`); } else assert.ok(PERCUSSIONS.includes(e.inst), e.inst);
});
test('rien ne dépasse la boucle ; volumes et positions valides', () => {
  for (const p of toutes()) for (const e of notes(p)) { assert.ok(e.pos >= 0 && e.pos < 1 && e.duree > 0 && e.v > 0 && e.v <= 1);
    assert.ok(e.t + e.duree <= p.mesures * p.temps + 1e-6, `${p.cle} ${e.role} ${e.inst} ${e.t}`); }
});
test('aucune note longue du chant ne frotte un demi-ton au-dessus de l’accord', () => {
  for (const p of toutes()) p.chants.forEach((m, i) => m.notes.filter(x => x.duree >= 1.5).forEach(x => { const a = p.accords[i].findLast(y => y.pos <= x.pos);
    assert.ok(!a.classes.slice(0, 4).some(c => (x.midi - c) % 12 === 1), `${p.cle} mesure ${i + 1} : ${x.midi}`); }));
});
test('quatre couches qui ajoutent, et la région muette presque vide', () => {
  for (const r of SEPT) { const l = notes(composer(r)).filter(e => !e.echo), n = [0, 1, 2, 3, 4].map(c => l.filter(e => e.couche === c).length);
    assert.ok(n[0] >= 1 && n[0] <= 4, r); n.slice(1).forEach(x => assert.ok(x > 0, `${r} ${n}`)); }
});
test('chaque Écho joue dans toutes les partitions, avec son instrument', () => {
  for (const p of toutes()) for (const id of Object.keys(ECHOS)) { const l = notes(p).filter(e => e.echo === id); assert.ok(l.length > 0, `${p.cle} ${id}`);
    assert.ok(l.every(e => e.inst === ECHOS[id])); }
});
test('phases de boss : solo, puis plus vite et plus fourni, puis plus vide que l’orchestre', () => {
  for (const r of Object.keys(REGIONS)) { const [a, b, c] = [1, 2, 3].map(f => composer(r, 'boss', f)), n = p => notes(p).filter(e => !e.echo).length / p.mesures;
    assert.ok(b.tempo > a.tempo && b.tempo > c.tempo); assert.ok(n(b) > 1.5 * n(a) && n(b) > 2 * n(c), r);
    c.chants.forEach((_, i) => { if (i % 4 > 1) assert.equal(notes(c).filter(e => e.role === 'chant' && Math.floor(e.t / c.temps) === i).length, 0); }); }
});
test('les sept mélodies et tous les thèmes sont différents', () => {
  const m = [...SEPT.flatMap(r => [REGIONS[r].chant, REGIONS[r].combat.chant, REGIONS[r].boss.chant]), MODES.titre.chant,
    MODES.conservatoire.chant].map(c => { const l = lireChant(c).flatMap(x => x.notes); return l.slice(1, 13).map((x, i) => x.midi - l[i].midi).join(); });
  assert.equal(new Set(m).size, m.length);
});
test('lecture des noms de notes', () => { assert.equal(hauteur('la4'), 69); assert.equal(hauteur('Do'), 0); assert.equal(hauteur('sol#4'), 68);
  assert.throws(() => hauteur('ut')); });
