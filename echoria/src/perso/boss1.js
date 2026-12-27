// Forgefer (colosse forgeron de riffs) et le Vizir-Mirage (manteau de miroirs et de sable). Regardent vers +Z.
// g.userData.phase = 1, 2 ou 3 : les groupes 'phase2' et 'phase3' apparaissent quand le combat monte.
import { T, C, mixe, lisse, place, tissu, surface, drape, manche, main, grp } from '../formes.js';
import {
  V, PEAU, METAL, LUEUR, vif, peins, tube, surTube, oriente, plume, galet, boule, anneau, piece, voile, sur, tete, bos, traitSur,
  symetrie, iris, visage, noeuds, elans, cumul, mimique, fondu,
} from './echos1.js';
const { sin, cos, PI, max, min, pow, abs, sqrt } = Math;
const ENCRE = C(0x24152e), OR = C(0xf0b03a), ORF = C(0xb8701c), IVOIRE = C(0xfffbe8);
const boite = (l, h, p, col) => peins(new T.BoxGeometry(l, h, p), col), cyl = (r0, r1, h, col, n = 18) => peins(new T.CylinderGeometry(r0, r1, h, n), col);
// tissu ouvert dont les normales doivent regarder dehors, sinon son trait d'encre noircit l'intérieur ; K = pas par tour
const dehors = (geo, K) => {
  const p = geo.attributes.position, n = geo.attributes.normal, c = V(), a = V(), b = V(); let q = 0;
  for (let i = 0; i < p.count; i += K + 1) { c.set(0, 0, 0); for (let k = 0; k < K; k++) c.add(a.fromBufferAttribute(p, i + k)); c.divideScalar(K);
    for (let k = 0; k < K; k++) q += a.fromBufferAttribute(p, i + k).sub(c).dot(b.fromBufferAttribute(n, i + k)); }
  if (q < 0) { const I = geo.index; for (let k = 0; k < I.count; k += 3) { const x = I.getX(k); I.setX(k, I.getX(k + 1)); I.setX(k + 1, x); } geo.computeVertexNormals();
    } return geo;
};
const cote = (s, geo) => s > 0 ? geo : symetrie(geo);
// profil extrudé aux bords adoucis
const profil = (pts, ep, col, biseau = .05) => peins(new T.ExtrudeGeometry(new T.Shape(pts.map(p => new T.Vector2(...p))), {
  depth: ep, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -ep / 2), col);

// ───────── Forgefer ─────────
const FER = C(0x5a5470), FERF = C(0x37304c), FERC = C(0x8f88a8), CUIR = C(0x7a4434), CUIRF = C(0x4c2630), CENDRE = C(0xd8ccd6), CHAIR = C(0xc47a62), POURPRE = C(0xa3233a);
const lave = (x, y, z) => mixe(vif(0xff4a16, 1.0), vif(0xffb83a, 1.15), .5 + .5 * sin(x * 3.1 + sin(y * 4.3) * 1.6 + z * 2.2));
// plaque de fer bombée posée sur un tube ; ses bords, irréguliers, plongent sous la lave
const plaque = (cp, [s0, s1], [a0, a1], h, col, g = 0, n = 10) => peins(surface(n, n, (u, v) => {
  const q = (1 - pow(abs(2 * u - 1), 6)) * (1 - pow(abs(2 * v - 1), 6)), bord = .1 * (s1 - s0) * sin(v * 5 + g * 2.1) * (2 * u - 1),
    biais = .16 * (a1 - a0) * (u - .5) * sin(g * 1.7);
  return surTube(cp, s0 + (s1 - s0) * u + bord, a0 + (a1 - a0) * v + biais, -.06 + (h + .06) * q).p.toArray();
}, () => FER), col);
const nuance = (c, i) => mixe(c, i % 3 ? FERF : FERC, (i * 7 % 5) / 5 * .4);
const armure = (cp, rangs, n, h, saut = () => false) => rangs.flatMap(([s0, s1], j) => Array.from({ length: n }, (_, i) => {
  const w = 2 * PI / n, bord = k => k * w + (j % 2) * w * .5 + .2 * w * sin((k % n) * 2.3 + j * 1.9), a = bord(i), b = bord(i + 1);
    return saut(j, ((a + b) / 2) % (2 * PI)) ? null : plaque(cp, [s0, s1], [a + .025, b - .025], h, nuance(FER, i + j * 3), i + j * 5);
}).filter(Boolean));
// flamme peinte : trois langues emboîtées
const flamme = (L, l, p, r = [0, 0, 0]) => [[1, 1, 0xff4a1a, 0xff7a22], [.72, .7, 0xff9a2a, 0xffc040],
  [.45, .42, 0xffd860, 0xfff0a8]].map(([a, b, c, d], i) => place(plume(L * a, l * b, .25, vif(c, 1.05), vif(d, 1.05), { ep: .5, K: 7, pointe: 1.25 }), p, r).translate(0,
  0, i * l * .16));

function forgeron(g) {
  const rac = grp(g, 'racine'), co = grp(rac, 'corps', [0, 2.0, 0]);
  // tronc de lave, plaques de fer
  const Tr = [[0, -.35, 0, .95, .78], [0, .15, .02, 1.22, 1.0], [0, .75, .04, 1.4, 1.12], [0, 1.4, 0, 1.62, 1.1], [0, 1.95, -.1, 1.45, .95],
    [0, 2.35, -.15, .85, .65]].map(c => [...c, FER]);
  const L = armure(Tr, [[.1, .33], [.345, .59], [.605, .82]], 5, .1, (j, a) => j < 2 && abs(a - 1.5 * PI) < .5), M = [],
    Lu = [peins(tube(Tr.slice(1, 5), { K: 30, M: 6, bouts: [.2, .2] }), lave)];
  // torse-ampli : caisson, haut-parleur, boutons, voyant
  const am = grp(co, 'ampli', [0, .78, .98], [-.06, 0, 0]), A = [], AM = [], carre = (l, h) => {
    const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI;
    P.push([Math.sign(cos(a)) * pow(abs(cos(a)), .4) * l, Math.sign(sin(a)) * pow(abs(sin(a)), .4) * h]); } return P; };
  A.push(galet(carre(.95, .86), { ep: .2, N: 84, R: 6, col: r => r > .88 ? CUIRF : r > .82 ? OR : C(0x3a2440) })); piece(am, A);
  AM.push(anneau(.56, .07, OR, [0, -.13, .2]), boite(1.3, .2, .06, FERC).translate(0, .56, .2));
    for (let i = 0; i < 5; i++) { AM.push(place(cyl(.065, .075, .1, OR, 14), [-.5 + i * .25, .56, .26], [PI / 2, 0, 0]),
    place(boite(.018, .07, .02, ENCRE), [-.5 + i * .25, .56, .32], [0, 0, (i * 1.3 % 2) - 1])); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) AM.push(boule(.055, OR, [x * .78, y * .7, .16], 1, undefined, 8)); piece(am, AM, METAL);
  const hp = grp(am, 'membrane', [0, -.13, .19]); piece(hp, [place(peins(new T.LatheGeometry([[0, -.02], [.2, -.03], [.38, .06], [.45, .11],
    [.52, .08]].map(p => new T.Vector2(...p)), 32), C(0x54304c)).rotateX(PI / 2)), peins(new T.TorusGeometry(.33, .012, 6, 32), C(0x7a4a64)).translate(0, 0, .05)]);
  piece(hp, boule(.17, (x, y) => mixe(vif(0xffc050, 1.2), vif(0xff5a1c, 1.1), sqrt(x * x + y * y) / .17), [0, 0, .02], [1, 1, .55]), LUEUR);
  // bas de cuir, gorgerin, boules d'épaule sous l'enclume et l'ampli
  L.push(tube([[0, -.42, 0, .9, .74, CUIRF], [0, -.1, 0, 1.12, .92, CUIRF], [0, .06, .01, 1.2, .98, CUIR]], { K: 26 }),
    tube([[0, 1.72, -.06, 1.5, 1.0, FER], [0, 2.02, -.1, 1.4, .95, FERC], [0, 2.3, -.12, 1.0, .78, FER], [0, 2.44, -.12, .72, .6, FERF]], { K: 30 }));
    for (const s of [1, -1]) L.push(boule(.62, FER, [s * 1.62, 1.86, .0], [1, .95, 1.05], undefined, 22));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI; M.push(boule(.05, OR, [sin(a) * 1.44, 1.98, -.1 + cos(a) * .98], 1, undefined, 8)); }
  // ceinture et tablier de cuir cousu
  L.push(peins(surface(24, 6, (u, v) => { const a = u * 2 * PI, q = surTube(Tr, .1 + v * .09, a, .1 - .05 * pow(2 * v - 1, 2)); return q.p.toArray(); }, () => CUIR),
    CUIR)); M.push(place(galet([[-.26, -.17], [-.3, 0], [-.26, .17], [0, .22], [.26, .17], [.3, 0], [.26, -.17], [0, -.22]], { ep: .07, col: OR, N: 40, R: 4 }),
    [0, -.02, 1.12]));
  const tab = grp(co, 'tablier', [0, -.1, .95]); piece(tab, surface(16, 16, (u, v) => {
    const x = (u - .5) * 2, w = .72 + .22 * v; return [x * w, -v * 1.35 + .1 * x * x * v, .17 - .32 * x * x + .06 * sin(x * 7) * v]; },
    (u, v) => mixe(CUIR, CUIRF, v * .7), (u, v) => v * v * .35, (u, v) => [OR, max(.5 + (abs(u - .5) * 2 - .93) * 14, .5 + (v - .95) * 14)]), tissu);
  // jambes courtes, bottes-enclumes
  for (const s of [1, -1]) { const p = grp(rac, s > 0 ? 'jambeG' : 'jambeD', [s * .72, 1.85, 0]),
    J = [[0, .1, 0, .5, .52], [s * .05, -.5, .05, .47, .48], [s * .08, -1.15, .02, .4, .42]].map(c => [...c, FER]);
    piece(p, peins(tube(J, { K: 16, M: 3 }), lave), LUEUR); piece(p,
    [...armure(J, [[.08, .5], [.52, .94]], 4, .07), tube([[s * .08, -1.28, -.22, .42, .32, FERF], [s * .1, -1.45, .2, .5, .38, FER],
    [s * .12, -1.56, .62, .44, .24, FERF]], { K: 20, carre: 2.8 }), place(anneau(.45, .09, FERC, [0, 0, 0], [PI / 2, 0, 0]), [s * .08, -1.12, .02])]); }
  // épaule droite : enclume ; épaule gauche : tête d'ampli
  const En = profil([[-.55, -.38], [.55, -.38], [.5, -.24], [.27, -.12], [.25, .06], [.62, .16], [.95, .24], [1.45, .47], [1.4, .52], [-.72, .52], [-.76, .3], [-.5, .14],
    [-.25, .06], [-.27, -.12], [-.5, -.24]], .72, (x, y) => y > .5 ? FERC : FERF, .06);
  L.push(place(En, [-1.75, 2.35, -.1], [0, PI, .16])); { const o = [0, 0, -.14], p = [1.68, 2.42, -.1];
    L.push(place(galet(carre(.78, .42), { ep: .48, N: 64, R: 6, col: (r, x, y, f) => r > .9 ? POURPRE : f && y < .08 ? C(0x3a2440) : POURPRE }), p, o));
    for (let i = 0; i < 4; i++) M.push(place(place(cyl(.06, .07, .1, OR, 12), [-.42 + i * .28, .2, .49], [PI / 2, 0, 0]), p, o));
    M.push(place(tube([[-.4, .4, 0, .04, .04, OR], [-.3, .56, 0, .05, .05, CUIR], [.3, .56, 0, .05, .05, CUIR], [.4, .4, 0, .04, .04, OR]], { K: 8, ref: [0, 0, 1] }), p,
    o)); for (let i = 0; i < 6; i++) L.push(place(place(boite(1.2, .02, .03, C(0x7a4a64)), [0, -.26 + i * .06, .47]), p, o)); }
  piece(co, L); piece(co, M, METAL); piece(co, Lu, LUEUR);
  // bras de lave cuirassés, énormes gants
  for (const s of [1, -1]) {
    const b = grp(co, s > 0 ? 'brasG' : 'brasD', [s * 1.6, 1.75, .05]),
      B = [[0, .05, 0, .5, .52], [s * .28, -.5, .06, .44, .46], [s * .42, -1.05, .2, .42, .43], [s * .42, -1.55, .42, .5, .48]].map(c => [...c, FER]),
      P = armure(B, [[.2, .52], [.54, .84]], 4, .09);
    P.push(tube([[s * .42, -1.36, .34, .57, .55, CUIR], [s * .42, -1.55, .42, .54, .52, CUIR], [s * .42, -1.85, .54, .42, .42, CUIRF]], { K: 18 }),
      place(anneau(.56, .06, OR, [0, 0, 0], [PI / 2, 0, 0]), [s * .42, -1.36, .34], [-.4, 0, 0]));
    // main : paume, quatre doigts refermés, pouce
    const h = [s * .42, -1.95, .58]; P.push(boule(.44, CUIR, h, [.95, .95, 1], [-.3, 0, 0], 20));
      for (let i = 0; i < 4; i++) { const y = .22 - i * .16; P.push(tube([[h[0] + s * .3, h[1] + y, h[2] + .12, .1, .1, CUIR],
      [h[0] + s * .14, h[1] + y - .02, h[2] + .5, .11, .11, CUIR], [h[0] - s * .16, h[1] + y - .03, h[2] + .46, .095, .095, CUIRF]], { K: 9, ref: [0, 1, 0] }));
      } P.push(tube([[h[0] - s * .25, h[1] + .1, h[2] + .1, .12, .12, CUIR], [h[0] - s * .3, h[1] + .2, h[2] + .42, .11, .11, CUIR],
      [h[0] - s * .1, h[1] + .24, h[2] + .56, .09, .09, CUIRF]], { K: 9, ref: [0, 1, 0] }));
    piece(b, P); piece(b, peins(tube(B, { K: 14, M: 3 }), lave), LUEUR);
    if (s < 0) {
      // marteau-guitare : le manche se tient par les frettes, la caisse frappe
      const m = grp(b, 'marteau', [h[0], h[1] + .24, h[2] + .3], [.12, 0, 0]),
        G = [tube([[0, -1.0, 0, .12, .075, C(0x3a2440)], [0, 1.35, 0, .1, .07, C(0x3a2440)]], { K: 14, M: 8, carre: 3.2 })], O = [], S = [];
      G.push(place(galet([[-.2, -.1], [-.26, .25], [-.2, .5], [0, .42], [.24, .62], [.28, .3], [.2, -.1]], { ep: .08, col: POURPRE, N: 48, R: 4 }), [0, 1.42, 0]));
      G.push(place(galet([[0, .42], [.3, .5], [.62, .78], [.72, .55], [.62, .3], [.86, -.1], [.62, -.5], [0, -.62], [-.62, -.5], [-.86, -.1], [-.62, .3], [-.72, .55],
        [-.62, .78], [-.3, .5]], { centre: [0, 0], ep: .27, N: 112, R: 9,
        col: r => r < .5 ? mixe(C(0xffc45a), C(0xf07a2a), r * 2) : mixe(C(0xf07a2a), C(0x6a1430), lisse(.5, .85, r)) }), [0, -1.35, 0]));
      // faces de frappe en acier
      for (const x of [1, -1]) G.push(place(profil([[-.3, -.34], [.1, -.5], [.24, -.5], [.24, .5], [.1, .5], [-.3, .34]], .74, (x, y) => x > .08 ? FERC : FER, .07),
        [x * .86, -1.42, -.06], [0, x > 0 ? 0 : PI, 0]));
      G.push(boite(1.5, .5, .34, FERF).translate(0, -1.42, -.24));
      for (let i = 0; i < 11; i++) O.push(boite(.2, .018, .02, OR).translate(0, -.75 + i * .19, .075));
        for (const y of [-1.12, -1.42]) O.push(boite(.5, .15, .06, C(0x3a2440)).translate(0, y, .27), boite(.56, .03, .07, OR).translate(0, y + .09, .26),
        boite(.56, .03, .07, OR).translate(0, y - .09, .26)); O.push(boite(.5, .09, .1, OR).translate(0, -1.7, .24));
      for (let i = 0; i < 3; i++) for (const x of [1, -1]) O.push(boule(.05, IVOIRE, [x * .29, 1.52 + i * .13, 0], 1, undefined, 8));
        for (let i = 0; i < 2; i++) O.push(place(cyl(.06, .07, .08, OR, 12), [.48 + i * .08, -1.55 - i * .2, .24], [PI / 2, 0, 0]));
      for (let i = 0; i < 6; i++) { const x = (i - 2.5); S.push(tube([[x * .07, -1.7, .32, .009, .009, vif(0xffd060, 1.3)],
        [x * .028, 1.45, .1, .008, .008, vif(0xffd060, 1.3)]], { K: 5, M: 1, bouts: [0, 0] })); } piece(m, G); piece(m, O, METAL); piece(m, S, LUEUR, 'cordes');
    }
  }
  // tête : vieux visage d'argile chaude, barbe de cendre aux pointes de braise, masque de soudeur relevé
  const t = grp(co, 'tete', [0, 2.52, .66]), R = .8, H = d => {
    const X = abs(d.x), av = max(0, d.z); return V(d.x * R * (1.04 + .1 * bos(X, d.y, .8, -.25, .3, .3)), d.y * R * 1.02,
    d.z * R * (.95 + av * (.09 * bos(d.x, d.y, 0, .36, .6, .12) - .07 * bos(X, d.y, .42, .08, .2, .16)))); };
  const Te = [tete(H, d => { const X = abs(d.x); return mixe(mixe(CHAIR, C(0x8a4a50), max(.75 * bos(X, d.y, .42, .06, .26, .2) * (d.z > 0), lisse(0, .6, -d.z))),
    C(0xe0644a), .6 * bos(X, d.y, .6, -.2, .16, .12) * (d.z > 0)); }, 72, 48)];
  Te.push(boule(.17, C(0xd8705a), sur(H, 0, -.16, .09).toArray(), [1.25, 1.02, 1.1], undefined, 20));
    for (const s of [1, -1]) Te.push(boule(.12, C(0xcf6e58), sur(H, s * .22, -.23, .03).toArray(), [1, .8, 1], undefined, 14),
    cote(s, place(galet([[-.1, -.16], [-.12, .08], [.02, .2], [.12, .05], [.05, -.14]], { ep: .06, col: CHAIR, N: 28, R: 4 }), [.84, 0, -.02], [0, .9, 0], 1.3)));
  piece(t, Te);
  const Ba = grp(t, 'barbe', [0, -.24, .5]), Bb = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j; i++) {
    const n = 8 - j, a = (i / n - .5), l = (1.18 - j * .24) * (1 - 1.1 * a * a),
    cb = V(sin(a * 2.5) * (.7 - j * .06), -.16 + .5 * abs(a) + j * .02, cos(a * 2.5) * .3 - .12 + j * .1);
    const pl = plume(l, .19 - j * .015, -.35 + (i % 2) * .2, i % 2 ? CENDRE : C(0xb3a3b8), C(0xff7a2a), { ep: .55, K: 8, fondu: 4 });
    Bb.push(place(pl, cb.toArray(), [PI - .12 - j * .08, a * 1.0, a * -.75])); }
  // moustache
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) Bb.push(tube([[s * .04, .04 - i * .05, .3 + i * .015, .06, .06, IVOIRE],
    [s * .3, .0 - i * .1, .3, .12, .09, CENDRE], [s * .62, -.16 - i * .12, .08, .085, .07, CENDRE], [s * .8, -.08 - i * .16, -.1, .02, .02, C(0xff8a3a)]], {
    K: 10, ref: [0, 1, 0] })); piece(Ba, Bb);
  visage(t, H, { az: .42, el: .1, l: .27, h: .31, incl: -.22, bombe: .04, mat: iris('#9a2c10', '#ffc648', { blanc: '#fff3df', paupiere: ['#b06a5a', .27] }), sourcil: {
    col: CENDRE, ep: .085, haut: 1.42, l: .95 } });
  const mq = grp(t, 'masque', [0, .5, -.2], [-1.15, 0, 0]); piece(mq,
    peins(surface(30, 16, (u, v) => { const a = (u - .5) * 2.8, q = v * 2 - 1, r = .84 * (1 - .22 * max(0, q) * max(0, q));
    return [sin(a) * r, .62 - v * 1.08, cos(a) * r * .95]; }, () => FER), (x, y) => abs(y - .2) < .12 && abs(x) < .5 ? ENCRE : y > .5 || y < -.36 ? FERC : FERF));
  piece(t, [place(anneau(.8, .075, CUIR, [0, 0, 0], [PI / 2, 0, 0], [1.02, .98, 1.5]), [0, .5, -.06], [-.3, 0, 0]),
    ...[1, -1].map(s => place(cyl(.14, .14, .12, OR), [s * .8, .52, .0], [0, 0, PI / 2]))]);
  // phase 2 : le fer rougit, le feu prend sur l'enclume et l'ampli ; phase 3 : grande couronne de flammes et cordes en fusion
  const p2 = grp(co, 'phase2'), F2 = []; for (const [x, y, z, l] of [[-2.3, 2.85, -.1, .9], [-1.8, 2.85, -.2, 1.35], [-1.35, 2.8, -.1, 1.0], [1.25, 2.8, -.15, .95],
    [1.7, 2.85, -.2, 1.4], [2.15, 2.8, -.1, .85]]) F2.push(...flamme(l, .26, [x, y, z], [-.2, 0, -x * .1]));
    for (let i = 0; i < 9; i++) { const q = surTube(Tr, .3 + .6 * (i * .37 % 1), i * .8 + .3 + (i > 4 ? 1 : 0), .1);
    F2.push(oriente(boule(.09, vif(0xffb040, 1.3), [0, 0, 0], [1, 1.5, .4], undefined, 8), q.p, q.n)); } piece(p2, F2, LUEUR);
  const p3 = grp(co, 'phase3', [0, 1.9, -.75]), F3 = []; for (let i = 0; i < 13; i++) {
    const a = (i / 12 - .5) * 3.5; F3.push(...flamme(1.5 + .75 * cos(a) + (i % 2) * .35, .34, [sin(a) * 1.35, cos(a) * 1.0, -.1], [-.12, 0, -a])); } for (let i = 0;
    i < 6; i++) F3.push(place(peins(new T.TorusGeometry(2.35 + i * .13, .022, 5, 48, PI * 1.25), vif(0xffd870, 1.4)), [0, -.1, .12 + i * .01], [0, 0, -PI * .125]));
    piece(p3, F3, LUEUR);
}

// ───────── Vizir-Mirage ─────────
const NUIT = C(0x2b2a6e), PRUNE = C(0x7a2f7c), SABLE = C(0xf0cc8a), SABLEF = C(0xd39a58), CREME = C(0xfff0cc), SAFRAN = C(0xf59a34), AZUR = C(0x9fe4ee),
  GLACE = C(0xe6fbff), BRONZE = C(0xc98458), TURQ = C(0x2aa8ac);
const teinteMiroir = (x, y) => mixe(mixe(C(0x4c86d8), AZUR, .5 + y * .5), GLACE, lisse(.72, .8, sin((x + y) * 4 + .9))); // éclat en biais d'un miroir
// miroir en losange à cadre d'or, à coller sur le tissu (mêmes attributs que lui pour onduler avec)
const miroir = (r, forme = 6, col = teinteMiroir) => { const P = Array.from({ length: forme },
  (_, i) => [sin(i / forme * 2 * PI) * r * (forme === 4 ? .72 : 1), cos(i / forme * 2 * PI) * r]);
  return galet(P, { ep: r * .16, N: forme * 2, R: 2, lisseContour: false, col: (q, x, y) => q > .8 ? OR : col(x / r, y / r) }); };
const enTissu = (geo, onde) => { const n = geo.attributes.position.count; geo.setAttribute('onde', new T.Float32BufferAttribute(new Float32Array(n).fill(onde), 1));
  geo.setAttribute('lisere', new T.Float32BufferAttribute(new Float32Array(n * 4), 4)); return geo; };
const pointsSur = (geo, K, L) => L.map(([u, i]) => { const k = i * (K + 1) + Math.round(u * K), p = V().fromBufferAttribute(geo.attributes.position, k),
  n = V().fromBufferAttribute(geo.attributes.normal, k); if (n.x * p.x + n.z * p.z < 0) n.negate(); return { p, n, v: i / 30 }; });
const crane = d => { const X = abs(d.x), av = max(0, d.z); return V(d.x * .47 * (1 - .16 * lisse(-.1, -1, d.y)), d.y * .62,
  d.z * .48 * (1 + av * (.06 * bos(d.x, d.y, 0, -.7, .25, .2) - .08 * bos(X, d.y, .42, .1, .2, .14) + .06 * bos(X, d.y, .5, -.22, .18, .14)))); };
// turban : grand bulbe aux plis croisés sur le front
const turban = (R, K, N, c0, c1) => tete(d => { const X = abs(d.x), pli = abs(sin((d.y * 1.15 - X * .62) * 9)), h = d.y > 0 ? 1.12 + .16 * pow(d.y, 4) : .62;
  return V(d.x * R * (1.1 + .06 * pli), d.y * R * h, d.z * R * (1.04 + .06 * pli)); }, d => {
  const X = abs(d.x), q = (d.y * 1.15 - X * .62) * 9 / PI, i = Math.floor(q + 40); const L = [c0, c1, c0, C(0xffd9a0)], f = q + 40 - i;
  return mixe(mixe(L[i % 4], L[(i + 1) % 4], lisse(.7, 1, f)), PRUNE, .3 * pow(1 - abs(sin(q * PI)), 4)); }, K, N);

// portrait simplifié pris dans un cadre en arche : un reflet du vizir
function reflet() {
  const f = (c, k = .16) => mixe(c, AZUR, k), arche = [[-.5, -1], [.5, -1], [.56, -.2], [.62, .35], [.42, .78], [0, 1.18], [-.42, .78], [-.62, .35], [-.56, -.2]],
    L = [galet(arche, { ep: .07, N: 48, R: 4, col: (r, x, y, av) => r > .84 ? OR : av ? mixe(C(0x3f62c4), AZUR, lisse(-1, 1.1, y + x * .5)) : ORF })];
  L.push(place(tete(d => V(d.x * .4, d.y * .36, d.z * .37), d => f(d.y < -.45 ? SAFRAN : CREME), 20, 12), [0, .52, .1], [0, 0, 0], [1, 1, .5]),
    tube([[-.3, .36, .2, .03, .02, TURQ], [0, .52, .3, .04, .02, TURQ], [.3, .7, .16, .03, .02, TURQ]], { K: 6, ref: [0, 1, 0] }),
    place(tete(crane, () => f(BRONZE), 18, 14), [0, .16, .13], [0, 0, 0], [.48, .48, .3]),
    tube([[0, -.93, .06, .4, .08, f(NUIT)], [0, -.45, .07, .4, .1, f(PRUNE)], [0, -.16, .08, .13, .08, f(PRUNE)]], { K: 14, carre: 2.4 }));
  for (const s of [1, -1]) L.push(tube([[s * .14, .17, .27, .012, .012, ENCRE], [s * .085, .15, .285, .015, .012, ENCRE], [s * .035, .17, .285, .01, .01, ENCRE]], {
    K: 5, M: 2 }), tube([[s * .01, .06, .29, .016, .014, ENCRE], [s * .1, .05, .28, .018, .014, ENCRE], [s * .19, .11, .25, .006, .006, ENCRE]], { K: 5, M: 2 }));
  L.push(boule(.05, C(0xff6a8a), [0, .52, .3], [.8, 1.2, .6], undefined, 10), boule(.07, OR, [0, 1.27, 0], 1, undefined, 10)); return L;
}

function mirage(g) {
  g.userData.flotte = true; const rac = grp(g, 'racine'), co = grp(rac, 'corps', [0, 0, 0]);
  // robe intérieure et manteau ouvert, parsemé de miroirs
  const robe = drape({ y0: 4.35, y1: .25, r: [.36, .52, .42, .55, .8, 1.15], plis: 10, amp: .12, dech: .12, c0: CREME, c1: SABLE, bord: OR, s: 1, onde: .25 });
  const mant = drape({ y0: 4.5, y1: .12, r: [.55, .8, .72, .98, 1.5, 2.15], plis: 8, amp: .15, vent: [.12, -.45], ouvre: .5, dech: .2, c0: NUIT, c1: PRUNE, bord: OR,
    s: 3, onde: .3 }), P = [];
  for (let i = 7; i <= 26; i += 3) { const n = 9 + (i > 15 ? 4 : 0); for (let k = 0; k < n; k++) P.push([(k + .5 + ((i / 3 | 0) % 2) * .4) / (n + .4), i]); }
  const Mi = pointsSur(mant, 120, P).map(({ p, n, v }, i) => enTissu(oriente(miroir(.1 + .1 * v, i % 3 ? 4 : 6), p.addScaledVector(n, .03), n), v * v * .3));
  piece(co, [dehors(robe, 120), dehors(mant, 120), ...Mi], tissu);
  // ceinture, plastron, grand col en éventail
  const L = [], M = []; L.push(tube([[0, 2.72, 0, .52, .5, TURQ], [0, 2.95, 0, .5, .48, TURQ], [0, 3.15, 0, .48, .46, TURQ]], { K: 26, M: 3 }));
    M.push(place(miroir(.27, 8), [0, 2.93, .5]), anneau(.53, .035, OR, [0, 2.7, 0], [PI / 2, 0, 0]), anneau(.49, .035, OR, [0, 3.17, 0], [PI / 2, 0, 0]));
  for (const s of [1, -1]) { L.push(tube([[s * .3, 4.42, 0, .22, .3, NUIT], [s * .72, 4.4, 0, .3, .4, NUIT], [s * 1.12, 4.28, -.02, .2, .3, PRUNE],
    [s * 1.42, 4.42, -.06, .02, .03, OR]], { K: 16, ref: [0, 1, 0], M: 5 }));
    M.push(place(miroir(.17, 6), [s * .78, 4.55, .33], [-.5, s * .3, 0]),
    tube([[s * .42, 4.66, .32, .035, .035, OR], [s * .3, 4.25, .55, .035, .035, OR], [0, 3.92, .62, .035, .035, OR]], { K: 7 })); }
  M.push(place(miroir(.16, 4), [0, 3.8, .62])); for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.7, l = 1.35 - .3 * abs(a);
    L.push(place(plume(l, .23, .25, i % 2 ? PRUNE : NUIT, i % 2 ? SAFRAN : TURQ, { ep: .16, K: 10 }), [sin(a) * .4, 4.35 + cos(a) * .12, -.3], [-.28, 0, -a]));
    M.push(place(miroir(.085, 4), [sin(a) * (.4 + l * .86), 4.35 + cos(a) * (.12 + l * .84), -.62])); }
  piece(co, L); piece(co, M, METAL);
  // tête : fard, long nez, moustache en volutes, barbiche
  const t = grp(co, 'tete', [0, 5.12, .12]), Te = [tete(crane, d => {
    const X = abs(d.x), av = d.z > 0; return mixe(mixe(BRONZE, C(0x8a4a50), .7 * lisse(.1, .8, -d.z)), C(0xe06a50), .4 * bos(X, d.y, .6, -.25, .16, .14) * av); }, 60,
    40), tube([[0, -.95, -.08, .17, .17, BRONZE], [0, -.5, -.04, .16, .17, BRONZE]], { K: 14 })];
  Te.push(tube([[0, .1, .43, .035, .04, BRONZE], [0, -.03, .5, .045, .06, BRONZE], [0, -.13, .545, .06, .06, BRONZE], [0, -.18, .48, .05, .03, BRONZE]], { K: 12 }));
  for (const s of [1, -1]) { Te.push(tube([[s * .015, -.235, .485, .028, .024, ENCRE], [s * .17, -.265, .47, .034, .028, ENCRE], [s * .34, -.2, .4, .024, .022, ENCRE],
    [s * .45, -.07, .37, .018, .018, ENCRE], [s * .4, .0, .38, .014, .014, ENCRE], [s * .35, -.05, .4, .01, .01, ENCRE]], { K: 8, ref: [0, 0, 1], M: 5 }));
    Te.push(traitSur(crane, [[s * .78, .12], [s * .92, .2], [s * 1.08, .36]], .022, TURQ, .006));
    Te.push(cote(s, place(galet([[-.07, -.12], [-.08, .06], [.02, .13], [.08, .02], [.03, -.12]], { ep: .035, col: BRONZE, N: 24, R: 3 }), [.47, 0, -.02], [0, 1, 0]))); }
  Te.push(tube([[0, -.5, .37, .1, .07, ENCRE], [0, -.68, .42, .075, .06, ENCRE], [0, -.9, .5, .035, .035, ENCRE], [.0, -1.05, .6, .008, .008, ENCRE]], { K: 10 }),
    traitSur(crane, [[-.17, -.58], [-.05, -.64], [.1, -.62], [.24, -.5]], .02, C(0x8a2f45), .01)); piece(t, Te);
  piece(t, [1, -1].flatMap(s => [anneau(.075, .016, OR, [s * .5, -.22, 0], [0, .4 * s, 0]), boule(.035, C(0xff6a8a), [s * .5, -.32, 0], 1, undefined, 10)]), METAL);
  visage(t, crane, { az: .4, el: .06, l: .29, h: .2, incl: .2, bombe: .02, mat: iris('#0b5a6e', '#7dfff0', { r: 78, pupille: [24, 46], paupiere: ['#23797f', .36] }),
    sourcil: { col: ENCRE, ep: .026, haut: 1.9, l: 1.05 } });
  const tu = grp(t, 'turban', [0, .74, -.08]), Tu = [place(turban(1.05, 70, 45, CREME, SAFRAN), [0, .2, -.06])];
    for (const s of [1, -1]) Tu.push(tube([[s * .62, -.42, .2, .1, .12, TURQ], [s * .42, -.24, .72, .12, .09, TURQ], [0, .08, .98, .13, .07, TURQ],
    [-s * .4, .5, .86, .1, .06, TURQ]], { K: 10, ref: [0, 1, 0], M: 5 })); piece(tu, Tu);
  const jo = [anneau(.27, .05, OR, [0, .12, 1.06]), place(miroir(.25, 8), [0, .12, 1.06]), boule(.07, C(0xff6a8a), [0, .12, 1.13], [1, 1.4, .7]),
    boule(.13, OR, [0, 1.42, 0], [1, 1.3, 1]), boule(.05, C(0xff6a8a), [0, 1.62, 0])];
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.2;
    jo.push(place(plume(.2, .035, .1, OR, C(0xffd97a), { ep: .5 }), [sin(a) * .3, .12 + cos(a) * .3, 1.04], [-.1, 0, -a])); } for (const s of [1, -1]) for (let i = 0;
    i < 3; i++) jo.push(boule(.045, OR, [s * (.56 + i * .13), -.42 + i * .02 - .08, .62 - i * .2], [1, 1.5, 1], undefined, 8)); piece(tu, jo, METAL);
  const pl = grp(tu, 'panache', [0, .42, .92]), Pl = []; for (let i = 0; i < 5; i++) {
    const a = (i - 2) * .24; Pl.push(voile([[0, 0, 0], [a * .5, .6, .08], [a * 1.3, 1.15, -.1], [a * 2.4, 1.4 - abs(a) * .3, -.6]], .13, i % 2 ? TURQ : CREME,
    i % 2 ? AZUR : SAFRAN, { lis: OR, s: i, onde: .5 })); } piece(pl, Pl, tissu);
  const tr = grp(tu, 'trainee', [0, -.3, -.8]); piece(tr, [-1, 0, 1].map(i => voile([[i * .12, .1, .1], [i * .3, -.5, -.35], [i * .5, -1.5, -.4], [i * .8, -2.4, -.85]],
    .22, i ? CREME : SAFRAN, i ? SABLE : SABLEF, { lis: OR, s: i * 2, onde: .9, bout: .7 })), tissu);
  // bras : manches immenses, mains fines
  for (const s of [1, -1]) {
    const b = grp(co, s > 0 ? 'brasG' : 'brasD', [s * .95, 4.3, 0]), pts = [[0, 0, 0], [s * .35, -.55, .15], [s * .75, -.95, .6], [s * 1.05, -.8, 1.15]];
      piece(b, [dehors(manche(pts, .27, .62, NUIT, PRUNE, s), 36),
      dehors(manche(pts.map(([x, y, z], i) => [x + s * i * .025, y - .0, z + i * .05]), .2, .4, SAFRAN, C(0xffc26a), s + 2), 36)], tissu);
    const m = grp(b, s > 0 ? 'mainG' : 'mainD', [s * 1.13, -.78, 1.32], [-.45, s * .4, s * .25]);
      piece(m, [cote(s, place(peins(main(1.5, .22), BRONZE), [0, 0, 0], [0, 0, 0], 2.3)),
      tube([[0, 0, -.42, .11, .1, BRONZE], [0, 0, -.05, .1, .09, BRONZE]], { K: 12 })]);
      piece(m, [anneau(.13, .035, OR, [0, 0, -.18]), anneau(.12, .025, OR, [0, 0, -.27]), boule(.045, C(0xff6a8a), [0, .12, -.18], 1, undefined, 8)], METAL);
  }
  // sable qui monte en spirale au pied du manteau
  const sa = grp(rac, 'sable'), Sa = []; for (let i = 0; i < 9; i++) {
    const c = [], a0 = i * .698, n = 12; for (let k = 0; k <= n; k++) { const q = k / n, a = a0 + q * 2.9, r = 2.5 - q * .8 + .1 * sin(i * 2);
    c.push([sin(a) * r, .05 + q * q * (.55 + .5 * (i % 3)), cos(a) * r, .015 + .11 * sin(PI * pow(q, .6)), .015 + .055 * sin(PI * pow(q, .6)), mixe(SABLEF, SABLE, q)]);
    } Sa.push(tube(c, { K: 7, M: 1, ref: [0, 1, 0] })); } for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 2.0 + (i * 7 % 5) * .18;
    Sa.push(boule(.03 + (i % 3) * .015, i % 4 ? SABLE : OR, [sin(a) * r, .3 + (i * 5 % 7) * .16, cos(a) * r], 1, undefined, 6)); } piece(sa, Sa);
  // reflets en orbite : trois toujours là, trois de plus en phase 2, soleil de miroirs brisés en phase 3
  const orbite = (o, n, r, y, e) => piece(o, Array.from({ length: n }, (_, i) => {
    const a = i / n * 2 * PI + PI / n; return reflet().map(q => place(q, [sin(a) * r, y + .25 * sin(i * 2.4), cos(a) * r], [0, a, 0], e)); }).flat());
  orbite(grp(rac, 'reflets', [0, 0, 0]), 3, 2.75, 3.0, .92); orbite(grp(rac, 'phase2'), 3, 3.5, 4.6, .74);
  const p3 = grp(co, 'phase3', [0, 4.5, -1.15]), S3 = [anneau(2.05, .09, OR), anneau(1.55, .05, OR)];
    for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, l = i % 2 ? .62 : 1.0;
    S3.push(place(galet([[-.17, 0], [0, l], [.17, 0], [0, -.2]], {
    ep: .05, N: 16, R: 3, lisseContour: false, centre: [0, l * .3], col: (r, x, y) => r > .8 ? OR : teinteMiroir(x * 4, y * 2) }), [sin(a) * 2.1, cos(a) * 2.1, .02],
    [0, 0, -a])); if (i % 2) S3.push(place(miroir(.17, 6), [sin(a) * 1.8, cos(a) * 1.8, .04])); } piece(p3, S3, METAL);
}
export const CREER = { forgeron, mirage };

const ANIM = {
  forgeron(n, t, e, ph, cumul) {
    const b = 1 - e.vaincu, pas = t * 4.2, m = e.marche, r = sin(t * 1.25);
    n.racine.position.set(sin(t * 40) * .025 * e.charge, m * abs(sin(pas)) * .1 - e.vaincu * .5, e.coup * 1.5 - e.recul * .35 - e.touche * .4);
      n.racine.rotation.z = m * sin(pas) * .05;
    n.corps.rotation.x = .04 + r * .012 - e.recul * .24 + e.coup * .42 - e.touche * .16 + e.charge * .12 + e.vaincu * .36;
      n.corps.rotation.y = -e.recul * .35 + e.coup * .3; n.corps.position.y += r * .03 - e.vaincu * .35;
    n.tete.rotation.set(.1 + sin(t * .8) * .04 - n.corps.rotation.x * .45 + e.recul * .1 - e.vaincu * .2, sin(t * .5) * .16 * b, sin(t * .37) * .05 + e.vaincu * .12);
    n.barbe.rotation.x = sin(t * 1.25 - .6) * .05 - e.coup * .5 + e.recul * .2 - e.vaincu * .35 - .06; n.barbe.rotation.z = sin(t * .9) * .04;
    n.brasD.rotation.x = m * sin(pas) * .25 + r * .02 - e.recul * 2.5 - e.coup * 1.05 - e.charge * 2.2 + e.touche * .4 - e.vaincu * .15;
      n.brasD.rotation.z = -.05 + e.recul * .2 + e.charge * .12 - e.touche * .2; n.marteau.rotation.x += -e.recul * .55 - e.coup * .25 - e.charge * .7 - e.vaincu * 1.35;
    n.brasG.rotation.x = -m * sin(pas) * .3 - .15 + r * .03 - e.recul * .5 + e.coup * .6 - e.charge * .6 - e.touche * .8 - e.vaincu * .1;
      n.brasG.rotation.z = .08 + e.charge * .4 + e.touche * .4 + e.recul * .35;
    for (const [k, p] of [['jambeG', PI], ['jambeD', 0]]) { n[k].rotation.x = m * sin(pas + p) * .32 - e.vaincu * 1.2 - (k === 'jambeG' ? e.coup * .3 : -e.coup * .3);
      n[k].position.y -= e.vaincu * .55; n[k].position.z += e.vaincu * .55; n[k].rotation.y = e.vaincu * (k === 'jambeG' ? .3 : -.3); }
    n.tablier.rotation.x = -.05 + sin(t * 1.6) * .03 - e.coup * .3 + e.recul * .15 - e.vaincu * 1.0;
    const batt = pow(max(0, sin(t * PI * (ph > 2 ? 3.4 : ph > 1 ? 2.8 : 2))), 6) * b; n.membrane.position.z += batt * .09 + e.charge * .05 * sin(t * 50);
      n.membrane.scale.setScalar(1 + batt * .05); n.cordes.position.z = sin(t * 60) * .012 * (e.coup * 2 + e.recul + e.charge);
    n.masque.rotation.x += e.charge * .12 + e.touche * .1 - e.vaincu * .1;
    n.phase2.visible = ph > 1 && b > .02; n.phase3.visible = ph > 2 && b > .02; n.phase2.scale.set(1, b * (1 + .05 * sin(t * 11)) + .001, 1);
      const f = max(.001, b * (1 + .035 * sin(t * 9) + e.charge * .12)); n.phase3.scale.set(f, f * (1 + .03 * sin(t * 13)), 1); n.phase3.rotation.z = sin(t * 1.7) * .03;
    mimique(n, t, { ferme: max(e.touche * 1.6, e.vaincu), colere: max(e.charge, e.recul, e.coup) * .9 + (ph - 1) * .22,
      triste: max(e.vaincu, 1.35 - (ph - 1) * .45) * (1 - max(e.charge, e.recul, e.coup)) });
  },
  mirage(n, t, e, ph, cumul) {
    const b = 1 - e.vaincu, r = sin(t * 1.4);
    n.racine.position.set(sin(t * .7) * .12 * b, 0, e.coup * 1.3 - e.recul * .4 - e.touche * .5);
      n.corps.position.y += (.12 + r * .07) * b + e.charge * .2 - e.vaincu * .55;
      n.corps.rotation.set(e.marche * .12 - e.recul * .14 + e.coup * .24 - e.touche * .2 + e.vaincu * .3, sin(t * .6) * .1 * b + e.recul * -.35 + e.coup * .3,
      sin(t * .9) * .025 + e.touche * .08 + e.vaincu * .12);
    n.tete.rotation.set(-.02 + sin(t * 1.1) * .03 - n.corps.rotation.x * .5 + e.vaincu * .12 - e.charge * .12, sin(t * .55) * .18 * b - n.corps.rotation.y * .6,
      sin(t * .8) * .07 + e.touche * .15); n.turban.rotation.z = sin(t * .8 - .5) * .035 + e.touche * .1 + e.vaincu * .18;
      n.panache.rotation.x = sin(t * 1.9) * .07 - e.coup * .3; n.trainee.rotation.x = sin(t * 1.2) * .08 + e.coup * .3; n.trainee.rotation.z = sin(t * .9) * .1;
    for (const [k, s] of [['G', 1], ['D', -1]]) { const d = k === 'D' ? 1 : .55;
      n['bras' + k].rotation.x = r * .05 + sin(t * 1.4 + s) * .05 - e.recul * 1.3 * d + e.coup * .1 - e.charge * 1.35 - e.touche * .5 + e.vaincu * .75;
      n['bras' + k].rotation.y = s * (.1 + e.recul * .4 - e.coup * .75 * d - e.vaincu * .4);
      n['bras' + k].rotation.z = s * (.05 + sin(t * 1.1) * .05 + e.charge * .5 + e.touche * .35 - e.vaincu * .25);
      n['main' + k].rotation.x += sin(t * 1.7 + s) * .15 - e.recul * .5 + e.coup * .6 + e.vaincu * .5; n['main' + k].rotation.z += s * sin(t * 1.3) * .1; }
    n.sable.rotation.y = -cumul('sable', .9 + e.charge * 2.5 + ph * .2);
      n.sable.scale.set(1 + e.coup * .15, (1 + e.charge * .8 + (ph - 1) * .35) * (1 - .6 * e.vaincu), 1 + e.coup * .15);
    n.reflets.rotation.y = cumul('ref', .45 + e.charge * 1.6 + (ph - 1) * .15); n.reflets.position.y = sin(t * 1.1) * .1 - e.vaincu * 1.7 + e.charge * .2;
      const k = 1 + e.coup * .1 - e.charge * .12 + e.touche * .08; n.reflets.scale.set(k, 1, k);
    n.phase2.visible = ph > 1; n.phase2.rotation.y = -cumul('ref2', .32 + e.charge); n.phase2.position.y = sin(t * .9 + 1) * .14 - e.vaincu * 3.3;
      n.phase3.visible = ph > 2 && b > .02; n.phase3.rotation.z = t * .2; n.phase3.scale.setScalar(max(.001, b * (1 + e.charge * .12 + .015 * sin(t * 3))));
    mimique(n, t, { ferme: max(e.touche * 1.6, e.vaincu), colere: .15 + .6 * max(e.charge, e.recul, e.coup) + (ph - 1) * .15, triste: max(e.vaincu, e.touche) });
  },
};
export function animer(g, t, te, etat, id) { const n = noeuds(g); ANIM[id](n, t, elans(te, etat), g.userData.phase || 1, cumul(g, t)); fondu(g, t, etat); }
