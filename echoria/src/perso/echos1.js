// Sylphéo (flûte), Drakhor (guitare électrique) et Gravorn (contrebasse), trois stades chacun. Regardent vers +Z.
// Les outils du haut du fichier (tube, tete, galet, visage, fondu…) servent aussi à boss1.js.
import { T, mergeGeometries, C, mixe, lisse, place, tissu, surface, grp } from '../formes.js';
const { sin, cos, PI, max, min, pow, abs, floor, sqrt, sign } = Math;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// ───────── matières : tout est peint par sommet, trois matières suffisent ─────────
export const PEAU = new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: T.DoubleSide, emissive: 0x5a4a88, emissiveIntensity: .13 });
export const METAL = new T.MeshStandardMaterial({ vertexColors: true, metalness: .35, roughness: .34, side: T.DoubleSide, emissive: 0x7a4a10, emissiveIntensity: .2 });
export const LUEUR = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
export const vif = (c, i) => C(c).multiplyScalar(i); // couleur de lueur

// ───────── géométrie ─────────
// donne une couleur (ou une fonction de la position) à une géométrie de Three.js, prête à fusionner
export function peins(geo, col) {
  for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
  const p = geo.attributes.position, a = new Float32Array(p.count * 3);
  if (!geo.index) geo.setIndex(Array.from({ length: p.count }, (_, i) => i));
  for (let i = 0; i < p.count; i++) (col.isColor ? col : col(p.getX(i), p.getY(i), p.getZ(i))).toArray(a, i * 3);
  geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo;
}
// grille de points refermée en anneau ; les normales de la couture sont recollées
function grille(P, c, K, N, envers) {
  const I = []; for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) {
    const a = i * (K + 1) + k, b = a + K + 1; envers ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    g.setIndex(I); g.computeVertexNormals();
  const n = g.attributes.normal, x = V(), y = V();
  for (let i = 0; i <= N; i++) { const a = i * (K + 1), b = a + K; x.fromBufferAttribute(n, a).add(y.fromBufferAttribute(n, b)).normalize(); n.setXYZ(a, x.x, x.y, x.z);
    n.setXYZ(b, x.x, x.y, x.z); }
  for (const i of [0, N]) { x.set(0, 0, 0); for (let k = 0; k <= K; k++) x.add(y.fromBufferAttribute(n, i * (K + 1) + k)); x.normalize();
    for (let k = 0; k <= K; k++) n.setXYZ(i * (K + 1) + k, x.x, x.y, x.z); }
  return g;
}
// courbe douce passant par toutes les valeurs de L
export const fil = (L, s) => {
  const n = L.length - 1, x = min(.99999, max(0, s)) * n, i = floor(x), f = x - i, a = L[max(0, i - 1)], b = L[i], c = L[i + 1], d = L[min(n, i + 2)];
  return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f);
};
// repère local d'un tube : centre, tangente, côté (vers ref) et dessus
function repereTube(cp, s, ref) {
  const q = x => V(fil(cp.map(c => c[0]), x), fil(cp.map(c => c[1]), x), fil(cp.map(c => c[2]), x)), p = q(s), t = q(min(1, s + .004)).sub(q(max(0, s - .004))).normalize();
  const x = V(...ref); x.addScaledVector(t, -x.dot(t)).normalize();
    return { p, t, x, y: t.clone().cross(x), rx: max(.001, fil(cp.map(c => c[3]), s)), ry: max(.001, fil(cp.map(c => c[4]), s)) };
}
// volume organique : coupes [x, y, z, rayon de côté, rayon de dessus, couleur], bouts arrondis ; col(angle, s, couleur de base)
export function tube(cp, { K = 14, M = 4, ref = [1, 0, 0], col, bouts = [1, 1], carre = 2 } = {}) {
  const n = cp.length - 1, A = [], P = [], c = [], c0 = cp[0][5] || col;
  for (let i = 0; i < 4; i++) A.push([0, sin(i / 4 * PI / 2), -cos(i / 4 * PI / 2) * bouts[0]]);
  for (let i = 0; i <= n * M; i++) A.push([i / (n * M), 1, 0]);
  for (let i = 3; i >= 0; i--) A.push([1, sin(i / 4 * PI / 2), cos(i / 4 * PI / 2) * bouts[1]]);
  for (const [s, e, d] of A) {
    const r = repereTube(cp, s, ref), h = min(r.rx, r.ry) * d, i = min(n - 1, floor(s * n)),
      base = c0.isColor ? mixe(cp[i][5] || c0, cp[i + 1][5] || cp[i][5] || c0, s * n - i) : null;
    for (let k = 0; k <= K; k++) {
      const a = k / K * 2 * PI, X = sign(cos(a)) * pow(abs(cos(a)), 2 / carre), Y = sign(sin(a)) * pow(abs(sin(a)), 2 / carre),
        p = r.p.clone().addScaledVector(r.t, h).addScaledVector(r.x, X * r.rx * e).addScaledVector(r.y, Y * r.ry * e);
      P.push(p.x, p.y, p.z); const q = col && !col.isColor ? col(a, s, base) : base; c.push(q.r, q.g, q.b);
    }
  }
  return grille(P, c, K, A.length - 1);
}
// point et normale à la surface d'un tube, pour y poser des détails
export function surTube(cp, s, a, h = 0, ref = [1, 0, 0]) { const r = repereTube(cp, s, ref),
  n = V().addScaledVector(r.x, cos(a) / r.rx).addScaledVector(r.y, sin(a) / r.ry).normalize();
  return { p: r.p.addScaledVector(r.x, cos(a) * r.rx).addScaledVector(r.y, sin(a) * r.ry).addScaledVector(n, h), n }; }
export const oriente = (geo, p, n) => geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 0, 1), n)).translate(p.x, p.y, p.z);
// plume charnue : pousse vers +Y, se courbe vers ±Z
export function plume(L, l, courbe, c0, c1, { ep = .22, pointe = 1, K = 8, n = 7, fondu = 1 } = {}) {
  const cp = []; let y = 0, z = 0; for (let i = 0; i <= n; i++) {
    const s = i / n, a = courbe * s; if (i) { y += cos(a) * L / n; z += sin(a) * L / n; } const w = l * pow(sin(PI * pow(s * .93 + .06, .75 * pointe)), .8) + .001;
    cp.push([0, y, z, w, w * ep + .002, mixe(c0, c1, pow(s, fondu))]); }
  return tube(cp, { K, M: 1 });
}
// plaque bombée au contour libre (étoilé autour du centre) ; col(rho, x, y, avant)
export function galet(pts, { centre = [0, 0], ep = .04, bombe = () => 0, col, N = 72, R = 7, lisseContour = true } = {}) {
  let ai = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; ai += p[0] * q[1] - q[0] * p[1]; }); if (ai > 0) pts = [...pts].reverse();
  const cr = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), true, 'centripetal'), B = [], P = [], c = [];
  for (let k = 0; k <= N; k++) { const x = k / N * pts.length, i = floor(x) % pts.length, j = (i + 1) % pts.length, f = x - floor(x);
    B.push(lisseContour ? cr.getPoint(k / N % 1) : V(pts[i][0] + (pts[j][0] - pts[i][0]) * f, pts[i][1] + (pts[j][1] - pts[i][1]) * f)); }
  for (let i = 0; i <= 2 * R; i++) { const av = i <= R, r = av ? i / R : 2 - i / R, h = ep * sqrt(max(0, 1 - pow(r, 4))) * (av ? 1 : -1);
    for (const b of B) { const x = centre[0] + (b.x - centre[0]) * r, y = centre[1] + (b.y - centre[1]) * r, q = col.isColor ? col : col(r, x, y, av);
    P.push(x, y, bombe(x, y) + h); c.push(q.r, q.g, q.b); } }
  return grille(P, c, N, 2 * R);
}
export const boule = (r, col, p, e = 1, rot, n = 16) => place(peins(new T.SphereGeometry(r, n, ceil34(n)), col), p, rot, e);
const ceil34 = n => Math.ceil(n * .7);
export const anneau = (R, r, col, p, rot, e = 1, arc = 2 * PI) => place(peins(new T.TorusGeometry(R, r, 8, 28, arc), col), p, rot, e);
const anneauRect = (l, h, r) => mergeGeometries([[0, h / 2, l, r], [0, -h / 2, l, r], [l / 2, 0, r, h],
  [-l / 2, 0, r, h]].map(([x, y, a, b]) => peins(new T.BoxGeometry(a + r, b + r, r), C(0xf0b03a)).translate(x, y, 0)));
// caillou roulé, irrégulier selon la graine
export const caillou = (r, s, col, p, rot, e = 1) =>
  place(tete(d => d.clone().multiplyScalar(r * (1 + .16 * sin(d.x * 3.1 + s) + .13 * sin(d.y * 3.7 + s * 2.3) + .1 * sin(d.z * 5.3 + s * 1.7))),
    col.isColor ? () => col : col, 16, 11), p, rot, e);
// symétrique d'une géométrie par rapport au plan x = 0, faces remises à l'endroit
export const symetrie = g => { g.scale(-1, 1, 1); const i = g.index;
  for (let k = 0; k < i.count; k += 3) { const a = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, a); } return g; };
// ajoute une pièce à un groupe : liste de géométries fusionnées en un seul maillage
export const piece = (g, L, m = PEAU, nom) => { const o = new T.Mesh(Array.isArray(L) ? mergeGeometries(L) : L, m); o.castShadow = m !== LUEUR; o.receiveShadow = false;
  if (nom) o.name = nom; g.add(o); return o; };
// plume-voile : bande de tissu le long d'une courbe, plat = direction de la normale souhaitée
export function voile(pts, l, c0, c1, { lis, plat = [0, 0, 1], creux = .3, onde = .8, s = 0, base = .25, bout = .55 } = {}) {
  const cr = new T.CatmullRomCurve3(pts.map(p => V(...p))), N = V(...plat);
  return surface(6, 22, (u, v) => {
    const p = cr.getPoint(v), t = cr.getTangent(v), x = t.clone().cross(N).normalize(), n = x.clone().cross(t), a = u * 2 - 1,
      w = l * (base + (1 - base) * sin(PI * min(1, .5 * v / bout))) * (v > bout ? pow(cos((v - bout) / (1 - bout) * PI / 2), .8) : 1) + .001;
    return p.addScaledVector(x, a * w).addScaledVector(n, -creux * a * a * w + .12 * w * sin(v * 7 + s)).toArray();
  }, (u, v) => mixe(c0, c1, v * 1.05).multiplyScalar(abs(u - .5) < .1 ? .9 : 1), (u, v) => pow(v, 1.6) * onde, lis && ((u, v) => [lis, .5 + (abs(u * 2 - 1) - .84) * 9]));
}

// ───────── têtes : une fonction F(direction) → point décrit le crâne, tout se pose dessus ─────────
export const dir = (az, el) => V(sin(az) * cos(el), sin(el), cos(az) * cos(el));
export const sur = (F, az, el, h = 0) => { const p = F(dir(az, el)); if (!h) return p; const e = .02, a = F(dir(az + e, el)).sub(p), b = F(dir(az, el + e)).sub(p);
  return p.addScaledVector(a.cross(b).normalize(), h); };
const poserT = (F, az, el) => sur(F, az, el, -.02).toArray();
export const tete = (F, col, K = 88, N = 58) => { const P = [], c = []; for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) {
  const d = dir(k / K * 2 * PI, (i / N - .5) * PI), p = F(d), q = col(d, p); P.push(p.x, p.y, p.z); c.push(q.r, q.g, q.b); } return grille(P, c, K, N); };
export const bos = (x, y, cx, cy, l, h) => Math.exp(-(pow((x - cx) / l, 2) + pow((y - cy) / h, 2)));
// groupe posé sur le crâne, z vers l'extérieur
export function repere(g, nom, F, az, el, h = 0) {
  const o = grp(g, nom), p = sur(F, az, el, h), n = sur(F, az, el, .1).sub(sur(F, az, el)).normalize(), x = V(0, 1, 0).cross(n).normalize(); o.position.copy(p);
  o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, n.clone().cross(x), n)); o.updateMatrix(); return o;
}
export const local = (geo, o) => geo.applyMatrix4(o.matrix.clone().invert());
// trait souple dessiné sur le crâne
export const traitSur = (F, pts, r, col, h = .004, ep = .6) => { const cr = new T.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0))), n = 10;
  return tube(Array.from({ length: n + 1 }, (_, i) => { const q = cr.getPoint(i / n), p = sur(F, q.x, q.y, h), w = r * (.35 + .65 * sin(PI * (i / n * .86 + .07)));
  return [p.x, p.y, p.z, w, w * ep, col]; }), { K: 6, M: 1, ref: [0, 1, 0] }); };
export function iris(sombre, clair, { pupille = [34, 44], blanc = '#fffaf2', r = 90, reflet = 1, paupiere } = {}) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), ov = (a, b, rx, ry, f, inc = 0) => {
    x.fillStyle = f; x.beginPath(); x.ellipse(a, b, rx, ry, inc, 0, 7); x.fill(); };
  x.fillStyle = '#241530'; x.fillRect(0, 0, 256, 256); let d = x.createLinearGradient(0, 20, 0, 240); d.addColorStop(0, '#b9a9cf'); d.addColorStop(.4, blanc);
    ov(128, 139, 119, 108, d);
  ov(128, 134, r + 6, r + 10, '#241530'); d = x.createLinearGradient(0, 45, 0, 225); d.addColorStop(.05, sombre); d.addColorStop(.85, clair); ov(128, 135, r, r + 3, d);
  x.globalAlpha = .55; ov(128, 192, r * .62, r * .27, '#fff6d8'); x.globalAlpha = 1; ov(128, 130, ...pupille, '#1a0f26');
  if (reflet) { ov(94, 92, 27, 31, '#fff', .4); ov(164, 172, 13, 13, '#fff'); ov(150, 78, 7, 7, '#fff'); }
  // paupière lourde : [couleur, hauteur 0..1]
  if (paupiere) { const h = paupiere[1] * 256; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, h + 26); x.quadraticCurveTo(128, h - 20, 256, h + 26); x.lineTo(256, 0);
    x.fillStyle = paupiere[0]; x.fill(); x.lineWidth = 15; x.strokeStyle = '#241530'; x.beginPath(); x.moveTo(-9, h + 30); x.quadraticCurveTo(128, h - 20, 265, h + 30);
    x.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return new T.MeshBasicMaterial({ map: t });
}
export function oeil(g, nom, F, az, el, l, h, mat, { incl = 0, bombe = .02 } = {}) {
  const s = sign(az), o = repere(g, nom, F, az, el), P = [], U = [], I = [], K = 36, R = 6;
  for (let i = 0; i <= R; i++) for (let k = 0; k <= K; k++) {
    const r = i / R, a = k / K * 2 * PI, x = r * cos(a), y = r * sin(a), c = cos(incl * s), d = sin(incl * s),
      p = sur(F, az + (x * c - y * d) * l, el + (x * d + y * c) * h, .004 + bombe * (1 - r * r));
    P.push(p.x, p.y, p.z); U.push(.5 + x * .495, .5 + y * .495); if (i < R && k < K) { const q = i * (K + 1) + k, b = q + K + 1; I.push(q, b, q + 1, q + 1, b, b + 1); }
  }
  const b = new T.BufferGeometry; b.setAttribute('position', new T.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); b.setIndex(I);
    b.computeVertexNormals();
  piece(o, local(b, o), mat).castShadow = false; return o;
}
// regard complet : deux yeux, paupières closes (cachées), sourcils mobiles
export function visage(g, F, { az, el, l, h, mat, incl, bombe, encre = C(0x2a1836), sourcil }) {
  const clos = [];
  for (const s of [1, -1]) {
    const c = s > 0 ? 'G' : 'D'; oeil(g, 'oeil' + c, F, s * az, el, l, h, mat, { incl, bombe });
    clos.push(traitSur(F, [-1, -.5, 0, .5, 1].map(x => [s * az + x * l * .95, el - h * (.05 + .42 * (1 - x * x))]), .016 * (l / .3), encre, .012));
    if (sourcil) { const o = repere(g, 'sourcil' + c, F, s * az, el + h * sourcil.haut);
      piece(o, local(traitSur(F, [-1, -.4, .3, 1].map((x, i) => [s * (az + x * l * sourcil.l), el + h * (sourcil.haut + [-.1, .12, .16, -.08][i])]), sourcil.ep,
      sourcil.col, .012, .8), o)); }
  }
  piece(g, clos, LUEUR, 'clos').visible = false;
}

// ───────── animation : pose de base, élans des états, fondu entre états ─────────
export function noeuds(g) {
  if (g.userData.n) { for (const o of g.userData.l) { const b = o.userData.b; o.position.copy(b.p); o.rotation.copy(b.r); o.scale.copy(b.s); } return g.userData.n; }
  const n = {}, l = []; g.traverse(o => { if (o.name && !o.userData.trait) { n[o.name] = o; l.push(o); o.rotation.reorder('YXZ');
    o.userData.b = { p: o.position.clone(), r: o.rotation.clone(), s: o.scale.clone() }; } }); g.userData.l = l; return g.userData.n = n;
}
// angle qui avance à vitesse variable sans jamais sauter : cumul(g, t)('nom', vitesse)
export const cumul = (g, t) => { const u = g.userData, c = u.cumul ??= {}, dt = t - (u.tp ?? -9), suivi = dt >= 0 && dt < .3;
  return (k, v) => c[k] = suivi && c[k] !== undefined ? c[k] + dt * v : t * v; };
export function elans(te, etat) {
  const e = { recul: 0, coup: 0, touche: 0, vaincu: 0, charge: 0, marche: etat === 'marche' ? 1 : 0, te };
  if (etat === 'attaque') { e.recul = lisse(0, .22, te) * (1 - lisse(.2, .44, te)); e.coup = lisse(.18, .46, te) * (1 - lisse(.55, .9, te)); }
  if (etat === 'touche') e.touche = lisse(0, .09, te) * (1 - lisse(.2, .6, te));
  if (etat === 'vaincu') e.vaincu = lisse(0, 1.1, te) + .06 * sin(min(1, max(0, (te - .9) / .5)) * PI);
  if (etat === 'charge') e.charge = lisse(0, .4, te); return e;
}
export function mimique(n, t, { ferme = 0, colere = 0, triste = 0, decal = 0 }) {
  const c = (t + decal) % 4.1, cl = max(ferme, c < .16 ? sin(c / .16 * PI) : 0), o = 1 - .92 * cl, bas = o < .3;
  for (const k of ['oeilG', 'oeilD']) { n[k].scale.y = o; n[k].visible = !bas; } n.clos.visible = bas;
  for (const [k, s] of [['sourcilG', 1], ['sourcilD', -1]]) if (n[k]) { n[k].rotateZ(s * (colere * .42 - triste * .36)); n[k].translateY(triste * .025 - colere * .035); }
}
// au changement d'état, l'écart avec l'ancienne pose se résorbe en 0,2 s : aucun saut
export function fondu(g, t, etat) {
  const u = g.userData, L = u.l, lire = o => [o.position.x, o.position.y, o.position.z, o.rotation.x, o.rotation.y, o.rotation.z, o.scale.x, o.scale.y, o.scale.z],
    dt = t - (u.tp ?? -9);
  if (u.et !== undefined && u.et !== etat && dt >= 0 && dt < .3) {
    u.ec = L.map((o, i) => { const v = lire(o); return u.pose[i].map((x, k) => { let d = x - v[k]; if (k > 2 && k < 6) d = Math.atan2(sin(d), cos(d)); return d; }); });
    u.t0 = t; }
  else if (dt < 0 || dt >= .3) u.ec = null;
  if (u.ec) { const f = 1 - lisse(0, .2, t - u.t0); if (f <= 0) u.ec = null;
    else L.forEach((o, i) => { const d = u.ec[i]; o.position.set(o.position.x + d[0] * f, o.position.y + d[1] * f, o.position.z + d[2] * f);
    o.rotation.set(o.rotation.x + d[3] * f, o.rotation.y + d[4] * f, o.rotation.z + d[5] * f);
    o.scale.set(o.scale.x + d[6] * f, o.scale.y + d[7] * f, o.scale.z + d[8] * f); }); }
  u.pose = L.map(lire); u.et = etat; u.tp = t;
}

// ───────── couleurs ─────────
const ROUGE = C(0xd8322c), BRAISE = C(0x8c1530), PALE = C(0xffe08a), EBENE = C(0x2b1a33), MIEL = C(0xe0963c), MIELF = C(0x9c4f22), BLEUN = C(0x2c3a78),
  BLEUC = C(0x5468b4), PIERRE = C(0x7f8bb0), PIERREF = C(0x4d5686), MOUSSE = C(0x7fae5a),
  IVOIRE = C(0xfffbe8), CREME = C(0xffe3ac), TURQ = C(0x2cbcb6), CIEL = C(0x8fe6da), LAGON = C(0x127a96), OR = C(0xf0b03a), ORF = C(0xb8701c), NUIT = C(0x1d2150),
    ENCRE = C(0x24152e), ROSE = C(0xf59a86);

export const CREER = {
  // esprit-oiseau : corps de flûte d'ivoire, ailes et traînes de voile
  sylpheo(g, { stade = 1 } = {}) {
    const k = stade - 1; g.userData.flotte = true; const rac = grp(g, 'racine'); rac.scale.setScalar([.98, 1.03, 1.1][k]); const co = grp(rac, 'corps', [0, .1, 0]);
    // la flûte : une seule ligne en S, du col au pavillon de la queue
    const F = [[0, 1.0, .05, .085, .085], [0, .88, .06, .105, .105], [0, .74, .07, .155, .15], [0, .57, .03, .15, .145], [0, .42, -.07, .11, .11],
      [0, .3, -.22, .078, .078], [0, .235, -.42, .066, .066], [0, .235, -.6, .08, .08]].map(c => [...c, IVOIRE]);
    const L = [tube(F, { K: 26, M: 5, bouts: [0, .1], col: (a, s) => mixe(mixe(TURQ, LAGON, s), IVOIRE, lisse(-.25, -.1, sin(a) + .12 * sin(s * 40))) })], M = [];
    for (const [s, r] of [[.3, .034], [.405, .037], [.51, .034], [.61, .028]]) {
      const q = surTube(F, s, PI / 2, .002); L.push(oriente(boule(r, ENCRE, [0, 0, 0], [1, 1, .3]), q.p, q.n)); M.push(oriente(anneau(r * 1.12, r * .3, OR), q.p, q.n)); }
    const bague = (s, r) => { const q = repereTube(F, s, [1, 0, 0]); M.push(oriente(anneau(q.rx * 1.04, r, OR, undefined, undefined, [1, 1, 1.7]), q.p, q.t)); };
      bague(.1, .022); bague(.76, .016); bague(.995, .022);
    { const q = repereTube(F, .999, [1, 0, 0]); L.push(oriente(boule(.07, ENCRE, [0, 0, 0], [1, 1, .15]), q.p, q.t)); }
    // jabot de petites plumes
    for (let i = 0; i < 14; i++) { const r = i % 2, a = (i / 13 - .5) * 4.2;
      L.push(place(plume(.17 - r * .03, .042, -.5, r ? CIEL : IVOIRE, r ? TURQ : CREME), [sin(a) * .085, .95 - r * .035, .055 + cos(a) * .085], [PI - .55, a, 0])); }
    piece(co, L); piece(co, M, METAL);
    // pattes repliées
    for (const s of [1, -1]) { const p = grp(co, s > 0 ? 'patteG' : 'patteD', [s * .085, .44, 0]);
      piece(p, [tube([[0, .03, 0, .06, .07, IVOIRE], [s * .02, -.1, .03, .045, .05, CIEL], [s * .02, -.17, .02, .014, .014, OR], [s * .02, -.29, -.03, .013, .013, OR]], {
      K: 10 }), ...[-.5, 0, .5].map(a => place(plume(.12, .017, .5, OR, ORF, { ep: .8 }), [s * .02, -.29, -.03], [1.75, a, 0])),
      place(plume(.07, .014, .4, OR, ORF, { ep: .8 }), [s * .02, -.29, -.03], [-1.8, 0, 0])]); }
    // tête
    const t = grp(co, 'tete', [0, 1.17, .09]), R = [.29, .275, .262][k], H = d => {
      const X = abs(d.x), av = max(0, d.z); return V(d.x * R * (1.06 + .09 * bos(X, d.y, .8, -.25, .35, .3)), d.y * R * .95,
      d.z * R * (.95 + .12 * av * bos(d.x, d.y, 0, -.2, .3, .3))); };
    // calotte en pointe sur le front, trait de fard qui file derrière l'œil
    const calotte = d => { const X = abs(d.x), av = d.z > 0; return max(lisse(.5, .58,
      d.y - .3 * bos(X, 0, 0, 0, .16, 1) * -1 - .1 * X * (av ? 1 : 0) + max(0, .15 - d.z) * .75)); };
    const fard = d => { const az = abs(Math.atan2(d.x, d.z)), el = Math.asin(d.y), q = (az - .55) / .95;
      return q > 0 ? lisse(-.045, .045, .21 * (1 - q) - abs(el - .06 - q * .2)) : 0; };
    const T1 = [tete(H, d => mixe(mixe(mixe(IVOIRE, ROSE, .85 * bos(abs(d.x), d.y, .66, -.4, .15, .1) * (d.z > 0)), mixe(TURQ, LAGON, lisse(.2, -1, d.z)), calotte(d)),
      LAGON, fard(d)))];
    T1.push(tube([[0, -.035, R * .93, .058, .042, OR], [0, -.045, R * 1.13, .042, .036, OR], [0, -.08, R * 1.3, .012, .014, ORF]], { K: 12 }));
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) T1.push(place(plume(.2 - i * .02, .035, -.7, i % 2 ? CIEL : IVOIRE, i % 2 ? TURQ : IVOIRE),
      poserT(H, s * 1.35, -.16 - i * .14), [-.5, s * .5, -s * (1.7 + i * .22)]));
    piece(t, T1); const bec = grp(t, 'bec', [0, -.058, R * .9]);
      piece(bec, [tube([[0, -.012, 0, .045, .02, ORF], [0, -.025, .045, .032, .018, ORF], [0, -.04, .085, .008, .008, ORF]], { K: 10 }),
      boule(.03, C(0xe8607a), [0, 0, .03], [.9, .35, 1.4])]);
    visage(t, H, { az: .54, el: .05, l: .37, h: .43, incl: .14, bombe: .03, mat: iris('#5a1f86', '#ff7fb0'), sourcil: { col: LAGON, ep: .015, haut: 1.24, l: .5 } });
    // aigrette de voiles, collerette de tuyaux (flûte de Pan)
    const nA = [3, 5, 7][k], A = [], hup = grp(t, 'aigrette', [0, R * .72, -.02]);
      for (let i = 0; i < nA; i++) { const a = nA > 1 ? i / (nA - 1) - .5 : 0, q = 1 - abs(a), l = [.42, .55, .7][k] * (.55 + .6 * q);
      A.push(voile([[a * .1, -.03, .06 - abs(a) * .1], [a * .3, l * .42, -.02], [a * .62, l * .72, -l * .42], [a * .9, l * .74, -l * .95]], .062 + k * .006,
      i % 2 ? IVOIRE : TURQ, i % 2 ? CIEL : LAGON, { lis: OR, plat: [a * .4, .5, 1], s: i })); } piece(hup, A, tissu);
    if (k) { const n = k === 1 ? 5 : 9, Q = [], O = []; for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - .5) * (k === 1 ? 1.7 : 2.5), l = .5 - abs(a) * .13 + k * .05, p = [sin(a) * .11, .9, -.1], r = [-.28, 0, -a];
      Q.push(place(peins(new T.CylinderGeometry(.032, .026, l, 12, 1), i % 2 ? CREME : IVOIRE).translate(0, l / 2 + .06, 0), p, r),
      place(peins(new T.CircleGeometry(.024, 12), ENCRE).rotateX(-PI / 2).translate(0, l + .064, 0), p, r));
      O.push(place(anneau(.033, .009, OR, [0, l + .06, 0], [PI / 2, 0, 0]), p, r), place(anneau(.034, .008, OR, [0, .24, 0], [PI / 2, 0, 0]), p, r)); } piece(co, Q);
      piece(co, O, METAL); }
    if (k === 2) { const D = [anneau(R * .74, .016, OR, [0, R * .71, -.02], [PI / 2 - .2, 0, 0])];
      for (let i = 0; i < 5; i++) D.push(place(plume(.13 - abs(i - 2) * .018, .024, .2, OR, C(0xffd97a), { ep: .5 }),
      [(i - 2) * .07, R * .85, R * .64 - abs(i - 2) * .03], [-.1, 0, -(i - 2) * .2])); D.push(boule(.03, C(0xff7fb0), [0, R * .85, R * .68])); piece(t, D, METAL); }
    // ailes : éventail de voiles
    for (const s of [1, -1]) {
      const a = grp(co, s > 0 ? 'aileG' : 'aileD', [s * .11, .8, -.02]), W = [], n = 6 + k;
      for (let i = 0; i < n; i++) {
        const q = i / (n - 1), an = 1.0 - q * 1.75, l = (1.05 + k * .13) * (1 - .52 * pow(q, .8)), x = cos(an), y = sin(an);
        W.push(voile([[0, .02 - q * .06, -.01 * i], [s * x * l * .42, y * l * .45 + .1, -.03 - q * .03], [s * x * l * .85, y * l * .8 + .06, -.16 - q * .03],
          [s * (x * l + .1), y * l * .86 - .14, -.42]],
          .115, i % 3 === 1 ? IVOIRE : TURQ, i % 3 === 1 ? CIEL : mixe(LAGON, CIEL, q * .6), { lis: OR, plat: [0, .1, 1], s: i + s, bout: .5 }));
      }
      for (let i = 0; i < 4; i++) { const an = .85 - i * .5; W.push(voile([[0, .01, .03], [s * cos(an) * .2, sin(an) * .2 + .03, .055 - i * .004],
        [s * cos(an) * .43, sin(an) * .38, .0]], .085, IVOIRE, CREME, { lis: OR, onde: .15, s: i })); } piece(a, W, tissu);
    }
    // traînes
    const q = grp(co, 'traine', [0, .24, -.56]), Tr = [], n = [3, 5, 7][k];
      for (let i = 0; i < n; i++) { const a = i / (n - 1) - .5, l = [.75, 1.0, 1.25][k] * (1 - .35 * abs(a));
      Tr.push(voile([[a * .06, 0, 0], [a * .55, -.13, -l * .3], [a * 1.15, -.1 + .1 * cos(a * 6), -l * .68], [a * 1.6, .2 - abs(a) * .2, -l]], .1 + k * .01,
      i % 2 ? IVOIRE : TURQ, i % 2 ? CIEL : LAGON, { lis: OR, plat: [a * .5, 1, .2], s: i * 2, bout: .75, onde: 1.1 })); } piece(q, Tr, tissu);
  },
  // petit dragon électrique : ailes-guitares, câble en guise de queue
  drakhor(g, { stade = 1 } = {}) {
    const k = stade - 1, rac = grp(g, 'racine'); rac.scale.setScalar([.96, 1.02, 1.1][k]); const co = grp(rac, 'corps', [0, .6, 0]);
    // corps, poitrail à plastrons dorés ; le cou est pris dans le groupe de la tête
    const B = [[0, .0, -.42, .1, .1], [0, .02, -.34, .165, .165], [0, .0, -.14, .175, .175], [0, .04, .1, .205, .225], [0, .14, .25, .165, .19],
      [0, .28, .3, .125, .14]].map(c => [...c, ROUGE]);
    const ecaille = (a, s, seuil) => { const v = -sin(a); return mixe(mixe(ROUGE, BRAISE, lisse(.1, .8, -v)), (s * 9 % 1) < .16 ? ORF : mixe(OR, PALE, .4),
      lisse(seuil, seuil + .1, v)); };
    const Lc = [tube(B, { K: 26, M: 9, col: (a, s) => ecaille(a, s, .62) })], Mt = [];
    piece(co, Lc);
    // pattes : cuisse ronde, griffes d'or
    for (const [nom, x, z, av] of [['pAG', .145, .16, 1], ['pAD', -.145, .16, 1], ['pRG', .15, -.28, 0], ['pRD', -.15, -.28, 0]]) {
      const p = grp(co, nom, [x, 0, z]), s = sign(x), c = av ? [[0, .08, 0, .09, .11], [s * .03, -.08, .01, .1, .115], [s * .03, -.27, .0, .066, .075],
        [s * .03, -.43, .02, .07, .075], [s * .03, -.52, .045, .082, .1]] : [[0, .05, 0, .1, .14], [s * .05, -.1, .02, .115, .155], [s * .06, -.27, -.05, .068, .085],
        [s * .05, -.43, -.04, .066, .072], [s * .05, -.52, .01, .082, .1]];
      piece(p, [tube(c.map((q, i) => [...q, mixe(ROUGE, BRAISE, i / 4)]), { K: 14, bouts: [1, .5] }),
        ...[-1, 0, 1].flatMap(i => { const z0 = (av ? .1 : .065) - abs(i) * .02, x0 = s * .04 + i * .052;
        return [boule(.046, BRAISE, [x0, -.55, z0], [1, .85, 1.25], undefined, 12),
        place(plume(.1, .026, .55, PALE, OR, { ep: .9 }), [x0, -.55, z0 + .025], [1.55, i * .2, 0])]; })]);
    }
    // queue-câble : trois tronçons, fiche jack en or
    let par = grp(co, 'q0', [0, .02, -.4]); const Q = [[[0, 0, .06, .1, .1], [0, -.03, -.14, .075, .075], [0, -.05, -.3, .055, .055]],
      [[0, 0, .02, .055, .055], [0, .03, -.15, .045, .045], [0, .12, -.28, .038, .038]],
      [[0, 0, .01, .038, .038], [0, .1, -.05, .036, .036], [0, .22, -.03, .034, .034]]], O = [[0, -.05, -.3], [0, .12, -.28]];
    Q.forEach((c, i) => { const L = [tube(c.map(q => [...q, ROUGE]), { K: 14, M: 6, bouts: [.6, .6], col: a => mixe(ROUGE, BRAISE, lisse(-.2, .6, sin(a))) })];
      for (let j = 0; j < 3; j++) { const e = surTube(c, .15 + j * .3, i === 2 ? PI / 2 : PI / 2, -.012);
      L.push(place(plume(.11 - i * .02 + k * .02, .035, -.3, OR, PALE, { ep: .35 }).rotateY(PI / 2), e.p.toArray(), [i === 2 ? -1.2 : -.6, 0, 0])); } piece(par, L);
      if (i < 2) par = grp(par, 'q' + (i + 1), O[i]); });
    { const J = [tube([[0, .22, -.03, .05, .05, EBENE], [0, .36, -.01, .05, .05, EBENE]], { K: 14 })],
      j = (r, a, b) => J.push(place(peins(new T.CylinderGeometry(r, r, b - a, 14), OR), [0, (a + b) / 2, -.01])); j(.056, .27, .285); j(.056, .32, .335);
      j(.026, .38, .5); J.push(place(peins(new T.CylinderGeometry(.0, .03, .06, 14), OR), [0, .535, -.01]),
      place(peins(new T.CylinderGeometry(.029, .029, .012, 14), EBENE), [0, .46, -.01])); piece(par, J, METAL); }
    // tête et cou
    const cou = grp(co, 'cou', [0, .16, .24]), t = grp(cou, 'tete', [0, .38, .1]), R = [.27, .262, .255][k];
    piece(cou, tube([[0, -.02, -.01, .15, .16], [0, .14, .06, .115, .125], [0, .34, .07, .11, .115]].map(c => [...c, ROUGE]), {
      K: 22, M: 9, col: (a, s) => ecaille(a, s * .6, .55) }));
    piece(cou, [0, 1, 2, 3].map(i => place(plume(.2 + k * .04 - i * .015, .055, -.5, i % 2 ? ROUGE : OR, PALE, { ep: .3 }), [0, .32 - i * .115, -.03 - (i > 2 ? .06 : 0)],
      [-1.15 - i * .08, 0, 0])));
    if (k) for (const s of [1, -1]) for (let i = 0; i < 1 + k;
      i++) Mt.push(place(galet([[-.1, 0], [-.07, .1], [0, .15], [.07, .1], [.1, 0], [0, -.11]], { ep: .03, col: r => mixe(OR, ORF, r), N: 32, R: 4 }),
      [s * (.235 + i * .012), .07 - i * .11, .17 - i * .02], [0, s * 1.4, 0], [1.25, 1.1, 1]));
    if (k) piece(co, Mt.splice(0), METAL);
    const H = d => { const X = abs(d.x), y = d.y, av = max(0, d.z),
      m = av * (.44 * bos(d.x, y, 0, -.27, .44, .3) + .1 * bos(d.x, y, 0, -.08, .2, .12) - .05 * bos(X, y, .3, .1, .16, .12));
      return V(d.x * R * (1.08 + .1 * bos(X, y, .85, -.2, .3, .3) - .1 * m), (y * .92 - .06 * m) * R, d.z * R * (.98 + m)); };
    const Lt = [tete(H, d => { const X = abs(d.x); return mixe(mixe(mixe(ROUGE, BRAISE, lisse(-.1, .7, -d.z)), mixe(OR, PALE, .55),
      d.z > 0 ? lisse(-.03, .05, -.3 - d.y - .22 * X) : 0), OR, .9 * lisse(-.03, .03, .1 * (1.1 - abs(d.y - .55) * 1.6) - X) * (d.z > 0 && d.y > .22 ? 1 : 0)); })];
    for (const s of [1, -1]) {
      Lt.push(oriente(boule(.017, ENCRE, [0, 0, 0], [.8, 1.2, .5]), sur(H, s * .17, -.1, .002), sur(H, s * .17, -.1, .1).sub(sur(H, s * .17, -.1)).normalize())); // naseaux
      // nageoires des joues
      for (let i = 0; i < 3 + k; i++) Lt.push(place(plume(.24 - i * .035 + k * .03, .05, -.4, ROUGE, OR, { ep: .35 }), sur(H, s * 1.5, .05 - i * .24, -.03).toArray(),
        [-.7, s * .3, -s * (1.25 + i * .3)]));
      Mt.push(traitSur(H, [[0, -.36], [s * .2, -.43], [s * .5, -.42], [s * .76, -.22]], .0085, ENCRE, .004));
      Mt.push(place(plume(.055, .016, .1, IVOIRE, IVOIRE, { ep: .9 }), sur(H, s * .4, -.42, -.006).toArray(), [PI - .1, 0, 0])); // croc
    }
    piece(t, Lt); piece(t, Mt);
    { const m = grp(t, 'gueule', sur(H, 0, -.52, -.1).toArray());
      const o = [tube([[0, -.0, -.1, .1, .03], [0, -.02, .0, .095, .035], [0, -.02, .075, .055, .025]].map(c => [...c, mixe(OR, PALE, .4)]), { K: 14 }),
      boule(.05, C(0xef6a78), [0, .022, .0], [1.1, .35, 1.5]), boule(.075, EBENE, [0, .012, -.02], [1.1, .3, 1.4])]; piece(m, o); }
    visage(t, H, { az: .56, el: .17, l: .34, h: .37, incl: .2, bombe: .024, mat: iris('#0a4f8a', '#5ff4e6'), sourcil: { col: OR, ep: .024, haut: 1.22, l: .62 } });
    // cornes : têtes de guitare en V avec leurs mécaniques ; crête de flammes en médiators
    const Cr = [], Lu = [];
    for (const s of [1, -1]) { const l = .3 + k * .09, c = [[s * .13, R * .62, -.06, .045, .045, OR], [s * .2, R * .62 + l * .45, -.16, .042, .036, OR],
      [s * .22, R * .62 + l * .95, -.36, .036, .024, PALE], [s * .27, R * .62 + l * 1.15, -.5, .008, .008, PALE]]; Cr.push(tube(c, { K: 12, M: 6 }));
      for (let i = 0; i < 2 + k; i++) { const e = surTube(c, .3 + i * .17, 0, 0);
      Cr.push(place(peins(new T.CylinderGeometry(.009, .009, .07, 8), ORF), [e.p.x + (s > 0 ? .02 : -.1), e.p.y, e.p.z], [0, 0, PI / 2]),
      boule(.022, IVOIRE, [e.p.x + (s > 0 ? .055 : -.135), e.p.y, e.p.z], [.6, 1.2, 1], undefined, 10)); } }
    const cr = grp(t, 'crete'), Fl = []; for (let i = 0; i < 5 + k; i++) { const q = i / (4 + k), a = .95 + q * 1.75, p = [0, sin(a) * R * .9, cos(a) * R * .96];
      Fl.push(place(plume((.2 + .11 * sin(q * PI) + k * .05), .062, -.5, i % 2 ? OR : ROUGE, PALE, { ep: .3 }), p, [-(a - 1.1) * .75 - .35, 0, 0])); } piece(cr, Fl);
      piece(t, Cr, METAL);
    // ailes : caisse de guitare en dégradé « coucher de soleil », manche, six cordes de lumière
    for (const s of [1, -1]) {
      const a = grp(co, s > 0 ? 'aileG' : 'aileD', [s * .13, .2, -.02], [0, s * .42, 0]), S = [.86, .94, 1.04][k], X = (x, y) => [s * x * S, y * S],
        bmb = (x, y) => -.1 * pow(abs(x) / S, 2) + .03;
      const pts = [[0, -.06], [.12, .16], [.2, .42], [.4, .82], [.5, .58], [.72, .62], [.98, .62], [.84, .36], [.86, .16], [.95, -.06], [.68, -.04], [.52, -.12],
        [.4, -.3], [.24, -.16]].map(p => X(...p));
      const W = [galet(pts, { centre: X(.42, .22), ep: .03, bombe: bmb, N: 112, R: 8,
        col: r => r < .5 ? mixe(PALE, OR, r / .5) : r < .78 ? mixe(OR, ROUGE, (r - .5) / .28) : mixe(ROUGE, C(0x4a0d28), (r - .78) / .16) })];
      const A = X(.1, .0), Bt = X(.52, 1.02), dx = Bt[0] - A[0], dy = Bt[1] - A[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], nx = [-u[1], u[0]],
        pt = (q, d, z) => [A[0] + dx * q + nx[0] * d, A[1] + dy * q + nx[1] * d, bmb(A[0] + dx * q, A[1] + dy * q) + z], an = Math.atan2(u[1], u[0]) - PI / 2;
      // manche
      W.push(tube([[...pt(.42, 0, .035), .062, .02, EBENE], [...pt(.7, 0, .035), .056, .02, EBENE], [...pt(1, 0, .035), .05, .02, EBENE]], {
        K: 12, M: 4, carre: 4, ref: [nx[0], nx[1], 0] }));
      // tête
      W.push(place(galet([[-.055, -.02], [-.075, .1], [-.09, .24], [0, .19], [.06, .3], [.085, .14], [.055, -.02]], { ep: .022, col: BRAISE, N: 40, R: 4 }),
        pt(1.0, 0, .02), [0, 0, an]));
      const O = [], n = [3, 4, 6][k];
      // micros
      for (const q of [.2, .33]) { W.push(place(peins(new T.BoxGeometry(.17, .055, .03, 1, 1, 1), EBENE), pt(q, 0, .045), [0, 0, an]));
        for (let i = 0; i < n; i++) O.push(boule(.0085, OR, pt(q, (i - (n - 1) / 2) * .13 / (n - 1), .062), 1, undefined, 8));
        O.push(place(anneauRect(.19, .072, .008), pt(q, 0, .04), [0, 0, an])); }
      // chevalet, frettes
      O.push(place(peins(new T.BoxGeometry(.18, .05, .035), OR), pt(.05, 0, .045), [0, 0, an]));
        for (let i = 1; i < 7; i++) O.push(place(peins(new T.BoxGeometry(.105, .007, .01), PALE), pt(.42 + i * .083, 0, .056), [0, 0, an]));
      // vibrato
      { const c = pt(.05, -s * .07, .06), d = pt(.24, -s * .17, .15);
        O.push(tube([[...c, .009, .009, OR], [c[0], c[1], c[2] + .05, .009, .009, OR], [...d, .009, .009, OR]], { K: 8, ref: [0, 1, 0] }),
        boule(.02, IVOIRE, d, 1, undefined, 10)); }
      // mécaniques
      for (let i = 0; i < 3; i++) for (const d of [1, -1]) O.push(boule(.018, IVOIRE, pt(1.05 + i * .065, d * (.09 + i * .006), .02), [1, .8, .6], undefined, 8));
      for (let i = 0; i < 2; i++) O.push(place(peins(new T.CylinderGeometry(.028, .032, .035, 14), OR),
        [...X(.62 + i * .13, .06 + i * .04), bmb(X(.62 + i * .13)[0]) + .05], [PI / 2, 0, 0]));
      const St = []; for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) / (n - 1), p0 = pt(.05, d * .13, .068), p1 = pt(1.03, d * .075, .06);
        St.push(tube([[...p0, .0048, .0048, vif(0xffe27a, 1.35)], [...p1, .0042, .0042, vif(0xffe27a, 1.35)]], { K: 5, M: 1, ref: [nx[0], nx[1], 0], bouts: [0, 0] })); }
      piece(a, W); piece(a, O, METAL); piece(a, St, LUEUR, s > 0 ? 'cordesG' : 'cordesD');
    }
    // éclairs qui dansent autour de lui aux stades 2 et 3
    const ec = (l, e) => peins(new T.ExtrudeGeometry(new T.Shape([[.1, 1], [-.32, .38], [-.04, .42], [-.2, -.1], [.02, -.04], [-.12, -.8], [.34, .16], [.08, .12],
      [.3, .58], [.06, .52]].map(p => new T.Vector2(p[0] * l, p[1] * l))), { depth: .012, bevelEnabled: false }), vif(0xffdf6a, e));
    if (k) { const o = grp(co, 'eclairs'), L = []; for (let i = 0; i < 1 + k * 2; i++) {
      const a = i / (1 + k * 2) * 2 * PI; L.push(place(ec(.1 + k * .02, 1.4), [sin(a) * .72, .1 + .25 * sin(i * 2.6), cos(a) * .72], [0, a, .3 * sin(i * 3)]));
      } piece(o, L, LUEUR); }
    { const P = [place(ec(.075 + k * .015, 1.25), [0, .155, .425], [-.32, 0, -.1])]; piece(co, P, LUEUR, 'insigne'); }
  },
  // ours-golem contrebasse : table bombée, ouïes, cordes, cornes en volutes, une pousse sur la tête
  gravorn(g, { stade = 1 } = {}) {
    const k = stade - 1, rac = grp(g, 'racine'); rac.scale.setScalar([1, 1.06, 1.14][k]); const co = grp(rac, 'corps', [0, .34, 0]), POIL = C(0x34559a),
      POILF = C(0x1f3468), POILC = C(0x86a6dc);
    const B = [[-.13, .22, .2], [-.03, .4, .33], [.1, .475, .385], [.25, .44, .365], [.38, .385, .32], [.5, .41, .325], [.64, .4, .3],
      [.76, .27, .23]].map(([y, a, b]) => [0, y, 0, a, b, POIL]), ys = B.map(c => c[1]);
    // devant du corps à la hauteur y : sert à poser la table et les cordes
    const avant = (x, y) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; fil(ys, m) < y ? a = m : b = m;
      } const X = min(.97, abs(x) / fil(B.map(c => c[3]), a)); return fil(B.map(c => c[4]), a) * sqrt(1 - X * X); };
    const L = [tube(B, { K: 30, M: 5, bouts: [.6, 1], col: (a, s) => mixe(mixe(POIL, POILF, lisse(.0, .7, sin(a))), POILC, .5 * lisse(.35, .6, -sin(a))) })];
    const demi = [[.0, .7], [.17, .69], [.3, .62], [.335, .5], [.275, .445], [.24, .36], [.255, .275], [.36, .23], [.395, .1], [.34, -.03], [.18, -.1], [0, -.115]],
      tab = [...demi, ...demi.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
    L.push(galet(tab, { centre: [0, .2], ep: .028, bombe: (x, y) => avant(x, y) + .012, N: 96, R: 14,
      col: (q, x) => q > .9 ? MIELF : q > .855 ? EBENE : mixe(mixe(C(0xffc46a), MIEL, lisse(.2, .8, q)), MIELF, .16 * max(0, sin(x * 58 + q * 2))) }));
    const po = (x, y, h) => [x, y, avant(x, y) + .04 + h], fin = (P, w, col, ep = 1) => tube(P.map(p => [...p, w, w * ep, col]), { K: 7, M: 3 });
    for (const s of [1, -1]) { L.push(fin([[.165, .325], [.13, .34], [.125, .27], [.175, .17], [.215, .1], [.2, .03], [.16, .045]].map(([x, y]) => po(s * x, y, .004)),
      .0135, EBENE)); L.push(boule(.02, EBENE, po(s * .162, .322, .002), [1, 1, .5], undefined, 10), boule(.022, EBENE, po(s * .163, .05, .002), [1, 1, .5], undefined, 10)); }
    // touche, portée comme une cravate
    L.push(tube([[...po(0, .41, .075), .06, .022, EBENE], [...po(0, .56, .08), .054, .022, EBENE], [...po(0, .72, .1), .048, .022, EBENE]], { K: 14, carre: 3.4 }));
    L.push(tube([[...po(0, -.07, .015), .02, .016, EBENE], [...po(0, -.03, .02), .05, .02, EBENE], [...po(0, .08, .024), .062, .022, EBENE]], { K: 14, carre: 3 })); // cordier
    L.push(place(galet([[-.105, 0], [-.085, .06], [-.05, .085], [.05, .085], [.085, .06], [.105, 0], [.05, .02], [0, .01], [-.05, .02]], {
      centre: [0, .045], ep: .016, col: CREME, N: 40, R: 3 }), po(0, .14, .02)));
    // queue en pompon
    L.push(boule(.1, POILC, [0, .03, -.4])); for (let i = 0; i < 6; i++) L.push(place(plume(.13, .05, -.5, POILC, POIL, { ep: .4 }), [0, .03, -.42], [-1.5, 0, i * 1.047]));
    // chevilles géantes
    if (k) L.push(...[1, -1].flatMap(s => [0, 1].slice(0, k).map(i => tube([[s * .2, .66 - i * .12, -.2, .02, .02, OR], [s * .5, .8 - i * .12, -.27, .02, .02, OR],
      [s * .57, .83 - i * .12, -.285, .035, .055, EBENE], [s * .68, .88 - i * .12, -.31, .028, .05, EBENE]], { K: 10, ref: [0, 0, 1] }))));
    piece(co, L); const Co = [], nc = 4; for (let i = 0; i < nc; i++) { const d = (i - 1.5) / 1.5, c = vif(0xffe2a0, 1.1);
      Co.push(tube([[...po(d * .04, .07, .05), .0055, .0055, c], [...po(d * .058, .225, .055), .0055, .0055, c], [...po(d * .05, .41, .112), .0052, .0052, c],
      [...po(d * .042, .56, .115), .005, .005, c], [...po(d * .036, .71, .135), .005, .005, c]], { K: 5, M: 2, bouts: [0, 0] })); } piece(co, Co, LUEUR, 'cordes');
    // archet au dos
    if (k) { const A = [tube([[-.42, -.12, -.36, .012, .012, EBENE], [0, .36, -.47, .013, .013, MIELF], [.5, .92, -.36, .011, .011, MIELF],
      [.53, .97, -.33, .02, .012, EBENE]], { K: 8, M: 5 }), tube([[-.36, -.12, -.39, .004, .018, IVOIRE], [.53, .9, -.4, .004, .018, IVOIRE]], { K: 6, M: 2 }),
      tube([[-.41, -.13, -.38, .022, .03, EBENE], [-.33, -.03, -.41, .022, .03, EBENE]], { K: 10 })]; piece(co, A); }
    // jambes
    for (const s of [1, -1]) { const p = grp(rac, s > 0 ? 'jambeG' : 'jambeD', [s * .215, .3, 0]);
      piece(p, [tube([[0, .06, 0, .16, .17, POIL], [s * .015, -.1, .0, .15, .165, POIL], [s * .02, -.225, .035, .165, .2, POILF]], { K: 18, bouts: [1, .35] }),
      ...[-1, 0, 1].map(i => boule(.062, POILC, [s * .02 + i * .09, -.235, .19 - abs(i) * .03], [1, .85, 1], undefined, 12))]); }
    // bras : épaule de pierre moussue, manchette de bois, patte énorme
    for (const s of [1, -1]) {
      const a = grp(co, s > 0 ? 'brasG' : 'brasD', [s * .37, .6, .0]),
        A = [tube([[0, .02, 0, .13, .14, POIL], [s * .1, -.14, .02, .135, .14, POIL], [s * .15, -.32, .08, .125, .13, POIL], [s * .14, -.44, .14, .165, .15, POILF],
        [s * .12, -.53, .18, .15, .13, POILF]], { K: 18 })];
      A.push(caillou(.165, s + 2, (d) => mixe(PIERRE, MOUSSE, lisse(.25, .4, d.y + .12 * sin(d.x * 9))), [s * .05, .07, -.01], [0, 0, -s * .35], [1.05, .8, 1.1]));
        if (k) A.push(caillou(.1, s + 5, PIERREF, [s * .17, -.06, -.03], [0, 0, -s * .8]), caillou(.075, s + 8, PIERRE, [s * .12, .2, -.04]));
      A.push(place(anneau(.137, .03, MIEL, [0, 0, 0], [PI / 2, 0, 0], [1, 1, 1.7]), [s * .148, -.32, .085], [-.4, 0, s * .1]),
        place(anneau(.15, .011, EBENE, [0, 0, 0], [PI / 2, 0, 0]), [s * .148, -.32, .085], [-.4, 0, s * .1]));
      for (let i = 0; i < 4; i++) A.push(boule(.055, POILC, [s * (.03 + i * .066), -.6 + abs(i - 1.5) * .014, .24 - abs(i - 1.5) * .015], [1, .95, 1.1], undefined, 12));
        piece(a, A);
    }
    // tête
    const t = grp(co, 'tete', [0, .9, .1]), R = .335, H = d => {
      const X = abs(d.x), av = max(0, d.z); return V(d.x * R * (1.1 + .12 * bos(X, d.y, .85, -.3, .35, .3)), d.y * R * .9,
      d.z * R * (.92 + av * (.34 * bos(d.x, d.y, 0, -.3, .38, .27) - .05 * bos(X, d.y, .42, .1, .22, .2)))); };
    const T1 = [tete(H, d => { const X = abs(d.x), av = d.z > 0; const mus = av ? lisse(-.04, .05, 1 - sqrt(pow(d.x / .47, 2) + pow((d.y + .36) / .35, 2))) : 0,
      masq = av ? lisse(-.05, .1, 1 - sqrt(pow((X - .42) / .36, 2) + pow((d.y - .12) / .42, 2))) : 0;
      return mixe(mixe(mixe(mixe(POIL, POILF, lisse(0, .9, -d.z)), POILC, masq), ROSE, .5 * bos(X, d.y, .74, -.3, .14, .1) * av), C(0xfff0cf), mus); })];
    T1.push(boule(.058, EBENE, sur(H, 0, -.17, .008).toArray(), [1.25, .82, .7]), boule(.014, IVOIRE, sur(H, -.06, -.12, .045).toArray(), [1.5, .8, .5], undefined, 8));
    T1.push(traitSur(H, [[0, -.26], [0, -.4]], .008, ENCRE), traitSur(H, [[0, -.39], [.12, -.47], [.26, -.45], [.36, -.35]], .009, ENCRE),
      traitSur(H, [[0, -.39], [-.12, -.47], [-.26, -.45], [-.36, -.35]], .009, ENCRE));
    for (const s of [1, -1]) {
      for (let i = 0; i < 4; i++) T1.push(place(plume(.2 - i * .018, .06, -.5, POIL, i % 2 ? POILC : POIL, { ep: .4 }), sur(H, s * 1.4, -.12 - i * .2, -.04).toArray(),
        [-.4, s * .3, -s * (1.65 + i * .3)]));
      // oreilles
      T1.push(place(galet([[-.1, -.03], [-.105, .08], [0, .15], [.105, .08], [.1, -.03], [0, -.07]], {
        ep: .045, N: 32, R: 5, col: (q, x, y, f) => f && q < .62 ? ROSE : POIL }), [s * .2, .29, .0], [-.1, s * .25, -s * .42], 1.05));
    }
    for (let i = 0; i < 3; i++) T1.push(place(plume(.16, .045, -.8, POIL, POILC, { ep: .4 }), [(i - 1) * .05, R * .82, .06], [.5, 0, -(i - 1) * .5])); // houppe
    piece(t, T1); visage(t, H, { az: .47, el: .1, l: .27, h: .34, incl: .05, bombe: .028, mat: iris('#8a3f12', '#ffc04a'), sourcil: {
      col: POILF, ep: .024, haut: 1.3, l: .6 } });
    { const m = grp(t, 'gueule', sur(H, 0, -.52, .001).toArray());
      piece(m, [boule(.07, C(0x5a2038), [0, 0, -.012], [1, .7, .35]), boule(.045, C(0xf08a94), [0, -.02, .004], [1, .55, .4])]); }
    // cornes en volutes de contrebasse
    const Vo = []; for (const s of [1, -1]) { const c = [], n = 16, r0 = .165 + k * .022;
      for (let i = 0; i <= n; i++) { const q = i / n, a = PI * .92 - q * PI * 4.1, r = r0 * (1 - .8 * pow(q, .8));
      c.push([s * (.445 + k * .015 + cos(a) * r), .13 + k * .02 + sin(a) * r, -.06 + q * .12 + (q < .1 ? -.03 : 0), .056 * (1 - .45 * q), .06 * (1 - .3 * q),
      mixe(MIEL, C(0xffc873), q)]); } Vo.push(tube(c, { K: 12, M: 3, ref: [0, 0, 1], col: (a, q, b) => abs(sin(a)) > .9 && sin(a) > 0 ? MIELF : b })); const f = c[n];
      Vo.push(boule(.035, OR, [f[0], f[1], f[2] + .02])); } piece(t, Vo);
    // la pousse qui grandit : brin, fleur, petit arbre
    const pl = grp(t, 'pousse', [0, R * .84, -.03]), P = [], hp = [.16, .22, .3][k], VERT = C(0x5fae4e), VERTC = C(0xa8d86a);
      P.push(tube([[0, -.02, 0, .013, .013, VERT], [.015, hp * .5, 0, .012, .012, VERT], [0, hp, .01, .01, .01, VERT]], { K: 7 }));
    for (let i = 0; i < 2 + k * 2; i++) { const a = i * 2.6 + .3, h = hp * (1 - .22 * floor(i / 2));
      P.push(place(plume(.15 + k * .02, .045, -.7, VERT, VERTC, { ep: .25 }), [0, h, .01], [0, a + (i ? 0 : 1.2), 0])); const q = P.at(-1);
      q.translate(0, -h, 0).rotateZ(i % 2 ? 1.05 : -1.05).translate(0, h, 0); }
    if (k) for (let j = 0; j < (k === 1 ? 1 : 3); j++) { const c = [[0, hp + .03, .02], [.12, hp * .8, .05], [-.13, hp * .7, .04]][j];
      for (let i = 0; i < 5; i++) P.push(place(plume(.07, .028, .4, C(0xffd2dc), C(0xfff6ee), { ep: .3 }).rotateZ(i * 1.257).rotateX(-.35), c));
      P.push(boule(.02, OR, [c[0], c[1], c[2] + .012], 1, undefined, 8)); } piece(pl, P);
    // pierres en apesanteur, gravées de runes
    for (const j of [0, 1]) { const o = grp(rac, 'pierres' + j, [0, .75, 0]), Pi = [], Ru = [], n = [2, 3, 4][k];
      for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * 2 * PI + .5, r = .82 + .1 * sin(i * 3 + j),
      h = -.3 + .62 * ((i * 2 + j) % (2 * n)) / (2 * n - 1) + j * .12, s0 = .075 + .03 * sin(i * 5 + j * 2) + k * .008, p = [sin(a) * r, h, cos(a) * r];
      Pi.push(caillou(s0, i * 3 + j, d => mixe(PIERREF, PIERRE, d.y * .5 + .5), p, [i, a, 0], [1, .85, .8])); const n0 = V(sin(a), 0, cos(a)), c = vif(0x8fdcff, 1.25);
      Ru.push(oriente(boule(s0 * .3, c, [-s0 * .1, -s0 * .32, 0], [1.25, .9, .3], [0, 0, .4], 10), V(...p).addScaledVector(n0, s0 * .84), n0),
      oriente(place(peins(new T.BoxGeometry(s0 * .1, s0 * .95, s0 * .1), c), [s0 * .2, s0 * .16, 0]), V(...p).addScaledVector(n0, s0 * .86), n0)); } piece(o, Pi);
      piece(o, Ru, LUEUR); }
  },
};
const ANIM = {
  sylpheo(n, t, e, cumul) {
    const b = 1 - e.vaincu, bat = sin(cumul('bat', 5 + e.marche * 4 + e.charge * 5)) * b;
    n.racine.position.set(e.touche * .1, e.touche * .16 + e.recul * .12, e.coup * 1.0 - e.recul * .3 - e.touche * .4 + e.marche * .05);
    n.corps.position.y += (.07 * sin(t * 2.3) + .03 + e.recul * .16 + e.charge * .18) * b - e.vaincu * .1;
      n.corps.rotation.x = e.marche * .28 - e.recul * .3 + e.coup * .55 - e.touche * .38 + e.vaincu * .1; n.corps.rotation.z = sin(t * 1.3) * .05 * b + e.vaincu * .2;
    n.corps.rotation.y = e.coup * sin(min(1, max(0, (e.te - .3) / .55)) * PI * 2) * .22;
    n.tete.rotation.x = sin(t * 1.7) * .05 - n.corps.rotation.x * .75 + e.vaincu * .42; n.tete.rotation.y = sin(t * .8) * .2 * b;
      n.tete.rotation.z = sin(t * 1.1) * .1 * b + e.vaincu * .2;
    for (const [k, s] of [['aileG', 1], ['aileD', -1]]) { n[k].rotation.z = s * (bat * .2 + .06 + e.recul * .5 - e.coup * .35 - e.vaincu * .62 + e.charge * .28 + e.touche * .45);
      n[k].rotation.y = s * (.12 + bat * .16 + e.recul * .4 - e.coup * .75 + e.vaincu * .25 - e.touche * .3); }
    n.traine.rotation.x = sin(t * 1.9) * .1 + e.coup * .1 + e.vaincu * .1 + e.charge * .3 + e.touche * .5 + e.recul * .4; n.traine.rotation.y = sin(t * 1.4) * .16;
      n.aigrette.rotation.x = sin(t * 2.6) * .07 + e.charge * .35 - e.vaincu * .25 - e.coup * .3;
    n.bec.rotation.x = .04 + (e.coup + e.recul) * .5 + e.touche * .4 + e.charge * .2;
      for (const [k, p] of [['patteG', 0], ['patteD', 1.4]]) n[k].rotation.x = .35 + sin(t * 2.3 + p) * .12 + e.marche * .5 + e.coup * .9 - e.vaincu * 1.3;
    mimique(n, t, { ferme: max(e.touche * 1.6, e.vaincu), colere: max(e.charge, e.recul, e.coup), triste: max(e.vaincu, e.touche) });
  },
  drakhor(n, t, e, cumul) {
    const b = 1 - e.vaincu, pas = t * 9, m = e.marche, bat = sin(cumul('bat', 2.2 + m * 3 + e.charge * 9)) * b;
    n.racine.position.set(sin(t * 47) * .012 * e.charge, 0, e.coup * 1.0 - e.recul * .28 - e.touche * .38);
      n.racine.rotation.x = -e.recul * .22 + e.coup * .1 - e.touche * .18; n.racine.rotation.z = e.vaincu * .12;
    n.corps.position.y += sin(t * 2.4) * .012 * b + m * abs(sin(pas)) * .05 + e.coup * .22 - e.recul * .1 - e.charge * .03 - e.vaincu * .36;
      n.corps.rotation.x = e.charge * .07;
    for (const [k, p, av] of [['pAG', 0, 1], ['pRD', 0, 0], ['pAD', PI, 1], ['pRG', PI, 0]]) {
      n[k].rotation.x = m * sin(pas + p) * .55 + (av ? -e.coup * 1.1 - e.recul * .35 - e.vaincu * 1.45 : e.coup * .7
        + e.recul * .35 + e.vaincu * 1.2) + e.charge * (av ? -.3 : .25);
        n[k].rotation.z = (k[2] === 'G' ? 1 : -1) * (e.charge * .16 + e.vaincu * .3); }
    n.cou.rotation.x = sin(t * 1.5) * .04 + e.recul * -.3 + e.coup * .5 + e.charge * .35 - e.touche * .4 + e.vaincu * 1.05;
      n.tete.rotation.x = -.02 + sin(t * 1.5 + 1) * .04 - n.cou.rotation.x * .75 + e.vaincu * .35 - e.recul * .2;
    n.tete.rotation.y = sin(t * .9) * .2 * b * (1 - e.charge); n.tete.rotation.z = sin(t * .63) * .08 * b + e.vaincu * .25;
      n.gueule.rotation.x = .1 + e.coup * .6 + e.recul * .2 + e.touche * .35 + e.charge * .3 + m * .12;
    for (const [k, s] of [['aileG', 1], ['aileD', -1]]) { n[k].rotation.z = s * (bat * .08 + e.recul * .35 - e.coup * .45 - e.vaincu * .5 + e.charge * .22 + e.touche * .2);
      n[k].rotation.y += s * (bat * .1 + e.recul * .5 - e.coup * 1.0 + e.vaincu * .35 - e.charge * .3 + e.touche * .4); }
    for (const [k, p] of [['cordesG', 0], ['cordesD', 1]]) n[k].position.z = sin(t * 60 + p) * .006 * (.3 + e.charge + e.coup * 2 + e.recul);
    for (let i = 0; i < 3; i++) { n['q' + i].rotation.y = sin(t * 2 - i * .8) * (.16 + .1 * i) * b;
      n['q' + i].rotation.x = sin(t * 1.4 - i) * .06 - e.charge * .22 + e.coup * .25 - e.vaincu * [-.05, .25, .8][i]; }
    n.crete.rotation.x = sin(t * 3) * .03 + e.charge * .2 - e.vaincu * .2;
      if (n.eclairs) { n.eclairs.rotation.y = cumul('ec', 1.2 + e.charge * 4); n.eclairs.position.y = sin(t * 2) * .05;
      n.eclairs.scale.setScalar(max(.01, (.92 + .1 * sin(t * 23)) * b * (1 + e.charge * .15))); }
    n.insigne.scale.setScalar(1); mimique(n, t, { ferme: max(e.touche * 1.6, e.vaincu), colere: .35 * b + .65 * max(e.charge, e.recul, e.coup),
      triste: max(e.vaincu, e.touche), decal: 1.3 });
  },
  gravorn(n, t, e) {
    const b = 1 - e.vaincu, pas = t * 6, m = e.marche, frappe = e.recul - e.coup * .2;
    n.racine.position.set(0, m * abs(sin(pas)) * .05 + e.recul * .1 + max(0, sin(min(1, e.te / .45) * PI)) * .28 * (e.recul + e.coup > 0 ? 1 : 0),
      e.coup * .85 - e.recul * .2 - e.touche * .28); n.racine.rotation.z = m * sin(pas) * .08; n.racine.rotation.x = e.coup * .16 - e.recul * .16 - e.touche * .2;
    const r = sin(t * 1.8) * .014; n.corps.scale.set(1 + r, 1 - r - e.vaincu * .06 - e.charge * .04, 1 + r); n.corps.position.y -= e.vaincu * .22 + e.charge * .05;
      n.corps.rotation.x = e.vaincu * .2 + e.charge * .12;
    n.tete.rotation.set(sin(t * 1.3) * .04 + e.recul * -.25 + e.coup * .25 + e.charge * .2 - e.touche * .3 + e.vaincu * .22, sin(t * .7) * .18 * b,
      sin(t * .9) * .07 * b + e.vaincu * .16);
    for (const [k, s, p] of [['brasG', 1, 0], ['brasD', -1, PI]]) {
      n[k].rotation.x = m * sin(pas + p) * .5 + sin(t * 1.8 + 1) * .04 - e.recul * 2.75 - e.coup * .85 + e.charge * -.75 - e.touche * .7 + e.vaincu * -.35;
      n[k].rotation.z = s * (.06 + sin(t * 1.8) * .03 + e.recul * .1 + e.charge * .55 + e.touche * .5 - e.vaincu * .12); }
    for (const [k, p] of [['jambeG', PI], ['jambeD', 0]]) { n[k].rotation.x = m * sin(pas + p) * .5 - e.vaincu * 1.25 - e.coup * .2 * frappe;
      n[k].position.y -= e.vaincu * .12; n[k].position.z += e.vaincu * .24; n[k].rotation.y = e.vaincu * (k === 'jambeG' ? .4 : -.4); }
    n.gueule.scale.set(1, .06 + .94 * max(e.coup, e.recul * .7, e.touche * .6, e.charge * .5), 1); n.gueule.visible = n.gueule.scale.y > .09;
    n.pousse.rotation.z = sin(t * 2.1) * .14 + e.touche * .4; n.pousse.rotation.x = -e.coup * .5 + e.recul * .3 + e.vaincu * .7;
      n.cordes.position.z = sin(t * 55) * .005 * (e.coup * 2 + e.charge);
    for (const [k, s, d] of [['pierres0', 1, 0], ['pierres1', -1, 2]]) {
      n[k].rotation.y = s * t * .45; n[k].position.y += (sin(t * 1.4 + d) * .06 + e.charge * .3 + e.recul * .35 - e.coup * .25) * b - e.vaincu * .62;
      n[k].scale.setScalar(1 + e.coup * .22 - e.charge * .14 + e.touche * .2); }
    mimique(n, t, { ferme: max(e.touche * 1.6, e.vaincu), colere: .85 * max(e.charge, e.recul, e.coup), triste: max(e.vaincu, e.touche, .22), decal: 2.6 });
  },
};
export function animer(g, t, te, etat, id) { const n = noeuds(g); ANIM[id](n, t, elans(te, etat), cumul(g, t)); fondu(g, t, etat); }
