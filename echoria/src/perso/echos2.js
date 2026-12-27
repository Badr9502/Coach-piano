// Tambora (tortue-tatou au tambour), Violyn (renard-papillon au violon) et Astreon (chouette-horloge). Regardent vers +Z.
// Le début du fichier est une petite trousse de sculpture et de dessin de visages, partagée avec habitants.js.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place, grp, ruban, bosse } from '../formes.js';
import { temps } from '../formes.js';
const { sin, cos, PI, max, min, pow, abs, sqrt, exp, floor } = Math, V = p => new T.Vector3(...p), D = 2 * PI;

// ---------------------------------------------------------------- matières (couleurs portées par les sommets)
// matière peinte : aplats unis, motifs aux bords nets (lisere) et ondulation au vent (onde) ; le trait d'encre ignore les motifs
function peinte() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .85, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.tps = temps; s.vertexShader = s.vertexShader.replace('#include <common>',
      '#include <common>\nattribute float onde;attribute vec4 lisere;varying vec4 vLis;uniform float tps;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLis=lisere;' +
        'transformed+=onde*vec3(sin(tps*2.1+position.y*2.3+position.z*2.)*.10,sin(tps*1.7+position.x*3.)*.05,sin(tps*1.8+position.y*1.9+position.x*2.6)*.12);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLis;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef STANDARD\nfloat fl=max(fwidth(vLis.a),.002);' +
        'diffuseColor.rgb=mix(diffuseColor.rgb,vLis.rgb,smoothstep(.5-fl,.5+fl,vLis.a));\n#endif');
  };
  return m;
}
const PEINTE = peinte();
export const MAT = {
  tissu: PEINTE, peau: PEINTE,
  metal: new T.MeshStandardMaterial({ vertexColors: true, metalness: .5, roughness: .34 }),
  lueur: new T.MeshBasicMaterial({ vertexColors: true }),
};

// ---------------------------------------------------------------- sculpture
function finir(P, c, o, l, I) {
  let vol = 0; const a = new T.Vector3, b = new T.Vector3, d = new T.Vector3; // volume signé : les faces doivent regarder dehors pour le trait d'encre
  for (let i = 0; i < I.length; i += 3) { a.fromArray(P, I[i] * 3); b.fromArray(P, I[i + 1] * 3); d.fromArray(P, I[i + 2] * 3); vol += a.dot(b.cross(d)); }
  if (vol < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  const g = new T.BufferGeometry, f = (n, t, k) => g.setAttribute(n, new T.Float32BufferAttribute(t, k));
  f('position', P, 3); f('color', c, 3); f('onde', o, 1); f('lisere', l, 4); g.setIndex(I); g.computeVertexNormals(); return g;
}
// nappe de points pt(u, v) refermée sur elle-même en u ; lis(u, v, p) = [couleur, seuil] pose un motif aux bords nets (seuil .5)
export function grille(K, N, pt, { coul, lis, onde, ferme = true } = {}) {
  const k1 = ferme ? K : K + 1, P = [], c = [], o = [], l = [], I = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k < k1; k++) {
    const u = k / K, v = i / N, p = pt(u, v), q = typeof coul === 'function' ? coul(u, v, p) : coul, m = lis?.(u, v, p);
    P.push(...p); c.push(q.r, q.g, q.b); o.push(onde ? onde(u, v) : 0); m ? l.push(m[0].r, m[0].g, m[0].b, m[1]) : l.push(0, 0, 0, 0);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * k1 + k, a2 = i * k1 + (k + 1) % k1, b = a + k1, b2 = a2 + k1; I.push(a, b, a2, a2, b, b2); }
  return finir(P, c, o, l, I);
}
const ligne = pts => new T.CatmullRomCurve3(pts.map(V));
// volume le long d'une suite de coupes [x, y, z, largeur, profondeur, couleur], bouts arrondis
export function corps(coupes, { K = 18, pas = 4, ref = [1, 0, 0], bouts = .6, coul, lis, onde } = {}) {
  const cr = ligne(coupes), n = coupes.length - 1, N = n * pas, B = bouts ? 4 : 0, R = V(ref), M = [], q = new T.Color;
  const lire = s => { const x = s * n, j = min(n - 1, floor(x)), f = x - j, a = coupes[max(0, j - 1)], b = coupes[j], c = coupes[j + 1], d = coupes[min(n, j + 2)];
    const cat = i => max(.001, b[i] + .5 * f * (c[i] - a[i] + f * (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i] + f * (3 * (b[i] - c[i]) + d[i] - a[i]))));
    return { p: cr.getPoint(s), d: cr.getTangent(s), rx: cat(3), rz: cat(4), c: q.clone().copy(b[5]).lerp(c[5], f) }; };
  for (let i = -B; i <= N + B; i++) {
    const s = max(0, min(1, i / N)), o = lire(s), h = i < 0 ? -i / B : i > N ? (i - N) / B : 0, e = cos(h * PI / 2) + .001;
    if (h) o.p.addScaledVector(o.d, (i < 0 ? -1 : 1) * sin(h * PI / 2) * min(o.rx, o.rz) * bouts);
    o.rx *= e; o.rz *= e; o.x = R.clone().addScaledVector(o.d, -R.dot(o.d)).normalize(); o.z = o.x.clone().cross(o.d); o.s = s; M.push(o);
  }
  const L = M.length - 1, m = v => M[Math.round(v * L)];
  return grille(K, L, (u, v) => { const o = m(v), a = u * D; return o.p.clone().addScaledVector(o.x, cos(a) * o.rx).addScaledVector(o.z, sin(a) * o.rz).toArray(); },
    { coul: (u, v, p) => coul ? coul(u, m(v).s, p, m(v).c) : m(v).c, lis: lis && ((u, v, p) => lis(u, m(v).s, p)), onde: onde && ((u, v) => onde(u, m(v).s)) });
}
// mèche, plume, oreille ou pétale : lame charnue ; dehors = côté bombé
const POINTE = t => pow(sin(PI * pow(min(1, t * .97 + .03), .6)), .8);
export const FEUILLE = t => pow(sin(PI * min(1, t * .93 + .07)), .7);
export function meche(pts, w, e, c0, c1, { dehors = [0, 0, 1], profil = POINTE, K = 8, N = 12, onde = 0, lis, creux = 0 } = {}) {
  const cr = ligne(pts), O = V(dehors), M = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, p = cr.getPoint(t), d = cr.getTangent(t),
    x = d.clone().cross(O).normalize(); return { p, x, z: x.clone().cross(d), r: profil(t) + .004 }; });
  return grille(K, N, (u, v) => { const o = M[Math.round(v * N)], a = u * D, X = cos(a);
    return o.p.clone().addScaledVector(o.x, X * w * o.r).addScaledVector(o.z, (sin(a) * e - creux * w * (1 - X * X)) * o.r).toArray(); },
    { coul: (u, v) => mixe(c0, c1, v), onde: onde ? (u, v) => v * v * onde : null, lis });
}
export function peindre(g, c) {
  g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), P = g.attributes.position;
  for (let i = 0; i < n; i++) (typeof c === 'function' ? c(P.getX(i), P.getY(i), P.getZ(i)) : c).toArray(a, i * 3);
  g.setAttribute('color', new T.BufferAttribute(a, 3)); g.setAttribute('onde', new T.BufferAttribute(new Float32Array(n), 1));
    g.setAttribute('lisere', new T.BufferAttribute(new Float32Array(n * 4), 4));
  if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i)); return g;
}
const pose = (g, p, r, e) => place(g, p || undefined, r || undefined, e || undefined);
export const boule = (r, p, c, rot, det = 18) => pose(peindre(new T.SphereGeometry(1, det, Math.round(det * .7)), c), p, rot, r);
export const cyl = (r0, r1, h, p, c, rot, K = 16) => pose(peindre(new T.CylinderGeometry(r1, r0, h, K), c), p, rot);
export const tore = (R, r, p, c, rot, arc = D, K = 40) => pose(peindre(new T.TorusGeometry(R, r, 8, K, arc), c), p, rot);
export const boite = (d, ray, p, c, rot) => pose(peindre(new RoundedBoxGeometry(...d, 2, ray), c), p, rot);
export const cone = (r, h, p, c, rot, K = 14) => pose(peindre(new T.ConeGeometry(r, h, K), c), p, rot);
export const fil = (pts, r, c, N = 24, boucle = false) => peindre(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(V), boucle), N, r, 7, boucle), c);
export const tour = (prof, c, p, rot, K = 32) => pose(peindre(new T.LatheGeometry(prof.map(a => new T.Vector2(...a)), K), c), p, rot);
export const plaque = (forme, ep, c, p, rot, e = 1, bis = .01) => pose(peindre(new T.ExtrudeGeometry(forme, { depth: ep, bevelSize: bis, bevelThickness: bis, bevelSegments: 2,
  curveSegments: 16 }), c), p, rot, e);
export const etoile = (n, r0, r1, dec = PI / 2) => { const s = new T.Shape; for (let i = 0; i <= n * 2; i++) { const a = dec + i * PI / n, r = i % 2 ? r1 : r0;
  s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } return s; };
// fusionne les pièces d'un groupe : une maille par matière
export function mailles(groupe, lots) {
  if (lots.peau) { lots.tissu = [lots.tissu || [], lots.peau]; delete lots.peau; }
  for (const [m, L] of Object.entries(lots)) { const l = L.flat(5).filter(Boolean); if (!l.length) continue; const o = new T.Mesh(mergeGeometries(l), MAT[m]);
    o.castShadow = m !== 'lueur'; o.userData.sansTrait = m === 'lueur'; groupe.add(o); }
  return groupe;
}
// tête : sphère déformée par f(x, y, z) → position
const dir = (u, v) => { const a = (u - .5) * D, b = (v - .5) * PI; return [sin(a) * cos(b), sin(b), cos(a) * cos(b)]; };
export const crane = (f, { coul, lis, K = 56, N = 40, doux = .55 } = {}) => {
  const g = grille(K, N, (u, v) => f(...dir(u, v)), { coul: typeof coul === 'function' ? (u, v) => coul(...dir(u, v)) : coul, lis: lis && ((u, v) => lis(...dir(u, v))) });
  const n = g.attributes.normal, a = new T.Vector3, b = new T.Vector3; // normales mêlées à celles d'une boule : ombres simples et douces sur le visage, comme au pinceau
  for (let i = 0; i <= N; i++) for (let k = 0; k < K; k++) { const q = i * K + k; b.set(...dir(k / K, i / N)); b.y += .12;
    a.fromBufferAttribute(n, q).lerp(b, doux * (b.z > -.2 ? 1 : .4)).normalize(); n.setXYZ(q, a.x, a.y, a.z); }
  return g;
};
// calotte posée sur le crâne (cheveux, casque d'écailles) ; bas(a) = hauteur du bord selon l'angle, 0 devant
export const calotte = (f, bas, ep, { coul, lis, K = 48, N = 14, relief } = {}) => grille(K, N, (u, v) => {
  const a = (u - .5) * D, y0 = bas(a), v1 = min(1, v / .86), b = PI / 2 - (PI / 2 - Math.asin(y0)) * v1, d = [sin(a) * cos(b), sin(b), cos(a) * cos(b)], p = f(...d);
  const e = v > .86 ? ep * (1 - (v - .86) / .14 * 1.4) : ep * (.75 + .25 * v1) + (relief ? relief(a, v1) : 0); return p.map((q, i) => q + d[i] * e);
}, { coul: typeof coul === 'function' ? (u, v) => coul((u - .5) * D, min(1, v / .86)) : coul, lis: lis && ((u, v) => lis((u - .5) * D, min(1, v / .86))) });

// ---------------------------------------------------------------- dessins posés sur les volumes
// calque : reprend la face avant d'un volume dans une fenêtre [x0, x1, y0, y1] et y projette un dessin
export function calque(geo, [x0, x1, y0, y1], tex, { ec = .004, nz = .08, eclat = .2, nom } = {}) {
  const p = geo.attributes.position, n = geo.attributes.normal, I = geo.index.array, L = [], P = [], N = [], U = [], ok = i => { const x = p.getX(i), y = p.getY(i);
    return x >= x0 && x <= x1 && y >= y0 && y <= y1 && n.getZ(i) > nz; };
  for (let i = 0; i < I.length; i += 3) if (ok(I[i]) && ok(I[i + 1]) && ok(I[i + 2])) L.push(I[i], I[i + 1], I[i + 2]);
  for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + n.getX(i) * ec, p.getY(i) + n.getY(i) * ec, p.getZ(i) + n.getZ(i) * ec); N.push(n.getX(i), n.getY(i), n.getZ(i));
    U.push((p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0)); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(L);
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, roughness: 1, emissive: 0xffffff, emissiveMap: tex,
    emissiveIntensity: eclat })); if (nom) o.name = nom; return o;
}
const FEUILLES = {}; // toiles déjà peintes
export function toile(cle, l, h, peint) {
  if (!FEUILLES[cle]) { const c = document.createElement('canvas'); c.width = l; c.height = h; peint(c.getContext('2d'), l, h); const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; FEUILLES[cle] = t; }
  return FEUILLES[cle];
}
// Visage : 8 expressions rangées sur 4 colonnes et 2 lignes
export const EXPR = { calme: 0, cligne: 1, parle: 2, murmure: 3, joie: 4, volonte: 5, douleur: 6, vaincu: 7 };
const OUVERT = [1, 0, 1, 1, 0, 1, 0, 0];
const css = c => typeof c === 'string' ? c : '#' + C(c).getHexString();
export function oeil(x, o, s, e) {
  const { l, h, encre = '#2a1a2e', cils = 2, iris = ['#5a3418', '#d08a3c'], trait = 1, rond = .5, penche = .06 } = o, L = l * .16 * trait;
  x.save(); x.translate(s * o.x, o.y); x.scale(s, 1); x.rotate(penche + (e === 5 ? -.1 : 0)); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = x.fillStyle = encre;
  if (!OUVERT[e]) {
    x.lineWidth = L * 1.25; x.beginPath();
    if (e === 6) { x.moveTo(l * .8, h * .5); x.lineTo(-l * .6, 0); x.lineTo(l * .8, -h * .5); }
    else if (e === 4) { x.moveTo(-l * .95, -h * .2); x.bezierCurveTo(-l * .5, h * .6, l * .5, h * .6, l * .95, -h * .2); }
    else { const y = e === 7 ? -h * .1 : -h * .15; x.moveTo(-l * .95, y + h * .1);
      x.bezierCurveTo(-l * .4, y - h * .42, l * .5, y - h * .42, l, y + (e === 7 ? -h * .12 : h * .1)); }
    x.stroke(); if (e !== 6) for (let i = 0; i < cils; i++) { const y = e === 4 ? -h * .1 + i * h * .16 : -h * .08 - i * h * .1; x.lineWidth = L * .7; x.beginPath();
      x.moveTo(l * (.9 - i * .16), y); x.lineTo(l * (1.2 - i * .1), y - h * (e === 4 ? -.12 : .2)); x.stroke(); }
    x.restore(); return;
  }
  const haut = h * (e === 5 ? .66 : e === 2 ? 1.04 : 1) * (1 - (o.lourd || 0) * .4), bas = h * (e === 5 ? .82 : .92), k = rond;
  const paupiere = (d = 0) => { x.moveTo(-l, -h * .12); x.bezierCurveTo(-l * (1 - .1), haut * (.75 + k * .5) + d, l * k * 1.1, haut * 1.28 + d, l, h * .1); };
  const forme = () => { x.beginPath(); paupiere(); x.bezierCurveTo(l * .92, -bas * .95, -l * .55, -bas * 1.3, -l, -h * .12); x.closePath(); };
  forme(); x.fillStyle = o.blanc || '#fffaf2'; x.fill(); x.save(); x.clip();
  const ir = (o.ri || .74) * h, ix = -l * .06, iy = -h * .02 + (e === 5 ? -h * .06 : 0), rx = ir * (o.ovale || .86), g = x.createLinearGradient(0, iy + ir, 0, iy - ir);
    g.addColorStop(0, iris[0]); g.addColorStop(.45, iris[0]); g.addColorStop(1, iris[1]);
  x.fillStyle = encre; x.beginPath(); x.ellipse(ix, iy, rx * 1.07, ir * 1.07, 0, 0, 7); x.fill(); x.fillStyle = g; x.beginPath();
    x.ellipse(ix, iy, rx * .95, ir * .95, 0, 0, 7); x.fill();
  // croissant clair en bas de l'iris, puis pupille
  x.fillStyle = iris[2] || iris[1]; x.globalAlpha = .75; x.beginPath(); x.ellipse(ix, iy - ir * .52, rx * .62, ir * .3, 0, 0, 7); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#160d1c'; x.beginPath(); x.ellipse(ix, iy + ir * .06, rx * (o.fente || .5), ir * .54, 0, 0, 7); x.fill();
  x.fillStyle = 'rgba(60,30,90,.30)'; x.beginPath(); x.rect(-l * 1.2, haut * .5, l * 2.4, h * 2); x.fill(); // ombre portée de la paupière
  x.scale(s, 1); x.fillStyle = '#ffffff'; x.beginPath(); // reflets toujours du même côté
  if (o.astre) { const cx = s * ix + rx * .36, cy = iy + ir * .4, r = ir * .36; for (let i = 0; i <= 8;
    i++) x[i ? 'lineTo' : 'moveTo'](cx + cos(i * PI / 4) * r * (i % 2 ? .38 : 1), cy + sin(i * PI / 4) * r * (i % 2 ? .38 : 1)); } else x.ellipse(s * ix + rx * .36,
    iy + ir * .4, rx * .3, ir * .26, .3, 0, 7);
  x.fill(); x.globalAlpha = .85; x.beginPath(); x.ellipse(s * ix - rx * .4, iy - ir * .42, rx * .14, ir * .12, 0, 0, 7); x.fill(); x.restore();
  // paupière supérieure en pleins et déliés, cils, trait du bas
  x.fillStyle = encre; x.beginPath(); paupiere(); x.lineTo(l * 1.12, h * .16);
    x.bezierCurveTo(l * k * 1.2, haut * 1.28 + L * 2.1, -l * .9, haut * (.75 + k * .5) + L * 1.5, -l * 1.03, -h * .14); x.closePath(); x.fill();
  for (let i = 0; i < cils; i++) { x.lineWidth = L * .8; x.beginPath(); x.moveTo(l * (.95 - i * .2), h * (.16 + i * .3));
    x.quadraticCurveTo(l * (1.12 - i * .16), h * (.26 + i * .3), l * (1.3 - i * .17), h * (.52 + i * .33)); x.stroke(); }
  x.lineWidth = L * .5; x.globalAlpha = .75; x.beginPath(); x.moveTo(-l * .35, -bas * 1.0); x.quadraticCurveTo(l * .4, -bas * 1.08, l * .86, -bas * .42); x.stroke(); x.restore();
}
function sourcil(x, o, s, e) {
  const d = [0, -.1, .25, .1, .4, -.35, -.3, .1][e] * o.l * .55, pen = [0, 0, .04, 0, .02, -.42, -.5, .38][e]; x.save(); x.translate(s * o.x, o.y + d); x.scale(s, 1);
    x.rotate((o.penche || 0) - pen * -1); x.fillStyle = o.c; x.beginPath();
  x.moveTo(-o.l, -o.e * .5); x.quadraticCurveTo(-o.l * .1, o.l * .34 + o.e, o.l * 1.05, -o.e * .3); x.quadraticCurveTo(0, o.l * .34 - o.e * .7, -o.l, -o.e * .9); x.closePath();
    x.fill(); x.lineWidth = o.e * .7; x.strokeStyle = o.c; x.lineJoin = 'round'; x.stroke(); x.restore();
}
function bouche(x, o, e) {
  const { l, encre = '#4a1f2c', ep = l * .1 } = o, ouvre = (w, h, h2 = 0, cr = .22) => {
    const bord = () => { x.beginPath(); x.moveTo(-w, h2); x.quadraticCurveTo(0, h2 - w * cr, w, h2); x.bezierCurveTo(w * .85, -h * 1.15, -w * .85, -h * 1.15, -w, h2);
      x.closePath(); }, fond = h2 * .25 - h * .86;
    bord(); x.fillStyle = o.dedans || '#7a1f34'; x.fill(); x.save(); x.clip(); x.fillStyle = '#f07f86'; x.beginPath();
      x.ellipse(0, fond, w * .6, (h2 - w * cr * .5 - fond) * .52, 0, 0, 7); x.fill();
    if (o.dents) { x.fillStyle = '#fff8ee'; x.beginPath(); x.moveTo(-w, h2); x.quadraticCurveTo(0, h2 - w * cr, w, h2); x.lineTo(w * .9, h2 - l * .16);
      x.quadraticCurveTo(0, h2 - w * cr - l * .24, -w * .9, h2 - l * .16); x.fill(); } x.restore(); bord(); x.lineWidth = ep; x.stroke(); };
  x.save(); x.translate(o.x || 0, o.y); x.strokeStyle = encre; x.lineCap = x.lineJoin = 'round'; x.lineWidth = ep;
  const H = o.h || 1; if (e === 2) ouvre(l * .72, l * .95 * H, l * .08); else if (e === 3) { x.beginPath(); x.ellipse(0, -l * .12, l * .3, l * .27, 0, 0, 7);
    x.fillStyle = o.dedans || '#7a1f34'; x.fill(); x.stroke(); } else if (e === 4) ouvre(l * 1.02, l * 1.15 * H, l * .25, .4); else if (e === 5) ouvre(l * .8, l * .78 * H, 0);
  else if (e === 6) { x.beginPath(); x.moveTo(-l * .75, -l * .12); x.quadraticCurveTo(-l * .4, l * .3, 0, 0); x.quadraticCurveTo(l * .4, -l * .3, l * .75, l * .08); x.stroke(); }
  else if (e === 7) { x.beginPath(); x.moveTo(-l * .5, -l * .22); x.quadraticCurveTo(0, l * .22, l * .5, -l * .22); x.stroke(); }
  else if (o.ouverte) { ouvre(l * .8, l * o.ouverte, l * .22, .62); for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * l * .72, l * .3);
    x.quadraticCurveTo(s * l * .86, l * .26, s * l * .9, l * .14); x.stroke(); } }
  else if (o.chat) { x.beginPath(); x.moveTo(-l, l * .16); x.quadraticCurveTo(-l * .55, -l * .42, 0, l * .06); x.quadraticCurveTo(l * .55, -l * .42, l, l * .16); x.stroke(); }
  else { x.beginPath(); x.moveTo(-l, l * .2); x.quadraticCurveTo(0, -l * (o.sourire ?? .4), l, l * .2); x.stroke();
    if (o.fossettes !== false) for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * l * .95, l * .32); x.lineTo(s * l * 1.08, l * .12); x.stroke(); } }
  x.restore();
}
// o = { fen, yeux, sourcils, bouche, joues, fond(x, e), dessus(x, e) } : le dessin est en unités de la tête, y vers le haut
export function visage(cle, o) {
  const [x0, x1, y0, y1] = o.fen, W = 448, H = Math.round(W * (y1 - y0) / (x1 - x0)), k = W / (x1 - x0), t = toile(cle, W * 4, H * 2, x => {
    for (let e = 0; e < 8; e++) {
      x.save(); x.beginPath(); x.rect((e % 4) * W + 2, (e >> 2) * H + 2, W - 4, H - 4); x.clip(); x.setTransform(k, 0, 0, -k, (e % 4) * W - x0 * k, (e >> 2) * H + y1 * k);
        o.fond?.(x, e);
      if (o.joues) for (const s of [-1, 1]) { const j = o.joues, r = j.r * (e === 4 ? 1.2 : 1), g = x.createRadialGradient(s * j.x, j.y, 0, s * j.x, j.y, r);
        g.addColorStop(0, j.c + '80'); g.addColorStop(.6, j.c + '56'); g.addColorStop(1, j.c + '00'); x.fillStyle = g; x.fillRect(s * j.x - r, j.y - r, r * 2, r * 2); }
      if (o.bouche) bouche(x, o.bouche, e); for (const s of [-1, 1]) { oeil(x, o.yeux, s, e); if (o.sourcils) sourcil(x, o.sourcils, s, e); } o.dessus?.(x, e); x.restore();
    }
  }).clone(); t.repeat.set(.25, .5); t.needsUpdate = true; return t;
}
export function expression(n, e) { const m = n.visage.material.map, i = EXPR[e]; m.offset.set((i % 4) * .25, i < 4 ? .5 : 0); }

// ---------------------------------------------------------------- animation
// interpolation douce entre des clés [instant, valeur]
export const cles = (x, L) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length;
  i++) if (x < L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * lisse(L[i - 1][0], L[i][0], x); return L.at(-1)[1]; };
export const noms = g => g.userData.n ??= (() => { const l = {}; g.traverse(o => { if (o.name) l[o.name] = o; }); return l; })();
// poids de chaque état, adoucis d'une image à l'autre pour éviter les sauts ; a = élan puis coup (1 à l'impact)
export function humeur(g, t, te, etat) {
  const w = g.userData.w, dt = w ? max(0, min(.1, t - w.t)) : 9, s = g.userData.w = w || { m: 0, c: 0, p: 0, j: 0, v: 0, h: 0, a: 0, e: 0 }, vers = (k, but,
    r = 9) => { s[k] += (but - s[k]) * (1 - exp(-dt * r)); };
  s.t = t; vers('m', etat === 'marche' ? 1 : 0); vers('c', etat === 'charge' ? 1 : 0); vers('p', etat === 'parle' ? 1 : 0);
    vers('j', etat === 'joie' || etat === 'pouvoir' ? 1 : 0);
  if (etat === 'vaincu') s.v = max(min(s.v, .999) * (te > 1.4 ? 1 : 0), cles(te, [[0, 0], [.5, .35], [1.15, 1.04], [1.4, 1]])); else vers('v', 0, 5);
  if (etat === 'attaque') { s.a = cles(te, [[0, 0], [.24, -.55], [.45, 1], [.56, .92], [.9, 0]]); s.e = cles(te, [[0, 0], [.2, 1], [.7, 1], [.9, 0]]);
    } else { vers('a', 0, 16); vers('e', 0, 16); }
  if (etat === 'touche') s.h = cles(te, [[0, 0], [.1, 1], [.3, .55], [.6, 0]]); else vers('h', 0, 16);
  const bat = (t + (g.id % 7) * .53) % 3.9; // clignement propre à chacun
  s.expr = etat === 'vaincu' ? (te < .3 ? 'douleur' : 'vaincu')
    : etat === 'touche' ? 'douleur' : etat === 'attaque' || etat === 'charge' ? 'volonte' : etat === 'joie' || etat === 'pouvoir' ? 'joie'
    : etat === 'parle' && sin(t * 2.3) > -.8 ? ['parle', 'murmure', 'calme', 'parle',
      'murmure'][floor(t * 7.5 + 2 * sin(t * 3)) % 5 + 0] || 'parle' : bat < .13 ? 'cligne' : 'calme';
  return s;
}

// ---------------------------------------------------------------- Tambora
const CREME = C(0xfff0d2), OR = C(0xf0b03c), ORC = C(0xffd77a), CORAIL = C(0xf2644a), CORAILF = C(0xc63f3c), OCRE = C(0xe8a13a), TURQ = C(0x35b5ab), TURQF = C(0x1d7f88),
  TURQC = C(0x86e0cf);
function tambora(g, st) {
  const z = grp(g, 'tout'), ech = [0, .88, 1.0, 1.12][st]; g.scale.setScalar(ech);
  const co = grp(z, 'corps', [0, .5, 0]), ca = grp(co, 'caisse', [0, .1, -.08], [.13, 0, 0]);
  // ventre sous la caisse, puis marge d'écailles comme le bord d'une carapace
  const ventre = corps([[0, 0, -.55, .3, .2, TURQF], [0, 0, -.3, .55, .3, TURQ], [0, -.02, .15, .57, .32, TURQ], [0, .02, .5, .36, .27, TURQ]], { K: 24 }), marge = [];
  for (let i = 0; i < 16; i++) { const a = (i + .5) / 16 * D, x = sin(a), y = cos(a), c = i % 2 ? CORAIL : OCRE;
    marge.push(meche([[x * .5, .06, y * .5], [x * .7, .04, y * .7], [x * .86, -.07, y * .86], [x * .93, -.17, y * .93]], .165, .05, c, mixe(c, CORAILF, .25),
    { dehors: [x * .4, 1, y * .4], profil: t => .75 + .25 * sin(t * PI) - (t > .75 ? pow((t - .75) / .25, 2) * .72 : 0), K: 10, N: 10 })); }
  // caisse bombée : frise de triangles et pastilles peintes entre deux galons
  const R = v => .575 + .1 * sin(v * PI * .92 + .1), dents = (u, v) => { const f = abs((u * 14) % 1 - .5) * 2, k = (v - .2) / .6;
    return k < 0 || k > 1 ? 0 : .5 + (1 - abs(k - .5) * 2 - f * .95) * 1.6; };
  const caisse = grille(112, 30, (u, v) => { const a = u * D, r = R(v); return [sin(a) * r, .02 + v * .6, cos(a) * r]; }, { coul: (u, v) => mixe(CORAILF, CORAIL, .35 + v),
    lis: (u, v) => { const d = dents(u, v), galon = abs(v - .1) < .045 || abs(v - .9) < .045;
    return galon ? [CREME, 1] : [abs(v - .5) < .1 && abs((u * 14) % 1 - .5) < .17 ? ORC : TURQ, d]; } });
  // laçage en V, tendeurs, cercles
  const lac = []; for (let i = 0; i < 28; i++) { const a = i / 28 * D, b = (i + 1) / 28 * D, h = i % 2 ? .62 : 0, k = i % 2 ? 0 : .62;
    lac.push(fil([[sin(a) * .63, h, cos(a) * .63], [sin((a + b) / 2) * .705, .31, cos((a + b) / 2) * .705], [sin(b) * .63, k, cos(b) * .63]], .014, CREME, 6)); }
  const peau = grille(64, 14, (u, v) => { const a = u * D, r = v * .6; return [sin(a) * r, .655 + .035 * (1 - v * v), cos(a) * r]; },
    { coul: (u, v) => mixe(C(0xfff4dc), C(0xf0cf9c), v * v), lis: (u, v) => { const s = .42 + .16 * abs(((u * 12) % 1) - .5) * 2;
    return v < .2 ? [CORAIL, .5 + (.17 - v) * 9] : [v > .7 ? TURQ : OCRE, v > .7 ? .5 + (.035 - abs(v - .82)) * 14 : .5 + (s - v) * 7]; } });
  mailles(co, { tissu: [ventre] });
  mailles(ca, { tissu: [marge, caisse, lac], metal: [tore(.625, .042, [0, .64, 0], OR, [PI / 2, 0, 0], D, 56), tore(.62, .04, [0, 0, 0], OR, [PI / 2, 0, 0], D, 56)] });
  mailles(grp(ca, 'peau'), { tissu: [peau] });
  // pattes d'éléphant miniature, ongles et bracelets
  for (const [x, y, n] of [[.36, .38, 'pAG'], [-.36, .38, 'pAD'], [.38, -.42, 'pRG'], [-.38, -.42, 'pRD']]) {
    const s = Math.sign(x), p = grp(z, n, [x, .46, y]);
    mailles(p, { tissu: [corps([[0, .1, 0, .15, .17, TURQ], [s * .05, -.12, .01, .175, .18, TURQ], [s * .06, -.32, .03, .165, .17, TURQ], [s * .06, -.41, .05, .195, .21,
      TURQC]], { bouts: .3, lis: (u, v) => [OCRE, .5 + (.055 - abs(v - .62)) * 18] }), [-1, 0,
      1].map(k => boule([.055, .05, .05], [s * .06 + k * .105, -.41, .245 - abs(k) * .045], CREME, [0, k * .4, 0], 12))] });
  }
  // tête : grosse bouille ronde au museau large, casque d'écailles, oreilles de tatou
  const f = (x, y, zz) => { const av = max(0, zz), X = abs(x), m = bosse(x, y, 0, -.34, .62, .34) * av, j = bosse(X, y, .72, -.3, .4, .34);
    return [x * .44 * (1 + .1 * j), y * .37 * (1 - .06 * av) - .02 * m, zz * .37 + .13 * m + .035 * av * bosse(X, y, .43, .12, .26, .3) - .03 * av * bosse(x, y, 0, .2, .13,
    .3)]; };
  const te = grp(co, 'tete', [0, .4, .72]), cr = crane(f, { coul: (x, y) => mixe(TURQ, TURQC, lisse(-.1, -.75, y) * .9 + .15), lis: (x, y, zz) => [TURQC,
    zz > 0 ? .5 + (1 - pow(x / .62, 2) - pow((y + .42) / .34, 2)) * 1.4 : 0] });
  const vis = visage('tambora', { fen: [-.4, .4, -.34, .3], yeux: { x: .182, y: .055, l: .108, h: .138, iris: ['#a2420f', '#ffb52e', '#ffe07a'], cils: 2, rond: .62,
    penche: .04, encre: '#1c2440', ri: .82, ovale: .84 },
    sourcils: { x: .19, y: .222, l: .062, e: .016, c: '#17606c', penche: .1 }, bouche: { y: -.105, l: .15, ep: .012, encre: '#17324a', ouverte: .6, h: .62 }, joues: { x: .315,
      y: -.07, r: .07, c: '#ff8a6a' },
    dessus: x => { x.fillStyle = '#17606c'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .032, -.055, .011, .008, s * .5, 0, 7); x.fill(); } } });
  const casque = calotte(f, a => .42 + .26 * cos(a) * (cos(a) > 0 ? 1 : 2.2) - .03 * cos(a * 6), .045, { coul: (a, v) => mixe(CORAIL, CORAILF, v * .5),
    lis: (a, v) => [OCRE, max(.5 + (.05 - abs((v * 3.2) % 1 - .92)) * 9, .5 + (v - .9) * 16)], relief: (a, v) => .022 * ((v * 3.2) % 1), N: 26 });
  const oreilles = [-1, 1].flatMap(s => [meche([[s * .3, .2, -.08], [s * .43, .36, -.1], [s * .52, .52, -.08], [s * .53, .66, -.02]], .115, .035, TURQ, TURQF,
    { dehors: [s * .3, .1, -1], profil: FEUILLE, creux: .18, K: 12 }), meche([[s * .315, .24, -.055], [s * .43, .38, -.075], [s * .51, .52, -.055], [s * .52, .61, -.01]], .068,
    .02, CORAIL, C(0xff9c80), { dehors: [s * .3, .1, -1], profil: FEUILLE, creux: .18, K: 10 })]);
  const cou = corps([[0, -.06, -.34, .22, .22, TURQF], [0, -.02, -.1, .24, .24, TURQ]], { ref: [1, 0, 0] });
  mailles(te, { tissu: [cr, casque, oreilles, cou] }); te.add(calque(cr, [-.4, .4, -.34, .3], vis, { nom: 'visage' }));
  // queue : anneaux de tatou, mailloche de feutre au bout, recourbée au-dessus de la peau
  let q = grp(co, 'q0', [0, .1, -.6]); const seg = [[.17, .15], [.145, .125], [.12, .1]],
    anneau = c => ({ lis: (u, v) => [c, .5 + (.13 - abs((v * 2) % 1 - .5)) * 7], K: 14, bouts: .9 });
  for (let i = 0; i < 3; i++) { const L = [.42, .42, .34][i]; mailles(q,
    { tissu: [corps([[0, 0, 0, seg[i][0], seg[i][0], CORAIL], [0, L / 2, 0, (seg[i][0] + seg[i][1]) / 2, (seg[i][0] + seg[i][1]) / 2, CORAIL], [0, L, 0, seg[i][1], seg[i][1],
    CORAIL]], anneau(OCRE))] }); q = grp(q, 'q' + (i + 1), [0, L, 0]); }
  const mail = [boule([.2, .18, .2], [0, .13, 0], C(0xfff0d8), null, 24), tore(.17, .024, [0, .07, 0], TURQ, [PI / 2, 0, 0], D, 24)],
    mm = [tore(.115, .03, [0, -.02, 0], OR, [PI / 2, 0, 0], D, 24)];
  if (st > 1) { // petits tambourins aux flancs, pompons, plumet
    for (const s of [-1, 1]) { const b = grp(co, s > 0 ? 'bongoG' : 'bongoD', [s * .78, .2, -.05], [0, 0, -s * .3]);
      mailles(b, { tissu: [corps([[0, -.17, 0, .13, .13, TURQF], [0, 0, 0, .175, .175, TURQ], [0, .16, 0, .17, .17, TURQ]], { bouts: 0,
      lis: (u, v) => [ORC, .5 + (.32 - abs((u * 8) % 1 - .5) - abs(v - .5)) * 4] }), boule([.165, .03, .165], [0, .16, 0], CREME)],
      metal: [tore(.172, .024, [0, .155, 0], OR, [PI / 2, 0, 0], D, 28), tore(.13, .022, [0, -.17, 0], OR, [PI / 2, 0, 0], D, 24)] }); }
    mm.push([0, 1, 2, 3, 4].map(i => { const a = i / 5 * D; return boule(.032, [sin(a) * .2, .1, cos(a) * .2], ORC, null, 10); }));
    mailles(te, { tissu: [-1, 0, 1].map(k => meche([[k * .05, .4, .05], [k * .13, .56, .02], [k * .22, .7 - abs(k) * .06, -.06], [k * .27, .78 - abs(k) * .12, -.18]], .062,
      .02, k ? TURQ : ORC, k ? TURQC : CORAIL, { dehors: [0, .3, 1] })), metal: [tore(.075, .022, [0, .41, .06], OR, [PI / 2 - .2, 0, 0], D, 20)] });
  }
  if (st > 2) { // second étage, soleil d'or derrière la queue, rubans de fête
    mailles(ca, { tissu: [grille(64, 10, (u, v) => { const a = u * D, r = .4 + .035 * sin(v * PI); return [sin(a) * r, .66 + v * .2, cos(a) * r]; }, { coul: TURQF,
      lis: (u, v) => [ORC, .5 + (.42 - abs((u * 16) % 1 - .5) - abs(v - .5)) * 4] })], metal: [tore(.41, .03, [0, .86, 0], OR, [PI / 2, 0, 0], D, 48)] });
    ca.getObjectByName('peau').position.y = .215; ca.getObjectByName('peau').scale.set(.67, 1, .67);
    mailles(grp(co, 'soleil', [0, .82, -.66], [-.22, 0, 0]), { metal: [tore(.47, .035, [0, .1, 0], OR), Array.from({ length: 15 },
      (_, i) => { const a = -.75 + i / 14 * (PI + 1.5), r = .52; const c = cos(a), d = sin(a), L = i % 2 ? .15 : .25;
      return meche([[c * r, .1 + d * r, 0], [c * (r + L * .5) - d * .04, .1 + d * (r + L * .5) + c * .04, 0], [c * (r + L), .1 + d * (r + L), 0]], i % 2 ? .05 : .075, .025,
      i % 2 ? CORAIL : OR, ORC, { K: 8, N: 8 }); })] });
    mailles(co, { tissu: [-1, 1].flatMap(s => [ruban([[s * .6, .6, -.4], [s * .95, .7, -.75], [s * 1.0, .4, -1.05], [s * 1.25, .3, -1.35]], .2, CORAIL, OCRE, s),
      ruban([[s * .55, .6, -.5], [s * .75, .85, -.85], [s * .8, .7, -1.2]], .15, TURQ, TURQC, s + 2)]) });
  }
  mailles(q, { tissu: mail, metal: [mm] });
}
function animTambora(n, t, s, e) {
  const pas = t * 8.5, m = s.m, r = sin(t * 2.2), b = abs(sin(pas)), saut = max(0, s.a < 0 ? -s.a * .5 : 0) + s.j * abs(sin(t * 6)) * .22;
  n.tout.position.set(0, saut * .55 + m * b * .06, s.a * .55 - s.h * .3);
    n.tout.rotation.set(s.a * .16 - s.h * .2, m * sin(pas) * .07 + s.j * sin(t * 6) * .12, s.c * sin(t * 40) * .012 + m * sin(pas) * .05);
  n.corps.position.y = .5 + r * .012 - s.v * .27 - max(0, s.a) * .1; n.corps.scale.set(1 + r * .008 + max(0, s.a) * .05, 1 - r * .01 - max(0, s.a) * .06, 1);
  n.tete.position.set(0, .4 - s.v * .16 + r * .012, .72 - s.h * .12 - s.c * .08);
    n.tete.rotation.set(-.04 + r * .03 + s.v * .42 + s.c * .22 - s.a * .12 - s.h * .3, sin(t * .8) * .16 * (1 - s.v) + s.h * .35,
    sin(t * 1.1) * .06 + s.v * .22 + s.p * sin(t * 5) * .06 + s.j * sin(t * 6) * .15);
  for (const [k, p, x] of [['pAG', 0, 1], ['pRD', 0, -1], ['pAD', PI, -1], ['pRG', PI, 1]]) { const av = k[1] === 'A';
    n[k].rotation.x = m * sin(pas + p) * .5 + (av ? -.75 : .3) * max(0, -s.a) * 1.4 - s.v * (av ? 1.05 : -1.0); n[k].rotation.z = x * s.v * .5;
    n[k].position.y = .46 - s.v * .1 + m * max(0, cos(pas + p)) * .05; }
  // la mailloche bat la mesure au repos et s'abat sur la peau à l'impact
  const bat = pow(max(0, sin(t * PI)), 8) * (1 - s.v) * (1 - s.e), arme = max(0, -s.a) + s.c * .5, frappe = max(0, s.a) + bat * .55;
  n.q0.rotation.set(-.62 - arme * .5 + frappe * .25 - s.v * 1.1, 0, sin(t * 1.3) * .08);
    n.q1.rotation.set(.42 - arme * .4 + frappe * .35 - s.v * .3, 0, sin(t * 1.3 - .5) * .1);
    n.q2.rotation.set(.75 - arme * .5 + frappe * .42 - s.v * .5, 0, sin(t * 1.3 - 1) * .12 + s.c * sin(t * 30) * .06); n.q3.rotation.x = .45 + frappe * .3 + s.v * .2;
  const pe = n.peau; pe.userData.y ??= pe.position.y; pe.position.y = pe.userData.y - .03 * max(0, s.a) * abs(sin(e * 40)) - bat * .012;
  if (n.bongoG) { n.bongoG.rotation.z = -.3 + sin(t * 2.2 + 1) * .05 - m * b * .1; n.bongoD.rotation.z = .3 - sin(t * 2.2 + 1) * .05 + m * b * .1;
    } if (n.soleil) n.soleil.rotation.z = sin(t * .5) * .12;
}

// ---------------------------------------------------------------- Violyn
const BORD = C(0x93263f), BORDF = C(0x5e1a3c), PRUNE = C(0x3a1d52), VIOLET = C(0x7a4bb0), LILAS = C(0xd9b8ee), LAIT = C(0xffeedd), AMBRE = C(0xd9822e), EBENE = C(0x2a1830);
// aile de papillon peinte : cellules, nervures d'or, ocelle en forme d'œil ; attache en bas à gauche de la toile
const peindreAile = (bas, luxe) => (x, W) => {
  const k = W / 512; x.scale(k, k); const forme = () => { x.beginPath(); x.moveTo(8, bas ? 60 : 440);
    if (bas) { x.bezierCurveTo(150, -20, 400, 0, 440, 130); x.bezierCurveTo(470, 240, 400, 290, 330, 330);
      x.bezierCurveTo(330, 400, luxe ? 420 : 340, 440, luxe ? 430 : 330, luxe ? 505 : 460); x.bezierCurveTo(300, 480, 220, 420, 215, 340);
      x.bezierCurveTo(130, 300, 60, 200, 8, 60); }
    else { x.bezierCurveTo(60, 230, 230, 20, 470, 8); x.bezierCurveTo(520, 60, 500, 130, 460, 190); x.bezierCurveTo(500, 260, 460, 340, 400, 370);
      x.bezierCurveTo(330, 480, 130, 500, 8, 440); } x.closePath(); };
  forme(); x.fillStyle = '#5a2470'; x.fill(); x.save(); x.clip(); const O = [12, bas ? 62 : 438], g = x.createRadialGradient(...O, 30, ...O, 520); g.addColorStop(0, '#ffcf6a');
    g.addColorStop(.25, '#f9784e'); g.addColorStop(.5, '#d83a86'); g.addColorStop(.78, '#7a45d6'); g.addColorStop(1, '#35b4d8');
  const N = bas ? 6 : 8, a0 = bas ? 1.35 : -1.12, a1 = bas ? -.12 : .06; x.fillStyle = g;
  for (let i = 0; i < N; i++) { const a = a0 + (a1 - a0) * i / N, b = a0 + (a1 - a0) * (i + 1) / N, d = .009, R = (bas ? 392 : 482) * (1 - .06 * (i % 2)), m = (a + b) / 2;
    x.beginPath(); x.moveTo(O[0] + cos(m) * 60, O[1] + sin(m) * 60); x.lineTo(O[0] + cos(a + d * Math.sign(b - a)) * R * .9, O[1] + sin(a + d * Math.sign(b - a)) * R * .9);
    x.quadraticCurveTo(O[0] + cos(m) * R * 1.1, O[1] + sin(m) * R * 1.1, O[0] + cos(b - d * Math.sign(b - a)) * R * .9, O[1] + sin(b - d * Math.sign(b - a)) * R * .9);
    x.closePath(); x.fill(); }
  for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, R = bas ? 405 : 495; x.fillStyle = '#ffe6b0'; for (const r of [.98, .9]) { x.beginPath();
    x.arc(O[0] + cos(a + .06) * R * r, O[1] + sin(a + .06) * R * r, r > .95 ? 8 : 5, 0, 7); x.fill(); } }
  // ocelle : un regard peint
  const [cx, cy, r] = bas ? [270, 150, 46] : [325, 205, 62]; for (const [q, c] of [[1.25, '#ffd27a'], [1.1, '#35164a'], [.92, '#fff2d8'], [.72, '#38b7c9'], [.42,
    '#1d0f2c']]) { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, r * q, r * q * .78, -.5, 0, 7); x.fill(); } x.fillStyle = '#fff'; x.beginPath();
    x.arc(cx + r * .2, cy - r * .25, r * .14, 0, 7); x.fill();
  x.restore(); forme(); x.lineWidth = 9; x.lineJoin = 'round'; x.strokeStyle = '#e8b04a'; x.save(); x.clip(); x.stroke(); x.restore();
};
function matiereAile(bas, luxe) {
  const tex = toile(`aile${bas ? 'B' : 'H'}${luxe ? 2 : 1}`, 512, 512, peindreAile(bas, luxe)),
    m = new T.MeshStandardMaterial({ map: tex, alphaTest: .5, side: T.DoubleSide, roughness: .4, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .16 });
  m.onBeforeCompile = s => { s.uniforms.tps = temps; s.fragmentShader = s.fragmentShader.replace('#include <common>',
    '#include <common>\nuniform float tps;') // reflets irisés selon l'angle de vue
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fa=abs(dot(normalize(vViewPosition),normal));' +
      'vec3 iris=.55+.45*cos(6.283*(vec3(0.,.33,.67)+fa*1.5+vMapUv.x*.7-vMapUv.y*.5+tps*.06));float cl=smoothstep(.05,.3,dot(diffuseColor.rgb,vec3(.33)));' +
      'diffuseColor.rgb=mix(diffuseColor.rgb,iris*.8,.26*cl);totalEmissiveRadiance+=iris*.05*cl;'); };
  return m;
}
const aile = (parent, nom, s, bas, t, luxe, p, r) => { const g = new T.PlaneGeometry(1, 1, 10, 10); g.translate(.48, bas ? -.38 : .36, 0); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i); P.setXYZ(i, x * s * t, y * t, (-.18 * x * x - .08 * sin(y * 4)) * t); }
  g.computeVertexNormals(); const o = grp(parent, nom, p, r), m = new T.Mesh(g, matiereAile(bas, luxe)); m.castShadow = true; m.userData.sansTrait = true; o.add(m); return o; };
const spirale = (cx, cy, z, r, s, tours = 1.6, a0 = PI) => Array.from({ length: 14 }, (_, i) => { const a = a0 - s * i / 13 * tours * D, R = r * (1 - i / 13 * .82);
  return [cx + cos(a) * R, cy + sin(a) * R, z]; });
// table du violon : vernis ambré, filet, ouïes
const violon = (x, W, H) => {
  const k = W / .54; x.setTransform(k, 0, 0, -k, W / 2, H - .1 * k);
    const demi = s => [[0, -.055], [.13, -.055, .235, 0, .23, .1], [.226, .16, .19, .19, .165, .195], [.17, .215, .115, .25, .115, .3], [.115, .35, .15, .385, .15, .4], [.175,
    .405, .195, .44, .19, .49], [.185, .57, .1, .6, 0, .6]].map(a => a.map((v, i) => i % 2 ? v : v * s));
  const contourV = e => { x.beginPath(); for (const s of [1, -1]) { const L = demi(s * e); if (s > 0) { x.moveTo(...L[0]); for (const c of L.slice(1)) x.bezierCurveTo(...c);
    } else { for (let i = L.length - 1; i > 0; i--) { const c = L[i], a = L[i - 1]; x.bezierCurveTo(c[2], c[3], c[0], c[1], a.at(-2), a.at(-1)); } } } x.closePath(); };
  contourV(1); const g = x.createRadialGradient(0, .26, .02, 0, .26, .36); g.addColorStop(0, '#ffc267'); g.addColorStop(.55, '#ea9238'); g.addColorStop(1, '#b4521f');
    x.fillStyle = g; x.fill(); x.strokeStyle = '#4a1430'; x.lineWidth = .012; x.stroke(); contourV(.88); x.strokeStyle = '#6b2a1e'; x.lineWidth = .006; x.stroke();
  x.strokeStyle = '#3a1226'; x.fillStyle = '#3a1226'; x.lineCap = 'round'; for (const s of [-1, 1]) { x.lineWidth = .013; x.beginPath(); x.moveTo(s * .062, .3);
    x.bezierCurveTo(s * .04, .345, s * .1, .33, s * .092, .235); x.bezierCurveTo(s * .085, .14, s * .15, .12, s * .125, .17); x.stroke();
    for (const [a, b] of [[.066, .298], [.123, .168]]) { x.beginPath(); x.arc(s * a, b, .0135, 0, 7); x.fill(); } }
};
function violyn(g, st) {
  const z = grp(g, 'tout'), co = grp(z, 'corps', [0, .6, 0]); g.scale.setScalar([0, .84, .93, 1.02][st]);
  const tronc = corps([[0, -.09, -.01, .11, .1, BORDF], [0, .0, 0, .225, .165, BORD], [0, .1, 0, .268, .19, BORD], [0, .22, .01, .19, .16, BORD], [0, .31, .015, .145, .135,
    BORD], [0, .41, .01, .19, .15, BORD], [0, .51, 0, .228, .155, BORD], [0, .62, -.01, .15, .12, BORD], [0, .74, 0, .085, .085, BORD], [0, .86, .02, .08, .08, BORD]], { K: 40,
    pas: 5 });
  const collier = Array.from({ length: 13 }, (_, i) => { const a = (i - 6) / 13 * D, r = .1;
    return meche([[sin(a) * r, .73, cos(a) * r], [sin(a) * .19, .67, cos(a) * .17], [sin(a) * .235, .55 + .03 * (i % 2), cos(a) * .2]], .062, .022, LILAS, LAIT,
    { dehors: [sin(a), .3, cos(a)] }); });
  mailles(co, { tissu: [tronc, collier], metal: [[-1.5, -.5, .5, 1.5].map(i => fil([[i * .014, .56, .19], [i * .02, .3, .2], [i * .026, .185, .235], [i * .014, .05, .205]],
    .0032, ORC, 12))], peau: [boite([.12, .045, .02], .008, [0, .175, .205], C(0xffe2ae)), boite([.062, .2, .02], .008, [0, .48, .168], EBENE, [-.06, 0, 0]),
    meche([[0, .13, .195], [0, .06, .2], [0, -.03, .175]], .04, .012, EBENE, EBENE, { profil: t => 1 - .5 * t })] });
  co.add(calque(tronc, [-.27, .27, -.1, .62], toile('violon', 512, 683, violon), { eclat: .12, ec: .003, nz: .02 }));
  // tête
  const f = (x, y, zz) => { const av = max(0, zz), X = abs(x), m = bosse(x, y, 0, -.34, .27, .3) * av;
    return [x * (.285 + .05 * bosse(X, y, .8, -.32, .35, .3)) * (1 - .22 * lisse(-.35, -1, y)), y * .24 + .01 * m, zz * .245 + .2 * m + .02 * av * bosse(X, y, .45, .15, .25,
    .25) - .025 * av * bosse(X, y, .42, -.12, .2, .15)]; };
  const te = grp(co, 'tete', [0, 1.0, .04]), cr = crane(f, { coul: (x, y) => mixe(BORD, BORDF, lisse(.2, .95, y)), lis: (x, y, zz) => { const X = abs(x);
    return [LAIT, .5 + (-.1 - y + .3 * X - .42 * exp(-pow(X / .17, 2)) - (zz < 0 ? .5 : 0)) * 3]; }, K: 64, N: 46 });
  te.scale.setScalar(1.24); const nez = f(0, -.2, .98), vis = visage('violyn', { fen: [-.26, .26, -.23, .2],
    yeux: { x: .128, y: .02, l: .08, h: .088, iris: ['#4a1f8a', '#b06cf0', '#ffc76a'], cils: 2, rond: .56, penche: .2, encre: '#2a1030', lourd: .45, ri: .84, ovale: .86,
    fente: .42, trait: 1.15 }, sourcils: { x: .125, y: .125, l: .032, e: .011, c: '#ffd98a', penche: .25 },
    bouche: { y: -.118, l: .07, ep: .009, encre: '#4a1430', chat: 1, h: .8 }, joues: { x: .2, y: -.07, r: .042, c: '#ff7f9a' } });
  const touffes = [-1, 1].flatMap(s => [[.0, .2, .34, .06], [-.06, .19, .33, -.1], [-.12, .16, .26,
    -.2]].map(([y, x, X, Y]) => meche([[s * x, y, .06], [s * (x + X) / 2 * 1.1, (y + Y) / 2 - .03, .05], [s * X, Y, 0]], .062, .025, LAIT, C(0xf3d7e8), { dehors: [0, .2, 1] })));
  const ors = [], oreille = (s, n) => { const o = grp(te, n, [s * .15, .15, -.04]);
    mailles(o, { tissu: [meche([[0, -.04, 0], [s * .05, .13, 0], [s * .11, .3, -.02], [s * .14, .46, -.06]], .12, .035, BORD, PRUNE, { dehors: [-s * .25, 0, -1],
    profil: t => pow(sin(PI * pow(min(1, t * .9 + .1), .8)), .75), creux: .3, K: 12 }), meche([[0, .0, .05], [s * .05, .14, .05], [s * .1, .28, .035], [s * .132, .4, -.005]],
    .078, .022, C(0xf2a0b8), VIOLET, { dehors: [-s * .25, 0, -1], profil: t => pow(sin(PI * pow(min(1, t * .9 + .1), .8)), .75), creux: .3, K: 10 }),
    cyl(.012, .012, .07, [s * .155, .1, .02], OR, [0, 0, PI / 2], 8), boule([.032, .024, .014], [s * .2, .1, .02], OR, null, 10)] }); };
  oreille(1, 'orG'); oreille(-1, 'orD');
  // bijou du front, antennes en volutes
  const bijou = plaque(etoile(4, .05, .02), .014, ORC, [0, .13, .215], [-.55, 0, 0]);
  for (const s of [-1, 1]) ors.push(fil([[s * .05, .2, .12], [s * .09, .36, .2], [s * .16, .48, .24], ...spirale(s * .225, .5, .25, .055, s, 1.3, s > 0 ? PI : 0)], .0085, ORC,
    50));
  // houppe : trois longues mèches balayées d'un côté, une courte de l'autre, crinière sur la nuque
  const houppe = [[[-.03, .23, -.02], [.05, .275, .12], [.15, .22, .18], [.215, .1, .17]], [[-.04, .23, -.02], [.0, .285, .12], [.09, .245, .205], [.165, .165, .215]],
    [[0, .22, -.03], [-.08, .275, .08], [-.17, .22, .13], [-.225, .11, .13]], [[0, .22, -.04], [-.05, .27, .11], [-.1, .235, .19], [-.17, .185, .195]]];
  const meches = [houppe.map((P, i) => meche(P, .05, .022, i % 2 ? VIOLET : BORDF, i % 2 ? PRUNE : PRUNE, { dehors: [0, .6, 1] })), [-1,
    1].map(s => meche([[0, .22, -.02], [s * .08, .2, -.2], [s * .1, .02, -.27], [s * .13, -.12, -.24]], .1, .04, BORDF, PRUNE, { dehors: [0, .3, -1] }))];
  mailles(te, { tissu: [cr, touffes, meches, bijou], metal: ors, peau: [boule([.028, .019, .02], [nez[0], nez[1] + .012, nez[2]], C(0x2a1030), null, 12)] });
    te.add(calque(cr, [-.26, .26, -.23, .2], vis, { nom: 'visage', nz: .03 }));
  // bras gantés de violet, jambes fines de renard
  for (const s of [-1, 1]) {
    const L = s > 0 ? 'G' : 'D', b = grp(co, 'bras' + L, [s * .195, .55, 0]);
      mailles(b, { tissu: [corps([[0, .01, 0, .07, .075, BORD], [s * .02, -.1, 0, .062, .065, BORD], [s * .02, -.22, 0, .045, .048, BORDF]], { K: 14 })] });
    const a = grp(b, 'av' + L, [s * .02, -.22, 0]); mailles(a,
      { tissu: [corps([[0, 0, 0, .048, .048, PRUNE], [0, -.1, 0, .05, .05, PRUNE], [0, -.2, 0, .036, .036, PRUNE]], { K: 14 }), boule([.05, .055, .042], [0, -.24, 0], PRUNE,
      null, 14), [-1, 0, 1].map(k => meche([[k * .026, -.26, .005], [k * .032, -.31, .015], [k * .03, -.345, .03]], .019, .019, PRUNE, VIOLET, { profil: t => 1 - .4 * t * t,
      K: 7, N: 6 })), meche([[-s * .035, -.22, .02], [-s * .06, -.26, .04], [-s * .055, -.295, .055]], .018, .018, PRUNE, VIOLET, { profil: t => 1 - .4 * t * t, K: 7, N: 6 }),
      tore(.053, .011, [0, -.05, 0], OR, [PI / 2, 0, 0], D, 18)] });
    const j = grp(z, 'jambe' + L, [s * .125, .6, 0]); j.scale.set(1, .835, 1);
      mailles(j, { tissu: [corps([[0, .06, 0, .1, .12, BORD], [s * .02, -.08, .02, .115, .145, BORD], [s * .02, -.24, .04, .07, .085, BORD], [s * .02, -.38, -.06, .036, .045,
      PRUNE], [s * .02, -.52, -.06, .033, .038, PRUNE], [s * .02, -.64, -.01, .05, .06, PRUNE]], { K: 16 }), boule([.068, .052, .115], [s * .025, -.668, .045], PRUNE, null,
      16), [-1, 0, 1].map(k => boule([.022, .02, .03], [s * .025 + k * .034, -.69, .14 - abs(k) * .014], VIOLET, null, 8)), tore(.05, .011, [s * .02, -.45, -.052], OR,
      [PI / 2, 0, 0], D, 18)] });
  }
  // ailes d'illusion
  const T1 = [0, .92, 1.06, 1.18][st]; for (const s of [-1, 1]) { const L = s > 0 ? 'G' : 'D', a = grp(co, 'aile' + L, [s * .05, .46, -.17]);
    aile(a, 'haut', s, false, T1, st > 1, [0, .02, 0], [0, 0, s * .12]); aile(a, 'bas', s, true, T1 * .84, st > 1, [0, .03, -.03], [0, 0, 0]);
    if (st > 2) aile(a, 'mi', s, true, T1 * .8, true, [0, .02, -.06], [0, 0, s * .62]); }
  // queue touffue prolongée en archet : baguette, mèche de crin, hausse
  const q0 = grp(co, 'q0', [0, .02, -.14]); mailles(q0, { tissu: [corps([[0, 0, 0, .05, .05, BORD], [0, .12, 0, .085, .085, BORD], [0, .3, 0, .12, .12, BORD], [0, .4, 0, .12,
    .12, BORD]], { K: 14 })] });
  const q1 = grp(q0, 'q1', [0, .38, 0]); mailles(q1, { tissu: [corps([[0, 0, 0, .12, .12, BORD], [0, .14, 0, .125, .125, BORD], [0, .3, 0, .09, .09, LAIT], [0, .42, 0, .035,
    .035, LAIT]], { K: 14 }), [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * D;
    return meche([[sin(a) * .08, .14, cos(a) * .08], [sin(a) * .13, .3, cos(a) * .13], [sin(a) * .1, .46, cos(a) * .1]], .055, .025, BORD, LAIT,
    { dehors: [sin(a), 0, cos(a)] }); })] });
  const q2 = grp(q1, 'q2', [0, .36, 0]), Lq = [0, 1.0, 1.12, 1.24][st];
    mailles(q2, { peau: [fil([[0, -.05, 0], [0, Lq * .3, -.05], [0, Lq * .65, -.05], [0, Lq * .94, .01], [0, Lq, .07]], .019, BORDF, 26), boite([.028, .1, .075], .01,
    [0, .1, .025], EBENE), corps([[0, .1, .075, .02, .012, LAIT], [0, Lq * .5, .085, .02, .012, LAIT], [0, Lq * .97, .07, .016, .01, LAIT]], { K: 8, bouts: 0 })],
    metal: [cyl(.02, .02, .05, [0, .02, 0], OR, null, 10), boule(.02, [0, Lq, .07], OR, null, 10), boule([.032, .014, .014], [0, .1, .03], ORC, null, 10)] });
  if (st > 1) { // demi-masque vénitien sur le côté du front, sautoir
    const lo = new T.Shape; lo.moveTo(0, -.02); lo.bezierCurveTo(.05, -.09, .15, -.08, .17, .0); lo.bezierCurveTo(.19, .06, .24, .1, .22, .12);
      lo.bezierCurveTo(.12, .1, .06, .1, 0, .06); for (const [a, b] of [[-1, 0]]) { lo.bezierCurveTo(-.06, .1, -.12, .1, -.22, .12);
      lo.bezierCurveTo(-.24, .1, -.19, .06, -.17, b); lo.bezierCurveTo(a * .15, -.08, a * .05, -.09, 0, -.02); }
    for (const s of [-1, 1]) { const t = new T.Path; t.absellipse(s * .085, .015, .045, .026, 0, D, true, s * .3); lo.holes.push(t); }
    mailles(grp(te, 'loup', [-.2, .24, .08], [-.45, -.7, .5]),
      { tissu: [plaque(lo, .012, OR, null, null, .72), [0, 1, 2].map(k => meche([[-.13, .06, 0], [-.2 - k * .03, .18 - k * .03, -.03], [-.3 - k * .03, .24 - k * .09, -.08]],
      .035, .01, VIOLET, LILAS))] });
    mailles(co, { metal: [fil(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * D; return [sin(a) * .22, .5 + .06 * cos(a) * -1, cos(a) * .16 + .03]; }), .008, ORC, 40,
      true)] });
  }
  if (st > 2) { // couronne d'étoiles et masques d'illusion en orbite
    mailles(te, { metal: [-2, -1, 0, 1, 2].map(i => plaque(etoile(4, .06 - abs(i) * .008, .018), .008, ORC, [i * .075, .33 - abs(i) * .035, .1 - abs(i) * .03], [-.2, i * .25,
      0])) });
    const orb = grp(co, 'illusions', [0, .7, 0]), ill = []; for (let i = 0; i < 3; i++) { const a = i / 3 * D, c = [LILAS, C(0x8fe6e8), ORC][i], lo = new T.Shape;
      lo.absellipse(0, -.01, .085, .115, 0, D); for (const s of [-1, 1]) { const t = new T.Path; t.absellipse(s * .035, .02, .02, .013, 0, D, true, s * .35); lo.holes.push(t);
      } const b = new T.Path; b.absarc(0, -.03, .035, PI, D, false); lo.holes.push(b);
      ill.push(plaque(lo, .012, c, [sin(a) * .85, .16 - i * .14, cos(a) * .85], [0, a, .15], 1.5)); } mailles(orb, { peau: ill });
    mailles(co, { tissu: [-1, 1].map(s => ruban([[s * .1, .62, -.12], [s * .3, .4, -.5], [s * .35, .1, -.7], [s * .55, -.1, -.95]], .17, VIOLET, LILAS, s)) });
  }
}
function animViolyn(n, t, s) {
  const r = sin(t * 1.9), m = s.m, vol = m * (.16 + .05 * sin(t * 5)) + .02 * (1 + r) * (1 - s.v) + s.j * .12;
  n.tout.position.set(0, vol - s.v * .0 + max(0, s.a) * .08, s.a * .4 - s.h * .32);
    n.tout.rotation.set(m * .2 - s.h * .24 + s.a * .1, -max(0, -s.a) * .8 + max(0, s.a) * .15, s.c * sin(t * 38) * .012);
  n.corps.position.y = .6 - s.v * .36 + r * .008; n.corps.rotation.set(s.v * .42 + s.c * .16, 0, .05 * sin(t * 1.2) * (1 - s.v)); n.corps.scale.set(1 + r * .008, 1, 1 + r * .012);
  n.tete.position.y = 1.0 - s.v * .08; n.tete.rotation.set(.02 + r * .025 + s.v * .3 - s.h * .3 + s.c * .2 - m * .16, sin(t * .7) * .2 * (1 - s.v) + s.h * .4,
    .1 * sin(t * .9) + .06 + s.p * sin(t * 4) * .05 + s.v * .25);
  n.orG.rotation.set(-.1 * r, 0, -.04 - s.v * .75 - s.h * .5 + .05 * sin(t * 2.7)); n.orD.rotation.set(-.1 * r, 0, .04 + s.v * .75 + s.h * .5 - .05 * sin(t * 2.7 + 1));
  const bat = sin(t * (2.2 + 0)) * .22 * (1 - m) + sin(t * 13) * .5 * m, ouv = .35 - bat - max(0, s.a) * .3 + s.v * 1.0 + s.c * .25 + s.h * .5;
    n.aileG.rotation.set(0, ouv, -s.v * .5); n.aileD.rotation.set(0, -ouv, s.v * .5);
  // une main sur la hanche, l'autre qui invite ; en attaque les deux accompagnent l'archet
  const g1 = s.p * sin(t * 3.4) * .25; n.brasG.rotation.set(-.15 - s.e * 1.0 - s.v * .3, 0, .75 * (1 - s.e * .6) * (1 - s.v * .7) + s.c * .3 + g1 * .4);
    n.avG.rotation.set(-.35 - s.e * .7 + g1, 0, -1.6 * (1 - s.e) * (1 - s.v) + .0);
  n.brasD.rotation.set(-.55 - s.e * .7 + s.v * .3 - g1 * 1.2 - s.p * .3, 0, -.32 - s.c * .6 + r * .03);
    n.avD.rotation.set(-1.25 + s.v * 1.0 - g1 * 1.4 + r * .06, 0, .25 * (1 - s.v));
  const pl = m * .55 + s.j * .3; n.jambeG.rotation.set(-s.v * 1.45 + pl * .6 + m * sin(t * 4) * .14, 0, .02 + s.v * .25);
    n.jambeD.rotation.set(-s.v * 1.45 + pl * 1.1 + m * sin(t * 4 + 1) * .14, 0, -.02 - s.v * .25); n.jambeG.position.y = n.jambeD.position.y = .6 - s.v * .46;
  // archet dressé au repos, armé derrière, puis grand coup d'archet de droite à gauche
  const ar = max(0, -s.a) + s.c * .35, co = max(0, s.a), l = (a, b) => a + (b - a) * co;
  n.q0.rotation.set(l(-1.0 - s.v * .7, .1), 0, l(1.25 + .06 * sin(t * 1.5) + ar * .4, 1.0));
    n.q1.rotation.set(l(.75 - s.v * .1 - ar * .3, 1.35), 0, l(-.35 + .08 * sin(t * 1.5 - .6) - ar * .4, 0));
    n.q2.rotation.set(l(.25 + s.v * .25 - ar * .4, 1.0), l(.6, 0), l(-.5 + .06 * sin(t * 1.5 - 1.2), -.8));
  if (n.illusions) { n.illusions.rotation.y = t * .5; n.illusions.position.y = .22 + .1 * sin(t * 1.4) - s.v * .3; }
}

// ---------------------------------------------------------------- Astreon
const NUIT = C(0x232f6b), NUITF = C(0x151b48), AZUR = C(0x5b7fcb), ARGENT = C(0xd3dcf2), ARGF = C(0x9fb0d8), ORE = C(0xf2c04e);
const cielPeint = (x, W, H) => { // voûte étoilée de la cloche : constellations et notes
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#41559f'); g.addColorStop(.45, '#2b3778'); g.addColorStop(1, '#1a2052'); x.fillStyle = g;
    x.fillRect(0, 0, W, H); let r = 5; const al = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { x.fillStyle = i % 5 ? '#c9d6ff' : '#ffe09a'; x.beginPath(); x.arc(al() * W, al() * H, 1.2 + al() * 2.4, 0, 7); x.fill(); }
  for (let k = 0; k < 9; k++) { let a = (k + .3) / 9 * W, b = H * (.3 + .4 * al()); x.strokeStyle = 'rgba(200,215,255,.75)'; x.lineWidth = 2; const P = [[a, b]];
    for (let i = 0; i < 4; i++) P.push([a += 14 + al() * 18, b += (al() - .5) * 90]); x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](...p)); x.stroke();
    for (const [u, v] of P) { x.fillStyle = '#ffe7a8'; x.beginPath(); for (let i = 0; i <= 8; i++) { const c = i * PI / 4, q = i % 2 ? 3 : 9;
    x.lineTo(u + cos(c) * q, v + sin(c) * q); } x.fill(); } }
};
const cadran = (x, W) => {
  x.setTransform(W * .435, 0, 0, -W * .435, W / 2, W / 2); const disque = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }; disque(.98, '#7a5a1e');
    disque(.95, '#f2c04e'); disque(.85, '#8a6420'); const g = x.createRadialGradient(0, .2, .1, 0, 0, .85); g.addColorStop(0, '#fdfcff'); g.addColorStop(1, '#c3cfee');
    disque(.82, g);
  for (let i = 0; i < 60; i++) { const a = i / 60 * D; x.strokeStyle = '#33438c'; x.lineWidth = i % 5 ? .008 : .022; x.beginPath(); x.moveTo(cos(a) * .78, sin(a) * .78);
    x.lineTo(cos(a) * (i % 5 ? .74 : .7), sin(a) * (i % 5 ? .74 : .7)); x.stroke(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * D, q = i % 3 ? .05 : .11; x.fillStyle = i % 3 ? '#4a62b8' : '#e0a22e'; x.beginPath(); for (let j = 0; j <= 8;
    j++) { const c = a + j * PI / 4, R = j % 2 ? q * .4 : q; x.lineTo(cos(a) * .57 + cos(c) * R, sin(a) * .57 + sin(c) * R); } x.fill(); } x.strokeStyle = '#8ea0d6';
    x.lineWidth = .012; x.beginPath(); x.arc(0, 0, .4, 0, 7); x.stroke(); disque(.13, '#33438c');
};
function astreon(g, st) {
  const z = grp(g, 'tout'), co = grp(z, 'corps', [0, .17, 0]); g.scale.setScalar([0, .84, .93, 1.03][st]);
  const prof = [[.1, .36], [.33, .2], [.41, .05], [.45, .0], [.5, .0], [.515, .04], [.49, .1], [.435, .2], [.385, .32], [.358, .46], [.345, .6], [.31, .73], [.22, .82], [0,
    .86]].map(a => new T.Vector2(...a)), fin = new T.SplineCurve(prof).getPoints(52).map(p => new T.Vector2(max(0, p.x), p.y)), cl = new T.LatheGeometry(fin, 64); cl.rotateY(PI);
  const ciel = new T.MeshStandardMaterial({ map: toile('voute', 1024, 512, cielPeint), roughness: .45, metalness: .15, side: T.DoubleSide }), cm = new T.Mesh(cl, ciel);
    cm.castShadow = true; co.add(cm); co.add(calque(cl, [-.31, .31, .19, .81], toile('cadran', 512, 512, cadran), { eclat: .22, nz: .1, ec: .008 }));
  mailles(co, { metal: [tore(.508, .026, [0, .035, 0], ORE, [PI / 2, 0, 0], D, 56), tore(.442, .014, [0, .19, 0], ARGENT, [PI / 2, 0, 0], D, 48)],
    tissu: [Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * D;
    return meche([[sin(a) * .2, .86, cos(a) * .18], [sin(a) * .31, .81, cos(a) * .29], [sin(a) * .355, .68 + .03 * (i % 2), cos(a) * .335]], .065, .022, i % 2 ? ARGENT : AZUR,
    i % 2 ? C(0xf4f7ff) : ARGENT, { dehors: [sin(a), .4, cos(a)] }); }), [-2, -1, 0, 1,
    2].map(i => meche([[i * .05, .3, -.36], [i * .1, .12, -.52], [i * .14, .0, -.68 + abs(i) * .03]], .075, .02, NUIT, i % 2 ? ARGENT : AZUR, { dehors: [0, 1, -.4],
    profil: FEUILLE }))] });
  // battant et petites pattes
  mailles(grp(co, 'battant', [0, .36, 0]), { metal: [cyl(.016, .016, .34, [0, -.17, 0], ARGENT, null, 8), boule([.085, .08, .085], [0, -.36, 0], ORE)] });
  for (const s of [-1, 1]) mailles(grp(z, s > 0 ? 'patteG' : 'patteD', [s * .2, .2, .05]),
    { peau: [corps([[0, .02, 0, .05, .05, ARGENT], [0, -.15, 0, .032, .032, ORE]], { K: 10 }), [-1, 0,
    1].map(k => corps([[0, -.165, 0, .03, .028, ORE], [k * .045, -.17, .07, .026, .024, ORE], [k * .065, -.178, .12, .017, .016, C(0xc98a22)]], { K: 8, pas: 3 })),
    corps([[0, -.165, 0, .025, .025, ORE], [0, -.178, -.06, .016, .016, C(0xc98a22)]], { K: 8, pas: 3 })] });
  // tête : large, deux cadrans autour des yeux, front en V
  const f = (x, y, zz) => { const av = max(0, zz), X = abs(x);
    return [x * .405 * (1 + .04 * bosse(X, y, .8, -.2, .4, .4)), y * .31 * (1 + .08 * bosse(X, y, .55, .7, .3, .35)) - .02 * bosse(x, y, 0, .95, .3, .3),
    zz * .325 - .035 * av * bosse(X, y, .42, 0, .3, .4) + .045 * av * bosse(x, y, 0, -.02, .14, .55)]; };
  const te = grp(co, 'tete', [0, 1.06, .03]), cr = crane(f, { coul: (x, y, zz) => mixe(NUIT, AZUR, zz < 0 ? .1 : .3 * lisse(.2, -.8, y)), K: 64, N: 44 });
  const vis = visage('astreon', { fen: [-.38, .38, -.27, .27], yeux: { x: .163, y: -.005, l: .108, h: .118, iris: ['#b86a10', '#ffd24a', '#fff0a0'], cils: 0, rond: .74,
    penche: 0, encre: '#141a44', ri: .92, ovale: .97, astre: 1, fente: .56, trait: .8, blanc: '#f6f8ff' },
    fond: x => { for (const s of [-1, 1]) { x.save(); x.translate(s * .163, -.005);
      for (const [r, c] of [[.2, '#0f1740'], [.193, '#f2c04e'], [.18, '#eef2ff'], [.15, '#c5d1f2']]) { x.fillStyle = c; x.beginPath(); x.ellipse(0, 0, r, r * 1.08, 0, 0, 7);
      x.fill(); } x.strokeStyle = '#33438c'; for (let i = 0; i < 12; i++) { const a = i / 12 * D; x.lineWidth = i % 3 ? .006 : .012; x.beginPath();
      x.moveTo(cos(a) * .174, sin(a) * .188); x.lineTo(cos(a) * .153, sin(a) * .165); x.stroke(); } x.restore(); } x.fillStyle = '#2b3778'; x.beginPath(); x.moveTo(-.1, .27);
      x.quadraticCurveTo(-.04, .12, 0, .0); x.quadraticCurveTo(.04, .12, .1, .27); x.fill(); },
    joues: { x: .24, y: -.13, r: .05, c: '#ff9ab0' }, sourcils: { x: .17, y: .2, l: .085, e: .016, c: '#141a44', penche: .12 } });
  mailles(te, { tissu: [cr, [-1, 1].flatMap(s => [0, 1, 2].map(i => meche([[s * .34, .12 - i * .11, .04], [s * .43, .06 - i * .12, .0], [s * .47 - s * i * .03, -.05 - i * .1,
    -.05]], .06, .02, NUIT, ARGF, { dehors: [s, .2, .5] }))), Array.from({ length: 15 }, (_, i) => { const l = floor(i / 5), a = PI + (i % 5 - 2 + (l % 2) * .5) * .42,
    y = [.2, .06, -.1][l], q = [.3, .355, .345][l], k = sin(a), c = cos(a);
    return meche([[k * q * 1.1, y, c * q * .88], [k * (q + .06) * 1.1, y - .08, c * (q + .06) * .9], [k * (q + .05) * 1.1, y - .2, c * (q + .05) * .9]], .07, .018, NUIT,
    l === 1 ? ARGF : AZUR, { dehors: [k, .3, c], N: 8 }); }), [-1, 0, 1].map(i => meche([[i * .03, .27, .17], [i * .07, .36, .2], [i * .13, .4 - abs(i) * .03, .15]], .035,
    .014, AZUR, ARGENT, { dehors: [0, -.4, 1] }))], metal: [meche([[0, .03, .335], [0, -.04, .39], [0, -.12, .365]], .042, .04, ORE, C(0xd9962a),
    { profil: t => pow(sin(PI * min(1, t * .72 + .28)), .7), K: 10 })] });
  mailles(grp(te, 'becB', [0, -.065, .335]), { metal: [meche([[0, .01, 0], [0, -.03, .025], [0, -.065, .015]], .028, .02, C(0xd9962a), C(0xb8741c), { profil: FEUILLE })] });
    te.add(calque(cr, [-.38, .38, -.27, .27], vis, { nom: 'visage', nz: .04 }));
  // aigrettes : la grande et la petite aiguille
  const aigrette = (nom, s, L) => mailles(grp(te, nom, [s * .2, .23, 0]),
    { tissu: [meche([[0, -.05, 0], [0, L * .35, 0], [0, L * .7, -.01], [0, L, -.02]], .062, .02, NUIT, ARGENT, { profil: FEUILLE, N: 16 }),
    meche([[0, 0, .018], [0, L * .4, .018], [0, L * .72, .008]], .028, .01, AZUR, C(0xf4f7ff))], metal: [tore(.042, .013, [0, L * .72, .0], ORE, null, D, 20),
    cone(.034, .15, [0, L * .72 + .125, -.004], ORE, null, 8), boule(.05, [0, -.01, .0], ORE)] });
  aigrette('grande', 1, .52); aigrette('petite', -1, .34);
  // aiguilles-plumes du cadran ventral
  for (const [nom, L, w] of [['minute', .19, .02], ['heure', .13, .028]]) mailles(grp(co, nom, [0, .5, .385 + (nom === 'heure' ? .012 : 0)]),
    { peau: [meche([[0, -.045, 0], [0, L * .4, 0], [0, L, -.012]], w, .007, NUITF, nom === 'heure' ? C(0xc23a5a) : NUIT, { profil: FEUILLE, K: 6 }), boule([.022, .022, .012],
    [0, 0, .004], ORE, null, 10)] });
  // ailes en écailles de plumes
  for (const s of [-1, 1]) mailles(grp(co, s > 0 ? 'aileG' : 'aileD', [s * .33, .68, -.03]),
    { tissu: [Array.from({ length: 6 }, (_, i) => meche([[0, .02 - i * .02, .06 - i * .035], [s * .11, -.16 - i * .005, .08 - i * .055], [s * .15,
    -.38 - .02 * i + (i > 3 ? .1 : 0), .05 - i * .08]], .075, .018, NUIT, i % 2 ? ARGENT : AZUR, { dehors: [s, .1, .1], profil: FEUILLE })), [0, 1, 2,
    3].map(i => meche([[s * .02, .05, .06 - i * .04], [s * .1, -.06, .07 - i * .05], [s * .14, -.2, .05 - i * .06]], .062, .02, AZUR, ARGENT, { dehors: [s, .3, .1],
    profil: FEUILLE }))] });
  // anneaux astronomiques et leurs planètes
  const an = [[.68, .02, [1.25, 0, .3]], [.8, .016, [1.75, 0, -.45]], [.9, .014, [-.5, .2, 0]]], astres = [[C(0xff9a6a), .055], [C(0x7fe0e8), .045], [ARGENT, .06]];
    for (let i = 0; i < st; i++) { const [R, r, rot] = an[i], o = grp(grp(co, 'incline' + i, [0, i > 1 ? .84 : .62, 0], rot), 'anneau' + i);
    mailles(o, { metal: [tore(R, r, null, i % 2 ? ARGENT : ORE, null, D, 72), Array.from({ length: 12 },
    (_, k) => { const a = k / 12 * D; return boite([.05, .014, .014], .004, [cos(a) * R, sin(a) * R, 0], ORE, [0, 0, a]); })],
    peau: [boule(astres[i][1], [R, 0, 0], astres[i][0], null, 16), i === 2 ? tore(.09, .01, [R, 0, 0], ORE, [1.1, 0, 0], D, 24) : boule(.028, [-R, 0, 0], ORE, null, 10)] }); }
  if (st > 1) { const lu = new T.Shape; lu.absarc(0, 0, .13, -.2, PI + .2, true); lu.absarc(0, .045, .115, PI + .05, -.05, false);
    mailles(te, { metal: [plaque(lu, .02, ORE, [0, .45, .0]), plaque(etoile(5, .055, .024), .014, ORC, [0, .5, .0])] });
    mailles(co, { metal: [-1, 1].map(s => [fil([[s * .3, .7, .2], [s * .36, .5, .27], [s * .42, .2, .3]], .007, ORE, 10), cone(.035, .13, [s * .43, .13, .3], ORE, [PI, 0, 0],
    10)]) }); }
  if (st > 2) { // grande roue du temps dans le dos, voiles d'étoiles
    const roue = grp(co, 'roue', [0, .95, -.34]); mailles(roue,
      { metal: [tore(.62, .022, null, ORE, null, D, 72), tore(.5, .012, null, ARGENT, null, D, 64), Array.from({ length: 12 },
      (_, i) => { const a = i / 12 * D; return i % 3 ? boule(.024, [cos(a) * .56, sin(a) * .56, 0], ARGENT, null, 10) : plaque(etoile(4, .13, .035), .012, ORC, [cos(a) * .64,
      sin(a) * .64, 0], [0, 0, a]); })] });
    mailles(co, { tissu: [-1, 1].flatMap(s => [ruban([[s * .28, .72, -.2], [s * .5, .5, -.5], [s * .55, .2, -.7], [s * .8, .05, -.95]], .24, NUIT, AZUR, s),
      ruban([[s * .2, .7, -.25], [s * .3, .4, -.65], [s * .35, .1, -.9]], .16, ARGENT, AZUR, s + 3)]) });
  }
}
function animAstreon(n, t, s) {
  const m = s.m, r = sin(t * 2), sec = floor(t) + lisse(0, .18, t % 1), hop = m * abs(sin(t * 7)), cl = max(0, s.a);
  n.tout.position.set(0, hop * .17 + s.j * abs(sin(t * 6)) * .15 + s.e * .1, s.a * .35 - s.h * .3);
    n.tout.rotation.set(-s.h * .22 + s.a * .14 + s.v * .1, s.j * sin(t * 3) * .5, s.c * sin(t * 42) * .014 + m * sin(t * 7) * .09 + .03 * sin(t * PI) * (1 - s.v) + s.v * .12);
  n.corps.position.y = .17 - s.v * .16; n.corps.rotation.z = sin(t * 26) * .06 * cl; n.battant.rotation.z = sin(t * PI) * .26 * (1 - s.v) + sin(t * 26) * .5 * cl;
    n.battant.rotation.x = m * .3 * sin(t * 7); // la cloche tinte à l'impact
  n.tete.position.set(0, 1.06 - s.v * .13 + r * .01, .03 + s.v * .05);
    n.tete.rotation.set(.02 * r + s.v * .42 - s.h * .28 + s.c * .18, cles((t * .16) % 1,
    [[0, 0], [.18, 0], [.24, .5], [.45, .5], [.52, -.4], [.72, -.4], [.8, 0]]) * (1 - s.v) * (1 - s.e) * (1 - s.p) + s.h * .4, .13 * sin(t * .8) * (1 - s.v) + s.v * .3);
  const ar = max(0, -s.a) + s.c; n.grande.rotation.set(0, 0, -.42 - .07 * sin(t * PI) - s.v * 1.25 + ar * .25 - cl * .5 - s.h * .5);
    n.petite.rotation.set(0, 0, .5 + .05 * sin(t * PI + .6) + s.v * 1.1 - ar * .25 + cl * .5 + s.h * .5); n.becB.rotation.x = (s.p * max(0, sin(t * 15)) + s.e + s.j * .8) * .55;
  const tour = s.e * s.e * 6; n.minute.rotation.z = -sec * PI / 30 - tour + s.c * t * 4 - .9; n.heure.rotation.z = .9 - sec * PI / 360 - tour * .3;
  const ba = .06 * r + m * sin(t * 14) * .5 + s.p * sin(t * 4) * .2, ou = .2 + ba + m * .5 + ar * .5 + cl * 1.15 + s.j * (.8 + .3 * sin(t * 12)) - s.v * .15 + s.h * .6;
    n.aileG.rotation.z = ou; n.aileD.rotation.z = -ou;
  n.patteG.rotation.x = m * sin(t * 7) * .6; n.patteD.rotation.x = -m * sin(t * 7) * .6; n.patteG.position.y = n.patteD.position.y = .2; n.patteG.rotation.z = s.v * .8;
    n.patteD.rotation.z = -s.v * .8;
  for (let i = 0; i < 3; i++) if (n['anneau' + i]) { n['anneau' + i].rotation.z = (i % 2 ? -1 : 1) * t * (.35 + i * .12) + tour * (i % 2 ? -1 : 1);
    n['incline' + i].position.y = (i > 1 ? .84 : .62) - s.v * (i > 1 ? .7 : .38 + i * .05); n['incline' + i].userData.r ??= n['incline' + i].rotation.clone();
    n['incline' + i].rotation.x = n['incline' + i].userData.r.x + (PI / 2 - n['incline' + i].userData.r.x) * s.v; }
  if (n.roue) n.roue.rotation.z = -sec * PI / 6 * .25 - tour * .3;
}

const FAIRE = { tambora, violyn, astreon };
export const CREER = Object.fromEntries(Object.entries(FAIRE).map(([id, f]) => [id, (g, { stade = 1 } = {}) => f(g, max(1, min(3, stade)))]));
const ANIMS = { tambora: animTambora, violyn: animViolyn, astreon: animAstreon };
export function animer(g, t, te, etat, id) {
  temps.value = t; const n = noms(g), s = humeur(g, t, te, etat); expression(n, s.expr); ANIMS[id](n, t, s, te);
}
