// Neonys : Glitchon (drone-abeille dont l'abdomen est un égaliseur) et Basseur (crapaud caisson de basses).
import { T, C, mixe, lisse, place, lum, aj, grp } from '../formes.js';
import { PEAU, METAL, peint, boyau, tourne, boule, cyl, tore, boite, plaque, goutte, yeux, ondes, propage, rythme, regard } from './jazzara.js';
const { sin, cos, PI, max, min, pow, abs, floor } = Math;
const NUIT = 0x20265e, NUIT2 = 0x363f8e, GLACE = 0xe4ecff, CYAN = 0x3fe6f0, MAG = 0xff3f9e, JAUNE = 0xffdc4a, VERT = 0x8be04e, VERT2 = 0x3f9e58, OR = 0xf5bd4e;
export const CREER = {
  glitchon(G) {
    const g = grp(G, 'taille'), neon = lum(CYAN, .8), rose = lum(MAG, .55); g.scale.setScalar(.94); G.userData.neon = neon; const c = grp(g, 'corps', [0, 1.7, 0]);
    // tête-casque à visière noire, yeux de diodes
    const t = grp(c, 'tete', [0, .42, .12]); aj(t, [boite(GLACE, [0, .06, 0], [1.02, .72, .74], .26), boite(NUIT, [0, .03, .31], [.84, .46, .2], .1),
      ...[1, -1].flatMap(s => [cyl(MAG, [s * .53, .06, 0], .19, .17, .1, [0, 0, s * -PI / 2]), cyl(NUIT, [s * .57, .06, 0], .11, .11, .08, [0, 0, s * -PI / 2])]),
      boyau([[0, .4, -.28], [0, .47, 0], [0, .38, .3]], [.05, .075, .05], MAG)], PEAU);
    const yx = grp(t, 'diodes', [0, .05, .425]); for (const s of [1, -1]) { const o = aj(yx, [[-1.5, 1.5], [-1.5, 1.5], [-1.5, 1.5], [-.5, 1.5]].flatMap(([a, b],
      j) => { const L = []; for (let i = a; i <= b; i++) L.push(boite(CYAN, [-s * i * .058, .087 - j * .058, 0], [.05, .05, .03], .012)); return L; }), neon,
      [s * .2, 0, 0], [0, 0, 0], s > 0 ? 'oeilG' : 'oeilD'); o.userData.sansTrait = true; }
    aj(yx, [-1, 0, 1].map(i => boite(MAG, [i * .055, -.15 - abs(i) * .02, 0], [.045, .03, .03], .01)), rose, [0, 0, 0], [0, 0, 0], 'bouche').userData.sansTrait = true;
    for (const s of [1, -1]) { const a = grp(t, 'ant' + (s > 0 ? 'G' : 'D'), [s * .24, .38, .1]);
      aj(a, boyau([[0, 0, 0], [s * .06, .24, .06], [s * .2, .4, .2]], [.03, .022, .02], NUIT), PEAU); aj(a, boule(0xffffff, [s * .22, .43, .23], .07), neon); }
    // abdomen : coque rayée, façade d'égaliseur, dard en fiche jack
    const a = grp(c, 'abdo', [0, .02, .0]); aj(a, [peint(tourne([[0, -1.02], [.2, -.96], [.42, -.76], [.53, -.42], [.47, -.08], [.26, .1], [0, .12]], 0xffffff, undefined,
      { K: 36, N: 60 }), (x, y) => abs((y * 3.1 + 10.2) % 1 - .5) < .24 ? C(GLACE) : C(NUIT2)), boite(NUIT, [0, -.42, .37], [.78, .62, .34], .09)], PEAU);
    aj(a, [cyl(OR, [0, -1.02, 0], .1, .15, .12), cyl(OR, [0, -1.14, 0], .062, .062, .18), cyl(NUIT, [0, -1.24, 0], .064, .064, .025),
      place(goutte(OR, [0, 0, 0], .064, .16), [0, -1.29, 0], [PI, 0, 0])], METAL);
    const teint = y => y < .2 ? C(CYAN) : y < .36 ? C(JAUNE) : C(MAG), barre = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0xffffff,
      emissiveIntensity: .12, roughness: .6 });
    for (let i = 0; i < 5; i++) { const b = boite(0xffffff, [0, .25, 0], [.095, .5, .04], .01), k = new T.BoxGeometry(.095, .5, .04, 1, 25, 1).translate(0, .25, 0);
      b.dispose(); aj(a, peint(k, (x, y) => teint(y)), barre, [-.27 + i * .135, -.67, .545], [0, 0, 0], 'bar' + i).userData.sansTrait = true; }
    aj(a, Array.from({ length: 8 }, (_, j) => peint(new T.BoxGeometry(.7, .016, .02).translate(0, -.61 + j * .062, .572), NUIT)), PEAU).userData.sansTrait = true;
    // rotors carénés à la place des ailes
    for (const s of [1, -1]) { const w = grp(c, 'aile' + (s > 0 ? 'G' : 'D'), [s * .3, .1, -.2], [0, 0, 0]);
      aj(w, [boyau([[0, 0, 0], [s * .26, .16, -.08], [s * .5, .16, -.08]], [.07, .06, .06], NUIT2), tore(MAG, [s * .88, .16, -.08], .38, .065, [PI / 2, 0, 0]),
      tore(GLACE, [s * .88, .22, -.08], .38, .035, [PI / 2, 0, 0]), boite(NUIT2, [s * .88, .1, -.08], [.74, .04, .07], .02)], PEAU);
      aj(grp(w, 'helice' + (s > 0 ? 'G' : 'D'), [s * .88, .17, -.08]), [cyl(OR, [0, 0, 0], .07, .06, .14),
        ...[0, 1, 2].map(i => place(plaque([[.04, -.04], [.18, -.09], [.32, -.05], [.32, .05], [.18, .03], [.04, .04]], .015, CYAN), [0, .02, 0],
        [PI / 2 - .25, i * 2 * PI / 3, 0]))], PEAU); }
    // pattes repliées, colerette de duvet
    aj(c, [...Array.from({ length: 12 }, (_, i) => boule(i % 2 ? 0xffe9a0 : JAUNE, [sin(i * PI / 6) * .3, .08 + .03 * (i % 2), cos(i * PI / 6) * .28], .15, [0, 0, 0],
      12))], PEAU);
    for (const s of [1, -1]) aj(grp(c, 'patte' + (s > 0 ? 'G' : 'D'), [s * .4, -.1, .15]), [0, 1].map(i => boyau([[0, 0, -i * .25], [s * .26, -.12, .06 - i * .25],
      [s * .2, -.42, .12 - i * .25]], [.045, .04, .02], NUIT2, CYAN, { K: 8, N: 16 })), PEAU);
    // tranches décalées du signal : n'apparaissent que par à-coups
    const gl = grp(c, 'glitch', [0, 0, .3]); aj(gl, [[-.6, .55, .5], [.45, .2, .4], [-.35, -.3, .55], [.55, -.6, .36]].map(([x, y, l]) => boite(CYAN, [x, y, .2],
      [l, .05, .02], .005)), neon).userData.sansTrait = true; aj(gl, [[.6, .62, .4], [-.55, .12, .46], [.5, -.36, .5], [-.3, -.72, .4]].map(([x, y, l]) => boite(MAG,
      [x, y, .16], [l, .06, .02], .005)), rose).userData.sansTrait = true;
    ondes(c, 'son', [0, -.6, .8], [0, 0, 0], CYAN);
  },
  basseur(G) {
    const g = grp(G, 'taille'), neon = lum(MAG, .7); G.userData.neon = neon; const c = grp(g, 'corps', [0, .3, 0]);
    // caisson : coffre de nuit, dessus de crapaud, bouche large
    aj(c, [boite(NUIT, [0, .62, 0], [1.56, 1.16, 1.12], .16), boite(VERT, [0, 1.16, -.02], [1.66, .32, 1.2], .15), boite(VERT2, [0, .95, .53], [1.42, .045, .12], .02),
      boite(NUIT2, [0, .48, .53], [1.36, .84, .1], .05), ...[[-.55, 1.33, .1, .1], [.52, 1.33, -.25, .13], [-.2, 1.34, -.36, .09], [.1, 1.33, .12, .07],
      [-.62, 1.32, -.3, .07]].map(([x, y, z, r]) => boule(VERT2, [x, y, z], [r, r * .5, r])), ...[1, -1].map(s => boule(NUIT, [s * .09, 1.12, .585], [.025, .03, .015],
      [0, 0, 0], 10))], PEAU);
    // haut-parleur : suspension rose, vis, évents
    aj(c, [tore(MAG, [0, .48, .59], .37, .06), ...[0, 1, 2, 3].flatMap(k => { const a = k * PI / 2 + PI / 4;
      return [cyl(OR, [cos(a) * .56, .48 + sin(a) * .5 * .62, .585], .035, .035, .04, [PI / 2, 0, 0], 12)]; })], PEAU);
    aj(c, [...[1, -1].map(s => tore(CYAN, [s * .57, .48, .585], .065, .022)), boyau([[-.6, .115, .575], [0, .115, .585], [.6, .115, .575]], .022, MAG, MAG,
      { K: 6, N: 10 })], neon);
    const m = grp(c, 'membrane', [0, .48, .6]); aj(m, place(tourne([[.36, 0], [.32, .035], [.2, -.02], [.15, -.04], [.13, .05], [.07, .1], [0, .115]],
      (x, y, z) => { const r = Math.hypot(x, z); return r < .135 ? C(CYAN) : mixe(C(0xc7f58a), C(VERT), (r - .13) * 5); }), [0, 0, 0], [PI / 2, 0, 0]), PEAU);
    // yeux globuleux posés sur le dessus
    const t = grp(c, 'tete', [0, 1.3, .22]); aj(t, [1, -1].map(s => boule(VERT, [s * .43, .14, -.05], [.27, .28, .24])), PEAU);
    yeux(t, { x: .43, y: .17, z: .08, r: .215, globe: 0xfff3a8, peau: VERT2, h: .2, ferme: .16, tour: .12, haut: 1, eclat: .6, fente: 1.5, taille: .42 });
    const l = grp(c, 'langue', [0, .95, .52]); aj(l, [boyau([[0, 0, -.05], [.02, 0, .16], [.05, -.22, .26], [.06, -.5, .24]], [.12, .13, .13, .15], MAG, 0xff86c0,
      { K: 14, N: 24, plat: .35 })], PEAU);
    // pattes : cuisses repliées, bras courts, doigts à ventouses
    const pied = (s, y, z, e) => [-1, 0, 1].flatMap(k => [boyau([[s * .02, y, z], [s * .02 + k * .13 * e, y, z + .2 * e], [s * .02 + k * .2 * e, y - .01, z + .32 * e]],
      [.08 * e, .06 * e, .05 * e], VERT, VERT, { K: 8, N: 12 }), boule(CYAN, [s * .02 + k * .21 * e, y, z + .34 * e], [.075 * e, .055 * e, .075 * e], [0, 0, 0], 12)]);
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', j = grp(g, 'jambe' + n, [s * .74, .58, -.22]), a = grp(g, 'bras' + n, [s * .66, .5, .42]);
      aj(j, [boyau([[0, 0, -.1], [s * .24, .12, .14], [s * .32, -.02, .42]], [.26, .3, .16], VERT, VERT, { K: 18 }), boyau([[s * .32, 0, .42], [s * .34, -.26, .16],
        [s * .3, -.46, .02]], [.15, .12, .1], VERT2, VERT2), ...pied(1, -.5, .02, 1.25).map(q => q.translate(s * .3, 0, 0)),
        ...[0, 1, 2].map(k => boule(VERT2, [s * (.44 + k * .03), .22 - k * .1, .02 + k * .12], .055, [0, 0, 0], 10))], PEAU);
      aj(a, [boyau([[0, 0, 0], [s * .2, -.16, .12], [s * .12, -.4, .2]], [.13, .11, .085], VERT, VERT, { art: true }),
        ...pied(1, -.44, .18, .85).map(q => q.translate(s * .1, 0, 0))], PEAU);
    }
    // cordon d'alimentation en guise de queue
    const q = grp(c, 'cable', [.2, .25, -.55]); aj(q, [boyau([[0, 0, 0], [.1, -.05, -.35], [.5, -.24, -.5], [.8, -.2, -.3], [1.0, -.2, -.02]], .04, NUIT2, NUIT2,
      { K: 8, N: 36 }), boite(CYAN, [1.06, -.19, .07], [.16, .12, .18], .04, [0, .5, 0]), ...[1, -1].map(s => cyl(OR, [1.12 + s * .035, -.19, .2 - s * .02], .016, .016,
      .12, [PI / 2, .5, 0], 8))], PEAU);
    ondes(g, 'son', [0, .06, .3], [-PI / 2, 0, 0], MAG); ondes(c, 'boum', [0, .48, .7], [0, 0, 0], CYAN, 1);
  },
};
export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vie = 1 - v; regard(R, t, 1.1);
  if (id === 'glitchon') {
    // vol stationnaire ; attaque : recule en montant puis plonge dard en avant, niveaux dans le rouge ; vaincu : hors tension au sol
    const s = floor(t * 14), al = sin(s * 127.1) * 43758.5, hz = al - floor(al), saut = (hz > .93 ? 1 : 0) * vie, bug = max(h, c * (hz > .5 ? .8 : 0), saut * .6),
      dx = (hz - .5) * bug * .28;
    g.position.set(dx + m * sin(t * 2.4) * .12, sin(t * 2.3) * .08 * vie + prep * .35 - coup * .5 - v * .94 + h * .1, -prep * .4 + coup * 1.0 - h * .45);
      g.rotation.set(m * .22 - h * .25 + v * .1, 0, sin(t * 1.7) * .05 * vie + m * sin(t * 2.4) * .12 + v * .42);
    n.corps.rotation.set(prep * .2 - coup * .5, 0, 0); n.abdo.rotation.set(.1 + sin(t * 2.3 - .8) * .06 * vie - prep * -.45 - coup * .5 + m * .3 - c * .2 - v * .75, 0,
      sin(t * 1.7 - .6) * .06 * vie); n.abdo.scale.set(1 + c * .1, 1 + c * .04, 1 + c * .1);
    n.tete.rotation.set(-prep * .2 + coup * .42 + c * .18 + v * .3 - h * .3, sin(t * .9) * .25 * vie * (1 - prep - coup), h * .3 + sin(t * 1.3) * .05 * vie);
    for (const [k, d] of [['G', 1], ['D', -1]]) {
      n['aile' + k].rotation.set(.42 + m * .15 - prep * .3 + coup * .4, 0, d * (.16 + sin(t * 4.6) * .04 * vie + prep * .3 - coup * .3 + c * .2 - v * .5 + h * .3));
        n['helice' + k].rotation.y = v > .98 ? .7 * d : d * t * 26 * 1; n['ant' + k].rotation.set(sin(t * 3 + d) * .1 - coup * .5 + v * .9 - h * .4, 0,
        d * (sin(t * 2.2) * .08 - v * .4)); n['patte' + k].rotation.set(sin(t * 2.3 - 1) * .1 + m * .5 - coup * .6 + prep * .4, 0, d * (c * .4 + h * .5 + v * .5));
      // yeux : clignent, s'écrasent en trait quand on frappe
      const cl = (t + .4) % 3.1 < .13 ? .15 : 1, o = n['oeil' + k]; o.scale.set(1 + h * .25, max(.12, cl * (1 - max(h, v) * .86)), 1);
        o.rotation.z = d * (-.2 + max(c, coup, prep) * .5); o.position.y = -c * .02;
    }
    n.bouche.scale.set(1 + coup * .8 + c * .5, 1 + coup * 3 + c * 1.2, 1); n.diodes.position.x = sin(t * .7) * .03 * vie + dx * .4;
    for (let i = 0; i < 5; i++) { const e = .42 + .3 * sin(t * (3.1 + i * .9) + i * 1.9) + .16 * sin(t * 9.7 + i * 2.7), f = max(coup, prep * (i < te * 18 ? 1 : .3),
      c * (.82 + .18 * sin(t * 26 + i))); n['bar' + i].scale.y = max(.05, (e + (1 - e) * f) * vie * (1 - h * .7)); }
    n.glitch.visible = bug > .12; n.glitch.position.x = dx * 2; n.glitch.scale.y = hz > .75 ? -1 : 1;
      g.userData.neon.emissiveIntensity = (.75 + c * .5 * hz + coup * .4) * (1 - v * .9); propage(n.son, elan, 2.6, 1.3);
  } else {
    // gonfle la gorge à chaque basse ; attaque : s'accroupit, bondit, retombe de tout son poids ; vaincu : raplapla, langue pendante
    const b = pow(max(0, sin(t * 4)), 5), p = t * 5.4, pas = abs(sin(p)), saut = etat === 'attaque' ? sin(PI * lisse(.2, .46, te)) : 0,
      acc = etat === 'attaque' ? lisse(0, .18, te) * (1 - lisse(.2, .28, te)) : 0, choc = etat === 'attaque' ? lisse(.42, .47, te) * (1 - lisse(.5, .8, te)) : 0;
    const av = etat === 'attaque' ? lisse(.2, .46, te) * (1 - lisse(.6, .9, te)) : 0,
      sq = acc * .22 + choc * .3 - saut * .16 + c * .08 + v * .34 + h * .12 - m * (pas - .5) * .14 - b * .02 * vie;
    g.position.set(c * sin(t * 44) * .014, saut * 1.05 + m * pas * .28, av * .85 - acc * .15 - h * .35); g.rotation.set(-saut * .15 - h * .2, 0, m * sin(p) * .05 + v * .06);
    n.corps.position.y = .3 - acc * .14 - choc * .12 - v * .16 - c * .06 + saut * .1; n.corps.scale.set(1 + sq * .55, 1 - sq, 1 + sq * .5);
      n.corps.rotation.set(sin(t * 2) * .012 * vie - acc * .12 + choc * .1, m * 0, 0);
    n.tete.position.y = 1.3 + b * .025 * vie - choc * .05; n.tete.rotation.set(-c * .05 + v * .15 - h * .2, 0, h * .1); n.tete.scale.set(1, 1 / max(.6, 1 - sq * .8), 1);
    const go = b * .35 * vie + c * (1.5 + .3 * sin(t * 26)) + choc * 1.3 - acc * .6 - v * .9 - h * .3; n.membrane.scale.set(1, 1, 1 + go * 1.3);
      n.membrane.position.z = .6 + go * .045;
    n.langue.scale.setScalar(max(.001, v)); n.langue.visible = v > .02; n.langue.rotation.y = .3;
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      n['jambe' + k].rotation.set(saut * 1.0 + m * pas * .5 - acc * .1, s * (.12 + v * .5 + acc * .15), s * (v * -.1)); n['jambe' + k].position.y = .58;
        n['jambe' + k].scale.set(1, 1 - v * .12, 1);
      n['bras' + k].rotation.set(-saut * 1.1 - m * pas * .6 - c * .15 - h * .7, s * (v * .7 + c * .25), s * (saut * .5 + h * .5 + v * .28));
        n['bras' + k].position.y = .5 - v * .06;
    }
    n.cable.rotation.y = sin(t * 1.8) * .12 * vie + m * sin(p) * .25; n.cable.rotation.x = saut * .3;
      g.userData.neon.emissiveIntensity = (.45 + b * .7 + c * .7 + choc) * vie; propage(n.son, etat === 'attaque' ? max(0, min(1, (te - .45) / .42)) : 0, 4.4, .15);
      propage(n.boum, c * vie * ((t * 2) % 1), 1.6, .9);
  }
}
