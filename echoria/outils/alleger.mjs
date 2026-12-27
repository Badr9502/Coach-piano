// Allège un modèle .glb en gardant visage et mains détaillés. node alleger.mjs modele.glb sortie.json (module meshoptimizer requis)
import fs from 'fs'; import { MeshoptSimplifier as S } from 'meshoptimizer'; await S.ready;
const b = fs.readFileSync(process.argv[2]), n = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + n)), bin = b.slice(28 + n), p = j.meshes[0].primitives[0];
const lire = (a, C, k) => { a = j.accessors[a]; const o = bin.byteOffset + (j.bufferViews[a.bufferView].byteOffset || 0) + (a.byteOffset || 0); return new C(bin.buffer.slice(o, o + a.count * k * C.BYTES_PER_ELEMENT)); };
const P = lire(p.attributes.POSITION, Float32Array, 3), I = lire(p.indices, j.accessors[p.indices].componentType === 5125 ? Uint32Array : Uint16Array, 1), F = Uint32Array.from(I);
const [m] = S.simplify(F, P, 3, 90000 * 3, .01), garde = new Uint8Array(P.length / 3), pres = (i, c, r) => Math.hypot(P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]) < r;
for (let i = 0; i < garde.length; i++) garde[i] = pres(i, [.03, .53, .2], .085) || pres(i, [-.26, .42, .65], .1) ? 1 : 0;
const [o, e] = S.simplifyWithAttributes(m, P, 3, new Float32Array(garde.length), 1, [0], garde, 34000 * 3, .05); console.log('triangles', F.length / 3, '→', o.length / 3, 'erreur', e);
fs.writeFileSync(process.argv[3], JSON.stringify({ hp: [...P], hi: [...F], i: [...o] }));
