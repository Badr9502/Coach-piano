import test from 'node:test';
import assert from 'node:assert/strict';
import { T } from './trois.js';
import { ORDRE } from '../src/histoire.js';

const LIEUX = [...ORDRE, 'conservatoire', 'premier_accord'], decors = {}, scenes = {};
for (const id of LIEUX) decors[id] = (await import(`../src/regions/${id}.js`)).creer(scenes[id] = new T.Scene, { dense: .1 });
const points = L => Object.entries(L).flatMap(([k, v]) => typeof v[0] === 'number' ? [[k, v]] : v.map((p, i) => [k + i, p]));

test('chaque lieu suit le contrat', () => {
  for (const id of LIEUX) {
    const D = decors[id]; for (const f of ['sol', 'bouger', 'etat', 'heure', 'maj', 'dispose']) assert.equal(typeof D[f], 'function', `${id}.${f}`); assert.ok(D.g && D.soleil && D.lieux.depart, id);
    if (ORDRE.includes(id)) { assert.equal(D.lieux.zones.length, 3); assert.equal(D.lieux.pnj.length, 2); for (const k of ['enigme', 'echo', 'instrument', 'boss']) assert.equal(D.lieux[k].length, 2, `${id}.${k}`); }
    for (const [k, p] of points(D.lieux)) if (Array.isArray(p) && p.length >= 2) assert.ok(Number.isFinite(D.sol(p[0], p[1])), `${id} ${k}`);
  }
});
test('le sol est continu : ni trou ni marche infranchissable', () => {
  for (const id of LIEUX) for (let z = 17; z > -56; z -= .5) for (let x = -12; x <= 12; x += 1) {
    const a = decors[id].sol(x, z), b = decors[id].sol(x, z - .1); assert.ok(Number.isFinite(a) && Math.abs(a - b) < .45, `${id} (${x}, ${z}) : ${a} → ${b}`); }
});
test('depuis le départ, on atteint à pied tout ce qui compte', () => {
  for (const id of ORDRE) {
    const D = decors[id], pas = .5, cle = (x, z) => `${Math.round(x / pas)},${Math.round(z / pas)}`, vus = new Set, file = [[D.lieux.depart[0], D.lieux.depart[1] - 1.5]]; vus.add(cle(...file[0]));
    // comme dans le jeu : un petit pas, puis la correction du décor
    for (let i = 0; i < file.length; i++) for (const [dx, dz] of [[pas, 0], [-pas, 0], [0, pas], [0, -pas]]) { const [x, z] = D.bouger(file[i][0] + dx, file[i][1] + dz, .42), k = cle(x, z); assert.ok(Number.isFinite(x + z), id); if (!vus.has(k)) { vus.add(k); file.push([x, z]); } }
    const L = D.lieux, but = [...L.zones.map((p, i) => [`zone${i}`, p, 3]), ['écho', L.echo, 3], ['énigme', L.enigme, 3], ['instrument', L.instrument, 3], ['boss', L.boss, 4], ...L.pnj.map((p, i) => [`habitant${i}`, p, 2.5])];
    for (const [nom, [x, z], r] of but) assert.ok(file.some(p => Math.hypot(p[0] - x, p[1] - z) < r), `${id} : ${nom} hors d’atteinte`);
  }
});
test('muet, réveillé, à toute heure : le décor vit sans erreur', () => {
  for (const id of LIEUX) { const D = decors[id]; for (const v of [0, .4, 1]) for (const h of [0, 6, 12, 19, 23.9]) { D.heure(h); D.etat(v, 5 + v * 85, 0, 0); D.maj(.016, h); } D.symphonie?.(0); D.symphonie?.(7); D.poser?.([]); }
});
test('en partant, un lieu emporte tout ce qu’il a posé', () => {
  for (const id of LIEUX) { decors[id].dispose(); assert.deepEqual(scenes[id].children.map(o => o.name || o.type), [], id); }
});
