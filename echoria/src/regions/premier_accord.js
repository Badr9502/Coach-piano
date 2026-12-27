// La Salle du Premier Accord : amphithéâtre blanc au-dessus des nuages, là où le monde a été joué.
// symphonie(k) : les k premières régions rejoignent l'orchestre (pupitre allumé, portée dans le ciel, vision peinte au loin).
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, fbm, M, peint, nu, V, imageRond } from '../decor.js';
import { Ciel, liberer } from '../ciel.js';
const { sin, cos, PI, max, min, pow, hypot } = Math;
const CX = 0, CZ = -11, SCENE = [0, -14], hex = c => new T.Color(c);
// Couleur de chaque région, dans l'ordre de l'histoire, puis le huitième pupitre.
const NOMS = ['Aubépin', 'Mado Velours', 'Brann Tonnerre', 'Nérine', 'Zahir', 'Ixe', 'Ombeline', ''];
const TEINTES = [0x5fc85a, 0x7f7cff, 0xff6a3a, 0x35c8dc, 0xffb93a, 0xff5cc0, 0xa678ff, 0xfff2d8];
const ANGLES = [-76, -55, -34, -13, 13, 34, 55, 76].map(a => a * PI / 180);
const PUPITRES = ANGLES.map(a => [SCENE[0] + sin(a) * 11, SCENE[1] - cos(a) * 11]);
export const sol = () => 0;

// ───────── ciel : une aube dorée, et sa version muette d'un blanc de craie ─────────
const AUBE = [
  [0, 0x7f86cc, 0x4c549e, 0x2c3478, 0x181e54, 0xc4c8f4, 0x6a6ab4, 0xf0f2ff, 0x5a62a0, [0xaab4ff, 0x4c4a70, 1.5], [0xc0ccff, 1.5], 1, [-.16, .3, -1]],
  [5, 0xe8a8b0, 0x9a80c0, 0x5058a8, 0x283080, 0xf4c4d4, 0x8a78bc, 0xfff0e0, 0xa088b8, [0xc0b8ff, 0x6a5468, 1.5], [0xffc0b0, 1.9], .5, [-.16, .2, -1]],
  [7, 0xffcf80, 0xffae84, 0x86aee4, 0x3a7cd0, 0xfff8e6, 0xe6a0b4, 0xfff0b0, 0xf4bc90, [0xaeb0f4, 0x8a6a68, 1.12], [0xffd498, 2.7], 0, [-.16, .3, -1]],
  [12, 0xfff2d0, 0xbfe4f4, 0x6cbcf0, 0x3a88d8, 0xffffff, 0xb8c4ea, 0xfffbe0, 0xe0e8ec, [0xb8ccff, 0x8a8070, 1.1], [0xffeabc, 2.4], 0, [-.16, .5, -1]],
  [18.5, 0xffc070, 0xf490a0, 0x8a78cc, 0x3c50a8, 0xffdcb8, 0xb87cb0, 0xffe8b0, 0xe0a0a4, [0xccb4ff, 0x7a5c5c, 1.55], [0xffb478, 2.8], .1, [-.16, .2, -1]],
  [24, 0x7f86cc, 0x4c549e, 0x2c3478, 0x181e54, 0xc4c8f4, 0x6a6ab4, 0xf0f2ff, 0x5a62a0, [0xaab4ff, 0x4c4a70, 1.5], [0xc0ccff, 1.5], 1, [-.16, .3, -1]]];
const MUET = [0, 0xdcdfe6, 0xc6cbd6, 0xaab1c0, 0x8d95a8, 0xe6e8ee, 0xaeb4c2, 0xe8eaf0, 0xc8ccd6, [0xd4dae8, 0x8e909c, 1.25], [0xe4e8f4, 1.15], 0, [-.16, .3, -1]];
const versMuet = (L, v) => L.map(q => q.map((a, i) => {
  const b = MUET[i], coul = (x, y) => hex(y).lerp(hex(x), v).getHex(), n = (x, y) => y + (x - y) * v;
  if (!i || i === 12) return a; if (i === 11) return n(a, b); if (i === 9) return [coul(a[0], b[0]), coul(a[1], b[1]), n(a[2], b[2])];
    return i === 10 ? [coul(a[0], b[0]), n(a[1], b[1])] : coul(a, b);
}));
// Hors de la zone réveillée, ici, tout devient craie : la nuit bleue des autres régions est remplacée par du blanc-gris.
function craie(m) {
  const avant = m.onBeforeCompile, cle = m.customProgramCacheKey();
  m.onBeforeCompile = s => { avant(s); s.fragmentShader = s.fragmentShader.replace('min(l,.5)*vec3(.5,.6,.8)*.62+vec3(.004,.007,.016)',
    '(min(l,1.1)*.84+.08)*vec3(.95,.98,1.06)'); };
  m.customProgramCacheKey = () => cle + 'craie'; return m;
}
const mat = (c, o, v) => craie(M(c, o, v)), pc = (g, c) => nu(peint(g, () => c)), toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h;
  return [c, c.getContext('2d')]; };
const texture = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
const BLANC = C(0xe6dac8), CREME = C(0xd6c0a8), OMBRE = C(0xb09cb4), OR = C(0xe6b04a), BRONZE = C(0xa8743c);
const tour = (pts, n = 20) => new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), n);

// ───────── les sept visions, peintes à la main par le code (768 × 768, base dans les nuages) ─────────
const PEINDRE = (() => {
  const S = 768, deg = (x, y0, y1, ...c) => { const g = x.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => g.addColorStop(i / (c.length - 1), k)); return g; };
  const rond = (x, X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const forme = (x, c, ...p) => { x.fillStyle = c; x.beginPath(); p.forEach((q, i) => i ? q.length > 2 ? x.quadraticCurveTo(...q) : x.lineTo(...q) : x.moveTo(...q));
    x.closePath(); x.fill(); };
  const trait = (x, c, l, ...p) => { x.strokeStyle = c; x.lineWidth = l; x.lineCap = 'round'; x.beginPath();
    p.forEach((q, i) => i ? q.length > 4 ? x.bezierCurveTo(...q) : q.length > 2 ? x.quadraticCurveTo(...q) : x.lineTo(...q) : x.moveTo(...q)); x.stroke(); };
  // boule de feuillage en trois tons : ombre, corps, lumière par touches
  const touffe = (x, X, Y, r, [o, m, l]) => {
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; rond(x, X + cos(a) * r * .62, Y + sin(a) * r * .5 + r * .1, r * .5, o); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; rond(x, X + cos(a) * r * .5 - r * .06, Y + sin(a) * r * .4 - r * .06, r * .45, m); }
    for (let i = 0; i < 7; i++) rond(x, X - r * .22 + al(-.42, .42) * r, Y - r * .38 + al(-.2, .2) * r, r * al(.12, .24), l);
  };
  const colline = (x, y, h, c, s) => { x.fillStyle = c; x.beginPath(); x.moveTo(60, S); for (let i = 0; i <= 60; i++) { const u = i / 60;
    x.lineTo(60 + u * 648, y - sin(u * PI) * h - sin(u * 9 + s) * h * .12); } x.lineTo(708, S); x.fill(); };
  const coupole = (x, X, Y, r, c, l) => {
    forme(x, c, [X - r * .8, Y], [X - r * 1.35, Y - r * .9, X - r * .3, Y - r * 1.4], [X - r * .06, Y - r * 1.6, X, Y - r * 2.1], [X + r * .06, Y - r * 1.6, X + r * .3,
      Y - r * 1.4], [X + r * 1.35, Y - r * .9, X + r * .8, Y]);
    forme(x, l, [X - r * .62, Y - r * .15], [X - r * .98, Y - r * .85, X - r * .2, Y - r * 1.32], [X - r * .5, Y - r * .7, X - r * .3, Y - r * .1]);
      rond(x, X, Y - r * 2.1, r * .09, '#fff0b0');
  };
  return [
    x => { // Sylvaria : l'arbre-harpe
      colline(x, 610, 120, '#8fc4a0', 1); for (let i = 0; i < 9; i++) touffe(x, 120 + i * 66, 560 - sin(i / 8 * PI) * 60, 44, ['#4f9a80', '#6cb88a', '#a4d89a']);
      for (const d of [0, 10]) { const c = d ? '#a8765a' : '#6a4650', l = d ? 20 : 46; trait(x, c, l, [270 - d, 650], [190 - d, 480, 210 - d, 330, 330 - d, 250]);
        trait(x, c, l * .9, [500 - d, 650], [430 - d, 500, 560 - d, 400, 520 - d, 270]); trait(x, c, l * .7, [330, 252 - d], [420, 330 - d, 520, 272 - d]); }
      ['#ffe28a', '#fff2c0', '#ffd070', '#fff6d8', '#ffc870', '#fff0b0', '#ffe49a'].forEach((c, i) => trait(x, c, 5, [300 + i * 29, 275 + sin(i / 6 * PI) * 22], [300 + i * 26,
        618]));
      for (const [X, Y, r] of [[215, 225, 78], [330, 150, 92], [455, 130, 96], [570, 200, 84], [150, 310, 54], [630, 300, 56], [395, 215, 60]]) touffe(x, X, Y, r, ['#3f8a5a',
        '#74bd52', '#e0e070']);
      colline(x, 690, 90, '#5fa858', 3); for (let i = 0; i < 8; i++) touffe(x, 130 + i * 72, 668 - sin(i / 7 * PI) * 34, 40, ['#3c8a52', '#62b050', '#b8dc62']);
    },
    x => { // Jazzara : les toits de minuit
      x.fillStyle = '#ffeeb4'; x.beginPath(); x.arc(560, 170, 84, -2.1, 2.3); x.arc(516, 176, 72, 1.75, -1.55, true); x.closePath(); x.fill();
      const tours = (n, base, h, c, f, l) => { for (let i = 0; i < n; i++) { const w = l * al(.8, 1.15), X = 90 + i * (588 / n) + al(-6, 6),
        t = (.45 + .55 * sin((i + .5) / n * PI)) * h * al(.7, 1.1), Y = base - t; x.fillStyle = deg(x, Y, base, ...c); x.fillRect(X, Y, w, t + 200);
        if (i % 3 === 0) forme(x, c[0], [X - 4, Y], [X + w / 2, Y - w * .8], [X + w + 4, Y]); else if (i % 3 === 1) { x.fillStyle = c[0];
          x.fillRect(X + w * .2, Y - 22, w * .6, 24); trait(x, c[0], 4, [X + w / 2, Y], [X + w / 2, Y - 58]); }
        if (f) for (let a = 0; a < 3; a++) for (let b = 0; b < t / 30 - 1; b++) if (al() < .62) { x.fillStyle = al() < .75 ? '#ffd772' : '#ff9ad0';
          x.fillRect(X + w * (.16 + a * .27), Y + 16 + b * 30, w * .15, 15); } } };
      tours(9, 640, 330, ['#7a76d8', '#a08ae0'], false, 74); tours(8, 680, 330, ['#433c98', '#6a50b4'], true, 78); tours(7, 730, 190, ['#2c2a72', '#48388c'], true, 88);
      // trompette-enseigne au néon
      trait(x, '#ff8ac8', 22, [255, 385], [450, 385]); trait(x, '#ffe0f0', 9, [255, 385], [450, 385]);
        forme(x, '#ffb0d8', [440, 372], [500, 365, 525, 325], [525, 445], [500, 405, 440, 398]); trait(x, '#ffd0e8', 9, [310, 385], [300, 440, 390, 440, 380, 385]);
        [320, 345, 370].forEach(X => trait(x, '#ffd0e8', 8, [X, 382], [X, 352]));
    },
    x => { // Volkaris : le volcan et sa forteresse
      for (const [X, Y, r] of [[400, 150, 70], [340, 110, 60], [460, 95, 78], [530, 60, 60], [400, 60, 62], [590, 95, 46]]) { rond(x, X, Y + 12, r, '#a0506c');
        rond(x, X - 6, Y, r * .9, '#e08a7a'); rond(x, X - 14, Y - 14, r * .6, '#ffc89a'); }
      forme(x, deg(x, 230, 700, '#7a4064', '#a85a68', '#d88a78'), [60, 720], [270, 560, 325, 235], [392, 262, 462, 228], [520, 560, 720, 720]);
        forme(x, 'rgba(255,190,140,.45)', [110, 710], [270, 560, 325, 235], [350, 250], [320, 560, 240, 710]);
      forme(x, '#fff0a0', [328, 236], [392, 262, 460, 230], [392, 292, 328, 236]);
      for (const [c, l] of [['#ff5a2a', 30], ['#ffb040', 16], ['#fff0a0', 6]]) { trait(x, c, l, [385, 255], [350, 380, 430, 440, 380, 600]);
        trait(x, c, l * .8, [430, 250], [470, 380, 480, 440, 560, 620]); trait(x, c, l * .6, [350, 250], [310, 400, 280, 480, 230, 640]); }
      for (const [X, w, Y] of [[120, 72, 480], [196, 100, 540], [560, 104, 520], [650, 60, 460]]) { x.fillStyle = deg(x, Y, 720, '#5a3458', '#94506a');
        x.fillRect(X, Y, w, 260); for (let i = 0; i < 4; i++) x.fillRect(X - 6 + i * (w + 12) / 3.6, Y - 20, w / 6, 24); x.fillStyle = '#ffc050';
        x.fillRect(X + w * .4, Y + 34, w * .2, 34); }
      forme(x, '#ffcf60', [150, 455], [112, 400], [138, 404], [128, 356], [176, 414], [150, 412]);
    },
    x => { // Néréide : une goutte de mer qui flotte, avec son récif
      const g = x.createRadialGradient(330, 260, 30, 384, 380, 300); g.addColorStop(0, '#d8fff4'); g.addColorStop(.4, '#74dce0'); g.addColorStop(.85, '#2f94c8');
        g.addColorStop(1, '#2468ac'); rond(x, 384, 390, 292, g); x.save(); x.beginPath(); x.arc(384, 390, 290, 0, 7); x.clip();
      for (let i = 0; i < 6; i++) forme(x, 'rgba(240,255,240,.17)', [220 + i * 62, 80], [250 + i * 62, 80], [200 + i * 90, 640], [110 + i * 90, 640]);
      colline(x, 620, 60, '#2f7fae', 2); for (const [X, Y, h, c, l] of [[210, 640, 190, '#ff7a92', '#ffc0b8'], [330, 650, 130, '#ffb45a', '#ffe0a0'], [470, 650, 220, '#f07ac8',
        '#ffc0ec'], [570, 630, 150, '#ff8a6a', '#ffd0a8']]) for (let k = -2; k <= 2; k++) { const X1 = X + k * h * .24, Y1 = Y - h * (1 - Math.abs(k) * .17);
        trait(x, c, h * .12, [X, Y], [X + k * 10, Y - h * .5, X1, Y1]); trait(x, l, h * .035, [X - 4, Y - h * .3], [X + k * 10 - 4, Y - h * .55, X1 - 4, Y1]);
        rond(x, X1, Y1, h * .085, l); }
      // une baleine passe, portée au flanc
      forme(x, '#2c5a9c', [240, 300], [300, 215, 420, 235], [500, 250, 556, 200], [552, 246, 590, 262], [540, 272, 500, 300], [400, 372, 240, 300]);
        forme(x, '#cfeef0', [246, 304], [330, 352, 440, 322], [340, 330, 246, 304]); rond(x, 288, 286, 6, '#fff');
        forme(x, '#234a86', [380, 318], [370, 380, 420, 386], [420, 340, 420, 316]);
      for (let i = 0; i < 22; i++) { const X = al(150, 620), Y = al(160, 520); trait(x, 'rgba(255,255,255,.75)', 2.5, [X, Y], [X + .1, Y]); x.beginPath();
        x.arc(X, Y, al(3, 11), 0, 7); x.lineWidth = 2; x.stroke(); }
      colline(x, 700, 60, '#e8d49a', 0); x.restore(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 9; x.beginPath(); x.arc(384, 390, 274, 3.5, 4.6); x.stroke();
    },
    x => { // Solmara : palais flottants au-dessus des dunes
      rond(x, 400, 235, 150, 'rgba(255,240,180,.75)');
      const palais = (X, Y, e) => {
        forme(x, '#b87858', [X - 150 * e, Y], [X - 90 * e, Y + 130 * e, X, Y + 170 * e], [X + 90 * e, Y + 130 * e, X + 150 * e, Y]);
          forme(x, '#e0a474', [X - 150 * e, Y], [X - 100 * e, Y + 100 * e, X - 30 * e, Y + 130 * e], [X - 40 * e, Y]);
        for (const [a, w, h] of [[-104, 38, 92], [104, 38, 92], [-52, 56, 120], [52, 56, 120], [0, 80, 150]]) { x.fillStyle = deg(x, Y - h * e, Y, '#fff4d8', '#f0c090');
          x.fillRect(X + (a - w / 2) * e, Y - h * e, w * e, h * e + 2); coupole(x, X + a * e, Y - h * e, w * .56 * e, a ? '#28a8a8' : '#e89a30', a ? '#8ae8d8' : '#ffe08a');
          forme(x, '#8a4a70', [X + (a - w * .2) * e, Y], [X + (a - w * .2) * e, Y - 40 * e], [X + a * e, Y - 66 * e, X + (a + w * .2) * e, Y - 40 * e], [X + (a + w * .2) * e,
          Y]); }
        for (let i = -3; i < 4; i++) touffe(x, X + i * 42 * e, Y + 6 * e, 17 * e, ['#4a8a58', '#70b45a', '#c0dc70']); };
      palais(200, 330, .62); palais(590, 270, .5); palais(405, 430, 1.05);
      forme(x, deg(x, 580, 760, '#ffd888', '#f0a868'), [50, 768], [50, 680], [220, 590, 400, 660], [560, 720, 718, 620], [718, 768]);
        forme(x, '#e09464', [50, 768], [220, 650, 400, 660], [330, 690, 300, 768]);
    },
    x => { // Néonys : tours de lumière
      const L = [[110, 60, 300], [180, 76, 430], [268, 64, 350], [340, 92, 560], [440, 70, 410], [520, 84, 480], [612, 56, 290]];
      for (const [X, w, h] of L) { const Y = 700 - h; x.fillStyle = deg(x, Y, 740, '#5a5ae0', '#8a6cf0', '#f09ad8'); x.beginPath();
        x.roundRect(X, Y, w, h + 80, [w * .45, w * .45, 0, 0]); x.fill(); x.fillStyle = 'rgba(180,240,255,.35)'; x.beginPath();
        x.roundRect(X + w * .1, Y + 12, w * .26, h + 60, 12); x.fill();
        for (let k = 0; k < h / 26 - 2; k++) { x.fillStyle = k % 5 === 2 ? '#ff7ad0' : '#7af4f0'; const q = w * (.28 + .34 * al());
          x.fillRect(X + w * .5 - q / 2 + 6, Y + 40 + k * 26, q, 9); } trait(x, '#ffd0f4', 4, [X + w / 2, Y], [X + w / 2, Y - 44]); rond(x, X + w / 2, Y - 46, 7, '#fff'); }
      for (const [y, c] of [[455, '#ff8adc'], [560, '#6af0f0']]) { trait(x, c, 14, [70, y + 50], [260, y - 50, 480, y + 70, 700, y - 30]);
        trait(x, '#fff', 4, [70, y + 50], [260, y - 50, 480, y + 70, 700, y - 30]); }
      for (let i = 0; i < 17; i++) { const h = 40 + 90 * Math.abs(sin(i * 1.3)); x.fillStyle = deg(x, 720 - h, 740, '#7af4f0', '#ff7ad0'); x.beginPath();
        x.roundRect(96 + i * 34, 720 - h, 22, h + 40, 8); x.fill(); }
    },
    x => { // Noctaria : la cathédrale aux cierges
      const f = (X, w, Y, p) => { x.fillStyle = deg(x, Y, 740, '#5e4a94', '#8a66b4', '#c896c8'); x.fillRect(X - w / 2, Y, w, 768 - Y);
        forme(x, '#46387c', [X - w * .62, Y], [X, Y - p], [X + w * .62, Y]); forme(x, '#7c64b0', [X - w * .62, Y], [X, Y - p], [X - w * .12, Y]);
        trait(x, '#ffe0a0', 5, [X, Y - p], [X, Y - p - 34]); trait(x, '#ffe0a0', 5, [X - 10, Y - p - 22], [X + 10, Y - p - 22]); };
      const vitre = (X, Y, w, h, c) => { forme(x, '#3a2c68', [X - w * .65, Y + h], [X - w * .65, Y], [X - w * .5, Y - w, X, Y - w * 1.6], [X + w * .5, Y - w, X + w * .65, Y],
        [X + w * .65, Y + h]); forme(x, c, [X - w * .45, Y + h - 5], [X - w * .45, Y], [X - w * .35, Y - w * .8, X, Y - w * 1.25], [X + w * .35, Y - w * .8, X + w * .45, Y],
        [X + w * .45, Y + h - 5]); trait(x, '#3a2c68', 3, [X, Y - w], [X, Y + h]); };
      f(130, 50, 500, 110); f(638, 50, 500, 110); f(196, 66, 430, 130); f(572, 66, 430, 130); f(270, 92, 320, 200); f(498, 92, 320, 200); f(384, 176, 390, 190);
      [[270, 380], [498, 380], [270, 520], [498, 520]].forEach(([X, Y], i) => vitre(X, Y, 34, 74, ['#ffc860', '#ff8ab0', '#8ad0ff', '#ffc860'][i]));
        [[196, 500], [572, 500], [130, 560], [638, 560]].forEach(([X, Y]) => vitre(X, Y, 24, 60, '#ffd070'));
      rond(x, 384, 440, 72, '#3a2c68'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283;
        rond(x, 384 + cos(a) * 48, 440 + sin(a) * 48, 12.5, ['#ff8a70', '#ffd060', '#7ad8f0', '#d890ff'][i % 4]);
        rond(x, 384 + cos(a + .26) * 25, 440 + sin(a + .26) * 25, 6, '#fff0c0'); } rond(x, 384, 440, 14, '#fff6d0');
      vitre(384, 606, 62, 130, '#ffb850'); for (const [X, Y] of [[90, 300], [160, 250], [620, 240], [680, 310], [384, 110]]) trait(x, '#46387c', 6, [X - 24, Y - 8], [X - 10,
        Y - 20, X, Y], [X + 10, Y - 20, X + 24, Y - 8]);
    }
  ].map((f, i) => () => {
    const [c, x] = toile(S, S); semence(40 + i); const h = x.createRadialGradient(384, 400, 60, 384, 400, 384), t = '#' + hex(TEINTES[i]).lerp(hex(0xfff0d0),
      .45).getHexString(); h.addColorStop(0, t + 'dd'); h.addColorStop(.55, t + '88'); h.addColorStop(1, t + '00'); x.fillStyle = h; x.fillRect(0, 0, S, S); f(x);
    // le bas se perd dans des boules de nuage
    for (let k = 0; k < 40; k++) { const u = k % 20 / 19, r = al(26, 52), Y = (k < 20 ? 690 : 735) + al(-14, 14) - sin(u * PI) * 14;
      rond(x, 40 + u * 688, Y + 8, r, k < 20 ? 'rgba(226,186,210,.9)' : 'rgba(255,226,214,.95)'); rond(x, 36 + u * 688, Y - 2, r * .86, k < 20 ? '#fbe2dc' : '#fff8ea'); }
    x.globalCompositeOperation = 'destination-in'; const b = x.createLinearGradient(0, 0, S, 0); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(.13, '#000');
      b.addColorStop(.87, '#000'); b.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = b; x.fillRect(0, 0, S, S); return texture(c);
  });
})();

class PremierAccord {
  constructor(scene, { dense = 1 } = {}) {
    this.nom = 'La Salle du Premier Accord'; this.s = scene; this.dense = dense; this.g = new T.Group; scene.add(this.g); semence(11); this.obst = []; this.sol = sol;
      this.temps = 0; this.k = 0; this.allumes = Array(7).fill(0);
    this.ciel = new Ciel(scene, { brume: [55, 190], nuages: 18, ombres: 22, table: AUBE }); this.soleil = this.ciel.soleil; this.soleil.shadow.normalBias = .14;
      this.soleil.shadow.bias = -.0012; this.lieux = { depart: [0, 16], boss: [...SCENE], pupitres: PUPITRES };
    this.#dallage(); this.#gradins(); this.#orgues(); this.#parvis(); this.#pupitres(); this.#verdure(); this.#nuees(); this.#visions(); this.#air();
    this.vie = 1; this.heure(7); this.etat(1, 90, 0, 0); const q = globalThis.location?.search?.match(/[?&]sym=(\d)/); if (q) this.symphonie(+q[1], true);
  }
  aj(geo, m, ombre = true) { const o = new T.Mesh(Array.isArray(geo) ? mergeGeometries(geo) : geo, m); o.castShadow = ombre; o.receiveShadow = true; this.g.add(o); return o; }
  bouger(x, z, r = .4) {
    x = max(-13, min(13, x)); z = max(-26, min(18, z)); for (const [a, b, q] of this.obst) { const d = hypot(x - a, z - b), m = q + r;
      if (d < m && d > 1e-4) { x = a + (x - a) / d * m; z = b + (z - b) / d * m; } }
    if (z < CZ) { const d = hypot(x - CX, z - CZ), m = 15.3 - r; if (d > m) { x = CX + (x - CX) / d * m; z = CZ + (z - CZ) / d * m; } } return [max(-13, min(13, x)), z];
  }
  // sol de marbre peint : dalles rayonnantes, portée d'or en cercle autour de la scène, étoile des sept couleurs
  #dallage() {
    const N = 2048, T0 = 60, e = N / T0, [c, x] = toile(N, N), X = a => (a + T0 / 2) * e, Z = b => (b + T0 / 2 + 6) * e; x.fillStyle = '#f2e8de'; x.fillRect(0, 0, N, N);
      semence(3); // la carte couvre z de -36 à 24
    const secteur = (r0, r1, a0, a1, f) => { x.fillStyle = f; x.beginPath(); x.arc(X(0), Z(-14), r1 * e, a0, a1); x.arc(X(0), Z(-14), r0 * e, a1, a0, true); x.closePath();
      x.fill(); x.strokeStyle = 'rgba(176,150,170,.75)'; x.lineWidth = 3; x.stroke(); };
    const tons = ['#fbf4ea', '#f6eadd', '#f3e4dc', '#eee2e4', '#faefdf', '#f0e6ea'];
    for (let r = 0, i = 0; r < 42; i++) { const h = i < 4 ? 2.25 : 2.6, n = max(8, Math.round((r + h / 2) * 6.28 / 3.1)), d = (i % 2) * .5; for (let k = 0; k < n;
      k++) secteur(r, r + h, (k + d) / n * 2 * PI, (k + 1 + d) / n * 2 * PI, tons[al(0, 6) | 0]); r += h; }
    for (let i = 0; i < 130; i++) { let a = al(0, N), b = al(0, N); const w = al(0, 6.3); x.strokeStyle = `rgba(${al() < .5 ? '214,190,206' : '236,206,170'},.4)`;
      x.lineWidth = al(2, 6); x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 4; k++) x.quadraticCurveTo(a + al(-20, 20), b + al(-20, 20), a += cos(w) * 28 + al(-14, 14),
      b += sin(w) * 28 + al(-14, 14)); x.stroke(); }
    const cercle = (r, l, f) => { x.strokeStyle = f; x.lineWidth = l; x.beginPath(); x.arc(X(0), Z(-14), r * e, 0, 7); x.stroke(); };
    cercle(8.15, 74, '#fff9ee'); for (let k = 0; k < 5; k++) cercle(7.35 + k * .4, 4.5, '#d49a3c'); cercle(9.25, 9, '#d49a3c'); cercle(6.9, 7, '#d49a3c'); // la portée circulaire
    for (let i = 0; i < 28; i++) { const a = i / 28 * 2 * PI, r = 7.35 + (i * 3 % 7) * .23, px = X(sin(a) * r), pz = Z(-14 - cos(a) * r),
      t = '#' + hex(TEINTES[i % 7]).lerp(hex(0x904820), .3).getHexString(); x.save(); x.translate(px, pz); x.rotate(a); x.fillStyle = x.strokeStyle = t; x.lineWidth = 5;
      x.beginPath(); x.ellipse(0, 0, 11, 8, -.35, 0, 7); x.fill(); x.beginPath(); x.moveTo(9, 0); x.lineTo(9, -44); x.stroke(); x.restore(); }
    for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, l = i % 2 ? 2.7 : 5.6, w = .2, P = (b, r) => [X(sin(b) * r), Z(-14 - cos(b) * r)];
      const t = hex(TEINTES[i / 2 | 0]).lerp(hex(0xfff0dc), i % 2 ? .4 : .12); for (const s of [-1, 1]) { x.fillStyle = '#' + t.clone().lerp(hex(s > 0 ? 0xffffff : 0xa07898),
      .2).getHexString(); x.beginPath(); x.moveTo(...P(a, 0)); x.lineTo(...P(a + s * w, l * .34)); x.lineTo(...P(a, l)); x.fill(); } }
    cercle(1.05, 12, '#d49a3c'); x.fillStyle = '#fff6e4'; x.beginPath(); x.arc(X(0), Z(-14), e, 0, 7); x.fill(); x.fillStyle = '#d49a3c'; x.font = `${e * 1.5}px serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('8', X(0), Z(-14) + 4);
    // allée : un clavier de marbre conduit à la scène
    for (let i = 0; i < 17; i++) { const z = 18.4 - i * 1.32; x.fillStyle = '#fffaf0'; x.fillRect(X(-2.6), Z(z - 1.32), 5.2 * e, 1.26 * e); x.strokeStyle = '#d8a860';
      x.lineWidth = 3; x.strokeRect(X(-2.6), Z(z - 1.32), 5.2 * e, 1.3 * e); if (![2, 6].includes(i % 7)) { x.fillStyle = '#8f7a9c'; x.beginPath();
      x.roundRect(X(.35), Z(z - 1.32) - .36 * e, 2.2 * e, .72 * e, 8); x.fill(); } }
    const s = new T.Shape; const a0 = Math.acos(14.6 / 25); s.moveTo(14.6, 20); s.lineTo(14.6, CZ + 25 * sin(a0)); s.absarc(CX, CZ, 25, a0, PI - a0, true); s.lineTo(-14.6, 20);
      // vue de dessus, y = z
    const g = new T.ShapeGeometry(s, 60), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i);
      p.setXYZ(i, a, 0, b); u.setXY(i, (a + T0 / 2) / T0, 1 - (b + T0 / 2 + 6) / T0); } const I = g.index.array; for (let i = 0; i < I.length;
      i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < I.length;
      i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.computeVertexNormals(); }
    this.aj(g, mat(0xeae4dc, { map: texture(c), roughness: .8 }), false);
  }
  // six rangs de gradins en fer à cheval, ouverts au fond sur le ciel, avec un dossier et un filet d'or
  #gradins() {
    const L = [], O = [], arc = (pts, a0, a1, n) => { return new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), n, PI - a1, a1 - a0); }; // angle 0 = vers le fond (-z)
    for (const s of [-1, 1]) {
      const a = [s > 0 ? .5 : -2.02, s > 0 ? 2.02 : -.5];
      for (let i = 0; i < 6; i++) { const r = 16.2 + i * 1.45, h = .62 * (i + 1); L.push(nu(peint(place(arc([[r, 0], [r, h - .16], [r - .1, h - .12], [r - .1, h], [r + 1.5,
        h]], a[0], a[1], 60), [CX, 0, CZ]), (x, y, z) => mixe(mixe(CREME, BLANC, lisse(h - .5, h, y)), OMBRE, lisse(.35, .75, fbm(x * .5 + i, z * .5)) * .3))));
        O.push(pc(place(arc([[r - .115, h - .1], [r - .115, h - .04]], a[0], a[1], 60), [CX, 0, CZ]), OR)); }
      L.push(nu(peint(place(arc([[24.8, 3], [24.8, 5], [24.65, 5.05], [24.65, 5.3], [25.5, 5.3], [25.5, -4]], a[0], a[1], 60), [CX, 0, CZ]), (x, y) => mixe(CREME, BLANC,
        lisse(3.5, 5.2, y)))));
      for (const b of a) { for (let i = 0; i < 6; i++) { const r = 16.7 + i * 1.45, h = .62 * (i + 1);
        L.push(pc(place(new RoundedBoxGeometry(.7, h + .5, 1.46, 2, .1), [CX + sin(b) * (r + .3), (h + .5) / 2, CZ - cos(b) * (r + .3)], [0, -b, 0]), BLANC));
        } L.push(pc(place(new T.SphereGeometry(.6, 18, 12), [CX + sin(b) * 16.4, 1.7, CZ - cos(b) * 16.4]), BLANC)); }
    }
    // au fond, une balustrade basse laisse voir la mer de nuages
    L.push(nu(peint(place(arc([[17.2, 0], [17.2, .22], [17.5, .22], [17.5, 0]], -.48, .48, 30), [CX, 0, CZ]), () => BLANC)), nu(peint(place(arc([[17.05, 1.1], [17.05, 1.32],
      [17.65, 1.32], [17.65, 1.1], [17.05, 1.1]], -.48, .48, 30), [CX, 0, CZ]), () => BLANC)));
    const bal = []; for (let i = 0; i <= 28; i++) { const a = -.46 + i / 28 * .92; bal.push([CX + sin(a) * 17.35, CZ - cos(a) * 17.35]);
      } for (const s of [-1, 1]) for (let z = 3.4; z < 19.6; z += .62) bal.push([s * 14.2, z]);
    for (const s of [-1, 1]) for (const [y, h] of [[.11, .22], [1.21, .22]]) L.push(pc(place(new RoundedBoxGeometry(.6, h, 17, 2, .06), [s * 14.2, y, 11.6]), BLANC));
    const b = new T.InstancedMesh(tour([[.17, .2], [.17, .3], [.09, .38], [.17, .62], [.15, .74], [.08, .95], [.15, 1.05], [.15, 1.12]], 9), mat(0xe0d2c0), bal.length),
      o = new T.Object3D; bal.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); b.setMatrixAt(i, o.matrix); }); b.castShadow = true; b.receiveShadow = true;
      b.computeBoundingSphere(); this.g.add(b);
    // jupe de la terrasse, invisible d'en haut sauf aux bords
    L.push(pc(place(new T.CylinderGeometry(25.4, 17, 9, 60, 1, true), [CX, -4.55, CZ]), OMBRE), pc(place(new T.BoxGeometry(29.6, 6, 17), [0, -3.06, 11.8]), OMBRE));
      this.marbre = mat(0xffffff, { vertexColors: true, roughness: .8, side: T.DoubleSide }); this.or = mat(0xffffff, { vertexColors: true, roughness: .35, metalness: .3,
      side: T.DoubleSide, emissive: 0x9a5c10, emissiveIntensity: .25 }); this.aj(L, this.marbre); this.orL = O;
  }
  // colonnes-tuyaux d'orgue : faisceaux serrés, bouche dorée, plus hauts sur les côtés
  #orgues() {
    const L = [], O = this.orL, D = [], tuyau = (x, z, r, h, y, a) => {
      L.push(nu(peint(place(tour([[r * .42, 0], [r * .5, .1], [r, 2.9], [r, h], [r * 1.12, h + .04], [r * 1.12, h + .22], [r * .8, h + .22], [r * .8, h - .6]], 18), [x, y, z]),
        (X, Y, Z, nx, ny, nz) => mixe(mixe(BLANC, CREME, lisse(-.2, 1, nx * .7 + nz * .2)), OMBRE, lisse(7, 3, Y) * .5))));
      const f = [sin(a), cos(a)], b = (w, hh, yy, c, e, L_) => L_.push(pc(place(new T.CylinderGeometry(r * e, r * e, hh, 8, 1, true, -w / 2, w), [x, y + yy, z], [0, a, 0]),
        c)); b(.85, .3, 3.4, C(0x5a3c5c), 1.02, D); O.push(pc(place(new T.ConeGeometry(r * .62, 1.5, 4, 1), [x + f[0] * r * .8, y + 4.4, z + f[1] * r * .8], [0, a, 0], [1, 1,
        .45]), OR), pc(place(new T.CylinderGeometry(r * 1.05, r * 1.05, .2, 18), [x, y + 2.95, z]), OR), pc(place(new T.CylinderGeometry(r * 1.15, r * 1.15, .16, 18), [x,
        y + h + .1, z]), OR)); };
    for (const s of [-1, 1]) for (const [deg, H, n] of [[47, 8, 7], [68, 13, 9], [92, 18, 9]]) {
      const a = s * deg * PI / 180, R = 27, ax = CX + sin(a) * R, az = CZ - cos(a) * R, f = Math.atan2(CX - ax, CZ - az), t = [cos(a), sin(a)]; for (let i = 0; i < n;
        i++) { const u = i - (n - 1) / 2, r = .66 - Math.abs(u) * .035, d = u * 1.28, q = Math.abs(u) * .35;
        tuyau(ax + t[0] * d - sin(a) * q, az + t[1] * d + cos(a) * q, r, H * (1 - Math.abs(u) * .13), 3.2, f); }
      L.push(pc(place(new RoundedBoxGeometry(n * 1.28 + 1.4, 2.4, 3, 2, .2), [ax, 2.1, az], [0, f, 0]), BLANC), pc(place(new T.CylinderGeometry(n * .9, .6, 9, 18), [ax, -3.6,
        az]), OMBRE)); O.push(pc(place(new T.BoxGeometry(n * 1.28 + 1.46, .14, 3.06), [ax, 3, az], [0, f, 0]), OR)); }
    this.aj(L, this.marbre); this.aj(D, mat(0xffffff, { vertexColors: true, side: T.DoubleSide }), false);
  }
  // l'arrivée : escalier qui monte des nuages, deux lanternes, et le goûter oublié depuis mille ans
  #parvis() {
    const L = [], O = this.orL; for (let i = 0; i < 16; i++) L.push(pc(place(new RoundedBoxGeometry(9.4 + i * .18, .3, .8, 1, .05), [0, -.17 - i * .3, 20.5 + i * .68]),
      i % 2 ? CREME : BLANC));
    for (const s of [-1, 1]) {
      for (const [z, h] of [[19.6, 3.3], [4.2, 4.2]]) { const x = s * (z > 10 ? 5.6 : 14.2); if (z > 10) this.obst.push([x, z, .7]);
        L.push(pc(place(new RoundedBoxGeometry(1.3, .5, 1.3, 2, .08), [x, .25, z]), BLANC), pc(place(tour([[.5, .5], [.42, .65], [.34, .9], [.3, h - .35], [.42, h - .1], [.55,
        h]], 16), [x, 0, z]), BLANC)); O.push(pc(place(new T.TorusGeometry(.36, .06, 6, 18), [x, h - .34, z], [PI / 2, 0, 0]), OR));
        // un diapason d'or tient la flamme
        O.push(pc(place(new T.TorusGeometry(.42, .08, 8, 18, PI), [x, h + .62, z], [0, 0, PI]), OR), pc(place(new T.CylinderGeometry(.07, .08, .3, 8), [x, h + .1, z]), OR),
          ...[-.42, .42].map(d => pc(place(new T.CylinderGeometry(.08, .08, .9, 8), [x + d, h + 1.06, z]), OR))); (this.flammes ??= []).push([x, h + .95, z]); }
      for (const z of [9, 14.4]) { const x = s * 14.2; L.push(pc(place(tour([[.32, 1.3], [.2, 1.42], [.22, 1.5], [.52, 1.75], [.62, 2.05], [.7, 2.1], [.6, 2.14], [.5, 2]], 18),
        [x, 0, z]), BLANC)); }
    }
    // gâteau, théière et miettes sur le premier gradin de droite
    const gx = 15.9, gz = -4.4, y = .62, c = (g, k) => L.push(pc(g, C(k))); c(place(new T.CylinderGeometry(.5, .4, .08, 24), [gx + .95, y + .05, gz]), 0x8fb8d8);
      c(place(new T.CylinderGeometry(.36, .37, .26, 22, 1, false, .5, 4.6), [gx + .95, y + .22, gz]), 0xd8965a);
      c(place(new T.CylinderGeometry(.37, .37, .08, 22, 1, false, .5, 4.6), [gx + .95, y + .38, gz]), 0xfff0e0); for (let i = 0; i < 6;
      i++) c(place(new T.SphereGeometry(.05, 8, 6), [gx + .95 + sin(.7 + i * .85) * .26, y + .45, gz + cos(.7 + i * .85) * .26]), 0xd83a4a);
    this.feu = new T.InstancedMesh(new T.SphereGeometry(.24, 14, 10), new T.MeshBasicMaterial({ color: 0xffffff }), 4); this.feu.frustumCulled = false; this.g.add(this.feu);
      this.aj(L, this.marbre);
  }
  #pupitres() {
    const L = [], O = this.orL; this.pup = []; const place8 = (g, a, x, z) => place(g, [x, 0, z], [0, a, 0]);
    PUPITRES.forEach(([x, z], i) => {
      const a = Math.atan2(SCENE[0] - x, SCENE[1] - z), P = (g, c, ou = L) => ou.push(pc(place8(g, a, x, z), c)); this.obst.push([x, z, .85]); // +z local regarde la scène
      P(tour([[1.5, 0], [1.5, .16], [1.36, .2], [1.2, .2], [1.2, .38], [0, .38]], 32), BLANC);
        P(place(new T.TorusGeometry(1.36, .035, 6, 40), [0, .2, 0], [PI / 2, 0, 0]), OR, O);
      P(tour([[.5, .38], [.42, .5], [.16, .72], [.12, 1.1], [.2, 1.25], [.12, 1.4], [.1, 2]], 16), BLANC);
        P(place(new T.TorusGeometry(.17, .05, 6, 16), [0, 1.25, 0], [PI / 2, 0, 0]), OR, O);
      const inc = -.42; P(place(new RoundedBoxGeometry(1.9, 1.25, .1, 2, .05), [0, 2.3, 0], [inc, 0, 0]), BLANC);
        P(place(new RoundedBoxGeometry(2, .1, .4, 2, .04), [0, 1.74, -.02], [inc, 0, 0]), OR, O);
      for (const s of [-1, 1]) { P(place(new T.TorusGeometry(.26, .06, 8, 20, 4.6), [s * .93, 2.98, -.28], [inc, 0, s > 0 ? -1.2 : 2.9]), OR, O); }
      // tabouret du musicien, vers l'extérieur
      const tz = i === 7 ? .1 : -1.85, tx = i === 7 ? 1.75 : 0; P(place(tour([[0, .95], [.46, .95], [.5, .88], [.46, .78], [.12, .74], [.1, .3], [.36, .1], [.36, 0]], 20), [tx,
        0, tz]), i === 7 ? BLANC : CREME); if (i < 7) P(place(new T.CylinderGeometry(.42, .44, .1, 20), [tx, .99, tz]), hex(TEINTES[i]).lerp(hex(0xfff0e0), .25));
      // plaque peinte tournée vers la scène : nom et emblème, puis lueur
      const [c, q] = toile(256, 168), t = '#' + hex(TEINTES[i]).getHexString(); q.fillStyle = i < 7 ? t : '#efe4da'; q.fillRect(0, 0, 256, 168);
        q.fillStyle = 'rgba(255,255,255,.22)'; q.fillRect(0, 0, 256, 60); q.strokeStyle = '#fff3cc'; q.lineWidth = 7; q.strokeRect(9, 9, 238, 150);
        q.fillStyle = q.strokeStyle = '#fffaf0'; q.textAlign = 'center';
      if (i < 7) { q.lineWidth = 3; for (let k = 0; k < 5; k++) { q.beginPath(); q.moveTo(34, 40 + k * 13); q.lineTo(222, 40 + k * 13); q.stroke();
        } [0, 1, 2, 3].forEach(k => { const X = 62 + k * 44, Y = 92 - ((i * 2 + k * 3) % 7) * 7; q.beginPath(); q.ellipse(X, Y, 10, 7.5, -.35, 0, 7); q.fill();
        q.fillRect(X + 7, Y - 34, 3.5, 34); }); q.font = '700 27px Georgia, serif'; q.fillText(NOMS[i], 128, 144); }
      const m = mat(0xffffff, { map: texture(c), emissive: 0xffffff, emissiveMap: texture(c), emissiveIntensity: 0 }), o = new T.Mesh(place8(place(new T.PlaneGeometry(1.72,
        1.08), [0, 2.32, .062], [inc, 0, 0]), a, x, z), m); this.g.add(o); // le dos du pupitre
      const B = new T.Mesh(place(new T.CylinderGeometry(2.6, 1.15, 15, 28, 1, true), [x, 7.7, z]), new T.ShaderMaterial({ transparent: true, depthWrite: false,
        side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: hex(TEINTES[i]) }, a: { value: 0 }, uT: U.uT },
        vertexShader: 'varying vec2 u;varying float f;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);f=abs(dot(normalize(p.xyz),normalize(normalMatrix*normal)));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 u;varying float f;uniform vec3 c;uniform float a,uT;void main(){float r=.75+.25*sin(u.x*37.7+uT*.6)*sin(u.x*18.8-uT*.4);gl_FragColor=vec4(c*a*r*pow(f,1.6)*pow(1.-u.y,1.7),1.);}' })); B.renderOrder = 3; B.visible = false; this.g.add(B); this.pup.push({ m, B });
    });
    // la pomme pelée du huitième pupitre et son ruban de peau
    const [x, z] = PUPITRES[7], a = Math.atan2(-x, SCENE[1] - z), pierre = C(0xf6ead8), peau = C(0xc4685a);
      L.push(pc(place8(place(new RoundedBoxGeometry(.9, .1, .6, 2, .04), [0, 2.95, -.26]), a, x, z), BLANC));
      const g = tour([[0, .1], [.12, .02], [.26, .04], [.4, .24], [.42, .44], [.33, .62], [.16, .68], [.06, .62], [0, .58]], 24);
      L.push(pc(place8(place(g, [0, 2.99, -.26]), a, x, z), pierre)); L.push(pc(place8(place(new T.CylinderGeometry(.025, .035, .24, 6), [.02, 3.7, -.26], [0, 0, -.2]), a, x,
      z), BRONZE));
    const S = [], I = []; for (let i = 0; i <= 90; i++) { const t = i / 90, w = t * 17, r = .44 + (t > .35 ? .03 * sin(t * 9) : 0), y = 3.6 - t * 1.75;
      for (const d of [0, .13]) S.push(cos(w) * r * (1 - .25 * t), y - d, -.26 + sin(w) * r * (1 - .25 * t) + (t > .35 ? (t - .35) * .9 : 0));
      if (i < 90) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const r = new T.BufferGeometry;
      r.setAttribute('position', new T.Float32BufferAttribute(S, 3)); r.setIndex(I); r.computeVertexNormals();
      r.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(S.length / 3 * 2), 2)); L.push(pc(place8(r, a, x, z), peau));
    this.aj(L, this.marbre); this.aj(O, this.or);
  }
  #verdure() { // mille ans sans jardinier : buissons ronds, lierre qui déborde du mur, roses dans les vasques
    const L = [], tons = [[C(0x2f7a62), C(0x5caa50), C(0xcfe070)], [C(0x3f8a58), C(0x8cc454), C(0xf0ea8a)]], roses = [C(0xff8fa8), C(0xfff0dc), C(0xffb84a)],
      n = this.dense < .6 ? 1 : 2;
    const boule = (x, y, z, r, k = 0) => { const g = new T.IcosahedronGeometry(1, n), q = tons[k], w = al(0, 9); g.attributes.normal.copy(g.attributes.position);
      L.push(nu(peint(place(g, [x, y, z], [w, w, 0], [r * 1.1, r * .92, r]), (X, Y, Z, a, b) => mixe(mixe(q[0], q[1], lisse(-.5, .3, b)), q[2], lisse(.45, .95, b + fbm(X * 3,
      Z * 3) * .4 - .15))))); };
    const fleurs = (x, y, z, r, m) => { for (let i = 0; i < m; i++) { const a = al(0, 6.3), h = al(.15, 1), q = Math.sqrt(1 - h * h) * r;
      L.push(pc(place(new T.IcosahedronGeometry(al(.1, .16), 1), [x + cos(a) * q * 1.1, y + h * r * .95, z + sin(a) * q]), roses[i % 3])); } };
    const buisson = (x, y, z, r, k, m = 0) => { boule(x, y, z, r, k); for (let i = 0; i < 4; i++) { const a = i * 1.57 + al(-.4, .4);
      boule(x + cos(a) * r * .8, y - r * .2, z + sin(a) * r * .8, r * al(.5, .7), k); } if (m) fleurs(x, y + .05, z, r * 1.05, m); };
    for (const s of [-1, 1]) {
      for (const d of [36, 58, 80, 106]) { const a = s * d * PI / 180, e = (b, r) => [CX + sin(b) * r, CZ - cos(b) * r]; for (let k = -3; k <= 3;
        k++) { const [x, z] = e(a + k * .036, 24.75), t = 1 - Math.abs(k) / 4; boule(x, 5.2 + t * .3 + al(-.1, .15), z, .5 + t * .4 + al(-.08, .12), al() < .4 ? 1 : 0);
        const m = al(1, 2 + 6 * t) | 0; for (let j = 1; j < m; j++) { const [u, w] = e(a + k * .036 + al(-.012, .012), 24.6);
        boule(u, 5.2 - j * .36, w, .5 - j * .06 + al(-.05, .05), j & 1); } } }
      for (const z of [9, 14.4]) buisson(s * 14.2, 2.35, z, .5, 1, 11); buisson(s * 15.2, .45, 2.4, .75, 0, 9); buisson(s * 15.3, 3.95, -30.6 + 4, .5, 1);
        for (const b of [.5, 2.02]) buisson(CX + s * sin(b) * 15.6, .3, CZ - cos(b) * 15.6, .42, 1, 6);
      for (const [z, y] of [[6.6, 1.35], [6.1, 1.0], [5.7, .6], [5.3, .25], [17.5, 1.3], [17, .8], [16.8, .3]]) boule(s * 14.05, y, z, .4, 0);
    }
    this.aj(L, mat(0xffffff, { vertexColors: true, roughness: 1 }, { vent: .015 }));
  }
  // la mer de nuages : des milliers de coussins ronds, trois tons, qui dérivent
  #nuees() {
    this.un = { uT: { value: 0 }, L: { value: new T.Color }, O: { value: new T.Color }, H: { value: new T.Color }, S: { value: V(-.3, .7, -.6).normalize() },
      ...{ uD: { value: 1 } } };
    const m = new T.ShaderMaterial({ uniforms: this.un,
      vertexShader: 'varying vec3 n,q;varying float k;uniform float uT;void main(){vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);k=fract(c.x*.37+c.z*.21);vec4 p=instanceMatrix*vec4(position,1.);n=normalize(normal);p.y+=sin(uT*.35+c.x*.2+c.z*.13)*.05*s;p.x+=sin(uT*.08+c.z*.05)*.9;q=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*p;}',
      fragmentShader: `varying vec3 n,q;varying float k;uniform vec3 L,O,H,S;void main(){vec3 N=normalize(n);float l=dot(N,S)*.75+N.y*.4+(k-.5)*.16;vec3 c=mix(O*.86,O,smoothstep(-.1,.02,l));c=mix(c,mix(O,L,.62),smoothstep(.24,.36,l));c=mix(c,L,smoothstep(.56,.68,l));c=mix(c,O,.45*smoothstep(-2.,-9.,q.y)*smoothstep(60.,20.,length(q.xz)));float d=smoothstep(40.,150.,length(q.xz-vec2(0.,-8.)));c=mix(c,H,d*.62);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
    const G = new T.SphereGeometry(1, 18, 8, 0, 2 * PI, 0, PI * .6), P = [], tas = (x, y, z, r, n) => { for (let i = 0; i < n;
      i++) { const a = al(0, 2 * PI), d = r * pow(al(), .6), t = 1 - d / r; P.push([x + cos(a) * d * 1.5, y + t * r * .55 + al(-.1, .1) * r, z + sin(a) * d, r * al(.26,
      .44) * (.65 + .6 * t)]); } P.push([x, y - r * .1, z, r * .75]); };
    for (let i = 0; i < 70 * this.dense + 20; i++) { const a = al(0, 2 * PI), d = 31 + pow(al(), .8) * 45; tas(CX + sin(a) * d, -9 + d * .035, CZ - cos(a) * d, al(4, 8), 8);
      } // tapis proche
    for (let i = 0; i < 44; i++) { const a = -2 + i / 43 * 4 + al(-.03, .03), d = al(84, 98); tas(CX + sin(a) * d, -8.5 + al(-1, 1.5), CZ - cos(a) * d, al(8, 13), 12);
      } // rouleaux devant les visions
    const o = new T.InstancedMesh(G, m, P.length), e = new T.Object3D; P.forEach(([x, y, z, r], i) => { e.position.set(x, y, z); e.scale.set(r * 1.12, r * .88, r);
      e.updateMatrix(); o.setMatrixAt(i, e.matrix); }); o.frustumCulled = false; this.g.add(o);
    const f = new T.Mesh(new T.CircleGeometry(170, 48), new T.ShaderMaterial({ uniforms: this.un,
      vertexShader: 'varying float d;void main(){d=length(position.xy);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying float d;uniform vec3 O,H;void main(){gl_FragColor=vec4(mix(O,H,smoothstep(20.,120.,d)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); f.rotation.x = -PI / 2; f.position.y = -9.5; this.g.add(f);
  }
  #visions() {
    this.vis = PEINDRE.map((f, i) => {
      const a = (i - 3) * 8.9 * PI / 180, loin = i % 2, r = 102 + loin * 10, l = loin ? 35 : 32, X = CX + sin(a) * r, Z = CZ + 6 - cos(a) * r;
      const u = { t: { value: f() }, a: { value: 0 }, v: { value: 1 }, e: { value: new T.Color(1, 1, 1) }, H: this.un.H, uT: U.uT }, o = new T.Mesh(new T.PlaneGeometry(l, l),
        new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u,
        vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float a,v,uT;uniform vec3 e,H;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float b=u.y*.7+n(u*6.)*.22+n(u*19.)*.08;float k=smoothstep(b-.06,b+.1,a*1.16);vec4 c=texture2D(t,u+vec2(sin(u.y*9.+uT*.5)*.0015,0.));vec3 q=c.rgb*e;q=mix(q,H,.13+.2*(1.-u.y)*(1.-u.y));q+=vec3(1.,.85,.5)*exp(-pow((b-a*1.16)*14.,2.))*step(.001,a)*(1.-smoothstep(.93,1.,a))*.8;q=mix(vec3(dot(q,vec3(.3,.59,.11))),q,v);gl_FragColor=vec4(q,c.a*k);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); o.position.set(X, l * .5 - 3.4 + (loin ? 6.5 : 0), Z); o.rotation.y = -a; o.renderOrder = -1; o.visible = false; this.g.add(o);
      // une portée lumineuse relie le pupitre à sa région
      const [px, pz] = PUPITRES[i], c = new T.CatmullRomCurve3([V(px, 3.1, pz), V(px * 1.1, 6.6, pz - 5), V(px * .7 + X * .3, 9.5 + (i % 2) * 1.5, pz - 26), V(X * .8, 10,
        Z * .72), V(X, 11, Z + 1)]), L = []; for (let k = 0; k < 5; k++) { const P = c.getPoints(40).map((p, j) => p.add(V(0, (k - 2) * (.17 + .5 * j / 40) * lisse(0, .12,
        j / 40), 0))); L.push(nu(new T.TubeGeometry(new T.CatmullRomCurve3(P), 60, .028, 4))); }
      for (let k = 0; k < 9; k++) { const t = .1 + k * .07, p = c.getPoint(t), e = 1 + t * 2.2; p.y += ((i + k * 3) % 5 - 2) * (.17 + .5 * t);
        L.push(nu(place(new T.SphereGeometry(.17 * e, 10, 8), p.toArray(), [0, 0, .4], [1.3, .9, .9])), nu(place(new T.CylinderGeometry(.025 * e, .025 * e, .9 * e, 5),
        [p.x + .19 * e, p.y + .45 * e, p.z]))); }
      const g = mergeGeometries(L), n = g.attributes.position, d = new Float32Array(n.count); for (let k = 0; k < n.count; k++) d[k] = lisse(pz, Z, n.getZ(k)) * .999;
        g.setAttribute('d', new T.BufferAttribute(d, 1));
      const f2 = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { c: { value: hex(TEINTES[i]).lerp(hex(0xfff0b8),
        .35).multiplyScalar(1.5) }, a: u.a, uT: U.uT },
        vertexShader: 'attribute float d;varying float w;uniform float uT;void main(){w=d;vec3 p=position;p.y+=sin(uT*1.1+d*14.)*.22*smoothstep(0.,.1,d);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying float w;uniform vec3 c;uniform float a,uT;void main(){gl_FragColor=vec4(c*(.85+.4*sin(w*30.-uT*3.)),smoothstep(w-.02,w,a*1.05)*mix(.9,.4,w));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); f2.renderOrder = 2; f2.frustumCulled = false; f2.visible = false; this.g.add(f2); return { o, u, f2 };
    });
  }
  #air() { // poussière d'or et pétales
    const n = 260, p = new Float32Array(n * 3), t = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([al(-17, 17), al(.3, 9), al(-34, 18)], i * 3); t[i] = al(0, 40);
      } const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('d', new T.BufferAttribute(t, 1));
    this.pous = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: U.uT, a: { value: 1 }, m: { value: imageRond([[0, 1], [.2, .9],
      [.45, .25], [1, 0]]) } }, vertexShader: 'attribute float d;varying float w;uniform float uT;void main(){w=d;vec3 q=position+vec3(sin(uT*.3+d)*1.2,sin(uT*.5+d*2.)*.6,cos(uT*.25+d)*1.2);vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=(30.+20.*fract(d*7.))/-v.z*2.;}', fragmentShader: 'varying float w;uniform sampler2D m;uniform float a,uT;void main(){gl_FragColor=vec4(mix(vec3(1.4,1.05,.5),vec3(1.4,.8,.75),step(.5,fract(w*3.))),texture2D(m,gl_PointCoord).a*a*(.45+.4*sin(uT*1.4+w)));}' })); this.pous.renderOrder = 4; this.g.add(this.pous);
  }
  heure(h) { this.ciel.heure(h); this.#regler(); }
  etat(vie, rayon = 90, x = 0, z = 0) { this.vie = vie; U.uR.value = vie < .02 ? -6 : rayon; U.uC.value.set(x, 0, z); this.#regler(); }
  symphonie(k, direct = false) { this.k = max(0, min(7, Math.round(k) || 0)); if (direct) { this.allumes = this.allumes.map((_, i) => i < this.k ? 1 : 0); } this.#orchestre(); }
  #regler() {
    const v = this.vie, c = this.ciel; c.table = versMuet(AUBE, v); c.muet.copy(hex(MUET[8])); c.vie.value = 1; c.regler();
      c.hemi.color.lerpColors(hex(MUET[9][0]), c.hemi.color, .15 + .85 * v); // le dôme garde ses teintes : la table pâlit à sa place
    this.nuit = min(1, c.nuit); this.un.L.value.copy(c.u.uN1.value); this.un.O.value.copy(c.u.uN2.value); this.un.H.value.copy(c.u.uA.value); this.un.S.value.set(...c.dir);
      this.feu.material.color.setRGB(1, .72, .34).multiplyScalar(.6 + 1.6 * v).lerp(hex(0xd8dbe2), 1 - v); this.pous.material.uniforms.a.value = v;
      this.or.emissiveIntensity = .25 * v; this.#orchestre();
  }
  #orchestre() {
    const nuit = this.nuit ?? 0, e = hex(0xffffff).lerp(hex(0xb8b4e8), nuit * .45); this.allumes.forEach((a, i) => { const { o, u, f2 } = this.vis[i], { m, B } = this.pup[i];
      u.a.value = a; u.e.value.copy(e); o.visible = f2.visible = B.visible = a > .003; m.emissiveIntensity = a * .55; m.color.setHex(0xffffff).lerp(hex(0xcfc6cc), 1 - a);
      B.material.uniforms.a.value = a * (.26 + .4 * nuit); });
    const h = this.pup[7], s = this.allumes.reduce((x, y) => x + y, 0) / 7; h.B.visible = s > .01; h.B.material.uniforms.a.value = s * .22; h.m.emissiveIntensity = s * .2;
  }
  maj(dt, t) {
    U.uT.value = t; this.temps += dt * this.vie; this.ciel.maj(this.temps); this.un.uT.value = this.temps; let bouge = false; // muet : les nuages s'arrêtent
    for (let i = 0; i < 7; i++) { const c = i < this.k ? 1 : 0, a = this.allumes[i]; if (a !== c) { this.allumes[i] = c > a ? min(1, a + dt * .42) : max(0, a - dt * .8);
      bouge = true; } } if (bouge) this.#orchestre();
    const o = this.o3 ??= new T.Object3D; this.flammes.forEach(([x, y, z], i) => { o.position.set(x, y + sin(t * 2 + i) * .04 * this.vie, z);
      o.scale.setScalar(1 + sin(t * 7 + i * 2) * .06 * this.vie); o.updateMatrix(); this.feu.setMatrixAt(i, o.matrix); }); this.feu.instanceMatrix.needsUpdate = true;
  }
  dispose() { this.s.remove(this.g); for (const { u } of this.vis) u.t.value.dispose(); this.pous.material.uniforms.m.value.dispose(); liberer(this.g); this.ciel.liberer(); }
}
export const creer = (scene, options) => new PremierAccord(scene, options);
