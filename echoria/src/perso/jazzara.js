// Jazzara : Trompeur (raton cambrioleur au museau-trompette) et Contretemps (ombre danseuse à la canne-croche).
// Contient aussi les petits outils de sculpture partagés par les ennemis des régions 2 à 7.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place, tissu, mat, lum, surface, drape, ruban, main, aj, grp } from '../formes.js';
const { sin, cos, PI, max, min, pow, abs, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z);

// ───── Outils partagés ─────
// Deux matières peintes par sommet : une mate, une brillante. Tout ce qui ne bouge pas se fusionne donc en un ou deux maillages.
export const PEAU = new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: T.DoubleSide });
export const METAL = new T.MeshStandardMaterial({ vertexColors: true, metalness: .5, roughness: .32, side: T.DoubleSide });
const teinte = c => c instanceof T.Color ? c : C(c);
// colore une géométrie (de bas en haut si c1 est donné, ou selon une fonction (x, y, z)) et ne garde que position, normale, couleur
export function peint(geo, c0, c1) {
  const g = new T.BufferGeometry, p = geo.attributes.position, L = [], f = typeof c0 === 'function', a = f ? null : teinte(c0), b = c1 === undefined ? null : teinte(c1);
  geo.computeBoundingBox(); const y0 = geo.boundingBox.min.y, dy = geo.boundingBox.max.y - y0 || 1;
  for (let i = 0; i < p.count; i++) { const c = f ? teinte(c0(p.getX(i), p.getY(i), p.getZ(i))) : b ? mixe(a, b, (p.getY(i) - y0) / dy) : a; L.push(c.r, c.g, c.b); }
  g.setAttribute('position', p.clone()); g.setAttribute('normal', geo.attributes.normal.clone()); g.setAttribute('color', new T.Float32BufferAttribute(L, 3));
    if (geo.index) g.setIndex(geo.index.clone()); return g;
}
// retourne la surface si ses normales regardent vers l'intérieur : le trait d'encre gonfle le long des normales
function dehors(g) {
  const p = g.attributes.position, I = g.index.array, a = V(), b = V(), c = V(), m = V(); g.computeBoundingBox(); g.boundingBox.getCenter(m); let v = 0;
  for (let i = 0; i < I.length; i += 3) { a.fromBufferAttribute(p, I[i]).sub(m); b.fromBufferAttribute(p, I[i + 1]).sub(m); c.fromBufferAttribute(p, I[i + 2]).sub(m);
    v += a.dot(b.cross(c)); }
  if (v < 0) { for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } g.computeVertexNormals(); } return g;
}
// recolle les normales de la couture d'une surface de révolution (K + 1 points par anneau, premier et dernier confondus)
function couture(g, K, N) { const n = g.attributes.normal, a = V(), b = V(); for (let i = 0; i <= N; i++) { const p = i * (K + 1), q = p + K;
  a.fromBufferAttribute(n, p).add(b.fromBufferAttribute(n, q)).normalize(); n.setXYZ(p, a.x, a.y, a.z); n.setXYZ(q, a.x, a.y, a.z); } return g; }
const suite = (L, v) => { const x = max(0, min(1, v)) * (L.length - 1), i = min(L.length - 2, Math.floor(x)), f = x - i, p = k => L[max(0, min(L.length - 1, k))],
  a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2); return max(0, b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))); };
// boyau : membre, queue, tentacule, tuyau. r = rayons le long du trajet ; bouts arrondis ; c0 peut être une fonction (tour, longueur)
export function boyau(pts, r, c0, c1 = c0, { K = 14, N = 30, plat = 1, ouvert = false, art = false } = {}) {
  if (art) { // articulation : les bouts ronds sont centrés sur les pivots, les segments se recouvrent sans pincement
    const v = pts.map(p => V(...p)), q = [].concat(r), a = v[0], z = v.at(-1); a.addScaledVector(a.clone().sub(v[1]).normalize(), q[0]);
      z.addScaledVector(z.clone().sub(v.at(-2)).normalize(), q.at(-1)); pts = v.map(p => p.toArray());
  }
  const cr = new T.CatmullRomCurve3(pts.map(p => V(...p))), L = cr.getLength(), R = [].concat(r), RR = R.length < 2 ? [R[0], R[0]] : R, vv = i => { const x = i / N;
    return .45 * x + .55 * (1 - cos(PI * x)) / 2; }, F = [], f = typeof c0 === 'function', a = f ? null : teinte(c0), b = f ? null : teinte(c1);
  // repère transporté sans torsion
  let n = null; for (let i = 0; i <= N; i++) { const d = cr.getTangentAt(vv(i)); n = n ? n.clone().addScaledVector(d, -n.dot(d)).normalize() : V(0, 0,
    1).cross(d).lengthSq() > .02 ? V(0, 0, 1).addScaledVector(d, -d.z).normalize() : V(1, 0, 0); F.push([cr.getPointAt(vv(i)), n, d.clone().cross(n)]); }
  const rond = (v, q) => { const l = q / L; return v < l ? sqrt(max(0, 1 - pow(1 - v / l, 2))) : 1; };
  const g = surface(K, N, (u, w) => { const i = Math.round(w * N), v = vv(i), A = u * 2 * PI, q = suite(RR, v) * (ouvert ? 1 : rond(v, RR[0]) * rond(1 - v, RR.at(-1)));
    return F[i][0].clone().addScaledVector(F[i][1], cos(A) * q * plat).addScaledVector(F[i][2], sin(A) * q).toArray();
    }, (u, w) => f ? teinte(c0(u, vv(Math.round(w * N)))) : mixe(a, b, w), () => 0);
  couture(dehors(g), K, N); g.deleteAttribute('onde'); g.deleteAttribute('lisere'); return g;
}
// volume tourné autour de Y : profil [[rayon, y]…] adouci (doux = true) ou anguleux
export function tourne(prof, c0, c1, { K = 32, doux = true, N } = {}) {
  let P = prof.map(([r, y]) => new T.Vector2(r, y)); if (doux) P = new T.SplineCurve(P).getPoints(N || prof.length * 5).map(p => (p.x = max(0, p.x), p));
    return peint(dehors(new T.LatheGeometry(P, K)), c0, c1);
}
const finesse = e => { const m = Array.isArray(e) ? max(...e) : e; return m < .08 ? 10 : m < .2 ? 16 : 24; };
export const boule = (c, p, e, r = [0, 0, 0], q = finesse(e)) => peint(place(new T.SphereGeometry(1, q, Math.round(q * .7)), p, r, e), c);
export const cone = (c, p, r, h, rot = [0, 0, 0], q = 14) => peint(place(new T.ConeGeometry(r, h, q), p, rot), c);
export const cyl = (c, p, r0, r1, h, rot = [0, 0, 0], q = 18) => peint(place(new T.CylinderGeometry(r1, r0, h, q), p, rot), c);
export const tore = (c, p, R, r, rot = [0, 0, 0], arc = 2 * PI, q = 36) => peint(place(new T.TorusGeometry(R, r, 10, q, arc), p, rot), c);
export const boite = (c, p, t, r = .04, rot = [0, 0, 0]) => peint(place(new RoundedBoxGeometry(...t, 3, r), p, rot), c);
// plaque découpée : contour lissé [[x, y]…], épaisseur, bord arrondi
export function plaque(pts, ep, c, p = [0, 0, 0], r = [0, 0, 0], lissee = true) {
  const v = pts.map(q => new T.Vector2(...q)), s = new T.Shape(lissee ? new T.SplineCurve([...v, v[0]]).getPoints(pts.length * 6) : v);
  return peint(place(new T.ExtrudeGeometry(s, { depth: ep, bevelSize: ep * .4, bevelThickness: ep * .4, bevelSegments: 2, curveSegments: 12 }).translate(0, 0, -ep / 2),
    p, r), c);
}
// goutte ou pointe douce : base ronde, bout effilé, le long de +Y
export const goutte = (c, p, r, h, rot = [0, 0, 0], c1) => { const g = tourne([[0, -r], [r * .75, -r * .7], [r, 0], [r * .62, h * .45], [r * .2, h * .82], [0, h]], c, c1,
  { K: 16 }); return place(g, p, rot); };
// Yeux dessinés : globe lumineux, pupille, paupière qui donne l'humeur. h : inclinaison (+ triste, - fâché) ; ferme : fermeture au repos.
// Le groupe « yeux » contient deux paupières « paupG » et « paupD » que regard() anime.
export function yeux(g, { x = .2, y = 0, z = .4, r = .12, globe = 0xfff2c8, eclat = .75, pupille = 0x1c1230, peau = 0x444466, h = .3, ferme = .12, tour = .3, haut = 1.15,
  fente = 1, taille = .5 }) {
  const Y = grp(g, 'yeux', [0, y, z]), gl = [], pu = []; Y.userData = { h, ferme };
  for (const s of [-1, 1]) {
    const pose = q => place(q, [s * x, 0, 0], [0, s * tour, 0]); gl.push(pose(new T.SphereGeometry(r, 20, 16).scale(1, haut, .5)));
    pu.push(pose(boule(pupille, [-s * r * .1, -r * .06, r * .4], [r * taille * fente, r * taille * 1.2, r * .2], [0, 0, 0], 16)),
      pose(boule(0xffffff, [-s * r * .1 - r * .17, r * .24, r * .56], [r * .15, r * .17, r * .08], [0, 0, 0], 10)));
    const o = grp(Y, s > 0 ? 'oeilG' : 'oeilD', [s * x, 0, 0], [0, s * tour, 0]); o.scale.z = .7; const b = grp(o, s > 0 ? 'paupG' : 'paupD'); b.scale.y = haut;
      aj(b, peint(new T.SphereGeometry(r * 1.13, 20, 9, 0, 2 * PI, 0, PI / 2), peau), PEAU);
  }
  const m = aj(Y, gl, lum(globe, eclat)); m.castShadow = false; const n = aj(Y, pu, NOIR); n.name = 'pupilles'; n.userData.sansTrait = true; n.castShadow = false; return Y;
}
const NOIR = new T.MeshBasicMaterial({ vertexColors: true });
// anneaux de son : invisibles sauf pendant les coups
export function ondes(g, nom, p, r, c, n = 3) { const o = grp(g, nom, p, r), m = lum(c, .7); m.transparent = true; m.opacity = 0; m.depthWrite = false;
  for (let i = 0; i < n; i++) { const a = aj(o, new T.TorusGeometry(.5, .017, 8, 44), m); a.userData.sansTrait = true; a.castShadow = false; a.name = nom + i;
  } o.visible = false; return o; }
// k : 0 rien, 1 anneaux partis au loin
export function propage(o, k, large = 2.2, loin = 1.6) { if (!o) return; o.visible = k > .01 && k < .99;
  o.children.forEach((a, i) => { const q = max(0, min(1, k * 1.5 - i * .22)); a.scale.setScalar(.2 + q * large); a.position.z = q * loin; a.visible = q > 0 && q < 1;
  a.material.opacity = sin(min(1, k) * PI) * .9; }); }
// Rythme commun : poids de chaque état, avec passage en douceur de l'un à l'autre (mémoire dans userData).
//  prep : recul qui prépare le coup ; coup : pic à 0,45 s puis retour ; elan : 0→1 après l'impact, pour les ondes
export function rythme(g, te, etat) {
  const n = g.userData.pieces ??= (() => { const l = {}; g.traverse(o => { if (o.name) l[o.name] = o; }); return l; })(), M = g.userData.passage ??= { etat, te,
    w: { marche: 0, charge: 0, vaincu: 0 }, d: { marche: 0, charge: 0, vaincu: 0 } };
  if (M.etat !== etat || te < M.te) { M.d = { ...M.w }; M.etat = etat; } M.te = te;
  const duree = { marche: .25, charge: .3, vaincu: 1.3 }; for (const k in M.w) M.w[k] = etat === k ? max(M.d[k], lisse(0, duree[k], te)) : M.d[k] * (1 - lisse(0, .25, te));
  const A = etat === 'attaque' ? te : 0, h = etat === 'touche' ? lisse(0, .1, te) * (1 - lisse(.2, .6, te)) : 0;
  return { n, m: M.w.marche, c: M.w.charge, v: M.w.vaincu, h, prep: lisse(0, .27, A) * (1 - lisse(.3, .43, A)), coup: lisse(.3, .45, A) * (1 - lisse(.56, .9, A)),
    elan: A ? max(0, min(1, (A - .42) / .46)) : 0 };
}
// regard : clignement, direction, douleur, menace, sommeil du vaincu
export function regard({ n, h, c, v, coup, prep }, t, s = 0) {
  const Y = n.yeux; if (!Y) return; const { h: q, ferme } = Y.userData, k = (t + s) % 3.7, clin = k < .16 ? sin(k / .16 * PI) : 0,
    f = min(1, max(clin, h, v) + ferme * (1 - max(c, prep, coup) * .4));
  for (const [nom, e] of [['paupG', 1], ['paupD', -1]]) { n[nom].rotation.x = -.42 + f * 1.75; n[nom].rotation.z = -e * (q * (1 - max(c, prep, coup)) - .42 * max(c, prep,
    coup) + .15 * v); }
  n.pupilles.position.x = sin(t * .7 + s) * .012 * (1 - c); n.pupilles.position.y = -v * .02;
}


// ───── Créatures ─────
const FOUR = C(0x6467ae), FOUR2 = C(0x9aa0dc), NUIT = C(0x1f1c4a), CUIVRE = 0xf4b73a, CREME = 0xf6e6c4, ROUGE = 0xe0364e;
export const CREER = {
  // raton cambrioleur dont le museau est une trompette ; il emporte un sac de notes volées
  trompeur(g) {
    for (const s of [1, -1]) { // pattes sur la pointe des pieds
      const j = grp(g, s > 0 ? 'jambeG' : 'jambeD', [s * .27, .62, 0]); aj(j, [boyau([[0, .12, 0], [s * .05, -.18, .03], [s * .05, -.42, 0]], [.23, .19, .12], NUIT),
        boule(FOUR, [s * .06, -.52, .1], [.15, .1, .25]), ...[-1, 0, 1].map(k => boule(FOUR2, [s * .06 + k * .08, -.53, .3], [.05, .05, .07], [0, 0, 0], 10))], PEAU);
    }
    const c = grp(g, 'corps', [0, .68, 0]);
    // maillot rayé sur un ventre en poire
    const ray = (x, y) => mixe(NUIT, C(CREME), (.27 - abs((y * 3.7 + 10.1) % 1 - .5)) * 14 + .5);
    aj(c, [tourne([[0, -.2], [.4, -.16], [.6, .08], [.6, .36], [.44, .68], [.3, .9], [0, .98]], ray, undefined, { K: 40, N: 110 })], PEAU);
    // foulard et nœud
    aj(c, [tore(ROUGE, [0, .84, .02], .32, .11, [PI / 2, 0, 0]), boule(ROUGE, [.25, .8, .32], [.11, .1, .09]), plaque([[0, 0], [.2, -.1], [.3, -.42], [.12, -.36],
      [0, -.46], [-.04, -.14]], .05, ROUGE, [.24, .78, .36], [0, .3, .25])], PEAU);
    // tête large aux joues ébouriffées ; bandeau de voleur peint
    const t = grp(c, 'tete', [0, 1.16, .05]), masq = (x, y, z) => { // bandeau noir pointu vers les tempes, joues et museau clairs
      const X = abs(x), haut = .27 - .25 * pow(max(0, X - .2), 1.2), bas = .0 + .22 * lisse(.25, .6, X), q = mixe(FOUR, FOUR2, (.02 - y) * 9 + (z - .1) * 2 - .3);
        return z < -.1 ? FOUR : mixe(q, NUIT, .5 + min(haut - y, y - bas) * 34); };
    aj(t, [peint(new T.SphereGeometry(1, 80, 50).scale(.62, .46, .46), masq), ...[1, -1].flatMap(s => [goutte(FOUR, [s * .5, -.08, .05], .13, .32, [0, 0, -s * 1.9]),
      goutte(FOUR, [s * .44, -.2, .08], .12, .26, [0, 0, -s * 2.3]), goutte(FOUR, [s * .38, .32, -.02], .17, .4, [0, 0, -s * .45]), goutte(NUIT, [s * .4, .36, .07], .1,
      .27, [.12, 0, -s * .45])])], PEAU);
    // casquette de titi
    aj(t, [peint(place(new T.SphereGeometry(1, 28, 14, 0, 2 * PI, 0, PI * .55), [-.03, .28, -.03], [-.12, 0, .12], [.44, .3, .42]), ROUGE),
      peint(place(new T.SphereGeometry(1, 24, 10, 0, 2 * PI, 0, PI / 2), [-.03, .3, .22], [.12, 0, .12], [.36, .08, .38]), 0xb01f42), boule(CREME, [-.07, .58, -.06],
      [.06, .045, .06])], PEAU);
    yeux(t, { x: .235, y: .1, z: .375, r: .145, globe: 0xffe07a, peau: 0x4a4796, h: -.1, ferme: .1, tour: .45 });
    // trompette : embouchure au museau, boucle, trois pistons, pavillon
    const m = grp(t, 'trompe', [0, -.13, .4], [.34, 0, 0]), tuyau = (p, r = .038) => boyau(p, r, CUIVRE, CUIVRE, { K: 10, N: 40 });
    aj(m, [boyau([[0, 0, -.1], [0, 0, .12]], [.17, .13], FOUR2), boule(ROUGE, [0, .1, .09], [.07, .05, .05], [0, 0, 0], 12)], PEAU);
    aj(m, [cyl(CUIVRE, [0, 0, .16], .1, .06, .1, [PI / 2, 0, 0]), tuyau([[0, 0, .1], [0, 0, .45], [0, 0, .8]]), tuyau([[.0, 0, .72], [.0, -.1, .85], [.0, -.22, .74],
      [.0, -.23, .4], [.0, -.18, .24], [0, -.05, .22], [0, 0, .32]]),
      ...[0, 1, 2].flatMap(k => [cyl(CUIVRE, [0, -.08, .38 + k * .12], .052, .052, .36, [0, 0, 0], 14), cyl(CREME, [0, .17, .38 + k * .12], .042, .042, .03, [0, 0, 0], 14)]),
      place(tourne([[.04, 0], [.05, .12], [.075, .24], [.13, .34], [.24, .41], [.35, .44], [.36, .455], [.24, .43]], CUIVRE), [0, 0, .74], [PI / 2, 0, 0]),
        tore(0xffd66b, [0, 0, 1.185], .355, .025)], METAL);
    aj(m, peint(place(new T.CircleGeometry(.215, 28), [0, 0, 1.13]), 0x5a1430), PEAU).userData.sansTrait = true; ondes(m, 'son', [0, 0, 1.2], [0, 0, 0], 0xffd36a);
    // bras : l'un tient le sac sur l'épaule, l'autre avance à pas de loup
    const patte = (p, e) => [boule(FOUR, p, [.13, .12, .13]), ...[-1, 0, 1].map(k => boyau([p, [p[0] + k * .1, p[1] + .02 * e, p[2] + .13],
      [p[0] + k * .13, p[1] - .09 * e, p[2] + .2]], [.05, .04, .03], NUIT, NUIT, { K: 8, N: 10 }))];
    const g1 = grp(c, 'brasG', [.42, .66, .05]); aj(g1, [boyau([[-.05, 0, 0], [.26, -.12, .1], [.4, .06, .34]], [.16, .13, .1],
      (u, v) => (v * 4.2 + .3) % 1 < .5 ? NUIT : C(CREME)), tore(ROUGE, [.38, .03, .3], .1, .035, [.5, .3, 0]), ...patte([.44, .13, .42], 1)], PEAU);
    const d1 = grp(c, 'brasD', [-.42, .66, .05]); aj(d1, [boyau([[.05, 0, 0], [-.24, -.14, .12], [-.26, .16, .22]], [.16, .13, .1],
      (u, v) => (v * 4.2 + .3) % 1 < .5 ? NUIT : C(CREME)), tore(ROUGE, [-.26, .12, .21], .1, .035, [1.4, 0, 0]), boule(FOUR, [-.26, .24, .2], [.13, .12, .12]),
      ...[-1, 0, 1].map(k => boule(NUIT, [-.26 + k * .07, .3, .27], [.04, .07, .05], [.6, 0, 0], 10))], PEAU);
    const sac = grp(c, 'sac', [-.36, .72, -.38]); aj(sac, [tourne([[0, -.62], [.34, -.56], [.52, -.25], [.44, .06], [.2, .28], [.12, .36], [.22, .48], [.2, .5]],
      0xb98a5a, 0xe2bd86), boite(0xe0364e, [-.2, -.22, .46], [.2, .2, .04], .02, [.1, -.4, .2])].map((q, i) => i ? q : q), PEAU, [0, 0, 0], [0, 0, .42]);
    aj(sac, [tore(ROUGE, [-.13, .3, 0], .13, .035, [PI / 2, 0, 0])], PEAU);
    const note = (x, y, z, r, k = 1) => [place(boule(0xffd45e, [0, 0, 0], [.12, .09, .06], [0, 0, .4]), [x, y, z], [0, r, 0], k),
      place(cyl(0xffd45e, [.1, .22, 0], .02, .02, .44, [0, 0, 0], 8), [x, y, z], [0, r, 0], k), place(plaque([[.1, .44], [.2, .32], [.26, .16], [.21, .3], [.1, .32]],
      .03, 0xffd45e), [x, y, z], [0, r, 0], k)];
    aj(sac, [...note(-.3, .5, .05, .4), ...note(-.02, .56, -.06, -.5, .85)], METAL, [0, 0, 0], [0, 0, .25]);
    // queue annelée, bagues de cuivre
    const Q = [[0, 0, 0], [.3, -.12, -.32], [.78, .1, -.42], [1.0, .62, -.34], [.86, 1.12, -.3]], q = grp(c, 'queue', [.12, .0, -.42]);
      aj(q, boyau(Q, [.12, .22, .27, .26, .05], (u, v) => (v * 5 + .15) % 1 < .55 ? FOUR : NUIT, 0, { K: 18, N: 60 }), PEAU);
    const cq = new T.CatmullRomCurve3(Q.map(p => V(...p))); aj(q, [.2].map(v => { const p = cq.getPointAt(v), d = cq.getTangentAt(v), o = new T.TorusGeometry(.2, .04, 10,
      28); o.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), d)); return peint(o.translate(p.x, p.y, p.z), CUIVRE); }), METAL);
  },
  // ombre qui danse à contretemps : corps d'encre, gants blancs, claquettes, canne en forme de croche
  contretemps(G) {
    const g = grp(G, 'taille'); g.scale.setScalar(.9);
    const O0 = C(0x5a3fc0), O1 = C(0x34248a), MAG = 0xf0418c, GANT = 0xfff3e0, OR = 0xffc85a;
    // flaque d'ombre au sol
    aj(g, peint(dehors(surface(60, 5, (u, v) => { const a = u * 2 * PI, r = (1 - v) * (.82 + .14 * sin(a * 3 + 1) + .08 * sin(a * 7));
      return [sin(a) * r, .012 + .05 * v * v, cos(a) * r * .8]; }, () => O1)), O1), PEAU, [0, 0, 0], [0, 0, 0], 'flaque');
    const c = grp(g, 'corps', [0, 1.22, 0]);
    const jambe = (nom, s) => { const j = grp(g, nom, [s * .14, 1.2, 0]), G = grp(j, nom + 'Tibia', [0, -.56, 0]);
      aj(j, boyau([[0, 0, 0], [s * .03, -.25, .02], [0, -.56, 0]], [.115, .105, .07], O0, O0, { art: true }), PEAU);
      aj(G, [boyau([[0, 0, 0], [0, -.22, -.03], [0, -.5, 0]], [.07, .08, .045], O0, O1, { art: true }), cyl(GANT, [0, -.47, .01], .1, .075, .12)], PEAU);
      aj(G, [boyau([[0, -.52, -.08], [0, -.53, .08], [0, -.55, .34]], [.085, .1, .05], MAG), boite(OR, [0, -.6, .2], [.12, .03, .16], .012), boite(OR, [0, -.6, -.08],
      [.1, .05, .08], .012)], METAL); return j; };
    jambe('jambeG', 1); jambe('jambeD', -1);
    // buste cambré, gilet, queue-de-pie
    aj(c, [boyau([[0, -.12, 0], [.02, .12, .06], [.0, .4, .06], [-.02, .68, 0], [-.02, .8, 0]], [.17, .14, .2, .27, .1], O0, O0, { K: 20 })], PEAU);
    aj(c, [plaque([[0, .66], [.13, .58], [.11, .3], [0, .16], [-.11, .3], [-.13, .58]], .05, GANT, [-.01, 0, .265], [-.02, 0, 0]),
      ...[1, -1].map(s => plaque([[0, 0], [s * .16, .1], [s * .16, -.1]], .05, MAG, [-.02, .7, .27], [0, 0, 0], false)), boule(MAG, [-.02, .7, .3], [.045, .05, .04],
      [0, 0, 0], 12)], PEAU);
    const pan = grp(c, 'pans', [0, .1, -.05]); aj(pan, [1, -1].map(s => surface(14, 26, (u, v) => { const w = (.36 * (1 - pow(v, 1.6)) + .05) * (u - .5),
      a = s * (.12 + v * .34); return [a + w * 1.1, .1 - v * 1.0 + .25 * v * v, -.14 - v * .42 - .1 * cos((u - .5) * 3) + .06 * sin(v * 5)]; }, (u, v) => mixe(O0, C(MAG),
      lisse(.45, 1, v)), (u, v) => v * v * 1.2)), tissu);
    // tête penchée en forme de tête de note, chapeau mou
    const t = grp(c, 'tete', [-.02, 1.0, .04]); aj(t, [peint(place(new T.SphereGeometry(1, 40, 30), [0, .05, .02], [0, 0, -.28], [.39, .31, .32]), O0),
      goutte(O0, [.3, .0, -.1], .13, .42, [0, 0, -1.25]), goutte(O0, [-.3, .12, -.12], .1, .3, [0, 0, 1.1])], PEAU);
    const ch = grp(t, 'chapeau', [-.04, .3, 0], [-.1, 0, -.26]); aj(ch, [peint(dehors(surface(60, 14, (u, v) => { const a = u * 2 * PI, k = v * 2,
      r = k < 1 ? .22 + .32 * k : .54 - .32 * (k - 1); return [sin(a) * r, .05 * cos(2 * a) * lisse(.2, .54, r) * -1.8 + (k < 1 ? .02 : -.01), cos(a) * r * .92];
      }, () => O1)), O1), tourne([[.27, 0], [.28, .1], [.25, .26], [.2, .36], [.1, .33], [0, .3]], O1, O0)], PEAU);
      aj(ch, [tore(MAG, [0, .07, 0], .272, .045, [PI / 2, 0, 0]), goutte(OR, [.27, .1, .06], .05, .38, [-.5, 0, -.3])], PEAU);
    yeux(t, { x: .15, y: .03, z: .29, r: .1, globe: 0x9af6ec, eclat: .8, peau: 0x5a3fc0, h: .42, ferme: .3, tour: .35, pupille: 0x1a1240, fente: .7 });
    aj(t, boyau([[-.13, -.12, .295], [-.02, -.145, .33], [.12, -.09, .3]], [.008, .022, .008], 0x7ef4e8, 0x7ef4e8, { K: 8, N: 14 }), lum(0x9af6ec, .8)).userData.sansTrait = true;
    // bras : épaule puis avant-bras, gants
    for (const s of [1, -1]) {
      const n = s > 0 ? 'G' : 'D', b = grp(c, 'bras' + n, [s * .24, .66, 0]), a = grp(b, 'avant' + n, [0, -.46, 0]);
        aj(b, boyau([[0, 0, 0], [0, -.24, 0], [0, -.46, 0]], [.095, .07, .055], O0, O0, { art: true }), PEAU);
        aj(a, [boyau([[0, 0, 0], [0, -.2, 0], [0, -.42, 0]], [.055, .062, .045], O0, O0, { art: true }), cyl(MAG, [0, -.4, 0], .075, .09, .07), boule(GANT, [0, -.5, .0],
        [.095, .11, .075], [0, 0, 0], 16)], PEAU);
      aj(a, s > 0 ? [-1.5, -.5, .5, 1.5].map(k => boyau([[k * .035, -.55, 0], [k * .075, -.66, .02], [k * .1, -.76, .06]], [.034, .03, .022], GANT, GANT,
        { K: 8, N: 10 })) : [-1, 0, 1].map(k => boyau([[-.06, -.5 + k * .055, .03], [0, -.5 + k * .055, .1], [.06, -.5 + k * .055, .05]], .034, GANT, GANT,
        { K: 8, N: 10 })), PEAU);
    }
    // canne-croche : grosse tête de note en bas, crochet en haut
    const k = grp(g.getObjectByName('avantD'), 'canne', [0, -.5, .06]); aj(k, [boyau([[0, .62, 0], [0, -.75, 0]], [.032, .03], OR), boule(OR, [-.13, -.78, 0],
      [.2, .145, .12], [0, 0, .4]), plaque([[-.02, .64], [.02, .64], [.1, .46], [.3, .3], [.34, .06], [.26, -.08], [.27, .1], [.17, .22], [0, .34]], .05, OR)], METAL);
    ondes(g, 'son', [0, .06, .35], [-PI / 2, 0, 0], 0xf0418c);
  },
};
export function animer(g, t, te, etat, id) {
  const R = rythme(g, te, etat), { n, m, c, v, h, prep, coup, elan } = R, vit = 1 - max(v, c * .6); regard(R, t, id === 'trompeur' ? 0 : 1.3);
  if (id === 'trompeur') {
    const p = t * 7, souffle = sin(t * 2.6), trem = c * sin(t * 38) * .012;
    // marche à pas de loup, coup : se gonfle en arrière puis souffle vers l'avant ; vaincu : assis, trompette au sol
    g.position.set(trem, -v * .36 + m * abs(sin(p)) * .07 + coup * .1, -prep * .3 + coup * .75 - h * .4); g.rotation.set(-prep * .16 + coup * .12 - h * .26, 0, m * sin(p) * .06);
    n.corps.rotation.x = m * .16 - v * .1 - c * .1; n.corps.scale.set(1 + prep * .13 + c * .1 - coup * .05 + souffle * .012, 1 + souffle * .015 - v * .1,
      1 + prep * .15 + c * .1); n.corps.position.y = .68;
    n.tete.rotation.set(sin(t * 1.3) * .04 - prep * .5 + c * .1 + coup * .08 + v * .5 - h * .35, sin(t * .8) * .22 * vit * (1 - prep - coup),
      sin(t * 1.1) * .05 + v * .22 + h * .2); n.tete.position.y = 1.16 - v * .1;
    n.trompe.rotation.x = .34 - coup * .4 + c * .22 + v * .3; const e = 1 + coup * .3 + c * (.12 + .06 * sin(t * 20)); n.trompe.scale.set(e, e, 1 + coup * .16);
    n.jambeG.rotation.x = m * sin(p) * .75 - v * 1.35 - coup * .5; n.jambeD.rotation.x = -m * sin(p) * .75 - v * 1.35 + coup * .5;
      n.jambeG.position.z = n.jambeD.position.z = v * .2;
    n.brasG.rotation.set(-m * .5 + prep * .5 - coup * .7 + v * .7, sin(t * 1.9) * .1 + v * .3, sin(t * 2.6) * .06 + m * sin(p) * .15 + c * .35 - h * -.7 - v * .5);
      n.brasD.rotation.set(sin(t * 2.6) * .04 - h * .5 + v * .35, 0, -h * .5);
    n.sac.rotation.z = sin(t * 2.6 + .7) * .04 + m * sin(p + .6) * .1 + v * .35; n.sac.rotation.x = -coup * .25 + prep * .15; n.sac.position.y = .72 - v * .3;
    n.queue.rotation.y = sin(t * 1.7) * .2 * vit + m * sin(p * .5) * .25 - coup * .4; n.queue.rotation.z = sin(t * 1.2) * .08 - v * .85 + prep * .2 + h * .4;
      propage(n.son, elan, 2.6, 1.7);
  } else {
    // contretemps : tout tombe entre les temps ; genou levé, déhanché, puis tour sur soi-même et coup de canne
    const p = t * 4.2, b = sin(p), co = sin(p * .5), sw = 1 - max(v, prep, coup, h, c * .7), tour = etat === 'attaque' ? lisse(.12, .47, te) * 2 * PI : 0, q = t * 9;
    g.position.set(co * .07 * sw * (1 - m), abs(b) * .05 * sw + prep * .16 - coup * .05, -prep * .1 + coup * .8 - h * .4);
      g.rotation.set(-h * .25, tour + m * sin(q * .5) * .12, 0);
    if (n.flaque) { n.flaque.scale.set(1 + .06 * b + v * .75, 1, 1 - .06 * b + v * .75); n.flaque.position.y = -g.position.y; }
    // vaincu : le danseur fond dans sa flaque, seuls restent le buste et le chapeau
    const bas = v * 1.0; n.corps.position.set(co * .06 * sw, 1.22 - bas - m * .04, 0); n.corps.rotation.set(m * .14 + coup * .3 - prep * .15 - v * -.18, co * .16 * sw,
      -co * .11 * sw - c * .16 + v * .1);
    n.tete.rotation.set(sin(t * 1.4) * .04 + v * .45 - h * .4 + c * .22 - prep * .1, co * -.2 * sw, co * .16 * sw + h * .3 + v * .1);
      n.chapeau.position.y = .3 + h * .22 + v * .04; n.chapeau.rotation.z = -.26 + h * .5 - v * .22;
    n.jambeG.rotation.set(-.62 * (1 - m) * sw + m * sin(q) * .7 - coup * .6 - v * .2, 0, .16 * (1 - m) * (1 - v));
      n.jambeGTibia.rotation.x = .95 * (1 - m) * sw + m * (.35 + .35 * cos(q)) + prep * .9; n.jambeD.rotation.set(m * -sin(q) * .7 + coup * .5, 0, -.1 * (1 - m));
      n.jambeDTibia.rotation.x = m * (.35 - .35 * cos(q)) + coup * .25;
    n.jambeG.position.y = n.jambeD.position.y = 1.2 - v * 1.25; for (const j of [n.jambeG, n.jambeD]) j.scale.setScalar(1 - v * .97);
    n.brasG.rotation.set(-.25 - prep * .4 - h * .6 + m * -sin(q) * .5 + c * -.4, 0, 1.35 + .35 * b * sw - c * .6 - v * 1.05 + h * .6);
      n.avantG.rotation.set(-.3 - c * .9, 0, .75 + .4 * sin(p + 1) * sw - c * .1 - v * .5);
    n.brasD.rotation.set(-.55 - prep * 2.0 - coup * .95 + c * -1.1 + v * -.3 + m * sin(q) * .25, 0, -.42 - prep * .2 + coup * .3 - v * .5 - h * .6);
      n.avantD.rotation.set(-.5 - prep * .5 + coup * .25 + v * -.5 - c * .4, 0, 0);
    n.canne.rotation.set(1.0 - prep * .4 - coup * .95 + c * .9 + v * .9, 0, .12 * co * sw + c * sin(t * 24) * .1);
      n.pans.rotation.set(-.1 * abs(b) - coup * .5 - prep * .5 - m * .3, 0, co * .14 * sw); n.pans.scale.setScalar(1 - v * .6); propage(n.son, elan, 3, .3);
  }
}
