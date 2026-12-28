// Lior : corps sculpté dans Blender (modeles/lior.glb), tête, coiffure et médaillon sculptés ici et accrochés à l'os de la tête.
import { T, contour, mergeGeometries } from '../formes.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const { sin, cos, PI, abs, max, min, pow, sqrt } = Math, liss = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const PEAU = '#c98a5e', OMBRE = '#a2603f', JOUE = '#d9764f', BRUN = '#3a1d18', ARG = '#fffdf8';

// ---- dix allures possibles. oeil : [largeur, hauteur, écart, inclinaison], larg/menton/joue : forme du visage, tete : taille
export const STYLES = {
  1: { nom: 'Boucles', coupe: 'boucles', oeil: [.182, .185, .335, -.05], tete: 1.24 },
  2: { nom: 'Mèches vives', coupe: 'pointes', oeil: [.19, .15, .33, .1], sourcils: 1.5, fronce: .05, menton: 1.04, tete: 1.24, bouche: 'coin' },
  3: { nom: 'Cheveux longs', coupe: 'longs', oeil: [.185, .165, .335, .0], larg: .94, menton: 1.03, sourcils: .7, tete: 1.2 },
  4: { nom: 'Tresse', coupe: 'tresse', oeil: [.19, .2, .335, -.02], larg: .97, tete: 1.3, bouche: 'rire' },
  5: { nom: 'Carré et lunettes', coupe: 'carre', oeil: [.18, .21, .345, -.05], larg: .98, menton: .92, joue: .04, lunettes: 1, sourcils: .8, tete: 1.36 },
  6: { nom: 'Grosses boucles', coupe: 'frise', oeil: [.185, .2, .345, -.04], joue: .05, menton: .95, taches: 1, tete: 1.32, bouche: 'rire' },
  7: { nom: 'Mèche mystérieuse', coupe: 'voile', oeil: [.195, .135, .335, .08], larg: .93, menton: 1.06, sourcils: .9, tete: 1.2, bouche: 'coin' },
  8: { nom: 'Locks et perles', coupe: 'locks', oeil: [.185, .165, .34, .03], larg: 1.02, sourcils: 1.3, tete: 1.24 },
  9: { nom: 'Coupe courte', coupe: 'court', oeil: [.18, .16, .335, .02], larg: .98, menton: 1.02, sourcils: 1.3, tete: 1.22, bouche: 'coin' },
  10: { nom: 'Enfant', coupe: 'enfant', oeil: [.215, .27, .37, -.04], larg: 1.05, menton: .8, joue: .09, nez: .55, sourcils: .8, tete: 1.62 },
};
let ST = STYLES[1];
// ---- le visage peint : une image par expression
const MINES = { calme: {}, joie: { bouche: 'rire', sourcil: .02, yeux: 'ouverts' }, rire: { bouche: 'rire', yeux: 'plisses', sourcil: .03 }, effort: { bouche: 'dents', sourcil: -.05, fronce: .16 }, peine: { bouche: 'triste', sourcil: .03, fronce: -.18 }, surprise: { bouche: 'oh', sourcil: .07, grand: 1.12 }, ferme: { yeux: 'fermes' }, chant: { bouche: 'chant', yeux: 'fermes', sourcil: .03 } };
function visage({ bouche = ST.bouche ?? 'sourire', yeux = 'ouverts', sourcil = 0, fronce = 0, grand = 1 }) {
  const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const d = c.getContext('2d'), X = x => (x + 1) / 2 * N, Y = y => (.9 - y) / 2 * N, L = v => v / 2 * N; d.lineCap = d.lineJoin = 'round'; d.fillStyle = PEAU; d.fillRect(0, 0, N, N);
  let g = d.createLinearGradient(0, Y(.55), 0, Y(.1)); g.addColorStop(0, '#8e5440'); g.addColorStop(1, 'rgba(142,84,64,0)'); d.fillStyle = g; d.fillRect(0, 0, N, Y(.1));
  for (const s of [-1, 1]) { g = d.createRadialGradient(X(s * .5), Y(-.42), 0, X(s * .5), Y(-.42), L(.2)); g.addColorStop(0, 'rgba(222,112,78,.38)'); g.addColorStop(1, 'rgba(222,112,78,0)'); d.fillStyle = g; d.fillRect(0, 0, N, N); }
  for (const s of [-1, 1]) {
    d.save(); const [ow, oh, oe, oi] = ST.oeil; d.translate(X(s * oe), Y(-.115)); d.scale(s, 1); d.rotate(-oi); const w = L(ow), h = L(oh) * grand;
    if (yeux === 'ouverts') {
      const amande = () => { d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.bezierCurveTo(w * .95, h * .62, w * .3, h * .98, -w * .1, h * .94); d.bezierCurveTo(-w * .6, h * .9, -w * .95, h * .6, -w, h * .12); };
      amande(); d.fillStyle = '#fffaf3'; d.fill(); d.save(); amande(); d.clip(); d.translate(-w * .06, 0);
      g = d.createLinearGradient(0, -h * .9, 0, h * .9); g.addColorStop(0, '#6b3208'); g.addColorStop(.45, '#d07a0c'); g.addColorStop(1, '#ffc83c'); d.fillStyle = g; d.beginPath(); d.ellipse(0, -h * .04, w * .6, h * .98, 0, 0, 7); d.fill(); d.lineWidth = L(.018); d.strokeStyle = '#4a2006'; d.stroke();
      d.fillStyle = '#26100a'; d.beginPath(); d.ellipse(0, -h * .04, w * .3, h * .42, 0, 0, 7); d.fill(); d.fillStyle = '#fff'; d.beginPath(); d.ellipse(-w * .26 * s, -h * .36, w * .22, h * .23, 0, 0, 7); d.fill(); d.beginPath(); d.ellipse(w * .26 * s, h * .36, w * .1, h * .1, 0, 0, 7); d.fill();
      d.fillStyle = 'rgba(74,34,52,.34)'; d.fillRect(-w * 1.4, -h * 1.4, w * 2.8, h * .78); d.restore();
      d.strokeStyle = BRUN; d.lineWidth = L(.042); d.beginPath(); d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05, w * .45, -h * 1.2, w * 1.02, -h * .22); d.lineTo(w * 1.26, -h * .34); d.stroke(); d.lineWidth = L(.016); d.beginPath(); d.moveTo(w * .95, h * .3); d.quadraticCurveTo(w * .4, h * 1.02, -w * .3, h * .96); d.stroke(); d.strokeStyle = OMBRE; d.lineWidth = L(.018); d.beginPath(); d.moveTo(-w * .7, -h * 1.02); d.quadraticCurveTo(w * .1, -h * 1.42, w * .95, -h * .74); d.stroke();
    } else { const k = yeux === 'plisses' ? -1 : 1; d.strokeStyle = BRUN; d.lineWidth = L(.05); d.beginPath(); d.moveTo(-w, h * .2 * k); d.quadraticCurveTo(0, h * .85 * k, w * 1.1, h * .05 * k); d.stroke(); if (k > 0) { d.lineWidth = L(.03); d.beginPath(); d.moveTo(w * .8, h * .3); d.lineTo(w * 1.1, h * .48); d.stroke(); } }
    d.restore(); d.strokeStyle = '#cfc4d6'; const F = fronce + (ST.fronce ?? 0), sy = ST.oeil[1] - .185 + sourcil; d.lineWidth = L(.045 * (ST.sourcils ?? 1)); d.beginPath(); d.moveTo(X(s * .15), Y(.13 + sy - F * .7)); d.quadraticCurveTo(X(s * .36), Y(.245 + sy), X(s * .57), Y(.15 + sy + F * .3)); d.stroke();
  }
  d.strokeStyle = OMBRE; d.lineWidth = L(.026); d.beginPath(); d.moveTo(X(-.045), Y(-.455)); d.quadraticCurveTo(X(0), Y(-.49), X(.045), Y(-.455)); d.stroke();
  if (ST.taches) { d.fillStyle = 'rgba(134,72,44,.5)'; for (const [x, y] of [[-.52, -.4], [-.43, -.46], [-.35, -.39], [-.25, -.45], [.25, -.45], [.35, -.39], [.43, -.46], [.52, -.4]]) { d.beginPath(); d.arc(X(x), Y(y), L(.016), 0, 7); d.fill(); } }
  const by = Y(-.71); d.strokeStyle = '#5a241d'; d.lineWidth = L(.026);
  if (bouche === 'sourire') { d.beginPath(); d.moveTo(X(-.21), by - L(.03)); d.quadraticCurveTo(X(.02), by + L(.115), X(.24), by - L(.05)); d.stroke(); d.beginPath(); d.moveTo(X(.215), by - L(.075)); d.lineTo(X(.255), by - L(.03)); d.stroke(); }
  if (bouche === 'coin') { d.beginPath(); d.moveTo(X(-.17), by + L(.005)); d.quadraticCurveTo(X(.06), by + L(.05), X(.23), by - L(.055)); d.stroke(); d.beginPath(); d.moveTo(X(.2), by - L(.08)); d.lineTo(X(.25), by - L(.035)); d.stroke(); }
  if (bouche === 'rire') { d.beginPath(); d.moveTo(X(-.25), by - L(.05)); d.quadraticCurveTo(X(0), by + L(.0), X(.25), by - L(.05)); d.quadraticCurveTo(X(.17), by + L(.15), X(0), by + L(.15)); d.quadraticCurveTo(X(-.17), by + L(.15), X(-.25), by - L(.05)); d.fillStyle = '#7a2024'; d.fill(); d.save(); d.clip(); d.fillStyle = '#fff8ee'; d.fillRect(X(-.3), by - L(.08), L(.6), L(.115)); d.fillStyle = '#e87c72'; d.beginPath(); d.ellipse(X(.01), by + L(.19), L(.12), L(.065), 0, 0, 7); d.fill(); d.restore(); d.stroke(); }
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
const forme = (x, y, z) => [x * (ST.larg ?? 1) + Math.sign(x) * (ST.joue ?? 0) * Math.exp(-pow((y + .5) / .3, 2)) * min(1, abs(x) * 2), y < -.4 ? -.4 + (y + .4) * (ST.menton ?? 1) : y, z];
function crane() {
  const n = 88, m = 72, P = [], UV = [], I = [];
  for (let i = 0; i <= n; i++) { const k = i / n, y = -.08 - 1.08 * cos(k * PI), [w, a, b] = profil(y), c = (a + b) / 2, d = (a - b) / 2;
    for (let j = 0; j <= m; j++) { const th = j / m * 2 * PI + PI, sx = sin(th), cz = cos(th), av = cz > 0; let x = max(0, w) * Math.sign(sx) * pow(abs(sx), av ? .86 : 1), z = c + d * (av ? pow(cz, .82) : -pow(-cz, 1));
      if (av) { const q = cz; z += q * (.115 * (ST.nez ?? 1) * bosse(x, y, 0, -.41, .062, .085) + .06 * bosse(x, y, 0, -.24, .05, .16) - .055 * (bosse(x, y, .34, -.1, .17, .13) + bosse(x, y, -.34, -.1, .17, .13)) + .03 * (bosse(x, y, .46, -.36, .2, .14) + bosse(x, y, -.46, -.36, .2, .14)) + .022 * bosse(x, y, 0, -.72, .2, .07) - .02 * bosse(x, y, 0, -.83, .16, .05) + .035 * bosse(x, y, 0, -1.02, .17, .1)); }
      const f = z > -.05; P.push(...forme(x, y, z)); UV.push(f ? (x + 1) / 2 : .02, f ? (y + 1.1) / 2 : .3); if (i < n && j < m) { const v = i * (m + 1) + j; I.push(v, v + 1, v + m + 1, v + 1, v + m + 2, v + m + 1); } } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// ---- une mèche : feuille charnue, creusée d'une arête, qui boucle au bout
function meche(pts, l, ep = .4, ombre = 0, boucle = 0) {
  const cb = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = 12, m = 8, P = [], C = [], I = [], clair = new T.Color('#fffdfb'), sombre = new T.Color('#c9c0dc'), cc = new T.Color, centre = new T.Vector3(0, .0, 0);
  for (let i = 0; i <= n; i++) { const t = i / n, o = cb.getPoint(t), d = cb.getTangent(t), out = o.clone().sub(centre).normalize(), cote = d.clone().cross(out).normalize(), nn = cote.clone().cross(d).normalize(), w = l * pow(sin(PI * pow(.16 + .84 * t, .8)), .72) + .002, r = pow(t, 2.2) * boucle; o.addScaledVector(cote, r);
    for (let j = 0; j < m; j++) { const u = j / m * 2 * PI, su = sin(u), q = o.clone().addScaledVector(cote, cos(u) * w).addScaledVector(nn, su * w * ep * (su > 0 ? 1.25 : .5)); P.push(q.x, q.y, q.z); const lum = min(1, .25 + .55 * max(0, su) + .5 * sin(min(1, t * 1.25) * PI) * (.6 + .4 * su)) * (1 - ombre); cc.copy(sombre).lerp(clair, max(0, lum)); C.push(cc.r, cc.g, cc.b); if (i < n) { const v = i * m + j, k = i * m + (j + 1) % m; I.push(v, k, v + m, k, k + m, v + m); } } }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// ---- coiffures : chacune rend la liste de ses mèches
const alea = i => { const s = sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
// point sur la tête, à l'angle th (0 = devant), à la hauteur h, écarté de e
const A = (th, h, e = 0) => { const [w, a, b] = profil(max(-1.1, h)), sx = sin(th), cz = cos(th), W = h < -.45 ? max(w, .62) : w, B = h < -.3 ? min(b, -.78) : b, F = h < -.3 && cz < .5 ? .6 : a; return [(max(0, W) + e) * sx * (ST.larg ?? 1), h, (F + B) / 2 + ((F - B) / 2 + e) * cz]; };
// suite de points [angle, hauteur, écart]
const M = (pts, l, ep = .42, o = 0, c = 0) => meche(pts.map(q => A(...q)), l, ep, o, c);
function calotte() { const g = new T.SphereGeometry(1, 30, 16, 0, 2 * PI, 0, PI * .56).toNonIndexed(), p = g.attributes.position, n = p.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { C.set([.62, .58, .74], i * 3); const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), f = Z > 0 ? 1 - .5 * (1 - liss(.28, .5, Y)) * liss(0, .4, Z) : 1; p.setXYZ(i, X * .93 * f * (ST.larg ?? 1), Y * 1.0 + .05, Z * (Z > 0 ? 1.0 * f : .98) - .02); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
// arrière en rangs : [nombre, haut, bas, écart, largeur, ombre], pointe = envol du bout
const rangs = (G, L, pointe = .12, boucle = .3, de = 1.5) => L.forEach(([n, h0, bas, e, l, o], r) => { for (let i = 0; i < n; i++) { const th = de + (i + (r % 2) * .5) / (n - .5) * 2 * (PI - de), k = alea(i * 7 + r * 31), v = (alea(i * 3 + r * 5) - .5) * .3, dos = max(0, -cos(th)), h = h0 - .15 * dos * r, x = e * (1 - .22 * dos * r), b = bas - k * .16; G.push(M([[th, h, .02], [th + v * .3, h - (h - b) * .38, x + .03], [th + v * .8, h - (h - b) * .74, x + .05], [th + v * 1.3, b, x + .05 + pointe * .55], [th + v * 1.6, b - .02 + pointe * .15, x + .08 + pointe * (.8 + .4 * k)]], l, .42, o, (k - .5) * boucle)); } });
const COUPES = {
  boucles(G) { rangs(G, [[9, .1, -.8, .1, .2, .3], [10, .32, -.56, .17, .21, .12], [11, .5, -.26, .22, .21, 0]]);
    for (const s of [-1, 1]) G.push(M([[s * 1.05, .55, .04], [s * 1.12, .2, .13], [s * 1.1, -.12, .1], [s * 1.0, -.4, .07]], .13, .42, .05, -s * .12), M([[s * 1.35, .6, .04], [s * 1.42, .3, .2], [s * 1.5, .06, .24], [s * 1.62, -.16, .32]], .19, .42, 0, s * .16));
    for (const [a, b, h, l, c, o, e] of [[-1.0, -1.16, .04, .17, -.2, .05, .2], [-.72, -.98, .17, .17, -.22, 0, .21], [-.42, -.66, .2, .18, -.2, .1, .19], [-.1, -.34, .16, .16, -.17, 0, .19], [.1, .0, .06, .115, .12, .06, .17], [.24, .3, .22, .17, .2, 0, .2], [.52, .7, .18, .18, .22, .08, .2], [.82, 1.02, .14, .17, .22, 0, .21], [1.08, 1.2, .0, .16, .18, .05, .2]]) G.push(M([[a * .7, .86, .06], [a * .95, .64, .2], [(a + b) / 2, .42, .2], [b, h, e], [b - Math.sign(c) * .1, h + .02, e + .09]], l, .45, o, c)); },
  pointes(G) { rangs(G, [[8, .1, -.7, .12, .24, .28], [9, .32, -.38, .24, .26, .1], [9, .48, -.08, .34, .25, 0]], .42, 0);
    for (const s of [-1, 1]) G.push(M([[s * 1.02, .6, .05], [s * 1.08, .2, .13], [s * 1.02, -.2, .1], [s * .9, -.66, .06]], .15, .4, 0), M([[s * 1.3, .6, .05], [s * 1.36, .3, .26], [s * 1.45, .06, .42], [s * 1.55, -.06, .66]], .22, .4, .05));
    for (const [a, b, h, l] of [[-.95, -1.15, -.02, .2], [-.6, -.62, .06, .2], [-.22, -.36, -.06, .18], [.02, .06, -.2, .15], [.35, .5, .08, .2], [.75, .86, .02, .2], [1.05, 1.24, .0, .18]]) G.push(M([[a * .6, .88, .06], [a * .9, .62, .22], [(a + b) / 2, .34, .2], [b, h, .11]], l, .4, abs(a) > .5 ? .05 : 0)); },
  longs(G) { rangs(G, [[9, .1, -1.5, .1, .24, .25], [10, .36, -1.35, .16, .25, .08]], .06, .16, 1.35);
    for (const s of [-1, 1]) { G.push(M([[s * .08, .9, .05], [s * .5, .6, .17], [s * .95, .15, .14], [s * 1.1, -.45, .1], [s * 1.05, -1.1, .12], [s * .95, -1.55, .1]], .2, .4, 0, -s * .1), M([[s * .12, .92, .03], [s * .72, .62, .15], [s * 1.2, .1, .18], [s * 1.35, -.6, .16], [s * 1.3, -1.35, .2]], .24, .4, .08, s * .1), M([[s * .06, .88, .07], [s * .3, .6, .2], [s * .66, .22, .15], [s * .86, -.16, .1]], .13, .4, .03, s * .05)); } },
  tresse(G) { rangs(G, [[9, .1, -.5, .08, .22, .25], [10, .38, -.42, .12, .22, .08]], .0, .1, 1.4);
    for (const s of [-1, 1]) G.push(M([[s * 1.0, .6, .04], [s * 1.08, .2, .12], [s * 1.0, -.25, .1], [s * .88, -.74, .1]], .12, .42, 0, s * .1));
    for (const [a, b, h, l] of [[.5, -.95, .02, .22], [.42, -.62, .12, .2], [.36, -.26, .16, .19], [.42, .5, .16, .18], [.5, .9, .1, .2], [.6, 1.15, .02, .18]]) G.push(M([[a * .6, .9, .05], [(a * 2 + b) / 3, .64, .19], [(a + b * 2) / 3, .38, .2], [b, h, .13]], l, .42, b < 0 ? 0 : .06, b < 0 ? -.1 : .1));
    // la tresse : maillons croisés qui passent sur l'épaule
    const c = new T.CatmullRomCurve3([[.5, -.45, -.72], [.92, -.8, -.4], [1.05, -1.1, .3], [.86, -1.55, .82], [.72, -2.1, .98], [.7, -2.6, .98]].map(q => new T.Vector3(...q)));
    for (let i = 0; i < 22; i++) { const t = i / 23, p = c.getPoint(t), d = c.getTangent(t), k = i % 2 ? 1 : -1, w = .19 - .06 * t, cote = new T.Vector3(1, 0, -.35).addScaledVector(d, -d.x + .35 * d.z).normalize(); const u = p.clone().addScaledVector(cote, k * w * .75).addScaledVector(d, -.08), v = p.clone().addScaledVector(cote, -k * w * .35).addScaledVector(d, .2); G.push(meche([u.toArray(), u.clone().lerp(v, .5).add(new T.Vector3(0, 0, .06)).toArray(), v.toArray()], w * .72, .8, i % 2 ? .1 : 0)); }
    const f = c.getPoint(1); for (let k = -1; k < 2; k++) G.push(meche([[f.x, f.y + .1, f.z], [f.x + k * .07, f.y - .12, f.z + .03], [f.x + k * .05, f.y - .36, f.z]], .08, .6)); },
  carre(G) { rangs(G, [[10, .1, -.82, .1, .25, .22], [11, .38, -.74, .17, .26, .04]], -.05, .0, 1.25);
    for (const s of [-1, 1]) G.push(M([[s * .9, .7, .05], [s * 1.08, .3, .17], [s * 1.12, -.2, .17], [s * 1.02, -.68, .14], [s * .9, -.86, .06]], .24, .4, 0));
    for (let i = 0; i < 8; i++) { const a = -.98 + i * .28; G.push(M([[a * .6, .9, .05], [a * .92, .64, .19], [a, .4, .19], [a * 1.02, .13 + .05 * abs(a), .12]], .165, .42, i % 2 ? .07 : 0)); } },
  frise(G) { const N = 330; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 1.62, th = i * 2.39996, av = cos(th), k = alea(i), h = y * .98; if (av > .35 && h < .2 + .1 * k || h < -.62) continue; const [x, yy, z] = A(th, min(.9, h), .16 + .17 * k * (h < .45 ? 1 : .3)), l = .13 + .05 * alea(i + 300); // chaque boucle est un petit ressort
      const c = [], ax = alea(i + 50) * 6.3; for (let q = 0; q <= 6; q++) { const u = q / 6 * 5.4 + ax; c.push([x + cos(u) * l * .62, yy + sin(u) * l * .62 + (q / 6 - .5) * l * .5, z + sin(u * .5 + ax) * l * .3]); } G.push(meche(c, l * .56, .95, k * .22)); } },
  voile(G) { rangs(G, [[9, .1, -.86, .1, .22, .28], [10, .34, -.7, .15, .23, .1]], .05, .12);
    for (const s of [-1, 1]) G.push(M([[s * 1.05, .6, .05], [s * 1.12, .15, .13], [s * 1.08, -.35, .1], [s * .96, -.86, .08]], .16, .4, .04));
    for (const [b, h, l, o] of [[-1.05, -.5, .22, .06], [-.8, -.56, .22, 0], [-.52, -.46, .22, .04], [-.24, -.2, .18, 0]]) G.push(M([[.42, .92, .05], [.1 + b * .2, .68, .2], [b * .72, .28, .2], [b, h * .5, .15], [b * 1.02, h, .1]], l, .4, o, -.06));
    for (const [b, h, l] of [[.62, .16, .17], [.92, .0, .19], [1.15, -.12, .16]]) G.push(M([[.44, .92, .05], [.52, .66, .18], [(.5 + b) / 2, .4, .18], [b, h, .13]], l, .4, .04, .08)); },
  locks(G) { const lock = (th, h0, bas, e, k) => { const p = [[th, h0, .05], [th * 1.02, h0 - .22, e], [th * 1.03, (h0 + bas) / 2, e + .05], [th * 1.03, bas, e + .04 + k * .06]].map(q => new T.Vector3(...A(...q))), g = new T.TubeGeometry(new T.CatmullRomCurve3(p), 14, .078, 7), q = g.attributes.position, n = q.count, C = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = Math.floor(i / 8), v = a % 2 ? 1 : .9, u = p[0], r = a % 2 ? 1.0 : .97; C.set([.98 * v * r, .96 * v * r, v], i * 3); } g.setAttribute('color', new T.BufferAttribute(C, 3)); g.deleteAttribute('uv'); G.push(g); };
    for (let r = 0; r < 3; r++) { const n = 13 - r; for (let i = 0; i < n; i++) { const th = 1.12 + (i + (r % 2) * .5) / (n - .5) * 2 * (PI - 1.12), k = alea(i + r * 20); lock(th, .2 + r * .2, -.98 + r * .14 + k * .22, .1 + r * .07, k); } }
    for (const [a, h] of [[-1.05, -.62], [-.86, -.1], [-.62, .14], [-.38, .2], [.4, .2], [.62, .1], [.86, -.2], [1.05, -.7]]) lock(a, .78, h, .17, .3); },
  court(G) { rangs(G, [[11, .1, -.42, .04, .17, .28], [12, .34, -.24, .09, .17, .1], [12, .52, .04, .12, .16, 0]], .05, .1);
    for (const s of [-1, 1]) G.push(M([[s * 1.12, .5, .03], [s * 1.16, .2, .08], [s * 1.16, -.18, .05]], .11, .4, .1));
    for (const [a, h, e] of [[-1.05, .24, .16], [-.75, .36, .22], [-.45, .42, .26], [-.15, .4, .28], [.15, .44, .28], [.45, .38, .25], [.75, .32, .2], [1.05, .22, .15]]) G.push(M([[a * .7, .9, .05], [a * .86, .72, .2], [a + .06, .56, .27], [a + .18, h, e], [a + .3, h + .04, e + .1]], .17, .45, 0, .14)); },
  enfant(G) { rangs(G, [[8, .1, -.62, .12, .27, .25], [9, .36, -.42, .2, .28, .06]], .2, .2);
    for (const s of [-1, 1]) G.push(M([[s * .98, .62, .05], [s * 1.06, .25, .16], [s * 1.08, -.15, .16], [s * 1.12, -.5, .22]], .2, .44, 0, s * .16));
    for (const [a, b, h, l, c] of [[-.9, -.98, .12, .24, -.1], [-.5, -.6, .2, .24, -.08], [-.1, -.16, .14, .22, .1], [.3, .32, .22, .23, .1], [.72, .86, .14, .24, .12]]) G.push(M([[a * .6, .9, .06], [a * .92, .66, .22], [(a + b) / 2, .42, .22], [b, h, .14]], l, .5, 0, c)); },
};
function coiffure() { const G = []; COUPES[ST.coupe](G); return mergeGeometries([calotte(), ...G.map(g => { const q = g.index ? g.toNonIndexed() : g; for (const k in q.attributes) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; })]); }
const clef = () => { const c = document.createElement('canvas'); c.width = c.height = 256; const d = c.getContext('2d'); d.fillStyle = '#e9b23c'; d.fillRect(0, 0, 256, 256); d.strokeStyle = '#8a5410'; d.lineWidth = 12; d.beginPath(); d.arc(128, 128, 108, 0, 7); d.stroke(); d.lineWidth = 15; d.lineCap = 'round'; d.beginPath(); d.moveTo(132, 128); d.bezierCurveTo(158, 128, 158, 166, 128, 166); d.bezierCurveTo(84, 166, 88, 110, 122, 92); d.bezierCurveTo(156, 72, 148, 34, 132, 42); d.bezierCurveTo(108, 54, 130, 130, 140, 196); d.bezierCurveTo(142, 218, 112, 218, 112, 200); d.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };

// ---- la pose : le modèle d'origine a le bras tendu et le buste de biais. On corrige les os après chaque animation ; la correction s'efface pour lancer un sort.
const LACET = -.34, POSE = { tete: [0, .46, -.17], brasD: null, avantD: null };
const ECH = 2.75 / 1.9;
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
export async function creerLior(style = 1) {
  const g = await charger(), groupe = new T.Group, o = g.scene; let peau;
  o.traverse(m => { if (m.isSkinnedMesh) { peau = m; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; } });
  ST = STYLES[style] ?? STYLES[1]; const TETE = ST.tete;
  redresser(peau);
  const mat = (x = {}) => new T.MeshStandardMaterial({ roughness: .75, ...x }), textures = Object.fromEntries(Object.entries(MINES).map(([k, v]) => [k, visage(v)]));
  const t = new T.Group; t.name = 'visage'; const mv = mat({ map: textures.calme, emissive: 0xffffff, emissiveMap: textures.calme, emissiveIntensity: .32 }), mp = mat({ color: PEAU }), aj = (geo, m, x = 0, y = 0, z = 0, parent = t) => { const q = new T.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; parent.add(q); return q; };
  const bijoux = [], bij = q => (bijoux.push(q), q), face = aj(crane(), mv); face.receiveShadow = false; const tif = aj(coiffure(), mat({ vertexColors: true, side: T.DoubleSide, emissive: 0xfff6ee, emissiveIntensity: .24 }));
  for (const s of [-1, 1]) { const or = aj(new T.SphereGeometry(.2, 16, 12), mp, s * .82 * (ST.larg ?? 1), -.2, -.02); or.scale.set(.4, 1.05, .72); or.rotation.set(0, s * .5, -s * .12); const cr = aj(new T.TorusGeometry(.105, .026, 8, 16, 4.6), mat({ color: OMBRE }), s * .885 * (ST.larg ?? 1), -.17, .03); cr.rotation.set(0, s * 1.1, s * .2); } bij(aj(new T.TorusGeometry(.1, .026, 8, 20), mat({ color: 0xf0b83c, metalness: .15, roughness: .35, emissive: 0x6a4200, emissiveIntensity: .5 }), .9, -.5, .0));
  if (ST.lunettes) { const mo = mat({ color: 0xf0b83c, metalness: .15, roughness: .35, emissive: 0x6a4200, emissiveIntensity: .5 }); for (const s of [-1, 1]) { bij(aj(new T.TorusGeometry(.25, .024, 8, 36), mo, s * .34, -.13, .92)).rotation.y = s * .22; const b = bij(aj(new T.CylinderGeometry(.018, .018, .85, 6), mo, s * .72, -.1, .45)); b.rotation.set(PI / 2, 0, -s * .28); } const po = bij(aj(new T.TorusGeometry(.09, .018, 6, 12, PI), mo, 0, -.12, .96)); po.scale.y = .5; }
  if (ST.coupe === 'locks') { const mo = mat({ color: 0xf0b83c, metalness: .15, roughness: .35, emissive: 0x6a4200, emissiveIntensity: .5 }); for (const [a, h] of [[-1.05, -.5], [1.05, -.56], [.86, -.08], [-.86, .02]]) { const b = bij(aj(new T.CylinderGeometry(.105, .105, .12, 12), mo)); b.position.set(...A(a * 1.03, h, .21)); } }
  if (ST.coupe === 'tresse') aj(new T.TorusGeometry(.13, .05, 8, 16), mat({ color: 0x2b46a8 }), .7, -2.56, .98).rotation.x = PI / 2;
  // accroché dans la pose de repos du squelette
  o.updateMatrixWorld(true); const os = o.getObjectByName('tete'); t.position.set(.052, .558, .122); t.rotation.set(.04, -.12, .2, 'ZYX'); t.scale.setScalar(.096); o.add(t); t.updateMatrixWorld(true); os.attach(t);
  const cou = aj(new T.CylinderGeometry(.034, .046, .11, 18), mp, .052, .462, .095, o); cou.updateMatrixWorld(true); (o.getObjectByName('buste') ?? os.parent).attach(cou);
  // col du manteau rabattu et col de chemise, ouverts devant
  const col = (pts, m, ouvert, y) => { const q = aj(new T.LatheGeometry(new T.CatmullRomCurve3(pts.map(([a, b]) => new T.Vector3(a, b, 0))).getPoints(14).map(v => new T.Vector2(v.x, v.y)), 40, .42 + ouvert, 2 * PI - 2 * ouvert), m, .05, .447 + y, .09, o); const p = q.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const f = cos(Math.atan2(p.getX(i), p.getZ(i)) - .42); p.setY(i, p.getY(i) - .045 * max(0, f) + .012 * max(0, -f)); } q.geometry.computeVertexNormals(); q.rotation.set(0, 0, .06); q.updateMatrixWorld(true); o.getObjectByName('torse').attach(q); };
  col([[.188, -.05], [.16, .004], [.116, .046], [.088, .06], [.073, .046], [.066, .0]], mat({ color: 0xf2bc28, side: T.DoubleSide }), .62, 0); col([[.09, .05], [.08, .07], [.068, .078], [.058, .05], [.05, -.01]], mat({ color: 0xf6f1ea, side: T.DoubleSide }), .38, .004);
  const med = aj(new T.CylinderGeometry(.034, .034, .012, 32), [mat({ color: 0xe6b040, metalness: .7, roughness: .3 }), mat({ map: clef(), metalness: .35, roughness: .4 }), mat({ color: 0xe6b040 })], 0, 0, 0, o); med.position.copy(incline(new T.Vector3(-.074, .597, .262))); med.rotation.set(PI / 2, 0, 0); med.quaternion.premultiply(PENCHE); med.updateMatrixWorld(true); os.attach(med);
  o.scale.multiplyScalar(ECH); o.position.y = .9509 * ECH; groupe.add(o); contour(tif, .005); tif.userData.sansTrait = true; for (const b of bijoux) b.userData.sansTrait = true; contour(groupe);
  const mx = new T.AnimationMixer(o), clips = Object.fromEntries(g.animations.map(a => [a.name, mx.clipAction(a)])); let cours, mine = 'calme', cl = 2.4, tenue = 0; for (const n of ['attaque', 'touche', 'vaincu']) if (clips[n]) { clips[n].setLoop(T.LoopOnce); clips[n].clampWhenFinished = true; }
  // vers : direction voulue de l'os au repos, dans le repère du modèle
  const vers = (a, b) => new T.Quaternion().setFromUnitVectors(new T.Vector3(...a).normalize(), new T.Vector3(...b).normalize()), Q = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, 'YXZ')), corr = [];
  const regler = (nom, C, geste) => { const b = o.getObjectByName(nom), P = new T.Quaternion; b.parent.getWorldQuaternion(P); const W = o.getWorldQuaternion(new T.Quaternion).invert(); P.premultiply(W); corr.push({ b, geste, base: b.quaternion.clone(), D: P.clone().invert().multiply(C).multiply(P) }); };
  o.updateMatrixWorld(true); const bras = vers([-.08, -.01, .18], [-.42, -.9, .12]);
  regler('tete', Q(...POSE.tete), 0); regler('brasD', bras, 1); const rb = bras.clone().invert(), av = vers(new T.Vector3(-.08, .01, .15).applyQuaternion(bras).toArray(), [-.2, -.9, .42]); regler('avantD', rb.multiply(av).multiply(bras), 1);
  regler('dos1', Q(-.5, 0, 0), 2); regler('dos2', Q(-.3, 0, 0), 2); regler('gauche1', Q(0, 0, .3), 2);
  let geste = 0, but = 0; const I0 = new T.Quaternion, dq = new T.Quaternion; o.rotation.y = LACET;
  const montre = n => { const x = textures[n] ?? textures.calme; if (mv.map !== x) { mv.map = mv.emissiveMap = x; } };
  return { groupe, os, clips, get etat() { return cours; }, mine(n, duree = 0) { mine = n; tenue = duree; }, vitesse(v) { mx.timeScale = v; },
    jouer(n, fondu = .18) { if (!clips[n] || (cours === n && clips[n].loop === T.LoopRepeat)) return; const a = clips[cours], b = clips[n]; b.reset().play(); if (a && a !== b) { b.crossFadeFrom(a, fondu); } cours = n; },
    lever(v) { but = v; },
    maj(dt) { for (const c of corr) c.b.quaternion.copy(c.base); mx.update(dt); const g1 = cours === 'attaque' ? 1 : but; geste += (g1 - geste) * (1 - Math.exp(-dt * 9)); for (const c of corr) { c.base.copy(c.b.quaternion); c.b.quaternion.premultiply(dq.copy(I0).slerp(c.D, c.geste ? 1 - geste : 1)); } os.scale.setScalar(TETE); if (tenue > 0 && (tenue -= dt) <= 0) mine = 'calme'; cl -= dt; if (cl < -.12) cl = 1.6 + Math.random() * 3.2; montre(cl < 0 && !['rire', 'chant'].includes(mine) ? 'ferme' : mine); } };
}
