// Solmara : Oudin (scorpion dont la carapace est un oud et la queue son manche) et Sablier (djinn mélancolique sorti d'un tambour-sablier).
import { T, C, mixe, lisse, place, tissu, lum, surface, ruban, aj, grp } from '../formes.js';
import { PEAU, METAL, peint, boyau, tourne, boule, cyl, tore, boite, plaque, goutte, yeux, ondes, propage, rythme, regard } from './jazzara.js';
const { sin, cos, PI, max, min, pow, abs } = Math;
const TURQ = 0x1fb5ac, TURQ2 = 0x0f6f7c, AMBRE = 0xeda948, BOIS = 0x8c3b22, SOMBRE = 0x4a1f2a, IVOIRE = 0xfff0d0, OR = 0xf7bf45, GRENAT = 0xc42f3f, SABLE = 0xf2c06a,
  SABLE2 = 0xd98f45;
export const CREER = {
  oudin(G) {
    const g = grp(G, 'taille'), c = grp(g, 'corps', [0, .82, 0], [.3, 0, 0]);
    // caisse en demi-poire : ventre à côtes, table claire tournée vers le ciel ; z avant = fond rond, z arrière = départ du manche
    const large = w => .7 * pow(max(0, sin(PI * pow(w, 1.4))), .72) + .1 * (1 - w), zz = w => -.95 + 1.75 * w;
    aj(c, [surface(40, 34, (u, w) => { const a = -PI / 2 + u * PI, L = large(w); return [sin(a) * L, .06 - cos(a) * L * .82, zz(w)]; }, (u, w) => { const k = u * 11 % 1;
      return k < .1 || k > .9 ? C(OR) : Math.floor(u * 11) % 2 ? C(BOIS) : C(0xc4622e); }, () => 0)], tissu);
    const table = [], tour = (w, s) => [s * large(w), zz(w)]; for (let i = 0; i <= 26; i++) table.push(tour(.02 + .98 * i / 26, 1)); for (let i = 25; i > 0;
      i--) table.push(tour(.02 + .98 * i / 26, -1));
    const dalle = (e, ep, y, q) => place(plaque(table.map(([x, z]) => [x * e, -(z * e + (1 - e) * .1)]), ep, q, [0, 0, 0], [0, 0, 0], false), [0, y, 0], [-PI / 2, 0, 0]);
    const rosace = (x, z, r) => [cyl(SOMBRE, [x, .135, z], r, r, .03, [0, 0, 0], 28), tore(TURQ, [x, .15, z], r, .028, [PI / 2, 0, 0]),
      ...[0, 1, 2, 3].map(k => boite(OR, [x, .15, z], [r * 1.7, .02, .022], .008, [0, k * PI / 4, 0])), tore(OR, [x, .15, z], r * .5, .014, [PI / 2, 0, 0])];
    aj(c, [dalle(1.05, .07, .07, TURQ), dalle(.97, .05, .115, AMBRE), ...rosace(0, -.06, .24), ...rosace(-.27, .3, .11), ...rosace(.27, .3, .11),
      boite(SOMBRE, [0, .17, .56], [.5, .07, .09], .03), ...[1, -1].map(s => boule(SOMBRE, [s * .27, .16, .56], [.06, .035, .05]))], PEAU);
    aj(c, [-2, -1, 0, 1, 2].map(i => boyau([[i * .08, .205, .56], [i * .05, .215, -.2], [i * .032, .2, -.9]], .009, IVOIRE, IVOIRE, { K: 5, N: 8 })),
      PEAU).userData.sansTrait = true;
    // queue-manche : quatre segments articulés, sillet, cheviller, dard
    const seg = (o, L, r0, r1, col) => { aj(o, [boyau([[0, 0, 0], [0, L * .5, 0], [0, L, 0]], [r0, (r0 + r1) * .56, r1], col, col, { art: false, K: 16, N: 18 }),
      ...[-1, 0, 1].map(i => boite(IVOIRE, [i * r1 * .5, L * .5, r0 * .98], [.013, L * .96, .013], .004)), tore(OR, [0, .0, 0], r0 * .92, .035, [PI / 2, 0, 0])], PEAU); };
    const q1 = grp(c, 'q1', [0, .06, -.86], [-1.0, 0, 0]); seg(q1, .5, .15, .135, BOIS); const q2 = grp(q1, 'q2', [0, .46, 0], [.6, 0, 0]);
      seg(q2, .5, .14, .125, SOMBRE); const q3 = grp(q2, 'q3', [0, .46, 0], [.7, 0, 0]); seg(q3, .46, .13, .11, BOIS);
    const q4 = grp(q3, 'q4', [0, .44, 0], [.9, 0, 0]); aj(q4, [boyau([[0, -.02, 0], [0, .2, .0], [0, .46, 0]], [.1, .125, .09], SOMBRE),
      ...[1, -1].flatMap(s => [0, 1, 2].map(i => boyau([[s * .06, .1 + i * .13, 0], [s * .2, .1 + i * .13, 0], [s * .28, .1 + i * .13, 0]], [.025, .03, .055], TURQ, TURQ,
      { K: 8, N: 12 })))], PEAU);
    aj(q4, [boule(OR, [0, .54, 0], [.13, .14, .13]), boyau([[0, .54, 0], [0, .72, .03], [0, .82, .2]], [.1, .075, .006], OR, 0xfff0b0)], METAL);
    // tête renfrognée sous le fond de la caisse
    const t = grp(c, 'tete', [0, -.02, .92], [-.3, 0, 0]); t.scale.setScalar(1.18);
      aj(t, [peint(new T.SphereGeometry(1, 34, 24).scale(.4, .29, .3), (x, y) => mixe(C(0xef8a4a), C(GRENAT), (y + .1) * 8)),
      ...[1, -1].flatMap(s => [boyau([[s * .1, -.12, .2], [s * .13, -.2, .3], [s * .05, -.28, .32]], [.07, .06, .015], OR, IVOIRE, { K: 10, N: 14 })]),
      boule(OR, [0, .2, .21], [.1, .06, .07], [-.7, 0, 0]), boule(TURQ, [0, .22, .24], [.055, .035, .055], [-.7, 0, 0])], PEAU);
    yeux(t, { x: .17, y: .03, z: .245, r: .14, globe: 0xfff0a8, peau: GRENAT, h: -.28, ferme: .26, tour: .4, haut: 1, eclat: .6 });
    // pinces en croissants, comme deux grands plectres
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', a = grp(g, 'pince' + n, [s * .42, .55, .55]), m = grp(a, 'main' + n, [s * .4, .16, .34]);
        aj(a, boyau([[0, 0, 0], [s * .32, -.02, .06], [s * .4, .16, .34]], [.1, .12, .085], GRENAT, GRENAT, { art: true }), PEAU);
        aj(a, tore(OR, [s * .33, .02, .13], .125, .028, [.6, s * .5, 0]), METAL);
      aj(m, [boule(TURQ, [0, .02, .14], [.2, .17, .22]), boyau([[s * .06, 0, .22], [s * .16, 0, .5], [s * .02, 0, .82]], [.12, .11, .012], TURQ, 0x9fe8d8)], PEAU);
        aj(grp(m, 'doigt' + n, [s * -.09, .02, .26]), boyau([[0, 0, 0], [s * -.09, 0, .22], [s * .04, 0, .5]], [.08, .08, .012], TURQ2, 0x9fe8d8, { art: true }), PEAU);
    }
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const p = grp(g, 'pat' + (s > 0 ? 'G' : 'D') + i, [s * .4, .6, .3 - i * .34], [0, s * (-.35 + i * .45), 0]);
      aj(p, boyau([[0, 0, 0], [s * .4, .36, 0], [s * .68, -.1, 0], [s * .82, -.6, 0]], [.075, .08, .06, .012], (u, v) => { const k = v * 3.1 % 1;
      return k < .12 ? C(OR) : mixe(C(GRENAT), C(SOMBRE), v); }, 0, { K: 10, N: 40 }), PEAU); }
    ondes(g, 'son', [0, .35, 1.5], [-PI / 2, 0, 0], 0xffc45a, 2);
  },
  sablier(G) {
    const g = grp(G, 'taille'); g.scale.setScalar(.84); const b = grp(g, 'verre', [0, .16, 0]);
    // tambour-sablier : deux peaux cerclées, verre pincé, cordes de tension
    const H = 1.12, prof = [[.46, .07], [.47, .2], [.4, .36], [.16, .5], [.09, .56], [.16, .62], [.4, .76], [.47, .92], [.46, 1.05]];
    const cadre = y => [tourne([[0, -.06], [.54, -.06], [.6, -.02], [.6, .05], [.54, .09], [0, .09]], TURQ, undefined, { doux: false, K: 40 }).translate(0, y, 0)];
    aj(b, [...cadre(.0), ...cadre(H - .03), ...Array.from({ length: 12 }, (_, i) => i).flatMap(i => { const a = i / 12 * 2 * PI, e = PI / 12,
      P = (r, y, k) => [sin(k) * r, y, cos(k) * r]; return [boyau([P(.57, .06, a), P(.33, .56, a + e / 2), P(.57, 1.06, a + e)], .014, GRENAT, GRENAT, { K: 5, N: 12 })];
      }), tore(GRENAT, [0, .56, 0], .335, .035, [PI / 2, 0, 0])], PEAU);
    aj(b, [0, H].flatMap(y => [tore(OR, [0, y - (y ? .1 : -.1), 0], .57, .03, [PI / 2, 0, 0]), ...Array.from({ length: 12 },
      (_, i) => boule(OR, [sin(i * PI / 6 + .26) * .605, y + (y ? -.015 : .015), cos(i * PI / 6 + .26) * .605], [.04, .04, .025], [0, i * PI / 6 + .26, 0], 10))]), METAL);
    aj(b, tourne([[0, .08], [.42, .08], [.4, .2], [.2, .34], [0, .42]], SABLE2, SABLE, { K: 30 }), PEAU);
      const file = aj(b, cyl(0xffe09a, [0, .55, 0], .022, .022, .4, [0, 0, 0], 8), lum(0xffd88a, .6), [0, 0, 0], [0, 0, 0], 'file'); file.userData.sansTrait = true;
    aj(b, tourne([[.02, .57], [.12, .64], [.34, .78], [.41, .9], [.2, .93], [0, .9]], SABLE2, SABLE, { K: 30 }), PEAU);
    const verre = new T.MeshStandardMaterial({ color: 0xbdf3ff, transparent: true, opacity: .26, roughness: .1, depthWrite: false, side: T.DoubleSide });
      aj(b, new T.LatheGeometry(new T.SplineCurve(prof.map(p => new T.Vector2(...p))).getPoints(40), 36), verre).castShadow = false;
    // djinn : volute de sable, buste large, gilet, bijoux
    const c = grp(g, 'corps', [0, 1.24, 0]); aj(c, [boyau([[0, -.1, 0], [.1, .1, .05], [-.05, .3, .02], [0, .55, 0], [0, .82, -.02], [0, .95, -.02]],
      [.4, .24, .2, .36, .33, .12], SABLE2, SABLE, { K: 26, N: 40, plat: .84 }), tore(SABLE2, [.03, .0, .03], .34, .09, [PI / 2, 0, 0]), tore(SABLE, [.05, .13, .03], .23,
      .06, [PI / 2 + .2, 0, 0])], PEAU);
    // gilet ouvert
    aj(c, [1, -1].flatMap(s => [surface(40, 20, (u, v) => { const a = s * (.5 + u * 2.75), y = .98 - v * .62,
      r = (.24 + .17 * sin(min(1, v * 1.4) * PI * .62) - .07 * v) + .015; return [sin(a) * r * (1 + .05 * u), y - .04 * (1 - u), cos(a) * r * .9];
      }, (u, v) => u < .04 || v > .93 ? C(OR) : C(GRENAT), () => 0)]), tissu);
    aj(c, [tore(OR, [0, .93, 0], .2, .035, [PI / 2 - .25, 0, 0]), place(goutte(TURQ, [0, 0, 0], .07, .15), [0, .8, .3], [PI, 0, 0])], METAL);
    const t = grp(c, 'tete', [0, 1.12, .05]); aj(t, [boule(SABLE, [0, .1, 0], [.29, .31, .28]), boyau([[0, .1, .24], [0, .02, .33], [0, -.03, .3]], [.05, .07, .05],
      SABLE2, SABLE2, { K: 10, N: 12 }), ...[1, -1].flatMap(s => [goutte(SABLE, [s * .28, .1, -.02], .07, .24, [0, 0, -s * 1.25]),
      boyau([[s * .01, -.07, .3], [s * .13, -.09, .29], [s * .24, -.17, .22], [s * .3, -.1, .2]], [.04, .045, .03, .008], SOMBRE, SOMBRE, { K: 8, N: 18 }),
      boyau([[s * .06, .29, .26], [s * .16, .3, .235], [s * .25, .22, .17]], [.02, .035, .012], SOMBRE, SOMBRE, { K: 8, N: 12 })]),
      boyau([[0, -.16, .2], [0, -.32, .26], [.04, -.45, .22], [.0, -.5, .3]], [.12, .08, .045, .01], SOMBRE, SOMBRE, { K: 12, N: 24 })], PEAU);
    yeux(t, { x: .12, y: .13, z: .225, r: .085, globe: 0xeafff6, peau: 0xe0a24e, h: .42, ferme: .3, tour: .35, haut: 1.05, eclat: .6 });
    // turban enroulé, joyau et plume
    const tb = grp(t, 'turban', [0, .34, -.02], [-.12, 0, 0]); aj(tb, [boule(TURQ, [0, .12, 0], [.31, .25, .3]),
      ...[0, 1, 2, 3].map(i => peint(place(new T.TorusGeometry(.27 - i * .035, .085, 10, 36), [0, .0 + i * .085, 0], [PI / 2 + (i % 2 ? .2 : -.16), 0,
      i % 2 ? .12 : -.14]), i % 2 ? 0x57d6c6 : TURQ)), goutte(IVOIRE, [0, .26, .2], .08, .38, [-.35, 0, .16])], PEAU);
      aj(tb, [boule(OR, [0, .1, .33], [.1, .12, .05]), boule(0xff5a5a, [0, .1, .37], [.055, .07, .04]), ...[1, -1].map(s => tore(OR, [s * .32, -.32, .02], .06, .016))], METAL);
    // bras puissants, bracelets, mains ouvertes de percussionniste
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', B = grp(c, 'bras' + n, [s * .37, .8, 0]), a = grp(B, 'avant' + n, [0, -.38, 0]);
        aj(B, boyau([[0, 0, 0], [0, -.16, 0], [0, -.38, 0]], [.15, .135, .09], SABLE, SABLE, { art: true }), PEAU);
        aj(B, tore(OR, [0, -.24, 0], .125, .03, [PI / 2, 0, 0]), METAL);
      aj(a, [boyau([[0, 0, 0], [0, -.14, 0], [0, -.33, 0]], [.09, .115, .07], SABLE, SABLE, { art: true }), boule(SABLE, [0, -.44, .01], [.1, .11, .06]),
        ...[-1.5, -.5, .5, 1.5].map(k => boyau([[k * .045, -.48, .01], [k * .058, -.58, .02], [k * .062, -.66, .05]], [.034, .034, .026], SABLE, SABLE, { K: 8, N: 10 })),
        boyau([[-s * .06, -.4, .03], [-s * .14, -.45, .06], [-s * .16, -.52, .08]], [.035, .035, .026], SABLE, SABLE, { K: 8, N: 10 })], PEAU);
        aj(a, cyl(TURQ, [0, -.28, 0], .1, .115, .13), METAL);
    }
    // écharpe de sable qui tourne autour du verre
    aj(grp(g, 'volutes', [0, .5, 0]), [0, 1, 2].map(i => { const P = []; for (let k = 0; k <= 8; k++) { const a = i * 2.1 + k * .42, r = .84 + .1 * sin(k * .9 + i);
      P.push([sin(a) * r, -.36 + i * .3 + k * .035, cos(a) * r]); } return ruban(P, .2, C(SABLE), C(SABLE2), i); }), tissu);
    ondes(g, 'son', [0, .12, .7], [-PI / 2, 0, 0], 0xffc45a);
  },
};

export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vie = 1 - v; regard(R, t, id === 'oudin' ? .3 : 2.6);
  if (id === 'oudin') {
    // queue qui bat la mesure ; attaque : la queue s'arme en arrière puis pique par-dessus la tête ; vaincu : à plat, queue molle
    const p = t * 10, r = sin(t * 2), q = sin(t * 2.0) * vie, vib = c * sin(t * 42) * .05;
    g.position.set(0, 0, -prep * .22 + coup * .6 - h * .35); g.rotation.set(0, m * sin(p * .5) * .06, 0);
    n.corps.position.y = .82 + r * .02 + m * abs(sin(p)) * .03 - c * .14 - v * .3 + prep * .08;
      n.corps.rotation.set(.3 - prep * .28 + coup * .14 + c * .12 - h * .35 - v * .12, sin(t * 1.1) * .04 * vie, m * sin(p) * .05 + v * .16 + h * .1);
    n.tete.rotation.set(-.3 - coup * .1 + v * .4 - h * .2, sin(t * .8) * .2 * vie * (1 - coup - prep), h * .2);
    n.q1.rotation.set(-1.0 + q * .05 - prep * .35 + coup * 1.5 + c * .12 - v * .62 + h * .2, 0, sin(t * 1.3) * .1 * vie + v * .35);
      n.q2.rotation.set(.6 + q * .08 - prep * .4 - coup * .1 + c * .1 - v * .5 + vib, 0, sin(t * 1.3 - .5) * .1 * vie + v * .2);
      n.q3.rotation.set(.7 + q * .1 - prep * .3 - coup * .3 + c * .15 - v * .55 - vib, 0, v * .3);
      n.q4.rotation.set(.9 + q * .12 + prep * .3 - coup * .25 + c * .25 - v * .4 + vib, 0, 0); n.q1.scale.y = 1 + coup * .4;
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      const o = .1 + .12 * max(0, sin(t * 2.6 + s)) + c * .4 + prep * .4 - coup * .1 + h * .3;
        n['pince' + k].rotation.set(r * .05 - c * .7 - prep * .4 + v * .42 + m * sin(p * .5 + s) * .1 - h * .3, s * (.1 + prep * .4 - coup * .25 + c * .3), 0);
        n['main' + k].rotation.set(v * -.2 + c * .3, -s * (.55 - prep * .3 + c * .1), 0); n['doigt' + k].rotation.y = -s * o * vie;
      for (let i = 0; i < 3; i++) { const l = n['pat' + k + i], f = p + i * PI + (s > 0 ? 0 : PI); l.rotation.set(0, s * (-.35 + i * .45) + m * cos(f) * .24,
        s * (m * max(0, sin(f)) * .3 - c * .12 + v * .42 - h * .12)); l.position.y = .6 + (n.corps.position.y - .82) * .5; }
    }
    propage(n.son, elan, 2.6, .1);
  } else {
    // bras qui tambourinent ; attaque : lève les deux mains puis frappe le sol, vague de sable ; vaincu : se tasse, le tambour penche
    const p = t * 2, r = sin(p), tb = max(0, 1 - max(prep, coup, c, v, h, m)), f1 = pow(max(0, sin(t * 4.2)), 3) * tb, f2 = pow(max(0, sin(t * 4.2 + PI * .9)), 3) * tb;
    g.position.set(c * sin(t * 38) * .012, .06 + r * .05 * vie + prep * .22 - coup * .06 - v * .13, -prep * .25 + coup * .6 - h * .4);
      g.rotation.set(m * .14 - h * .2 + coup * .12, 0, v * .3 + sin(t * 1.1) * .03 * vie);
    n.verre.rotation.set(-h * .1, t * .0 + sin(t * .8) * .12 * vie, 0); n.file.scale.set(1, max(.02, vie), 1);
    n.corps.position.set(0, 1.24 - v * .2 + r * .02, 0); n.corps.rotation.set(-prep * .3 + coup * .55 + c * .1 + v * .22 - h * .2 + m * .1, m * sin(t * 5) * .1,
      sin(t * 1.3) * .04 * vie - v * .15); n.corps.scale.set(1 + c * .12 + prep * .06 - v * .2, 1 + r * .012 + c * .08 + prep * .06 - v * .3, 1 + c * .12 - v * .2);
    n.tete.rotation.set(.04 + prep * -.3 + coup * -.2 + c * .28 + v * .4 - h * .35, sin(t * .7) * .2 * vie * (1 - prep - coup - c),
      sin(t * 1.3) * .06 * vie + h * .2 + v * .2); n.turban.rotation.x = -.12 + v * .28 + h * -.2; n.turban.position.y = .34 + h * .08;
    for (const [k, s, f] of [['G', 1, f1], ['D', -1, f2]]) {
      n['bras' + k].rotation.set(-.35 - f * .3 - prep * 2.5 - coup * .85 + c * .35 + v * .2 + h * .2 - m * .25, 0,
        s * (.42 - prep * .1 - coup * .2 + c * .35 + h * .6 - v * .25));
        n['avant' + k].rotation.set(-1.25 + f * .55 + prep * .9 + coup * .85 - c * .35 + v * .8 + h * .3 + m * .4, 0,
        -s * (.5 - prep * .4 - coup * .3 + c * .75 - h * .3 - v * .3));
    }
    n.volutes.rotation.y = t * 1.1; n.volutes.scale.set(1 + coup * .5 - prep * .2 + c * .15 + v * .2, (1 + prep * .6 + c * .5) * (1 - v * .9),
      1 + coup * .5 - prep * .2 + c * .15 + v * .2); n.volutes.position.y = .5 - v * .42; propage(n.son, elan, 4, .15);
  }
}
