import test from 'node:test'; import assert from 'node:assert/strict';
import { creerCombat, jugement, resoudreTour, attaquer, finTour, issue, peutJouer } from '../src/regles.js';
const T = ['Do','Mi','Sol','La'], n = (...x) => x.map(note => ({ note, mult: 1 }));
const c = (types, notes = T, h = () => 0) => creerCombat(types, notes, h);
test('jugement du rythme', () => {
  assert.equal(jugement(120).mult, 1.5); assert.equal(jugement(-250).mult, 1.2); assert.equal(jugement(251).mult, 1); assert.equal(jugement(0, false).mult, 1);
});
test('notes seules et faiblesse', () => {
  let e = c(['tacet']); e.ennemis[0].faible = 'La';
  resoudreTour(e, n('Do'), 0); assert.equal(e.ennemis[0].pv, 44);
  e.ennemis[0].faible = 'Do'; resoudreTour(e, n('Do'), 0); assert.equal(e.ennemis[0].pv, 36); assert.equal(e.souffle, 2);
});
test('le feutre absorbe la première note offensive', () => {
  const e = c(['feutre']); resoudreTour(e, n('Do', 'Do'), 0); assert.equal(e.ennemis[0].pv, 12);
});
test('Givre réduit une seule attaque', () => {
  const e = c(['tacet']); resoudreTour(e, n('Mi'), 0); attaquer(e, 0, false); assert.equal(e.pv, 26); attaquer(e, 0, false); assert.equal(e.pv, 21);
});
test('Éclair touche les autres', () => {
  const e = c(['tacet', 'tacet']); e.ennemis.forEach(x => x.faible = 'La'); resoudreTour(e, n('Sol'), 0); assert.deepEqual(e.ennemis.map(x => x.pv), [45, 47]);
});
test('accord majeur, dans tous les ordres, et bonus de faiblesse', () => {
  const e = c(['tacet']); e.ennemis[0].faible = 'La'; resoudreTour(e, n('Sol', 'Do', 'Mi'), 0); assert.equal(e.ennemis[0].pv, 34);
  const f = c(['tacet']); f.ennemis[0].faible = 'Mi'; resoudreTour(f, n('Do', 'Mi', 'Sol'), 0); assert.equal(f.ennemis[0].pv, 30);
});
test('accord mineur : soin et garde', () => {
  const e = c(['tacet']); e.pv = 10; resoudreTour(e, n('La', 'Do', 'Mi'), 0); assert.equal(e.pv, 20); attaquer(e, 0, false); assert.equal(e.pv, 20); attaquer(e, 0, false); assert.equal(e.pv, 15);
});
test('parade : moitié des dégâts', () => { const e = c(['feutre']); attaquer(e, 0, true); assert.equal(e.pv, 28); });
test('vacille avant de tomber, puis peut être apaisé', () => {
  const e = c(['cloche']); resoudreTour(e, n('Do', 'Mi', 'Sol'), 0); assert.equal(e.ennemis[0].pv, 1); assert.equal(issue(e), null);
  finTour(e); finTour(e); const ev = resoudreTour(e, n(...e.ennemis[0].motif), 0); assert.ok(ev.some(x => x.type === 'apaise')); assert.equal(issue(e), 'victoire');
});
test('un ennemi qui vacille est vaincu au tour suivant', () => {
  const e = c(['cloche']); resoudreTour(e, n('Do', 'Mi', 'Sol'), 0); resoudreTour(e, n('Do'), 0); assert.ok(e.ennemis[0].vaincu);
});
test('souffle : 4 au plus, +2 par tour', () => { const e = c(['tacet']); resoudreTour(e, n('Do', 'Do', 'Do'), 0); finTour(e); assert.equal(e.souffle, 3); finTour(e); assert.equal(e.souffle, 4); });
test('bâillon : une note, un tour, jamais tout bloqué', () => {
  const e = c(['cloche', 'cloche']); finTour(e); attaquer(e, 0, false); attaquer(e, 1, false); assert.ok(e.bloquee); assert.equal(peutJouer(e, e.bloquee, 0), false);
  assert.ok(T.filter(x => peutJouer(e, x, 0)).length >= 3); resoudreTour(e, [], 0); assert.equal(e.bloquee, null);
});
test('Tacet : faiblesse tous les 2 tours, seconde phase', () => {
  const e = c(['tacet']), f = e.ennemis[0].faible; finTour(e); assert.equal(e.ennemis[0].faible, f); finTour(e); assert.notEqual(e.ennemis[0].faible, f);
  e.ennemis[0].pv = 26; const ev = resoudreTour(e, n('Do'), 0); assert.ok(ev.some(x => x.type === 'phase')); assert.equal(e.ennemis[0].coups, 2);
});
test('défaite', () => { const e = c(['feutre']); e.pv = 3; attaquer(e, 0, false); assert.equal(e.pv, 0); assert.equal(issue(e), 'defaite'); });
test('le familier protège une fois quand Lior est en danger', () => {
  const e = creerCombat(['tacet'], T, () => 0, true); attaquer(e, 0, false); assert.equal(e.pv, 25); e.pv = 12;
  const ev = attaquer(e, 0, false); assert.ok(ev.some(x => x.type === 'familier')); assert.equal(e.pv, 12); attaquer(e, 0, false); assert.equal(e.pv, 7);
});
