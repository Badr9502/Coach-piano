// Noctaria : Choriste (nonne-orgue spectrale en pleurs) et Gargorgue (gargouille aux ailes en tuyaux d'orgue).
import { T, C, mixe, lisse, place, tissu, lum, surface, drape, manche, aj, grp } from '../formes.js';
import { PEAU, METAL, peint, boyau, tourne, boule, cone, tore, boite, goutte, plaque, yeux, ondes, propage, rythme, regard } from './jazzara.js';
import { crane, calque, visage, expression, mailles } from './echos2.js';
const { sin, cos, PI, max, min, pow, abs } = Math;
const NUIT = C(0x4a3f96), NUIT2 = C(0x2c2566), OS = 0xf3e8dc, SANG = 0xc92c50, ETAIN = 0xc9bfe6, OR = 0xe8b04a, PIERRE = 0x8c9cc4, PIERRE2 = 0x5d6a9a, VITRAIL = 0x5fd0f0;
// tuyau d'orgue debout sur y = 0 : pied conique, bouche sombre à lèvre, sommet ouvert ou pointu
const tuyau = (h, r, c = ETAIN, pointe = 0) => [tourne([[r * .3, 0], [r, h * .17], [r, h * .18], [r, h], ...(pointe ? [[0, h + pointe]] : [[r * .78, h],
  [r * .78, h - .05], [0, h - .05]])], c, undefined, { doux: false, K: 14 }), boite(NUIT2, [0, h * .27, r * .93], [r * 1.05, h * .085, r * .35], r * .1),
  boite(OR, [0, h * .215, r * .95], [r * 1.25, .022, r * .4], .008)];
export const CREER = {
  choriste(G) {
    const g = grp(G, 'taille'), c = grp(g, 'corps', [0, .34, 0]); g.scale.setScalar(.87);
    // robe-cloche et étole ; l'ourlet flotte au-dessus d'une couronne de tuyaux
    const robe = grp(c, 'robe', [0, 0, 0]); aj(robe, drape({ y0: 1.5, y1: .1, r: [.16, .3, .36, .52, .78], plis: 9, amp: .13, dech: .16, c0: NUIT, c1: NUIT2, bord: C(OR),
      s: 2, onde: .6 }), tissu);
    aj(robe, surface(10, 34, (u, v) => { const l = .15 + .1 * v, y = 1.36 - v * 1.12, r = v < .3 ? .24 + v * .33 : .34 + pow((v - .3) / .7, 1.7) * .44;
      return [(u - .5) * 2 * l, y, r + .035 + .02 * sin(v * 9) - pow(abs(u - .5), 2) * .1]; }, (u, v) => abs(u - .5) > .38 || v > .95 ? C(OR) : C(SANG),
      (u, v) => v * v * .5), tissu);
    const k = grp(c, 'jupon', [0, .14, 0]); aj(k, Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 2 * PI + .28, h = .3 + .13 * abs(cos(a / 2)) + (i % 2) * .05;
      return tuyau(h, .075).map(q => place(place(q, [0, -h, 0]), [sin(a) * .56, 0, cos(a) * .56], [0, a, 0])); }).flat(), METAL);
    // rosace de vitrail sur la poitrine
    aj(c, [tore(OR, [0, 1.17, .335], .125, .024), ...[0, 1, 2, 3, 4, 5].map(i => boule(i % 2 ? VITRAIL : 0xffd36a, [sin(i * PI / 3) * .068, 1.17 + cos(i * PI / 3) * .068,
      .335], [.032, .042, .022], [0, 0, -i * PI / 3], 12)), boule(0xff6a86, [0, 1.17, .345], [.032, .032, .025])], PEAU, [0, 0, .06], [-.05, 0, 0]);
    // tête : visage d'os, guimpe, voile
    const t = grp(c, 'tete', [0, 1.62, .04]); t.scale.setScalar(1.24); aj(t, [peint(place(new T.SphereGeometry(1, 30, 14, 0, 2 * PI, 0, PI * .36),
      [0, .19, .05], [.12, 0, 0], [.3, .325, .29]), 0xffffff), tore(OR, [0, .345, .075], .275, .014, [PI / 2 + .12, 0, 0]), boule(0xffffff, [0, -.1, -.01],
      [.25, .1, .22])], PEAU);
    // visage peint : grands yeux embués, larmes qui brillent, joues roses
    const face = crane((x, y, z) => [x * .27, .19 + y * .29, .05 + z * .25], { K: 44, N: 30, coul: (x, y) => mixe(C(OS), C(0xd9c8f0), lisse(.2, -.9, y)) }); mailles(t,
      { peau: [face] });
    t.add(calque(face, [-.26, .26, -.09, .37], visage('choriste', { fen: [-.26, .26, -.09, .37], joues: { x: .165, y: .085, r: .055, c: '#f0608a' },
      yeux: { x: .108, y: .19, l: .082, h: .098, iris: ['#3a2a8a', '#6fd6f0', '#d8f6ff'], cils: 2, penche: -.12, lourd: .22, trait: 1.1 },
      sourcils: { x: .108, y: .3, l: .062, e: .016, c: '#6a5a9a', penche: -.3 },
      dessus(x) { x.strokeStyle = '#c98aa8'; x.lineWidth = .006; x.lineCap = 'round'; x.beginPath(); x.moveTo(-.012, .118); x.quadraticCurveTo(0, .108, .012, .118); x.stroke();
        for (const s of [-1, 1]) for (const [a, b, w] of [[.108, .065, .017], [.128, .028, .011]]) { const g = x.createLinearGradient(0, b - w, 0, b + w * 2.4);
        g.addColorStop(0, '#d8f6ff'); g.addColorStop(1, '#58c8f0');
        x.fillStyle = g; x.strokeStyle = '#2c6fae'; x.lineWidth = .004; x.beginPath(); x.moveTo(s * a, b + w * 2.4); x.quadraticCurveTo(s * a + w * 1.5, b, s * a, b - w);
          x.quadraticCurveTo(s * a - w * 1.5, b, s * a, b + w * 2.4);
        x.fill(); x.stroke(); } } }), { nom: 'visage', ec: .003, eclat: .34 }));
    aj(t, surface(48, 26, (u, v) => { const o = .95 - .25 * v, a = o + u * (2 * PI - 2 * o), R = (v < .35 ? .37 * pow(sin(min(1, v / .35) * PI / 2),
      .6) : .37 + (v - .35) * .42) * (1 + .05 * v * sin(a * 7)); return [sin(a) * R, .58 - v * 1.2 + .1 * pow(1 - v, 3), cos(a) * R * 1.02 - .06 - v * .1];
      }, (u, v) => min(u, 1 - u) < .03 || v > .965 ? C(OR) : mixe(NUIT, NUIT2, v), (u, v) => v * v * .8), tissu);
    aj(t, [boule(0xb02850, [0, 0, 0], [.05, .058, .02]), boule(0x3a1030, [0, 0, .01], [.035, .042, .016])], PEAU, [0, .02, .275], [0, 0, 0], 'bouche').userData.sansTrait = true;
    // auréole gothique : éventail de tuyaux pointus derrière la tête
    const a = grp(t, 'aureole', [0, .2, -.26]); for (let i = 0; i < 1; i++) aj(a, [-4, -3, -2, -1, 0, 1, 2, 3, 4].flatMap(j => tuyau(.62 - abs(j) * .055, .06,
      j % 2 ? OR : ETAIN, .13).map(q => place(place(q, [0, .26, 0]), [0, 0, -.02 * abs(j)], [0, 0, -j * .36]))).concat([tore(OR, [0, 0, 0], .44, .03, [0, 0, 0],
      PI * 1.12).rotateZ(-.19)]), METAL); a.scale.setScalar(.84);
    // bras aux manches en pavillon, mains jointes au repos
    for (const s of [1, -1]) {
      const b = grp(c, 'bras' + (s > 0 ? 'G' : 'D'), [s * .27, 1.36, .02]), m = grp(b, 'avant' + (s > 0 ? 'G' : 'D'), [0, -.34, .02]);
      aj(b, boyau([[0, 0, 0], [s * .03, -.16, 0], [0, -.34, .02]], [.12, .11, .1], NUIT, NUIT, { art: true }), PEAU);
        aj(m, [manche([[0, .02, 0], [0, -.14, .01], [0, -.3, .03]], .1, .2, NUIT, C(SANG), s)], tissu);
        aj(m, [boule(OS, [0, -.33, .03], [.05, .085, .075]), ...[-1, 0, 1].map(k => boyau([[0, -.36, .03 + k * .04], [0, -.45, .03 + k * .042],
        [-s * .012, -.53 + abs(k) * .02, .03 + k * .036]], [.034, .032, .024], OS, OS, { K: 8, N: 10 })), boyau([[0, -.3, .09], [-s * .01, -.36, .14],
        [-s * .01, -.43, .14]], [.03, .028, .022], OS, OS, { K: 8, N: 10 })], PEAU);
    }
    ondes(t, 'son', [0, .04, .4], [0, 0, 0], 0xff6a8f);
  },
  gargorgue(G) {
    const g = grp(G, 'taille'), c = grp(g, 'corps', [0, .78, -.2]);
    // buste ramassé, poitrail clair, arête de petites pointes
    aj(c, [boyau([[0, -.18, -.38], [0, .1, -.22], [0, .38, .12], [0, .52, .34]], [.42, .5, .46, .28], PIERRE2, PIERRE, { K: 26, N: 34 }), boule(0xb9c6e2, [0, .2, .28],
      [.3, .36, .24], [-.5, 0, 0]), ...[[.76, .28, .34], [.72, -.02, .16], [.5, -.33, -.2], [.2, -.62, -.55]].map(([y, z, r]) => cone(PIERRE2, [0, y - .02, z - .1], .085,
      .26, [-.7 + r * .8, 0, 0], 7)), ...[1, -1].map(s => boule(PIERRE, [s * .36, .3, .12], [.22, .24, .24]))], PEAU);
    // collier de fer et clochette d'alto
    aj(c, [tore(SANG, [0, .5, .36], .31, .055, [PI / 2 + .75, 0, 0]), tourne([[.0, .0], [.05, 0], [.075, -.08], [.12, -.17], [.1, -.17], [0, -.12]], OR, undefined,
      { K: 20 }).translate(0, .24, .62)], METAL);
    // tête de molosse grognon, cornes, oreilles, crocs du bas
    const t = grp(c, 'tete', [0, .68, .5]);
    aj(t, [boule(PIERRE, [0, .16, 0], [.41, .35, .36]), boule(PIERRE, [0, .02, .26], [.3, .19, .24]), boule(PIERRE2, [0, -.12, .22], [.29, .12, .24]),
      boule(NUIT2, [0, .11, .48], [.1, .065, .06]), ...[1, -1].flatMap(s => [boule(PIERRE, [s * .15, -.0, .37], [.15, .115, .13]), cone(OS, [s * .17, -.01, .43], .042,
      .17, [.1, 0, 0], 10), goutte(PIERRE, [s * .36, .22, -.06], .15, .42, [-.15, 0, -s * 1.15]), goutte(SANG, [s * .385, .235, .03], .085, .28, [-.05, 0, -s * 1.15]),
      boyau([[s * .2, .42, .02], [s * .36, .66, -.06], [s * .3, .92, .04], [s * .16, 1.0, .16]], [.105, .09, .06, .015], 0xe9dcc6, 0xb89a86),
      boyau([[s * .05, .33, .33], [s * .2, .42, .31], [s * .37, .43, .18]], [.045, .065, .035], PIERRE2, PIERRE2, { K: 10, N: 14 })])], PEAU);
    yeux(t, { x: .185, y: .225, z: .275, r: .14, globe: 0xffd36a, peau: PIERRE2, h: -.12, ferme: .14, tour: .4, haut: 1, eclat: .75 });
    // ailes : buffet d'orgue déployé, tuyaux croissants reliés par une membrane pourpre
    for (const s of [1, -1]) {
      const w = grp(c, 'aile' + (s > 0 ? 'G' : 'D'), [s * .26, .5, -.2]), H = [.62, .82, 1.02, 1.2, 1.06, .84], P = i => [s * (.16 + i * .2), .02 + .16 * sin(i * .55),
        -.05 * i], A = i => -s * (-.08 + i * .13);
      aj(w, H.flatMap((h, i) => tuyau(h, .088 - abs(i - 3) * .006, i % 2 ? OR : ETAIN).map(q => place(q, P(i), [0, 0, A(i)]))), METAL);
      aj(w, [boyau([[0, -.12, 0], [s * .4, .04, .02], [s * .8, .14, -.1], [s * 1.24, .04, -.25]], [.12, .11, .09, .05], PIERRE, PIERRE2),
        goutte(OS, [s * 1.26, .04, -.25], .06, .24, [0, 0, -s * 1.9])], PEAU);
      aj(w, surface(50, 12, (u, v) => { const x = u * 5, i = min(4, Math.floor(x)), f = x - i, h = (H[i] + (H[i + 1] - H[i]) * f) * (.93 - .3 * sin(f * PI)),
        a = A(i) + (A(i + 1) - A(i)) * f, p = P(i), q = P(i + 1), y = .1 + v * (h - .1);
        return [p[0] + (q[0] - p[0]) * f - sin(a) * y, p[1] + (q[1] - p[1]) * f + cos(a) * y, -.05 * x - .05]; }, (u, v) => mixe(C(0x8c1f48), C(SANG), v),
        (u, v) => v * .12), tissu);
    }
    // pattes de lion de pierre
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', a = grp(g, 'bras' + n, [s * .44, 1.06, .02]), j = grp(g, 'jambe' + n, [s * .4, .62, -.5]), gr = (z, y, e) => [-1, 0,
        1].flatMap(k => [boule(PIERRE, [k * .11 * e, y + .07, z + .14 * e], [.08 * e, .075 * e, .12 * e]), cone(OS, [k * .11 * e, y + .045, z + .29 * e], .034, .13,
        [PI / 2 + .25, 0, 0], 8)]);
      aj(a, [boyau([[0, 0, 0], [s * .12, -.38, -.04], [s * .06, -.7, .12], [s * .06, -.94, .16]], [.2, .165, .13, .15], PIERRE, PIERRE2),
        ...gr(.2, -1.06, 1.1).map(q => q.translate(s * .06, 0, 0))], PEAU);
      aj(j, [boule(PIERRE, [s * .1, .0, .06], [.27, .36, .42], [-.4, 0, 0]), boyau([[s * .14, -.2, .26], [s * .16, -.42, .04], [s * .16, -.54, .1]], [.15, .11, .12],
        PIERRE2), ...gr(.16, -.62, 1.1).map(q => q.translate(s * .16, 0, 0))], PEAU);
    }
    const q = grp(c, 'queue', [0, -.25, -.68]); aj(q, [boyau([[0, 0, 0], [.25, -.12, -.4], [.72, .02, -.42], [.95, .42, -.2]], [.13, .09, .065, .045], PIERRE2, PIERRE),
      plaque([[0, -.06], [.17, .04], [.09, .12], [0, .34], [-.09, .12], [-.17, .04]], .06, SANG, [.97, .46, -.18], [0, .3, -.15])], PEAU);
    ondes(g, 'son', [0, .06, 1.0], [-PI / 2, 0, 0], 0xb9a5ff);
  },
};
export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vie = 1 - v; regard(R, t, id === 'choriste' ? 1.9 : .2);
  if (id === 'choriste') {
    // flotte mains jointes et fredonne ; attaque : inspire bras au ciel puis pousse un cri vers l'avant ; vaincu : s'affaisse dans sa robe
    const r = sin(t * 1.7), chant = max(0, sin(t * 2.4)) * vie;
    g.position.set(c * sin(t * 34) * .01, r * .06 * vie + prep * .22 - coup * .04 - v * .1, -prep * .25 + coup * .75 - h * .4);
      g.rotation.set(m * .17 - h * .24, 0, sin(t * 1.1) * .035 * vie + v * .06);
    n.corps.rotation.set(-prep * .2 + coup * .32 + v * .14, m * sin(t * 2.6) * .1, 0); n.corps.position.y = .34 - v * .24;
      n.robe.scale.set(1 + v * .3 + coup * .08, 1 - v * .34 + prep * .05, 1 + v * .3 + coup * .08); n.robe.rotation.y = sin(t * .8) * .08;
    n.jupon.rotation.y = t * .35 * 1; n.jupon.scale.set(1 + prep * .12 + c * .15, (1 + .06 * sin(t * 3.4)) * (1 + c * .25) * (1 - v * .85), 1 + prep * .12 + c * .15);
    n.tete.position.set(0, 1.62 - v * .5, .04 + v * .1); n.tete.rotation.set(-prep * .4 + coup * .02 + v * .2 - h * .35 + c * .2 + r * .03,
      sin(t * .7) * .13 * vie * (1 - coup - prep), sin(t * 1.2) * .06 * vie + h * .22 + v * .16);
    n.bouche.scale.set(.75 + chant * .3 + coup * .75 + c * .1, .45 + chant * .7 + coup * 1.7 + prep * .6 - v * .2 - c * .15, 1);
    n.aureole.scale.setScalar(.84 + prep * .16 + coup * .22 + c * (.14 + .04 * sin(t * 22)) - v * .16); n.aureole.rotation.set(-.1 - v * .5 + coup * .1, 0,
      sin(t * .9) * .05 * vie + h * .25);
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      const ou = max(prep, coup * .9, c * .7, h * .8), bas = v; n['bras' + k].position.set(s * .27, 1.36 - v * .46, .02);
        n['bras' + k].rotation.set(-.5 - prep * 1.35 - coup * .75 - c * .35 + bas * .1 - m * .1, 0, s * (.12 + ou * 1.0 + bas * .1));
        n['avant' + k].rotation.set(-1.25 + ou * .85 + r * .03 + bas * .4, 0, -s * (.8 - ou * .95 - bas * .1));
    }
    const b = (t + 1.1) % 4.1; expression(n,
      etat === 'vaincu' ? (te < .3 ? 'douleur' : 'vaincu') : etat === 'touche' ? 'douleur' : etat === 'attaque' || etat === 'charge' ? 'volonte'
      : b < .13 || chant > .82 ? 'cligne' : 'calme');
    propage(n.son, elan, 3, 1.6);
  } else {
    // respire comme un soufflet, tuyaux frémissants ; attaque : ailes dressées, bond, griffes abattues ; vaincu : couchée comme un chien triste
    const p = t * 6.4, r = sin(t * 1.8), saut = etat === 'attaque' ? sin(PI * lisse(.24, .47, te)) : 0;
    g.position.set(c * sin(t * 38) * .012, saut * .5 + m * abs(sin(p)) * .05, -prep * .3 + coup * .85 - h * .35);
      g.rotation.set(-saut * .2 - h * .1, 0, m * sin(p) * .04 + v * .05);
    n.corps.position.set(0, .78 + r * .012 - v * .36 - c * .12 - prep * .06 + h * .04, -.2); n.corps.rotation.set(-prep * .38 + coup * .2 + c * .08 - h * .28 + v * .14,
      m * sin(p) * .08, 0); n.corps.scale.set(1 + r * .012 + c * .04, 1 + r * .012, 1);
    n.tete.position.y = .68 - v * .2; n.tete.rotation.set(prep * .2 - coup * .12 + c * .22 + v * .22 - h * .35, sin(t * .75) * .28 * vie * (1 - prep - coup - c),
      sin(t * .9) * .05 * vie + h * .25 + v * .2);
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      n['aile' + k].rotation.set(-.12 + coup * .55 - v * .5, s * (.3 + sin(t * 1.8 - .6) * .06 * vie - prep * .4 + coup * .35 - c * .25 + v * .15 - m * .1),
        s * (.0 + sin(t * 1.8) * .05 * vie + prep * .42 - coup * .25 + c * (.28 + .03 * sin(t * 30)) - v * .95 + h * .25)); n['aile' + k].scale.y = 1 + c * .1 + prep * .08;
      const f = s * sin(p); n['bras' + k].rotation.set(m * f * .55 - prep * 1.25 * (1 - saut * .3) - coup * .16 - c * .12 - h * .4 - v * 1.32, 0,
        s * (prep * .25 + h * .2 + v * .28)); n['bras' + k].position.set(s * .44, 1.06 - v * .72 - c * .06 + prep * .15, .02 + coup * .1 + v * .05);
      n['jambe' + k].rotation.set(-m * f * .5 + saut * .8 + coup * .25 + v * .1, s * v * .5, s * v * .3); n['jambe' + k].position.y = .62 - v * .1;
    }
    n.queue.rotation.set(-c * .3 + v * .2, sin(t * 1.9) * .3 * vie * (1 + c) + m * sin(p * .5) * .2, prep * .3 - v * .4);
      propage(n.son, etat === 'attaque' ? max(0, min(1, (te - .45) / .42)) : 0, 3.8, .2);
  }
}
