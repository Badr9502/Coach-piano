// Têtes des habitants, dans le même style que Lior : crâne sculpté par profils, grands yeux peints, traits fins.
// L'unité est celle de la tête (demi-largeur .2 environ) ; U et DY font passer des mesures de Lior à celles-ci.
import { toile } from './echos2.js';
const { PI, abs, max, min, pow, sqrt, exp, sign } = Math, U = .25, DY = .015, mel = (a, b, k) => a + (b - a) * k;
// hauteur, demi-largeur, avant, arrière
const PROFIL = [[-1.16, .0, .60, .52], [-1.13, .13, .70, .40], [-1.04, .27, .755, .22], [-.88, .42, .77, .02], [-.68, .575, .775, -.28], [-.45, .69, .79, -.62], [-.2, .755, .785, -.84],
  [.05, .79, .775, -.93], [.3, .80, .79, -.94], [.55, .735, .74, -.84], [.78, .54, .56, -.62], [.94, .28, .3, -.33], [1.0, .0, 0, 0]];
function profil(y) {
  let i = 0; while (i < PROFIL.length - 2 && y > PROFIL[i + 1][0]) i++;
  const P = k => PROFIL[max(0, min(PROFIL.length - 1, k))], a = P(i), b = P(i + 1), h = b[0] - a[0], t = max(0, min(1, (y - a[0]) / h)), t2 = t * t, t3 = t2 * t;
  const m = (k, c) => { const u = P(k - 1), v = P(k + 1); return (v[c] - u[c]) / ((v[0] - u[0]) || 1) * h; };
  return [1, 2, 3].map(c => (2 * t3 - 3 * t2 + 1) * a[c] + (t3 - 2 * t2 + t) * m(i, c) + (3 * t2 - 2 * t3) * b[c] + (t3 - t2) * m(i + 1, c));
}
const bosse = (x, y, x0, y0, rx, ry) => exp(-(pow((x - x0) / rx, 2) + pow((y - y0) / ry, 2)));
// direction (x, y, z) d'une boule → point de la tête. machoire : mâchoire fine ; joue : pommettes rondes ; menton, long : bas du visage
export const formeTete = ({ machoire = .3, joue = .3, nez = 1, menton = .3, long = 1 } = {}) => (dx, dy, dz) => {
  const y = -.08 + 1.08 * dy, [w, a, b] = profil(y), r = sqrt(max(1e-9, 1 - dy * dy)), sx = dx / r, cz = dz / r, av = cz > 0, bas = max(0, min(1, (-.2 - y) / .6));
  const large = 1 + bas * ((.3 - machoire) * .45 + max(0, menton - .3) * .3);
  let x = max(0, w) * sign(sx) * pow(abs(sx), av ? .86 : 1) * large, z = (a + b) / 2 + (a - b) / 2 * (av ? pow(cz, .82) : -pow(-cz, 1));
  x += sign(x) * (.03 + .09 * joue) * exp(-pow((y + .5) / .3, 2)) * min(1, abs(x) * 2);
  if (av) z += cz * (.066 * nez * bosse(x, y, 0, -.41, .066, .09) + .05 * bosse(x, y, 0, -.24, .05, .16) - .05 * (bosse(abs(x), y, .34, -.1, .17, .13))
    + (.02 + .035 * joue) * bosse(abs(x), y, .46, -.36, .2, .14) + .022 * bosse(x, y, 0, -.72, .2, .07) - .02 * bosse(x, y, 0, -.83, .16, .05) + .035 * bosse(x, y, 0, -1.02, .17, .1));
  return [x * U, (y < -.4 ? -.4 + (y + .4) * long * .96 : y > .2 ? .2 + (y - .2) * .86 : y) * U + DY, z * U];
};

export const FENETRE = [-.2, .2, -.275, .17]; // zone du visage couverte par le dessin
// expressions, dans l'ordre d'EXPR : calme, cligne, parle, murmure, joie, volonte, douleur, vaincu
const MINES = [{}, { yeux: 'fermes' }, { bouche: 'parle' }, { bouche: 'oh' }, { yeux: 'plisses', bouche: 'rire', sourcil: .03 }, { bouche: 'dents', sourcil: -.05, fronce: .16 },
  { yeux: 'croix', bouche: 'triste', fronce: -.12 }, { yeux: 'fermes', bouche: 'triste', sourcil: .02, fronce: -.18 }];
function oeil(d, o, s, m, enc) {
  const { iris, cils = 2, lourd = 0 } = o, w = .2 * pow(o.l / .04, .7), h = .225 * pow(o.h / .05, .75), yeux = m.yeux ?? 'ouverts', trait = min(1.15, .75 + cils * .14);
  d.save(); d.translate(s * (o.x / .079) * .36, .115 - (o.y + .012) * 3); d.scale(s, 1); d.rotate(-.03 - (o.penche - .05) * .7); d.lineCap = d.lineJoin = 'round';
  if (yeux !== 'ouverts') {
    const k = yeux === 'plisses' ? -1 : 1; d.beginPath();
    if (yeux === 'croix') { d.moveTo(w * .85, -h * .45); d.lineTo(-w * .6, 0); d.lineTo(w * .85, h * .45); }
    else { d.moveTo(-w, h * .2 * k); d.quadraticCurveTo(0, h * .85 * k, w * 1.1, h * .05 * k); }
    d.strokeStyle = 'rgba(255,205,165,.13)'; d.lineWidth = .105 * trait; d.stroke(); d.strokeStyle = enc; d.lineWidth = .052 * trait; d.stroke(); // liseré clair : lisible aussi sur peau foncée
    if (yeux !== 'croix') {
      if (cils > 1) { d.lineWidth = .026; d.beginPath(); d.moveTo(w * .85, h * .2 * k); d.lineTo(w * 1.24, h * (k > 0 ? .4 : -.02)); d.stroke(); } }
    d.restore(); return;
  }
  const H = 1 - lourd * .42, haut = () => { d.moveTo(-w, h * .12); d.bezierCurveTo(-w * .75, -h * 1.05 * H, w * .45, -h * 1.2 * H, w * 1.02, -h * .22); };
  const amande = () => { d.beginPath(); haut(); d.bezierCurveTo(w * .95, h * .62, w * .3, h * .98, -w * .1, h * .94); d.bezierCurveTo(-w * .6, h * .9, -w * .95, h * .6, -w, h * .12); };
  amande(); d.fillStyle = o.blanc || '#fffaf3'; d.fill(); d.save(); amande(); d.clip(); d.translate(-w * .06, 0);
  const g = d.createLinearGradient(0, -h * .9, 0, h * .9); g.addColorStop(0, iris[0]); g.addColorStop(.3, iris[0]); g.addColorStop(.95, iris[2] || iris[1]);
  if (iris[2]) g.addColorStop(.65, iris[1]);
  d.fillStyle = g; d.beginPath(); d.ellipse(0, -h * .02, w * .6, h * .96, 0, 0, 7); d.fill(); d.lineWidth = .02; d.strokeStyle = enc; d.stroke();
  d.fillStyle = '#1c0f18'; d.beginPath(); d.ellipse(0, -h * .04, w * .28, h * .4, 0, 0, 7); d.fill();
  d.fillStyle = iris[1]; d.globalAlpha = .55; d.beginPath(); d.ellipse(0, h * .6, w * .36, h * .2, 0, 0, 7); d.fill(); d.globalAlpha = 1;
  d.fillStyle = 'rgba(74,34,62,.32)'; d.fillRect(-w * 1.4, -h * 1.4, w * 2.8, h * (.8 + .5 * lourd));
  d.fillStyle = '#fff'; d.beginPath(); d.ellipse(-w * .26 * s, -h * .34 * H, w * .21, h * .22, 0, 0, 7); d.fill(); d.beginPath(); d.ellipse(w * .26 * s, h * .36, w * .1, h * .1, 0, 0, 7); d.fill(); d.restore();
  // paupière en plein et délié, cil du coin, dessous léger, pli
  d.strokeStyle = enc; d.lineWidth = .042 * trait; d.beginPath(); haut(); if (cils) d.lineTo(w * 1.24, -h * .34); d.stroke();
  for (let i = 1; i < cils; i++) { d.lineWidth = .024; d.beginPath(); d.moveTo(w * (1 - i * .1), -h * (.3 + i * .16)); d.lineTo(w * (1.32 - i * .12), -h * (.46 + i * .26)); d.stroke(); }
  d.lineWidth = .015; d.beginPath(); d.moveTo(w * .95, h * .3); d.quadraticCurveTo(w * .4, h * 1.02, -w * .3, h * .96); d.stroke();
  d.globalAlpha = .45; d.lineWidth = .017; d.beginPath(); d.moveTo(-w * .7, -h * 1.02 * H); d.quadraticCurveTo(w * .1, -h * 1.42 * H, w * .95, -h * .74 * H); d.stroke(); d.globalAlpha = 1; d.restore();
}
function sourcil(d, o, s, m) {
  const F = (m.fronce ?? 0) + o.penche * .28, y = -.2 - (m.sourcil ?? 0) - (o.y - .068) * 2.4, l = o.l / .036; d.strokeStyle = o.c; d.lineCap = 'round'; d.lineWidth = .016 + o.e * 2.7;
  d.beginPath(); d.moveTo(s * .16, y + F * .7); d.quadraticCurveTo(s * .37 * l, y - .1 - o.e, s * .58 * l, y - F * .3); d.stroke();
}
function bouche(d, o, m) {
  const y = .71 - (o.y + .128) * 2.4, l = o.l / .043, L = .235 * l, forme = m.bouche ?? (o.ouverte ? 'rire' : o.chat ? 'chat' : 'sourire');
  d.save(); d.translate((o.x || 0) / U, y); d.strokeStyle = o.encre; d.fillStyle = o.dedans || '#7a2024'; d.lineCap = d.lineJoin = 'round'; d.lineWidth = .025 * (o.ep / .0058);
  const ouvre = (w, h) => { const b = () => { d.beginPath(); d.moveTo(-w, -.05); d.quadraticCurveTo(0, 0, w, -.05); d.bezierCurveTo(w * .8, h, w * .35, h, 0, h); d.bezierCurveTo(-w * .35, h, -w * .8, h, -w, -.05); d.closePath(); };
    b(); d.fill(); d.save(); d.clip(); d.fillStyle = '#e87c72'; d.beginPath(); d.ellipse(0, h, w * .5, h * .42, 0, 0, 7); d.fill(); if (o.dents) { d.fillStyle = '#fff8ee'; d.fillRect(-w, -.08, w * 2, .075 + h * .16); } d.restore(); b(); d.stroke(); };
  if (forme === 'sourire') { const k = (o.sourire ?? .4) * .2; d.beginPath(); d.moveTo(-L * .85, -.03); d.quadraticCurveTo(0, .03 + k, L * .9, -.04); d.stroke();
    if (o.fossettes !== false) { d.beginPath(); d.moveTo(L * .84, -.07); d.lineTo(L * .98, -.02); d.stroke(); } }
  else if (forme === 'chat') { d.beginPath(); d.moveTo(-L, -.05); d.quadraticCurveTo(-L * .5, .09, 0, -.02); d.quadraticCurveTo(L * .5, .09, L, -.05); d.stroke(); }
  else if (forme === 'rire') ouvre(L, .15 * min(1.1, o.ouverte || 1)); else if (forme === 'parle') ouvre(L * .66, .12);
  else if (forme === 'oh') { d.beginPath(); d.ellipse(0, 0, .055, .055, 0, 0, 7); d.fill(); d.stroke(); }
  else if (forme === 'dents') { d.beginPath(); d.roundRect(-L * .68, -.045, L * 1.36, .095, .035); d.fillStyle = '#fff8ee'; d.fill(); d.stroke(); d.lineWidth = .011; d.beginPath(); d.moveTo(-L * .64, .003); d.lineTo(L * .64, .003); d.stroke(); }
  else { d.beginPath(); d.moveTo(-L * .55, .04); d.quadraticCurveTo(0, -.055, L * .55, .04); d.stroke(); }
  d.restore();
}
// les rides : pattes d'oie, plis du sourire, front
function rides(d, c) { d.strokeStyle = c; d.lineWidth = .014; d.lineCap = 'round'; const t = (...P) => { d.beginPath(); d.moveTo(P[0], P[1]); d.quadraticCurveTo(...P.slice(2)); d.stroke(); };
  for (const s of [-1, 1]) { t(s * .6, .16, s * .65, .16, s * .69, .13); t(s * .6, .22, s * .65, .24, s * .68, .25); t(s * .2, .47, s * .33, .54, s * .335, .68); t(s * .2, .38, s * .36, .44, s * .5, .36); } t(-.2, -.4, 0, -.43, .2, -.4); }
// même atlas de 8 expressions que visage() d'echos2 ; o.ombre : couleur de l'ombre sous les cheveux
export function visageAnime(cle, o) {
  const [x0, x1, y0, y1] = FENETRE, W = 512, H = Math.round(W * (y1 - y0) / (x1 - x0)), k = W / (x1 - x0);
  const t = toile(cle, W * 4, H * 2, d => { MINES.forEach((m, e) => {
    const cx = (e % 4) * W, cy = (e >> 2) * H; d.save(); d.beginPath(); d.rect(cx + 2, cy + 2, W - 4, H - 4); d.clip();
    const tete = () => d.setTransform(k, 0, 0, -k, cx - x0 * k, cy + y1 * k), lior = () => d.setTransform(k * U, 0, 0, k * U, cx - x0 * k, cy + (y1 - DY) * k);
    tete(); o.fond?.(d, e); lior();
    let g = d.createLinearGradient(0, -.55, 0, -.08); g.addColorStop(0, o.ombre + 'b0'); g.addColorStop(1, o.ombre + '00'); d.fillStyle = g; d.fillRect(-1, -.75, 2, .7);
    if (o.joues) for (const s of [-1, 1]) { const X = s * .5, Y = .42, r = o.joues.r / .036 * .2; g = d.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, o.joues.c + '78'); g.addColorStop(.5, o.joues.c + '40'); g.addColorStop(1, o.joues.c + '00'); d.fillStyle = g; d.fillRect(X - r, Y - r, r * 2, r * 2); }
    if (o.rides) rides(d, o.rides);
    d.strokeStyle = o.nez; d.lineWidth = .025; d.lineCap = 'round'; d.beginPath(); d.moveTo(-.045, .455); d.quadraticCurveTo(0, .49, .045, .455); d.stroke();
    bouche(d, o.bouche, m); for (const s of [-1, 1]) { oeil(d, o.yeux, s, m, o.encre); sourcil(d, o.sourcils, s, m); }
    tete(); d.transform(1.1, 0, 0, 1, 0, -.026); o.dessus?.(d, e); d.restore();
  }); }).clone();
  t.repeat.set(.25, .5); t.needsUpdate = true; return t;
}
