import test from 'node:test'; import assert from 'node:assert/strict';
import { creerCombat, jugement, resoudreTour, attaquer, finTour, issue, peutJouer, accord, nomAccord, NOTES, debutJuste, anneau, muette, aider } from '../src/regles.js';
const T = ['Do','Mi','Sol','La'], n = (...x) => x.map(note => ({ note, mult: 1 }));
// niveau neutre : les règles seules, sans facteur de difficulté
const NEUTRE = { pv: 1, pvBoss: 1, att: 0, fenetre: .25, aide: 0 }, c = (types, notes = T, h = () => 0, familier = false) => creerCombat(types, notes, h, familier, NEUTRE);
test('jugement du rythme', () => {
  assert.equal(jugement(120).mult, 1.5); assert.equal(jugement(-250).mult, 1.2); assert.equal(jugement(251).mult, 1); assert.equal(jugement(0, false).mult, 1);
});
test('notes seules et faiblesse', () => {
  let e = c(['tacet']); e.ennemis[0].faible = 'La';
  resoudreTour(e, n('Do'), 0); assert.equal(e.ennemis[0].pv, 44);
  e.ennemis[0].faible = 'Do'; resoudreTour(e, n('Do'), 0); assert.equal(e.ennemis[0].pv, 36); assert.equal(e.souffle, 2);
});
test('le feutre absorbe la première note offensive', () => {
  const e = c(['feutre']); resoudreTour(e, n('Do', 'Mi'), 0); assert.equal(e.ennemis[0].pv, 10);
});
test('Givre réduit une seule attaque', () => {
  const e = c(['tacet']); resoudreTour(e, n('Mi'), 0); attaquer(e, 0, false); assert.equal(e.pv, 26); attaquer(e, 0, false); assert.equal(e.pv, 21);
});
test('Éclair touche les autres', () => {
  const e = c(['tacet', 'tacet']); e.ennemis.forEach(x => x.faible = 'La'); resoudreTour(e, n('Sol'), 0); assert.deepEqual(e.ennemis.map(x => x.pv), [45, 47]);
});
test('accord majeur, dans tous les ordres, et bonus de faiblesse', () => {
  const e = c(['tacet']); e.ennemis[0].faible = 'La'; resoudreTour(e, n('Sol', 'Do', 'Mi'), 0); assert.equal(e.ennemis[0].pv, 32);
  const f = c(['tacet']); f.ennemis[0].faible = 'Mi'; resoudreTour(f, n('Do', 'Mi', 'Sol'), 0); assert.equal(f.ennemis[0].pv, 26);
});
test('accord mineur : soin et garde', () => {
  const e = c(['tacet']); e.pv = 10; resoudreTour(e, n('La', 'Do', 'Mi'), 0); assert.equal(e.pv, 20); attaquer(e, 0, false); assert.equal(e.pv, 20); attaquer(e, 0, false); assert.equal(e.pv, 15);
});
test('parade : moitié des dégâts, arrondie en faveur de Lior', () => { const f = c(['tacet']); attaquer(f, 0, true); assert.equal(f.pv, 28); const e = c(['feutre']); attaquer(e, 0, true); assert.equal(e.pv, 28); });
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
  const e = c(['tacet'], T, () => 0, true); attaquer(e, 0, false); assert.equal(e.pv, 25); e.pv = 12;
  const ev = attaquer(e, 0, false); assert.ok(ev.some(x => x.type === 'familier')); assert.equal(e.pv, 12); attaquer(e, 0, false); assert.equal(e.pv, 7);
});
test('Brise rend un souffle, Écho double la note suivante, Trille frappe deux fois', () => {
  const e = c(['tacet'], NOTES); e.ennemis[0].faible = 'La'; resoudreTour(e, n('Ré'), 0); assert.equal(e.ennemis[0].pv, 45); assert.equal(e.souffle, 4);
  resoudreTour(e, n('Fa', 'Do', 'Do'), 0); assert.equal(e.ennemis[0].pv, 32); const f = c(['feutre'], NOTES); resoudreTour(f, n('Si'), 0); assert.equal(f.ennemis[0].pv, 14);
});
test('les six accords de la gamme, et rien pour Si Ré Fa', () => {
  assert.equal(nomAccord(['La', 'Fa', 'Do']), 'Fa majeur'); assert.equal(nomAccord(['Ré', 'Sol', 'Si']), 'Sol majeur'); assert.equal(accord(['Ré', 'Fa', 'La']), 'mineur'); assert.equal(accord(['Si', 'Sol', 'Mi']), 'mineur'); assert.equal(accord(['Si', 'Ré', 'Fa']), null);
});
test('l’Anche vole un souffle seulement sans parade, jamais sous zéro', () => {
  const e = c(['anche'], NOTES); attaquer(e, 0, true); assert.equal(e.souffle, 4); attaquer(e, 0, false); assert.equal(e.souffle, 3); e.souffle = 0; attaquer(e, 0, false); assert.equal(e.souffle, 0);
});
test('Fermata change parmi Ré, Fa, Si et peut être apaisée', () => {
  const e = c(['fermata'], NOTES); finTour(e); finTour(e); assert.equal(e.ennemis[0].faible, 'Fa'); e.ennemis[0].pv = 5; assert.ok(resoudreTour(e, n('Mi', 'Fa', 'La'), 0).some(x => x.type === 'apaise'));
});
test('une fausse note avant la mélodie ne la gâche pas', () => {
  const m = ['Mi', 'Fa', 'La']; assert.equal(debutJuste(['Do', 'Mi', 'Fa'], m), 2); assert.equal(debutJuste(['Mi', 'Fa', 'La'], m), 3); assert.equal(debutJuste(['Do', 'Do'], m), 0); assert.equal(debutJuste([], m), 0);
});
test('point d’orgue : l’anneau s’arrête un temps, puis se ferme pile à l’heure', () => {
  assert.equal(anneau(1, 2), .5); assert.equal(anneau(2, 2), 1); assert.equal(anneau(1.2, 2, .75), .55); assert.equal(anneau(1.8, 2, .75), .55); assert.ok(anneau(2.7, 2, .75) < 1); assert.equal(anneau(2.75, 2, .75), 1);
});
test('soupir : un tour sur deux, et seulement pour ceux qui soupirent', () => {
  const e = c(['soupir', 'tacet'], NOTES); assert.deepEqual([0, 1, 2].map(t => muette(e.ennemis[0], t, 0)), [true, false, true]); assert.equal(muette(e.ennemis[1], 0, 1), false); assert.equal(muette(e.ennemis[0], 0, 0, 1), false);
});
test('Tacet et Fermata aident sans dépasser les maximums', () => {
  const e = c(['silence'], NOTES); e.pv = 25; e.souffle = 0; aider(e, 'fermata'); assert.equal(e.pv, 30); assert.equal(e.souffle, 4); aider(e, 'tacet'); attaquer(e, 0, false); assert.equal(e.pv, 30); attaquer(e, 0, false); assert.equal(e.pv, 25);
});
test('le Silence : jamais faible au La, qui ne blesse pas, et la fin de la berceuse le libère', () => {
  const e = c(['silence'], NOTES); assert.ok(!e.ennemis[0].change.includes('La')); e.ennemis[0].pv = 9; assert.ok(resoudreTour(e, n('Fa', 'Ré', 'Do'), 0).some(x => x.type === 'apaise'));
});
test('une note répétée s’étouffe : un bel accord vaut mieux que marteler la faiblesse', () => {
  const e = c(['tacet']); e.ennemis[0].faible = 'Do'; resoudreTour(e, n('Do', 'Do', 'Do'), 0); const f = c(['tacet']); f.ennemis[0].faible = 'Do'; resoudreTour(f, n('Do', 'Mi', 'Sol'), 0); assert.equal(e.ennemis[0].pv, 30); assert.equal(f.ennemis[0].pv, 26);
});
test('niveaux : résistance, attaque, coup de pouce plafonné, niveau inconnu', () => {
  const x = (niv, d) => creerCombat(['tacet'], T, () => 0, true, niv, d), a = (niv, d) => x(niv, d).ennemis[0].attaque;
  assert.ok(x('douce').ennemis[0].pvMax < x('normale').ennemis[0].pvMax && x('normale').ennemis[0].pvMax < x('virtuose').ennemis[0].pvMax); assert.equal(a('normale', 1), a('normale') - 1); assert.equal(a('normale', 9), a('normale') - 2); assert.equal(a('virtuose', 9), a('virtuose')); assert.equal(a('rien'), a('normale'));
});
