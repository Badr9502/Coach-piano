// Le conservatoire de Pré-aux-Cordes : cour-jardin, vieille bâtisse au toit bombé, estrade, cercle de duel et décorations à acheter.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, prairie, peint, nu, V, bois, feuillage, semer, imageRond, vivant } from '../decor.js';
import { Ciel, liberer } from '../ciel.js';
const { sin, cos, PI, max, min, pow, abs, hypot, sign } = Math;

const DUEL = [-8.6, -9.8], SCENE = [10, -13], FONTAINE = [0, -3], MUR = -20;
const PLACES = {
  tapis_portees: [0, -12.4, 0], lanternes: [0, 0, 0], bouilloire: [6.6, 3.8, -.4], banc_mamie: [-5.8, 8.2, .7], neon_contrebande: [-10.4, MUR + .72, 0],
  ampli_sage: [4.7, -17, -.25], aquarium: [-4.3, -18.2, .1], miroir_vrai: [-9.8, .2, .55], horloge_vivante: [13.9, 8.6, -.6], vitrail_sept: [0, MUR + .75, 0],
  jardin_harpes: [-12.6, 8.4, .12], nid_echos: [12.6, 3, -.5], atelier: [-14, 1.4, .95], grande_scene: [...SCENE, 0], tour_ecoute: [-16.6, -19.4, 0],
};
// Ce qui barre le passage une fois posé : [décalage x, z, rayon]
const GENE = { bouilloire: [[0, 0, 1]], banc_mamie: [[-.6, .3, .6], [.6, -.3, .6]], ampli_sage: [[0, 0, 1.2]], aquarium: [[-.6, 0, .7], [.6, 0, .7]], miroir_vrai: [[0, 0, .6]],
  horloge_vivante: [[0, 0, .75]], jardin_harpes: [[0, 0, 2.7]], nid_echos: [[0, 0, 2.7]], atelier: [[0, 0, 2.3]], tour_ecoute: [[0, 0, 2.5]] };
const DEUX_PI = 2 * PI, dist = (x, z, p) => hypot(x - p[0], z - p[1]);
const cour = (x, z) => max(lisse(19, 34, abs(x)), lisse(17, 34, z), lisse(-27, -46, z));
const relief = (x, z) => cour(x, z) * (1.4 + fbm(x * .07 + 3, z * .07) * 9) + (fbm(x * .5, z * .5) - .5) * .1 * lisse(8, 9, dist(x, z, DUEL)) * lisse(5, 6, dist(x, z, SCENE));
export const sol = (x, z) => relief(x, z) + .55 * lisse(4.15, 3.75, dist(x, z, SCENE));
// Allées : 0 sur l'herbe, 1 au cœur du sable
const segment = (x, z, a, b, c, d, l) => { const t = max(0, min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2)));
  return lisse(l + .35, l - .25, hypot(x - a - t * (c - a), z - b - t * (d - b))); };
const allee = (x, z) => { const w = (br(x * 1.6, z * 1.6) - .5) * .5, X = x + w, Z = z + w;
  return max(segment(X, Z, 0, 24, 0, 1, 1.5), segment(X, Z, 0, -7, 0, -19, 1.6), lisse(4.7, 4.1, dist(X, Z, FONTAINE)),
  segment(X, Z, -2, -5, -5, -7, .95), segment(X, Z, 2.6, -4, 9.6, -5, .95), segment(X, Z, 10, -5, 10, -9, .9), segment(X, Z, -2.5, -.5, -11.6, 2.2, .7),
    segment(X, Z, 2.5, -.8, 9.8, 3, .7)); };

// ───────── Petites pièces ─────────
const col = (g, c) => { const k = c.isColor ? c : C(c); return nu(peint(g, () => k)); };
const boite = (w, h, d, c, p, r, a = .05) => col(place(min(w, h, d) < .12 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d,
  max(w, h, d) > 1.7 && a > .08 ? 2 : 1, min(a, w * .45, h * .45, d * .45)), p, r), c);
const cyl = (r0, r1, h, c, p, r, n = 18) => col(place(new T.CylinderGeometry(r0, r1, h, n), p, r), c);
const boule = (r, c, p, e = 1, n = 14) => col(place(new T.SphereGeometry(r, n, n * .7 | 0), p, [0, 0, 0], e), c);
const tour = (pts, c, p, r, n = 24) => { const g = new T.LatheGeometry(pts.map(q => new T.Vector2(...q)), n); return col(place(g, p, r), c); };
const tube = (pts, r, c, { n = 40, k = 8, ferme = false } = {}) => col(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : V(...p))), ferme), n, r,
  k, ferme), c);
const anneau = (R, r, c, p, rot, arc = DEUX_PI) => col(place(new T.TorusGeometry(R, r, r < .06 ? 5 : 8, R < .5 ? 20 : 40, arc), p, rot), c);
const poser3 = (L, x, y, z, ry = 0, k = 1) => { const m = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(k, k, k));
  L.forEach(g => g.applyMatrix4(m)); return L; };
const extrude = (f, e, c, p, r, biseau = 0) => col(place(new T.ExtrudeGeometry(f, {
  depth: e, curveSegments: 18, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2 }), p, r), c);
const arc = (w, h) => { const f = new T.Shape, r = w / 2; f.moveTo(-r, 0); f.lineTo(r, 0); f.lineTo(r, h - r); f.absarc(0, h - r, r, 0, PI); f.lineTo(-r, 0); return f; };
const CLE = [[.05, -.15], [-.12, -.02], [-.02, .15], [.2, .08], [.22, -.2], [0, -.38], [-.32, -.25], [-.4, .1], [-.2, .45], [.1, .78], [.22, 1.12], [.1, 1.42],
  [-.05, 1.2], [-.04, .8], [.06, .1], [.14, -.5], [.12, -.85], [-.06, -.98], [-.2, -.82]];
const cle = (k, r, c, [x, y, z]) => [tube(CLE.map(([a, b]) => [x + a * k, y + b * k, z]), r, c, { n: 130 }), boule(r * 1.9, c, [x - .18 * k, y - .84 * k, z])];
const note = (c, x, y, z, k = 1) => [boule(.09 * k, c, [x, y, z], [1.25, .85, .7], 10), boite(.025 * k, .36 * k, .025 * k, c, [x + .095 * k, y + .18 * k, z]),
  boite(.13 * k, .045 * k, .025 * k, c, [x + .15 * k, y + .33 * k, z], [0, 0, -.5])];
const violon = (c, k = 1) => { const f = new T.Shape; f.moveTo(0, -.5); f.bezierCurveTo(.42, -.5, .4, -.1, .2, -.02); f.bezierCurveTo(.16, .06, .34, .14, .28, .32);
  f.bezierCurveTo(.2, .48, .06, .44, 0, .42);
  f.bezierCurveTo(-.06, .44, -.2, .48, -.28, .32); f.bezierCurveTo(-.34, .14, -.16, .06, -.2, -.02); f.bezierCurveTo(-.4, -.1, -.42, -.5, 0, -.5);
  const L = [extrude(f, .1, c, [0, 0, -.05], [0, 0, 0], .025), boite(.07, .62, .05, 0x3a2430, [0, .55, .06]), boule(.06, c, [0, .9, .05]),
    boite(.16, .04, .04, 0x3a2430, [0, -.14, .1]), boite(.09, .2, .03, 0x3a2430, [0, -.32, .09])]; return L.map(g => g.scale(k, k, k)); };
// Toit bombé sur plan carré adouci, à rangs d'écailles
function toitBombe(w, d, y0, h, x, z, c0, c1) {
  const K = 68, N = 15, P = [], Q = [], co = [], e = v => sign(v) * pow(abs(v), .42), A = C(c0), B = C(c1);
  const pt = (t, k, sortie) => { const s = pow(max(0, cos(t * PI / 2)), .62) * (1 + .1 * lisse(.12, 0, t)) + sortie, a = k / K * DEUX_PI;
    return [x + e(cos(a)) * w * s, y0 + h * t - .22 * lisse(.1, 0, t), z + e(sin(a)) * d * s]; };
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { // chaque rang déborde un peu sur celui du dessous
    const u = k + (i % 2) * .5, c = mixe(A, B, br(i * 3.1 + 7, k * 1.7) * .9), bas = c.clone().multiplyScalar(1.06), haut = c.clone().multiplyScalar(.74),
      a = pt(i / N, u, .022), b = pt(i / N, u + 1, .022), f = pt((i + 1) / N, u, 0), g = pt((i + 1) / N, u + 1, 0);
    P.push(...a, ...f, ...b, ...b, ...f, ...g); for (const q of [bas, haut, bas, bas, haut, haut]) co.push(q.r, q.g, q.b);
    for (const t of [i, i + 1, i, i, i + 1, i + 1]) Q.push(t / N); }
  const g = new T.BufferGeometry, no = []; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3));
  for (let i = 0; i < P.length; i += 3) { const n = V((P[i] - x) / w, .25 + Q[i / 3] * 1.1, (P[i + 2] - z) / d).normalize(); no.push(n.x, n.y, n.z);
    } g.setAttribute('normal', new T.Float32BufferAttribute(no, 3)); return g;
}
// Fenêtre cintrée tournée vers la cour : m reçoit le bois et les fleurs, l la vitre
function fenetre(m, l, x, y, z, w, h, volets) {
  m.push(extrude(arc(w + .36, h + .2), .16, 0xfff2da, [x, y - .08, z - .06])); l.push(extrude(arc(w, h), .03, 0xffd48a, [x, y, z + .1]));
  m.push(boite(.07, h, .07, 0x8a5a3c, [x, y + h / 2, z + .15])); for (const q of [.32, .64]) m.push(boite(w, .06, .07, 0x8a5a3c, [x, y + h * q, z + .15]));
  m.push(boite(w + .7, .16, .42, 0xf2e0c0, [x, y - .14, z + .16]));
  if (volets) for (const s of [-1, 1]) { m.push(boite(w * .46, h * .8, .09, volets, [x + s * (w * .5 + w * .23 + .22), y + h * .4, z + .08]));
    for (let i = 0; i < 5; i++) m.push(boite(w * .34, .05, .05, mixe(C(volets), C(0xffffff), .25), [x + s * (w * .73 + .22), y + h * (.12 + i * .14), z + .14])); }
  m.push(boite(w + .3, .26, .34, 0xa86a44, [x, y + .02, z + .36])); const F = [0xff6f7e, 0xffd04a, 0xff9a5a, 0xfff4f4, 0xc88af0];
  for (let i = 0; i < 13; i++) m.push(boule(al(.09, .15), i % 3 ? F[i * 7 % 5] : 0x5fa848, [x + (i / 12 - .5) * (w + .2), y + .2 + al(0, .12), z + .36 + al(-.1, .14)], 1, 7));
}
function maison(m, toits, l, ct) { // maison ronde de Pré-aux-Cordes
  const A = C(ct), B = mixe(A, C(0xffe0b0), .35), g = new T.LatheGeometry([[2.95, 2.25], [3.05, 2.42], [2.5, 3.05], [1.75, 3.9], [1.05, 4.8], [.45, 5.6],
    [0, 6]].map(a => new T.Vector2(...a)), 36), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const t = max(0, q.getY(i) - 2.8); q.setX(i, q.getX(i) + t * t * .085); } g.computeVertexNormals();
  toits.push(nu(peint(g, (a, h, b) => { const r = Math.floor(h * 3.2), e = Math.floor(Math.atan2(b, a) * 5 + (r % 2) * .5);
    return mixe(A, B, br(r * 3.1 + 7, e * 1.7)).multiplyScalar(.86 + .14 * lisse(0, .35, (h * 3.2) % 1)); })));
  m.push(tour([[2.15, -1], [2.3, .5], [2.28, 1.6], [2.12, 2.5], [1.9, 2.9]], 0xe8d0a8), anneau(.78, .12, 0x7a4b34, [0, 1.15, 2.2]),
    cyl(.72, .72, .16, 0x4f8a6a, [0, 1.15, 2.22], [PI / 2, 0, 0]), cyl(.3, .36, 1.7, 0xc9a890, [-1.1, 4.4, -.4]));
  for (const a of [-1.05, 1.05]) { l.push(col(place(new T.CircleGeometry(.42, 20), [sin(a) * 2.32, 1.6, cos(a) * 2.32], [0, a, 0]), 0xffd48a));
    m.push(anneau(.44, .08, 0x7a4b34, [sin(a) * 2.3, 1.6, cos(a) * 2.3], [0, a, 0])); }
}

// ───────── Décorations : chacune remplit m (bois, pierre, tissu), l (ce qui brille), v (verre) autour de son origine ─────────
const BOIS = 0xb07a4a, BOIS2 = 0x7c4c34, OR = 0xf0c050, CREME = 0xfff0d4, SEPT = [0xc8794a, 0x3f86e0, 0xff5a3c, 0x5fd0a0, 0xffc93a, 0xfff2b0, 0x9a68e0];
const LETTRES = { L: [[[0, 1], [0, 0], [.6, 0]]], A: [[[0, 0], [.35, 1], [.7, 0]], [[.14, .38], [.56, .38]]],
  C: [[[.65, .85], [.35, 1], [.05, .75], [.05, .25], [.35, 0], [.65, .15]]], O: [[[.35, 1], [.02, .75], [.02, .25], [.35, 0], [.68, .25], [.68, .75], [.35, 1]]],
  N: [[[0, 0], [0, 1], [.6, 0], [.6, 1]]], T: [[[0, 1], [.7, 1]], [[.35, 1], [.35, 0]]],
    R: [[[0, 0], [0, 1], [.45, 1], [.62, .77], [.45, .52], [0, .52]], [[.3, .52], [.65, 0]]], E: [[[.6, 1], [0, 1], [0, 0], [.6, 0]], [[0, .52], [.48, .52]]],
  B: [[[0, 0], [0, 1], [.42, 1], [.58, .78], [.42, .54], [0, .54]], [[.42, .54], [.65, .28], [.45, 0], [0, 0]]],
    D: [[[0, 0], [0, 1], [.35, 1], [.66, .7], [.66, .3], [.35, 0], [0, 0]]] };
const brin = (a, b, r, c) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r, r, d.length() + r, 7);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate(...a.clone().lerp(b, .5).toArray()); return col(g, c); };
const petiteHarpe = (k, c) => { const L = [tube([[-.32, 0, 0], [-.36, .5, 0], [-.3, 1.05, 0]], .055, c, { n: 12 }),
  tube([[-.3, 1.05, 0], [-.1, 1.14, 0], [.12, .96, 0], [.38, .98, 0]], .05, c, { n: 16 }), tube([[-.32, .03, 0], [.02, .3, 0], [.38, .98, 0]], .075, c, { n: 14 }),
  boule(.09, OR, [-.3, 1.1, 0], 1, 8)];
  for (let i = 0; i < 6; i++) { const t = (i + 1) / 7, x = -.28 + t * .6; L.push(boite(.014, .95 - t * .62, .014, 0xfff6dc, [x, .55 + t * .24, 0], undefined, .004));
    } return L.map(g => g.scale(k, k, k)); };
const DECORS = {
  tapis_portees(m) {
    const g = new T.PlaneGeometry(2.5, 6.4, 60, 150); g.rotateX(-PI / 2); const r = C(0xc8434e), b = C(0x3c5a9a), o = C(0xf6d27a), k = C(0xfff0d4);
    m.push(nu(peint(g, (x, y, z) => { const X = abs(x), Z = abs(z); if (X > 1.12 || Z > 3.02) return o; if (X > .92 || Z > 2.8) return b;
      for (let i = -2; i <= 2; i++) if (abs(x - i * .3) < .028) return k; return r; })).translate(0, .06, 0));
    [[-.45, 2], [.15, 1.2], [-.15, .4], [.45, -.4], [0, -1.2], [-.3, -2]].forEach(([x, z]) => {
      m.push(cyl(.17, .17, .02, 0xfff0d4, [x, .07, z], [0, 0, 0], 18), boite(.05, .02, .62, 0xfff0d4, [x + .15, .07, z - .3])); });
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) m.push(boite(.05, .03, .22, 0xf6d27a, [-1.2 + i * .096, .05, s * 3.28]));
  },
  lanternes(m, l) {
    const P = [[-3.5, 9], [3.5, 9], [-3.2, 5.6], [3.2, 5.6], [-3.9, 1.7], [3.9, 1.7], [-2.6, -9], [2.6, -9], [-2.6, -15.4], [2.6, -15.4]], haut = [];
    for (const [x, z] of P) { const s = -sign(x); m.push(bois([V(x, -.1, z), V(x - s * .06, 1.4, z), V(x, 2.6, z), V(x + s * .4, 3, z), V(x + s * .72, 2.75, z)], .1, .045,
      { K: 7, N: 16 })); haut.push(V(x, 2.85, z));
      l.push(col(place(new T.SphereGeometry(.26, 14, 10), [x + s * .72, 2.28, z], [0, 0, 0], [1, 1.2, 1]), 0xffc860));
        m.push(tour([[0, .22], [.12, .16], [.3, 0]], 0x4c8a5a, [x + s * .72, 2.5, z]), cyl(.12, .16, .08, 0x4c8a5a, [x + s * .72, 1.96, z]),
        anneau(.27, .02, BOIS2, [x + s * .72, 2.28, z], [PI / 2, 0, 0])); }
    for (const [i, j] of [[0, 2], [1, 3], [2, 4], [3, 5], [6, 8], [7, 9]]) {
      const A = haut[i], B = haut[j], c = new T.QuadraticBezierCurve3(A, A.clone().lerp(B, .5).add(V(0, -.5, 0)), B);
      m.push(col(new T.TubeGeometry(c, 20, .014, 4), BOIS2)); for (let k = 1; k < 8; k++) {
      const p = c.getPoint(k / 8); l.push(boule(.075, SEPT[k - 1], [p.x, p.y - .09, p.z], [1, 1.3, 1], 8)); } }
  },
  bouilloire(m) {
    m.push(cyl(.95, .95, .09, BOIS, [0, .82, 0], [0, 0, 0], 32), tour([[.45, 0], [.16, .1], [.1, .4], [.2, .8]], BOIS2),
      tour([[.98, .88], [1, .8], [1.04, .62]], 0xfff0e0, undefined, undefined, 40), cyl(.99, .99, .03, 0xfff0e0, [0, .88, 0], [0, 0, 0], 40));
    m.push(tour([[0, .02], [.3, .02], [.37, .16], [.34, .34], [.2, .46], [.1, .48]], 0xe08a4a, [0, .9, 0]), tour([[.13, 0], [.1, .05], [0, .07]], 0xc86a34, [0, 1.38, 0]),
      boule(.045, OR, [0, 1.48, 0]), tube([[.3, 1.05, 0], [.48, 1.12, 0], [.52, 1.32, 0], [.64, 1.4, 0]], .05, 0xe08a4a, { n: 14 }),
      tube([[-.24, 1.28, 0], [-.2, 1.66, 0], [.2, 1.66, 0], [.24, 1.28, 0]], .032, BOIS2, { n: 18 }));
    for (const [x, z, c] of [[.55, .5, 0x5aa8c8], [-.6, .4, 0xff8a7a], [-.35, -.6, 0xffd04a]]) m.push(tour([[.05, 0], [.1, .02], [.13, .15], [.11, .14], [.08, .03]], c,
      [x, .92, z]), cyl(.17, .14, .02, CREME, [x, .905, z]), anneau(.05, .014, c, [x + .15, .99, z]));
    for (const [x, z, c] of [[1.25, .7, 0xd8574a], [-1.2, .8, 0x3f8fa8], [-.2, -1.45, 0xe0a03c]]) {
      m.push(cyl(.36, .33, .14, c, [x, .5, z]), cyl(.33, .33, .06, BOIS, [x, .41, z]));
      for (let i = 0; i < 3; i++) m.push(cyl(.035, .045, .44, BOIS2, [x + cos(i * 2.1) * .22, .2, z + sin(i * 2.1) * .22])); }
  },
  banc_mamie(m) {
    for (let i = 0; i < 4; i++) m.push(boite(2.4, .08, .15, i % 2 ? BOIS : 0xc08a58, [0, .52, -.24 + i * .17]));
    for (let i = 0; i < 3; i++) { const P = []; for (let k = 0; k <= 8; k++) {
      const x = -1.2 + k * .3; P.push([x, .85 + i * .2 + .16 * cos(x * 1.3) * (i + 1) / 3, -.38 - i * .04]); } m.push(tube(P, .055, i % 2 ? BOIS : 0xc08a58, { n: 20 }));
      }
    for (const s of [-1, 1]) m.push(tube([[s * 1.08, 0, .3], [s * 1.08, .5, .32], [s * 1.12, .8, .34], [s * 1.12, .84, 0], [s * 1.1, .8, -.36], [s * 1.08, .4, -.34],
      [s * 1.08, 0, -.42]], .06, BOIS2, { n: 26 }), boule(.09, OR, [s * 1.12, 1.4, -.46], 1, 10), boite(.1, .7, .08, BOIS2, [s * 1.1, 1.02, -.42]));
    m.push(tour([[.12, 0], [.2, .06], [.2, .24], [.13, .3], [.14, .34]], 0xffb23a, [.7, .56, 0]), tour([[.18, .3], [.16, .36], [0, .4]], 0xd8574a, [.7, .56, 0]),
      boite(.2, .11, .02, CREME, [.7, .72, .2]), tube([[.78, .9, 0], [.9, 1.12, .02], [.98, 1.22, .02]], .02, BOIS2, { n: 6 }));
    m.push(boite(.56, .5, .18, 0x5aa88a, [-.72, .82, -.18], [-.25, .1, .1], .09), boite(.52, .1, .46, 0xe88a9a, [-.2, .6, .02], [0, 0, 0], .05));
  },
  neon_contrebande(m, l) {
    m.push(boite(6.2, 1.9, .16, 0x3a2c58, [0, 5.75, .06], undefined, .08)); for (const s of [-1, 1]) m.push(boite(.1, .1, .8, BOIS2, [s * 2.4, 4.95, -.3]));
      const ecrire = (mot, x, y, k, c) => { for (const s of mot) {
      for (const t of LETTRES[s]) for (let i = 0; i < t.length - 1; i++) {
      const p = q => V(x + q[0] * k, y + q[1] * k, .24); (s === 'B' ? m : l).push(brin(p(t[i]), p(t[i + 1]), .05, s === 'B' ? 0x6a5c88 : c)); } x += k * .93; } };
    ecrire('LA', -2.75, 6.02, .42, 0x5fe0f0); ecrire('CONTREBANDE', -2.75, 5.1, .54, 0xff5fa8);
    const P = []; for (let i = 0; i < 40; i++) { const a = i / 40 * DEUX_PI, e = v => sign(v) * pow(abs(v), .3); P.push([e(cos(a)) * 2.95, 5.75 + e(sin(a)) * .8, .2]);
      } l.push(tube(P, .03, 0xffc93a, { n: 120, k: 6, ferme: true })); note(0xffc93a, -1.2, 6.12, .24, .9).forEach(g => l.push(g));
      note(0x5fe0f0, .2, 6.1, .24, .9).forEach(g => l.push(g)); note(0xff5fa8, 1.5, 6.14, .24, .9).forEach(g => l.push(g));
  },
  ampli_sage(m, l) { // golem-ampli endormi, coiffé d'un bonnet de nuit
    m.push(boite(1.9, 1.75, 1.25, 0x7c5a62, [0, 1.12, 0], undefined, .28), boite(1.6, 1.05, .12, 0x4a3444, [0, .86, .6], undefined, .1),
      anneau(.4, .06, 0xc8a878, [0, .86, .68]), tour([[.38, .02], [.16, -.1], [.12, -.06], [0, -.02]], 0x6a5060, [0, .86, .7], [PI / 2, 0, 0]));
    for (const s of [-1, 1]) { m.push(tube([[s * .52, 1.66, .64], [s * .36, 1.57, .67], [s * .2, 1.66, .65]], .035, 0x2c1c2c, { n: 10 }),
      boule(.13, 0xe88a7a, [s * .62, 1.5, .58], [1, .7, .4], 10),
      tube([[s * .95, 1.35, .1], [s * 1.2, .95, .35], [s * .75, .62, .78], [s * .35, .56, .85]], .19, 0x8c6a70, { n: 16, k: 10 }),
      boule(.34, 0x6a4a54, [s * .5, .17, .35], [1, .6, 1.3])); for (let i = 0; i < 2; i++) m.push(cyl(.07, .07, .08, OR, [s * (.3 + i * .24), 2.0, .5], [.6, 0, 0], 12));
      }
    m.push(tube([[-.1, 1.5, .66], [0, 1.46, .67], [.1, 1.5, .66]], .025, 0x2c1c2c, { n: 6 })); for (let i = 0; i < 9; i++) {
      const t = i / 9; m.push(cyl(.58 * (1 - t) + .06, .58 * (1 - t) + .12, .2, i % 2 ? CREME : 0x4f8fc0, [.18 + t * t * 1.05, 2.04 + sin(t * 2.4) * .75, 0],
      [0, 0, -t * 1.7], 18)); } m.push(boule(.16, CREME, [1.3, 2.34, 0]));
    for (const P of [[[-.95, .5, .2], [-.97, .8, .3], [-.96, .95, .1]], [[.96, 1.5, -.2], [.97, 1.2, 0], [.96, 1.1, .3]]]) l.push(tube(P, .03, 0xff8a3a, { n: 8, k: 5 }));
      l.push(boule(.05, 0xff5a3c, [-.72, 1.28, .67], 1, 8));
  },
  aquarium(m, l, v) {
    m.push(boite(2.5, .16, 1, BOIS, [0, .74, 0])); for (const x of [-1.05, 1.05]) for (const z of [-.35, .35]) m.push(cyl(.09, .06, .7, BOIS2, [x, .35, z]));
      m.push(boite(2.3, .1, .8, OR, [0, .86, 0]), boite(2.3, .1, .8, OR, [0, 2.36, 0]), boite(2.14, .2, .68, 0xf0d8a0, [0, .98, 0]));
      for (const x of [-1.1, 1.1]) for (const z of [-.36, .36]) m.push(cyl(.04, .04, 1.5, OR, [x, 1.6, z]));
    for (const [x, z, c, h] of [[-.8, 0, 0xff7a8a, .8], [-.5, -.15, 0xff9a5a, .5], [.75, -.1, 0xc88af0, .7],
      [.95, .1, 0x5fd0a0, .9]]) m.push(tube([[x, 1, z], [x + .06, 1 + h * .5, z], [x - .04, 1 + h, z]], .05, c, { n: 10 }),
      tube([[x, 1 + h * .4, z], [x + .16, 1 + h * .6, z], [x + .18, 1 + h * .85, z]], .035, c, { n: 8 }));
    for (const [x, y, z, c, s] of [[-.3, 1.75, .1, 0xffa23a, 1], [.35, 1.45, -.05, 0xff6f8e, -1], [.1, 2.05, .05, 0xffe066, 1],
      [-.7, 2, -.1, 0x7fe0f0, -1]]) l.push(boule(.12, c, [x, y, z], [1.4, .9, .5], 10),
      col(place(new T.ConeGeometry(.1, .16, 8), [x - s * .22, y, z], [0, 0, -s * PI / 2], [1, 1, .4]), c));
    [[0x9af0ff, .55, 1.9], [0xffffff, -.05, 1.25], [0xffd0f0, -.95, 1.5]].forEach(([c, x, y]) => note(c, x, y, .15, .8).forEach(g => l.push(g)));
      v.push(boite(2.2, 1.42, .72, 0x7fd8f0, [0, 1.6, 0]));
  },
  miroir_vrai(m) {
    const g = new T.CircleGeometry(.62, 48); g.scale(1, 1.55, 1);
      m.push(nu(peint(g, (x, y) => mixe(C(0xbfe6d0), C(0xaee0ff), lisse(-.5, .2, y)).lerp(C(0xffffff), abs((x + y * .6 + 4.1) % .75 - .3) < .07 ? .75 : 0))).translate(0,
      1.42, .06));
    const P = []; for (let i = 0; i < 30; i++) { const a = i / 30 * DEUX_PI; P.push([cos(a) * .67, 1.42 + sin(a) * 1.02, 0]);
      } m.push(tube(P, .085, OR, { n: 80, ferme: true }), cyl(.6, .6, .05, BOIS2, [0, 1.42, -.03], [PI / 2, 0, 0]));
      m[m.length - 1].translate(0, -1.42, 0).scale(1, 1.6, 1).translate(0, 1.42, 0);
    for (const s of [-1, 1]) m.push(tube([[s * .84, 1.5, -.02], [s * .84, .6, -.02], [s * .8, .16, .1], [s * .86, .06, .42]], .055, BOIS, { n: 20 }),
      tube([[s * .8, .2, -.05], [s * .84, .06, -.42]], .05, BOIS, { n: 6 }), boule(.09, OR, [s * .84, 1.56, -.02], 1, 10));
      m.push(boite(1.6, .08, .08, BOIS, [0, .24, .02]));
    [[-.15, 2.52], [.15, 2.52], [0, 2.62]].forEach(([x, y]) => m.push(boule(.1, 0xffe08a, [x, y, 0], 1, 10)));
  },
  horloge_vivante(m, l) {
    m.push(boite(1.35, .4, .85, BOIS2, [0, .2, 0]), boite(1, 2.1, .62, BOIS, [0, 1.4, 0], undefined, .1), extrude(arc(.62, 1.6), .04, 0x4a2c30, [0, .6, .31]),
      cyl(.78, .78, .62, BOIS, [0, 2.95, 0], [PI / 2, 0, 0], 40), anneau(.66, .07, OR, [0, 2.95, .32]),
      tube([[-.95, 3.3, .1], [-.5, 3.78, .1], [0, 3.98, .1], [.5, 3.78, .1], [.95, 3.3, .1]], .11, BOIS2, { n: 24 }), boule(.16, OR, [0, 4.15, .1]),
      boule(.1, OR, [-.97, 3.28, .1]), boule(.1, OR, [.97, 3.28, .1]));
    l.push(col(place(new T.CircleGeometry(.62, 40), [0, 2.95, .33]), 0xfff0cc)); for (let i = 0; i < 12; i++) {
      const a = i * PI / 6; m.push(boule(i % 3 ? .035 : .06, BOIS2, [sin(a) * .5, 2.95 + cos(a) * .5, .34], [1, 1, .4], 8)); }
  },
  vitrail_sept(m, l) { // sept pétales de couleur, et un huitième, clair, où attend un tabouret
    for (let i = 0; i < 8; i++) { const a = PI / 2 - (i - 3.5) * PI / 4 - PI / 8 + PI / 8, b = a + PI / 4, f = new T.Shape; f.absarc(0, 0, 1.3, a + .03, b - .03, false);
      f.absarc(0, 0, .47, b - .06, a + .06, true); l.push(extrude(f, .02, i < 7 ? SEPT[i] : 0xfff4dc, [0, 6.75, .13]));
      const q = (a + b) / 2, x = cos(q) * .9, y = 6.75 + sin(q) * .9;
      m.push(brin(V(cos(a) * .4, 6.75 + sin(a) * .4, .17), V(cos(a) * 1.32, 6.75 + sin(a) * 1.32, .17), .035, 0x4a3444));
      if (i < 7) m.push(boule(.09, CREME, [x, y + .16, .17], [1, 1, .3], 10),
        extrude((() => { const s = new T.Shape; s.moveTo(-.16, -.24); s.lineTo(.16, -.24); s.lineTo(.05, .1); s.lineTo(-.05, .1); return s; })(), .02, CREME,
        [x, y, .16])); else m.push(boite(.3, .05, .03, BOIS2, [x, y, .18]), boite(.04, .2, .03, BOIS2, [x - .1, y - .1, .18]),
        boite(.04, .2, .03, BOIS2, [x + .1, y - .1, .18])); }
    m.push(anneau(.45, .045, 0x4a3444, [0, 6.75, .17]), anneau(1.33, .05, 0x4a3444, [0, 6.75, .17]));
      l.push(col(place(new T.CircleGeometry(.42, 28), [0, 6.75, .15]), 0xffd86a)); cle(.22, .03, 0x4a3444, [0, 6.71, .19]).forEach(g => m.push(g));
  },
  jardin_harpes(m) {
    m.push(boite(4.7, .22, 4.1, 0x8a5c44, [0, .06, 0], undefined, .1));
      for (let r = 0; r < 3; r++) m.push(boite(4.2, .2, .74, 0xa06c4a, [0, .16, -1.25 + r * 1.25], undefined, .1));
    let i = 0; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++, i++) {
      const x = -1.6 + k * 1.05 + (r % 2) * .15, z = -1.25 + r * 1.25, h = [1.15, .85, 1.3, .6, 1, 1.25, .7, 1.1, .9, 1.2, .75, 1.05][i];
      m.push(...poser3(petiteHarpe(h, [0xe8b05a, 0xd07a4a, 0xf0d08a, 0xc89058][i % 4]), x, .22, z, al(-.35, .35)));
      for (let f = 0; f < 5; f++) m.push(boule(al(.08, .13), [0x6fbe4a, 0x4f9a50, 0xff9ac0, 0xffe066][f % 4], [x + al(-.4, .4), .27, z + al(-.2, .25)], [1.2, .8, 1.2],
      7)); }
    for (const s of [-1, 1]) { for (let k = 0; k <= 8; k++) m.push(boite(.13, .55, .07, CREME, [-2.45 + k * .612, .26, s * 2.15], undefined, .03));
      for (let k = 0; k <= 7; k++) m.push(boite(.07, .55, .13, CREME, [s * 2.45, .26, -2.15 + k * .612], undefined, .03));
      m.push(boite(4.9, .07, .05, CREME, [0, .36, s * 2.15]), boite(.05, .07, 4.3, CREME, [s * 2.45, .36, 0])); }
    m.push(cyl(.2, .24, .36, 0x5aa8c8, [2.05, .42, 1.5]), tube([[2.2, .4, 1.5], [2.42, .55, 1.5], [2.52, .72, 1.5]], .035, 0x5aa8c8, { n: 6 }),
      anneau(.17, .025, 0x5aa8c8, [1.85, .5, 1.5]));
  },
  nid_echos(m, l) { // grand nid tressé sous un toit de feuilles, sept couches dont une au plafond
    for (let i = 0; i < 110; i++) { const a = al(0, DEUX_PI), e = al(.7, 1.3), y = al(.08, .72), R = 2.05 + y * .5 + al(-.1, .16); if (abs(a - PI / 2) < .38) continue;
      const P = [0, .5, 1].map(t => V(cos(a + e * (t - .5)) * R, y + al(-.12, .12), sin(a + e * (t - .5)) * R));
      m.push(tube(P, al(.05, .09), [0x9a6844, 0xb88a58, 0x7c5238, 0xcfa468][i % 4], { n: 8, k: 5 })); }
    m.push(cyl(2.2, 1.9, .5, 0xe8cc8a, [0, .22, 0], [0, 0, 0], 32));
    const lit = (c, x, y, z, s = 1) => m.push(col(place(new T.SphereGeometry(.44, 18, 12), [x, y, z], [0, 0, 0], [1, .42 * s, 1]), c),
      anneau(.4, .13, mixe(C(c), C(0xffffff), .35), [x, y + .07 * s, z], [PI / 2, 0, 0]), boule(.17, CREME, [x, y + .16 * s, z - .16], [1.4, .7, .9], 10));
    for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .82;
      lit([0xffd06a, 0x9ae0c0, 0xff8a6a, 0x8ab8f0, 0xe0a06a, 0x8a7ac8][i], cos(a) * 1.35, .58, sin(a) * 1.35); }
    for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2;
      m.push(bois([V(cos(a) * 2.45, -.1, sin(a) * 2.45), V(cos(a) * 2.6, 1.5, sin(a) * 2.6), V(cos(a) * 1.7, 2.9, sin(a) * 1.7), V(0, 3.5, 0)], .16, .08, {
      K: 8, N: 18, s: i })); }
    m.push(nu(peint(new T.LatheGeometry([[2.95, 2.45], [2.9, 2.6], [2.3, 3.2], [1.3, 3.75], [.4, 4.05], [0, 4.4]].map(q => new T.Vector2(...q)), 48), (x, y, z) => {
      const r = Math.floor(y * 3.4), e = Math.floor(Math.atan2(z, x) * 4 + (r % 2) * .5);
      return mixe(C(0x5fa84a), C(0xb8d058), br(r * 2.3 + 1, e * 1.9)).multiplyScalar(.82 + .18 * lisse(0, .4, (y * 3.4) % 1)); })));
    m.push(tour([[2.85, 2.46], [2.2, 3.08], [1.2, 3.6], [0, 3.85]].reverse(), 0xc89a60, undefined, undefined, 40)); lit(0xc86ab0, 0, 3.05, .3, -1);
      for (const s of [-1, 1]) m.push(cyl(.02, .02, .6, BOIS2, [s * .35, 3.35, .3])); for (let i = 0; i < 6; i++) {
      const a = .3 + i * 1.05; l.push(boule(.1, 0xffd070, [cos(a) * 2.6, 2.2, sin(a) * 2.6], [1, 1.3, 1], 10));
      m.push(cyl(.012, .012, .3, BOIS2, [cos(a) * 2.6, 2.42, sin(a) * 2.6])); }
  },
  atelier(m, l) {
    maison(m, m, l, 0x3f8f98); m.push(cyl(.24, .24, 1.1, BOIS2, [2.2, .3, 1.9]), boite(1.5, .12, .7, BOIS, [1.9, .85, 2.1], [0, .5, 0]),
      ...poser3(violon(0xc8703a, .75), 0, 0, 0).map(g => place(g, [1.9, .97, 2.1], [-PI / 2, .9, 0])));
    m.push(tube([[0, 2.5, 2.1], [0, 2.9, 2.9], [0, 2.75, 3.1]], .05, BOIS2, { n: 10 }), ...poser3(violon(0xe08a3c, 1.05), 0, 2.15, 3.05)); // enseigne
    for (const a of [-.62, .62]) m.push(...poser3(violon([0xb85a34, 0xd8944a][a > 0 ? 1 : 0], .72), sin(a) * 2.4, 1.75, cos(a) * 2.4, a));
    // le violon qui ressemble à une chaise
    m.push(...poser3([...violon(0xd07a3a, 1.05).map(g => place(g, [0, 1.1, -.3], [-.12, 0, 0])), cyl(.4, .4, .1, 0xd07a3a, [0, .52, .05]),
      ...[0, 1, 2, 3].map(i => cyl(.04, .05, .5, BOIS2, [cos(i * PI / 2 + .8) * .3, .25, .05 + sin(i * PI / 2 + .8) * .3]))], -1.9, 0, 2.6, .1));
    for (let i = 0; i < 5; i++) m.push(cyl(.14, .14, 1.5, 0xd8a870, [-2.55 + (i % 3) * .29, .16 + (i > 2 ? .26 : 0), 1 + (i > 2 ? .1 : 0)], [PI / 2, .2, 0], 10));
  },
  grande_scene(m, l) { // conque de bois clair, rideaux rouges, rampe de lumières
    const R = 3.85, K = 48, N = 16, P = [], I = []; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) {
      const a = PI * k / K, b = i / N * PI / 2 * .98, r = R * (1 + .025 * cos(k * PI / 3));
      P.push(cos(a) * r * cos(b * .0) * (i ? cos(b * .35) : 1), .5 + sin(a) * r * 1.12 * cos(b), .3 - sin(b) * 2.9); }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) {
      const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new T.BufferGeometry;
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); let s6 = 0;
    l.push(nu(peint(g.toNonIndexed(), (x, y, z) => mixe(C(0xffd89c), C(0xeab474),
      Math.floor(Math.floor(s6++ / 6) % K / 2) % 2).multiplyScalar(1.08 - .45 * lisse(.3, -2.6, z))))); const arcade = []; for (let k = 0; k <= 24; k++) {
      const a = PI * k / 24; arcade.push([cos(a) * R * 1.02, .5 + sin(a) * R * 1.14, .34]);
      } m.push(tube(arcade, .17, 0xd8574a, { n: 60, k: 10 }), tube(arcade.map(([x, y, z]) => [x * .955, .5 + (y - .5) * .955, z + .08]), .05, OR, { n: 60 }));
    for (let i = 1; i < 14; i++) { const a = PI * i / 14; l.push(boule(.085, 0xffe08a, [cos(a) * R * 1.02, .5 + sin(a) * R * 1.14, .54], 1, 8));
      } m.push(cyl(3.75, 3.75, .08, 0xf0cc90, [0, .56, 0], [0, 0, 0], 48)); for (let i = -6; i <= 6; i++) {
      const L = 2 * Math.sqrt(3.7 ** 2 - (i * .55) ** 2); m.push(boite(.03, .02, L, 0xc89058, [i * .55, .6, 0])); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const x = s * (R - .28 - i * .2), h = 1.14 * Math.sqrt(max(.1, R * R - x * x)) * .96;
      m.push(cyl(.13 - i * .005, .17, h, i % 2 ? 0xc23a48 : 0xe05058, [x, .58 + h / 2, .12 - (i % 2) * .08], [0, 0, 0], 10)); }
    for (let i = 0; i < 9; i++) { const a = PI * (.2 + .6 * i / 8), x = cos(a) * 3.6, z = sin(a) * 3.6; m.push(boite(.3, .16, .2, BOIS2, [x, .66, z], [0, PI / 2 - a, 0]));
      l.push(boule(.08, 0xffe0a0, [x * .97, .74, z * .97], 1, 8)); } cle(.62, .07, OR, [0, 5.35, .5]).forEach(q => m.push(q));
  },
  tour_ecoute(m, l) {
    m.push(nu(peint(new T.LatheGeometry([[2.5, -.5], [2.35, .6], [1.95, 3], [1.75, 7], [1.8, 9.6], [2.5, 10.4], [2.6, 10.6], [2.6, 10.75],
      [0, 10.75]].map(q => new T.Vector2(...q)), 40), (x, y, z) => mixe(C(0xf0dcb4), C(0xd0aa7c),
      br(Math.floor(y * 1.6) * 3, Math.floor(Math.atan2(z, x) * 3 + Math.floor(y * 1.6) % 2 * .5) * 1.7) * .6 + lisse(2, 0, y) * .4))));
    for (let i = 0; i < 44; i++) { const t = i / 44, a = -.6 + t * 9.5, y = .3 + t * 9.8, R = 2.42 - lisse(0, 3, y) * .42;
      m.push(boite(.85, .13, .52, 0xb07a4a, [cos(a) * R, y, sin(a) * R], [0, -a, 0], .04));
      if (i % 2) m.push(cyl(.025, .025, .8, BOIS2, [cos(a) * (R + .36), y + .4, sin(a) * (R + .36)], [0, 0, 0], 6)); }
    const main_ = []; for (let i = 0; i <= 60; i++) {
      const t = i / 60, a = -.6 + t * 9.5, y = .3 + t * 9.8, R = 2.78 - lisse(0, 3, y) * .42; main_.push([cos(a) * R, y + .82, sin(a) * R]);
      } m.push(tube(main_, .045, OR, { n: 160, k: 6 }), anneau(2.5, .06, OR, [0, 11.6, 0], [PI / 2, 0, 0]));
    for (let i = 0; i < 20; i++) { const a = i / 20 * DEUX_PI; m.push(cyl(.04, .05, .85, CREME, [cos(a) * 2.5, 11.17, sin(a) * 2.5], [0, 0, 0], 7)); } for (let i = 0;
      i < 6; i++) { const a = i / 6 * DEUX_PI; m.push(cyl(.09, .11, 2.5, BOIS2, [cos(a) * 1.9, 12, sin(a) * 1.9], [0, 0, 0], 10)); }
    m.push(toitBombe(2.5, 2.5, 13.2, 2.5, 0, 0, 0xd8574a, 0xf09a5a), boule(.2, OR, [0, 15.85, 0])); for (const [y, a] of [[2.6, .9], [5.4, 1.2], [8.2, .7]]) {
      l.push(col(place(new T.CircleGeometry(.4, 20), [sin(a) * 2.02, y, cos(a) * 2.02], [0, a, 0]), 0xffd48a));
      m.push(anneau(.43, .08, BOIS2, [sin(a) * 2, y, cos(a) * 2], [0, a, 0])); }
    m.push(tour([[.12, 0], [.16, .7], [.3, 1.4], [.7, 2], [1.35, 2.35], [1.45, 2.4], [1.3, 2.36], [.6, 1.96], [.2, 1.4], [0, .8]], OR, [.6, 11.7, 1.9], [.95, .35, 0], 36),
      cyl(.1, .14, 1.1, BOIS2, [.6, 11.25, 1.9])); l.push(boule(.24, 0xffd48a, [0, 12.7, 0]));
  },
};

class Conservatoire {
  constructor(scene, { dense = 1 } = {}) {
    this.nom = 'Conservatoire'; this.s = scene; this.dense = dense; this.g = new T.Group; scene.add(this.g); semence(19); this.obst = []; this.poses = new Set;
      this.sol = sol; this.vie = 1;
    this.ciel = new Ciel(scene, { brume: [34, 130] }); this.soleil = this.ciel.soleil; this.lampes = [];
    this.lieux = { depart: [0, 7.5], directrice: [2.9, 3.2], scene: [...SCENE], duel: [...DUEL], sortie: [0, 13.4],
      echos: [[-3.6, 4.4], [5.6, -.2], [-9.2, 4], [9.2, 7.2], [-5.6, -.9], [3.4, -9], [13.4, -2]] };
    this.mat = M(0xffffff, { vertexColors: true, roughness: .88, side: T.DoubleSide });
      this.lueur = vivant(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    this.verre = M(0xffffff, { vertexColors: true, transparent: true, opacity: .3, roughness: .1, depthWrite: false }); this.m = []; this.l = []; this.toits = [];
    this.#terrain(); this.#batisse(); this.#cour(); this.#fontaine(); this.#abords(); this.aj(mergeGeometries(this.m), this.mat);
      this.aj(mergeGeometries(this.l), this.lueur, false); this.m = this.l = null;
    this.#verdure(); this.#air(); this.#mobiles(); this.poser(/[?&]poser=1/.test(globalThis.location?.search ?? '') ? Object.keys(DECORS) : []); this.heure(12);
      this.etat(1, 90, 0, 0);
  }
  aj(geo, m, ombre = true, g = this.g) { const o = new T.Mesh(geo, m); o.castShadow = ombre; o.receiveShadow = true; g.add(o); return o; }
  /** Montre les décorations achetées (identifiants de CONSERVATOIRE.decorations) et retire les autres. */
  poser(ids = []) {
    this.poses = new Set(ids.filter(id => Object.hasOwn(DECORS, id))); if (this.achats) { this.g.remove(this.achats); this.achats.traverse(o => o.geometry?.dispose()); }
    this.achats = new T.Group; this.g.add(this.achats); semence(41); const m = [], l = [], v = [];
    for (const id of this.poses) { const [x, z, ry] = PLACES[id], a = [], b = [], c = [],
      y = ['neon_contrebande', 'vitrail_sept', 'lanternes', 'tapis_portees', 'grande_scene'].includes(id) ? 0 : relief(x, z); DECORS[id](a, b, c);
      for (const [de, vers] of [[a, m], [b, l], [c, v]]) vers.push(...poser3(de, x, y, z, ry)); }
    if (m.length) this.aj(mergeGeometries(m), this.mat, true, this.achats); if (l.length) this.aj(mergeGeometries(l), this.lueur, false, this.achats);
      if (v.length) this.aj(mergeGeometries(v), this.verre, false, this.achats);
    this.gene = [...this.poses].flatMap(id => (GENE[id] ?? []).map(([dx, dz, r]) => [PLACES[id][0] + dx, PLACES[id][1] + dz, r]));
      this.aiguilles.visible = this.poses.has('horloge_vivante'); this.vapeur.visible = this.poses.has('bouilloire');
      this.rosace.visible = !this.poses.has('vitrail_sept');
  }
  bouger(x, z, r = .4) {
    for (let n = 0; n < 2; n++) { x = max(-15.6, min(15.6, x)); z = max(-18.7, min(13.6, z)); for (const L of [this.obst, this.gene]) for (const [a, b, q] of L) {
      const d = hypot(x - a, z - b), m = q + r; if (d < m) { if (d < 1e-4) { z = b + m; continue; } x = a + (x - a) / d * m; z = b + (z - b) / d * m; } } }
    return [max(-15.6, min(15.6, x)), max(-18.7, min(13.6, z))];
  }
  #terrain() {
    const g = new T.PlaneGeometry(130, 130, 150, 150); g.rotateX(-PI / 2); g.translate(0, 0, -12); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setY(i, relief(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const h0 = C(0x7cba4c), h1 = C(0x4c9a50), t = C(0xe0bc88), t1 = C(0xf0d6a8);
      peint(g, (x, y, z) => mixe(mixe(h0, h1, fbm(x * .22, z * .22) * 1.2), mixe(t, t1, br(x * 1.3, z * 1.3)), allee(x, z)));
      this.aj(g, prairie(M(0xffffff, { vertexColors: true, roughness: 1 })), false);
    // cercle de duel : dalles rayonnantes, portée en rond et sept médaillons
    const d = new T.RingGeometry(.01, 7.15, 168, 72); d.rotateX(-PI / 2); const a0 = C(0xf2dfbc), a1 = C(0xdcc094), jo = C(0xb8966e), or = C(0xe8a84a), bl = C(0x4a88a0);
    peint(d, (x, y, z) => { const r = hypot(x, z), a = (Math.atan2(z, x) / DEUX_PI + 1) % 1, k = Math.floor(r / 1.02), n = [1, 7, 14, 21, 28, 35, 42][min(6, k)],
      u = a * n; if (r > 6.72) return bl; for (let i = 0; i < 5; i++) if (abs(r - 4.3 - i * .3) < .055) return or; if (r < 1.02) return or;
      if (r % 1.02 < .07 || (k && min(u % 1, 1 - u % 1) * r * DEUX_PI / n < .05)) return jo; return mixe(a0, a1, br(k * 7.3 + 1, Math.floor(u) * 3.7)); });
    d.translate(DUEL[0], .055, DUEL[1]); this.aj(nu(d), M(0xffffff, { vertexColors: true, roughness: .9 }), false); for (let i = 0; i < 7; i++) {
      const a = i / 7 * DEUX_PI - PI / 2, x = DUEL[0] + cos(a) * 3.1, z = DUEL[1] + sin(a) * 3.1;
      this.m.push(cyl(.52, .52, .03, SEPT[i], [x, .06, z], [0, 0, 0], 28), cyl(.36, .36, .03, CREME, [x, .07, z], [0, 0, 0], 28),
      cyl(.13, .13, .03, SEPT[i], [x - .03, .08, z + .08], [0, 0, 0], 14), boite(.05, .03, .36, SEPT[i], [x + .08, .08, z - .08])); }
    this.m.push(...cle(.36, .05, CREME, [0, 0, 0]).map(q => { q.scale(1, 1, .4); q.rotateX(-PI / 2); return q.translate(DUEL[0], .09, DUEL[1]); }));
  }
  #batisse() {
    const { m, l } = this, z = MUR, mur = 0xf6dfb4, mur2 = 0xeccb98, volet = 0x3f9a94;
    m.push(boite(13.6, 9, 9, mur, [0, 3.2, z - 4.5], undefined, .2), boite(14, 1.3, 9.4, 0xcdb49a, [0, .3, z - 4.5], undefined, .12),
      boite(14.1, .3, 9.5, 0xfff2da, [0, 7.65, z - 4.5]));
    for (const s of [-1, 1]) { const x = s * 10.6; m.push(boite(8, 7, 7, mur2, [x, 1.6, z - 3.7], undefined, .2),
      boite(8.3, 1.1, 7.4, 0xcdb49a, [x, .2, z - 3.7], undefined, .12), boite(8.3, .26, 7.4, 0xfff2da, [x, 5.05, z - 3.7]));
      m.push(toitBombe(4.4, 3.9, 5.2, 3.5, x, z - 3.7, 0xd8604a, 0xf09a62)); for (const d of [-2.35, 0, 2.35]) fenetre(m, l, x + d, 1.5, z, 1.05, 2.15, 0);
      for (const d of [-3.75, 3.75]) m.push(boite(.4, 4.6, .3, 0xfff2da, [x + d, 2.6, z + .02])); fenetre(m, l, s * 4.75, 1.5, z + .1, 1.45, 3, volet);
        fenetre(m, l, s * 4.75, 5.35, z + .1, 1.25, 1.7, 0); m.push(boite(.5, 7.2, .34, 0xfff2da, [s * 6.65, 3.9, z + .06])); }
    m.push(toitBombe(7.3, 4.6, 7.8, 6.2, 0, z - 4.9, 0xc84f48, 0xee8a58));
    // clocheton, girouette-note et cheminées en tuyaux d'orgue
    m.push(cyl(1.15, 1.35, 1.7, mur, [0, 14.2, z - 4.5], [0, 0, 0], 8), toitBombe(1.6, 1.6, 15, 1.9, 0, z - 4.5, 0x3f9a94, 0x7cc8b4),
      cyl(.05, .07, 1.3, OR, [0, 17.3, z - 4.5]), ...note(OR, -.1, 17.7, z - 4.5, 3)); for (let i = 0; i < 4; i++) {
      const a = i * PI / 2; l.push(extrude(arc(.7, 1.1), .03, 0xffd48a, [sin(a) * 1.18, 13.65, z - 4.5 + cos(a) * 1.18], [0, a, 0])); }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const h = 3.4 - abs(i - 2) * .5 + (i === 1 ? .2 : 0), x = s * 5.1 + (i - 2) * .5;
      m.push(cyl(.2, .2, h, [0xe0a050, 0xf0c070][i % 2], [x, 10.6 + h / 2, z - 5.4], [0, 0, 0], 14), anneau(.2, .05, 0xc07a3c, [x, 10.6 + h, z - 5.4], [PI / 2, 0, 0]),
      boite(.2, .1, .1, 0x5a3440, [x, 11.5, z - 5.2])); m.push(boite(2.9, 1.1, .9, 0xcf9a78, [s * 5.1, 10.6, z - 5.4])); }
    // avant-corps au fronton arrondi, rosace et portail en clé de sol
    const f = new T.Shape; f.moveTo(-2.75, 0); f.lineTo(2.75, 0); f.lineTo(2.75, 7.1); f.bezierCurveTo(3.2, 7.6, 2.3, 7.8, 2, 8.4);
      f.bezierCurveTo(1.6, 9.5, .7, 9.6, 0, 9.9); f.bezierCurveTo(-.7, 9.6, -1.6, 9.5, -2, 8.4); f.bezierCurveTo(-2.3, 7.8, -3.2, 7.6, -2.75, 7.1); f.lineTo(-2.75, 0);
      m.push(extrude(f, 1.1, 0xfbe8c4, [0, 0, z - .5]));
    const bord = f.getPoints(24).filter(p => p.y > .1); m.push(tube(bord.map(p => [p.x, p.y, z + .6]), .13, 0xfff6e2, { n: 160 }));
      m.push(anneau(1.5, .2, 0xe0a050, [0, 6.75, z + .64]), anneau(1.72, .07, 0xfff6e2, [0, 6.75, z + .66]));
    this.rosace = new T.Group; this.g.add(this.rosace);
      const ros = [col(place(new T.CircleGeometry(1.42, 48), [0, 6.75, z + .64]), 0xffd890)], bar = [anneau(.5, .05, 0x8a5a3c, [0, 6.75, z + .7])];
      for (let i = 0; i < 8; i++) { const a = i * PI / 4;
      bar.push(brin(V(cos(a) * .5, 6.75 + sin(a) * .5, z + .7), V(cos(a) * 1.4, 6.75 + sin(a) * 1.4, z + .7), .04, 0x8a5a3c));
      } this.aj(mergeGeometries(ros), this.lueur, false, this.rosace); this.aj(mergeGeometries(bar), this.mat, false, this.rosace);
    m.push(extrude(arc(3.9, 4.95), .28, 0xe0a050, [0, 0, z + .55]), extrude(arc(3.4, 4.65), .3, 0x4a2c34, [0, 0, z + .58])); for (const s of [-1, 1]) {
      const p = new T.Shape; p.moveTo(.04, 0); p.lineTo(1.6, 0); p.lineTo(1.6, 2.95); p.absarc(0, 2.95, 1.6, 0, PI / 2 - .025); p.lineTo(.04, 0);
      const g = extrude(p, .1, volet, [0, 0, 0]); if (s < 0) {
      g.scale(-1, 1, 1); const q = g.attributes.position.array, n = g.attributes.normal.array;
      for (const A of [q, n]) for (let i = 0; i < A.length; i += 9) for (let k = 0; k < 3; k++) [A[i + 3 + k], A[i + 6 + k]] = [A[i + 6 + k], A[i + 3 + k]];
      } m.push(g.translate(0, .1, z + .86)); for (let i = 1; i < 5; i++) m.push(boite(.035, 2.9, .03, 0x2f7a78, [s * i * .33, 1.6, z + .98]));
      m.push(anneau(.15, .035, OR, [s * .92, 1.35, z + 1.04]), ...[1, 2.6].map(y => boite(.9, .13, .05, OR, [s * 1.15, y, z + .98]))); }
    m.push(...cle(1.52, .115, 0xffd05a, [0, 2.05, z + 1.12]));
      for (let i = 0; i < 3; i++) m.push(boite(5.4 - i * .5, .16, 1.6 - i * .42, 0xead2ae, [0, -.02 + i * .1, z + 1 + .1 - i * .1])); for (const s of [-1, 1]) {
      m.push(tube([[s * 2.35, 3.9, z + .6], [s * 2.35, 4.25, z + 1.1], [s * 2.35, 3.95, z + 1.25]], .045, BOIS2, { n: 12 }));
      l.push(boule(.24, 0xffcc6a, [s * 2.35, 3.62, z + 1.25], [1, 1.25, 1])); m.push(tour([[0, .2], [.12, .14], [.28, 0]], BOIS2, [s * 2.35, 3.86, z + 1.25])); }
    const li = new T.PointLight(0xffb060, 1, 14, 1.6); li.position.set(0, 4, z + 3); this.g.add(li); this.lampes.push(li);
    this.lierre = []; for (const [x, y0, y1, zz] of [[-6.6, .4, 6.4, z + .15], [6.7, .4, 4.4, z + .15], [-14.4, .3, 4.8, z + .1], [14.4, .3, 3.6, z + .1],
      [-2.9, .3, 2.4, z + .5]]) for (let y = y0; y < y1; y += .5) this.lierre.push([V(x + sin(y * 1.7 + x) * .32, y, zz), al(.34, .56) * (1.15 - .35 * y / y1),
      al(.1, .6)]);
  }
  #cour() {
    const { m, l } = this;
    // estrade de pierre et bois, gradins en demi-lune
    const [X, Z] = SCENE; m.push(cyl(3.85, 4.05, .54, 0xdcc4a0, [X, .27, Z], [0, 0, 0], 56), cyl(3.7, 3.7, .06, 0xc48e5c, [X, .54, Z], [0, 0, 0], 56),
      anneau(3.8, .07, 0xe0a050, [X, .53, Z], [PI / 2, 0, 0]));
      for (let i = -6; i <= 6; i++) m.push(boite(.025, .012, 2 * Math.sqrt(3.6 ** 2 - (i * .55) ** 2), 0x9a6844, [X + i * .55, .573, Z]));
    for (let i = 0; i < 2; i++) m.push(boite(1.9 - i * .2, .2, .5, 0xe8d2ae, [X, .1 + i * .17, Z + 4.25 - i * .28]));
    for (let r = 0; r < 3; r++) for (const s of [-1, 1]) {
      const R = 5.7 + r * 1.05, h = .42 + r * .24, a0 = PI / 2 - s * .17, L = s * -.72, n = 14; for (let i = 0; i < n; i++) {
      const a = a0 + L * (i + .5) / n, w = R * abs(L) / n * 1.02;
      m.push(boite(w, .1, .62, i % 2 ? 0xd09a62 : 0xc48a54, [X + cos(a) * R, h, Z + sin(a) * R], [0, PI / 2 - a, 0], .02),
      boite(w * 1.01, h, .44, 0xe2cca8, [X + cos(a) * R, h / 2 - .04, Z + sin(a) * R], [0, PI / 2 - a, 0], .02));
      if (i % 2 === 0) this.obst.push([X + cos(a) * R, Z + sin(a) * R, .42]);
      if (r < 3 && (i * 5 + r * 3) % 9 === 0) m.push(boite(.46, .12, .46, [0xd8574a, 0x3f9a94, 0xe8b04a, 0x8a6ac0][(i + r) % 4], [X + cos(a) * R, h + .1, Z + sin(a) * R],
      [0, PI / 2 - a, 0], .05)); } }
    // lampadaires en crochet de croche
    for (const [x, z, s] of [[-4.3, 9.6, 1], [4.3, 5.6, -1], [-2.9, -14, 1], [4.6, -6.6, -1]]) {
      this.obst.push([x, z, .22]); m.push(tube([[x, 0, z], [x, 2.6, z], [x + s * .1, 3.4, z], [x + s * .55, 3.55, z], [x + s * .8, 3.15, z]], .06, 0x3f5a6a, { n: 30 }),
      tour([[.24, 0], [.2, .16], [.09, .34], [.08, .5]], 0x3f5a6a, [x, 0, z]), tour([[0, .24], [.14, .18], [.32, 0]], 0x3f5a6a, [x + s * .8, 2.98, z]));
      l.push(boule(.23, 0xffcc6a, [x + s * .8, 2.88, z], [1, 1.1, 1])); if (z > 4 || z < -10) {
      const p = new T.PointLight(0xffb060, 1, 12, 1.6); p.position.set(x + s * .8, 2.7, z); this.g.add(p); this.lampes.push(p); } }
    const p = new T.PointLight(0xffc070, 1, 13, 1.5); p.position.set(X, 4, Z + 1.5); this.g.add(p); this.lampes.push(p);
    // muret, piliers et portail du village
    const pilier = (x, z, h = 1.5) => m.push(boite(.62, h, .62, 0xe2cca8, [x, h / 2 - .1, z], undefined, .08), boite(.8, .16, .8, 0xf4e2c2, [x, h - .06, z]),
      boule(.26, 0xf4e2c2, [x, h + .2, z]));
    const mur = (a, b, c, d) => { const n = Math.ceil(hypot(c - a, d - b) / 1.3); for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, x = a + (c - a) * t, z = b + (d - b) * t;
      m.push(boite(1.33, .95 + (i % 2) * .05, .42, [0xdcc4a0, 0xe6d0ac, 0xd2b890][i % 3], [x, .38, z], [0, Math.atan2(-(d - b), c - a), 0], .09),
      boite(1.36, .13, .56, 0xf0dcba, [x, .9, z], [0, Math.atan2(-(d - b), c - a), 0])); } };
    mur(-17, 15, -17, -16.6); mur(17, 15, 17, -20); mur(-17, 15, -2.9, 15); mur(17, 15, 2.9, 15);
      for (const z of [15, 7, -1, -9]) for (const s of [-1, 1]) pilier(s * 17, z); for (const s of [-1, 1]) pilier(s * 2.7, 15, 2.2);
      for (const x of [-2.7, 2.7]) m.push(...cle(.36, .05, OR, [x, 3.15, 15]));
  }
  #fontaine() {
    const { m } = this, [X, Z] = FONTAINE; this.obst.push([X, Z, 2.35]);
      const pr = [[2.35, 0], [2.42, .12], [2.3, .2], [2.28, .5], [2.45, .58], [2.45, .72], [2.05, .72], [2.02, .3], [0, .3]];
      m.push(tour(pr, 0xf0dcba, [X, 0, Z], undefined, 56),
      tour([[.5, .2], [.34, .5], [.24, 1.1], [.3, 1.5], [.8, 1.72], [1.15, 1.95], [1.18, 2.03], [1.05, 1.98], [0, 1.8]], 0xf6e6c8, [X, 0, Z], undefined, 40),
      tour([[.2, 1.8], [.14, 2.4], [.36, 2.62], [.55, 2.8], [.5, 2.78], [0, 2.66]], 0xf6e6c8, [X, 0, Z], undefined, 32));
    for (let i = 0; i < 7; i++) { const a = i / 7 * DEUX_PI; m.push(boule(.17, SEPT[i], [X + cos(a) * 2.38, .4, Z + sin(a) * 2.38], [1, 1, 1], 12)); }
    m.push(tour([[.05, 0], [.17, .1], [.2, .22], [.1, .42], [0, .56]], OR, [X, 2.74, Z]));
    // eau : même dessin peint que le ruisseau de Sylvaria, en ronds
    this.eau = new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, uniforms: {
      ...U, j: { value: 1 } }, vertexShader: `varying vec3 q;varying vec2 u;void main(){u=uv;q=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `varying vec3 q;varying vec2 u;uniform float uT,j,uR;uniform vec3 uC;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);
      }float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 c;float al=.9;if(u.x>1.5){float s=n(vec2(u.x*14.,u.y*2.6-uT*3.2));c=mix(vec3(.45,.82,.92),vec3(.95,1.,1.),smoothstep(.45,.62,s));al=.72;
      }else{float r=length(q.xz-vec2(${X.toFixed(1)},${Z.toFixed(1)}));float a=sin(r*9.-uT*3.+n(q.xz*2.)*3.);
      c=mix(vec3(.14,.52,.68),vec3(.34,.78,.80),n(q.xz*1.4+uT*.15));c=mix(c,vec3(.92,1.,.98),smoothstep(.86,.95,a)*.7);}c*=mix(.4,1.,j);float g=dot(c,vec3(.3,.59,.11));
      c=mix(g*vec3(.4,.5,.72)*.6,c,smoothstep(uR+1.,uR-1.,length(q.xz-uC.xz)));gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }); const L = [], disque = (r, y) => { const g = new T.CircleGeometry(r, 40); g.rotateX(-PI / 2); L.push(g.translate(X, y, Z)); }; disque(2.06, .6);
        disque(1.08, 1.98); disque(.5, 2.77);
    const nappe = (a, r0, y0, r1, y1, w) => { const g = new T.PlaneGeometry(1, 1, 3, 12), q = g.attributes.position, u = g.attributes.uv;
      for (let i = 0; i < q.count; i++) { const t = .5 - q.getY(i), s = q.getX(i) * w * (1 + t * .3), r = r0 + (r1 - r0) * t,
      y = y0 + (y1 - y0) * t * t + .18 * sin(t * PI); q.setXYZ(i, X + cos(a) * r - sin(a) * s, y, Z + sin(a) * r + cos(a) * s); u.setXY(i, 2 + u.getX(i), t); } L.push(g);
      }; for (let i = 0; i < 7; i++) nappe(i / 7 * DEUX_PI + .2, 1.1, 2, 1.62, .62, .34); for (let i = 0; i < 5; i++) nappe(i / 5 * DEUX_PI, .5, 2.78, .82, 2, .2);
    this.aj(mergeGeometries(L.map(g => g.toNonIndexed())), this.eau, false).receiveShadow = false;
  }
  #abords() { // maisons de Pré-aux-Cordes sur les collines voisines
    for (const [x, z, ry, k, c] of [[-24, 2, 1.1, 1.05, 0xd8574a], [-27, -11, 1, 1.2, 0x3f7fa8], [25, -4, -1.2, 1.1, 0xe0a03c], [26.5, 8, -1.4, 1, 0x7a5bb0],
      [-23.5, -27, .6, 1.15, 0xe0a03c], [23.5, -29, -.5, 1.2, 0x3f9a94], [-9, 27, 2.8, 1, 0x3f7fa8], [10, 28, -2.8, 1.1, 0xd8574a]]) {
      const a = [], b = []; maison(a, a, b, c); const y = relief(x, z) - .1; this.m.push(...poser3(a, x, y, z, ry, k)); this.l.push(...poser3(b, x, y, z, ry, k)); }
  }
  #verdure() {
    const B = [], F = [], arbre = (x, z, s, t, cour_) => {
      const y = relief(x, z) - .15, H = al(3.1, 3.9) * s, l = al(-.4, .4), w = al(0, 6); if (cour_) this.obst.push([x, z, .5 * s]);
      B.push(bois([V(x, y, z), V(x + l * .4, y + H * .4, z), V(x + l, y + H * .8, z), V(x + l, y + H, z)], .4 * s, .2 * s, { pied: .9, s: w, N: 12, K: 9 }));
      for (let k = 0; k < 4; k++) { const a = w + k * PI / 2;
      F.push([V(x + l + cos(a) * s * 1.15, y + H + s * al(.1, .6), z + sin(a) * s * 1.15), s * al(1.3, 1.6), t + al(-.08, .08)]);
      } F.push([V(x + l, y + H + s * 1.55, z), s * al(1.6, 1.9), t + .06]); };
    for (const [x, z, s, t] of [[-15, 12.6, 1, .3], [14.9, 12.8, 1.05, .75], [15.4, -6.6, .8, .35], [-15.4, -3.6, .8, .55]]) arbre(x, z, s, t, true);
      for (let i = 0; i < 66; i++) { const a = al(0, DEUX_PI), x = cos(a) * al(22, 46), z = -8 + sin(a) * al(26, 48);
      if (abs(x) < 20 && z > -31 && z < 20 || abs(x) < 4 && z > 0 || cour(x, z) < .02) continue; arbre(x, z, al(1.1, 1.75), al(.1, .8)); }
    const pal = [0x3f9a63, 0x6fbe4a, 0xb9cf4c, 0xf0b85a], pres = [], loin = [], tons = pal.map(c => C(c));
    const plein = (L, k = .8, coeur = pres) => { for (const [p, r, t] of L) {
      const q = max(0, min(2.99, t * 3)), c = mixe(tons[q | 0], tons[(q | 0) + 1], q % 1);
      coeur.push(nu(peint(place(new T.SphereGeometry(r * k, 11, 7), p.toArray()), (x, y, z, nx, ny) => c.clone().multiplyScalar(.62 + .34 * lisse(-.8, .7, ny)))));
      } return L; }; this.aj(mergeGeometries(B), M(0xffffff, { vertexColors: true, roughness: .95 }, { matiere: 'ecorce' }));
      const ombrer = feuillage(plein(F.slice(0, 20)), 95 * this.dense, pal), fond = feuillage(plein(F.slice(20), .8, loin), 62 * this.dense, pal); fond.castShadow = false;
      this.g.add(ombrer, fond);
    const D = []; for (let z = 13; z > -17; z -= 1.5) for (const s of [-1, 1]) if (al() < .72) D.push([V(s * (16.4 + al(0, 1.4)), .45, z + al(-.4, .4)), al(.55, .95),
      al(.05, .6)]); for (let x = -15.5; x < 16; x += 1.5) if (abs(x) > 3.6) D.push([V(x, .4, 15.4 + al(0, .7)), al(.5, .8), al(.05, .6)]);
      this.g.add(feuillage([...plein(D), ...this.lierre], 54 * this.dense, pal));
    // buissons taillés en boule le long de la façade et de la grande allée
    const T_ = []; for (const [x, z, r] of [[-3.5, -18.9, .62], [3.4, -18.9, .62], [-7.6, -19, .5], [-10.6, -19, .62], [-13, -19, .5], [7.6, -19, .5], [12.2, -19, .6],
      [2.75, 9, .55], [-2.75, 6.2, .5], [2.75, 12, .5]]) {
      T_.push([V(x, r * .8, z), r, .35]); this.obst.push([x, z, r * .8]); } this.g.add(feuillage(plein(T_, .95), 130 * this.dense, pal));
      this.aj(mergeGeometries(pres), this.mat); this.aj(mergeGeometries(loin), this.mat, false);
    const libre = (x, z) => abs(x) < 16.6 && z > -19.6 && z < 14.6 ? allee(x, z) < .15 && dist(x, z, DUEL) > 7.35 && dist(x, z,
      SCENE) > 4.3 && !(dist(x, z, SCENE) < 8.3 && z > -9.6) : cour(x, z) > 0 && !(abs(x) < 15.5 && z < -19 && z > -30) && allee(x, z) < .15;
    const h = new T.BufferGeometry; h.setAttribute('position', new T.Float32BufferAttribute([-.055, 0, 0, .055, 0, 0, -.04, .38, .05, .04, .38, .05, 0, .8, .17], 3));
      h.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3)); h.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
    const a = C(0x8ccc50), b = C(0x54aa5c), d = C(0xdcd860),
      ras = (x, z) => max(...['jardin_harpes', 'nid_echos', 'atelier', 'bouilloire', 'banc_mamie'].map(i => lisse(3.2, 2.6, dist(x, z, PLACES[i]))));
      const mh = M(0xffffff, { side: T.DoubleSide, roughness: 1 }, { vent: .14, herbe: true });
    for (const [cz, R, n] of [[-2, 24, 44000], [-34, 26, 4000]]) this.g.add(semer(h, mh, n * this.dense, R, relief, libre,
      (x, z) => (.24 + fbm(x * .45, z * .45) * .32) * (1 - .4 * ras(x, z)) + lisse(14, 17, abs(x)) * .2,
      (c, x, z) => c.copy(a).lerp(b, lisse(.3, .7, fbm(x * .2, z * .2 + 9))).lerp(d, lisse(.5, .8, fbm(x * .4 + 5, z * .4)) * .6).multiplyScalar(al(.88, 1.12)), 0, cz));
    const fleur = (c0, c1) => { const L = [cyl(.012, .018, .42, 0x4c8a45, [0, .21, 0], undefined, 3), col(place(new T.IcosahedronGeometry(.062, 0), [0, .44, 0]), c1)];
      for (let k = 0; k < 6; k++) L.push(col(place(new T.ConeGeometry(.08, .03, 6, 1, true), [cos(k * 1.047) * .095, .43, sin(k * 1.047) * .095]), c0));
      return mergeGeometries(L); }, mf = M(0xffffff, { vertexColors: true, roughness: .8 }, { vent: .03 });
    [[0xffffff, 0xffc83a, 0], [0xff8aa8, 0xffe08a, 30], [0xffc84a, 0xe07a3a, 60],
      [0x9a8af0, 0xfff0a0, 90]].forEach(([c0, c1, s]) => this.g.add(semer(fleur(c0, c1), mf, 330 * this.dense, 22, relief,
      (x, z) => libre(x, z) && ras(x, z) < .1 && fbm(x * .3 + s, z * .3) > .52, () => al(.55, .95), null, 0, -1)));
  }
  #air() {
    const n = 190, p = new Float32Array(n * 3), t = new Float32Array(n); for (let i = 0; i < n; i++) {
      p.set([al(-16, 16), .4 + pow(al(), 1.7) * 4.5, al(-18, 13)], i * 3); t[i] = al(0, 40); } const g = new T.BufferGeometry;
      g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('d', new T.BufferAttribute(t, 1));
    this.imageLuciole = imageRond([[0, 1], [.12, .9], [.3, .25], [1, 0]]);
      this.lucioles = new T.Points(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {
      ...U, uK: { value: 1 }, uM: { value: this.imageLuciole } },
      fragmentShader: 'uniform sampler2D uM;varying float a;void main(){gl_FragColor=vec4(vec3(1.7,1.15,.45),texture2D(uM,gl_PointCoord).a*a);}',
      vertexShader: `attribute float d;varying float a;uniform float uT,uR,uK;uniform vec3 uC;
      void main(){vec3 q=position+vec3(sin(uT*.5+d),sin(uT*.7+d*2.)*.5,cos(uT*.4+d*1.3))*.5;
      a=(.35+.65*pow(.5+.5*sin(uT*1.7+d*3.),2.))*smoothstep(uR+.6,uR-1.,length(q.xz-uC.xz))*uK;vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=(140.+90.*fract(d))/-m.z;
      gl_Position=projectionMatrix*m;}` }));
        this.lucioles.frustumCulled = false; this.g.add(this.lucioles);
  }
  #mobiles() { // aiguilles et balancier de l'horloge, vapeur de la bouilloire, papillons
    const [x, z, ry] = PLACES.horloge_vivante; this.aiguilles = new T.Group; this.aiguilles.position.set(x, relief(x, z), z); this.aiguilles.rotation.y = ry;
      this.g.add(this.aiguilles); const part = (L, y, zz) => {
      const o = this.aj(mergeGeometries(L), this.mat, false, this.aiguilles); o.position.set(0, y, zz); return o; };
    this.grande = part([boite(.05, .5, .02, 0x4a2c30, [0, .2, 0])], 2.95, .37); this.petite = part([boite(.07, .34, .02, 0xd8574a, [0, .13, 0])], 2.95, .39);
      this.balancier = part([boite(.03, 1.1, .02, OR, [0, -.55, 0]), cyl(.17, .17, .04, OR, [0, -1.1, 0], [PI / 2, 0, 0])], 2.1, .38);
    this.vapeur = new T.InstancedMesh(new T.IcosahedronGeometry(.12, 2), M(0xffffff, { roughness: 1 }), 6); this.vapeur.frustumCulled = false; this.g.add(this.vapeur);
    this.pap = new T.InstancedMesh(new T.PlaneGeometry(.26, .2), M(0xffffff, { side: T.DoubleSide }), 18); this.pap.frustumCulled = false; const c = new T.Color;
      for (let i = 0; i < 18; i++) this.pap.setColorAt(i, c.set([0xffe066, 0xff9ac0, 0x9ad8ff, 0xffffff][i % 4]));
      this.pp = Array.from({ length: 18 }, () => [al(-13, 13), al(-16, 11), al(0, 40)]); this.g.add(this.pap);
  }
  heure(h) { this.ciel.heure(h); this.#regler(); }
  // La façade regarde le joueur : on fait venir la lumière de son côté, sinon elle resterait toujours à l'ombre.
  #eclairer() { const d = this.ciel.dir, l = hypot(d[0], .85, .62); this.ciel.dir = [d[0] / l, .85 / l, .62 / l]; this.ciel.suivre(...this.ciel.c); }
  etat(vie, rayon = 90, x = 0, z = 0) { this.vie = vie; U.uR.value = rayon; U.uC.value.set(x, 0, z); this.ciel.etat(vie); this.#regler(); }
  #regler() { this.#eclairer(); const n = min(1, this.ciel.nuit), v = this.vie;
    this.lueur.color.setRGB(1, 1 - .1 * n, 1 - .32 * n).multiplyScalar(.12 + v * (.6 + n * .36)); this.lampes.forEach(o => { o.intensity = 12 * v * n; });
    this.soleil.intensity *= 1 - .5 * n; this.ciel.hemi.intensity *= 1 - .2 * n; this.eau.uniforms.j.value = 1 - .55 * n;
    this.lucioles.material.uniforms.uK.value = .08 + .92 * n; this.pap.visible = v > .5 && n < .6; }
  maj(dt, t) {
    U.uT.value = t; this.ciel.maj(t); const o = this.o3 ??= new T.Object3D;
    if (this.aiguilles.visible) { const h = this.ciel.h, a = sin(t * 2.2) * .16; this.balancier.rotation.z = a; this.petite.rotation.z = -h / 12 * DEUX_PI;
      this.grande.rotation.z = -(h % 1) * DEUX_PI + (h > 11 && h < 12 ? sin(t * 1.3) * .35 : 0); }
    if (this.vapeur.visible) { const [x, z, ry] = PLACES.bouilloire; for (let i = 0; i < 6; i++) {
      const a = (t * .35 + i / 6) % 1; o.position.set(x + cos(ry) * (.68 + a * .35) + sin(a * 6 + i) * .05, 1.45 + a * 1.1, z - sin(ry) * (.68 + a * .35));
      o.rotation.set(0, 0, 0); o.scale.setScalar(sin(a * PI) * (.6 + a)); o.updateMatrix(); this.vapeur.setMatrixAt(i, o.matrix);
      } this.vapeur.instanceMatrix.needsUpdate = true; }
    if (this.pap.visible) { this.pp.forEach(([x, z, d], i) => {
      const X = x + sin(t * .5 + d) * 1.4, Z = z + cos(t * .37 + d * 2) * 1.4; o.position.set(X, 1.1 + sin(t * 1.7 + d) * .45, Z);
      o.rotation.set(-.5, t * .6 + d, sin(t * 13 + d) * .9); o.scale.setScalar(1); o.updateMatrix(); this.pap.setMatrixAt(i, o.matrix); });
      this.pap.instanceMatrix.needsUpdate = true; }
  }
  dispose() { this.rosace.visible = true; this.s.remove(this.g); liberer(this.g); this.verre.dispose(); this.imageLuciole.dispose(); this.ciel.liberer(); }
}
export const creer = (scene, options) => new Conservatoire(scene, options);
