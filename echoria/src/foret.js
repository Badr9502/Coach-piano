// La clairière de Sylvaria : relief, arbres, herbe au vent, ruines et arbre-harpe.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from './formes.js';
import { U, al, semence, br, fbm, M, peint, nu, V, bois, feuillage, semer, ciel, imageRond } from './decor.js';
const { sin, cos, PI, max, min, pow, abs, hypot } = Math;
export const chemin = z => sin(z * .16) * 1.5 * lisse(-24, -10, z) * lisse(14, 4, z) + sin(z * .5) * .3;
export const sol = (x, z) => { const d = hypot(x * 1.05, (z + 3) * .8), b = lisse(9, 24, d); return b * (1.1 + fbm(x * .11, z * .11) * 5.2) * lisse(1.5, 9, abs(x - chemin(z)) + b * 2) + fbm(x * .5, z * .5) * .22 - .1; };
export class Foret {
  constructor(scene, { dense = 1 } = {}) {
    this.s = scene; this.dense = dense; this.g = new T.Group; scene.add(this.g); semence(7); this.vie = { value: 1 };
    scene.fog = new T.Fog(0x6a4a86, 16, 74); this.#ciel(); this.#relief(); this.#arbres(); this.#harpe(); this.#ruines(); this.#herbe(); this.#fleurs(); this.#air();
    this.hemi = new T.HemisphereLight(0x9c96ff, 0x47324a, 1.5); this.soleil = new T.DirectionalLight(0xffb27c, 3.1); this.soleil.position.set(-9, 13, -9); this.appoint = new T.DirectionalLight(0x8fa8ff, 1.25); this.appoint.position.set(7, 8, 12);
    const k = this.soleil; k.castShadow = true; Object.assign(k.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 50 }); k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .05; scene.add(this.hemi, k, k.target, this.appoint);
  }
  aj(geo, m, ombre = true) { const o = new T.Mesh(geo, m); o.castShadow = ombre; o.receiveShadow = true; this.g.add(o); return o; }
  #ciel() {
    this.ciel = ciel({}, this.vie); this.g.add(this.ciel);
    // collines lointaines, en silhouettes de cimes rondes
    [[92, 13, 0x51407f, 1], [72, 9, 0x3d3a70, 5], [56, 6, 0x2c3a5e, 9]].forEach(([R, H, c, s]) => { const P = [], I = [], N = 300; for (let i = 0; i <= N; i++) { const a = PI + (i / N - .5) * 4.4, y = H * (1 - .62 * Math.exp(-pow((a - PI) / .2, 2))) * (.45 + fbm(i * .05 + s, s) * .75) + abs(sin(i * .55 + s)) * .9 + abs(sin(i * 1.3 + s * 2)) * .5; P.push(sin(a) * R, -4, cos(a) * R, sin(a) * R, y, cos(a) * R); if (i < N) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); const m = new T.MeshBasicMaterial({ color: c, side: T.DoubleSide, fog: false }); m.userData.c = C(c); (this.lointain ??= []).push(m); this.g.add(new T.Mesh(g, m)); });
  }
  #relief() {
    const g = new T.PlaneGeometry(90, 90, 200, 200); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sol(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const h0 = C(0x3f6a35), h1 = C(0x2c5548), t = C(0x6b5148), t1 = C(0x8d705c); peint(g, (x, y, z) => mixe(mixe(h0, h1, fbm(x * .3, z * .3) * 1.2), mixe(t, t1, br(x * 2.5, z * 2.5)), lisse(1.5, .7, abs(x - chemin(z)) + br(x * 1.8, z * 1.8) * .7) * lisse(-21, -17, z))); this.aj(g, M(0xffffff, { vertexColors: true, roughness: 1 }), false);
    // dalles du chemin, gravées d'une portée
    const L = []; for (let z = 14; z > -17; z -= .78) for (const s of [-.62, .55]) { if (al() < .17) continue; const x = chemin(z) + s + al(-.18, .18), zz = z + al(-.15, .15), q = new T.CylinderGeometry(al(.42, .6), al(.46, .62), .16, 7 + al(0, 3) | 0); q.scale(1.12, 1, al(.68, .9)); const c = al(.72, 1.05); L.push(nu(peint(place(q, [x, sol(x, zz) + .03, zz], [al(-.05, .05), al(0, 6), al(-.05, .05)]), (a, y, b) => C(0xd2c4c4).multiplyScalar(c)))); }
    this.aj(mergeGeometries(L), M(0xffffff, { vertexColors: true, roughness: .9 }, { matiere: 'pierre' }));
  }
  #arbres() {
    const B = [], F = [], pose = (x, z, s, t) => { const y = sol(x, z) - .15, l = al(-1, 1) * .9, H = al(4.6, 6.2) * s, w = al(0, 6), P = [V(x, y, z), V(x + l * .3, y + H * .35, z + al(-.3, .3)), V(x + l * .9, y + H * .7, z), V(x + l * .8, y + H, z)]; B.push(bois(P, .5 * s, .2 * s, { pied: 1.1, s: w })); const n = 5; for (let k = 0; k < n; k++) { const a = w + k * 2 * PI / n, h = al(.55, .95), b = P[0].clone().lerp(P[3], h); b.x = x + l * .85; const f = V(b.x + cos(a) * s * al(1.5, 2.3), y + H * h + s * al(.8, 1.7), z + sin(a) * s * al(1.4, 2.2)); B.push(bois([b, b.clone().lerp(f, .5).add(V(0, .25 * s, 0)), f], .17 * s, .06 * s, { K: 7, N: 9 })); F.push([f, s * al(1.25, 1.75), t + al(-.1, .1)]); } F.push([V(x + l * .8, y + H + s * 1.1, z), s * al(1.7, 2.1), t]); };
    [[-10.5, 1, 1.25, .3], [-12.5, -6.5, 1.4, .45], [-9.2, -13.5, 1.15, .75], [-15.5, -15, 1.6, .25], [10.8, 2, 1.2, .35], [12.8, -5, 1.45, .2], [9.8, -12.5, 1.2, .5], [15.8, -14, 1.6, .8], [-18, -2, 1.6, .15], [18.5, 0, 1.6, .4], [-9.5, -20, 1.35, .35], [9.5, -20.5, 1.4, .25], [-20, -10, 1.7, .5], [21, -9, 1.7, .3], [-13, -23, 1.7, .15], [14.5, -23, 1.7, .55], [-12.5, 8.5, 1.3, .3], [13, 9.5, 1.3, .6], [-22, -20, 1.9, .3], [23, -20, 1.9, .2]].forEach(a => pose(...a));
    this.ecorce = M(0xffffff, { vertexColors: true, roughness: .95 }, { matiere: 'ecorce' }); this.aj(mergeGeometries(B), this.ecorce); this.g.add(feuillage(F, 150 * this.dense));
    // buissons en bordure
    const D = []; for (let i = 0; i < 46; i++) { const a = al(0, 2 * PI), r = al(9.5, 17), x = cos(a) * r, z = sin(a) * r * .95 - 4; if (abs(x - chemin(z)) < 3.4) continue; D.push([V(x, sol(x, z) + .25, z), al(.5, 1.15), al(0, .8)]); } this.g.add(feuillage(D, 60 * this.dense));
  }
  #harpe() { // l'arbre-harpe : deux troncs courbes tiennent les cordes
    const x = -.4, z = -16.5, y = sol(x, z) - .2, B = [], F = [], col = [V(x - 2.7, y, z), V(x - 3.4, y + 3, z), V(x - 2.9, y + 6.3, z - .1), V(x - 1.2, y + 8.6, z)], col2 = [V(x + 2.6, y, z), V(x + 2.0, y + 1.5, z + .1), V(x + 2.4, y + 3.2, z), V(x + 3.7, y + 5.2, z), V(x + 3.5, y + 7.4, z)], tete = [V(x + 3.6, y + 7.3, z), V(x + 1.9, y + 7.3, z), V(x + .4, y + 8.6, z), V(x - 1.3, y + 8.7, z)];
    B.push(bois(col, .95, .5, { pied: 1.3, N: 44, K: 22 }), bois(col2, .8, .42, { pied: 1.2, N: 40, K: 22, s: 2 }), bois(tete, .42, .5, { N: 30, K: 16, s: 4 })); B.push(bois([V(x - 2.9, y + .55, z), V(x - .2, y + .15, z + .15), V(x + 2.5, y + .75, z)], .5, .42, { s: 5 }));
    for (const [a, f, r] of [[col[3], [-3.8, 11.4, -.6], 2.3], [col[3], [-1.3, 12.2, .3], 2.5], [tete[1], [1.7, 11.6, -.4], 2.3], [col2[4], [4.7, 10.3, .2], 2.2], [col[2], [-5.9, 8.9, .3], 1.9], [col2[3], [6.6, 7.7, -.3], 1.7]]) { const p = V(x + f[0], y + f[1], z + f[2]); B.push(bois([a, a.clone().lerp(p, .5).add(V(.2, .2, 0)), p], .32, .1, { K: 9, N: 12 })); F.push([p, r, .72 + al(-.12, .16)], [p.clone().add(V(al(-1.4, 1.4), al(-.7, .5), al(-1, 1))), r * .75, .6]); }
    this.aj(mergeGeometries(B), this.ecorce); this.g.add(feuillage(F, 260 * this.dense)); this.cordes = [];
    const pal = [0xff7a4d, 0x5fe6cf, 0x6fb8ff, 0xff8fc7, 0xffd24a, 0x8fe06a, 0xc39bff], haut = new T.CatmullRomCurve3(tete);
    for (let i = 0; i < 15; i++) { const q = haut.getPoint(1 - (i + 1) / 17), bx = q.x + .15, by = y + .75 + abs(i - 7) * .02, m = new T.MeshStandardMaterial({ color: 0x9aa4b8, emissive: pal[i % 7], emissiveIntensity: 1, roughness: .3, metalness: .4 }), h = q.y - by, o = new T.Mesh(new T.CylinderGeometry(.024, .024, h, 6), m); o.position.set(bx, by + h / 2, z + .1); this.g.add(o); this.cordes.push(o); }
    this.lueur = new T.PointLight(0xffd08a, 60, 22, 1.5); this.lueur.position.set(x, y + 3.6, z + 2.4); this.g.add(this.lueur);
  }
  #ruines() {
    const L = [], bloc = (w, h, d, p, r) => { const c = al(.8, 1.1), g = new RoundedBoxGeometry(w, h, d, 2, .05); L.push(nu(peint(place(g, p, r), (x, y, z, nx, ny) => C(0xd9d2dd).multiplyScalar(c)))); };
    const arche = (x, z, ry, R, H, de, a) => { const d = [cos(ry), -sin(ry)], y = sol(x, z) - .3; for (const s of [-1, 1]) { const n = Math.ceil(H / .72); for (let i = 0; i < n; i++) if (!(s === de && i > n - 2)) bloc(1.05 - i * .01, .7, 1.05, [x + d[0] * s * R + al(-.04, .04), y + .35 + i * .72, z + d[1] * s * R], [0, ry + al(-.05, .05), 0]); bloc(1.35, .32, 1.35, [x + d[0] * s * R, y + .16, z + d[1] * s * R], [0, ry, 0]); } const N = 13; for (let i = 0; i <= N; i++) { const t = i / N * PI; if (t < a[0] || t > a[1]) continue; bloc(.62, .78, 1.0, [x + d[0] * cos(t) * R, y + H + .1 + sin(t) * R, z + d[1] * cos(t) * R], [0, ry, t - PI / 2 + PI / 2]); } };
    arche(-6.6, -9.6, .55, 1.65, 3.7, 0, [0, 4]); arche(7.3, -9.2, -.6, 1.65, 3.6, 1, [1.15, 4]); arche(-8.6, -3.6, 1.1, 1.5, 3.1, -1, [0, 1.7]);
    for (const [x, z, n] of [[5.7, -5.6, 3], [8.4, -2.6, 2], [-5.6, -13.2, 4], [5.4, -13.6, 5]]) for (let i = 0; i < n; i++) { const g = new T.CylinderGeometry(.44, .46, .74, 14); L.push(nu(peint(place(g, [x, sol(x, z) + .25 + i * .75, z], [0, al(0, 3), 0]), (a, y, b, nx, ny) => C(0xd9d2dd)))); }
    for (let i = 0; i < 26; i++) { const a = al(0, 2 * PI), r = al(4.6, 13), x = cos(a) * r, z = sin(a) * r - 4, s = al(.16, .62); if (abs(x - chemin(z)) < 1.8) continue; const g = new T.IcosahedronGeometry(s, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = V(p.getX(k), p.getY(k), p.getZ(k)), w = .8 + .45 * br(q.x * 3 / s + i, q.z * 2 / s + q.y * 2 / s); p.setXYZ(k, q.x * w * 1.2, q.y * w * .75, q.z * w); } g.computeVertexNormals(); L.push(nu(peint(place(g, [x, sol(x, z) + s * .2, z], [0, al(0, 6), 0]), (q, y, b, nx, ny) => C(0xc9c2cf)))); }
    this.aj(mergeGeometries(L), M(0xffffff, { vertexColors: true, roughness: .95 }, { matiere: 'pierre' }));
  }
  #semer(geo, m, n, R, choix, ech, coul) { this.g.add(semer(geo, m, n * this.dense, R, sol, choix, ech, coul)); }
  #herbe() {
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([-.045, 0, 0, .045, 0, 0, -.034, .38, .05, .034, .38, .05, 0, .8, .17], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const a = C(0x4d9440), b = C(0x2f7d62), d = C(0xa9b84e); this.#semer(g, M(0xffffff, { side: T.DoubleSide, roughness: 1 }, { vent: .16, herbe: true }), 78000, 25, (x, z) => abs(x - chemin(z)) > .85 + br(x * 2, z * 2) * .9 || z < -18, (x, z) => (.42 + fbm(x * .45, z * .45) * .8) * (.62 + .38 * lisse(4, 9, hypot(x, z - 1))) + lisse(1, 3.5, abs(x - chemin(z))) * .15, (c, x, z) => c.copy(a).lerp(b, lisse(.3, .7, fbm(x * .25, z * .25 + 9))).lerp(d, lisse(.5, .8, fbm(x * .4 + 5, z * .4)) * .8).multiplyScalar(al(.75, 1.2)));
  }
  #fleurs() {
    const tige = (h, c) => nu(peint(place(new T.CylinderGeometry(.012, .018, h, 5), [0, h / 2, 0]), () => c)), v = C(0x4c8a45), m = M(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .7 }, { vent: .03 }), loin = d => (x, z) => abs(x - chemin(z)) > 1.3 && fbm(x * .33 + d, z * .33) > .52;
    const lys = [tige(.62, v)]; for (let k = 0; k < 6; k++) { const p = new T.PlaneGeometry(.2, .46, 2, 6), q = p.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i) / .4 + .5, w = sin(min(1, t * .93 + .07) * PI) * 1.05; q.setXYZ(i, q.getX(i) * w, t * .22 - pow(t, 3) * .12, .02 + t * .27 + abs(q.getX(i)) * -.2); } p.computeVertexNormals(); lys.push(nu(peint(place(p, [0, .6, 0], [0, k * PI / 3, 0]), (x, y, z) => mixe(C(0xffd98a), C(0xfff6ee), lisse(.03, .14, hypot(x, z)))))); }
    this.#semer(mergeGeometries(lys), m, 420, 15, loin(0), () => al(.6, 1.0));
    const lav = [tige(.75, v)]; for (let i = 0; i < 16; i++) lav.push(nu(peint(place(new T.SphereGeometry(.036, 6, 5), [cos(i * 2.4) * .034, .42 + i * .026, sin(i * 2.4) * .034], [0, 0, 0], [1, 1.35, 1]), () => mixe(C(0x6a48c8), C(0xb48cff), i / 16)))); this.#semer(mergeGeometries(lav), m, 1500, 16, loin(20), () => al(.55, .95));
    // clochettes : elles s'allument quand la forêt se réveille
    const cl = [tige(.5, v)], cg = nu(peint(place(new T.LatheGeometry([[0, .2], [.05, .19], [.075, .12], [.09, .04], [.13, 0]].map(a => new T.Vector2(...a)), 10), [0, .4, .1], [.5, 0, 0]), (x, y) => mixe(C(0xffb84a), C(0xffe9a8), lisse(.42, .55, y)))); cl.push(cg); this.#semer(mergeGeometries(cl), M(0xffffff, { vertexColors: true, side: T.DoubleSide, emissive: 0xff9a3a, emissiveIntensity: .9 }, { vent: .03 }), 240, 14, loin(40), () => al(.5, .85));
  }
  #air() {
    const n = 260, p = new Float32Array(n * 3), t = new Float32Array(n); for (let i = 0; i < n; i++) { const a = al(0, 2 * PI), r = 2 + 15 * al(); p.set([cos(a) * r, .4 + pow(al(), 1.7) * 6, sin(a) * r - 5], i * 3); t[i] = al(0, 40); } const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('d', new T.BufferAttribute(t, 1));
    this.lucioles = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uP: { value: 1 }, uM: { value: imageRond([[0, 1], [.12, .9], [.3, .25], [1, 0]]) } }, vertexShader: 'attribute float d;varying float a;uniform float uT,uR,uP;uniform vec3 uC;void main(){vec3 q=position+vec3(sin(uT*.5+d),sin(uT*.7+d*2.)*.5,cos(uT*.4+d*1.3))*.5;a=(.35+.65*pow(.5+.5*sin(uT*1.7+d*3.),2.))*smoothstep(uR+.6,uR-1.,length(q.xz-uC.xz));vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=uP*(150.+90.*fract(d))/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D uM;varying float a;void main(){gl_FragColor=vec4(vec3(1.7,1.15,.45),texture2D(uM,gl_PointCoord).a*a);}' })); this.lucioles.frustumCulled = false; this.g.add(this.lucioles);
    // rais de lumière
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d'), k = x.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) k.data.set([255, 255, 255, 255 * pow(sin(i / 63 * PI), 2) * pow(sin(min(1, j / 127) * PI), .8)], (j * 64 + i) * 4); x.putImageData(k, 0, 0); const tx = new T.CanvasTexture(c);
    this.rais = [[-5.5, -11, 2.6, .10], [-2.6, -13, 1.8, .08], [2.4, -12, 2.2, .09], [6, -10, 2.8, .08], [-8.5, -7, 2.2, .07]].map(([X, Z, l, o]) => { const m = new T.Mesh(new T.PlaneGeometry(l, 15), new T.MeshBasicMaterial({ map: tx, color: 0xffb58a, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, fog: false })); m.userData.o = o; m.position.set(X, 5.2, Z); m.rotation.z = -.42; this.g.add(m); return m; });
  }
  // vie : 0 = forêt muette, 1 = réveillée. rayon : zone de couleur autour du centre.
  etat(vie, rayon, x, z) {
    this.vie.value = vie; U.uR.value = rayon; U.uC.value.set(x, 0, z); const l = (a, b) => a + (b - a) * vie, f = C(0x1a233a).lerp(C(0x7a5590), vie); this.s.fog.color.copy(f); this.s.fog.near = l(9, 17); this.s.fog.far = l(52, 82); this.hemi.intensity = l(1.45, 1.75); this.soleil.intensity = l(1.0, 3.3); this.soleil.color.set(0x9fb4e8).lerp(C(0xffb27c), vie); this.lueur.intensity = l(0, 70);
    this.lointain.forEach(m => m.color.copy(C(0x10162a)).lerp(m.userData.c, vie)); this.rais.forEach(m => m.material.opacity = m.userData.o * vie); this.cordes.forEach(o => o.material.emissiveIntensity = l(.0, 2.1));
  }
}
