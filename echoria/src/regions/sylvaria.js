// Sylvaria : village des luthiers, ruisseau, sous-bois et arbre-harpe géant.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, prairie, peint, nu, V, bois, feuillage, semer, imageRond } from '../decor.js';
import { Ciel, liberer } from '../ciel.js';
const { sin, cos, PI, max, min, pow, abs, hypot } = Math;
export const chemin = z => sin(z * .1) * 2.4;
const ZONES = [2, -14, -30].map(z => [chemin(z), z]), BOSS = [chemin(-48), -48], ruisseau = x => -22.4 + sin(x * .22) * 1.1;
const PLATS = [...ZONES.map(([x, z]) => [x, z, 7.5]), [...BOSS, 9.5], [0, 13, 10]], plat = (x, z) => { let k = 0; for (const [a, b, r] of PLATS) k = max(k, lisse(r + 3.5, r, hypot(x - a, z - b))); return k; };
const lit = (x, z) => lisse(2.5, .8, abs(z - ruisseau(x)));
const relief = (x, z) => { const d = abs(x), b = max(lisse(12, 27, d), lisse(-60, -84, z), lisse(22, 40, z)), p = plat(x, z); return b * (1.6 + fbm(x * .09, z * .09) * 8) + (fbm(x * .16 + 4, z * .16) - .38) * 1.5 * (1 - p) * lisse(1.2, 5, abs(x - chemin(z))) + fbm(x * .5, z * .5) * .12 * (1 - p) - lit(x, z) * 1.15 * (1 - lisse(16, 30, d)); };
const ZP = ruisseau(chemin(-22.4)), pont = (x, z) => { const a = lisse(1.75, 1.55, abs(x - chemin(z))), t = (z - ZP) / 3.1; return a > 0 && abs(t) < 1 ? { a, y: .06 + .62 * cos(t * PI / 2) } : null; };
export const sol = (x, z) => { const p = pont(x, z), r = relief(x, z); return p ? r + (p.y - r) * p.a : r; };
const MAISONS = [[-8.4, 14.5, .75, 1.05, 0xd8574a], [8.6, 15.5, -.8, 1.15, 0x3f7fa8], [-11.8, 7.2, 1.15, .95, 0xe0a03c], [11.6, 7.8, -1.1, 1, 0x7a5bb0]];

class Sylvaria {
  constructor(scene, { dense = 1 } = {}) {
    this.nom = 'Sylvaria'; this.s = scene; this.dense = dense; this.g = new T.Group; scene.add(this.g); semence(7); this.obst = []; this.lampes = []; this.ciel = new Ciel(scene); this.soleil = this.ciel.soleil; this.sol = sol;
    this.lieux = { depart: [0, 17], zones: ZONES, boss: BOSS, enigme: [7.8, -19], echo: [8.2, -6.6], instrument: [8.6, -37], pnj: [[-4.4, 11.6], [4.6, 12.4]] };
    this.#relief(); this.#eau(); this.#village(); this.#arbres(); this.#harpe(); this.#ruines(); this.#herbe(); this.#fleurs(); this.#air(); this.vie = 1; this.heure(12); this.etat(1, 90, 0, 0);
  }
  aj(geo, m, ombre = true) { const o = new T.Mesh(geo, m); o.castShadow = ombre; o.receiveShadow = true; this.g.add(o); return o; }
  bouger(x, z, r = .4) {
    x = max(-13.4, min(13.4, x)); z = max(-56, min(18.4, z)); for (const [a, b, q] of this.obst) { const d = hypot(x - a, z - b), m = q + r; if (d < m && d > 1e-4) { x = a + (x - a) / d * m; z = b + (z - b) / d * m; } }
    const e = z - ruisseau(x), c = chemin(z); if (abs(e) < 1.9) { if (abs(x - c) < 2.1) x = max(c - 1.25, min(c + 1.25, x)); else { if (abs(x - c) < 5.5) x += Math.sign(c - x) * .06; z = ruisseau(x) + (e < 0 ? -1.9 : 1.9); } } return [x, z];
  }
  #relief() {
    const g = new T.PlaneGeometry(120, 150, 170, 210); g.rotateX(-PI / 2); g.translate(0, 0, -20); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, relief(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const h0 = C(0x6fae45), h1 = C(0x3f8a4c), t = C(0xc79a68), t1 = C(0xe0bd8a), s = C(0xd9c79a);
    peint(g, (x, y, z) => { const place_ = lisse(6.5, 4.5, hypot(x, (z - 12) * .9)); return mixe(mixe(mixe(h0, h1, fbm(x * .3, z * .3) * 1.2), mixe(t, t1, br(x * 1.5, z * 1.5)), max(place_, lisse(1.7, 1.0, abs(x - chemin(z)) + br(x * 1.8, z * 1.8) * .7) * lisse(-60, -54, z))), s, lit(x, z) * .8); });
    this.aj(g, prairie(M(0xffffff, { vertexColors: true, roughness: 1 })), false);
    const L = []; for (let z = 18; z > -54; z -= .95) for (const c of [-.6, .55]) { if (al() < .3 || abs(z - ruisseau(0)) < 3.4) continue; const x = chemin(z) + c + al(-.2, .2), zz = z + al(-.15, .15), q = new T.CylinderGeometry(al(.4, .6), al(.46, .62), .14, 7 + al(0, 3) | 0); q.scale(1.15, 1, al(.68, .9)); const k = al(.85, 1.15); L.push(nu(peint(place(q, [x, relief(x, zz) + .02, zz], [0, al(0, 6), 0]), () => C(0xb8a898).multiplyScalar(k)))); }
    this.aj(mergeGeometries(L), M(0xffffff, { vertexColors: true, roughness: .9 }), false);
  }
  #eau() {
    const g = new T.PlaneGeometry(64, 9, 64, 6); g.rotateX(-PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) * .5 + ruisseau(p.getX(i))); p.setY(i, -.52); } g.computeVertexNormals();
    this.eau = new T.ShaderMaterial({ transparent: true, uniforms: { ...U, v: { value: 1 }, j: { value: 1 } }, vertexShader: 'varying vec3 q;void main(){q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}', fragmentShader: `varying vec3 q;uniform float uT,v,j,uR;uniform vec3 uC;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float r=q.z-(-22.4+sin(q.x*.22)*1.1);float a=n(vec2(q.x*.7-uT*.9,r*2.6)+n(q.xz*1.3)*1.2);float l=smoothstep(.62,.66,a)*.55+smoothstep(.80,.83,a)*.6+smoothstep(1.35,1.6,abs(r)+a*.35)*.8;
      vec3 c=mix(vec3(.10,.42,.62),vec3(.22,.68,.74),n(q.xz*.5+uT*.1));c=mix(c,vec3(.92,1.,.98),min(1.,l));c*=mix(.35,1.,j);float g=dot(c,vec3(.3,.59,.11));float e=smoothstep(uR+1.,uR-1.,length(q.xz-uC.xz));c=mix(g*vec3(.4,.5,.72)*.6,c,e);gl_FragColor=vec4(c,.88);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }); this.aj(g, this.eau, false).receiveShadow = false;
    // pont de bois, garde-corps en clé
    const L = [], zc = ZP, b = C(0x9a6540), b2 = C(0xc08a58); for (let i = 0; i < 19; i++) { const z = zc - 3 + i / 18 * 6, x = chemin(z), y = pont(x, z).y; L.push(nu(peint(place(new RoundedBoxGeometry(3.2, .12, .3, 1, .03), [x, y - .05, z], [al(-.03, .03) + sin((z - zc) / 3.1 * PI / 2) * .3, 0, 0]), () => mixe(b, b2, al())))); }
    for (const s of [-1.6, 1.6]) { const P = []; for (let i = 0; i <= 12; i++) { const z = zc - 3.3 + i / 12 * 6.6; P.push(V(chemin(z) + s, .85 + .62 * cos((z - zc) / 3.3 * PI / 2), z)); if (i % 3 === 0) L.push(bois([V(chemin(z) + s, -.4, z), P[i].clone().add(V(0, .25, 0))], .1, .08, { K: 7, N: 3 })); } L.push(bois(P, .07, .07, { K: 7, N: 24 })); }
    this.aj(mergeGeometries(L), M(0xffffff, { vertexColors: true, roughness: .85 }));
  }
  #village() {
    const murs = [], toits = [], feu = [], bo = [], creme = C(0xe8d0a8), creme2 = C(0xcfa878), poutre = C(0x7a4b34), pc = (g, c) => nu(peint(g, () => c));
    for (const [x, z, ry, k, ct] of MAISONS) {
      const y = relief(x, z) - .1, O = new T.Object3D; O.position.set(x, y, z); O.rotation.y = ry; O.scale.setScalar(k); O.updateMatrix(); const pose = g => g.applyMatrix4(O.matrix), toit = C(ct), clair = mixe(toit, C(0xffe0b0), .35); this.obst.push([x, z, 2.7 * k]);
      const mur = new T.LatheGeometry([[2.15, 0], [2.3, .5], [2.28, 1.6], [2.12, 2.5], [1.9, 2.9]].map(a => new T.Vector2(...a)), 26); murs.push(pose(nu(peint(mur, (a, h, b) => mixe(creme2, creme, lisse(0, 1.2, h) * (.7 + .3 * br(a * 2, h * 2)))))));
      // grand toit rond à écailles, penché comme un chapeau
      const T_ = new T.LatheGeometry([[2.95, 2.25], [3.02, 2.4], [2.5, 3.0], [1.75, 3.9], [1.05, 4.8], [.45, 5.6], [.0, 6.0]].map(a => new T.Vector2(...a)), 40, 0, 2 * PI), q = T_.attributes.position; for (let i = 0; i < q.count; i++) { const h = q.getY(i), t = max(0, h - 2.8), a = Math.atan2(q.getZ(i), q.getX(i)); q.setX(i, q.getX(i) + t * t * .085); q.setY(i, h + sin(a * 9 + h * 5) * .05 + (h < 2.5 ? sin(a * 3) * .12 : 0)); } T_.computeVertexNormals();
      toits.push(pose(nu(peint(T_, (a, h, b) => { const an = Math.atan2(b, a), r = Math.floor(h * 3.2), e = Math.floor(an * 5 + (r % 2) * .5); return mixe(toit, clair, br(r * 3.1 + 7, e * 1.7)).multiplyScalar(.86 + .14 * lisse(0, .35, (h * 3.2) % 1)); }))));
      bo.push(pose(pc(place(new T.TorusGeometry(.78, .12, 8, 24), [0, 1.15, 2.2]), poutre)), pose(pc(place(new T.CylinderGeometry(.72, .72, .16, 26), [0, 1.15, 2.22], [PI / 2, 0, 0]), C(0x4f8a6a))), pose(pc(place(new T.SphereGeometry(.07, 10, 8), [.42, 1.12, 2.35]), C(0xf0c050))), pose(pc(place(new T.CylinderGeometry(.95, 1.05, .16, 18), [0, .1, 2.6]), C(0xcfc2b4))));
      for (const a of [-1.05, 1.05, 2.4, -2.4]) { const px = sin(a) * 2.22, pz = cos(a) * 2.22; feu.push(pose(nu(place(new T.CircleGeometry(.42, 22), [px * 1.02, 1.6, pz * 1.02], [0, a, 0])))); bo.push(pose(pc(place(new T.TorusGeometry(.44, .075, 8, 24), [px * 1.02, 1.6, pz * 1.02], [0, a, 0]), poutre)), pose(pc(place(new T.BoxGeometry(.05, .84, .05), [px * 1.03, 1.6, pz * 1.03], [0, a, 0]), poutre)), pose(pc(place(new T.BoxGeometry(.84, .05, .05), [px * 1.03, 1.6, pz * 1.03], [0, a, 0]), poutre)), pose(pc(place(new RoundedBoxGeometry(1, .22, .3, 1, .05), [px * 1.09, 1.02, pz * 1.09], [0, a, 0]), C(0xa06a44))));
        for (let f = 0; f < 7; f++) bo.push(pose(pc(place(new T.IcosahedronGeometry(al(.08, .13), 1), [px * 1.1 + cos(a) * (f / 6 - .5) * .85, 1.2 + al(0, .08), pz * 1.1 - sin(a) * (f / 6 - .5) * .85]), C([0xff7a8a, 0xffd04a, 0xff9a5a, 0xf0f0ff, 0x6fae45][f % 5])))); }
      murs.push(pose(nu(peint(place(new T.CylinderGeometry(.3, .36, 1.7, 10), [-1.25, 4.4, -.4]), () => C(0xc9a890)))));
      const s = new T.Vector3(-1.25, 5.3, -.4).applyMatrix4(O.matrix); (this.chem ??= []).push(s);
    }
    const m = o => M(0xffffff, { vertexColors: true, roughness: .9, ...o }); this.aj(mergeGeometries(murs), m()); this.aj(mergeGeometries(toits), m({ side: T.DoubleSide })); this.aj(mergeGeometries(bo), m()); this.vitres = M(0xffd98a, { emissive: 0xffa840, emissiveIntensity: 1 }); this.aj(mergeGeometries(feu), this.vitres, false);
    // lampions-clochettes le long du chemin et guirlandes de notes
    const po = [], la = [], P = [[-3.4, 16], [3.5, 14.2], [-3.6, 8.2], [3.9, 7.2], [chemin(-8) - 3, -8], [chemin(-19) + 2.6, -18.6], [chemin(-25.5) - 2.4, -25.8], [chemin(-38) + 3, -38]];
    for (const [x, z] of P) { const y = relief(x, z); this.obst.push([x, z, .25]); po.push(bois([V(x, y - .2, z), V(x + .05, y + 1.6, z), V(x + .1, y + 2.5, z), V(x + .5, y + 2.85, z), V(x + .75, y + 2.6, z)], .1, .045, { K: 8, N: 18 })); la.push(nu(place(new T.LatheGeometry([[.05, .3], [.14, .28], [.2, .12], [.24, 0], [.3, -.06]].map(a => new T.Vector2(...a)), 14), [x + .75, y + 2.25, z]))); }
    for (const [a, b] of [[0, 1], [2, 3]]) { const p = P[a], q = P[b], A = V(p[0] + .1, relief(...p) + 2.6, p[1]), B = V(q[0], relief(...q) + 2.6, q[1]), c = new T.QuadraticBezierCurve3(A, A.clone().lerp(B, .5).add(V(0, -1, 0)), B); po.push(nu(peint(new T.TubeGeometry(c, 24, .014, 4), () => C(0x7a4b34)))); for (let i = 1; i < 11; i++) { const k = c.getPoint(i / 11), co = C([0xff6a5a, 0xffd04a, 0x4fc0b0, 0x7a8cf0, 0xff9ac0][i % 5]); po.push(nu(peint(place(new T.SphereGeometry(.09, 10, 8), [k.x, k.y - .32, k.z], [0, 0, .4], [1.25, .85, .6]), () => co)), nu(peint(place(new T.BoxGeometry(.022, .34, .022), [k.x + .09, k.y - .15, k.z]), () => co))); } }
    this.aj(mergeGeometries(po), m()); this.cloches = M(0xffe0a0, { emissive: 0xffa040, emissiveIntensity: 1, side: T.DoubleSide }); this.aj(mergeGeometries(la), this.cloches, false);
    for (const i of [1, 2]) { const [x, z] = P[i], l = new T.PointLight(0xffb060, 20, 13, 1.6); l.position.set(x + .6, relief(x, z) + 2.4, z + .5); this.g.add(l); this.lampes.push(l); }
    // fumées des cheminées, en ronds de coton
    this.fum = new T.InstancedMesh(new T.IcosahedronGeometry(.3, 2), M(0xf4ecf4, { roughness: 1 }), this.chem.length * 7); this.fum.frustumCulled = false; this.g.add(this.fum);
  }
  #arbres() {
    const B = [], F = [], pose = (x, z, s, t) => { const y = relief(x, z) - .15, l = al(-1, 1) * .8, H = al(3.8, 5.4) * s, w = al(0, 6); if (abs(x) < 14) this.obst.push([x, z, .55 * s]); B.push(bois([V(x, y, z), V(x + l * .3, y + H * .35, z + al(-.3, .3)), V(x + l * .9, y + H * .7, z), V(x + l * .8, y + H, z)], .5 * s, .22 * s, { pied: 1.1, s: w, N: 16, K: 10 }));
      for (let k = 0; k < 4; k++) { const a = w + k * PI / 2; F.push([V(x + l * .8 + cos(a) * s * 1.5, y + H + s * al(.0, .7), z + sin(a) * s * 1.5), s * al(1.5, 1.95), t + al(-.08, .08)]); } F.push([V(x + l * .8, y + H + s * 1.7, z), s * al(1.8, 2.2), t + .05]); };
    for (let z = 21; z > -66; z -= 4.6) for (const c of [-1, 1]) for (const [d, p] of [[al(11.2, 13), .72], [al(15.5, 18.5), .95], [al(21, 25), .9]]) { if (al() > p) continue; const x = c * d, zz = z + al(-1.8, 1.8); if (d < 14 && (z > 4 || abs(zz - ruisseau(x)) < 3 || hypot(x - 8.2, zz + 6.6) < 3 || hypot(x + 7.6, zz + 38.5) < 3.4 || hypot(x - 8.6, zz + 37) < 3.4)) continue; pose(x, zz, al(1.05, 1.5) * (d > 15 ? 1.2 : 1), al(.18, .62)); }
    this.ecorce = M(0xffffff, { vertexColors: true, roughness: .95 }, { matiere: 'ecorce' }); this.aj(mergeGeometries(B), this.ecorce); this.g.add(feuillage(F, 105 * this.dense, [0x3f9a63, 0x6fbe4a, 0xb9cf4c, 0xf0b85a]));
    const D = []; for (let i = 0; i < 74; i++) { const c = al() < .5 ? -1 : 1, x = c * al(9.4, 13.5), z = al(-56, 6); if (plat(x, z) > .3 || abs(z - ruisseau(x)) < 2.4) continue; const r = al(.6, 1.2); D.push([V(x, relief(x, z) + .3, z), r, al(.1, .7)]); this.obst.push([x, z, r * .7]); } this.g.add(feuillage(D, 60 * this.dense, [0x3f9a63, 0x6fbe4a, 0xb9cf4c, 0xf0b85a]));
  }
  #harpe() { // l'arbre-harpe : deux troncs courbes tiennent les cordes
    const G = new T.Group; this.g.add(G); G.position.set(3, relief(3, -66) - .4, -66); G.scale.setScalar(2.15); const x = 0, z = 0, y = 0, B = [], F = [], col = [V(x - 2.7, y, z), V(x - 3.4, y + 3, z), V(x - 2.9, y + 6.3, z - .1), V(x - 1.2, y + 8.6, z)], col2 = [V(x + 2.6, y, z), V(x + 2.0, y + 1.5, z + .1), V(x + 2.4, y + 3.2, z), V(x + 3.7, y + 5.2, z), V(x + 3.5, y + 7.4, z)], tete = [V(x + 3.6, y + 7.3, z), V(x + 1.9, y + 7.3, z), V(x + .4, y + 8.6, z), V(x - 1.3, y + 8.7, z)];
    B.push(bois(col, .95, .5, { pied: 1.3, N: 44, K: 22 }), bois(col2, .8, .42, { pied: 1.2, N: 40, K: 22, s: 2 }), bois(tete, .42, .5, { N: 30, K: 16, s: 4 })); B.push(bois([V(x - 2.9, y + .55, z), V(x - .2, y + .15, z + .15), V(x + 2.5, y + .75, z)], .5, .42, { s: 5 }));
    for (const [a, f, r] of [[col[3], [-3.8, 11.4, -.6], 2.3], [col[3], [-1.3, 12.2, .3], 2.5], [tete[1], [1.7, 11.6, -.4], 2.3], [col2[4], [4.7, 10.3, .2], 2.2], [col[2], [-5.9, 8.9, .3], 1.9], [col2[3], [6.6, 7.7, -.3], 1.7]]) { const p = V(x + f[0], y + f[1], z + f[2]); B.push(bois([a, a.clone().lerp(p, .5).add(V(.2, .2, 0)), p], .32, .1, { K: 9, N: 12 })); F.push([p, r, .72 + al(-.12, .16)], [p.clone().add(V(al(-1.4, 1.4), al(-.7, .5), al(-1, 1))), r * .75, .6]); }
    G.add(this.aj(mergeGeometries(B), this.ecorce), feuillage(F, 300 * this.dense, [0x3f9a63, 0x8fc84a, 0xf4c65a, 0xff9f6a])); this.cordes = [];
    const pal = [0xff7a4d, 0x5fe6cf, 0x6fb8ff, 0xff8fc7, 0xffd24a, 0x8fe06a, 0xc39bff], haut = new T.CatmullRomCurve3(tete);
    for (let i = 0; i < 15; i++) { const q = haut.getPoint(1 - (i + 1) / 17), bx = q.x + .15, by = y + .75 + abs(i - 7) * .02, m = new T.MeshStandardMaterial({ color: 0x9aa4b8, emissive: pal[i % 7], emissiveIntensity: 1, roughness: .3, fog: false }), h = q.y - by, o = new T.Mesh(new T.CylinderGeometry(.024, .024, h, 6), m); o.position.set(bx, by + h / 2, z + .1); G.add(o); this.cordes.push(o); }
    this.lueur = new T.PointLight(0xffd08a, 60, 40, 1.4); this.lueur.position.set(x, y + 3.6, z + 3.4); G.add(this.lueur);
  }
  #ruines() {
    const L = [], bloc = (w, h, d, p, r) => { const c = al(.8, 1.1), g = new RoundedBoxGeometry(w, h, d, 2, .05); L.push(nu(peint(place(g, p, r), (x, y, z, nx, ny) => C(0xf0e6dc).multiplyScalar(c)))); };
    const arche = (x, z, ry, R, H, de, a) => { const d = [cos(ry), -sin(ry)], y = relief(x, z) - .3; for (const s of [-1, 1]) { const n = Math.ceil(H / .72); for (let i = 0; i < n; i++) if (!(s === de && i > n - 2)) bloc(1.05 - i * .01, .7, 1.05, [x + d[0] * s * R + al(-.04, .04), y + .35 + i * .72, z + d[1] * s * R], [0, ry + al(-.05, .05), 0]); bloc(1.35, .32, 1.35, [x + d[0] * s * R, y + .16, z + d[1] * s * R], [0, ry, 0]); } const N = 13; for (let i = 0; i <= N; i++) { const t = i / N * PI; if (t < a[0] || t > a[1]) continue; bloc(.62, .78, 1.0, [x + d[0] * cos(t) * R, y + H + .1 + sin(t) * R, z + d[1] * cos(t) * R], [0, ry, t - PI / 2 + PI / 2]); } };
    arche(chemin(-36.6), -36.6, .1, 3.1, 3.4, 0, [0, 4]); arche(8.4, -6.9, -.35, 1.5, 2.6, 0, [0, 4]); arche(-9.6, -40, .7, 1.7, 3.1, 1, [1.15, 4]); arche(BOSS[0] - 8.6, -53.5, .8, 1.9, 3.6, -1, [0, 1.9]); arche(BOSS[0] + 8.8, -53, -.8, 1.9, 3.6, 1, [1.2, 4]); this.obst.push([chemin(-36.6) - 3.1, -36.4, .8], [chemin(-36.6) + 3.1, -36.9, .8], [7, -7.4, .7], [9.8, -6.4, .7]);
    for (const [x, z, n] of [[-9.4, -9, 3], [-9.6, -19, 2], [-9.2, -29, 4], [9.6, -28, 5], [10, -44, 4], [-6.6, -43, 5]]) { this.obst.push([x, z, .6]); for (let i = 0; i < n; i++) L.push(nu(peint(place(new T.CylinderGeometry(.44, .46, .74, 14), [x, relief(x, z) + .25 + i * .75, z], [0, al(0, 3), 0]), () => C(0xf0e6dc)))); }
    // socle de l'instrument
    { const [x, z] = this.lieux.instrument; for (let i = 0; i < 3; i++) L.push(nu(peint(place(new T.CylinderGeometry(1.5 - i * .35, 1.6 - i * .35, .28, 22), [x, relief(x, z) + .1 + i * .28, z]), () => C(0xf0e6dc)))); this.obst.push([x, z, 1.35]); }
    for (let i = 0; i < 60; i++) { const x = (al() < .5 ? -1 : 1) * al(4, 14), z = al(-58, 6), s = al(.16, .62); if (plat(x, z) > .2 || abs(x - chemin(z)) < 2) continue; const g = new T.IcosahedronGeometry(s, 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = V(p.getX(k), p.getY(k), p.getZ(k)), w = .8 + .45 * br(q.x * 3 / s + i, q.z * 2 / s + q.y * 2 / s); p.setXYZ(k, q.x * w * 1.2, q.y * w * .75, q.z * w); } g.computeVertexNormals(); L.push(nu(peint(place(g, [x, relief(x, z) + s * .2, z], [0, al(0, 6), 0]), () => C(0xe4dad2)))); }
    this.aj(mergeGeometries(L), M(0xffffff, { vertexColors: true, roughness: .95 }, { matiere: 'pierre' }));
  }
  // semis par bandes, pour ne dessiner que ce que la caméra voit
  #semer(geo, m, n, choix, ech, coul) { const mb = this.dense < .6 ? .5 : 1; for (const z of [12, -7, -26, -45, -62]) { const o = semer(geo, m, n * this.dense / 5, 18 * 1.0, relief, (x, zz) => abs(zz - z) < 9.8 && abs(zz - ruisseau(x)) > 1.7 && !MAISONS.some(q => hypot(x - q[0], zz - q[1]) < 2.5) && hypot(x, (zz - 12) * .9) > 4.8 + br(x * 2, zz * 2) * 1.2 && choix(x, zz), ech, coul, 0, z); o.computeBoundingSphere(); o.frustumCulled = true; this.g.add(o); } }
  #herbe() {
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([-.055, 0, 0, .055, 0, 0, -.04, .38, .05, .04, .38, .05, 0, .8, .17], 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3)); g.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const a = C(0x7fc04a), b = C(0x46a05c), d = C(0xd8d45c); this.#semer(g, M(0xffffff, { side: T.DoubleSide, roughness: 1 }, { vent: .16, herbe: true }), 88000, (x, z) => abs(x - chemin(z)) > 1.15 + br(x * 2, z * 2) * .9, (x, z) => (.3 + fbm(x * .45, z * .45) * .6) * (1 - .52 * plat(x, z)) + lisse(8, 13, abs(x)) * .22, (c, x, z) => c.copy(a).lerp(b, lisse(.3, .7, fbm(x * .25, z * .25 + 9))).lerp(d, lisse(.5, .8, fbm(x * .4 + 5, z * .4)) * .7).multiplyScalar(al(.85, 1.15)));
  }
  #fleurs() {
    const tige = (h, c) => nu(peint(place(new T.CylinderGeometry(.012, .018, h, 5), [0, h / 2, 0]), () => c)), v = C(0x4c8a45), m = M(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .7 }, { vent: .03 }), loin = d => (x, z) => abs(x - chemin(z)) > 1.8 && fbm(x * .33 + d, z * .33) > .52;
    const lys = [tige(.62, v)]; for (let k = 0; k < 6; k++) { const p = new T.PlaneGeometry(.2, .46, 2, 6), q = p.attributes.position; for (let i = 0; i < q.count; i++) { const t = q.getY(i) / .4 + .5, w = sin(min(1, t * .93 + .07) * PI) * 1.05; q.setXYZ(i, q.getX(i) * w, t * .22 - pow(t, 3) * .12, .02 + t * .27 + abs(q.getX(i)) * -.2); } p.computeVertexNormals(); lys.push(nu(peint(place(p, [0, .6, 0], [0, k * PI / 3, 0]), (x, y, z) => mixe(C(0xffd98a), C(0xfff6ee), lisse(.03, .14, hypot(x, z)))))); }
    this.#semer(mergeGeometries(lys), m, 900, loin(0), () => al(.6, 1.0));
    const lav = [tige(.75, v)]; for (let i = 0; i < 11; i++) lav.push(nu(peint(place(new T.IcosahedronGeometry(.05, 0), [cos(i * 2.4) * .034, .42 + i * .038, sin(i * 2.4) * .034], [i, i, 0], [1, 1.3, 1]), () => mixe(C(0x6a48c8), C(0xb48cff), i / 11)))); this.#semer(mergeGeometries(lav), m, 2600, loin(20), () => al(.55, .95));
    // clochettes : elles s'allument quand la forêt se réveille
    const cl = [tige(.5, v)], cg = nu(peint(place(new T.LatheGeometry([[0, .2], [.05, .19], [.075, .12], [.09, .04], [.13, 0]].map(a => new T.Vector2(...a)), 10), [0, .4, .1], [.5, 0, 0]), (x, y) => mixe(C(0xffb84a), C(0xffe9a8), lisse(.42, .55, y)))); cl.push(cg); this.#semer(mergeGeometries(cl), M(0xffffff, { vertexColors: true, side: T.DoubleSide, emissive: 0xff9a3a, emissiveIntensity: .9 }, { vent: .03 }), 520, loin(40), () => al(.5, .85));
  }
  #air() {
    const n = 420, p = new Float32Array(n * 3), t = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([al(-14, 14), .4 + pow(al(), 1.7) * 5, al(-62, 16)], i * 3); t[i] = al(0, 40); } const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('d', new T.BufferAttribute(t, 1));
    this.lucioles = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uP: { value: 1 }, uK: { value: 1 }, uM: { value: imageRond([[0, 1], [.12, .9], [.3, .25], [1, 0]]) } }, vertexShader: 'attribute float d;varying float a;uniform float uT,uR,uP,uK;uniform vec3 uC;void main(){vec3 q=position+vec3(sin(uT*.5+d),sin(uT*.7+d*2.)*.5,cos(uT*.4+d*1.3))*.5;a=(.35+.65*pow(.5+.5*sin(uT*1.7+d*3.),2.))*smoothstep(uR+.6,uR-1.,length(q.xz-uC.xz))*uK;vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=uP*(150.+90.*fract(d))/-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D uM;varying float a;void main(){gl_FragColor=vec4(vec3(1.7,1.15,.45),texture2D(uM,gl_PointCoord).a*a);}' })); this.lucioles.frustumCulled = false; this.g.add(this.lucioles);
    // papillons-notes, le jour
    const pg = new T.PlaneGeometry(.26, .2, 2, 1), m = M(0xffffff, { side: T.DoubleSide }); this.pap = new T.InstancedMesh(pg, m, 34); this.pap.frustumCulled = false; const c = new T.Color; for (let i = 0; i < 34; i++) { this.pap.setColorAt(i, c.set([0xffe066, 0xff9ac0, 0x9ad8ff, 0xffffff][i % 4])); } this.pp = Array.from({ length: 34 }, () => [al(-11, 11), al(-54, 12), al(0, 40)]); this.g.add(this.pap);
  }
  heure(h) { this.ciel.heure(h); this.#regler(); }
  etat(vie, rayon = 90, x = 0, z = 0) { this.vie = vie; U.uR.value = rayon; U.uC.value.set(x, 0, z); this.ciel.etat(vie); this.#regler(); }
  #regler() { const v = this.vie, n = min(1, this.ciel.nuit), l = (a, b) => a + (b - a) * v; this.lueur.intensity = 160 * v * (.35 + .65 * n); this.cordes.forEach(o => o.material.emissiveIntensity = l(.02, 1.2 + n * 1.1)); this.vitres.emissiveIntensity = v * (.25 + n * 1.5); this.cloches.emissiveIntensity = v * (.15 + n * 1.9); this.lampes.forEach(o => o.intensity = 26 * v * n); this.eau.uniforms.j.value = 1 - .62 * n; this.lucioles.material.uniforms.uK.value = .25 + .75 * n; this.pap.visible = v > .5 && n < .6; this.fum.visible = v > .3; }
  maj(dt, t) {
    U.uT.value = t; this.ciel.maj(t); const o = this.o3 ??= new T.Object3D;
    if (this.fum.visible) { let i = 0; for (const s of this.chem) for (let k = 0; k < 7; k++) { const a = (t * .16 + k / 7) % 1; o.position.set(s.x + a * a * 1.6 + sin(a * 5 + k) * .15, s.y + a * 3.2, s.z); o.rotation.set(0, 0, 0); o.scale.setScalar(sin(min(1, a * 4) * PI / 2) * (.6 + a * 1.5) * (1 - lisse(.65, 1, a))); o.updateMatrix(); this.fum.setMatrixAt(i++, o.matrix); } this.fum.instanceMatrix.needsUpdate = true; }
    if (this.pap.visible) { this.pp.forEach(([x, z, d], i) => { const X = x + sin(t * .5 + d) * 1.4, Z = z + cos(t * .37 + d * 2) * 1.4; o.position.set(X, relief(X, Z) + 1 + sin(t * 1.7 + d) * .45, Z); o.rotation.set(-.5, t * .6 + d, sin(t * 13 + d) * .9); o.scale.setScalar(1); o.updateMatrix(); this.pap.setMatrixAt(i, o.matrix); }); this.pap.instanceMatrix.needsUpdate = true; }
  }
  dispose() { this.s.remove(this.g); liberer(this.g); this.ciel.liberer(); }
}
export const creer = (scene, options) => new Sylvaria(scene, options);
