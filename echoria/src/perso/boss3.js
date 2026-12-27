// Baron Contre-Jour, Abyssine, Algorythme et Cantor. Regardent vers +Z. Boîte à outils dans boss2.js.
import { T, C, mixe, lisse, place, surface, ruban, grp } from '../formes.js';
import { V, cloche, palier, atelier, peindre, boyau, robe, boule, anneau, tourne, plaque, mainFine, tete, oeil, poids, phases, amortir, noms, mel, plus, plier, orienter,
  membre, cligne, miroir } from './boss2.js';
const { sin, cos, PI, max, min, pow, abs, sqrt, exp, sign } = Math, TAU = 2 * PI, NOIR = C(0x000000);
// pièces de verre serties : quadrillage en losanges sur une surface f(u, v), chaque carreau d'une seule couleur
function vitrail(f, nu, nv, teinte, marge = .1, dedans = () => true) {
  const P = [], c = [], I = []; for (let j = -1; j < nv * 2; j++) for (let i = 0; i <= nu; i++) {
    const cu = (i + (j & 1 ? .5 : 0)) / nu, cv = (j + 1) / (nv * 2), a = .5 / nu * (1 - marge), b = .5 / nv * (1 - marge), k = v => max(0, min(1, v));
      if (!dedans(cu, cv)) continue; const q = teinte(i, j, cu, cv), n = P.length / 3;
    for (const [x, y] of [[0, -b], [a, 0], [0, b], [-a, 0]]) { P.push(...f(k(cu + x), k(cv + y))); c.push(q.r, q.g, q.b); } I.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(I); g.computeVertexNormals(); return g;
}
// pavillon de cuivre : tuyau courbé puis cloche ouverte vers la fin du tracé
function cuivre(pts, r, R, clair, fonce, pistons = 0) {
  const cr = new T.CatmullRomCurve3(pts.map(p => V(...p))), d = cr.getTangentAt(1), q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d), e = cr.getPointAt(1),
    L = R * 1.7, p = tourne([[r, 0], [r * 1.25, L * .35], [r * 2, L * .65], [R * .62, L * .88], [R, L], [R * 1.04, L * 1.0], [R * .95, L * .97], [R * .5, L * .8],
    [r * 1.2, L * .5], [.001, L * .42]], 22);
  peindre(p, (x, y) => y < L * .85 && Math.hypot(x) < r * 2.2 ? clair : clair); const co = p.attributes.color, po = p.attributes.position;
    for (let i = 0; i < po.count; i++) if (i % 10 > 6) mixe(fonce, C(0x3a1026), (i % 10 - 6) / 3).toArray(co.array, i * 3);
  p.applyMatrix4(new T.Matrix4().compose(e, q, V(1, 1, 1))); const G = [boyau(pts, r, clair, { K: 8, N: pts.length * 5 }), p];
    if (pistons) { const m = cr.getPointAt(.55); for (let i = 0; i < pistons; i++) { const h = cr.getPointAt(.5 + i * .07);
    G.push(peindre(tourne([[0, -.16], [r * 1.2, -.16], [r * 1.2, .12], [r * .5, .12], [r * .5, .2], [r, .2], [r, .23], [0, .23]], 10, [h.x, h.y + .02, h.z]),
    i % 2 ? fonce : clair)); } G.push(peindre(anneau(.16, r * .75, [m.x, m.y - .16, m.z], [0, PI / 2, 0], [1.5, .8, 1], 18), clair)); }
  return G;
}

export const CREER = {
  // chef de big band sans visage, ombre découpée devant sa propre lumière
  baron(g) {
    const A = atelier(g), enc = C(0x33245c), enc2 = C(0x1d1438), satin = C(0x7a2f78), or = C(0xf0b445), cuiv = C(0xb8602a), chaud = C(0xffd48a), gant = C(0xfbf3e6),
      rouge = C(0xd23a4a), corps = grp(g, 'corps', [0, 3.3, 0]), torse = grp(corps, 'torse');
    // jambes découpées, guêtres
    for (const s of [-1, 1]) { const j = grp(g, s > 0 ? 'jG' : 'jD', [s * .26, 3.35, 0]);
      A.p(j, [boyau([[0, .15, 0], [s * .1, -.8, .05], [s * .2, -1.7, .05], [s * .3, -2.6, -.02], [s * .33, -3.12, .02]], [.33, .33, .25, .24, .33], [enc, enc2],
      { K: 14, N: 14, rond: false, ez: .75, cote: [1, 0, 0] }), peindre(boule(.3, [s * .33, -3.06, .02], [1, .1, .8]), C(0x150e28)),
      peindre(boule(.2, [s * .35, -3.18, .24], [.85, .72, 1.95]), C(0x150e28)), peindre(boule(.185, [s * .34, -3.1, .06], [.95, .85, 1.15]), gant),
      ...[0, 1, 2].map(i => peindre(boule(.022, [s * .34 + s * .17, -3.12 + i * .06, .08]), rouge)),
      boyau([[s * .32, -.1, .04], [s * .43, -1.6, .05], [s * .56, -3.0, .02]], .022, satin, { K: 5 })], null, 'verni'); }
    // veste en V, épaules en pointe, basques
    const H = 2.15, lar = [.52, .47, .6, .86, 1.06, 1.1, .3], pro = [.34, .33, .38, .46, .44, .34, .2],
      devant = (x, y) => palier(pro, y / H) * sqrt(max(0, 1 - pow(x / palier(lar, y / H), 2)));
    A.p(torse, surface(48, 28, (u, v) => { const a = u * TAU, q = 1 - v; return [sin(a) * palier(lar, q), H * q + .16 * cloche(abs(sin(a)), q, 1, .86, .35, .1),
      cos(a) * palier(pro, q)]; }, (u, v) => mixe(enc2, enc, 1 - v * .8), () => 0));
    const nap = (P, Q, c, cl, e = .02, N = 16) => A.p(torse,
      surface(5, N, (u, v) => { const a = palier(P[0], v), b = palier(Q[0], v), x = a + (b - a) * u, y = palier(P[1], v) + (palier(Q[1], v) - palier(P[1], v)) * u;
      return [x, y, devant(x, y) + e + .04 * sin(u * PI)]; }, () => c, () => 0), null, cl);
    nap([[-.03, -.26, -.38, -.3], [.35, .95, 1.6, 2.08]], [[.03, .26, .38, .3], [.35, .95, 1.6, 2.08]], C(0xffe9c4), 'lueur:plastron', .0);
    for (const s of [-1, 1]) { const m = x => x.map(v => v * s), P = [m([.02, .24, .34, .24]), [.3, .92, 1.55, 2.12]],
      Q = [m([.12, .5, .78, .5]), [.36, 1.02, 1.72, 2.15]]; s > 0 ? nap(P, Q, satin, 'verni', .065) : nap(Q, P, satin, 'verni', .065);
      A.p(torse, plaque([[0, 0], [s * .2, .13], [s * .24, 0], [s * .2, -.13]], .07, { bis: .025, lisse: false }).translate(0, 2.05, .45), rouge, 'verni'); }
    A.p(torse, boule(.065, [0, 2.05, .48]), rouge, 'verni'); A.p(torse, [0, 1, 2].map(i => boule(.035, [0, 1.75 - i * .3, devant(0, 1.75 - i * .3) + .03])), enc2,
      'verni'); A.p(torse, [plaque([[0, 0], [.09, .16], [.16, .02], [.2, .14], [.24, -.02]], .02, { lisse: false }).translate(.55, 1.32, .44)], rouge, 'verni');
    A.p(torse, robe({ y0: .5, y1: -2.35, r: [.5, .62, .8, 1.05], ouvre: 1.75, plis: 5, amp: .1, vent: [0, -.75], dents: 2, dech: 1.0, c: [enc, enc2], bord: satin,
      lg: .05, s: .5, K: 60 }), null, 'tissu');
    // tête lisse, col ; la lumière coule du chapeau
    const t = grp(torse, 'tete', [0, 2.25, .02]), F = tete({ l: .45, h: .6, p: .42, c: enc2, nez: 0, creux: 0, orbite: 0, arcade: 0, pommette: 0, menton: .05, bouche: 0,
      machoire: .55, K: 40, N: 30 }); A.p(torse, tourne([[.25, 1.98], [.31, 2.1], [.27, 2.3], [.25, 2.28], [.24, 2.1]], 26, [0, 0, 0], [0, 0, 0], [1, 1, .85]), gant, 'verni');
    const ft = F.geo.translate(0, .55, 0); A.p(t, peindre(ft, (x, y, z) => mixe(enc2, C(0xff9a3c), pow(lisse(.86, 1.16, y - z * .1), 1.4))));
    const ch = grp(torse, 'chapeau', [0, 3.22, .02]);
      A.p(ch, [tourne([[.46, .0], [.5, .02], [.78, .03], [1.02, .1], [1.05, .13], [1.0, .14], [.76, .08], [.52, .08], [.5, .3], [.45, .62], [.34, .74], [.16, .7],
      [0, .64]], 40, [0, 0, 0], [0, 0, 0], [1, 1, .92])], (x, y, z) => mixe(enc, C(0x54357e), lisse(0, .8, y)), 'peint');
    A.p(ch, tourne([[.525, .09], [.535, .1], [.525, .27], [.51, .28]], 40, [0, 0, 0], [0, 0, 0], [1, 1, .92]), rouge, 'verni');
      A.p(ch, [boyau([[.5, .16, .12], [.66, .42, .02], [.68, .85, -.14], [.52, 1.2, -.3]], [.02, .09, .08, .005], [or, rouge], { ez: .2, cote: [0, 0, 1] })], null, 'peint');
    A.p(ch, tourne([[0, .03], [.3, .02], [.47, .015]], 30, [0, 0, 0], [0, 0, 0], [1, 1, .92]), chaud, 'lueur:chapeau');
      A.p(ch, [[.44, 1.15, 1.7], [.3, .7, 1.25]].map(([a, b, h]) => surface(36, 8, (u, v) => { const q = PI * (.5 + u), R = a + (b - a) * v;
      return [sin(q) * R, .02 - h * v, cos(q) * R - .12]; }, (u, v) => mixe(C(0xff9a30), NOIR, lisse(0, 1, v)).multiplyScalar(.8 * pow(sin(u * PI), .6)), () => 0)), null,
      'halo:cone');
    // gerbe qui jaillit du col quand le chapeau se lève
    const ge = grp(torse, 'gerbe', [0, 2.35, .0]); for (let i = 0; i < 11; i++) { const a = (i - 5) * .27, L = 2.0 + .5 * (i % 2) - abs(a) * .3;
      A.p(ge, peindre(plaque([[-.035, 0], [.035, 0], [.16, L], [-.16, L]], .01, { bis: 0, lisse: false }).applyMatrix4(new T.Matrix4().makeRotationZ(-a)),
      (x, y) => mixe(C(0xffc060), NOIR, pow(min(1, Math.hypot(x, y) / L), .7))), null, 'halo:gerbe'); }
    const et = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, r = i % 2 ? .2 : .52; et.push([sin(a) * r, cos(a) * r]);
      } A.p(ge, plaque(et, .12, { bis: .04, lisse: false }).translate(0, .45, .02), C(0xfff0c8), 'lueur:gerbe');
    // poursuite : grand disque de lumière derrière lui
    const po = grp(g, 'poursuite', [0, 4.3, -2.3]);
      A.p(po, [surface(56, 6, (u, v) => { const a = -u * TAU, r = 2.75 * v; return [sin(a) * r, cos(a) * r, 0]; },
      (u, v) => mixe(C(0xffb050), C(0x8a2a50), v).multiplyScalar(.75 - .15 * v), () => 0),
      surface(56, 2, (u, v) => { const a = -u * TAU, r = 2.75 + .45 * v; return [sin(a) * r, cos(a) * r, 0]; }, (u, v) => C(0xd05060).multiplyScalar(.45 * (1 - v)),
      () => 0)], null, 'halo:poursuite');
    // sections de cuivres : trompettes en couronne, trombones sur les flancs, tubas
    const c1 = grp(torse, 'cuivres1', [0, 1.5, -.35]), c2 = grp(torse, 'cuivres2', [0, 1.1, -.4]), c3 = grp(torse, 'cuivres3', [0, .6, -.45]);
    for (const s of [-1, 1]) for (const [a, L] of [[.42, 2.35], [.8, 2.5]]) A.p(c1,
      cuivre([[0, 0, -.1], [s * sin(a) * L * .35, cos(a) * L * .35, -.55], [s * sin(a) * L * .75, cos(a) * L * .75, -.5], [s * sin(a) * L, cos(a) * L, -.12]], .05, .34,
      or, cuiv, 3), null, 'metal');
    for (const s of [-1, 1]) for (const [a, L] of [[1.12, 2.45], [1.5, 2.35], [1.88, 2.15]]) {
      A.p(c2, cuivre([[0, 0, -.1], [s * sin(a) * L * .3, cos(a) * L * .3 + .1, -.65], [s * sin(a) * L * .75, cos(a) * L * .75, -.55], [s * sin(a) * L, cos(a) * L, -.0]],
      .055, .36, C(0xe8963c), cuiv, 0), null, 'metal');
      A.p(c2, boyau([[s * sin(a) * .6, cos(a) * .6 + .12, -.62], [s * sin(a) * 1.9, cos(a) * 1.9 + .2, -.78], [s * sin(a) * 2.0, cos(a) * 2.0 + .02, -.76],
      [s * sin(a) * .7, cos(a) * .7 - .06, -.6]], .032, or, { K: 6, N: 20 }), null, 'metal'); }
    for (const s of [-1, 1]) A.p(c3, [...cuivre([[0, .1, -.1], [s * .8, -.7, -.7], [s * 1.75, -.5, -.8], [s * 1.95, .4, -.65], [s * 1.95, .85, -.2]], .11, .72, or, cuiv,
      0), ...cuivre([[0, .9, -.2], [s * .5, 1.9, -.9], [s * .75, 2.6, -.75], [s * .72, 2.9, -.3]], .07, .42, C(0xe8963c), cuiv, 0)], null, 'metal');
    // bras, gants blancs, pied de micro en guise de canne
    g.userData.bras = []; for (const s of [1, -1]) {
      const m = membre(torse, s > 0 ? 'bG' : 'bD', [s * .98, 1.88, 0], 1.32, 1.28); g.userData.bras.push(m);
      A.p(m.bras, boyau([[0, .08, 0], [0, -.25, 0], [0, -.85, 0], [0, -1.32, 0]], [.26, .27, .2, .18], [enc, enc, enc2], { K: 14, N: 10 }));
        A.p(m.avant, [boyau([[0, .02, 0], [0, -.5, 0], [0, -1.0, 0]], [.18, .2, .21], [enc2, enc], { K: 14, N: 8 }),
        peindre(tourne([[.16, -.95], [.2, -.96], [.215, -1.16], [.15, -1.17]], 20), gant), peindre(boule(.04, [s * .2, -1.06, .06]), or)]);
      const gn = mainFine({ courbe: s > 0 ? [.3, .38, .45, .55] : [.85, .95, .95, .9], pouce: s > 0 ? .3 : .85, ecart: 1.1, gros: 1.22, c: gant, ombre: C(0xb9a6cc),
        gauche: s > 0 }); A.p(m.main, place(gn, [0, 0, 0], [0, 0, 0], .86));
        A.p(m.main, [-1, 0, 1].map(i => boyau([[i * .055, .065, .16], [i * .065, .065, .34]], .009, C(0x8a76a8), { K: 5, N: 3 })), null, 'peint');
      if (s < 0) { const M = new T.Matrix4().makeRotationZ(-PI / 2).setPosition(0, -.12, .38);
        A.p(m.main, [tourne([[0, -3.0], [.5, -3.0], [.5, -2.95], [.12, -2.88], [.035, -2.7], [.035, .45], [.06, .47], [.06, .55], [0, .56]], 20),
        ...[-.6, -1.7].map(y => anneau(.045, .025, [0, y, 0], [PI / 2, 0, 0], 1, 12))].map(q => q.applyMatrix4(M)), enc, 'metal');
        A.p(m.main, [boule(.25, [0, .82, 0], [.85, 1.25, .75])].map(q => q.applyMatrix4(M)), C(0x4a3a78), 'metal');
          A.p(m.main, [...[-.2, -.1, 0, .1, .2].map(x => anneau(.255, .018, [x, .82, 0], [0, PI / 2, 0], [.75 * sqrt(1 - x * x * 12), 1.25 * sqrt(1 - x * x * 12), 1],
          24)), anneau(.255, .035, [0, .82, 0], [PI / 2, 0, 0], [.87, .78, 1], 24)].map(q => q.applyMatrix4(M)), or, 'metal'); }
    }
    A.fini();
  },
  // diva des abysses : ombrelle de méduse, chevelure d'anémones, clavier de corail en éventail
  abyssine(g) {
    const A = atelier(g), peau = C(0xb9ece2), omb = C(0x4f8fb0), corail = C(0xff7f86), corail2 = C(0xd1467e), violet = C(0x6d47b8), nuit = C(0x2b3a8c),
      aqua = C(0x35b3c4), nacre = C(0xfff0e2), or = C(0xffd982), corps = grp(g, 'corps', [0, 3.35, 0]), torse = grp(corps, 'torse'), jupe = grp(corps, 'jupe');
    // ombrelle : côtes, pois lumineux, volants
    const rO = [.42, .95, 1.5, 1.86, 2.0, 1.92, 1.72], yO = [.2, .1, -.22, -.7, -1.22, -1.6, -1.72],
      omv = (a, v, e = 0) => { const R = (palier(rO, v) + e) * (1 + .035 * cos(a * 16) * v); return [sin(a) * R, palier(yO, v) - .07 * cos(a * 16) * pow(v, 4), cos(a) * R]; };
    A.p(jupe, [surface(128, 22, (u, v) => omv(u * TAU, v), (u, v) => palier([nuit, violet, violet, C(0x9a62d6), corail, C(0xffc0b0)],
      v).multiplyScalar(1 + .16 * cos(u * TAU * 16)), (u, v) => .5 * v * v * v, (u, v) => [C(0xffe0c0), v > .97 ? 1 : 0]),
      surface(96, 10, (u, v) => { const a = u * TAU, R = palier([.4, .8, 1.12, 1.3], v) * (1 + .09 * v * sin(a * 12));
        return [sin(a) * R, .26 - .55 * v * v - .06 * v * cos(a * 12), cos(a) * R]; }, (u, v) => palier([aqua, C(0x59d0cc), C(0xc8fff0)], v), (u, v) => .3 * v * v)],
        null, 'tissu');
    for (let k = 0; k < 3; k++) for (let i = 0; i < 16; i++) { const a = (i + (k % 2 ? .5 : 0)) / 16 * TAU, p = omv(a, .5 + k * .15, .015);
      A.p(jupe, boule(.075 - k * .012, p, [1, 1, .5], [0, a, 0], 8), k % 2 ? C(0xffc88a) : C(0x8affea), 'lueur:pois'); }
    // bras de la méduse : rubans plissés au centre, filaments au bord
    const L = [], K = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, r = .55 + .3 * (i % 2);
      K.push(ruban([[sin(a) * .5, -.6, cos(a) * .5], [sin(a + .3) * r, -1.7, cos(a + .3) * r], [sin(a - .1) * r * 1.5, -2.5, cos(a - .1) * r * 1.5],
      [sin(a + .3) * r * 1.9, -3.3, cos(a + .3) * r * 1.9]], .62, corail, C(0xffd9cc), i)); }
    for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * TAU, q = sin(i * 2.6), R = 1.72;
      L.push(boyau([[sin(a) * R, -1.62, cos(a) * R], [sin(a + .1 * q) * (R + .12), -2.2, cos(a + .1 * q) * (R + .12)],
      [sin(a + .2 * q) * (R - .1), -2.75, cos(a + .2 * q) * (R - .1)], [sin(a + .35 * q) * (R + .3), -3.2 - .1 * q, cos(a + .35 * q) * (R + .3)]],
      [.07, .055, .04, .035, .055], [violet, aqua, C(0xa8fff0)], { K: 7, N: 14, onde: .7 })); } A.p(jupe, [...L, ...K], null, 'tissu');
    // buste, corsage d'écailles
    const H = 1.75, lar = [.52, .42, .33, .38, .52, .55, .5, .2], pro = [.42, .33, .26, .3, .36, .33, .26, .17];
      A.p(torse, surface(44, 40, (u, v) => { const a = u * TAU, q = 1 - v, x = sin(a) * palier(lar, q), av = max(0, cos(a));
      return [x, H * q, cos(a) * palier(pro, q) + av * .15 * (cloche(abs(x), q, .2, .6, .17, .1))]; },
      (u, v) => { const q = 1 - v, a = u * TAU, bo = .665 + .06 * cos(a * 2 + PI) + .05 * abs(cos(a)); const e = abs((q * 22 + (Math.floor(u * 26) % 2) * .5) % 1 - .5);
      return q < bo ? mixe(corail2, corail, q * 1.1 + e * .3) : mixe(peau, omb, .12); }, () => 0), null, 'tissu');
    A.p(torse, boyau([...Array(25)].map((_, i) => { const a = i / 24 * TAU, q = .665 + .06 * cos(a * 2 + PI) + .05 * abs(cos(a)), x = sin(a) * (palier(lar, q) + .015),
      av = max(0, cos(a)); return [x, H * q, cos(a) * (palier(pro, q) + .015) + av * .15 * cloche(abs(x), q, .2, .6, .17, .1)]; }), .032, or,
      { K: 6, N: 72, rond: false }), null, 'verni');
    A.p(torse, [boyau([[0, 1.62, -.02], [0, 1.85, 0], [0, 2.12, .03]], [.16, .115, .12], [peau, peau], { K: 14, N: 8 })]); const cq = [];
      for (let i = 0; i < 13; i++) { const a = -1.95 + 3.9 * i / 12, L = .75 + .28 * cos(a);
      cq.push(boyau([[sin(a) * .3, 1.52 + .1 * cos(a), -.15 - .05 * cos(a)], [sin(a) * .62, 1.62 + .36 * cos(a), -.32],
      [sin(a) * L * 1.12, 1.68 + L * .85 * cos(a), -.3]], [.05, .12, .085], [corail, nacre, nacre], { K: 7, N: 8, ez: .4, cote: [cos(a), -sin(a), 0] }));
      } A.p(torse, cq, null, 'verni');
    A.p(torse, [-3, -2, -1, 0, 1, 2, 3].map(i => boule(i ? .042 : .075, [i * .085, 1.52 + abs(i) * .045 - (i ? 0 : .06), .31 - abs(i) * .02])), nacre, 'verni');
    // visage de diva
    const t = grp(torse, 'tete', [0, 2.1, .04]), tt = [0, .45, .04], at = x => [x].flat().map(q => q.translate(...tt)),
      F = tete({ l: .44, h: .56, p: .46, c: peau, ombre: C(0x7a7fd0), rose: corail, nez: .24, nezL: .85, creux: .02, pommette: .05, machoire: .5, menton: .09,
      orbite: .13, arcade: .03, bouche: .05 }); A.p(t, at(F.geo));
    for (const s of [-1, 1]) { const O = { iris: C(0xffb03a), blanc: C(0xf4fbff), peau: C(0x9a6fd0), cil: C(0x2a1a4a), r: .155, y: .05, x: .39, ouvre: .7, bas: .55,
      triste: -.16, enfonce: .74, grand: .82 }, hb = oeil(F, s, { ...O, part: 'haut' }); A.p(t, at(oeil(F, s, { ...O, part: 'globe' })));
      const pu = grp(t, s > 0 ? 'paupG' : 'paupD', plus(hb.centre, tt)); A.p(pu, hb);
        A.p(pu, [0, 1, 2].map(i => boyau([[s * (.1 + i * .03), .055 - i * .005, .12 - i * .035], [s * (.17 + i * .035), .085 + i * .0, .13 - i * .04],
        [s * (.215 + i * .045), .15 + i * -.01, .12 - i * .05]], [.012, .01, .002], C(0x2a1a4a), { K: 5, N: 6 })));
      A.p(t, at([F.trait([[s * .16, .33], [s * .34, .45], [s * .56, .42], [s * .72, .28]], [.012, .02, .014, .003], violet, { haut: .01 }),
        ...[0, 1, 2].map(i => peindre(boule(.018 - i * .003, F.pt(s * (.56 + i * .09), -.1 - i * .015, .004)), or)),
        boyau([[s * .42, .1, .02], [s * .6, .22, -.06], [s * .74, .34, -.16]], [.05, .1, .01], [peau, aqua], { ez: .3, cote: [0, 1, .3] }),
        peindre(boule(.05, [s * .47, -.2, .02], [1, 1.4, 1]), nacre)])); }
    const bo = grp(t, 'bouche', plus(F.pt(0, -.53, -.018), tt)), lev = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * TAU;
      lev.push([sin(a) * .105, cos(a) * .06 - (abs(sin(a)) < .2 && cos(a) > 0 ? .008 : 0), -.045 * pow(sin(a), 2)]);
      } A.p(bo, [boyau(lev, [.022, .014, .03, .014, .022], corail2, { K: 7, N: 28, rond: false }), peindre(boule(.09, [0, 0, -.012], [1.1, .62, .25]), C(0x4a1238))]);
    // anémones
    const ch = grp(t, 'cheveux', tt); A.p(ch, surface(36, 12, (u, v) => { const a = (u - .5) * TAU, b = v * 1.85 * (1 - .47 * pow(max(0, cos(a)), 1.4));
      return [sin(a) * sin(b) * .49, cos(b) * .62, -.02 + cos(a) * sin(b) * .52]; }, () => corail2, () => 0), null, 'tissu');
    for (let i = 0; i < 34; i++) { // grandes anémones : elles ondulent et retombent au bout
      const q = i / 33, b = .15 + 1.8 * sqrt(q), a = i * 2.4, av = cos(a) * sin(b); if (av > .5 && b > .8) continue; const d = [sin(a) * sin(b), cos(b), av],
        L = .95 + .35 * sin(i * 1.7) + .45 * q, tw = .5 * sin(i * 3.1);
      const p = (r, h, k) => [d[0] * r + tw * h * d[2] + .16 * k * sin(i * 2.2), d[1] * r + h * .5 - .5 * q * h * h, d[2] * r - tw * h * d[0] - h * .2 + .14 * k * cos(i * 1.4)];
      A.p(ch, boyau([p(.44, 0, 0), p(.44 + L * .26, .25, 1), p(.44 + L * .52, .6, -.7), p(.44 + L * .78, .8, .9), p(.44 + L * .9, 1.15, 1.6)], [.09, .11, .085, .062, .1],
        [corail2, corail, C(0xff9f9a), C(0xffe9a0)], { K: 8, N: 15, onde: .55 }), null, 'tissu');
    }
    for (let i = 0; i < 13; i++) { const q = (i - 6) / 6, a = q * 1.55, y = .47 - .42 * q * q, R = sqrt(max(.05, 1 - y * y)); // petites pousses qui ourlent le front
      A.p(ch, boyau([[sin(a) * .44 * R, y * .62, cos(a) * .47 * R - .02], [sin(a) * .55 * R + q * .05, y * .62 + .16, cos(a) * .56 * R],
        [sin(a) * .6 * R + q * .16, y * .62 + .27 + .06 * sin(i * 4), cos(a) * .52 * R]], [.075, .075, .06], [corail2, corail, C(0xffd9a0)], { K: 8, N: 6, onde: .1 }),
        null, 'tissu'); }
    // lanterne d'abysse
    const la = grp(t, 'lanterne', plus(tt, [0, .5, .28]));
      A.p(la, [boyau([[0, 0, 0], [0, .55, .1], [0, .95, .55], [0, .72, 1.02]], [.04, .03, .022, .02], [corail2, violet], { K: 7, N: 18 }),
      ...[0, 1, 2, 3, 4].map(i => { const a = i / 5 * TAU;
      return boyau([[0, .74, 1.02], [sin(a) * .15, .62, 1.02 + cos(a) * .15], [sin(a) * .12, .42, 1.02 + cos(a) * .12]], [.015, .022, .006], violet, { K: 5, N: 7 });
      })]); A.p(la, boule(.115, [0, .55, 1.02]), C(0xfff2b0), 'lueur:lanterne');
      A.p(la, surface(36, 8, (u, v) => { const a = -u * TAU, R = .95 * v; return [sin(a) * R, .55 + cos(a) * R, 1.02]; },
      (u, v) => C(0x9adfa8).multiplyScalar(.5 * pow(1 - v, 2)), () => 0), null, 'halo:lanterne');
    // éventail-clavier : cinq pans de trois touches
    const ev = grp(torse, 'eventail', [0, .9, -.55]); for (let k = 0; k < 5; k++) { const pa = grp(ev, 'pan' + k, [0, 0, k * .05]);
      for (let i = 0; i < 3; i++) { const a = (i - 1) * .21, M = new T.Matrix4().makeRotationZ(-a), w = r => r * .21 * .47;
      A.p(pa, peindre(plaque([[-w(.85), .85], [w(.85), .85], [w(2.62), 2.62], [0, 2.72], [-w(2.62), 2.62]], .06, { bis: .022, lisse: false }),
      (x, y) => mixe(C(0xffb9b0), nacre, lisse(.9, 1.6, y))).applyMatrix4(M), null, 'verni');
        if ((k * 3 + i) % 7 !== 2 && (k * 3 + i) % 7 !== 6 && i < 2) A.p(pa,
          peindre(plaque([[-.06, .95], [.06, .95], [.1, 1.9], [-.1, 1.9]], .2, { bis: .02, lisse: false }),
          C(0x2d2360)).applyMatrix4(new T.Matrix4().makeRotationZ(-a - .105)), null, 'verni');
        const br = [[[0, 2.66, 0], [.03, 2.95, .03], [-.04, 3.2, 0]], [[.02, 2.86, .02], [.16, 3.02, .03], [.17, 3.2, .06]],
          [[0, 2.8, 0], [-.15, 2.95, -.02], [-.2, 3.08, .03]]];
          A.p(pa, br.map((P, j) => boyau(P, [.05, .038, j ? .045 : .055], [corail2, corail, C(0xffb0a0)], { K: 6, N: 7 })).map(q => q.applyMatrix4(M)), null, 'verni'); } }
    A.p(ev, [tourne([[0, 0], [.2, .02], [.42, .14], [.4, .18], [0, .1]], 20, [0, .1, .28], [PI / 2, 0, 0])], corail2, 'verni');
    // bras longs, nageoires d'avant-bras
    g.userData.bras = []; for (const s of [1, -1]) { const m = membre(torse, s > 0 ? 'bG' : 'bD', [s * .5, 1.42, 0], 1.12, 1.08); g.userData.bras.push(m);
      A.p(m.bras, boyau([[0, .03, 0], [0, -.3, 0], [0, -.75, 0], [0, -1.12, 0]], [.125, .125, .098, .085], [peau, peau], { K: 12, N: 10 }));
      A.p(m.avant, [boyau([[0, .02, 0], [0, -.35, 0], [0, -.75, 0], [0, -1.05, 0]], [.088, .105, .085, .062], [peau, aqua, nuit], { K: 12, N: 10 }),
        surface(5, 18, (u, v) => { const e = u * (.42 * sin(pow(v, .8) * PI) + .02); return [.03 * sin(v * 22) * u, -.12 - .85 * v + .22 * u, -.07 - e]; },
        (u, v) => mixe(violet, corail, u), () => 0), peindre(anneau(.075, .022, [0, -.98, 0], [PI / 2, 0, 0], 1, 16), or)]);
      A.p(m.main, place(mainFine({ courbe: [.2, .3, .36, .42], pouce: .25, ecart: 1.35, gros: .82, c: nuit.clone().lerp(aqua, .35), ombre: nuit, ongle: corail,
        gauche: s > 0 }), [0, 0, 0], [0, 0, 0], .66)); }
    A.fini();
  },
  // machine au tempo parfait ; cassée, elle laisse voir un petit cœur maladroit
  algorythme(g) {
    const A = atelier(g), blanc = C(0xeff1fa), gris = C(0xaab4d8), nuit = C(0x232a66), nuit2 = C(0x161a45), cyan = C(0x45e6f2), rose = C(0xff5fa8), jaune = C(0xffd45e),
      corps = grp(g, 'corps', [0, 0, 0]), torse = grp(corps, 'torse', [0, 2.75, 0]);
    // socle : platine de disque posée au sol, cône de lumière
    A.p(g, [tourne([[0, .0], [1.35, 0], [1.4, .06], [1.32, .14], [.3, .15], [.28, .2], [0, .2]], 44)], (x, y) => { const r = y > .13 ? 1 : 0; return r ? nuit2 : gris; },
      'verni'); A.p(g, [.55, .75, .95, 1.15].map(r => anneau(r, .012, [0, .15, 0], [PI / 2, 0, 0], 1, 44)), nuit, 'verni');
      A.p(g, anneau(1.38, .025, [0, .08, 0], [PI / 2, 0, 0], 1, 44), cyan, 'lueur:joints');
      A.p(g, peindre(tourne([[.25, .2], [.55, 1.35]], 32), (x, y) => mixe(C(0x2a9ab0), NOIR, y / 1.4)), null, 'halo:cone');
    // toupie de disques empilés
    const to = grp(corps, 'toupie', [0, 0, 0]);
      A.p(to, [[.2, .75], [.42, 1.15], [.62, 1.55], [.74, 1.95],
      [.6, 2.35]].map(([r, y], i) => peindre(tourne([[0, y - .12], [r * .75, y - .12], [r, y - .04], [r, y + .05], [r * .8, y + .12], [0, y + .12]], 30),
      i % 2 ? nuit : blanc)), null, 'verni'); A.p(to, [[.21, .75], [.63, 1.55], [.61, 2.35]].map(([r, y]) => anneau(r, .022, [0, y, 0], [PI / 2, 0, 0], 1, 30)), cyan,
      'lueur:joints'); A.p(to, tourne([[0, .38], [.05, .45], [.12, .62], [0, .66]], 16), rose, 'verni');
      A.p(to, [0, 1, 2, 3].map(i => boule(.05, [sin(i * PI / 2) * .72, 1.95, cos(i * PI / 2) * .72])), rose, 'verni');
    // buste de céramique, hublot
    const pr = [[.3, -.15], [.42, 0], [.72, .45], [.86, .95], [.78, 1.35], [.5, 1.62], [.26, 1.72], [.24, 1.95]];
      A.p(torse, peindre(tourne(new T.CatmullRomCurve3(pr.map(p => V(p[0], p[1], 0))).getPoints(26).map(p => [p.x, p.y]), 44, [0, 0, 0], [0, 0, 0], [1, 1, .82]),
      (x, y, z) => mixe(blanc, abs(x) > .62 ? cyan : gris, abs(x) > .66 ? .8 : lisse(.5, -.1, y) * .7)), null, 'verni');
    A.p(torse, [.1, .28].map(y => anneau(.31 + y * .02, .045, [0, 1.62 + y, 0], [PI / 2, 0, 0], [1, .9, 1], 26)), nuit, 'verni'); const hz = .66;
      A.p(torse, plaque([...Array(20)].map((_, i) => [sin(i / 20 * TAU) * .43, cos(i / 20 * TAU) * .43]), .05, { bis: 0 }).translate(0, .88, hz + .055), nuit2, 'peint');
      A.p(torse, anneau(.47, .06, [0, .88, hz + .04], [0, 0, 0], 1, 36), gris, 'verni');
      A.p(torse, anneau(.47, .02, [0, .88, hz + .1], [0, 0, 0], 1, 36), cyan, 'lueur:joints');
    for (const s of [1, -1]) { const p = grp(torse, s > 0 ? 'porteG' : 'porteD', [s * .43, .88, hz + .05]); const D = [];
      for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; D.push([s * sin(a) * .42, cos(a) * .42]);
      } A.p(p, plaque(D, .04, { bis: .012, lisse: false }).translate(-s * .43, 0, .02), blanc, 'verni');
      A.p(p, [...Array(5)].map((_, i) => place(new T.BoxGeometry(.03, .09, .02), [-s * .43 + s * sin(.35 + i * .6) * .33, cos(.35 + i * .6) * .33, .06],
      [0, 0, -s * (.35 + i * .6)])), nuit, 'verni'); }
    const ai = grp(torse, 'aiguille', [0, .88, hz + .13]);
      A.p(ai, [plaque([[-.022, -.06], [.022, -.06], [.008, .29], [-.008, .29]], .015, { bis: .005, lisse: false }), boule(.04, [0, 0, .01])], rose, 'verni');
    // le petit cœur, cousu de travers
    const co = grp(torse, 'coeur', [0, .86, hz + .04]), hp = [[0, -.24], [.14, -.1], [.245, .06], [.2, .19], [.09, .2], [.005, .1], [-.08, .16], [-.19, .15], [-.22, .02],
      [-.12, -.12]]; A.p(co, peindre(plaque(hp, .1, { bis: .045 }), (x, y) => mixe(C(0xff5a78), C(0xffa08a), lisse(-.1, .25, y - x * .5))), null, 'peint:coeur');
      A.p(co, [boule(.022, [-.075, .03, .105]), boule(.022, [.07, .045, .105]), boyau([[-.045, -.035, .1], [0, -.06, .105], [.05, -.03, .1]], .009, nuit2, { K: 5 }),
      boyau([[.1, .17, .095], [.17, .06, .095]], .008, nuit2, { K: 4 }),
      ...[0, 1, 2].map(i => boyau([[.1 + i * .02, .1 + .035 * (1 - i), .1], [.16 + i * .016, .135 + .035 * (1 - i), .095]], .007, nuit2, { K: 4 }))], nuit2,
      'peint:coeur'); A.p(co, place(new T.BoxGeometry(.15, .055, .012), [-.13, .09, .1], [0, 0, .5]), C(0xffe6b0), 'peint:coeur');
    // tête : boule d'écrans
    const t = grp(torse, 'tete', [0, 2.75, 0]), R = .92, dir = (a, b, r = R) => [sin(a) * cos(b) * r, sin(b) * r, cos(a) * cos(b) * r];
      const ecr = (a, b, w, h, e, c, cl, gr = t) => A.p(gr, surface(5, 4, (u, v) => dir(a + (u - .5) * w, b + (.5 - v) * h, R + e), () => c, () => 0), null, cl);
    A.p(t, boule(R * .97, [0, 0, 0], 1, [0, 0, 0], 40), nuit2, 'verni'); g.userData.ecrans = [];
    for (let j = -3; j <= 3; j++) { const b = j * .37, n = max(4, Math.round(16 * cos(b)));
      for (let i = 0; i < n; i++) { const a = (i + (j & 1 ? .5 : 0)) / n * TAU, av = cos(a) * cos(b);
      ecr(a, b, TAU / n * .88, .325, .012, av > .5 && abs(j) < 3 ? nuit2.clone().lerp(nuit, .35) : mixe(blanc, [gris, cyan, blanc, nuit][(i * 7 + j * 3 + 21) % 4],
      (i * 5 + j + 9) % 3 ? .15 : .6), 'verni'); } }
    for (const s of [1, -1]) { const o = grp(t, s > 0 ? 'oeilG' : 'oeilD', [0, 0, 0], [-.12, s * .36, 0]);
      const f = (w, h, e, c) => surface(12, 10, (u, v) => { const x = u * 2 - 1, y = 1 - v * 2, k = pow(pow(abs(x), 4) + pow(abs(y), 4), .25) || 1,
      m = max(abs(x), abs(y)) / k; return dir(x * m * w, y * m * h, R + e); }, () => c, () => 0); A.p(o, f(.17, .27, .04, C(0xffffff)), null, 'lueur:visage');
      A.p(o, [place(f(.05, .07, .055, C(0xffffff).multiplyScalar(2.2)), [0, 0, 0], [-.12, .06, 0])], null, 'lueur:visage'); }
    // coque brisée : quatre éclats qui s'écartent, fêlures
    const cas = grp(t, 'eclats'); for (const [a, b, w, h] of [[.85, .75, .5, .42], [.35, 1.0, .5, .3], [-.95, .55, .4, .4], [1.35, .2, .4, .35]]) A.p(cas,
      surface(4, 4, (u, v) => dir(a + (u - .5) * w * (1 - .4 * v), b + (.5 - v) * h, R + .05), () => blanc, () => 0), null, 'verni'); const fe = grp(t, 'felure');
      A.p(fe, [[[.15, .95], [.32, .72], [.2, .5], [.5, .32], [.42, .12]], [[.32, .72], [.62, .66], [.8, .45]],
      [[.5, .32], [.8, .2], [.95, -.05]]].map(P => boyau(P.map(([a, b]) => dir(a, b, R + .03)), [.02, .03, .02, .008], C(0xffc86a), { K: 5, N: 12, tension: 0 })), null,
      'lueur:felure');
    // casque d'écoute
    A.p(t, boyau([...Array(13)].map((_, i) => { const a = -1.5 + i * .25; return [sin(a) * 1.1, cos(a) * 1.1, 0]; }), .075, blanc,
      { K: 9, N: 30, cote: [0, 0, 1], ex: 1.7 }), null, 'verni');
      for (const s of [-1, 1]) { A.p(t, [peindre(tourne([[0, 0], [.42, 0], [.46, .08], [.42, .22], [.2, .27], [0, .27]], 28, [s * .86, 0, 0], [0, 0, -s * PI / 2]), rose),
      peindre(tourne([[0, .28], [.24, .27], [.2, .33], [0, .34]], 22, [s * .86, 0, 0], [0, 0, -s * PI / 2]), blanc)], null, 'verni');
      A.p(t, anneau(.31, .025, [s * 1.12, 0, 0], [0, PI / 2, 0], 1, 26), cyan, 'lueur:joints'); }
    A.p(t, boyau([[-.95, -.2, .1], [-1.05, -.55, .5], [-.55, -.72, .82]], [.035, .03, .03], gris, { K: 6 }), null, 'verni');
      A.p(t, boule(.08, [-.52, -.73, .84], [1.3, 1, 1]), nuit, 'verni');
    // barres animées : bouche et trois anneaux d'égaliseur
    const inst = (gr, n, geo, nom, cou, cle) => { const m = new T.InstancedMesh(geo, A.mats[cle] ??= new T.MeshBasicMaterial(), n); m.name = nom; m.frustumCulled = false;
      for (let i = 0; i < n; i++) m.setColorAt(i, cou(i / n)); gr.add(m); return m; };
    inst(t, 9, new T.BoxGeometry(.05, 1, .03), 'bouche', () => C(0xffffff), 'barres:bouche');
    [[1.62, 3.05], [2.05, 2.55], [1.4, 6.5]].forEach(([r, y], k) => { const a = grp(corps, 'anneau' + k, [0, y, 0]);
      A.p(a, peindre(tourne([[r - .07, -.05], [r + .07, -.05], [r + .09, 0], [r + .07, .05], [r - .07, .05], [r - .09, 0], [r - .07, -.05]], 64), k === 1 ? nuit : blanc),
      null, 'verni'); inst(a, 40, new T.BoxGeometry(.13, 1, .05), 'barres' + k, q => { const z = abs(q * 2 - 1);
      return mixe(cyan, k === 1 ? rose : C(0x8a7bff), z * 1.2).multiplyScalar(1.15); }, 'barres:anneaux'); });
    // mains flottantes, manchettes
    for (const s of [1, -1]) { const m = grp(corps, s > 0 ? 'mainG' : 'mainD');
      A.p(m, place(mainFine({ courbe: s > 0 ? [.28, .35, .4, .5] : [.12, .3, .42, .5], pouce: .35, ecart: 1.25, gros: 1.3, c: blanc, ombre: gris, ongle: cyan,
      gauche: s > 0 }), [0, 0, 0], [0, 0, 0], 1.12), null, 'verni');
      A.p(m, [peindre(tourne([[0, 0], [.2, 0], [.3, .1], [.27, .34], [.18, .42], [0, .42]], 24, [0, 0, -.16], [-PI / 2, 0, 0]), nuit),
      peindre(boule(.09, [0, .085, .3], [1, .5, 1]), rose)], null, 'verni'); A.p(m, anneau(.3, .024, [0, 0, -.26], [0, 0, 0], 1, 26), cyan, 'lueur:joints'); }
    A.fini();
  },
  // chantre d'os et de vitraux : tuyaux d'orgue pour cage thoracique, rosace dans le dos
  cantor(g) {
    const A = atelier(g), os = C(0xf4e8cc), os2 = C(0xb99a86), card = C(0x7d3bb0), card2 = C(0x4a2180), card3 = C(0x2c1458), or = C(0xefb94a), etain = C(0xcfd6ee),
      nuit = C(0x20123f), cire = C(0xfff2d8), corps = grp(g, 'corps', [0, 3.4, 0]), torse = grp(corps, 'torse'), jupe = grp(g, 'jupe');
    const VERRES = [0xff4f6d, 0xffb13d, 0x35c6e8, 0x5a6cff, 0x4fd68c, 0xe05ad0, 0xffe27a].map(C),
      verre = (i, j, u, v) => { const B = [[1, 6, 0], [0, 5, 1], [5, 3, 0], [3, 2, 5], [2, 3, 4]][min(4, Math.floor(v * 5))]; return VERRES[B[abs(i * 2 + j) % 3]]; };
    // robe cardinalice ouverte sur un pan de vitraux
    A.p(jupe, [robe({ y0: 3.72, y1: .0, r: [.5, .78, .98, 1.35, 2.0], plis: 9, amp: .13, ouvre: [.42, .62], vent: [.1, -.9], c: [card, card, card2, card3], bord: or,
      lg: .045, s: 2, N: 20 }), robe({ y0: 3.7, y1: .02, r: [.44, .7, .88, 1.2, 1.8], plis: 9, amp: .06, vent: [.1, -.6], c: [nuit, card3], s: 2, N: 12, K: 80 })], null,
      'tissu');
    const pan = (u, v) => { const a = (u - .5) * (.85 + .55 * v), R = palier([.5, .77, .96, 1.32, 1.92], v) + .02; return [sin(a) * R, 3.62 - 3.5 * v, cos(a) * R]; };
      A.p(jupe, vitrail(pan, 5, 9, verre, .14), null, 'lueur:vitrail');
    for (const s of [-1, 1]) A.p(jupe, surface(4, 24, (u, v) => { const a = s * (.44 + .2 * v + (u - .5) * .16), R = palier([.5, .78, .98, 1.35, 2.0], v) + .1;
      return [sin(a) * R, 3.72 - 3.35 * v, cos(a) * R]; }, () => or, (u, v) => .4 * v * v, (u, v) => [card2, abs((v * 9) % 1 - .5) < .12 && abs(u - .5) < .3 ? 1 : 0]),
      null, 'tissu');
    // buste : dos sombre, tuyaux d'orgue devant, colonne
    A.p(torse, surface(36, 16, (u, v) => { const a = u * TAU, q = 1 - v;
      return [sin(a) * palier([.44, .42, .56, .72, .62, .2], q), 1.95 * q, cos(a) * palier([.3, .28, .32, .34, .28, .14], q) - .08]; }, () => nuit, () => 0));
    for (let i = -4; i <= 4; i++) { const h = 1.72 - abs(i) * .17, y0 = .12 + abs(i) * .05, x = i * .135, z = .38 - i * i * .014, r0 = .062;
      A.p(torse, tourne([[.012, y0 - .02], [r0 * .7, y0 + .1], [r0, y0 + .16], [r0, h - .05], [r0 * 1.2, h - .04], [r0 * 1.2, h], [r0 * .7, h], [r0 * .7, h - .12]], 14,
      [x, 0, z]), i % 2 ? or : etain, 'metal'); A.p(torse, [boule(.04, [x, y0 + .27, z + r0 * .85], [1, .75, .5], [0, 0, 0], 8)], nuit, 'metal'); }
    for (const [y, w] of [[.62, .7], [1.12, .74]]) A.p(torse,
      boyau([[-w * .92, y + .1, .1], [-w * .55, y, .4], [0, y - .04, .5], [w * .55, y, .4], [w * .92, y + .1, .1]], [.03, .05, .06, .05, .03], os, { K: 8, N: 18 }), null,
      'peint');
    A.p(torse, [0, 1, 2, 3, 4].map(i => boule(.12, [0, 1.75 + i * .13, .02 + i * .01], [1.15, .5, 1], [0, 0, 0], 12)), os, 'peint');
      for (const s of [-1, 1]) A.p(torse, boyau([[s * .08, 1.72, .28], [s * .4, 1.8, .3], [s * .8, 1.82, .1]], [.06, .045, .07], os, { K: 8 }), null, 'peint');
    A.p(torse, robe({ y0: 2.0, y1: .82, r: [.34, .84, 1.08, 1.16], plis: 9, amp: .06, ouvre: .82, vent: [0, -.2], c: [C(0x9a52cc), card, card2], bord: or, lg: .07, s: 1,
      z: .8, K: 80, N: 12, onde: .3 }), null, 'tissu');
    A.p(torse, surface(70, 6, (u, v) => { const a = .5 + u * 2 * (PI - .5), arr = (1 - cos(a)) / 2, R = .36 + .5 * v;
      return [sin(a) * R, 1.88 + v * (.2 + .75 * arr) + .04 * v * sin(a * 11), cos(a) * R * .85 - .05]; }, (u, v) => mixe(card2, C(0xb06ae0), v), () => 0,
      (u, v) => [or, v > .93 ? 1 : 0]), null, 'tissu');
    // crâne sculpté, dents en touches d'orgue
    const t = grp(torse, 'tete', [0, 2.3, .06]), tt = [0, .52, .04], at = x => [x].flat().map(q => q.translate(...tt)),
      F = tete({ l: .5, h: .62, p: .5, c: os, ombre: C(0x7a4a72), rose: os, nez: -.1, nezL: 1.1, orbite: .3, arcade: .13, pommette: .17, creux: .22, menton: 0,
      bouche: .1, machoire: .46 }); A.p(t, at(F.geo));
    for (const s of [-1, 1]) { A.p(t, at([surface(20, 5, (u, v) => { const q = u * TAU, X = s * (.37 + cos(q) * .185 * v + .03 * sin(q) * v),
      Y = .1 + sin(q) * .165 * v - .02 * cos(q) * v; return F.pt(X, Y, .012); }, (u, v) => mixe(C(0x1c0f30), C(0x3d2450), v * v), () => 0),
      F.trait([[s * .13, .28], [s * .34, .37], [s * .62, .24]], [.02, .042, .012], os), F.trait([[s * .44, -.18], [s * .62, -.12], [s * .8, .02]], [.012, .04, .015], os),
      peindre(boule(.05, plus(F.pt(s * .06, -.14), [0, 0, .0]), [.65, 1.35, .5], [0, 0, s * .3]), C(0x2a1230)), F.trait([[s * .16, .75], [s * .3, .55], [s * .24, .42]],
      [.004, .009, .003], os2)])); A.p(t, at(boule(.05, plus(F.pt(s * .355, .1), [0, 0, .075]))), C(0xffc45a), 'lueur:yeux'); }
    const dent = (y, i, n, c, dz) => { const a = (i - (n - 1) / 2) * .15;
      return peindre(place(new T.BoxGeometry(.052, .12, .05), [sin(a) * .3, y, .13 + cos(a) * .27 + dz], [0, a, 0]), c); };
      A.p(t, at([...Array(9)].map((_, i) => dent(-.35, i, 9, C(0xfffaf0), .06))));
    const ma = grp(t, 'machoire', plus(tt, [0, -.2, .02]));
      A.p(ma, [boyau([[-.36, .08, -.02], [-.34, -.22, .1], [-.17, -.37, .36], [0, -.39, .42], [.17, -.37, .36], [.34, -.22, .1], [.36, .08, -.02]],
      [.05, .085, .1, .105, .1, .085, .05], os, { K: 10, N: 26 }), peindre(boule(.1, [0, -.42, .42], [1.5, .8, .8]), os),
      ...[...Array(8)].map((_, i) => dent(-.25, i, 8, C(0xfffaf0), .03)),
      ...[1, 2, 4, 5, 6].map(i => { const a = (i - 4) * .15 + .075;
      return peindre(place(new T.BoxGeometry(.03, .07, .03), [sin(a) * .3, -.285, .19 + cos(a) * .27], [0, a, 0]), nuit); })]);
    // couronne de cierges
    const cou = grp(t, 'couronne', plus(tt, [0, .4, -.03]), [-.1, 0, 0]);
      A.p(cou, [tourne([[.47, -.03], [.51, -.02], [.49, .04], [.53, .09], [.45, .09], [.45, -.02]], 40),
      ...[...Array(11)].map((_, i) => { const a = i / 11 * TAU; return tourne([[0, 0], [.09, .03], [.1, .07], [0, .06]], 12, [sin(a) * .52, .09, cos(a) * .52]); })], or,
      'metal'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, h = .3 + .24 * (.5 + .5 * cos(a)) + .06 * sin(i * 5), x = sin(a) * .52, z = cos(a) * .52;
      A.p(cou, [tourne([[.055, 0], [.052, h], [.03, h + .015], [0, h - .01]], 10, [x, .14, z]),
      boyau([[x * 1.1, .14 + h, z * 1.1], [x * 1.12, .06 + h, z * 1.12], [x * 1.11, .14 + h * .5, z * 1.11]], [.012, .018, .022], cire, { K: 5, N: 5 })], cire, 'peint'); }
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .36; A.p(cou, boule(i % 2 ? .035 : .055, [sin(a) * .505, .035, cos(a) * .505], [1, 1.2, .7], [0, a, 0], 8),
      i % 2 ? cire : C(0xff4f6d), 'metal'); }
    const fl = grp(cou, 'flammes'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, h = .3 + .24 * (.5 + .5 * cos(a)) + .06 * sin(i * 5);
      A.p(fl, tourne([[0, 0], [.045, .05], [.05, .1], [.025, .18], [0, .27]], 9, [sin(a) * .52, .15 + h, cos(a) * .52]),
      (x, y) => mixe(C(0xfff3b8), C(0xff8a2a), lisse(.22 + h, .42 + h, y)), 'lueur:flammes'); }
    // rosace en quatre quartiers : pétales de verre dans un réseau de pierre dorée
    const ro = grp(torse, 'rosace', [0, 2.55, -.95]); for (let q = 0; q < 4; q++) { const k = grp(ro, 'quart' + q), a0 = q * PI / 2,
      se = (r0, r1, b0, b1, c, cl, z, m = 0) => A.p(k, surface(7, 2, (u, v) => { const a = -(b0 + m / r1 + (b1 - b0 - 2 * m / r1) * u), r = r1 + (r0 - r1) * v;
      return [-sin(a) * r, cos(a) * r, z]; }, () => c, () => 0), null, cl);
      se(0, 2.2, a0, a0 + PI / 2, nuit, 'metal', -.05);
      for (let i = 0; i < 3; i++) { const b = a0 + (i + .5) * PI / 6, w = PI / 12, dirp = (r, d) => [sin(b + d) * r, cos(b + d) * r];
        se(.36, .62, b - w, b + w, VERRES[(i * 2 + q) % 7], 'lueur:rosace', .0, .025);
        const pe = [dirp(.68, 0), dirp(1.05, .15), dirp(1.36, .16), dirp(1.5, .08), dirp(1.55, 0), dirp(1.5, -.08), dirp(1.36, -.16), dirp(1.05, -.15)];
        A.p(k, plaque(pe, .03, { bis: 0 }), VERRES[(i + q * 3) % 7], 'lueur:rosace'); A.p(k, plaque(pe, .02, { bis: .035 }).translate(0, 0, -.045), or, 'metal');
        A.p(k, plaque([...Array(8)].map((_, j) => plus([...dirp(1.82, 0), 0], [sin(j * PI / 4) * .2, cos(j * PI / 4) * .2, 0]).slice(0, 2)), .03, { bis: 0 }),
        VERRES[(i * 3 + q + 2) % 7], 'lueur:rosace'); A.p(k, anneau(.23, .035, [...dirp(1.82, 0), 0], [0, 0, 0], 1, 20), or, 'metal'); const e = b + w;
        A.p(k, boyau([[sin(e) * .3, cos(e) * .3, 0], [sin(e) * 2.1, cos(e) * 2.1, 0]], .035, or, { K: 6, N: 4 }), null, 'metal');
        A.p(k, boule(.075, [sin(e) * 2.24, cos(e) * 2.24, 0]), or, 'metal'); }
      for (const [r, e] of [[.33, .04], [.65, .03], [2.12, .075]]) A.p(k,
        boyau([0, 1, 2, 3, 4, 5].map(i => { const a = a0 + i / 5 * PI / 2; return [sin(a) * r, cos(a) * r, 0]; }), e, or, { K: 7, N: 16, rond: false }), null, 'metal'); }
    // ailes de tuyaux d'orgue
    for (const s of [1, -1]) { const a = grp(torse, s > 0 ? 'aileG' : 'aileD', [s * .35, 1.2, -.55]);
      for (let i = 0; i < 7; i++) { const L = 1.5 + 1.35 * sin((i + 1.2) / 8 * PI), r0 = .1 + .012 * (3 - abs(i - 3)),
      M = new T.Matrix4().makeRotationZ(-s * (.42 + i * .27));
      A.p(a, tourne([[.02, .35], [r0 * .7, .6], [r0, .72], [r0, .72 + L], [r0 * 1.18, .73 + L], [r0 * 1.18, .8 + L], [r0 * .75, .8 + L], [r0 * .75, .6 + L]],
      14).applyMatrix4(M).translate(0, 0, -i * .03), i % 2 ? or : etain, 'metal'); A.p(a, boule(.07, [0, .95, r0 * .85 - i * .03], [1, .8, .5]).applyMatrix4(M), nuit,
      'metal'); } }
    // bras d'os dans de larges manches, anneau d'évêque
    g.userData.bras = []; for (const s of [1, -1]) { const m = membre(torse, s > 0 ? 'bG' : 'bD', [s * .74, 1.7, .02], 1.32, 1.3); g.userData.bras.push(m);
      A.p(m.bras, boyau([[0, .06, 0], [0, -.4, 0], [0, -.9, 0], [0, -1.34, 0]], [.24, .27, .25, .27], [card, card, card2], { K: 16, N: 10 }));
      A.p(m.avant, [surface(44, 12, (u, v) => { const a = u * TAU, r = .25 + .3 * pow(v, 1.5); return [sin(a) * r, .1 - v * .98, cos(a) * r * 1.15 + .2 * v * v]; },
        (u, v) => mixe(card2, card, v).multiplyScalar(1 + .12 * sin(u * TAU * 6)), () => 0),
        surface(44, 5, (u, v) => { const a = u * TAU, r = .22 + .3 * v; return [sin(a) * r, -.35 - v * .5, cos(a) * r * 1.15 + .2 * v * v]; }, () => C(0xff9ac0),
        () => 0), peindre(anneau(.555, .035, [0, -.88, .2], [PI / 2, 0, 0], [1, 1.15, 1], 32), or),
        ...[-1, 1].map(k => boyau([[k * .055, -.3, 0], [k * .075, -.8, 0], [k * .05, -1.24, 0]], [.06, .04, .065], [os, os2, os], { K: 8, N: 10 })),
        peindre(boule(.09, [0, -1.27, 0], [1.2, .8, 1]), os)]);
      A.p(m.main, place(mainFine({ courbe: s > 0 ? [.1, .14, .2, .28] : [.1, .16, .5, .6], pouce: .3, ecart: 1.1, gros: 1.05, c: os, ombre: os2, os: true,
        gauche: s > 0 }), [0, 0, 0], [0, 0, 0], .86));
        if (s < 0) A.p(m.main, [peindre(anneau(.055, .018, [-.045, -.03, .47], [0, 0, 0], 1, 14), or), peindre(boule(.05, [-.045, .04, .47], [1, .8, 1]), C(0xff4f6d))]); }
    A.fini();
  },
};
const ANIMER = {
  baron(g, t, te, etat, n) {
    const f = phases(g, t), w = poids(etat, te), u = g.userData, z = w.vaincu, R = {}, sw = sin(t * 3.4), sw2 = sin(t * 1.7),
      mix = (a, b, c) => mel([f.un, a], [f.deux, b], [f.trois, c]);
    // P1 accoudé au micro, main au chapeau ; P2 il lance l'orchestre ; P3 chapeau levé, la lumière jaillit du col
    let D = mix([-1.55, -.28, 1.0], [-2.1, 1.75 + .18 * sw, 1.0], [-1.7, -.2, 1.15]), aD = mix([-.04, 1, .02], [-.55 + .15 * sw2, 1, .25], [-.22, 1, .1]),
      pD = mix([.5, -.1, 1], [.4, 0, 1], [.4, 0, 1]), cD = [-1, -.3, -.4];
    let G = mix([1.02, 2.95, .72], [2.15, 2.3 - .25 * sw, .95], [1.75, 3.7 + .06 * sw2, .35]), aG = mix([-.85, .55, -.15], [.55, .75, .55], [-.5, .9, .1]),
      pG = mix([-.2, -.8, -.5], [-.6, .2, 1], [-.4, -.2, 1]), cG = mix([1, -.4, -.2], [.8, -1, -.2], [1, -.5, -.2]),
      chap = mix([.05, 3.24, .05], [0, 3.42 + .05 * sw, .02], [1.5, 4.55 + .06 * sw2, .35]), rc = mix([.16, .2, -.2], [-.05, .1 * sw2, .07 * sw], [-.3, 0, -.45]);
    D = plus(plus(D, [-.3, 1.0, -.6], w.arme), [1.0, .1, .9], w.coup); aD = plus(plus(aD, [-1.2, .2, -.6], w.arme), [1.2, -.9, 1.7], w.coup);
      G = plus(plus(G, [.2, .3, -.4], w.arme), [.2, -.4, .4], w.coup);
    D = plus(D, [-.2, .9, .1], w.charge); G = plus(G, [.2, .4 * (1 - f.trois), .1], w.charge); D = plus(D, [-.3, .4, -.3], w.touche);
      G = plus(G, [.4, .1, -.2], w.touche); chap = plus(chap, [.1, .35, -.15], w.touche + w.charge * .5);
    if (z) { D = mel([1 - z, D], [z, [-1.2, .15, 1.25]]); aD = mel([1 - z, aD], [z, [-.4, 1, .3]]); G = mel([1 - z, G], [z, [.75, .55, 1.15]]);
      aG = mel([1 - z, aG], [z, [-.6, -.1, .8]]); pG = mel([1 - z, pG], [z, [0, 1, .2]]); chap = mel([1 - z, chap], [z, [.45, .85, 1.35]]);
      rc = mel([1 - z, rc], [z, [.5, 0, 0]]); }
    const pas = sin(t * 4.4) * w.marche; Object.assign(R,
      { D, aD, pD, cD, G, aG, pG, cG, chap, rc, corps: [.06 * sw2 * (1 - z), 3.3 + .05 * abs(sw) * (1 + f.deux) - 1.5 * z, .4 * w.coup - .3 * w.touche - .1 * w.arme],
      jambe: [pas, z, 0],
      torse: [.03 + .2 * w.coup - .15 * w.arme - .22 * w.touche + .28 * z - .06 * f.trois, -.22 * f.un + .12 * sw2 * f.deux - .3 * w.arme + .4 * w.coup,
        -.05 * f.un + .04 * sw * (1 - z)], tete: [.1 * f.un + .3 * z - .1 * f.trois, .2 * f.un + .1 * sin(t * .8), .08 * sw * f.deux - .1 * f.un] });
    const v = amortir(g, t, R, 9 + 11 * w.vif), m = u.mats; n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
      n.chapeau.position.set(...v.chap); n.chapeau.rotation.set(...v.rc);
    for (const s of [1, -1]) { const j = s > 0 ? n.jG : n.jD; j.position.set(s * .26 + v.corps[0], v.corps[1] + .05, v.corps[2]);
      j.rotation.x = s * v.jambe[0] * .35 - v.jambe[1] * .62; j.rotation.z = s * .1 * v.jambe[1]; j.scale.y = 1 - .36 * v.jambe[1]; }
    plier(u.bras[0], v.G, v.cG, v.aG, v.pG); plier(u.bras[1], v.D, v.cD, v.aD, v.pD, [1, 0, 0]);
    // les sections poussent l'une après l'autre, avec un petit rebond
    const pousse = (x, d) => { const q = max(0, min(1, x * 1.6 - d)); return max(.001, q * (1 + .28 * sin(q * PI))); }, bat = 1 + .03 * sw * f.apres1;
      n.cuivres1.scale.setScalar(max(.42, pousse(f.apres1, 0)) * bat); n.cuivres2.scale.setScalar(pousse(f.apres1, .5) * (2 - bat));
      n.cuivres3.scale.setScalar(pousse(f.trois, .2) * bat); n.cuivres3.visible = f.trois > .1; n.cuivres2.visible = f.apres1 > .3;
      for (const k of ['cuivres1', 'cuivres2', 'cuivres3']) n[k].rotation.set(.2 * w.coup - .1 * w.arme, 0, .025 * sw2);
    n.gerbe.scale.setScalar(max(.001, f.trois * (1 + .06 * sw) * (1 - .8 * z))); n.gerbe.visible = f.trois > .02; n.gerbe.rotation.z = .06 * sw2;
      n.tete.scale.setScalar(max(.001, 1 - f.trois)); n.tete.visible = f.trois < .97; const ec = (1 - .75 * z);
      n.poursuite.scale.setScalar(.72 + .2 * f.deux + .38 * f.trois + .1 * w.charge); n.poursuite.position.y = 4.3 - 1.2 * z;
    m['halo:poursuite'].color.setScalar((.45 + .2 * f.deux + .35 * f.trois + .4 * w.charge) * ec);
      m['halo:cone'].color.setScalar((.75 + .25 * sw2 + .4 * w.charge) * (1 - .7 * f.trois) * ec); m['halo:gerbe'].color.setScalar(.6 * ec);
      m['lueur:chapeau'].color.setScalar(1.5 * ec); m['lueur:gerbe'].color.setScalar(.95 * ec); m['lueur:plastron'].color.setScalar(.72 + .5 * f.trois * ec + .2 * w.charge);
  },
  abyssine(g, t, te, etat, n) {
    const f = phases(g, t), w = poids(etat, te), u = g.userData, z = w.vaincu, R = {}, so = sin(t * 1.2), s2 = sin(t * 2.3),
      mix = (a, b, c) => mel([f.un, a], [f.deux, b], [f.trois, c]);
    const jeu = s => .1 * max(0, sin(t * 7 + (s > 0 ? 0 : PI))); // en phase 3 elle joue réellement sur l'éventail
    const L = {}; for (const s of [1, -1]) { let P = mix(s > 0 ? [.42, 1.12 + .03 * so, .62] : [-1.3, .55 + .1 * so, .95], [s * 1.55, 1.85 + s * .18 * s2, .55],
      [s * (.72 + .22 * sin(t * 1.4)), .68 + jeu(s), 1.42]), a = mix(s > 0 ? [-.95, .25, .15] : [-.75, .2, .6], [s * .75, .7, .4], [s * .12, -.3, 1]),
      p = mix(s > 0 ? [0, 0, -1] : [.1, 1, .1], [-s * .3, .1, 1], [0, -1, -.3]), c = [s, -.75, -.25];
      P = plus(plus(P, [s * .2, .8, -.6], w.arme), [-s * .45, .1, 1.0], w.coup); a = plus(plus(a, [0, 1.2, -.5], w.arme), [0, -.3, 1.4], w.coup);
        p = plus(p, [0, -.8, .8], w.coup); if (w.charge) { P = mel([1 - w.charge, P], [w.charge, [s * .55, 3.35, .5]]);
        a = mel([1 - w.charge, a], [w.charge, [-s * .25, 1, .1]]); p = mel([1 - w.charge, p], [w.charge, [-s, 0, .3]]); } P = plus(P, [s * .3, .3, -.4], w.touche);
      if (z) { P = mel([1 - z, P], [z, [s * .75, .1, .95]]); a = mel([1 - z, a], [z, [s * .5, -.5, .6]]); p = mel([1 - z, p], [z, [0, -1, 0]]);
        } Object.assign(L, { ['P' + s]: P, ['a' + s]: a, ['p' + s]: p, ['c' + s]: c }); }
    Object.assign(R, L, { corps: [.12 * sin(t * .8) * (1 - z) + .1 * w.marche * so, 3.35 + .1 * so * (1 - z) + .15 * f.deux - 1.65 * z,
      .45 * w.coup - .35 * w.touche - .15 * w.arme], torse: [.02 - .08 * f.deux + .1 * f.trois + .22 * w.coup - .16 * w.arme - .25 * w.touche + .1 * w.marche + .3 * z,
      .16 * f.un + .08 * so - .1 * f.trois * so, .06 * so * (1 - z) - .05 * f.un],
      tete: [.1 * f.un - .1 * f.deux - .06 * f.trois + .4 * z - .22 * w.charge - .2 * w.touche, -.14 * f.un + .1 * sin(t * .9), .13 * f.un + .05 * s2 * f.deux],
      jupe: [1 + .05 * s2 + .08 * w.marche * sin(t * 5) + .06 * f.deux + .12 * f.trois + .15 * w.arme - .08 * w.coup,
        1 - .04 * s2 - .07 * w.marche * sin(t * 5) - .47 * z, 0], ev: [.95 * f.un - .95 * z * f.un, f.un * .09 + f.deux * .64 + f.trois * .62 - .3 * z * f.apres1,
        f.trois * 1.76 + .3 * w.coup * f.deux], bo: [.82 + .08 * so,
        .5 + f.deux * (.45 + .3 * s2) + f.trois * (.75 + .35 * sin(t * 4)) + w.charge * .8 + w.coup * .8 - .3 * z, 0], pau: [f.un * .52 + .7 * z + .3 * w.touche, 0, 0] });
    const v = amortir(g, t, R, 8 + 12 * w.vif), m = u.mats; n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
      n.jupe.scale.set(v.jupe[0], v.jupe[1], v.jupe[0]); n.jupe.rotation.z = -.04 * so;
    for (const s of [1, -1]) plier(u.bras[s > 0 ? 0 : 1], v['P' + s], v['c' + s], v['a' + s], v['p' + s]);
    n.eventail.rotation.set(v.ev[2], 0, v.ev[0]); n.eventail.position.set(0, .9 - .3 * v.ev[2] / 1.76, -.55 + .45 * v.ev[2] / 1.76);
      for (let k = 0; k < 5; k++) { n['pan' + k].rotation.set(.035 * sin(t * 7 - k * 1.3) * f.apres1, 0, -(k - 2) * v.ev[1]); }
    n.cheveux.scale.setScalar(1 + .1 * f.deux + .2 * f.trois + .03 * s2); n.cheveux.rotation.set(.05 * so - .12 * f.trois, .05 * sin(t * .7), .04 * so);
      n.lanterne.rotation.set(.12 * s2 - .25 * f.trois + .3 * z, .15 * so, .1 * so); n.bouche.scale.set(v.bo[0], v.bo[1], 1);
      n.paupG.rotation.x = n.paupD.rotation.x = min(.8, v.pau[0] + (1 - f.un) * cligne(t));
    const vie = 1 - .8 * z; m['lueur:pois'].color.setScalar((.55 + .35 * f.deux + .7 * f.trois + .2 * s2 + .6 * w.charge) * vie);
      m['lueur:lanterne'].color.setScalar((.9 + .5 * f.deux + 1.1 * f.trois + w.charge) * vie);
      m['halo:lanterne'].color.setScalar((.5 + .3 * f.deux + .9 * f.trois + .15 * s2 + w.charge) * vie);
  },
  algorythme(g, t, te, etat, n) {
    const f = phases(g, t), w = poids(etat, te), u = g.userData, z = w.vaincu, R = {}, so = sin(t * 1.6), casse = f.trois, tic = Math.floor(t * 2.4),
      sec = sign(sin(tic * PI / 1 + .1 + (tic % 2) * PI)), acc = lisse(0, .35, (t * 2.4) % 1), rot = tic + acc, mix = (a, b, c) => mel([f.un, a], [f.deux, b], [f.trois, c]);
    // gestes secs, calés sur le temps ; en phase 3, tout devient hésitant
    const hoche = (tic % 2 ? 1 - acc : acc) * 2 - 1;
      for (const s of [1, -1]) { let P = mix(s > 0 ? [1.55, 3.6 + .18 * hoche, 1.25] : [-1.5, 3.75 - .18 * hoche, 1.35], [s * 2.35, 4.4 + s * .35 * hoche, 1.1],
      [s * .95, 3.06 + .05 * sin(t * 2.3 + s), 1.3]), a = mix(s > 0 ? [-.25, .75, .6] : [.1, .5, 1], [s * .35, 1, .25], [-s * .8, .05, .35]),
      p = mix(s > 0 ? [-.4, 0, 1] : [0, -1, .3], [-s * .2, 0, 1], [0, 1, -.15]);
      P = plus(plus(P, [s * .3, .6, -1.1], w.arme), [-s * .8, -.4, 1.6], w.coup); a = plus(plus(a, [0, 1, -.3], w.arme), [0, 0, 1.6], w.coup);
        p = plus(p, [0, -.6, .8], w.coup); if (w.charge) { P = mel([1 - w.charge, P], [w.charge, [s * .85 + .02 * sin(t * 40), 6.9, .5]]);
        a = mel([1 - w.charge, a], [w.charge, [-s * .7, .7, .1]]); p = mel([1 - w.charge, p], [w.charge, [-s * .7, -.7, 0]]); } P = plus(P, [s * .5, .2, -.5], w.touche);
      if (z) { P = mel([1 - z, P], [z, [s * 1.35, .42, 1.1]]); a = mel([1 - z, a], [z, [s * .3, 0, 1]]); p = mel([1 - z, p], [z, [0, 1, 0]]);
        } Object.assign(R, { ['P' + s]: P, ['a' + s]: a, ['p' + s]: p }); }
    Object.assign(R, { corps: [.14 * w.marche * hoche, .12 + .1 * w.marche * abs(hoche) + .08 * so * (1 - z) - 1.15 * z, .4 * w.coup - .35 * w.touche - .15 * w.arme],
      torse: [.16 * w.marche + .18 * w.coup - .12 * w.arme - .25 * w.touche + .12 * z, 0, .05 * casse * sin(t * 1.9) + .09 * w.marche * hoche],
      tete: [.05 + .12 * casse + .32 * z - .1 * w.touche, .16 * hoche * (1 - casse) * (1 - z) + .12 * sin(t * .9) * casse, .22 * casse + .05 * hoche * f.deux],
      oeil: [1 + .12 * f.deux - .15 * casse - .72 * z - .4 * w.touche, .28 * f.deux * (1 - z) - .3 * casse + .2 * w.charge - .3 * z, 0], porte: [casse, 0, 0] });
    const v = amortir(g, t, R, 11 + 9 * w.vif), m = u.mats; n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
      n.toupie.rotation.y = rot * .8; n.toupie.scale.y = 1 - .28 * z; n.toupie.position.y = .75 * z; n.aiguille.rotation.z = -rot * PI / 4;
      n.aiguille.scale.setScalar(max(.001, 1 - casse)); n.aiguille.visible = casse < .97;
    for (const s of [1, -1]) { const h = s > 0 ? n.mainG : n.mainD; h.position.set(...v['P' + s]); orienter(h.quaternion, v['a' + s], v['p' + s]);
      const o = s > 0 ? n.oeilG : n.oeilD, cl = 1 - .9 * min(1, cligne(t * 1.3) * 1.33); o.rotation.set(-.12, s * .36, s * v.oeil[1]);
      o.scale.set(1 - .1 * casse * (s > 0 ? 1 : 0), max(.06, v.oeil[0] * cl * (s > 0 ? 1 - .35 * casse : 1)), 1);
      (s > 0 ? n.porteG : n.porteD).rotation.y = s * v.porte[0] * 2.1; }
    // le cœur bat à contretemps, un peu de travers
    const bc = pow(abs(sin(t * 2.9)), 6) + .6 * pow(abs(sin(t * 2.9 + .55 + .4 * sin(t * .7))), 8);
      n.coeur.scale.setScalar(max(.001, casse * (1.3 + .18 * bc) * (1 - .1 * z))); n.coeur.visible = casse > .03;
      n.coeur.rotation.set(0, .15 * sin(t * 1.3), .14 + .1 * sin(t * 2.9)); n.coeur.position.z = .7 + .3 * casse; m['peint:coeur'].emissive.setRGB(.9, .16, .2);
      m['peint:coeur'].emissiveIntensity = .35 + .4 * bc;
    n.eclats.children.forEach(x => x.position.set(.32 * casse, .24 * casse, .12 * casse + .03 * sin(t * 2) * casse)); n.eclats.scale.setScalar(1 + .1 * casse);
      n.felure.visible = casse > .02; m['lueur:felure'].color.setScalar(casse * (1.1 + .3 * sin(t * 13)));
    const cc = mel([f.un, [.06, .8, .92]], [f.deux, [1.35, .1, .3]], [f.trois, [1.15, .62, .2]]),
      ec = (1 - .75 * z) * (casse > .3 && sin(t * 23) * sin(t * 3.1) > .82 ? .4 : 1); m['lueur:visage'].color.setRGB(...cc).multiplyScalar(ec);
      m['barres:bouche'].color.copy(m['lueur:visage'].color); m['lueur:joints'].color.setScalar((.95 + .5 * f.deux + .8 * w.charge - .4 * casse) * (1 - .7 * z));
      m['barres:anneaux'].color.setScalar((.95 + .3 * f.deux + .6 * w.charge) * (1 - .75 * z));
    const M = new T.Matrix4, Q = new T.Quaternion, ax = V(0, 1, 0), pose = (o, i, p, q, h, e = 1) => o.setMatrixAt(i, M.compose(p, q, V(e, h, e))),
      sou = casse * .09 - f.deux * .02; for (let i = 0; i < 9; i++) { const a = (i - 4) * .078, b = -.3 + (1 - pow(abs(i - 4) / 4, 2)) * -sou,
      h = .035 + (.13 * abs(sin(t * 9 + i * 1.3)) * (1 - casse * .8) * (.35 + .65 * f.apres1) + .22 * w.coup + .1 * w.charge) * (1 - .1 * abs(i - 4)) * (1 - z);
      pose(n.bouche, i, V(sin(a) * cos(b) * .955, sin(b) * .955, cos(a) * cos(b) * .955), Q.setFromAxisAngle(ax, a), h); } n.bouche.instanceMatrix.needsUpdate = true;
    for (let k = 0; k < 3; k++) { const a = n['anneau' + k], r = [1.62, 2.05, 1.4][k], b = n['barres' + k], y = [3.05, 2.55, 6.5][k], ph = (k === 1 ? -1 : 1) * rot * .2;
      a.position.y = y + (k === 2 ? .5 * w.charge : 0) - casse * [.25, .55, 4.1][k] - z * [.9, .6, .9][k];
      a.scale.setScalar((k === 2 ? .001 + .999 * f.apres1 : 1) * (1 + .1 * f.deux + .12 * w.charge)); a.visible = k < 2 || f.apres1 > .02;
      a.rotation.set([.12, -.1, .2][k] + casse * [.32, -.16, .4][k] + .05 * so, ph, [-.08, .1, .12][k] + casse * [-.28, .2, .5][k]);
      for (let i = 0; i < 40; i++) { const q = i / 40 * TAU,
        h = max(.03, (.1 + .36 * abs(sin(q * 3 + t * 4.8 + k) * sin(q * 5 - t * 3.1))) * (1 + .5 * f.deux + .8 * w.charge) *
          (casse > .4 && (i * 7 + k * 3) % 5 < 2 ? .15 : 1)
          * (1 - .85 * z)); pose(b, i, V(sin(q) * r, .06 + h / 2, cos(q) * r), Q.setFromAxisAngle(ax, q), h); } b.instanceMatrix.needsUpdate = true; }
  },
  cantor(g, t, te, etat, n) {
    const f = phases(g, t), w = poids(etat, te), u = g.userData, z = w.vaincu, R = {}, so = sin(t * 1.05), chant = .5 + .5 * sin(t * 2.6),
      mix = (a, b, c) => mel([f.un, a], [f.deux, b], [f.trois, c]);
    // prière, puis bénédiction, puis grand orgue ouvert
    for (const s of [1, -1]) { let P = mix([s * .13, 1.02 + .03 * so, 1.12], [s * 1.6, 2.55 + .1 * so, .9], [s * 2.0, 1.75 + .12 * sin(t * 1.4 + s), .85]),
      a = mix([-s * .1, 1, .32], [s * .22, 1, .2], [s * .7, .6, .6]), p = mix([-s, 0, 0], [-s * .25, .05, 1], [-s * .2, .55, .9]),
      c = mix([s, -.7, -.1], [s, -.8, -.2], [s * .8, -1, -.2]);
      P = plus(plus(P, [s * .4, 1.0, -.6], w.arme), [-s * .3, -.4, 1.2], w.coup); a = plus(plus(a, [0, .8, -.6], w.arme), [0, -.9, 1.7], w.coup);
        p = plus(p, [0, -1.2, .4], w.coup); if (w.charge) { P = mel([1 - w.charge, P], [w.charge, [s * .95, 3.7 + .03 * sin(t * 30), .6]]);
        a = mel([1 - w.charge, a], [w.charge, [-s * .2, 1, .1]]); p = mel([1 - w.charge, p], [w.charge, [-s, 0, .4]]); } P = plus(P, [s * .45, .3, -.2], w.touche);
      if (z) { P = mel([1 - z, P], [z, [s * .6, .12, 1.25]]); a = mel([1 - z, a], [z, [s * .2, -.25, 1]]); p = mel([1 - z, p], [z, [0, -1, 0]]);
        } Object.assign(R, { ['P' + s]: P, ['a' + s]: a, ['p' + s]: p, ['c' + s]: c }); }
    Object.assign(R, { corps: [.08 * w.marche * sin(t * 3.4), 3.4 + .04 * so + .15 * f.apres1 - 1.75 * z, .4 * w.coup - .3 * w.touche - .1 * w.arme],
      torse: [.1 * w.marche + .08 * f.un - .05 * f.deux + .24 * w.coup - .16 * w.arme - .22 * w.touche + .38 * z, .05 * so + .1 * w.coup + .1 * w.marche * sin(t * 3.4),
      .02 * so + .05 * w.marche * sin(t * 3.4)], tete: [.2 * f.un - .08 * f.deux - .12 * f.trois + .45 * z - .2 * w.charge - .22 * w.touche, .1 * sin(t * .7), .05 * so],
      jupe: [1 + .04 * f.deux + .1 * f.trois + .22 * z, 1 + .04 * f.apres1 - .5 * z, 0],
      ma: [.06 + (.08 * f.un + .24 * f.deux + .32 * f.trois) * chant * (1 - z) + .4 * w.charge + .45 * w.coup + .3 * w.touche + .22 * z, 0, 0],
      ro: [.5 * f.un + .95 * f.deux + 1.05 * f.trois + .1 * w.charge - .35 * z, 0, f.trois * (1 - .5 * z)], aile: [f.un * .25 + f.deux * .55 + f.trois * 1.02 - .25 * z,
      -1.5 * f.un - .55 * f.deux + .12 * f.trois + .1 * w.coup - .9 * z * f.trois, 0] });
    const v = amortir(g, t, R, 8 + 12 * w.vif), m = u.mats; n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
      n.jupe.scale.set(v.jupe[0], v.jupe[1], v.jupe[0]); n.jupe.position.set(v.corps[0], 0, v.corps[2]); n.machoire.rotation.x = v.ma[0];
    for (const s of [1, -1]) { plier(u.bras[s > 0 ? 0 : 1], v['P' + s], v['c' + s], v['a' + s], v['p' + s]); const a = s > 0 ? n.aileG : n.aileD;
      a.scale.setScalar(max(.001, v.aile[0])); a.rotation.set(0, s * .22, s * (v.aile[1] + .03 * sin(t * 1.3))); }
    n.rosace.scale.setScalar(v.ro[0]); n.rosace.rotation.z = u.tour = (u.tour ?? 0) + min(.1, max(0, t - (u.tt ?? t))) * (.05 + .22 * f.deux + .1 * f.trois); u.tt = t;
      for (let q = 0; q < 4; q++) { const a = (q + .5) * PI / 2, e = v.ro[2] * (.34 + .07 * sin(t * 1.4 + q * 1.7));
      n['quart' + q].position.set(sin(a) * e, cos(a) * e, .12 * v.ro[2] * sin(t + q)); n['quart' + q].rotation.z = v.ro[2] * .1 * sin(t * .9 + q * 2); }
    const vie = 1 - .8 * z, vac = .85 + .1 * sin(t * 17) + .08 * sin(t * 29); n.flammes.scale.set(1, 1 + .012 * sin(t * 19), 1);
      m['lueur:flammes'].color.setScalar((1.1 + .4 * f.deux + .7 * f.trois + w.charge) * vac * vie);
      m['lueur:rosace'].color.setScalar((.28 * f.un + .85 * f.deux + 1.15 * f.trois + .2 * chant * f.apres1 + .5 * w.charge) * vie);
      m['lueur:vitrail'].color.setScalar((.42 * f.un + .7 * f.deux + 1.0 * f.trois + .35 * w.charge + .1 * chant) * vie);
      m['lueur:yeux'].color.setScalar((.8 + .6 * f.deux + 1.2 * f.trois + w.charge) * vie);
  },
};
export function animer(g, t, te, etat, id) { ANIMER[id](g, t, te, etat, noms(g)); }
