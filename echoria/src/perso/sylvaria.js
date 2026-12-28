// Sylvaria : Ronce sourde (tambour crevé pris dans les ronces), Pupitre errant (hibou de bois aux ailes de partitions) et Métronome rouillé. Regardent vers +Z.
import { T, C, mixe, lisse, drape, grp } from '../formes.js';
import { temps } from '../formes.js';
import { grille, corps, meche, FEUILLE, boule, cyl, tore, cone, fil, tour, plaque, peindre, mailles, calque, visage, expression, toile, noms, humeur } from './echos2.js';
const { sin, cos, PI, max, min, pow, abs, sign } = Math, D = 2 * PI, V = (x, y, z) => new T.Vector3(x, y, z);
const LAITON = C(0xe0a43c), LAITONC = C(0xffd77a), CREME = C(0xfff0d2), CORAIL = C(0xe8553f), CORAILF = C(0xa8303c), NUIT = C(0x4b4590), NUITF = C(0x2a2358),
  BOIS = C(0x8a4526), BOISF = C(0x57261f), MIEL = C(0xd98b48), VERTGRIS = C(0x5cb89c), PRUNE = C(0x7a3f70), PRUNEC = C(0xb56a98), MOUSSE = C(0x3f7f4c), MOUSSEC = C(0x93c455),
  EPINE = C(0xf0cf9a), ROSE = C(0xc93a68), ROSEC = C(0xf08aa0);
const uni = c => () => c;
// épines plantées autour d'une tige, un peu couchées vers sa pointe
const epines = (pts, n, l, s = 0, r = .05) => { const cr = new T.CatmullRomCurve3(pts.map(p => V(...p))); return Array.from({ length: n }, (_, i) => {
  const t = (i + .5) / n, p = cr.getPointAt(t), d = cr.getTangentAt(t), a = i * 2.4 + s, x = V(.3, 1, .2).cross(d).normalize(), z = d.clone().cross(x),
    o = x.multiplyScalar(cos(a)).addScaledVector(z, sin(a)), h = l * (1 - .35 * t), g = new T.ConeGeometry(.034, h, 5); g.translate(0, h * .4, 0);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), o.clone().addScaledVector(d, .5).normalize())); p.addScaledVector(o, r * (1 - .4 * t));
  return peindre(g.translate(p.x, p.y, p.z), EPINE); }); };
const liane = (pts, r0, r1, c0, c1, o = {}) => corps(pts.map((p, i) => { const k = i / (pts.length - 1); return [...p, r0 + (r1 - r0) * k, r0 + (r1 - r0) * k, mixe(c0, c1, k)];
  }),
  { K: 8, pas: 4, ...o });

// sourcils et bouche de grognon, dessinés pour chacune des huit expressions (l'ordre d'EXPR) : fâché = bout intérieur baissé, apaisé = arc détendu
const FRONT = [.26, .26, .2, .26, -.1, .52, -.34, -.2], LEVE = [0, -.02, .02, 0, .04, -.045, .02, -.015];
const fronce = (x, X, y, l, ep, c, e) => { x.fillStyle = x.strokeStyle = c; x.lineJoin = 'round'; for (const s of [-1, 1]) { x.save(); x.translate(s * X, y + LEVE[e]); x.scale(s,
  1); x.rotate(FRONT[e]);
  x.beginPath(); x.moveTo(-l, -ep * .7); x.quadraticCurveTo(-l * .1, ep * 1.3, l * 1.05, ep * .1); x.quadraticCurveTo(0, -ep * .5, -l, -ep * .9); x.closePath();
    x.lineWidth = ep * .7; x.fill(); x.stroke(); x.restore(); } };
const moue = (x, y, l, c, e) => { x.strokeStyle = c; x.lineWidth = l * .17; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (e === 5) { x.moveTo(-l, y - l * .42); x.quadraticCurveTo(-l * .9, y + l * .36, 0, y + l * .4); x.quadraticCurveTo(l * .9, y + l * .36, l, y - l * .42);
    x.quadraticCurveTo(0, y - l * .16, -l, y - l * .42);
    x.fillStyle = '#fff8ee'; x.fill(); x.stroke(); x.lineWidth = l * .1; x.beginPath(); for (const k of [-.5, 0, .5]) { x.moveTo(k * l, y - l * .28); x.lineTo(k * l,
      y + l * .32); } }
  else if (e === 2 || e === 3 || e === 6) { x.ellipse(0, y, l * (e === 2 ? .55 : .32), l * (e === 2 ? .48 : .3), 0, 0, 7); x.fillStyle = '#7a1f34'; x.fill(); }
  else { const k = e === 4 || e === 7 ? -.55 : .5; x.moveTo(-l * .8, y - k * l * .3); x.quadraticCurveTo(0, y + k * l, l * .8, y - k * l * .3); } x.stroke(); };

// ---------------------------------------------------------------- pages de musique : à gauche de la toile les grandes, à droite les petites au bord doré
const pages = () => toile('pagesSylvaria', 512, 512, x => { for (const [ox, bord] of [[0, '#c9864a'], [256, '#e8553f']]) {
  x.fillStyle = '#fff2d6'; x.fillRect(ox, 0, 256, 512); x.fillStyle = bord; x.fillRect(ox, 0, 256, 26); x.fillStyle = '#ffd77a'; x.fillRect(ox, 26, 256, 8);
  x.strokeStyle = '#7a5470'; x.fillStyle = '#3a2348'; for (const k of [0, 1]) { const c = ox + 38 + k * 112; x.lineWidth = 3;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(c + i * 17, 60); x.lineTo(c + i * 17, 500); x.stroke(); }
    for (let i = 0; i < 6; i++) { const y = 96 + i * 72 + k * 24, a = c + ((i * 7 + k * 3) % 5) * 15; x.beginPath(); x.ellipse(a, y, 13, 17, .5, 0, 7); x.fill();
      x.lineWidth = 6; x.beginPath(); x.moveTo(a, y - 14); x.lineTo(a + 48, y - 14); x.stroke(); } } } });
// une page-plume : part de `b`, dans la direction `a`, longueur L, largeur l
function plume(b, a, L, l, petite, z = 0, s = 0) {
  const P = [], U = [], I = [], K = 5, N = 10; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const u = k / K, v = i / N, w = (u - .5) * l * (.42 + .58 * lisse(0,
    .55, v)),
    c = a - .16 * v * v * sign(cos(a)); P.push(b[0] + cos(c) * v * L - sin(c) * w, b[1] + sin(c) * v * L + cos(c) * w,
      b[2] + z - .22 * v * v + .07 * sin(u * PI) * v + .03 * sin(v * 6 + s));
    U.push(petite ? .5 + u * .5 : u * .5, v); }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const q = i * (K + 1) + k, r = q + K + 1; I.push(q, r, q + 1, q + 1, r, r + 1); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
  g.computeVertexNormals(); return g;
}
const PAPIER = () => new T.MeshStandardMaterial({ map: pages(), side: T.DoubleSide, roughness: .9 });

export const CREER = {
  // bête de ronces : la peau du tambour est son visage, la déchirure sa bouche
  ronce(g) {
    const z = grp(g, 'tout'), co = grp(z, 'torse', [0, 1.12, 0]), R = v => .64 + .07 * sin(v * PI), Z = v => -.62 + v * 1.1;
    const fut = grille(72, 12, (u, v) => { const a = u * D; return [sin(a) * R(v), cos(a) * R(v), Z(v)]; }, { coul: (u, v) => mixe(CORAILF, CORAIL, v),
      lis: (u, v) => { const f = abs((u * 11 + (v < .5 ? v : 1 - v)) % 1 - .5); return [CREME, .5 + (.05 - f) * 12]; } });
    const fond = grille(40, 3, (u, v) => { const a = u * D; return [sin(a) * .64 * (1 - v), cos(a) * .64 * (1 - v), -.62 - .05 * v]; }, { coul: uni(BOISF) });
    const peau = grille(64, 18, (u, v) => { const a = u * D, r = (1 - v) * .63 + .001; return [sin(a) * r, cos(a) * r, .49 + .11 * (1 - pow(r / .63, 2))]; },
      { coul: (u, v) => mixe(C(0xe2b985), C(0xfff0d0), lisse(0, .35, v)) });
    const autour = []; for (let k = 0; k < 3; k++) { const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * 5.4 + k * 2.1;
      P.push([sin(a) * (.74 + .05 * sin(i * 1.7 + k)),
      cos(a) * (.74 + .05 * sin(i * 1.7 + k)), -.58 + t * .85 + .08 * sin(i + k)]); } autour.push(P); }
    // crinière de feuilles : sèches et rousses par endroits, elles ont oublié le printemps
    const feuilles = []; for (let i = 0; i < 26; i++) { const a = (i + .5 * (i % 2)) / 26 * D, x = sin(a), y = cos(a), L = (i % 2 ? .44 : .33) * (.88 + .12 * y), c = [MOUSSE,
      MOUSSEC, C(0xe0923e)][i * 5 % 7 > 4 ? 2 : i % 2],
      e = i % 2 ? .3 : .42; feuilles.push(meche([[x * .66, y * .66, e], [x * (.68 + L * .55), y * (.68 + L * .55), e + .1], [x * (.68 + L), y * (.68 + L), e + .02]], .125, .022,
        mixe(c, MOUSSE, .5), c,
      { N: 8, creux: .18 })); }
    // ramure de cerf en bois d'épine
    const bois = [-1, 1].flatMap(s => { const A = [[s * .24, .58, .02], [s * .44, .96, -.1], [s * .4, 1.36, .02], [s * .68, 1.74, -.12]], B = [[s * .42, 1.0, -.08], [s * .74,
      1.14, .06], [s * .86, 1.42, .06]],
      E = [[s * .41, 1.32, .0], [s * .22, 1.52, .08], [s * .2, 1.7, .06]];
      return [liane(A, .105, .032, PRUNE, C(0xd09a72)), liane(B, .07, .026, PRUNEC, C(0xd09a72)), liane(E, .05, .022, PRUNEC, C(0xd09a72)), epines(A, 6, .17, s, .06), epines(B,
        3, .13, s, .04)]; });
    const rosier = (p, e) => [0, 1, 2, 3, 4].map(i => { const a = i / 5 * D; return boule([.085 * e, .085 * e, .05 * e], [p[0] + cos(a) * .075 * e, p[1] + sin(a) * .075 * e,
      p[2]], ROSE, null, 10); })
      .concat(boule(.055 * e, [p[0], p[1], p[2] + .045 * e], ROSEC, null, 10));
    mailles(co, { tissu: [fut, fond, peau, tore(.655, .06, [0, 0, .47], BOIS), tore(.655, .055, [0, 0, -.6], BOISF), autour.map((P, k) => liane(P, .085, .06,
      k % 2 ? MOUSSE : PRUNE,
      k % 2 ? MOUSSEC : PRUNEC)), autour.map((P, k) => epines(P, 11, .2, k, .06)), feuilles, bois, rosier([.52, .56, .5], 1.1), rosier([.68, .36, .46], .8), rosier([-.62, -.46,
        .5], .9)] });
    const dents = [-1, -.62, -.3, .06, .36, .7, 1], fente = (x, o, h, k) => { x.beginPath(); dents.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q * .24,
      -.285 + (i % 2 ? .035 : -.01) + o + k * .16 * q * q));
      [...dents].reverse().forEach((q, i) => x.lineTo(q * .24, -.285 + (i % 2 ? .025 : -.02) + o + k * .16 * q * q - h * (1 - q * q))); x.closePath(); };
    co.add(calque(peau, [-.62, .62, -.62, .62], visage('ronce', { fen: [-.62, .62, -.62, .62], joues: { x: .4, y: -.17, r: .13, c: '#e8553f' },
      yeux: { x: .235, y: .075, l: .17, h: .185, iris: ['#8a2348', '#f07a4a', '#ffd77a'], cils: 1, penche: .16, lourd: .4, trait: 1.15 },
      fond(x) { x.strokeStyle = '#c98f56'; x.lineWidth = .02; x.beginPath(); x.arc(0, 0, .55, 0, 7); x.stroke(); }, // couture d'un vieil accroc sur le front
      dessus(x, e) { fronce(x, .24, .3, .18, .07, '#4a2440', e); // la peau crevée : une vraie déchirure part du bord, au-dessus de l'œil, et s'arrête à la couture
        x.beginPath(); [[.3, .56], [.2, .47], [.2, .41], [.07, .37], [.13, .45], [.1, .5], [.17, .62]].forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.closePath();
        x.fillStyle = '#2a0f24'; x.fill(); x.lineWidth = .02; x.lineJoin = 'round'; x.strokeStyle = '#b07a48'; x.stroke();
        fente(x, 0, [.05, .05, .2, .11, .16, .17, .1, .03][e], e === 4 || e === 7 ? .3 : e === 5 ? -.35 : -.1);
        x.fillStyle = '#3a1028'; x.fill(); x.lineWidth = .022; x.lineJoin = 'round'; x.strokeStyle = '#4a2440'; x.stroke();
        x.strokeStyle = '#8a2348'; x.lineWidth = .022; x.lineCap = 'round'; for (const [a, b, c, d] of [[-.02, .5, .1, .36], [.0, .4, .12, .46], [-.36, -.16, -.24, -.24], [-.27,
          -.13, -.33, -.27]]) {
          x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); } } }), { nom: 'visage', ec: .006, nz: -1 }));
    // la pousse verte qui sort du tambour quand il s'apaise
    const po = grp(co, 'pousse', [0, .72, .4]); po.scale.setScalar(.001); const VERT = C(0x7fd04a), VERTC = C(0xc8f07a);
    mailles(po, { tissu: [liane([[0, 0, 0], [.03, .18, .02], [-.02, .36, .03]], .035, .025, MOUSSEC, VERT), ...[-1, 1].map(s => meche([[0, .3, .03], [s * .16, .46, .08],
      [s * .36, .46, .12]], .1, .025, VERT,
      VERTC, { profil: FEUILLE, dehors: [0, 1, .3] })), rosier([-.02, .42, .06], .9)] });
    // pattes : deux lianes tressées, orteils-racines
    for (const [x, y, n] of [[.46, .3, 'pAG'], [-.46, .3, 'pAD'], [.46, -.42, 'pRG'], [-.46, -.42, 'pRD']]) { const s = sign(x), p = grp(z, n, [x, .78, y]),
      P = [[0, .02, 0], [s * .28, .06, .03], [s * .38, -.3, .02], [s * .32, -.7, .08]], Q = P.map(([a, b, c], i) => [a + cos(i * 2.2) * .09, b, c + sin(i * 2.2) * .09]);
      mailles(p, { tissu: [liane(P, .14, .1, PRUNE, PRUNEC), liane(Q, .07, .05, MOUSSE, MOUSSEC), epines(P, 5, .19, x * 3, .11), [-1, 0, 1].map(k => meche([[s * .32, -.66, .06],
        [s * .32 + k * .1, -.68, .2], [s * .32 + k * .17, -.75, .32 + (k ? 0 : .05)]], .06, .05, PRUNEC, EPINE, { dehors: [0, 1, 0], N: 7 }))] }); }
    // fouet d'épines articulé, bouton de rose au bout
    let q = grp(co, 'f0', [0, .3, -.6], [-.5, 0, 0]); const L = .46; for (let i = 0; i < 4; i++) { const r = .1 - i * .017, P = [[0, 0, 0], [.03, L / 2, 0], [0, L, 0]];
      mailles(q, { tissu: [liane(P, r, r - .017, i % 2 ? MOUSSE : PRUNE, i % 2 ? MOUSSEC : PRUNEC), epines(P, 5, .19, i, r)] }); if (i < 3) q = grp(q, 'f' + (i + 1), [0, L, 0],
        [.5, 0, 0]); }
    const bo = grp(q, 'bouton', [0, L, 0]); mailles(bo, { tissu: [boule([.1, .13, .1], [0, .1, 0], ROSEC, null, 12), [0, 1, 2, 3, 4].map(i => { const a = i / 5 * D, x = sin(a),
      y = cos(a);
      return meche([[x * .05, 0, y * .05], [x * .14, .12, y * .14], [x * .07, .29, y * .07]], .1, .03, CORAILF, ROSE, { dehors: [x, 0, y], N: 8 }); }), [0, 1, 2,
        3].map(i => { const a = i / 4 * D + .4;
      return cone(.05, .2, [sin(a) * .1, .02, cos(a) * .1], MOUSSEC, [.9 * cos(a), 0, -.9 * sin(a)], 6); })] });
  },
  // hibou de bois : son recueil lui sert de masque, ses partitions d'ailes
  pupitre(g) {
    g.userData.flotte = true; const z = grp(g, 'tout'), co = grp(z, 'corps'), pap = PAPIER();
    mailles(co, { metal: [tour([[0, .44], [.05, .44], [.05, .62], [.09, .68], [.05, .76], [.045, 1.1], [.08, 1.18], [.045, 1.26], [.045, 1.7], [0, 1.72]], LAITON, null, null,
      18)],
      tissu: [drape({ y0: 1.76, y1: .78, r: [.1, .3, .32, .46], plis: 7, amp: .16, vent: [0, -.3], leve: .14, dech: .22, c0: NUIT, c1: NUITF, bord: LAITON, s: 2, ouvre: .4 }),
        drape({ y0: 1.8, y1: 1.4, r: [.1, .36, .46], plis: 6, amp: .1, vent: [0, -.12], ouvre: .35, dech: .06, c0: C(0x6f68c0), c1: NUIT, bord: LAITON, s: 5 }),
        [-1, 1].map(s => meche([[0, 1.62, .27], [s * .13, 1.67, .3], [s * .27, 1.62, .25]], .11, .05, CORAIL, CORAILF, { profil: t => .35 + .65 * min(1,
          t * 1.6) * (t > .85 ? 1 - pow((t - .85) / .15, 2) * .8 : 1) })),
        boule(.055, [0, 1.62, .31], CORAILF, null, 12), [1.42, 1.26].map(y => boule(.035, [0, y, .3], LAITONC, null, 10))] });
    for (let k = 0; k < 3; k++) { const a = k * D / 3 + PI, x = sin(a), y = cos(a), p = grp(z, 'pied' + k, [x * .04, .55, y * .04]);
      mailles(p, { metal: [fil([[0, 0, 0], [x * .28, 0, y * .28], [x * .48, -.32, y * .48], [x * .66, -.49, y * .66], [x * .78, -.42, y * .78], [x * .72, -.35, y * .72]], .042,
        LAITON, 22),
        boule(.075, [x * .7, -.35, y * .7], LAITONC, null, 10)] }); }
    // planche sculptée : deux aigrettes, volutes, visage de bois clair
    const t = grp(z, 'tete', [0, 2.1, .06]), s = new T.Shape; s.moveTo(-.6, -.4); s.quadraticCurveTo(0, -.52, .6, -.4); s.quadraticCurveTo(.7, 0, .76, .3);
      s.quadraticCurveTo(.82, .52, .74, .78);
    s.quadraticCurveTo(.56, .52, .32, .48); s.quadraticCurveTo(0, .62, -.32, .48); s.quadraticCurveTo(-.56, .52, -.74, .78); s.quadraticCurveTo(-.82, .52, -.76, .3);
      s.quadraticCurveTo(-.7, 0, -.6, -.4);
    const face = grille(40, 28, (u, v) => { const a = u * D, r = 1 - v + .001, c = cos(a), d = sin(a), n = pow(pow(abs(c), 3.4) + pow(abs(d), 3.4), -1 / 3.4);
      return [c * n * r * .62, .03 + d * n * r * .39, .05 + .13 * (1 - pow(r, 2.6))]; },
      { coul: (u, v) => mixe(MIEL, C(0xf4bd78), lisse(0, .5, v)) });
    mailles(t, { tissu: [plaque(s, .1, (x, y, q) => mixe(BOISF, BOIS, lisse(-.5, .7, y + .1 * sin(x * 16))), [0, 0, -.08], null, 1, .03), face, cyl(.05, .05, .5, [0, -.25, -.1],
      BOISF)],
      metal: [fil(Array.from({ length: 28 }, (_, i) => { const a = i / 28 * D, c = cos(a), d = sin(a), n = pow(pow(abs(c), 3.4) + pow(abs(d), 3.4), -1 / 3.4);
        return [c * n * .635, .03 + d * n * .405, .055]; }), .024, LAITON, 60, true),
        cyl(.045, .045, 1.24, [0, -.42, .16], LAITON, [0, 0, PI / 2], 10), [-1, 1].map(q => boule(.075, [q * .64, -.42, .16], LAITONC, null, 12))] });
    t.add(calque(face, [-.62, .62, -.4, .46], visage('pupitre', { fen: [-.62, .62, -.4, .46], joues: { x: .44, y: -.08, r: .12, c: '#e8553f' },
      yeux: { x: .25, y: .12, l: .19, h: .2, iris: ['#2c3f8a', '#58b8d8', '#b8f0e8'], cils: 0, penche: .16, trait: 1.1, lourd: .4 },
      dessus(x, e) { fronce(x, .26, .33, .2, .065, '#57261f', e); moue(x, -.22, .12, '#57261f', e); },
      fond(x) { x.strokeStyle = '#c98a4e'; x.lineWidth = .012; for (const [y, k] of [[.42, .02], [-.05, .05], [-.16, .03]]) { x.beginPath(); x.moveTo(-.6, y);
        x.quadraticCurveTo(0, y + k * 3, .6, y); x.stroke(); } } }), { nom: 'visage', nz: .02 }));
    // plume d'oie passée derrière l'aigrette
    mailles(grp(t, 'plume', [.62, .34, -.12], [0, 0, -.35]), { tissu: [meche([[0, 0, 0], [.02, .3, -.02], [.1, .62, -.06], [.24, .84, -.12]], .13, .025, CREME, CORAIL, { lis: (u,
      v) => [CORAILF, .5 + (.03 - abs(u - .25)) * 12] })] });
    // recueil ouvert : on en voit la couverture ; il le baisse quand il est touché
    const li = grp(t, 'livre', [0, -.39, .22]); const couv = q => grille(8, 8, (u, v) => { const x = u * .5; return [q * x, .02 + v * .36, .13 - .2 * pow(u,
      1.3) + .02 * sin(u * PI)]; }, { ferme: false, coul: uni(CORAIL),
      lis: (u, v) => [LAITONC, .5 + max(.07 - abs(u - .88), .07 - abs(v - .1), .07 - abs(v - .9), .05 - u) * 8] }), dos = q => grille(6, 4, (u, v) => { const x = .02 + u * .46;
        return [q * x, .05 + v * .35, .1 - .2 * pow(u, 1.3) - .035]; }, { ferme: false, coul: uni(CREME) });
    mailles(li, { tissu: [couv(1), couv(-1), dos(1), dos(-1)], metal: [-1, 1].flatMap(q => [boule([.05, .038, .016], [q * .24 - .03, .13, .1], LAITONC, [0, q * .35, .4], 12),
      cyl(.012, .012, .16, [q * .24 + .012, .21, .1], LAITONC, null, 6)]) });
    // ailes : grandes pages dessous, petites couvertures à liseré corail dessus, os de laiton
    for (const q of [-1, 1]) { const a = grp(z, q > 0 ? 'aileG' : 'aileD', [q * .2, 1.6, -.1]), b = i => [q * (.06 + i * .075), .3 - i * .1, 0], an = e => q > 0 ? e : PI - e,
      L = [];
      for (let i = 0; i < 6; i++) L.push(plume(b(i), an(1.02 - i * .33), 1.36 - abs(i - 1.2) * .13, .5, 0, -.03 * i, i)); for (let i = 0; i < 5; i++) L.push(plume(b(i),
        an(.92 - i * .36), .74 - i * .05, .36, 1, .06 - .02 * i, i + 3));
      for (const x of L) { const o = new T.Mesh(x, pap); a.add(o); } fondre(a); mailles(a, { metal: [fil([[0, .1, .04], [q * .2, .42, .06], [q * .42, .82, .0]], .034, LAITON,
        12), boule(.07, [q * .2, .42, .06], LAITONC, null, 10)] }); }
    // feuillets qui tournent autour de lui
    const v = grp(z, 'vol', [0, .9, 0]); for (let i = 0; i < 3; i++) { const a = i / 3 * D; v.add(new T.Mesh(plume([sin(a) * .85, i * .22 - .2, cos(a) * .85], a, .3, .26, 1, 0,
      i), pap)); } fondre(v);
  },
  // vieux métronome bougon : cadran-visage, sourcils en bataille, balancier sur le front
  metronome(g) {
    const z = grp(g, 'tout'), t = grp(z, 'torse', [0, .58, 0]), H = 1.9, W = v => .86 - .53 * v, carre = a => pow(pow(abs(cos(a)), 7) + pow(abs(sin(a)), 7), -1 / 7);
    const anneau = (y0, y1, e, c, N = 6) => grille(64, N, (u, v) => { const a = u * D, k = y0 + (y1 - y0) * v, r = (W(k) + e * sin(v * PI)) * carre(a); return [sin(a) * r, k * H,
      cos(a) * r * .88]; }, { coul: uni(c) });
    const tache = (a, v) => sin(a * 5 + 1) * .5 + sin(a * 11 + v * 6) * .28 + sin(v * 13 + a * 3) * .25;
    const caisse = grille(96, 30, (u, v) => { const a = u * D, r = (W(v) + .03 * sin(v * PI)) * carre(a); return [sin(a) * r, v * H, cos(a) * r * .88]; }, {
      coul: (u, v) => mixe(BOISF, C(0xb05a2c), .55 + .3 * sin(u * 70 + sin(v * 8) * 3) - .25 * v), // coulures de vert-de-gris, nettes comme au pinceau
      lis: (u, v) => [VERTGRIS, .5 + max(tache(u * D, v) * .35 + .22 - v * 1.7, tache(u * D + 2, v * 1.4) * .3 - .2 + (v - .75) * 1.7) * 9] });
    const ferme = grille(48, 4, (u, v) => { const a = u * D, r = W(1) * (1 - v) * carre(a); return [sin(a) * r, H + .22 * v, cos(a) * r * .88]; }, { coul: uni(BOIS) });
    mailles(t, { tissu: [caisse, ferme, anneau(0, .001, 0, BOISF, 1)], metal: [anneau(-.01, .075, .06, LAITON), anneau(.95, 1.02, .045, LAITON), [-1, 1].flatMap(s => [.12,
      .84].map(v => boule(.05, [s * W(v) * .9, v * H, W(v) * .84], LAITONC, null, 10)))] });
    // clochette d'alarme au sommet
    mailles(grp(t, 'cloche', [0, H + .2, 0]), { metal: [tour([[0, .1], [.15, 0], [.2, -.02], [.2, .02], [.12, .12], [.09, .28], [.05, .34], [0, .34]], LAITONC, null, null, 24),
      boule(.055, [0, .37, 0], LAITON, null, 12)] });
    // cadran crème bombé où vit le visage
    const f = grp(t, 'tete', [0, .93, .575], [-.243, 0, 0]), y0 = -.74, y1 = .8, w = k => (.63 - .27 * k) * pow(1 - pow(abs(2 * k - 1), 9), .4);
    const plat = grille(30, 40, (u, v) => { const k = .004 + .992 * v, b = u * 2 - 1; return [b * w(k), y0 + (y1 - y0) * k, .07 + .07 * (1 - b * b) * min(1, 6 * k * (1 - k))]; },
      { ferme: false, coul: (u, v) => mixe(C(0xffe6b8), CREME, .5 + v * .5) });
    const tourC = Array.from({ length: 40 }, (_, i) => { const a = i < 20 ? i / 19 : 1 - (i - 20) / 19, k = .004 + .992 * (.5 - .5 * cos(a * PI));
      return [(i < 20 ? 1 : -1) * w(k), y0 + (y1 - y0) * k, .07]; });
    mailles(f, { tissu: [plat], metal: [fil(tourC, .045, LAITON, 110, true)] });
    f.add(calque(plat, [-.64, .64, y0, y1], visage('metronome', { fen: [-.64, .64, y0, y1], joues: { x: .4, y: -.34, r: .13, c: '#f2644a' },
      yeux: { x: .235, y: -.08, l: .185, h: .21, iris: ['#6a3a10', '#f0a030', '#ffe08a'], cils: 0, trait: 1.1, lourd: .5, penche: .14 },
      fond(x) { x.strokeStyle = '#c0552f'; x.lineCap = 'round'; for (let i = 0; i < 5; i++) { const y = .3 + i * .1, l = (i % 2 ? .1 : .19) * (1 - i * .08); x.lineWidth = .024;
        x.beginPath(); x.moveTo(-l, y); x.lineTo(l, y); x.stroke(); } },
      dessus(x, e) { moue(x, -.5, .19, '#57261f', e); x.strokeStyle = '#c98a5a'; x.lineWidth = .016; for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath();
        x.moveTo(s * .17, -.3 - k * .04); x.quadraticCurveTo(s * .27, -.35 - k * .045, s * .36, -.29 - k * .04); x.stroke(); } } }),
      { nom: 'visage', ec: .006 }));
    for (const s of [-1, 1]) mailles(grp(f, s > 0 ? 'sourcilG' : 'sourcilD', [s * .24, .2, .17]), { tissu: [0, 1, 2, 3].map(i => meche([[s * (-.17 + i * .06), -.02 + i * .008,
      0], [s * (-.02 + i * .07), .07 + .01 * i, .05],
      [s * (.13 + i * .065), .03 - i * .025 + (i % 2) * .05, .02]], .075, .045, C(0xd8cdd8), C(0xf6eef2), { N: 8 })) });
    // balancier : pivot entre les sourcils, masse corail, bout qui rougeoie avant le grand coup
    const b = grp(f, 'balancier', [0, .16, .2]); mailles(b, { metal: [boule([.075, .075, .05], [0, 0, 0], LAITON, null, 14), cyl(.026, .02, 1.42, [0, .72, 0], LAITONC, null, 8)],
      tissu: [cyl(.13, .2, .27, [0, .86, 0], CORAIL, null, 6), cyl(.21, .21, .05, [0, .99, 0], CORAILF, null, 6)] }); mailles(grp(b, 'bout', [0, 1.46, 0]), { lueur: [boule(.07,
        [0, 0, 0], C(0xffb84a), null, 14)] });
    // pattes de meuble chaussées de laiton, clé de remontage, écharpe
    for (const [x, y, n] of [[.7, .56, 'pAG'], [-.7, .56, 'pAD'], [.7, -.56, 'pRG'], [-.7, -.56, 'pRD']]) { const s = sign(x); mailles(grp(z, n, [x, .62, y]), {
      tissu: [tour([[0, -.42], [.11, -.4], [.12, -.28], [.23, -.1], [.22, .08], [0, .16]], (a, k) => mixe(BOISF, C(0xa04e2a), lisse(-.4, .1, k)), [s * .08, 0, 0], [0, 0,
        s * .12], 18)],
      metal: [tour([[0, -.62], [.2, -.62], [.23, -.53], [.17, -.44], [.13, -.38], [0, -.38]], LAITON, [s * .1, 0, .03], null, 18)] }); }
    mailles(grp(t, 'cle', [.72, .52, 0]), { metal: [cyl(.05, .05, .42, [.2, 0, 0], LAITON, [0, 0, PI / 2], 10), [-1, 1].map(s => tore(.14, .045, [.5, s * .15, 0], LAITONC, null,
      D, 24))] });
    mailles(t, { tissu: [grille(48, 6, (u, v) => { const a = u * D, k = .87 + .08 * sin(v * PI) * .1, r = (W(k) + .07) * carre(a), q = v * D;
      return [sin(a) * (r + .055 * cos(q)), 1.62 + .085 * sin(q) - .06 * cos(a), cos(a) * (r + .055 * cos(q)) * .9]; }, { coul: (u, v) => mixe(NUIT, C(0x6f68c0),
      .5 + .5 * sin(u * 60)) }),
      ...[[1, 0], [.8, .25]].map(([L, d]) => grille(4, 14, (u, v) => [-.42 - v * .58 * L, 1.6 - v * v * .55 - d * v + (u - .5) * .24 * (.6 + .5 * v), .05 - d + .1 * sin(v * 5)],
        { ferme: false, coul: (u, v) => mixe(NUIT, C(0x6f68c0), v), onde: (u, v) => v * v,
        lis: (u, v) => [LAITONC, .5 + (v - .93) * 14] }))] });
  },
};
// une seule maille pour toutes les pages d'un groupe
function fondre(g) {
  const L = g.children.filter(o => o.isMesh && o.material.map); let n = 0; const P = [], N = [], U = [], I = [];
  for (const { geometry: q } of L) { P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array);
    I.push(...Array.from(q.index.array, i => i + n)); n += q.attributes.position.count; }
  const q = new T.BufferGeometry; q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    q.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); q.setIndex(I);
  g.add(new T.Mesh(q, L[0].material)); L.forEach(o => g.remove(o));
}

// ---------------------------------------------------------------- mouvement ; s = poids des états (humeur), arme = élan, coup = 1 à 0,45 s
const ANIMS = {
  ronce(n, t, s, te, arme, coup) {
    // trottine en boule ; le fouet se cabre puis claque par-dessus la tête ; apaisée, elle se couche et bourgeonne
    const r = sin(t * 2), p = t * 9, viv = 1 - s.v; n.tout.position.set(0, s.m * abs(sin(p)) * .07 + arme * .05, coup * .75 - arme * .3 - s.h * .35);
      n.tout.rotation.set(coup * .12 - arme * .16 - s.h * .22, 0, s.c * sin(t * 42) * .014);
    n.torse.position.set(0, 1.12 + r * .02 * viv - s.v * .42 - s.c * .16, 0); n.torse.rotation.set(-.1 - arme * .14 + coup * .22 + s.c * .16 - s.v * .1,
      sin(t * .8) * .12 * viv * (1 - s.c), s.v * .16 + sin(t * 1.3) * .03 * viv + s.h * .16);
    n.torse.scale.set(1 + r * .012 + s.c * .06, 1 - r * .012 + s.c * .06, 1 + s.h * -.1);
    for (const [k, f, x] of [['pAG', 0, 1], ['pRD', 0, -1], ['pAD', PI, -1], ['pRG', PI, 1]]) { const av = k[1] === 'A';
      n[k].rotation.set(s.m * sin(p + f) * .5 - (av ? .3 : -.2) * arme + coup * (av ? -.25 : .2), 0, x * (s.v * .75 + s.c * .2));
      n[k].position.y = .78 - s.v * .3 - s.c * .08 + s.m * max(0, cos(p + f)) * .06; }
    const f = [-.5 + r * .06, .3, .5 + r * .1, .55 + r * .1]; [0, 1, 2, 3].forEach(i => { const o = sin(t * 1.7 - i * .7) * .14 * viv;
      n['f' + i].rotation.set(f[i] * viv - arme * [.3, .35, .4, .4][i] + coup * [1.0, .42, .1, -.1][i] + s.c * ([-.1, -.15, .5, .7][i] + sin(t * 26 + i) * .05) - s.v * [1.25,
      .35, .3, -.4][i], 0, o + s.v * .3); });
    n.bouton.scale.setScalar(1 + s.c * (.75 + .12 * sin(t * 20)) + coup * .3); const po = s.v > .5 ? lisse(.5, 1, s.v) : 0; n.pousse.scale.setScalar(max(.001, po * 1.7));
      n.pousse.rotation.z = sin(t * 2) * .1; n.pousse.visible = po > .01;
  },
  pupitre(n, t, s, te, arme, coup) {
    // bat des pages ; se cabre puis claque les deux ailes vers l'avant ; apaisé, il les replie avec soin et dort debout
    const viv = 1 - s.v, r = sin(t * 2.4), bat = r * .22 * viv; n.tout.position.set(0, .2 * viv + sin(t * 2) * .08 * viv + arme * .22 + s.c * .1,
      coup * .8 - arme * .25 - s.h * .4); n.tout.rotation.set(arme * -.22 + coup * .24 - s.h * .24 + s.m * .14, 0, s.c * sin(t * 40) * .014 + s.h * .1);
    n.tete.position.y = 2.1 + sin(t * 2.4 + .6) * .02 - s.v * .1; n.tete.rotation.set(.06 + r * .02 - arme * .25 + coup * .3 + s.c * .18 - s.h * .3 + s.v * .34,
      sin(t * .9) * .2 * viv * (1 - s.c - s.e), sin(t * 1.3) * .06 * viv + s.v * .1 + s.h * .16);
    n.livre.rotation.set(-.1 + sin(t * 1.2) * .03 + s.h * 1.1 + coup * .9 + s.v * .2, 0, 0); n.livre.position.y = -.39 - s.h * .06 + s.c * .05;
      n.plume.rotation.z = -.35 + sin(t * 2.2) * .08 - s.h * .4 + s.c * sin(t * 30) * .06;
    for (const [k, q] of [['aileG', 1], ['aileD', -1]]) { n[k].rotation.set(-s.v * .1, q * (bat + arme * .55 - coup * 1.15 + s.c * -.35 - s.v * 1.3 + s.h * .5),
      q * (sin(t * 2.4 + 1) * .1 * viv + arme * .35 - coup * .1 + s.c * (.5 + sin(t * 24) * .06) - s.v * .75 - s.h * .3)); n[k].scale.set(1 - s.v * .22, 1, 1); }
    n.corps.rotation.y = sin(t * 1.1) * .06 * viv; for (let k = 0; k < 3; k++) n['pied' + k].rotation.x = (sin(t * 3 + k * 2) * .07 + s.m * sin(t * 8 + k * 2) * .25) * viv;
    n.vol.rotation.y = t * .7 + coup * .6; n.vol.position.y = .9 + sin(t * 1.4) * .08 - s.v * .72; n.vol.scale.setScalar(1 - s.c * .3 + arme * .1);
  },
  metronome(n, t, s, te, arme, coup) {
    // tic, tac : la caisse penche avec le balancier ; il s'abat devant lui à l'impact ; apaisé, il s'arrête sur tic
    const viv = 1 - s.v, y = sin(t * PI * 1.1), tic = sign(y) * pow(abs(y), .7) * viv * (1 - s.c), vite = sin(t * 17) * s.c * .34, p = t * 8,
      bal = (tic * .42) * (1 - s.e) + vite;
    n.tout.position.set(0, s.m * abs(sin(p)) * .05, coup * .7 - arme * .3 - s.h * .32); n.tout.rotation.set(coup * .2 - arme * .2 - s.h * .2, 0,
      s.m * sin(p) * .06 + s.c * sin(t * 44) * .012);
    n.torse.position.y = .58 - s.v * .3 - s.c * .08 - coup * .06; n.torse.rotation.set(-s.v * .08 + s.c * .08, sin(t * .7) * .06 * viv, -tic * .045 + s.v * .13 + s.h * .1);
      n.torse.scale.set(1 + s.c * .05 + coup * .05, 1 + abs(tic) * .012 - s.c * .05 - coup * .07 + arme * .06 - s.h * .06, 1 + s.c * .05);
    n.balancier.rotation.set(coup * 1.5 - arme * .35, 0, bal * .95 + s.h * .7 * sin(te * 26) - s.v * 1.0);
      n.bout.scale.setScalar(1 + s.c * (1.3 + .35 * sin(t * 17)) + coup * .6 - s.v * .4); n.cle.rotation.x = t * 1.6 * (1 - lisse(.9, 1, s.v));
    n.cloche.rotation.z = -tic * .16 + s.c * sin(t * 34) * .22 + s.h * .4; const fr = max(s.c, arme, coup * .8);
    for (const [k, q] of [['sourcilG', 1], ['sourcilD', -1]]) { n[k].rotation.z = q * (.2 - s.v * .42 - s.h * .6 + fr * .35);
      n[k].position.y = .2 + sin(t * 1.2) * .008 - fr * .035 + s.h * .05 - s.v * .03; }
    for (const [k, f, x] of [['pAG', 0, 1], ['pRD', 0, -1], ['pAD', PI, -1], ['pRG', PI, 1]]) { n[k].rotation.set(s.m * sin(p + f) * .45 - (k[1] === 'A' ? .25 : 0) * arme, 0,
      x * (s.v * .5 + s.c * .1)); n[k].position.y = .62 - s.v * .1 + s.m * max(0, cos(p + f)) * .05; }
  },
};
export function animer(g, t, te, etat, id) {
  temps.value = t; const n = noms(g), s = humeur(g, t, te, etat); expression(n, s.expr); ANIMS[id](n, t, s, te, max(0, -s.a) / .55, max(0, s.a));
  n.tout.scale.setScalar(1 + s.c * (.09 + .025 * sin(t * 13))); n.visage.material.emissiveIntensity = .28 + s.c * .3; // la menace se voit de loin : il enfle et son visage s'éclaire
}
