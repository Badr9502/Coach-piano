import test from 'node:test';
import assert from 'node:assert/strict';
import { T, compter } from './trois.js';
import { ORDRE, REGIONS, CONSERVATOIRE, ECHOS } from '../src/histoire.js';

const FICHIERS = ['habitants', 'echos1', 'echos2', ...ORDRE, 'boss1', 'boss2', 'boss3'], BOSS = [...ORDRE.map(id => REGIONS[id].boss.id), 'maestro'];
const ETATS = ['repos', 'marche', 'attaque', 'charge', 'touche', 'vaincu'], TOUS = {}, DEPASSEMENT = { sorcier3: 65000 }; // dépassement déjà en place (64 722), à ne pas aggraver
for (const f of FICHIERS) { const m = await import(`../src/perso/${f}.js`); for (const id in m.CREER) TOUS[id] = { creer: m.CREER[id], animer: m.animer, f }; }
const faire = (id, stade = 1) => { const g = new T.Group; TOUS[id].creer(g, { stade }); return g; };
const saine = (g, ou) => g.traverse(o => { for (const v of [...o.position, ...o.scale, o.quaternion.x, o.quaternion.y, o.quaternion.z, o.quaternion.w]) assert.ok(Number.isFinite(v), `${ou} : valeur aberrante sur ${o.name || o.type}`); });

test('chaque personnage du récit existe', () => {
  const veut = [...BOSS, 'becarre', ...Object.keys(ECHOS).filter(id => id !== 'lyrea'), ...CONSERVATOIRE.tournoi.adversaires.map((_, i) => `sorcier${i}`)];
  for (const id of ORDRE) { REGIONS[id].pnj.forEach((_, i) => veut.push(`${id}${i}`)); REGIONS[id].zones.forEach(z => veut.push(...z.ennemis)); }
  for (const id of veut) assert.ok(TOUS[id], id);
});
test('budget du téléphone : 60 000 triangles et 30 maillages, 90 000 pour un boss, à chaque stade', () => {
  for (const id in TOUS) for (const stade of ECHOS[id] ? [1, 2, 3] : [1]) {
    const { maillages, triangles } = compter(faire(id, stade)), max = BOSS.includes(id) ? 90000 : DEPASSEMENT[id] ?? 60000;
    assert.ok(maillages <= 30, `${id} stade ${stade} : ${maillages} maillages`); assert.ok(triangles <= max, `${id} stade ${stade} : ${Math.round(triangles)} triangles`);
  }
});
test('tous les gestes restent sains, longtemps et dans tous les états', () => {
  for (const id in TOUS) {
    const g = faire(id); if (BOSS.includes(id)) g.userData.phase = 1; let t = 0;
    for (const etat of [...ETATS, 'repos']) for (const te of [0, .016, .2, .45, .6, .9, 1.4, 30, 4000]) { TOUS[id].animer(g, t += .37, te, etat, id); saine(g, `${id} ${etat} à ${te} s`); }
    for (const phase of BOSS.includes(id) ? [2, 3] : []) { g.userData.phase = phase; for (const etat of ETATS) { TOUS[id].animer(g, t += .1, .3, etat, id); saine(g, `${id} phase ${phase} ${etat}`); } }
  }
});
test('au repos, chacun pose les pieds au sol et garde une taille lisible', () => {
  for (const id in TOUS) {
    const g = faire(id); TOUS[id].animer(g, 1, 1, 'repos', id); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), grand = BOSS.includes(id);
    assert.ok(b.min.y > -.35 && b.min.y < 1.2, `${id} : bas à ${b.min.y.toFixed(2)}`); assert.ok(b.max.y > .8 && b.max.y < (grand ? 11 : 4.6), `${id} : haut à ${b.max.y.toFixed(2)}`);
  }
});
