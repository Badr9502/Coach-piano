// Permet de construire décors et personnages sans navigateur : « three » vient de lib/, la toile de dessin est muette.
import { registerHooks } from 'node:module';
const LIB = new URL('../lib/', import.meta.url).href;
registerHooks({ resolve: (s, c, suite) => suite(s === 'three' ? `${LIB}three.module.min.js` : s.startsWith('three/addons/') ? `${LIB}addons/${s.slice(13)}` : s, c) });
const muet = () => new Proxy(function () {}, {
  get: (_, k) => k === Symbol.toPrimitive ? () => 0 : k === 'data' ? new Uint8ClampedArray(4 * 512 * 512) : k === 'width' ? 10 : muet(), apply: () => muet(), set: () => true
});
globalThis.document ??= { createElement: () => ({ width: 0, height: 0, style: {}, getContext: muet }), createElementNS: () => ({ style: {}, addEventListener() {} }), getElementById: () => null, addEventListener() {} };
globalThis.addEventListener ??= () => {}; globalThis.innerWidth ??= 412; globalThis.innerHeight ??= 860; globalThis.location ??= { search: '' };
export const T = await import('three');
// maillages et triangles d'un groupe, instances comprises
export function compter(g) {
  let maillages = 0, triangles = 0;
  g.traverse(o => { if (o.isMesh) { maillages++; triangles += (o.geometry.index ?? o.geometry.attributes.position).count / 3 * (o.isInstancedMesh ? o.count : 1); } });
  return { maillages, triangles };
}
