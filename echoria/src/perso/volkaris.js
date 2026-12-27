// Volkaris : Ampliroc (golem de lave dont le ventre est un haut-parleur) et Cymbalier (bélier guerrier aux deux cymbales).
import { T, C, mixe, lisse, place, tissu, lum, surface, drape, aj, grp } from '../formes.js';
import { PEAU, METAL, peint, boyau, tourne, boule, cone, cyl, tore, boite, plaque, goutte, yeux, ondes, propage, rythme, regard } from './jazzara.js';
const { sin, cos, PI, max, min, pow, abs } = Math;
// roche taillée : une sphère rabotée par des plans tirés au hasard (graine s), donc facettes larges et arêtes douces
const roche = (c, p, e, s = 1, r = [0, 0, 0], q = 20) => {
  let k = s * 7919 % 2147483647; const al = () => (k = k * 16807 % 2147483647) / 2147483647, g = new T.SphereGeometry(1, q, Math.round(q * .75)),
    a = g.attributes.position, v = new T.Vector3;
  const plans = Array.from({ length: 15 }, () => [new T.Vector3(al() - .5, al() - .5, al() - .5).normalize(), .74 + al() * .16]);
  for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); for (const [d, l] of plans) { const x = v.dot(d) - l; if (x > 0) v.addScaledVector(d, -x);
    } a.setXYZ(i, v.x, v.y, v.z); }
  g.scale(...(Array.isArray(e) ? e : [e, e, e]).map(x => x * 1.12)); g.computeVertexNormals();
  // recolle la couture de la sphère
  const n = g.attributes.normal, K = q + 1; for (let i = 0; i * K + q < a.count; i++) { const x = i * K, y = x + q; v.set(n.getX(x) + n.getX(y), n.getY(x) + n.getY(y),
    n.getZ(x) + n.getZ(y)).normalize(); n.setXYZ(x, v.x, v.y, v.z); n.setXYZ(y, v.x, v.y, v.z); }
  return peint(place(g, p, r), c);
};
const PIERRE = 0x7e5a66, PIERRE2 = 0x5e4150, CAISSE = 0x35223c, LAVE = 0xff6a1f, OR = 0xf2b13c, CREME = 0xf3dfb8;
const LAINE = 0x3d3160, ROUGE = 0xd42f3c, CORNE = 0xf0dcb4, GRIS = 0xa694b8;
// cymbale : disque martelé, cloche au centre, face vers +Z
const cymbale = (R, z = 0, N = 44) => place(tourne([[0, .13], [.12, .125], [.2, .07], [.3, .05], [.55, .03], [.8, .012], [1, 0], [1, -.02], [.8, -.012], [.3, .02],
  [.2, .04], [0, .09]].map(([r, y]) => [r * R, y * R]), (x, y, zz) => { const r = Math.hypot(x, zz) / R;
  return mixe(C(0xffcf57), C(0xc9852c), r < .24 ? .1 : .4 + .5 * sin(r * 34)); }, undefined, { K: 36, N }), [0, 0, z], [PI / 2, 0, 0]);
export const CREER = {
  ampliroc(G) {
    const g = grp(G, 'taille'); g.scale.setScalar(.86);
    const feu = lum(LAVE, 1.1); G.userData.feu = feu;
    for (const s of [1, -1]) { const j = grp(g, s > 0 ? 'jambeG' : 'jambeD', [s * .45, .62, -.05]);
      aj(j, [roche(PIERRE2, [0, -.12, 0], [.27, .32, .28], 3 + s), roche(PIERRE, [s * .04, -.44, .08], [.33, .2, .4], 8 + s)], PEAU);
      aj(j, [boule(LAVE, [0, -.29, .04], [.23, .06, .25])], feu); }
    // caisse : coffre de bois noir cerné de pierre, baffle au ventre
    const c = grp(g, 'corps', [0, 1.28, 0]);
    aj(c, [boite(CAISSE, [0, .05, 0], [1.6, 1.38, .92], .13), boite(CREME, [0, .02, .44], [1.36, 1.14, .1], .05), boite(CAISSE, [0, .02, .47], [1.24, 1.02, .1], .05),
      roche(PIERRE, [.78, .58, 0], [.42, .34, .5], 21), roche(PIERRE, [-.78, .58, 0], [.42, .34, .5], 22), roche(PIERRE2, [.72, -.55, .05], [.26, .24, .46], 23),
      roche(PIERRE2, [-.72, -.55, .05], [.26, .24, .46], 24),
      roche(PIERRE, [0, .5, -.42], [.72, .5, .32], 25), roche(PIERRE2, [.3, -.1, -.5], [.5, .5, .22], 26), roche(PIERRE2, [-.36, -.2, -.48], [.4, .4, .2], 27)], PEAU);
    // dos hérissé : pointes de basalte
    aj(c, [[-.5, .82, -.3, .35], [0, .9, -.45, 0], [.5, .82, -.3, -.35], [-.28, .5, -.68, .3], [.3, .5, -.68, -.3]].map(([x, y, z, r],
      i) => place(tourne([[.2, -.1], [.17, .12], [.09, .34], [0, .5]], PIERRE2, 0xb98a80, { K: 7, doux: false }), [x, y, z], [-.55 - (i > 2 ? .6 : 0), 0, r])), PEAU);
    // haut-parleur : saladier, membrane de lave, dôme
    aj(c, [tore(OR, [0, .02, .54], .47, .055), ...[0, 1, 2, 3, 4, 5].map(k => boule(OR, [cos(k * PI / 3 + .5) * .47, .02 + sin(k * PI / 3 + .5) * .47, .6],
      [.035, .035, .025], [0, 0, 0], 10)), ...[1, -1].map(s => boite(OR, [s * .72, -.56, .34], [.2, .2, .3], .05))], METAL);
    const b = grp(c, 'membrane', [0, .02, .52]); aj(b, place(tourne([[.44, .02], [.4, .05], [.36, .0], [.2, -.14], [.14, -.17]], (x, y, z) => mixe(C(0xffd257),
      C(0xff5a18), (Math.hypot(x, z) - .14) * 5)), [0, 0, 0], [PI / 2, 0, 0]), new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xff5a18,
      emissiveIntensity: .55, side: T.DoubleSide, roughness: .8 })); aj(b, boule(CAISSE, [0, 0, -.1], [.17, .17, .11]), PEAU);

    // tête d'ampli : sourcil de pierre, yeux, boutons de réglage en guise de dents
    const t = grp(c, 'tete', [0, .86, .3]); aj(t, [boite(CAISSE, [0, .2, 0], [.98, .5, .56], .1), roche(PIERRE, [0, .46, .06], [.56, .15, .36], 31),
      roche(PIERRE2, [.53, .2, 0], [.1, .24, .24], 32), roche(PIERRE2, [-.53, .2, 0], [.1, .24, .24], 33), boite(CREME, [0, .045, .27], [.8, .15, .06], .03)], PEAU);
    aj(t, [-2, -1, 0, 1, 2].flatMap(k => [cyl(OR, [k * .145, .045, .32], .052, .045, .07, [PI / 2, 0, 0], 14), boite(CAISSE, [k * .145 + .012 * k, .06, .36],
      [.014, .05, .014], .004, [0, 0, -k * .5])]), METAL);
    yeux(t, { x: .24, y: .25, z: .27, r: .115, globe: 0xffd257, peau: PIERRE, h: -.05, ferme: .28, tour: .12, haut: .95, eclat: .95 });
    // crête de lave, iroquoise de rocker
    const k = grp(t, 'crete', [0, .52, 0]); aj(k, [[.3, .14, .3], [.13, .17, .52], [-.06, .18, .66], [-.25, .16, .56], [-.42, .13, .4]].map(([z, r, h],
      i) => goutte(0xff7a22, [0, .04, z], r * .8, h, [-.25 - i * .16, 0, 0], 0xffcf4a)), new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xff5a10,
      emissiveIntensity: .5, roughness: .8 }));
    // grands bras : cœur de lave entre les blocs, poings au sol
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', a = grp(c, 'bras' + n, [s * 1.0, .5, .05]), v = grp(a, 'avant' + n, [s * .14, -.66, 0]);
        aj(a, roche(PIERRE, [s * .06, -.26, 0], [.27, .34, .28], 41 + s), PEAU); aj(a, boyau([[0, -.3, 0], [s * .14, -.66, 0], [s * .14, -.8, .02]], .15, LAVE), feu);
      aj(v, [roche(PIERRE, [s * .02, -.32, .04], [.36, .38, .38], 51 + s, [0, 0, 0], 24), roche(PIERRE2, [s * .02, -.76, .12], [.34, .25, .36], 61 + s),
        ...[-1, 0, 1].map(i => roche(PIERRE, [s * .02 + i * .2, -.82, .4], [.12, .15, .13], 71 + i, [0, 0, 0], 12)), roche(PIERRE, [-s * .3, -.72, .24], [.12, .13, .16],
        81, [0, 0, 0], 12)], PEAU);
      aj(v, [boule(LAVE, [s * .02, -.62, .08], [.27, .05, .29]), boyau([[s * .1, -.1, .36], [s * -.04, -.24, .43], [s * .08, -.36, .43], [s * -.02, -.5, .38]],
        [.01, .026, .026, .008], LAVE, LAVE, { K: 6, N: 14 })], feu);
    }
    // câble jack arraché
    const q = grp(c, 'cable', [-.5, -.35, -.55]); aj(q, boyau([[0, 0, 0], [-.3, -.35, -.25], [-.7, -.62, -.1], [-.85, -.78, .3], [-.6, -.84, .62]], .042, ROUGE, ROUGE,
      { K: 8, N: 40 }), PEAU); aj(q, [cyl(OR, [-.5, -.83, .7], .06, .05, .2, [PI / 2, .8, 0]), cyl(CREME, [-.37, -.82, .83], .028, .02, .2, [PI / 2, .8, 0], 10)], METAL);
    ondes(g, 'son', [0, .06, 1.2], [-PI / 2, 0, 0], LAVE); ondes(b, 'boum', [0, 0, .1], [0, 0, 0], 0xffb03a, 1);
  },
  cymbalier(G) {
    const g = grp(G, 'taille'); g.scale.setScalar(.92);
    for (const s of [1, -1]) { const j = grp(g, s > 0 ? 'jambeG' : 'jambeD', [s * .28, .82, 0]);
      aj(j, [boule(LAINE, [s * .02, -.1, 0], [.25, .3, .27]), boyau([[s * .02, -.3, 0], [s * .04, -.5, -.05], [s * .04, -.66, 0]], [.15, .1, .1], GRIS),
      boule(LAINE, [s * .04, -.55, 0], [.17, .1, .17])], PEAU); aj(j, [tourne([[.19, 0], [.17, .1], [.12, .2], [0, .2]], 0x2a1f44, 0x4a3a6c, { K: 20 }).translate(s * .04,
      -.82, .04), tore(0xf2b13c, [s * .04, -.62, .02], .13, .03, [PI / 2, 0, 0])], METAL); }
    const c = grp(g, 'corps', [0, .9, 0]);
    // plastron rouge, ceinture, jupe de cuir
    aj(c, tourne([[0, -.1], [.36, -.08], [.44, .15], [.54, .5], [.5, .76], [.3, .95], [0, 1]], ROUGE, undefined, { K: 36 }), METAL);
    aj(c, [drape({ y0: .12, y1: -.42, r: [.43, .52, .6], plis: 8, amp: .1, dech: .1, c0: C(0x3d3160), c1: C(0x5b3f86), bord: C(0xf2b13c), s: 1, onde: .4 })], tissu);
    aj(c, [tore(0xf2b13c, [0, .1, 0], .46, .06, [PI / 2, 0, 0]), place(cymbale(.17, 0, 14), [0, .1, .47]),
      ...[1, -1].flatMap(s => [.36, .56].map(y => boule(0xf2b13c, [s * .27, y, .4 + (y - .36) * .1], [.05, .05, .04]))),
      plaque([[0, .16], [.09, .02], [.04, .02], [.09, -.14], [-.06, -.0], [-.0, .0], [-.05, .16]], .04, 0xf2b13c, [0, .52, .53], [-.1, 0, 0], false)], METAL);
    // col de laine, boucles rondes
    const bou = (n, R, y, r, z = 0, f = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI + f;
      return boule(i % 2 ? LAINE : 0x524380, [sin(a) * R, y + .04 * sin(i * 5), cos(a) * R * .9 + z], r * (1 + .15 * sin(i * 3)), [0, 0, 0], 12); });
    aj(c, [...bou(11, .42, .86, .2), ...bou(9, .3, 1.02, .19, -.03, .3)], PEAU);
    // tête de bélier : museau long, anneau, cornes enroulées
    const t = grp(c, 'tete', [0, 1.16, .16], [.1, 0, 0]);
    aj(t, [boule(GRIS, [0, .1, 0], [.33, .34, .32]), boyau([[0, .1, .05], [0, -.02, .32], [0, -.12, .56]], [.27, .22, .17], GRIS, 0xc9b8d4, { K: 20 }),
      boule(0x5a4676, [0, -.04, .7], [.12, .07, .06]), ...[1, -1].flatMap(s => [boule(0x2a1f44, [s * .055, -.05, .745], [.025, .02, .02]),
      goutte(GRIS, [s * .3, .12, -.02], .1, .34, [.3, 0, -s * 2.0])]), boyau([[-.12, -.21, .62], [0, -.185, .7], [.12, -.21, .62]], [.008, .016, .008], 0x2a1f44,
      0x2a1f44, { K: 6, N: 12 }), ...bou(9, .22, .36, .15, 0), boule(LAINE, [0, .42, .12], .16), goutte(LAINE, [0, -.3, .5], .09, .3, [PI, 0, 0])], PEAU);
    aj(t, [tore(0xf2b13c, [0, -.13, .74], .075, .02)], METAL);
    yeux(t, { x: .19, y: .14, z: .26, r: .105, globe: 0xffe08a, peau: 0x8f7ba6, h: -.22, ferme: .2, tour: .5, haut: 1 });
    const corne = s => { const P = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * 4.9 - 1.35, r = .4 - i * .0125;
      P.push([s * (.27 + i * .031), .12 + sin(-a) * r * -1 * -1 + .02, -.14 - cos(a) * r * -.0 + -cos(a) * r * .9 + .12]); } return boyau(P, [.15, .15, .13, .1, .03],
      (u, v) => (v * 13) % 1 < .24 ? C(0xb8925e) : C(CORNE), 0, { K: 12, N: 48 }); };
    aj(t, [corne(1), corne(-1)], PEAU);
    // coiffe charleston : deux petites cymbales sur une tige
    const h = grp(t, 'coiffe', [0, .5, -.02], [-.12, 0, 0]); aj(h, [place(cymbale(.42, 0, 20), [0, 0, 0], [PI / 2, 0, 0]), cyl(CREME, [0, .1, 0], .025, .025, .5,
      [0, 0, 0], 10), boule(ROUGE, [0, .38, 0], .06)], METAL); aj(grp(h, 'charley', [0, .07, 0]), place(cymbale(.42, 0, 20), [0, 0, 0], [-PI / 2, 0, 0]), METAL);
    // bras tendus de côté : tourner autour de Y les ramène devant, cymbale contre cymbale
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', b = grp(c, 'bras' + n, [s * .46, .68, .04]), a = grp(b, 'avant' + n, [s * .4, 0, 0]), y = grp(a, 'cym' + n, [s * .46, 0, .04]);
      aj(b, [boule(LAINE, [s * .06, .04, 0], [.24, .22, .24]), boule(0x524380, [s * .24, .0, 0], [.2, .17, .18])], PEAU);
        aj(b, [place(tourne([[.27, 0], [.25, .1], [.15, .2], [0, .24]], ROUGE, 0xef5a4a, { K: 24 }), [s * .03, .1, 0], [0, 0, -s * .5]), cone(0xf2b13c, [s * .14, .36, 0],
        .06, .2, [0, 0, -s * .5])], METAL);
      aj(a, [boyau([[0, 0, 0], [s * .2, 0, 0], [s * .44, 0, 0]], [.13, .13, .1], GRIS, GRIS, { art: true }), boule(GRIS, [s * .46, 0, -.03], [.13, .13, .12])], PEAU);
        aj(a, [boyau([[s * .1, 0, 0], [s * .36, 0, 0]], [.165, .14], ROUGE), tore(0xf2b13c, [s * .36, 0, 0], .13, .03, [0, PI / 2, 0])], METAL);
      aj(y, [cymbale(.62, .1), tore(0x8a4f1a, [0, 0, .1], .615, .016), tore(ROUGE, [0, 0, .14], .1, .028, [0, 0, 0], 2 * PI, 20)], METAL);
    }
    ondes(g, 'son', [0, 1.5, .9], [0, 0, 0], 0xffc84a, 2);
  },
};
export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vie = 1 - v; regard(R, t, id === 'ampliroc' ? .6 : 2.1);
  if (id === 'ampliroc') {
    // respire comme un ampli qui ronfle ; lève les deux poings puis les abat ; vaincu : se tasse, lave refroidie
    const p = t * 4.6, r = sin(t * 1.9), boum = pow(max(0, sin(t * 3.8)), 6);
    g.position.set(c * sin(t * 40) * .014, m * abs(sin(p)) * .05 - v * .1, -prep * .15 + coup * .4 - h * .3); g.rotation.set(-h * .14, 0, m * sin(p) * .07);
    n.corps.position.y = 1.28 + r * .02 - v * .42 - coup * .14 - c * .1; n.corps.rotation.set(-prep * .22 + coup * .34 + c * .16 + v * .3 + m * .08, m * sin(p) * .1,
      v * -.08); n.corps.scale.set(1 + c * .03 + r * .006, 1 - r * .008, 1);
    n.tete.rotation.set(-coup * .2 + v * .35 - h * .3 + sin(t * 1.3) * .03, sin(t * .7) * .16 * vie * (1 - prep - coup), h * .16 + v * .14); n.tete.position.y = .86 - v * .08;
    n.crete.scale.set(1 + c * .15, (1 + .09 * sin(t * 7) + c * .5 + prep * .35) * (1 - v * .72), 1); n.crete.rotation.x = sin(t * 5) * .04 - coup * .3;
    n.membrane.position.z = .52 + (boum * .05 + c * sin(t * 30) * .05 - prep * .1 + coup * .16) * vie - v * .05; n.membrane.scale.setScalar(1 + coup * .06);
    g.userData.feu.emissiveIntensity = (.95 + .25 * boum + c * 1.1 + coup * .8 + prep * .5) * (1 - v * .93); g.userData.feu.color.set(LAVE).lerp(NOIRCI, v * .8);
    n.jambeG.rotation.x = m * sin(p) * .5; n.jambeD.rotation.x = -m * sin(p) * .5; n.jambeG.position.y = .62 + m * max(0, cos(p)) * .1;
      n.jambeD.position.y = .62 + m * max(0, -cos(p)) * .1;
    for (const [k, s] of [['G', 1], ['D', -1]]) { n['bras' + k].rotation.set(-prep * 2.5 - coup * 1.05 - c * .5 + m * -s * sin(p) * .45 - v * .1 + h * .3 + r * .02, 0,
      s * (.1 + prep * .12 - coup * .22 + c * .3 + h * .35 + v * .16)); n['avant' + k].rotation.set(-.1 - prep * .5 + coup * .35 - c * .65 - v * .2 - h * .4, 0,
      -s * (.08 + coup * .1 + c * .25)); }
    n.cable.rotation.set(0, sin(t * 1.4) * .12 + m * sin(p) * .2, 0); n.cable.position.y = -.35 + v * .4; propage(n.son, elan, 3.6, .25);
      propage(n.boum, c * vie * ((t * 1.6) % 1), 1.6, .8);
  } else {
    // cymbales en garde ; ouvre grand les bras puis les claque devant ; vaincu : à genoux, cymbales au sol
    const p = t * 6.2, r = sin(t * 2.2), cl = etat === 'attaque' ? sin(max(0, te - .45) * 60) * coup * .05 : 0;
    g.position.set(cl, m * abs(sin(p)) * .06 - v * .5, -prep * .25 + coup * .7 - h * .4); g.rotation.set(-h * .22, 0, m * sin(p) * .05);
    n.corps.position.y = .9 + r * .012; n.corps.rotation.set(-prep * .2 + coup * .22 + v * .22 + m * .1 + c * .12, m * sin(p) * .12, 0);
      n.corps.scale.set(1 + r * .01 + prep * .05, 1, 1 + r * .012 + prep * .08);
    n.tete.rotation.set(.1 + prep * -.3 + coup * .25 + c * .4 + v * .55 - h * .4 + r * .02, sin(t * .8) * .2 * vie * (1 - prep - coup - c), h * .25 + v * .12);
    n.charley.position.y = .07 + .06 * max(0, sin(t * 4.4)) * vie + c * .05 * abs(sin(t * 18)) + h * .16; n.coiffe.rotation.z = h * .3 + v * .3;
      n.coiffe.rotation.x = -.12 + sin(t * 2.2) * .03;
    n.jambeG.rotation.x = m * sin(p) * .7 + v * 1.25 - coup * .4; n.jambeD.rotation.x = -m * sin(p) * .7 + v * 1.25 + coup * .35;
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      const garde = .62 + c * .55; n['bras' + k].rotation.set(0, -s * (garde - prep * 1.0 + coup * .86 - c * coup - v * .35 + m * s * sin(p) * .25 - h * .5),
        s * (-.5 + r * .03 + prep * .55 + coup * .42 + c * .3 + v * .04 + h * .5 + m * .1)); n['avant' + k].rotation.set(0, -s * (.28 + coup * .1 - prep * .25 + c * .35),
        s * (.12 - v * .15));
      n['cym' + k].rotation.set(sin(t * 2.2 + s) * .05 + c * sin(t * 36) * .06 - v * .45, s * (.35 - coup * .76 + c * .5 - prep * .2 + cl * 3), 0);
        n['cym' + k].scale.setScalar(1 + coup * .08);
    }
    propage(n.son, elan, 3, 1);
  }
}
const NOIRCI = C(0x4a2a4a);
