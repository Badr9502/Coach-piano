// Néréide : Méduson (méduse-lustre à collier de touches de piano) et Conquin (bernard-l'ermite grognon dans une conque à souffler).
import { T, C, mixe, lisse, place, tissu, lum, surface, ruban, aj, grp } from '../formes.js';
import { PEAU, METAL, peint, boyau, tourne, boule, cyl, tore, boite, goutte, yeux, ondes, propage, rythme, regard } from './jazzara.js';
const { sin, cos, PI, max, min, pow, abs, exp } = Math;
const AQUA = C(0x35c4c8), AQUA2 = C(0x9ff0e2), ROSE = C(0xff8fae), IVOIRE = 0xfff4de, OR = 0xf5bd4e, NUIT = 0x23305e, CORAIL = 0xff7048, CORAIL2 = 0xc93f45;
const CRISTAL = new T.MeshStandardMaterial({ vertexColors: true, emissive: 0x6fd8ff, emissiveIntensity: .22, metalness: .35, roughness: .15 });
// goutte de cristal taillée à six pans
const facette = (p, r, h, c = 0xd6f6ff) => peint(place(new T.LatheGeometry([[0, -h], [r, -h * .35], [r * .45, h * .25], [0, h * .4]].map(a => new T.Vector2(max(0, a[0]),
  a[1])), 6), p), c);
export const CREER = {
  meduson(G) {
    const g = grp(G, 'taille'); g.scale.setScalar(.86); const feu = lum(0xffd27a, 1); G.userData.feu = feu; const c = grp(g, 'corps', [0, 1.75, 0]);
    // ombrelle à côtes, bord festonné rose
    const o = grp(c, 'cloche'), P = [[0, .8], [.3, .77], [.62, .6], [.82, .3], [.88, .04], [.84, -.1]], cr = new T.SplineCurve(P.map(p => new T.Vector2(...p)));
    aj(o, surface(84, 26, (u, v) => { const a = u * 2 * PI, p = cr.getPoint(v), k = lisse(.45, 1, v), f = abs(sin(a * 7));
      return [sin(a) * p.x * (1 + .035 * k * f), p.y - .1 * k * k * f + .06 * k, cos(a) * p.x * (1 + .035 * k * f)]; }, (u, v) => { const f = abs(sin(u * 14 * PI));
      return mixe(mixe(AQUA2, AQUA, v * 1.25), ROSE, (v - .8) * 9 + (f < .16 && v > .3 ? .5 : 0)); }, () => 0), new T.MeshStandardMaterial({ vertexColors: true,
      side: T.DoubleSide, roughness: .35, emissive: 0x1a8f98, emissiveIntensity: .3 }));
    aj(o, [boule(0xff7f9f, [.47, .07, .73], [.11, .06, .03], [0, .55, 0]), boule(0xff7f9f, [-.47, .07, .73], [.11, .06, .03], [0, -.55, 0]),
      boyau([[-.09, .06, .88], [-.04, .1, .89], [.04, .1, .89], [.09, .06, .88]], [.01, .024, .024, .01], NUIT, NUIT, { K: 6, N: 14 })], PEAU);
    yeux(o, { x: .25, y: .25, z: .775, r: .17, globe: 0xfffbe6, peau: 0x4fcfcc, h: .4, ferme: .2, tour: .3, haut: 1.15, eclat: .6, taille: .62 });
    // fleuron et anneau de suspension
    aj(o, [tourne([[.2, .74], [.24, .8], [.12, .88], [.06, .98], [.11, 1.04], [.05, 1.12], [0, 1.13]], OR), tore(OR, [0, 1.2, 0], .085, .022)], METAL);
    // collier de touches : quatorze blanches, dix noires
    const k = grp(c, 'clavier', [0, -.1, 0]); aj(k, [...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 2 * PI;
      return peint(place(boite(IVOIRE, [0, 0, 0], [.27, .34, .06], .02), [sin(a) * .74, -.1, cos(a) * .74], [-.12, a, 0]), IVOIRE); }), ...Array.from({ length: 16 },
      (_, i) => i).filter(i => ![2, 6, 9, 13].includes(i)).map(i => { const a = (i + .5) / 16 * 2 * PI;
      return peint(place(boite(NUIT, [0, 0, 0], [.13, .21, .07], .02), [sin(a) * .785, -.04, cos(a) * .785], [-.12, a, 0]), NUIT); })], PEAU);
    // cercle et bras de lustre en S, coupelles et bougies
    const l = grp(c, 'lustre', [0, -.3, 0]), A = Array.from({ length: 6 }, (_, i) => (i + .5) * PI / 3), en = (q, a) => place(q, [0, 0, 0], [0, a, 0]);
    aj(l, [tore(OR, [0, -.02, 0], .7, .045, [PI / 2, 0, 0]), tore(OR, [0, -.2, 0], .4, .03, [PI / 2, 0, 0]),
      ...A.flatMap(a => [en(boyau([[0, -.02, .66], [0, -.24, .9], [0, -.2, 1.14], [0, .04, 1.16]], [.035, .032, .03, .03], OR, OR, { K: 8, N: 20 }), a),
      en(boyau([[0, -.02, .68], [0, -.15, .56], [0, -.2, .4]], .022, OR, OR, { K: 6, N: 10 }), a), en(place(tourne([[0, 0], [.07, .01], [.13, .06], [.1, .05], [0, .05]],
      OR, undefined, { K: 16 }), [0, .04, 1.16]), a)])], METAL);
    aj(l, A.map(a => en(cyl(IVOIRE, [0, .15, 1.16], .045, .04, .16, [0, 0, 0], 12), a)), PEAU);
      const fl = aj(l, A.map(a => en(goutte(0xffd27a, [0, .27, 1.16], .05, .17).applyMatrix4(new T.Matrix4()), a)), feu, [0, 0, 0], [0, 0, 0], 'flammes');
      fl.userData.sansTrait = true;
    // tentacules : chapelets de cristal, un groupe chacun
    for (let i = 0; i < 6; i++) { const a = i * PI / 3, t = grp(l, 'tent' + i, [sin(a) * .62, -.04, cos(a) * .62], [0, a, 0]), n = i % 2 ? 6 : 7;
      aj(t, [...Array.from({ length: n }, (_, j) => facette([0, -.09 - j * .125, 0], .05 - j * .002, .075, j % 2 ? 0xffb7cb : 0xc9f4ff)), facette([0, -.2 - n * .125, 0],
      .1, .2, 0x9fe9ff)], CRISTAL); }
    aj(grp(l, 'voiles', [0, -.05, 0]), [0, 1, 2, 3].map(i => { const a = i * PI / 2 + .6, x = sin(a), z = cos(a);
      return ruban([[x * .18, .1, z * .18], [x * .28, -.35, z * .28], [x * .16, -.75, z * .16], [x * .3, -1.15, z * .3]], .3, ROSE, C(0xffd9df), i * 1.7); }), tissu);
    ondes(c, 'son', [0, -.35, 0], [-PI / 2, 0, 0], 0x8ff0ff);
  },
  conquin(G) {
    const g = grp(G, 'taille'); const c = grp(g, 'coque', [.3, .98, -.42]);
    // conque : tube qui grossit en spirale autour d'un axe penché vers l'arrière
    const axe = new T.Vector3(.3, .78, -.62).normalize(), W = new T.Vector3(1, 0, 0).cross(axe).normalize(), Q = axe.clone().cross(W), tours = 5, N = 170,
      fin = 2 * PI * tours, k = .105, ph = -PI / 2, pos = a => { const e = exp(k * (a - fin)); return axe.clone().multiplyScalar(1.25 - 1.68 * e).addScaledVector(W,
      cos(a - fin + ph) * .42 * e).addScaledVector(Q, sin(a - fin + ph) * .42 * e); };
    const K = 22, U = i => fin * (i / N), RAY = a => .53 * exp(k * (a - fin)), rep = a => { const d = pos(a + .02).sub(pos(a - .02)).normalize(),
      ex = pos(a).sub(axe.clone().multiplyScalar(pos(a).dot(axe))).normalize(); ex.addScaledVector(d, -ex.dot(d)).normalize(); return [d, ex, d.clone().cross(ex)]; };
    const coq = surface(K, N, (u, v) => { const a = U(v * N), [, x, y] = rep(a), t = u * 2 * PI, f = 1 + .1 * pow(max(0, cos(t - .7)), 6) * (.5 + .5 * sin(a * 4));
      return pos(a).addScaledVector(x, cos(t) * RAY(a) * f).addScaledVector(y, sin(t) * RAY(a) * f * 1.05).toArray();
      }, (u, v) => { const b = .5 + .5 * sin(v * N * .5 + sin(u * 2 * PI) * 1.2); return mixe(C(0xfff0d8), mixe(ROSE, C(0xd8628e), 1 - v), lisse(.45, .75, b) * .85); }, () => 0);
    { const I = coq.index.array, p = coq.attributes.position, a = new T.Vector3(p.getX(I[I.length - 3]), p.getY(I[I.length - 3]), p.getZ(I[I.length - 3]));
      a.sub(pos(fin)); const n = new T.Vector3().fromBufferAttribute(coq.attributes.normal, I[I.length - 3]); if (a.dot(n) < 0) { for (let i = 0; i < I.length;
      i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; coq.computeVertexNormals(); } }
    const [d, ex, ey] = rep(fin), M = new T.Matrix4().makeBasis(ex, d, ey.clone().negate()).setPosition(pos(fin)), levre = tourne([[.47, -.1], [.52, .04], [.66, .15],
      [.7, .2], [.64, .2], [.5, .1], [.4, -.05]], 0xffa9bd, 0xffd0cf, { K: 40 }); levre.applyMatrix4(M);
      const fond = peint(place(new T.CircleGeometry(.48, 32), [0, .03, 0], [-PI / 2, 0, 0]), 0x6b2a50).applyMatrix4(M);
    // pointes sur l'épaule de la coquille
    const pic = Array.from({ length: 11 }, (_, i) => { const a = fin - .9 - i * .78, [, x, y] = rep(a), n = x.clone().multiplyScalar(cos(.75)).addScaledVector(y,
      sin(.75)).normalize(), r = RAY(a), q = tourne([[0, -r * .3], [r * .26, -r * .1], [r * .15, r * .25], [0, r * .55]], 0xffc9b8, 0xfff4de, { K: 12 });
      q.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)); const p = pos(a).addScaledVector(n, r * .98); return q.translate(p.x, p.y, p.z); });
    aj(c, [peint(coq, 0xffffff), levre, fond, ...pic].map((q, i) => { if (!i) q.setAttribute('color', coq.attributes.color.clone()); return q; }), PEAU);
    // embout de cuivre à la pointe, étoile de mer et perles
    const bout = pos(0), dir = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axe),
      emb = [tourne([[.035, -.1], [.05, .02], [.045, .14], [.09, .24], [.15, .3], [.15, .34], [.08, .3], [0, .24]], OR, undefined, { K: 24 }), tore(OR, [0, .02, 0], .07,
      .025, [PI / 2, 0, 0])].map(q => q.scale(1.35, 1.35, 1.35)).map(q => q.applyQuaternion(dir).translate(bout.x, bout.y, bout.z)); aj(c, emb, METAL);
    // le crabe : tête, yeux sur tiges, barbe de petites pattes
    const b = grp(g, 'bete', [0, .62, .28]); aj(b, [peint(new T.SphereGeometry(1, 32, 22).scale(.46, .34, .42), (x, y) => mixe(C(0xffb27a), C(CORAIL), (y + .16) * 9)),
      boule(CORAIL2, [-.02, .1, -.28], [.4, .34, .52]), ...[0, 1, 2].map(i => tore(CORAIL, [-.02, .11, -.22 - i * .17], .37 - i * .03, .035, [0, 0, 0])),
      ...[-2, -1, 0, 1, 2].map(i => boyau([[i * .075, -.12, .36], [i * .1, -.24, .43], [i * .085, -.34, .37]], [.05, .042, .02], CORAIL2, 0xffb27a, { K: 8, N: 10 }))], PEAU);
    const t = grp(b, 'tete', [0, .2, .16]); aj(t, [...[1, -1].flatMap(s => [boyau([[s * .15, 0, 0], [s * .2, .2, .04], [s * .23, .42, .06]], [.075, .055, .07], CORAIL,
      0xffb27a), boule(CORAIL, [s * .23, .5, .02], [.165, .175, .13])])], PEAU); for (const s of [1, -1]) aj(grp(t, s > 0 ? 'antG' : 'antD', [s * .08, .02, .16]),
      boyau([[0, 0, 0], [s * .25, .3, .3], [s * .62, .4, .42], [s * .98, .16, .4]], [.028, .02, .014, .008], CORAIL2, CORAIL2, { K: 6, N: 26 }), PEAU);
    yeux(t, { x: .23, y: .5, z: .1, r: .145, globe: 0xfff7dc, peau: CORAIL, h: -.3, ferme: .3, tour: .08, haut: 1.05, eclat: .55 });
    // pinces : la grande à gauche, la petite à droite ; doigt mobile
    for (const [s, n, e] of [[1, 'G', 1], [-1, 'D', .62]]) {
      const a = grp(b, 'pince' + n, [s * .36, -.04, .2]), m = grp(a, 'main' + n, [s * .3, .06, .3]); m.scale.setScalar(e);
        aj(a, [boyau([[0, 0, 0], [s * .24, -.1, .1], [s * .3, .06, .3]], [.11 * e + .03, .13 * e + .02, .09 * e + .02], CORAIL2, CORAIL, { art: true })], PEAU);
      aj(m, [boyau([[0, 0, -.04], [s * .02, .06, .24], [s * -.02, .02, .52], [s * -.16, -.06, .86]], [.16, .3, .26, .05], (u, v) => mixe(C(CORAIL), C(0xffe3c0),
        (v - .74) * 9), 0, { K: 18, N: 34 }), ...[0, 1, 2].map(i => boule(IVOIRE, [s * (-.17 - i * .015), .06 - i * .015, .5 + i * .1], [.045, .05, .045], [0, 0, 0],
        10))], PEAU);
      aj(grp(m, 'doigt' + n, [s * -.12, .14, .34]), [boyau([[0, 0, 0], [s * -.14, .1, .2], [s * -.12, .02, .48]], [.13, .13, .035], (u, v) => mixe(C(CORAIL2),
        C(0xffe3c0), (v - .6) * 7), 0, { art: true })], PEAU);
    }
    for (const s of [1, -1]) for (let i = 0; i < 2; i++) { const p = grp(g, 'pat' + (s > 0 ? 'G' : 'D') + i, [s * .3, .5, .2 - i * .3],
      [0, -s * (.12 + i * .55) + (s > 0 ? 0 : 0), 0]); aj(p, boyau([[0, 0, 0], [s * .36, .2, .02], [s * .56, -.12, .06], [s * .66, -.48, .08]], [.11, .1, .075, .02],
      (u, v) => (v * 3.2) % 1 < .16 ? C(0xffe3c0) : mixe(C(CORAIL), C(CORAIL2), v), 0, { K: 10, N: 40 }), PEAU); }
    ondes(b, 'son', [.2, 0, 1.1], [0, 0, 0], 0x8ff0ff, 2);
  },
};
export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vie = 1 - v; regard(R, t, id === 'meduson' ? .9 : 1.7);
  if (id === 'meduson') {
    // nage par pulsations ; attaque : se ramasse, puis tourne comme un manège, cristaux déployés ; vaincu : lustre tombé, bougies soufflées
    const p = t * (1.9), pul = pow(.5 + .5 * sin(p), 2), pm = m * sin(t * 5), tour = etat === 'attaque' ? lisse(.24, .82, te) * 2 * PI : 0,
      ser = prep * .8 + c * .5 + pul * .22 * vie;
    g.position.set(c * sin(t * 36) * .012 * vie, .14 + sin(p - .8) * .09 * vie + pm * .06 + prep * .25 - coup * .1 - v * .86, -prep * .25 + coup * .95 - h * .45);
      g.rotation.set(m * .16 - h * .35 + coup * .22 + v * .1, 0, sin(t * .9) * .05 * vie + v * .34 + h * .15);
    n.cloche.scale.set(1 - ser * .12 + coup * .14 + v * .1, 1 + ser * .13 - coup * .16 - v * .26, 1 - ser * .12 + coup * .14 + v * .1); n.cloche.rotation.x = v * .12;
      n.clavier.scale.set(1 - ser * .1 + coup * .12, 1, 1 - ser * .1 + coup * .12);
    n.clavier.rotation.y = tour; n.lustre.rotation.y = tour + sin(t * .6) * .1 * vie; n.lustre.position.y = -.3 + ser * .06 + v * .12;
    for (let i = 0; i < 6; i++) { const q = n['tent' + i];
      q.rotation.x = -.08 - .1 * sin(p - .9 + i * .4) * vie - coup * 1.15 + prep * .25 - c * .35 + m * .2 * cos(q.rotation.y) - h * .3 * cos(q.rotation.y) - v * 1.15;
      q.rotation.z = .08 * sin(t * 1.4 + i * 1.3) * vie + c * sin(t * 30 + i) * .06; }
    n.voiles.scale.set(1 + coup * .5 + v * .8, 1 - v * .72 - ser * .12, 1 + coup * .5 + v * .8);
    const vac = .5 + .5 * sin(t * 13) * sin(t * 7.3); n.flammes.scale.set(1, 1, 1); n.flammes.position.y = 0;
      g.userData.feu.emissiveIntensity = (.8 + .35 * vac + c * 1.0 + prep * .6) * vie; g.userData.feu.color.set(0xffd27a).lerp(ETEINT, v); propage(n.son, elan, 4, .1);
  } else {
    // marche de côté en crabe ; attaque : pince tirée en arrière puis claquée ; vaincu : se cache au fond de sa conque
    const p = t * 9, r = sin(t * 2.1), cache = v, claque = etat === 'attaque' ? 1 - lisse(.4, .45, te) + lisse(.62, .85, te) : 1;
    g.position.set(m * sin(t * 2.2) * .1, 0, -prep * .22 + coup * .55 - h * .3); g.rotation.set(0, m * .35 * sin(t * 2.2), 0);
    n.coque.position.set(.3, .98 + r * .015 + m * abs(sin(p)) * .035 - v * .1 - c * .06, -.42 + v * .12);
      n.coque.rotation.set(-prep * .16 + coup * .16 - h * .24 + c * .08 - v * .12, 0, m * sin(p) * .05 + v * .3 + c * sin(t * 34) * .012);
    n.bete.position.set(v * -.12, .62 + r * .02 + prep * .08 - c * .1 + m * abs(sin(p)) * .03 - v * .02, .28 - prep * .12 + coup * .25 - h * .3 - cache * .5);
      n.bete.scale.setScalar(1 - cache * .36); n.bete.rotation.set(-prep * .25 + coup * .12 - h * .2 + v * .2, coup * -.2 + prep * .25, 0);
    n.tete.rotation.set(-coup * .1 + c * .22 + v * .5 - h * .4, sin(t * .8) * .22 * vie * (1 - coup - prep), r * .03 + h * .15);
      n.tete.scale.y = 1 - c * .16 - h * .25 - v * .3 + prep * .12;
    for (const [k, s] of [['G', 1], ['D', -1]]) {
      const gr = s > 0 ? 1 : 0, ouv = .28 + .1 * sin(t * 2.1 + s) + c * .35 + gr * prep * .6 + h * .3 + c * .2 * sin(t * 11);
        n['ant' + k].rotation.set(sin(t * 1.9 + s) * .1 + c * -.3 + v * .6, s * sin(t * 1.3) * .12, s * (.1 * sin(t * 2.7 + s) + h * .4));
      n['pince' + k].rotation.set(-c * (gr ? .95 : .7) + r * .04 - (gr ? prep * .75 - coup * .05 : -coup * .2) - h * .35 + m * sin(p * .5 + s) * .12 + v * .5,
        s * (.12 + c * (gr ? .75 : .3) + (gr ? prep * .85 - coup * .55 : 0) - v * .5), 0); n['main' + k].rotation.set(-.12 + v * .3, -s * (.42 + c * .1), 0);
        n['main' + k].position.z = .3 + gr * coup * .3;
      n['doigt' + k].rotation.y = s * -1 * (gr ? ouv * claque : ouv) * .8 * (1 - v);
      for (let i = 0; i < 2; i++) { const q = n['pat' + k + i], f = p + i * PI + (s > 0 ? 0 : PI / 2);
        q.rotation.z = s * (m * max(0, sin(f)) * .35 + r * .015 - c * .1 + prep * .06 - h * .15 + v * .5); q.rotation.y = -s * (.12 + i * .55) + m * cos(f) * .25;
        q.position.y = .5 + v * .1; q.position.z = .2 - i * .3 - v * .2; q.scale.setScalar(1 - v * .97); }
    }
    propage(n.son, elan, 1.8, .7);
  }
}
const ETEINT = C(0x5a5570);
