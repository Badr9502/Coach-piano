// Le familier de Lior, modélisé d'après les dessins de l'auteur du projet. Regarde vers +Z.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const C = c => new T.Color(c), BLANC = C(0xd6cdec), LILAS = C(0x8274cc), INDIGO = C(0x1c1f68), CYAN = C(0x12a9b0), OR = C(0xe08a08), ORC = C(0xf7b529);
const place = (g, p = [0, 0, 0], r = [0, 0, 0], e = 1, ordre = 'YXZ') => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r, ordre)), Array.isArray(e) ? new T.Vector3(...e) : new T.Vector3(e, e, e)));
// plume : pousse vers +Y et se courbe vers -Z si courbe < 0
function plume(L, w, courbe, c0, c1, { creux = .25, vrille = 0, fin = 1.0 } = {}) {
  const N = 10, K = 4, P = [], c = [], I = []; let y = 0, z = 0; const t = new T.Color;
  for (let i = 0; i <= N; i++) {
    const s = i / N, a = courbe * s * s; if (i) { y += Math.cos(a) * L / N; z += Math.sin(a) * L / N; } const l = w * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, s * .96 + .04), .7 * fin)), .85) + .002;
    for (let k = 0; k <= K; k++) { const u = k / K * 2 - 1, h = -creux * u * u * l; P.push(u * l + Math.sin(s * 3) * vrille, y - Math.sin(a) * h, z + Math.cos(a) * h); t.copy(c0).lerp(c1, Math.min(1, s * 1.15)); if (Math.abs(u) < .1) t.multiplyScalar(.8); else if (Math.abs(u) > .9) t.lerp(BLANC, .12); c.push(t.r, t.g, t.b); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// volume : suite de coupes [x, y, z, rayon horizontal, rayon vertical, couleur]
function volume(coupes, axe = 'z') {
  const pts = coupes.map(c => new T.Vector3(c[0], c[1], c[2])), cr = new T.CatmullRomCurve3(pts), N = coupes.length * 4, K = 14, P = [], c = [], I = [], t = new T.Color;
  for (let i = 0; i <= N; i++) { const s = i / N * (coupes.length - 1), j = Math.min(coupes.length - 2, Math.floor(s)), f = s - j, q = f * f * (3 - 2 * f), p = cr.getPoint(i / N), a = coupes[j], b = coupes[j + 1], rx = a[3] + (b[3] - a[3]) * q, ry = a[4] + (b[4] - a[4]) * q; t.copy(a[5]).lerp(b[5], q);
    for (let k = 0; k <= K; k++) { const an = k / K * 6.2832; P.push(p.x + Math.cos(an) * rx, axe === 'z' ? p.y + Math.sin(an) * ry : p.y, axe === 'z' ? p.z : p.z + Math.sin(an) * ry); c.push(t.r, t.g, t.b); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; axe === 'z' ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function teinte(g, col) { g = g.index ? g : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) col.toArray(a, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; }
export function construireFamilier(g) {
  const peau = new T.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: T.DoubleSide, emissive: 0x6a64a8, emissiveIntensity: .16 }), or = new T.MeshStandardMaterial({ color: 0xf0b63c, metalness: .4, roughness: .3, emissive: 0xc07a10, emissiveIntensity: .35 }), lum = (c, i) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i }), noir = new T.MeshStandardMaterial({ color: 0x1b1736, roughness: .3 });
  const m = (geos, mat, parent) => { const o = new T.Mesh(Array.isArray(geos) ? mergeGeometries(geos) : geos, mat); o.castShadow = true; parent.add(o); return o; }, grp = (n, p, parent) => { const o = new T.Group; o.name = n; o.position.set(...p); parent.add(o); return o; }, sph = (r, e = [1, 1, 1], p = [0, 0, 0]) => place(new T.SphereGeometry(r, 20, 14), p, [0, 0, 0], e);
  // corps et plastron
  const K = [volume([[0, .02, -.62, .02, .02, BLANC], [0, .02, -.54, .15, .16, BLANC], [0, .02, -.36, .2, .22, BLANC], [0, .0, -.1, .165, .175, BLANC], [0, .02, .18, .19, .22, BLANC], [0, .1, .36, .15, .19, BLANC], [0, .2, .46, .1, .12, BLANC]])];
  for (let i = 0; i < 16; i++) { const a = (i % 8 - 3.5) * .28, r = i >> 3; K.push(place(plume(.3, .065, -.5, BLANC, C(0xf6f0ff)), [Math.sin(a) * .15, .16 - r * .1, .34 + Math.cos(a) * .09 - r * .03], [2.75, a, 0])); } m(K, peau, g);
  // pattes
  const patte = (n, x, y, z, L, rx, lev) => { const p = grp(n, [x, y, z], g); p.rotation.x = rx; const c = [volume([[0, .08, 0, .03, .03, BLANC], [0, 0, 0, .085, .11, BLANC], [0, -L * .32, .01, .06, .07, BLANC], [0, -L * .58, -.03, .042, .046, LILAS], [0, -L * .85, 0, .046, .05, INDIGO], [0, -L, .035, .058, .075, INDIGO], [0, -L - .04, .04, .02, .03, INDIGO]], 'y')]; for (let i = 0; i < 5; i++) c.push(place(plume(.2, .04, -.4, BLANC, BLANC), [0, -L * .24, -.03], [Math.PI - .25, Math.PI + (i - 2) * .5, 0])); m(c, peau, p); return p; };
  patte('pAG', .13, -.06, .25, .5, .35); const lev = patte('pAD', -.13, -.02, .28, .56, -1.75); patte('pBG', .13, -.08, -.42, .55, .65); patte('pBD', -.13, -.08, -.42, .55, .3);
  const nt = grp('note', [0, -.76, .02], lev), nm = lum(0xffd25e, 1.8); nt.rotation.x = 1.75; m(sph(.045, [1.3, .9, .6]), nm, nt); m(place(new T.CylinderGeometry(.011, .011, .24, 6), [.05, .12, 0]), nm, nt); m(sph(.045, [1.3, .9, .6], [.17, .03, 0]), nm, nt); m(place(new T.CylinderGeometry(.011, .011, .24, 6), [.22, .15, 0]), nm, nt); m(place(new T.BoxGeometry(.18, .04, .015), [.135, .25, 0], [0, 0, .18]), nm, nt);
  // tête
  const t = grp('tete', [0, .3, .52], g), H = [sph(.25, [1.08, .92, .95]), sph(.125, [1.05, .72, 1], [0, -.075, .19])].map(x => teinte(x, BLANC));
  H.push(teinte(sph(.252, [1.04, .82, .9], [0, .05, -.045]), LILAS)); for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) H.push(place(plume(.26 - i * .015, .055, -.7, BLANC, i % 2 ? LILAS : BLANC), [s * .2, -.12 + i * .045, .03], [-.5, s * .25, -s * (1.95 - i * .2)], 1, 'ZYX')); } for (let i = 0; i < 9; i++) H.push(place(plume(.36, .07, -.9, LILAS, BLANC), [(i - 4) * .045, .1 - Math.abs(i - 4) * .025, -.17], [-1.75, 0, -(i - 4) * .13])); m(H, peau, t);
  m([sph(.028, [1.25, .8, .8], [0, -.045, .315])], noir, t); m(place(new T.TorusGeometry(.04, .008, 6, 14, Math.PI), [-.04, -.095, .298], [0, -.2, Math.PI]), noir, t); m(place(new T.TorusGeometry(.04, .008, 6, 14, Math.PI), [.04, -.095, .298], [0, .2, Math.PI]), noir, t);
  for (const s of [-1, 1]) { const o = grp(s > 0 ? 'oeilG' : 'oeilD', [s * .125, .025, .198], t); o.rotation.set(-.06, s * .5, 0); m(sph(.068, [1.12, .92, .42]), noir, o); m(sph(.056, [1.08, .95, .46], [0, -.004, .012]), lum(0xf5a81c, .55), o); m(sph(.03, [.9, 1.25, .45], [0, 0, .03]), noir, o); m([sph(.017, [1, 1, .5], [.02, .028, .044]), sph(.009, [1, 1, .5], [-.018, -.024, .044])], lum(0xffffff, .8), o); m(place(new T.TorusGeometry(.072, .012, 6, 18, 2.4), [s * .006, -.004, .012], [0, 0, .37 + s * .12], [1.08, .9, 1]), noir, o); }
  for (const s of [-1, 1]) { const o = grp(s > 0 ? 'orG' : 'orD', [s * .15, .15, -.03], t); o.rotation.z = -s * .42; o.rotation.y = s * .25; m([plume(.72, .17, -.45, INDIGO, INDIGO, { creux: -.55 }), place(plume(.61, .122, -.42, C(0xe9b9e4), LILAS, { creux: -.55 }), [0, .05, .022]), place(plume(.34, .05, -.5, BLANC, BLANC), [s * -.05, 0, .05], [.05, 0, s * .25]), place(plume(.3, .05, -.5, BLANC, BLANC), [s * .05, 0, .05], [.1, 0, -s * .3])], peau, o); }
  // couronne de feuilles, diapason et perle
  const F = []; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = .16 + i * .2; F.push(place(plume(.12, .028, -.4, OR, ORC), [s * Math.sin(a) * .225, .165 + i * .006, Math.cos(a) * .2 - .01], [-.6, s * a, -s * (1.0 - i * .06)])); } m(F, new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, metalness: .35, roughness: .35, emissive: 0xc07a10, emissiveIntensity: .3 }), t);
  const d = grp('diapason', [0, .16, .225], t); d.rotation.x = -.12; d.scale.setScalar(.82); m([place(new T.CylinderGeometry(.018, .006, .15, 8), [0, .03, 0]), place(new T.TorusGeometry(.075, .017, 8, 18, Math.PI), [0, .18, 0], [0, 0, Math.PI]), ...[-1, 1].map(s => place(new T.CylinderGeometry(.017, .017, .22, 8), [s * .075, .29, 0]))], or, d); m(sph(.04), lum(0x4fe8f0, 2.4), grp('perle', [0, .33, 0], d));
  // mantelet doré, deux ailes
  for (const s of [-1, 1]) { const o = grp(s > 0 ? 'aG' : 'aD', [s * .1, .14, .26], g), A = []; for (let i = 0; i < 17; i++) { const r = i % 3, q = i / 16; A.push(place(plume(.55 + r * .24 + (1 - q) * .2, .08 + r * .012, [1.15, -.5, .75][r], i % 5 === 4 ? LILAS : OR, i % 5 === 4 ? BLANC : ORC, { creux: .5, vrille: s * .03 }), [s * q * .07, .07 - q * .13, -.03 - r * .025], [-1.02 - q * .35 + (r - 1) * .16, 0, -s * (.14 + q * 1.05)], 1, 'ZXY')); } m(A, peau, o); }
  // queue : chaîne de segments qui s'enroule sous le corps
  let par = grp('q0', [0, .05, -.58], g); const NQ = 11, col = q => q < .3 ? BLANC.clone().lerp(LILAS, q / .3) : q < .6 ? LILAS.clone().lerp(INDIGO, (q - .3) / .3) : INDIGO.clone().lerp(CYAN, (q - .6) / .4);
  for (let i = 0; i < NQ; i++) {
    const q = i / (NQ - 1), w = .1 + .13 * Math.sin(Math.PI * Math.min(1, q * .8 + .12)), Q = []; for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + i * .5; Q.push(place(plume(.44 + .12 * Math.sin(k * 2 + i), w * .72, .5, col(q), k % 3 === 0 ? CYAN.clone().lerp(BLANC, .15) : col(Math.min(1, q + .28)), { creux: .5 }), [Math.cos(a) * w * .42, 0, Math.sin(a) * w * .3], [0, Math.atan2(Math.cos(a), Math.sin(a)), 0]).applyMatrix4(new T.Matrix4)); } m(Q, peau, par);
    m(place(new T.CylinderGeometry(.013, .013, .25, 6), [0, .11, w * .5]), or, par); if ([2, 4, 6].includes(i)) for (const s of [i % 4 ? 1 : -1]) { const c = grp('cl' + i, [s * w * .9, .1, 0], par); m([place(new T.LatheGeometry([[0, 0], [.03, -.005], [.04, -.06], [.06, -.1], [.045, -.1]].map(a => new T.Vector2(...a)), 14), [0, -.06, 0]), place(new T.CylinderGeometry(.004, .004, .06, 5), [0, -.03, 0]), sph(.016, [1, 1, 1], [0, -.17, 0])], or, c); }
    if (i === NQ - 1) { for (const s of [-1, 1]) { const o = [plume(.92, .23, .35, INDIGO, CYAN, { creux: 0 }), place(plume(.6, .155, .23, OR, ORC, { creux: 0 }), [0, .1, s * .014]), place(plume(.52, .125, .2, CYAN, CYAN, { creux: 0 }), [0, .13, s * .022]), place(plume(.34, .085, .13, INDIGO, INDIGO, { creux: 0 }), [0, .17, s * .03])]; const e = m(o, peau, par); e.rotation.y = Math.PI / 2; } for (let k = 0; k < 6; k++) m(place(plume(.75 + (k % 3) * .16, .07, k % 2 ? .9 : -.9, INDIGO, CYAN), [0, 0, 0], [(k - 2.5) * .2, 0, 0]), peau, par); }
    if (i < NQ - 1) par = grp('q' + (i + 1), [0, .2, 0], par);
  }
}
const POSE = [-2.25, -.28, -.18, .05, .25, .42, .45, .42, .3, .12, -.12]; // courbure de repos : la queue descend puis revient vers l'avant
export function animerFamilier(o, t, te, etat) {
  const n = o.userData0 ??= Object.fromEntries((() => { const l = []; o.traverse(x => x.name && l.push([x.name, x])); return l; })()), s = Math.sin, vif = etat === 'marche' ? 1.6 : 1;
  for (let i = 0; i < 11; i++) { const q = n['q' + i]; q.rotation.x = POSE[i] * (etat === 'marche' && i ? .72 : 1) + s(t * 1.9 * vif - i * .55) * .055 * (1 + i * .1); q.rotation.z = s(t * 1.3 * vif - i * .5) * .07; }
  for (const i of [2, 4, 6]) n['cl' + i].rotation.set(-1.2, 0, s(t * 4 + i) * .4);
  const cligne = (t % 3.7) < .13 ? .12 : 1; n.oeilG.scale.y = n.oeilD.scale.y = cligne; n.tete.rotation.set(s(t * 1.4) * .06 - .05, s(t * .7) * .16, s(t * 1.1) * .05);
  n.orG.rotation.x = -.1 + s(t * 1.9) * .07; n.orD.rotation.x = -.1 + s(t * 1.9 + .6) * .07; const b = etat === 'attaque' ? s(Math.min(1, te / .9) * 3.14) * .8 : 0; n.aG.rotation.y = .1 + s(t * 3 * vif) * .13 + b; n.aD.rotation.y = -n.aG.rotation.y;
  n.pAG.rotation.x = .35 + s(t * 2 * vif) * .18; n.pAD.rotation.x = -1.75 + s(t * 1.6) * .12 - b * .4; n.pBG.rotation.x = .65 + s(t * 2 * vif + 2) * .2; n.pBD.rotation.x = .3 + s(t * 2 * vif + 3.4) * .2; n.note.position.y = -.78 + s(t * 2.4) * .02; n.perle.position.y = .33 + s(t * 2.6) * .025;
}
