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
  for (const s of [-1, 1]) { g = d.createRadialGradient(X(s * .5), Y(-.42), 0, X(s * .5), Y(-.42), L(.24)); g.addColorStop(0, 'rgba(222,112,78,.62)'); g.addColorStop(1, 'rgba(222,112,78,0)'); d.fillStyle = g; d.fillRect(0, 0, N, N); }
  for (const s of [-1, 1]) {
    d.save(); d.translate(X(s * .37), Y(-.1)); d.scale(s, 1); const w = L(.205), h = L(.225) * grand;
    if (yeux === 'ouverts') {
      const amande = () => { d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.bezierCurveTo(w * .95, h * .62, w * .3, h * .98, -w * .1, h * .94); d.bezierCurveTo(-w * .6, h * .9, -w * .95, h * .6, -w, h * .12); };
      amande(); d.fillStyle = '#fffaf3'; d.fill(); d.save(); amande(); d.clip(); d.translate(-w * .06, 0);
      g = d.createLinearGradient(0, -h * .9, 0, h * .9); g.addColorStop(0, '#6b3208'); g.addColorStop(.42, '#d98a14'); g.addColorStop(1, '#ffe070'); d.fillStyle = g; d.beginPath(); d.ellipse(0, 0, w * .68, h * .9, 0, 0, 7); d.fill(); d.lineWidth = L(.018); d.strokeStyle = '#4a2006'; d.stroke();
      d.fillStyle = '#26100a'; d.beginPath(); d.ellipse(0, -h * .04, w * .3, h * .42, 0, 0, 7); d.fill(); d.fillStyle = '#fff'; d.beginPath(); d.ellipse(-w * .26 * s, -h * .36, w * .22, h * .23, 0, 0, 7); d.fill(); d.beginPath(); d.ellipse(w * .26 * s, h * .36, w * .1, h * .1, 0, 0, 7); d.fill();
      d.fillStyle = 'rgba(74,34,52,.34)'; d.fillRect(-w * 1.4, -h * 1.4, w * 2.8, h * .78); d.restore();
      d.strokeStyle = BRUN; d.lineWidth = L(.052); d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.lineTo(w * 1.26, -h * .34); d.stroke(); d.lineWidth = L(.016); d.beginPath(); d.moveTo(w * .95, h * .3); d.quadraticCurveTo(w * .4, h * 1.02, -w * .3, h * .96); d.stroke(); d.strokeStyle = OMBRE; d.lineWidth = L(.018); d.beginPath(); d.moveTo(-w * .7, -h * 1.02); d.quadraticCurveTo(w * .1, -h * 1.42, w * .95, -h * .74); d.stroke();
    } else { const k = yeux === 'plisses' ? -1 : 1; d.strokeStyle = BRUN; d.lineWidth = L(.05); d.beginPath(); d.moveTo(-w, h * .2 * k); d.quadraticCurveTo(0, h * .85 * k, w * 1.1, h * .05 * k); d.stroke(); if (k > 0) { d.lineWidth = L(.03); d.beginPath(); d.moveTo(w * .8, h * .3); d.lineTo(w * 1.1, h * .48); d.stroke(); } }
    d.restore(); d.strokeStyle = '#cfc4d6'; d.lineWidth = L(.062); d.beginPath(); d.moveTo(X(s * .17), Y(.25 + sourcil - fronce)); d.quadraticCurveTo(X(s * .4), Y(.385 + sourcil), X(s * .62), Y(.25 + sourcil + fronce * .3)); d.stroke();
  }
  d.strokeStyle = OMBRE; d.lineWidth = L(.026); d.beginPath(); d.moveTo(X(-.035), Y(-.4)); d.quadraticCurveTo(X(.01), Y(-.45), X(.06), Y(-.405)); d.stroke();
  const by = Y(-.62); d.strokeStyle = '#5a241d'; d.lineWidth = L(.026);
  if (bouche === 'sourire') { d.beginPath(); d.moveTo(X(-.21), by - L(.03)); d.quadraticCurveTo(X(.02), by + L(.115), X(.24), by - L(.05)); d.stroke(); d.beginPath(); d.moveTo(X(.215), by - L(.075)); d.lineTo(X(.255), by - L(.03)); d.stroke(); }
  if (bouche === 'rire') { d.beginPath(); d.moveTo(X(-.25), by - L(.05)); d.quadraticCurveTo(X(0), by + L(.0), X(.25), by - L(.05)); d.quadraticCurveTo(X(.17), by + L(.2), X(0), by + L(.2)); d.quadraticCurveTo(X(-.17), by + L(.2), X(-.25), by - L(.05)); d.fillStyle = '#7a2024'; d.fill(); d.save(); d.clip(); d.fillStyle = '#fff8ee'; d.fillRect(X(-.3), by - L(.08), L(.6), L(.115)); d.fillStyle = '#e87c72'; d.beginPath(); d.ellipse(X(.01), by + L(.19), L(.12), L(.065), 0, 0, 7); d.fill(); d.restore(); d.stroke(); }
  if (bouche === 'dents') { d.beginPath(); d.roundRect(X(-.17), by - L(.045), L(.34), L(.1), L(.035)); d.fillStyle = '#fff8ee'; d.fill(); d.stroke(); d.lineWidth = L(.012); d.beginPath(); d.moveTo(X(-.16), by + L(.005)); d.lineTo(X(.16), by + L(.005)); d.stroke(); }
  if (bouche === 'triste') { d.beginPath(); d.moveTo(X(-.14), by + L(.04)); d.quadraticCurveTo(X(0), by - L(.05), X(.14), by + L(.04)); d.stroke(); }
  if (bouche === 'oh' || bouche === 'chant') { d.fillStyle = '#7a2024'; d.beginPath(); d.ellipse(X(0), by + L(.02), L(.075), L(bouche === 'oh' ? .085 : .11), 0, 0, 7); d.fill(); d.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// ---- le crâne : une sphère resculptée, menton fin, joues rondes, petit nez
function crane() {
  const g = new T.SphereGeometry(1, 72, 56), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const bas = max(0, -y), av = max(0, z);
    x *= .9 - .3 * pow(bas, 2.1) + .05 * Math.exp(-pow((y + .32) / .22, 2)); z *= .95 - .1 * bas; if (z > 0) z = min(z, .84 + .06 * z) - .06 * pow(bas, 2); y *= y < 0 ? .98 : 1; z += .1 * pow(bas, 3) * av;
    const nez = Math.exp(-(x * x / .006 + pow((y + .35) / .085, 2))); z += nez * .12 * (av > 0 ? 1 : 0); z -= .05 * Math.exp(-(pow((abs(x) - .37) / .2, 2) + pow((y + .06) / .18, 2))) * (av > 0 ? 1 : 0);
    p.setXYZ(i, x, y, z); const f = z > .05; uv.setXY(i, f ? (x + 1) / 2 : .02, f ? (y + 1.1) / 2 : .3);
  }
  g.computeVertexNormals(); return g;
}
// ---- une mèche : ruban charnu qui s'affine, suit une courbe
function meche(pts, l, ep = .4, teinte = 0) {
  const cb = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = 14, m = 8, P = [], C = [], I = [], a = new T.Color(ARG), b = new T.Color(teinte ? '#cfc8e4' : '#ddd6ec'), cc = new T.Color, centre = new T.Vector3(0, .1, 0), ph = pts[0][0] * 9 + pts[0][2] * 5;
  for (let i = 0; i <= n; i++) { const t = i / n, o = cb.getPoint(t), d = cb.getTangent(t), out = o.clone().sub(centre).normalize(), cote = d.clone().cross(out).normalize(), nn = cote.clone().cross(d).normalize(), w = l * sqrt(max(0, 1 - pow(t, 1.8))) * (.62 + .38 * sin(min(1, t * 2.2) * PI / 2));
    const tour = t * 7.5 + ph; o.addScaledVector(cote, sin(tour) * l * .42 * liss(.2, .8, t)).addScaledVector(nn, cos(tour) * l * .3 * liss(.2, .8, t));
    for (let j = 0; j < m; j++) { const u = j / m * 2 * PI, q = o.clone().addScaledVector(cote, cos(u) * w).addScaledVector(nn, sin(u) * w * ep); P.push(q.x, q.y, q.z); cc.copy(a).lerp(b, liss(.35, 1, t) * .7 + (j % 4 === 0 ? .25 : 0)); C.push(cc.r, cc.g, cc.b); if (i < n) { const v = i * m + j, k = i * m + (j + 1) % m; I.push(v, k, v + m, k, k + m, v + m); } } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function coiffure() {
  const cal = new T.SphereGeometry(.97, 28, 14, 0, 2 * PI, 0, PI * .5).toNonIndexed(); { const n = cal.attributes.position.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) C.set([.9, .87, .95], i * 3); cal.setAttribute('color', new T.BufferAttribute(C, 3)); cal.deleteAttribute('uv'); cal.scale(.95, 1.06, 1).translate(0, .12, -.03); }
  const G = [], al = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, A = (th, h, r) => [sin(th) * r * .97, h, cos(th) * r];
  for (let r = 0; r < 2; r++) for (let i = 0, n = 15; i < n; i++) { const th = .95 + (i + r * .5) / (n - 1) * (2 * PI - 1.9), k = al(i + r * 40), L = (.72 + k * .38) * (r ? .8 : 1.08), t = (al(i * 3 + r) - .5) * .5; // nuque et côtés
    G.push(meche([A(th, .5, .84), A(th, .1, 1.06 + r * .06), A(th + t * .4, .1 - L * .62, 1.09 + k * .12 + r * .07), A(th + t, .02 - L, 1.02 + k * .34 + r * .12)], .25, .42, r)); }
  for (const [x, dx, y, l] of [[-.62, -.12, -.12, .17], [-.4, -.06, .06, .16], [-.16, .1, -.02, .15], [.08, .14, .16, .14], [.34, .16, .02, .16], [.6, .14, -.14, .17]]) G.push(meche([[x * .6, .72, .66], [x * .9, .5, .9], [x + dx * .5, (.5 + y) / 2, 1.0 - abs(x) * .2], [x + dx, y, .95 - abs(x) * .32]], l, .32)); // frange
  for (const s of [-1, 1]) G.push(meche([[s * .74, .5, .5], [s * .93, .1, .5], [s * .92, -.32, .5], [s * .74, -.74, .6]], .15, .4), meche([[s * .8, .4, .3], [s * 1.02, .0, .3], [s * 1.06, -.45, .28], [s * 1.2, -.8, .34]], .19, .4, 1));
  return mergeGeometries([cal, ...G.map(g => g.toNonIndexed())]);
}
const clef = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const d = c.getContext('2d'); d.fillStyle = '#e9b23c'; d.fillRect(0, 0, 256, 256); d.strokeStyle = '#8a5410'; d.lineWidth = 12; d.beginPath(); d.arc(128, 128, 108, 0, 7); d.stroke(); d.lineWidth = 15; d.lineCap = 'round'; d.beginPath(); d.moveTo(132, 128); d.bezierCurveTo(158, 128, 158, 166, 128, 166); d.bezierCurveTo(84, 166, 88, 110, 122, 92); d.bezierCurveTo(156, 72, 148, 34, 132, 42); d.bezierCurveTo(108, 54, 130, 130, 140, 196); d.bezierCurveTo(142, 218, 112, 218, 112, 200); d.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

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
  const t = new T.Group; t.name = 'visage'; const mv = mat({ map: textures.calme, emissive: 0xffffff, emissiveMap: textures.calme, emissiveIntensity: .2 }), mp = mat({ color: PEAU }), aj = (geo, m, x = 0, y = 0, z = 0, parent = t) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; parent.add(q); return q; };
  const face = aj(crane(), mv); face.receiveShadow = false; aj(coiffure(), mat({ vertexColors: true, side: T.DoubleSide, emissive: 0xfff4e6, emissiveIntensity: .16 }));
  for (const s of [-1, 1]) { const or = aj(new T.SphereGeometry(.2, 16, 12), mp, s * .87, -.16, .02); or.scale.set(.42, 1, .72); or.rotation.y = s * .4; } aj(new T.TorusGeometry(.1, .026, 8, 20), mat({ color: 0xe6b040, metalness: .8, roughness: .3 }), .95, -.42, .1);
  // accroché dans la pose de repos du squelette
  o.updateMatrixWorld(true); const os = o.getObjectByName('tete'); t.position.set(.052, .558, .122); t.rotation.set(.04, -.12, .2, 'ZYX'); t.scale.setScalar(.096); o.add(t); t.updateMatrixWorld(true); os.attach(t);
  const cou = aj(new T.CylinderGeometry(.034, .046, .11, 18), mp, .052, .462, .095, o); cou.updateMatrixWorld(true); (o.getObjectByName('buste') ?? os.parent).attach(cou);
  const med = aj(new T.CylinderGeometry(.034, .034, .012, 32), [mat({ color: 0xe6b040, metalness: .7, roughness: .3 }), mat({ map: clef(), metalness: .35, roughness: .4 }), mat({ color: 0xe6b040 })], 0, 0, 0, o); med.position.copy(incline(new T.Vector3(-.074, .597, .262))); med.rotation.set(PI / 2, 0, 0); med.quaternion.premultiply(PENCHE); med.updateMatrixWorld(true); os.attach(med);
  o.scale.multiplyScalar(ECH); o.position.y = .9509 * ECH; groupe.add(o); contour(groupe);
  const mx = new T.AnimationMixer(o), clips = Object.fromEntries(g.animations.map(a => [a.name, mx.clipAction(a)])); let cours, mine = 'calme', cl = 2.4, tenue = 0; for (const n of ['attaque', 'touche', 'vaincu']) if (clips[n]) { clips[n].setLoop(T.LoopOnce); clips[n].clampWhenFinished = true; }
  const montre = n => { const x = textures[n] ?? textures.calme; if (mv.map !== x) { mv.map = mv.emissiveMap = x; } };
  return { groupe, os, clips, get etat() { return cours; }, mine(n, duree = 0) { mine = n; tenue = duree; }, vitesse(v) { mx.timeScale = v; },
    jouer(n, fondu = .18) { if (!clips[n] || (cours === n && clips[n].loop === T.LoopRepeat)) return; const a = clips[cours], b = clips[n]; b.reset().play(); if (a && a !== b) { b.crossFadeFrom(a, fondu); } cours = n; },
    maj(dt) { mx.update(dt); os.scale.setScalar(TETE); if (tenue > 0 && (tenue -= dt) <= 0) mine = 'calme'; cl -= dt; if (cl < -.12) cl = 1.6 + Math.random() * 3.2; montre(cl < 0 && !['rire', 'chant'].includes(mine) ? 'ferme' : mine); } };
}
