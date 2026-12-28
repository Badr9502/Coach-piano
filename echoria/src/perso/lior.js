// Lior : corps sculpté dans Blender (modeles/lior.glb), tête, coiffure et médaillon sculptés ici et accrochés à l'os de la tête.
import { T, contour, mergeGeometries } from '../formes.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const { sin, cos, PI, abs, max, min, pow, sqrt } = Math, liss = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const PEAU = '#c98a5e', OMBRE = '#a2603f', JOUE = '#d9764f', BRUN = '#3a1d18', ARG = '#fffdf8';

// ---- le visage peint : une image par expression
const MINES = { calme: {}, joie: { bouche: 'rire', sourcil: .02, yeux: 'ouverts' }, rire: { bouche: 'rire', yeux: 'plisses', sourcil: .03 }, effort: { bouche: 'dents', sourcil: -.05, fronce: .16 }, peine: { bouche: 'triste', sourcil: .03, fronce: -.18 }, surprise: { bouche: 'oh', sourcil: .07, grand: 1.12 }, ferme: { yeux: 'fermes' }, chant: { bouche: 'chant', yeux: 'fermes', sourcil: .03 } };
function visage({ bouche = 'sourire', yeux = 'ouverts', sourcil = 0, fronce = 0, grand = 1 }) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const d = c.getContext('2d'), X = x => (x + 1) / 2 * N, Y = y => (.9 - y) / 2 * N, L = v => v / 2 * N; d.lineCap = d.lineJoin = 'round'; d.fillStyle = PEAU; d.fillRect(0, 0, N, N);
  let g = d.createLinearGradient(0, Y(.55), 0, Y(.1)); g.addColorStop(0, '#8e5440'); g.addColorStop(1, 'rgba(142,84,64,0)'); d.fillStyle = g; d.fillRect(0, 0, N, Y(.1));
  for (const s of [-1, 1]) { g = d.createRadialGradient(X(s * .5), Y(-.42), 0, X(s * .5), Y(-.42), L(.2)); g.addColorStop(0, 'rgba(222,112,78,.38)'); g.addColorStop(1, 'rgba(222,112,78,0)'); d.fillStyle = g; d.fillRect(0, 0, N, N); }
  for (const s of [-1, 1]) {
    d.save(); d.translate(X(s * .335), Y(-.115)); d.scale(s, 1); d.rotate(-.05); const w = L(.182), h = L(.185) * grand;
    if (yeux === 'ouverts') {
      const amande = () => { d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.bezierCurveTo(w * .95, h * .62, w * .3, h * .98, -w * .1, h * .94); d.bezierCurveTo(-w * .6, h * .9, -w * .95, h * .6, -w, h * .12); };
      amande(); d.fillStyle = '#fffaf3'; d.fill(); d.save(); amande(); d.clip(); d.translate(-w * .06, 0);
      g = d.createLinearGradient(0, -h * .9, 0, h * .9); g.addColorStop(0, '#6b3208'); g.addColorStop(.45, '#d07a0c'); g.addColorStop(1, '#ffc83c'); d.fillStyle = g; d.beginPath(); d.ellipse(0, -h * .04, w * .6, h * .98, 0, 0, 7); d.fill(); d.lineWidth = L(.018); d.strokeStyle = '#4a2006'; d.stroke();
      d.fillStyle = '#26100a'; d.beginPath(); d.ellipse(0, -h * .04, w * .3, h * .42, 0, 0, 7); d.fill(); d.fillStyle = '#fff'; d.beginPath(); d.ellipse(-w * .26 * s, -h * .36, w * .22, h * .23, 0, 0, 7); d.fill(); d.beginPath(); d.ellipse(w * .26 * s, h * .36, w * .1, h * .1, 0, 0, 7); d.fill();
      d.fillStyle = 'rgba(74,34,52,.34)'; d.fillRect(-w * 1.4, -h * 1.4, w * 2.8, h * .78); d.restore();
      d.strokeStyle = BRUN; d.lineWidth = L(.042); d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.lineTo(w * 1.26, -h * .34); d.stroke(); d.lineWidth = L(.016); d.beginPath(); d.moveTo(w * .95, h * .3); d.quadraticCurveTo(w * .4, h * 1.02, -w * .3, h * .96); d.stroke(); d.strokeStyle = OMBRE; d.lineWidth = L(.018); d.beginPath(); d.moveTo(-w * .7, -h * 1.02); d.quadraticCurveTo(w * .1, -h * 1.42, w * .95, -h * .74); d.stroke();
    } else { const k = yeux === 'plisses' ? -1 : 1; d.strokeStyle = BRUN; d.lineWidth = L(.05); d.beginPath(); d.moveTo(-w, h * .2 * k); d.quadraticCurveTo(0, h * .85 * k, w * 1.1, h * .05 * k); d.stroke(); if (k > 0) { d.lineWidth = L(.03); d.beginPath(); d.moveTo(w * .8, h * .3); d.lineTo(w * 1.1, h * .48); d.stroke(); } }
    d.restore(); d.strokeStyle = '#cfc4d6'; d.lineWidth = L(.045); d.beginPath(); d.moveTo(X(s * .15), Y(.13 + sourcil - fronce * .7)); d.quadraticCurveTo(X(s * .36), Y(.245 + sourcil), X(s * .57), Y(.15 + sourcil + fronce * .3)); d.stroke();
  }
  d.strokeStyle = OMBRE; d.lineWidth = L(.026); d.beginPath(); d.moveTo(X(-.045), Y(-.455)); d.quadraticCurveTo(X(0), Y(-.49), X(.045), Y(-.455)); d.stroke();
  const by = Y(-.71); d.strokeStyle = '#5a241d'; d.lineWidth = L(.026);
  if (bouche === 'sourire') { d.beginPath(); d.moveTo(X(-.21), by - L(.03)); d.quadraticCurveTo(X(.02), by + L(.115), X(.24), by - L(.05)); d.stroke(); d.beginPath(); d.moveTo(X(.215), by - L(.075)); d.lineTo(X(.255), by - L(.03)); d.stroke(); }
  if (bouche === 'rire') { d.beginPath(); d.moveTo(X(-.25), by - L(.05)); d.quadraticCurveTo(X(0), by + L(.0), X(.25), by - L(.05)); d.quadraticCurveTo(X(.17), by + L(.2), X(0), by + L(.2)); d.quadraticCurveTo(X(-.17), by + L(.2), X(-.25), by - L(.05)); d.fillStyle = '#7a2024'; d.fill(); d.save(); d.clip(); d.fillStyle = '#fff8ee'; d.fillRect(X(-.3), by - L(.08), L(.6), L(.115)); d.fillStyle = '#e87c72'; d.beginPath(); d.ellipse(X(.01), by + L(.19), L(.12), L(.065), 0, 0, 7); d.fill(); d.restore(); d.stroke(); }
  if (bouche === 'dents') { d.beginPath(); d.roundRect(X(-.17), by - L(.045), L(.34), L(.1), L(.035)); d.fillStyle = '#fff8ee'; d.fill(); d.stroke(); d.lineWidth = L(.012); d.beginPath(); d.moveTo(X(-.16), by + L(.005)); d.lineTo(X(.16), by + L(.005)); d.stroke(); }
  if (bouche === 'triste') { d.beginPath(); d.moveTo(X(-.14), by + L(.04)); d.quadraticCurveTo(X(0), by - L(.05), X(.14), by + L(.04)); d.stroke(); }
  if (bouche === 'oh' || bouche === 'chant') { d.fillStyle = '#7a2024'; d.beginPath(); d.ellipse(X(0), by + L(.02), L(.075), L(bouche === 'oh' ? .085 : .11), 0, 0, 7); d.fill(); d.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ---- la tête : profils sculptés par hauteur (largeur, avant, arrière), front haut, pommettes, mâchoire fine
const PROFIL = [[-1.16, .0, .60, .52], [-1.13, .13, .70, .40], [-1.04, .27, .755, .22], [-.88, .42, .77, .02], [-.68, .575, .775, -.28], [-.45, .69, .79, -.62], [-.2, .755, .785, -.84], [.05, .79, .775, -.93], [.3, .80, .79, -.94], [.55, .735, .74, -.84], [.78, .54, .56, -.62], [.94, .28, .3, -.33], [1.0, .0, 0, 0]];
function profil(y) { let i = 0; while (i < PROFIL.length - 2 && y > PROFIL[i + 1][0]) i++; const P = k => PROFIL[max(0, min(PROFIL.length - 1, k))], a = P(i), b = P(i + 1), h = b[0] - a[0], t = max(0, min(1, (y - a[0]) / h)), m = (k, c) => { const u = P(k - 1), v = P(k + 1); return (v[c] - u[c]) / ((v[0] - u[0]) || 1) * h; };
  return [1, 2, 3].map(c => { const t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m(i, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * m(i + 1, c); }); }
const bosse = (x, y, x0, y0, rx, ry) => Math.exp(-(pow((x - x0) / rx, 2) + pow((y - y0) / ry, 2)));
function crane() {
  const n = 88, m = 72, P = [], UV = [], I = [];
  for (let i = 0; i <= n; i++) { const k = i / n, y = -.08 - 1.08 * cos(k * PI), [w, a, b] = profil(y), c = (a + b) / 2, d = (a - b) / 2;
    for (let j = 0; j <= m; j++) { const th = j / m * 2 * PI + PI, sx = sin(th), cz = cos(th), av = cz > 0; let x = max(0, w) * Math.sign(sx) * pow(abs(sx), av ? .86 : 1), z = c + d * (av ? pow(cz, .82) : -pow(-cz, 1));
      if (av) { const q = cz; z += q * (.115 * bosse(x, y, 0, -.41, .062, .085) + .06 * bosse(x, y, 0, -.24, .05, .16) - .055 * (bosse(x, y, .34, -.1, .17, .13) + bosse(x, y, -.34, -.1, .17, .13)) + .03 * (bosse(x, y, .46, -.36, .2, .14) + bosse(x, y, -.46, -.36, .2, .14)) + .022 * bosse(x, y, 0, -.72, .2, .07) - .02 * bosse(x, y, 0, -.83, .16, .05) + .035 * bosse(x, y, 0, -1.02, .17, .1)); }
      P.push(x, y, z); const f = z > -.05; UV.push(f ? (x + 1) / 2 : .02, f ? (y + 1.1) / 2 : .3); if (i < n && j < m) { const v = i * (m + 1) + j; I.push(v, v + 1, v + m + 1, v + 1, v + m + 2, v + m + 1); } } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// ---- une mèche : feuille charnue, creusée d'une arête, qui boucle au bout
function meche(pts, l, ep = .4, ombre = 0, boucle = 0) {
  const cb = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = 12, m = 8, P = [], C = [], I = [], clair = new T.Color('#fffdfb'), sombre = new T.Color('#b3a8cf'), cc = new T.Color, centre = new T.Vector3(0, .0, 0);
  for (let i = 0; i <= n; i++) { const t = i / n, o = cb.getPoint(t), d = cb.getTangent(t), out = o.clone().sub(centre).normalize(), cote = d.clone().cross(out).normalize(), nn = cote.clone().cross(d).normalize(), w = l * pow(sin(PI * pow(.16 + .84 * t, .8)), .72) + .002, r = pow(t, 2.2) * boucle; o.addScaledVector(cote, r);
    for (let j = 0; j < m; j++) { const u = j / m * 2 * PI, su = sin(u), q = o.clone().addScaledVector(cote, cos(u) * w).addScaledVector(nn, su * w * ep * (su > 0 ? 1.25 : .5)); P.push(q.x, q.y, q.z); const lum = min(1, .25 + .55 * max(0, su) + .5 * sin(min(1, t * 1.25) * PI) * (.6 + .4 * su)) * (1 - ombre); cc.copy(sombre).lerp(clair, max(0, lum)); C.push(cc.r, cc.g, cc.b); if (i < n) { const v = i * m + j, k = i * m + (j + 1) % m; I.push(v, k, v + m, k, k + m, v + m); } } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function coiffure() {
  const G = [], al = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  // point sur la tête, à l'angle th (0 = devant), à la hauteur h, écarté de e
  const A = (th, h, e = 0) => { const [w, a, b] = profil(h), sx = sin(th), cz = cos(th); return [(max(0, w) + e) * sx, h, (a + b) / 2 + ((a - b) / 2 + e) * cz]; };
  const cal = new T.SphereGeometry(1, 30, 16, 0, 2 * PI, 0, PI * .56).toNonIndexed(); { const p = cal.attributes.position, n = p.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C.set([.55, .5, .68], i * 3); const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), f = Z > 0 ? 1 - .45 * liss(.62, .2, Y) * liss(0, .5, Z) : 1; p.setXYZ(i, X * .85 * f, Y * 1.0 + .05, Z * (Z > 0 ? .8 * f : .98) - .02); } cal.setAttribute('color', new T.BufferAttribute(C, 3)); cal.deleteAttribute('uv'); cal.computeVertexNormals(); }
  // nuque et arrière : trois rangs de boucles courtes, du dessous vers le dessus
  for (const [r, n, h0, bas, e, large] of [[0, 9, .1, -.86, .1, .2], [1, 10, .32, -.62, .17, .21], [2, 11, .55, -.3, .22, .21]]) for (let i = 0; i < n; i++) { const th = 1.5 + (i + (r % 2) * .5) / (n - .5) * (2 * PI - 3.0), k = al(i * 7 + r * 31), v = (al(i * 3 + r * 5) - .5) * .34, b = bas - k * .16, dos = max(0, -cos(th)); const h1 = h0 - (r ? .3 * dos * r / 2 : 0), e1 = e * (1 - .45 * dos * (r / 2));
    G.push(meche([A(th, h1, .02), A(th + v * .3, h1 - (h1 - b) * .38, e1 + .03), A(th + v * .8, h1 - (h1 - b) * .74, e1 + .05), A(th + v * 1.3, b, e1 + .08 + k * .1), A(th + v * 1.8, b + .03, e + .2 + k * .14)], large, .42, r === 0 ? .3 : r === 1 ? .12 : 0, (k - .5) * .34)); }
  // tempes : devant et au-dessus de l'oreille, qui reste visible
  for (const s of [-1, 1]) { G.push(meche([A(s * 1.05, .55, .04), A(s * 1.12, .2, .13), A(s * 1.1, -.12, .1), A(s * 1.0, -.44, .07)], .13, .42, .05, -s * .12), meche([A(s * 1.35, .6, .04), A(s * 1.42, .3, .2), A(s * 1.5, .06, .24), A(s * 1.62, -.16, .32)], .19, .42, 0, s * .16), meche([A(s * 1.75, .5, .04), A(s * 1.85, .1, .2), A(s * 1.9, -.25, .2), A(s * 1.95, -.62, .3)], .19, .42, .08, s * .14)); }
  // frange : grandes mèches de côté, deux boucles qui tombent entre les yeux
  for (const [a, b, h, l, c, o, e] of [[-1.0, -1.16, .04, .17, -.2, .05, .2], [-.72, -.98, .17, .17, -.22, 0, .21], [-.42, -.66, .2, .18, -.2, .1, .19], [-.1, -.34, .16, .16, -.17, 0, .19], [.1, .0, .06, .115, .12, .06, .17], [.24, .3, .22, .17, .2, 0, .2], [.52, .7, .18, .18, .22, .08, .2], [.82, 1.02, .14, .17, .22, 0, .21], [1.08, 1.2, .0, .16, .18, .05, .2]]) G.push(meche([A(a * .7, .86, .06), A(a * .95, .64, .2), A((a + b) / 2, .42, .2), A(b, h, e), A(b + Math.sign(c) * -.1, h + .02, e + .09)], l, .45, o, c));
  for (let k = 0; k < 8; k++) { const th = (k - 3.5) * .5, v = al(k + 90); G.push(meche([A(th, .6, .08), A(th * 1.08, .44, .24 + v * .05), A(th * 1.16, .24, .3 + v * .08), A(th * 1.22, .1 - v * .16, .28 + v * .1), A(th * 1.3, .1 - v * .2, .4 + v * .1)], .16, .45, 0, (v > .5 ? 1 : -1) * .2)); } // boucles folles du dessus
  return mergeGeometries([cal, ...G.map(g => g.toNonIndexed())]);
}
const clef = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const d = c.getContext('2d'); d.fillStyle = '#e9b23c'; d.fillRect(0, 0, 256, 256); d.strokeStyle = '#8a5410'; d.lineWidth = 12; d.beginPath(); d.arc(128, 128, 108, 0, 7); d.stroke(); d.lineWidth = 15; d.lineCap = 'round'; d.beginPath(); d.moveTo(132, 128); d.bezierCurveTo(158, 128, 158, 166, 128, 166); d.bezierCurveTo(84, 166, 88, 110, 122, 92); d.bezierCurveTo(156, 72, 148, 34, 132, 42); d.bezierCurveTo(108, 54, 130, 130, 140, 196); d.bezierCurveTo(142, 218, 112, 218, 112, 200); d.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

// ---- la pose : le modèle d'origine a le bras tendu et le buste de biais. On corrige les os après chaque animation ; la correction s'efface pour lancer un sort.
const LACET = -.34, POSE = { tete: [0, .46, -.17], brasD: null, avantD: null };
const ECH = 2.75 / 1.9, TETE = 1.24;
// chapeau repoussé en arrière et redressé, pour dégager le visage
const PIVOT = new T.Vector3(.03, .60, .04), PENCHE = new T.Quaternion().setFromEuler(new T.Euler(-.33, 0, -.12)), RECUL = new T.Vector3(.02, .002, -.008), incline = v => v.sub(PIVOT).applyQuaternion(PENCHE).add(PIVOT).add(RECUL);
function redresser(m) {
  // le chapeau = tout ce qui est relié, triangle après triangle, à sa pointe
  const { position: p, normal: n } = m.geometry.attributes, ix = m.geometry.index.array, v = new T.Vector3, pere = new Map, cle = i => `${Math.round(p.getX(i) * 4e3)},${Math.round(p.getY(i) * 4e3)},${Math.round(p.getZ(i) * 4e3)}`, K = Array.from({ length: p.count }, (_, i) => cle(i));
  const racine = a => { while (pere.has(a)) a = pere.get(a); return a; }, unir = (a, b) => { a = racine(a); b = racine(b); if (a !== b) pere.set(a, b); };
  for (let i = 0; i < ix.length; i += 3) if ([0, 1, 2].every(j => p.getY(ix[i + j]) > .47)) { unir(K[ix[i]], K[ix[i + 1]]); unir(K[ix[i]], K[ix[i + 2]]); }
  let h = -1; for (let i = 0; i < p.count; i++) if (abs(p.getX(i)) < .3 && (h < 0 || p.getY(i) > p.getY(h))) h = i; const r = racine(K[h]);
  for (let i = 0; i < p.count; i++) { if (racine(K[i]) !== r) continue; v.fromBufferAttribute(p, i); incline(v); p.setXYZ(i, v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyQuaternion(PENCHE); n.setXYZ(i, v.x, v.y, v.z); }
}
// le modèle, ou sa copie en texte là où les .glb ne sont pas servis
async function charger() { const l = new GLTFLoader(); try { return await l.loadAsync(new URL('../../modeles/lior.glb', import.meta.url).href); } catch { const t = atob((await import('../../modeles/lior.js')).default), o = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) o[i] = t.charCodeAt(i); return l.parseAsync(o.buffer, ''); } }
export async function creerLior() {
  const g = await charger(), groupe = new T.Group, o = g.scene; let peau;
  o.traverse(m => { if (m.isSkinnedMesh) { peau = m; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
  redresser(peau);
  const mat = (x = {}) => new T.MeshStandardMaterial({ roughness: .75, ...x }), textures = Object.fromEntries(Object.entries(MINES).map(([k, v]) => [k, visage(v)]));
  const t = new T.Group; t.name = 'visage'; const mv = mat({ map: textures.calme, emissive: 0xffffff, emissiveMap: textures.calme, emissiveIntensity: .32 }), mp = mat({ color: PEAU }), aj = (geo, m, x = 0, y = 0, z = 0, parent = t) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; parent.add(q); return q; };
  const face = aj(crane(), mv); face.receiveShadow = false; const tif = aj(coiffure(), mat({ vertexColors: true, side: T.DoubleSide, emissive: 0xfff4e6, emissiveIntensity: .1 }));
  for (const s of [-1, 1]) { const or = aj(new T.SphereGeometry(.2, 16, 12), mp, s * .82, -.2, -.02); or.scale.set(.4, 1.05, .72); or.rotation.set(0, s * .5, -s * .12); const cr = aj(new T.TorusGeometry(.105, .026, 8, 16, 4.6), mat({ color: OMBRE }), s * .885, -.17, .03); cr.rotation.set(0, s * 1.1, s * .2); } aj(new T.TorusGeometry(.1, .026, 8, 20), mat({ color: 0xe6b040, metalness: .8, roughness: .3 }), .9, -.5, .0);
  // accroché dans la pose de repos du squelette
  o.updateMatrixWorld(true); const os = o.getObjectByName('tete'); t.position.set(.052, .558, .122); t.rotation.set(.04, -.12, .2, 'ZYX'); t.scale.setScalar(.096); o.add(t); t.updateMatrixWorld(true); os.attach(t);
  const cou = aj(new T.CylinderGeometry(.034, .046, .11, 18), mp, .052, .462, .095, o); cou.updateMatrixWorld(true); (o.getObjectByName('buste') ?? os.parent).attach(cou);
  // col du manteau rabattu et col de chemise, ouverts devant
  const col = (pts, m, ouvert, y) => { const q = aj(new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(([a, b]) => new T.Vector3(a, b, 0))).getPoints(14).map(v => new T.Vector2(v.x, v.y)), 40, .42 + ouvert, 2 * PI - 2 * ouvert), m, .05, .447 + y, .09, o); const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const f = cos(Math.atan2(p.getX(i), p.getZ(i)) - .42); p.setY(i, p.getY(i) - .045 * max(0, f) + .012 * max(0, -f)); } q.geometry.computeVertexNormals(); q.rotation.set(0, 0, .06); q.updateMatrixWorld(true); o.getObjectByName('torse').attach(q); };
  col([[.188, -.05], [.16, .004], [.116, .046], [.088, .06], [.073, .046], [.066, .0]], mat({ color: 0xf2bc28, side: T.DoubleSide }), .62, 0); col([[.09, .05], [.08, .07], [.068, .078], [.058, .05], [.05, -.01]], mat({ color: 0xf6f1ea, side: T.DoubleSide }), .38, .004);
  const med = aj(new T.CylinderGeometry(.034, .034, .012, 32), [mat({ color: 0xe6b040, metalness: .7, roughness: .3 }), mat({ map: clef(), metalness: .35, roughness: .4 }), mat({ color: 0xe6b040 })], 0, 0, 0, o); med.position.copy(incline(new T.Vector3(-.074, .597, .262))); med.rotation.set(PI / 2, 0, 0); med.quaternion.premultiply(PENCHE); med.updateMatrixWorld(true); os.attach(med);
  o.scale.multiplyScalar(ECH); o.position.y = .9509 * ECH; groupe.add(o); contour(tif, .005); tif.userData.sansTrait = true; contour(groupe);
  const mx = new T.AnimationMixer(o), clips = Object.fromEntries(g.animations.map(a => [a.name, mx.clipAction(a)])); let cours, mine = 'calme', cl = 2.4, tenue = 0; for (const n of ['attaque', 'touche', 'vaincu']) if (clips[n]) { clips[n].setLoop(T.LoopOnce); clips[n].clampWhenFinished = true; }
  // vers : direction voulue de l'os au repos, dans le repère du modèle
  const vers = (a, b) => new T.Quaternion().setFromUnitVectors(new T.Vector3(...a).normalize(), new T.Vector3(...b).normalize()), Q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), corr = [];
  const regler = (nom, C, geste) => { const b = o.getObjectByName(nom), P = new T.Quaternion; b.parent.getWorldQuaternion(P); const W = o.getWorldQuaternion(new T.Quaternion).invert(); P.premultiply(W); corr.push({ b, geste, base: b.quaternion.clone(), D: P.clone().invert().multiply(C).multiply(P) }); };
  o.updateMatrixWorld(true); const bras = vers([-.08, -.01, .18], [-.42, -.9, .12]);
  regler('tete', Q(...POSE.tete), 0); regler('brasD', bras, 1); const rb = bras.clone().invert(), av = vers(new T.Vector3(-.08, .01, .15).applyQuaternion(bras).toArray(), [-.2, -.9, .42]); regler('avantD', rb.multiply(av).multiply(bras), 1);
  let geste = 0, but = 0; const I0 = new T.Quaternion, dq = new T.Quaternion; o.rotation.y = LACET;
  const montre = n => { const x = textures[n] ?? textures.calme; if (mv.map !== x) { mv.map = mv.emissiveMap = x; } };
  return { groupe, os, clips, get etat() { return cours; }, mine(n, duree = 0) { mine = n; tenue = duree; }, vitesse(v) { mx.timeScale = v; },
    jouer(n, fondu = .18) { if (!clips[n] || (cours === n && clips[n].loop === T.LoopRepeat)) return; const a = clips[cours], b = clips[n]; b.reset().play(); if (a && a !== b) { b.crossFadeFrom(a, fondu); } cours = n; },
    lever(v) { but = v; },
    maj(dt) { for (const c of corr) c.b.quaternion.copy(c.base); mx.update(dt); const g1 = cours === 'attaque' ? 1 : but; geste += (g1 - geste) * (1 - Math.exp(-dt * 9)); for (const c of corr) { c.base.copy(c.b.quaternion); c.b.quaternion.premultiply(dq.copy(I0).slerp(c.D, c.geste ? 1 - geste : 1)); } os.scale.setScalar(TETE); if (tenue > 0 && (tenue -= dt) <= 0) mine = 'calme'; cl -= dt; if (cl < -.12) cl = 1.6 + Math.random() * 3.2; montre(cl < 0 && !['rire', 'chant'].includes(mine) ? 'ferme' : mine); } };
}
