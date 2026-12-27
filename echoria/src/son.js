// Musique et sons d'Echoria : tout est synthétisé, aucun fichier audio. Les partitions viennent de partitions.js.
// Principe : chaque instrument est calculé une fois dans de petits tampons (cordes pincées, lames, sons tenus, peaux), puis rejoué à la bonne
// hauteur. Une voix ne coûte donc que deux nœuds audio, ce qui convient à un téléphone.
// Hors ligne (outils/ecoute.cjs) : new Son({ ctx: offlineAudioContext }), puis appeler planifier() régulièrement.
import { composer, connue, MODES, ECHOS, hauteur } from './partitions.js';

const hz = m => 440 * 2 ** ((m - 69) / 12), borne = (x, a, b) => Math.min(b, Math.max(a, x));
const doux = (a, b, x) => { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// hasard reproductible : le même instrument sonne pareil à chaque lancement
const graine = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const crete = (d, but) => { let m = 1e-9; for (const x of d) m = Math.max(m, Math.abs(x)); for (let i = 0; i < d.length; i++) d[i] *= but / m; return d; };

// ---------- Fabrique des timbres ----------
const bosse = (f, c, l) => Math.exp(-(((f - c) / l) ** 2)), pair = n => n % 2 === 0;
const voyelle = (f, forme) => forme.reduce((s, [c, l, a]) => s + a * bosse(f, c, l), .015);
// sons tenus : amplitude de l'harmonique n à la fréquence f ; `largeur` en centièmes de demi-ton (plus large = plus d'instrumentistes)
const TENUES = {
  cordes: { largeur: 26, a: (n, f) => (n ** -1.05 * (1 + .8 * bosse(f, 500, 300) + .5 * bosse(f, 2600, 900))) / (1 + (f / 4200) ** 3) },
  violon: { largeur: 7, a: (n, f) => (n ** -.95 * (.6 + bosse(f, 480, 130) + .8 * bosse(f, 900, 250) + 1.1 * bosse(f, 2800, 800))) / (1 + (f / 5000) ** 4) },
  cor: { largeur: 14, a: (n, f) => n ** -.6 / (1 + (f / 750) ** 3) },
  cuivres: { largeur: 16, a: (n, f) => (n ** -.5 * (.7 + bosse(f, 1100, 500))) / (1 + (f / 2200) ** 3) },
  trompette: { largeur: 6, a: (n, f) => n ** -.6 * (.25 + bosse(f, 1500, 500) + .5 * bosse(f, 3000, 700)) },
  sax: { largeur: 9, souffle: .02, a: (n, f) => (n ** -.75 * (.5 + bosse(f, 650, 250) + .7 * bosse(f, 1500, 450))) / (1 + (f / 3600) ** 4) },
  clarinette: { largeur: 5, a: (n, f) => (n ** -1 * (pair(n) ? .08 : 1)) / (1 + (f / 3000) ** 3) },
  accordeon: { largeur: 13, a: (n, f) => n ** -.7 / (1 + (f / 2400) ** 3) },
  flute: { largeur: 6, souffle: .035, a: n => [0, 1, .5, .2, .07, .04, .015][n] || 0 },
  ney: { largeur: 11, souffle: .09, a: n => [0, 1, .28, .34, .1, .09, .03][n] || 0 },
  choeurA: { largeur: 34, souffle: .008, a: (n, f) => n ** -.35 * voyelle(f, [[720, 170, 1], [1180, 190, .6], [2850, 320, .22], [350, 200, .3]]) },
  choeurO: { largeur: 36, souffle: .006, a: (n, f) => n ** -.4 * voyelle(f, [[430, 150, 1], [800, 150, .5], [2600, 300, .06], [220, 120, .5]]) },
  orgue: { largeur: 2.5, a: n => [0, 1, .85, .35, .6, .08, .28, .04, .4, 0, .06, 0, .14, 0, 0, 0, .15][n] || 0 },
  abysse: { largeur: 48, a: (n, f) => n ** -1.7 / (1 + (f / 1500) ** 3) },
  ondine: { largeur: 8, a: n => [0, 1, .12, .08, .02][n] || 0 },
  neon: { largeur: 42, a: (n, f) => n ** -1 / (1 + (f / 2600) ** 3) },
  laser: { largeur: 20, a: (n, f) => n ** -.9 / (1 + (f / 4800) ** 4) },
  basseSynthe: { largeur: 2, a: (n, f) => n ** -.8 / (1 + (f / 700) ** 3) },
  bourdon: { largeur: 9, a: (n, f) => n ** -.7 * (.3 + bosse(f, 700, 500)) / (1 + (f / 2200) ** 3) },
};
// cordes pincées : durée de résonance (s), amorti des aigus, pente du spectre d'attaque (petit = brillant), point de pincement
const PINCEES = {
  harpe: { t60: 3.2, amorti: .22, pente: 1.05, point: .38, duree: 2.6 }, oud: { t60: 1.3, amorti: .33, pente: .7, point: .16, duree: 1.5 },
  corde: { t60: 5, amorti: .1, pente: .75, point: .14, duree: 3 }, etouffee: { t60: .32, amorti: .42, pente: .8, point: .1, duree: .5 },
  contrebasse: { t60: 1.7, amorti: .46, pente: 1.15, point: .3, duree: 1.6 }, basseElec: { t60: 2.6, amorti: .28, pente: .95, point: .2, duree: 2 },
};
// lames et cloches : partiels [rapport, amplitude, durée relative], extinction à 60 dB (s) d'un la 440
const LAMES = {
  epiano: { t60: 2.6, duree: 2.4, p: [[1, 1, 1], [2, .28, .6], [3, .08, .5], [14, .1, .08]] }, vibra: { t60: 3, duree: 2.4, p: [[1, 1, 1], [4, .22, .35], [10, .06, .08]] },
  glock: { t60: 1.8, duree: 1.6, p: [[1, 1, 1], [2.76, .35, .4], [5.4, .15, .2]] }, lame: { t60: .5, duree: .6, p: [[1, 1, 1], [2, .6, .7], [3, .42, .6], [4, .3, .5],
    [5, .22, .4], [6, .16, .35], [8, .1, .3]] },
  cloche: { t60: 4.5, duree: 3.2, p: [[.5, .22, 1.2], [1, 1, 1], [2, .5, .7], [3.01, .3, .5], [4.2, .16, .3], [5.43, .1, .2]] },
  glas: { t60: 6, duree: 4, p: [[.5, .7, 1.4], [1, .9, 1], [1.19, .5, .8], [1.5, .35, .8], [2, .8, .6], [2.67, .3, .35], [3.01, .25, .3], [4.1, .15, .2]] },
  timbale: { t60: 1.5, duree: 1.4, p: [[1, 1, 1], [1.5, .6, .7], [1.99, .4, .5], [2.44, .25, .4], [3.6, .15, .1]], peau: .3 },
};
const TAU = 2 * Math.PI, SR = 24000, N = 1 << 16; // sons tenus : boucle sans raccord de 2,7 s

function fourierInverse(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = 2 * Math.PI / l, wr = Math.cos(a), wi = Math.sin(a), d = l >> 1;
    for (let i = 0; i < n; i += l) for (let k = 0, cr = 1, ci = 0; k < d; k++) {
      const x = i + k, y = x + d, tr = re[y] * cr - im[y] * ci, ti = re[y] * ci + im[y] * cr; re[y] = re[x] - tr; im[y] = im[x] - ti; re[x] += tr; im[x] += ti;
      const c = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = c; } }
}
// son tenu : chaque harmonique devient une petite bosse de fréquences à phases aléatoires, ce qui donne un ensemble vivant
function faireTenue({ a, largeur, souffle = 0 }, f, alea) {
  const re = new Float64Array(N), im = new Float64Array(N), pas = SR / N;
  const mettre = (k, v) => { if (k < 1 || k >= N / 2) return; const p = alea() * 2 * Math.PI; re[k] += v * Math.cos(p); im[k] += v * Math.sin(p); };
  for (let n = 1; n * f < 10500; n++) { const v = a(n, n * f); if (v < .0008) continue;
    const s = Math.max(.35, (2 ** (largeur / 1200) - 1) * n * f / pas / 2), c = n * f / pas, r = Math.ceil(s * 3), norme = 1 / Math.sqrt(s);
    for (let k = Math.round(c) - r; k <= c + r; k++) mettre(k, v * norme * Math.exp(-(((k - c) / s) ** 2) / 2)); }
  if (souffle) for (let k = Math.round(600 / pas); k < 6000 / pas; k++) mettre(k, souffle * .12 * bosse(k * pas, 2200, 2000));
  fourierInverse(re, im); let e = 0; for (const x of re) e += x * x; const g = .2 / Math.sqrt(e / N); return Float32Array.from(re, x => borne(x * g, -1, 1));
}
function fairePincee({ t60, amorti, pente, point, duree }, f, alea) {
  const sr = 32000, n = Math.round(sr * duree), d = new Float32Array(n);
  const L = Math.max(8, Math.round(sr / f - amorti)), g = 10 ** (-3 * L / sr / t60), l = new Float32Array(L);
  // forme de départ de la corde : harmoniques en 1/n^pente, creusées selon le point de pincement, phases au hasard pour éviter toute cassure
  for (let h = 1; h <= L / 2 - 1 && h * f < 9000; h++) { const v = (.08 + Math.abs(Math.sin(h * Math.PI * point))) * h ** -pente, w = TAU * h / L, p = alea() * TAU;
    for (let i = 0; i < L; i++) l[i] += v * Math.sin(w * i + p); }
  let av = 0; for (let i = 0, k = 0; i < n; i++, k = k + 1 === L ? 0 : k + 1) { const x = l[k]; d[i] += x; l[k] = g * ((1 - amorti) * x + amorti * av); av = x; }
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / 40, (n - i) / (sr * .12));
  let e = 0; for (let i = 0; i < 1600; i++) e += d[i] * d[i]; const v = Math.min(.24 / Math.sqrt(e / 1600), .9 / d.reduce((m, x) => Math.max(m, Math.abs(x)), 0)); for (let i = 0;
    i < n; i++) d[i] *= v; // force égale à l'oreille plutôt que crête égale
  return { d, f: sr / (L + amorti), sr };
}
function faireLame({ t60, duree, p, peau = 0 }, f, alea) {
  const sr = 32000, n = Math.round(sr * duree), d = new Float32Array(n), T = t60 * borne((440 / f) ** .5, .45, 1.8);
  for (const [r, v, dl] of p) { if (r * f > 14000) continue; const w = 2 * Math.PI * r * f / sr, c = 2 * Math.cos(w), k = 10 ** (-3 / (T * dl * sr)); let y1 = 0,
    y2 = -Math.sin(w), g = v;
    for (let i = 0; i < n; i++) { d[i] += g * y1; const y = c * y1 - y2; y2 = y1; y1 = y; g *= k; } }
  if (peau) { let y = 0; for (let i = 0; i < sr * .08; i++) { y += .2 * (alea() * 2 - 1 - y); d[i] += y * peau * 4 * Math.exp(-i / sr / .015); } }
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / 32, (n - i) / (sr * .2));
  return { d: crete(d, .8), f, sr };
}
// piano : partiels légèrement étirés, double extinction, petit bruit de marteau
function fairePiano(f, alea) {
  const p = []; for (let n = 1; n <= 16 && n * f < 9000; n++) { const r = n * Math.sqrt(1 + .00035 * n * n),
    v = n ** -1.15 * (.25 + Math.abs(Math.sin(n * Math.PI / 7.3))) / (1 + (n * f / 3200) ** 2); p.push([r, v * .7, .45 / n ** .55], [r * 1.0006, v * .3, 1.3 / n ** .4]); }
  return faireLame({ t60: 5.5, duree: 3.2, p, peau: .1 }, f, alea);
}
// percussions : t = temps (s), b = bruit blanc, s(f) = sinusoïde ; `haut` = part d'aigus du bruit
const glisser = (t, f0, f1, k) => Math.sin(TAU * (f1 * t + (f0 - f1) / k * (1 - Math.exp(-k * t)))), metal = t => [2050, 3070, 3727, 4635, 5290, 6830,
  8213].reduce((s, f, i) => s + Math.sign(Math.sin(TAU * f * t + i)), 0) / 7;
const PEAUX = {
  kick: [.35, (t, b) => glisser(t, 130, 48, 32) * Math.exp(-t * 11) + b * .15 * Math.exp(-t * 180)], kickElec: [.4,
    (t, b) => glisser(t, 240, 46, 38) * Math.exp(-t * 8) + b * .12 * Math.exp(-t * 300)],
  grosse: [.9, (t, b, g) => glisser(t, 95, 44, 14) * Math.exp(-t * 5) + g * .8 * Math.exp(-t * 30)], taiko: [.9,
    (t, b, g) => glisser(t, 150, 78, 20) * Math.exp(-t * 6) + g * 1.2 * Math.exp(-t * 40)],
  tom: [.6, (t, b, g) => glisser(t, 190, 95, 14) * Math.exp(-t * 7) + g * .4 * Math.exp(-t * 40)], caisse: [.26,
    (t, b, g, h) => .55 * glisser(t, 260, 185, 40) * Math.exp(-t * 26) + (h * .5 + g * .35) * Math.exp(-t * 17)],
  clap: [.3, (t, b, g, h) => (h * .7 + g * .5) * (t < .03 ? Math.exp(-(t % .01) * 260) : Math.exp(-(t - .03) * 20))], charley: [.09,
    (t, b, g, h) => (h * .7 + metal(t) * .3) * Math.exp(-t * 60)],
  ride: [.7, (t, b, g, h) => (metal(t) * .6 + h * .25) * (Math.exp(-t * 30) + .3 * Math.exp(-t * 5))], crash: [2.2,
    (t, b, g, h) => (h * .75 + metal(t) * .3) * Math.exp(-t * 2.6) * Math.min(1, t * 300)],
  balai: [.24, (t, b, g, h) => (h * .5 + b * .2) * Math.min(1, t * 40) * Math.exp(-t * 18)], doum: [.5,
    (t, b, g) => glisser(t, 170, 88, 30) * Math.exp(-t * 9) + g * .3 * Math.exp(-t * 60)],
  tek: [.14, (t, b, g, h) => (.6 * Math.sin(TAU * 1150 * t) + .3 * Math.sin(TAU * 1890 * t) + h * .4) * Math.exp(-t * 45)], ka: [.1,
    (t, b, g, h) => (.5 * Math.sin(TAU * 820 * t) + h * .4) * Math.exp(-t * 60)],
  tambourin: [.24, (t, b, g, h) => (h * .5 + .5 * metal(t * 1.31)) * Math.exp(-t * 22)], triangle: [1.4,
    t => (Math.sin(TAU * 4180 * t) + .6 * Math.sin(TAU * 6930 * t) + .3 * Math.sin(TAU * 9410 * t)) * Math.exp(-t * 4.5)],
};
function fairePeau([duree, forme], alea) {
  const sr = 32000, n = Math.round(sr * duree), d = new Float32Array(n); let g = 0, bas = 0;
  for (let i = 0; i < n; i++) { const b = alea() * 2 - 1; g += .12 * (b - g); bas += .55 * (b - bas); d[i] = forme(i / sr, b, g * 3, b - bas) * Math.min(1, i / 12,
    (n - i) / (sr * .02)); }
  return { d: crete(d, .8), f: 1, sr };
}

function calculer(son, z) {
  const alea = graine([...son + z].reduce((s, x) => s * 31 + x.charCodeAt(0) | 0, 5)), f = hz(z);
  if (TENUES[son]) return { d: faireTenue(TENUES[son], f, alea), f, sr: SR, boucle: true };
  return PINCEES[son] ? fairePincee(PINCEES[son], f, alea) : LAMES[son] ? faireLame(LAMES[son], f, alea) : son === 'piano' ? fairePiano(f, alea) : fairePeau(PEAUX[son], alea);
}
// Ce même fichier sert d'ouvrier d'arrière-plan : les timbres y sont calculés sans jamais figer l'image du jeu.
const DANS_OUVRIER = typeof WorkerGlobalScope !== 'undefined' && globalThis instanceof WorkerGlobalScope;
if (DANS_OUVRIER) globalThis.onmessage = ({ data: { son, z } }) => { const r = calculer(son, z); globalThis.postMessage({ cle: son + z, ...r }, [r.d.buffer]); };

// ---------- Réglages de chaque instrument ----------
// g : volume, pan, env : part de réverbération, att/rel : attaque et relâchement (s), vib : vibrato, bus : pompe (duckée par la grosse caisse) ou perc
const I = (son, g, pan, env, plus) => ({ son, g, pan, env, att: .012, rel: .12, ...plus });
const INSTRUMENTS = {
  cordes: I('cordes', .62, -.25, .5, { att: .28, rel: .5 }), spiccato: I('cordes', .75, -.15, .3, { att: .012, rel: .09, court: .16 }), violoncelle: I('cordes', .8, .25, .4,
    { att: .12, rel: .4 }), violon: I('violon', .62, .2, .45, { att: .06, rel: .2, vib: .0055 }),
  cor: I('cor', .7, .3, .5, { att: .07, rel: .25 }), cuivres: I('cuivres', .7, -.3, .3, { att: .03, rel: .1 }), trompette: I('trompette', .55, .15, .3,
    { att: .03, rel: .1, vib: .003 }), sax: I('sax', .7, -.1, .28, { att: .035, rel: .1, vib: .005 }),
  clarinette: I('clarinette', .7, -.15, .3, { att: .04, rel: .1, vib: .002 }), accordeon: I('accordeon', .5, .2, .22, { att: .05, rel: .12 }), flute: I('flute', .72, -.2, .5,
    { att: .05, rel: .15, vib: .0045 }), ney: I('ney', .75, .2, .55, { att: .08, rel: .2, vib: .007 }),
  choeurA: I('choeurA', .8, 0, .7, { att: .14, rel: .5, vib: .003 }), choeurO: I('choeurO', .75, 0, .7, { att: .25, rel: .6, vib: .002 }), orgue: I('orgue', .6, 0, .6,
    { att: .02, rel: .16 }), abysse: I('abysse', .75, 0, .7, { att: .8, rel: 1 }),
  ondine: I('ondine', .6, .25, .7, { att: .16, rel: .4, vib: .009 }), neon: I('neon', .62, 0, .35, { att: .05, rel: .25, bus: 'pompe' }), laser: I('laser', .6, .08, .3,
    { att: .008, rel: .1, vib: .003 }), basseSynthe: I('basseSynthe', .8, 0, 0, { att: .006, rel: .04, bus: 'pompe' }),
  bourdon: I('bourdon', .5, 0, .3, { att: .3, rel: .5 }), harpe: I('harpe', .85, -.3, .4, { rel: .5, sonne: 1 }), oud: I('oud', .8, .1, .28, { rel: .15, sonne: .3 }),
    guitareClaire: I('corde', .5, .1, .4, { rel: .4, sonne: 1 }),
  guitare: I('corde', .5, -.3, .12, { rel: .06, ampli: 9 }), guitareEtouffee: I('etouffee', .42, .3, .08, { rel: .05, ampli: 7 }), guitareSolo: I('corde', .36, .1, .3,
    { rel: .08, ampli: 14, vib: .005 }),
  contrebasse: I('contrebasse', 1, .05, .1, { rel: .1 }), basseElec: I('basseElec', .75, 0, .03, { rel: .06 }), piano: I('piano', .85, 0, .35, { rel: .3, sonne: .4 }),
    epiano: I('epiano', .6, -.25, .25, { rel: .15 }), vibra: I('vibra', .55, .35, .4, { rel: .5, sonne: .8 }),
  glock: I('glock', .5, .3, .5, { rel: .5, sonne: 1 }), lame: I('lame', .5, -.2, .35, { rel: .08, bus: 'pompe', balaie: true }), cloche: I('cloche', .55, .3, .6,
    { rel: 1, sonne: 2 }), glas: I('glas', .6, -.1, .6, { rel: 1, sonne: 2 }), timbale: I('timbale', .8, .15, .35, { rel: .4, sonne: .8 }),
};
const FORTS = { kick: .9, kickElec: 1, grosse: .95, taiko: .8, tom: .7, caisse: .6, clap: .6, charley: .4, ride: .4, crash: .5, balai: .6, doum: .95, tek: .6, ka: .5,
  tambourin: .4, triangle: .35 };
for (const [n, g] of Object.entries(FORTS)) INSTRUMENTS[n] = I(n, g, { charley: .3, ride: -.35, crash: -.2, tom: .25, tambourin: .4, tek: -.2, ka: .25, triangle: .4 }[n] || 0,
  .14, { bus: 'perc', peau: true, rel: .05 });
// noms acceptés par note({ instrument }) en plus de ceux ci-dessus : Échos et noms courants
const ALIAS = { ...ECHOS, drakhor: 'guitareSolo', tambora: 'taiko', guitare: 'guitareSolo', guitare_electrique: 'guitareSolo', tambour: 'taiko', cloche_celeste: 'cloche',
  choeur: 'choeurA', basse: 'basseElec', derbouka: 'doum' };
const VOIX_MAX = 44, AVANCE = .2, MUSIQUE = .8, MEMOIRE = 40e6, NUIT_COUPE = 2600;
// équilibre entre les partitions, réglé d'après les mesures de outils/ecoute.cjs
const EGAL = { sylvaria: 1, jazzara: 1.4, volkaris: .95, nereide: .9, solmara: 1.45, neonys: 1.1, noctaria: 1, final: 1, titre: 1.25, conservatoire: 1.4 };

export class Son {
  constructor({ ctx = null } = {}) {
    this.ctx = null; this.injecte = ctx; this.regionId = 'sylvaria'; this.modeActuel = 'titre'; this.nCouches = 0; this.nuit = 0; this.equipe = []; this.nPhase = 1; this.vol = .8;
    this.voix = []; this.mourants = []; this.tampons = new Map(); this.demandes = new Map(); this.octets = 0; this.attenteDepuis = null; this.scene = null;
      this.ancres = [{ t: 0, d: 60 / 76 }]; this.jouees = {};
  }
  // ---- mise en route : à appeler dans un geste de l'utilisateur ----
  demarrer() {
    if (this.ctx) { this.reprendre(); return; }
    let c = this.injecte; if (!c) { const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return;
      try { c = new A({ latencyHint: 'interactive' }); } catch { return; } }
    this.ctx = c; this.horsLigne = typeof c.startRendering === 'function';
    const gain = (v, vers) => { const g = c.createGain(); g.gain.value = v; if (vers) g.connect(vers); return g; };
    // sortie : somme → compresseur doux → butée qui n'agit qu'en dernier recours → volume du joueur
    this.sortie = gain(this.vol, c.destination); const butee = c.createWaveShaper(), courbe = new Float32Array(4097);
    for (let i = 0; i < 4097; i++) { const x = (i / 2048 - 1) * 2, a = Math.abs(x); courbe[i] = Math.sign(x) * (a < .7 ? a : .7 + .24 * Math.tanh((a - .7) / .24)); }
    butee.curve = courbe; butee.connect(this.sortie); const moitie = gain(.5, butee), comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3.5; comp.knee.value = 12; comp.attack.value = .004; comp.release.value = .22; comp.connect(gain(.72, moitie));
      this.maitre = gain(1, comp);
    this.creux = gain(1, this.maitre); this.filtre = c.createBiquadFilter(); this.filtre.type = 'lowpass'; this.filtre.Q.value = .3; this.filtre.connect(this.creux);
      this.musique = gain(MUSIQUE, this.filtre);
    this.effets = gain(1.15, this.maitre); this.reverb = c.createConvolver(); this.reverb.normalize = true; this.reverb.buffer = this.#salle(2.6);
      this.reverb.connect(gain(.5, this.maitre));
    this.effetsEnv = gain(.35, this.reverb); this.effets.connect(this.effetsEnv);
    this.bruit = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = this.bruit.getChannelData(0), alea = graine(7); for (let i = 0; i < d.length;
      i++) d[i] = alea() * 2 - 1;
    const fondu = Math.round(c.sampleRate * .2); for (let i = 0; i < fondu; i++) { const k = i / fondu, j = d.length - fondu + i;
      d[j] = d[j] * Math.sqrt(1 - k) + (i ? d[fondu - i] : d[0]) * Math.sqrt(k); }
    this.ondul = c.createOscillator(); this.ondul.frequency.value = 5.3; this.ondul.start(); this.#nuit(0);
    this.ancres = [{ t: c.currentTime + .12, d: this.ancres.at(-1).d }]; this.prochainTemps = this.ancres[0].t; this.changer = true;
    if (!this.horsLigne) { this.#creerOuvrier(); this.horloge = setInterval(() => this.planifier(), 45); c.resume?.(); for (const m of [60, 62, 64, 65, 67, 69, 71]) [m, m - 12,
      m + 12].forEach(x => this.#prevoir('harpe', x)); Object.keys(FORTS).forEach(n => this.#prevoir(n, 0)); }
    this.planifier();
  }
  #salle(duree) { const c = this.ctx, n = Math.round(c.sampleRate * duree), b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k), alea = graine(31 + k); let y = 0;
      for (let i = 0; i < n; i++) { const u = i / n; y += (.75 - .6 * u) * (alea() * 2 - 1 - y); d[i] = y * (1 - u) ** 2 * Math.exp(-4.2 * u) * Math.min(1, i / 300);
      } } return b; }

  // ---- horloge musicale ----
  temps() { return this.ctx ? this.ctx.currentTime : (globalThis.performance?.now() || 0) / 1000; }
  #ancre(t) { for (let i = this.ancres.length - 1; i > 0; i--) if (this.ancres[i].t <= t) return this.ancres[i]; return this.ancres[0]; }
  get duree1() { return this.#ancre(this.temps()).d; }
  // retard entre l'instant calculé et celui où l'oreille l'entend
  get latence() { return borne(this.ctx?.outputLatency || 0, 0, .3); }
  phaseTemps(t = this.temps()) { t -= this.latence; const a = this.#ancre(t), x = (t - a.t) / a.d; return x - Math.floor(x); }
  prochain(t = this.temps()) { const a = this.#ancre(t), s = a.t + (Math.floor((t - a.t) / a.d + 1e-6) + 1) * a.d, i = this.ancres.indexOf(a) + 1;
    return i < this.ancres.length ? Math.min(s, this.ancres[i].t) : s; }
  // écart signé au temps le plus proche, en ms : négatif = en avance
  ecart(t = this.temps()) { t -= this.latence; const a = this.#ancre(t), apres = this.prochain(t), avant = a.t + Math.floor((t - a.t) / a.d + 1e-6) * a.d;
    return (t - avant < apres - t ? t - avant : t - apres) * 1000; }

  // ---- commandes du jeu : les changements prennent effet au temps suivant, en fondu ----
  region(id) { id = connue(id); if (id && id !== this.regionId) { this.regionId = id; this.changer = true; } }
  mode(m) { if (!['explore', 'combat', 'boss', 'silence'].includes(m) && !MODES[m]) m = 'explore'; if (m !== this.modeActuel) { this.modeActuel = m; this.nPhase = 1;
    this.changer = true; } }
  phase(n) { n = borne(Math.round(n) || 1, 1, 3); if (n !== this.nPhase) { this.nPhase = n; if (this.modeActuel === 'boss') this.changer = true; } }
  couches(n) { this.nCouches = borne(Math.round(n) || 0, 0, 4); this.#vent(); }
  echos(ids) { this.equipe = (ids || []).map(e => e?.id || e).filter(e => ECHOS[e]); }
  heure(h) { h = ((h % 24) + 24) % 24; this.nuit = h < 12 ? 1 - doux(5, 7.5, h) : doux(19, 21.5, h); this.#nuit(); }
  volume(v) { this.vol = borne(+v || 0, 0, 1); this.sortie?.gain.setTargetAtTime(this.vol, this.temps(), .04); }
  pause() { if (!this.horsLigne) this.ctx?.suspend(); }
  reprendre() { if (!this.horsLigne) this.ctx?.resume(); }
  // la nuit : aigus voilés, percussions en retrait, tout un peu plus bas ; les combats restent francs
  #nuit(tau = .8) { if (!this.ctx) return; const n = this.nuit * (['combat', 'boss'].includes(this.modeActuel) ? .35 : this.modeActuel === 'explore' ? 1 : 0), t = this.temps();
    const regle = (p, v) => tau ? p.setTargetAtTime(v, t, tau) : p.setValueAtTime(v, t); regle(this.filtre.frequency, 17000 * (NUIT_COUPE / 17000) ** n); regle(this.musique.gain,
      MUSIQUE * (1 - .25 * n)); if (this.scene) regle(this.scene.perc.gain, 1 - .65 * n); }

  // ---- scènes : une partition en cours, avec ses propres canaux ----
  #niveau() { return this.modeActuel === 'explore' ? this.nCouches : Math.max(3, this.nCouches); }
  #nouvelleScene(t) {
    const c = this.ctx, avant = this.scene, franc = ['combat', 'boss'].includes(this.modeActuel);
    if (avant) { const tau = this.modeActuel === 'silence' ? .5 : franc ? .1 : .45; avant.sortie.gain.setTargetAtTime(0, t, tau); avant.envoi.gain.setTargetAtTime(0, t, tau);
      this.mourants.push({ s: avant, fin: t + tau * 9 }); this.scene = null; }
    if (this.modeActuel === 'silence') return;
    const p = composer(this.regionId, this.modeActuel, this.nPhase), g = (v, vers) => { const x = c.createGain(); x.gain.value = v; if (vers) x.connect(vers); return x; },
      plein = EGAL[MODES[this.modeActuel] ? this.modeActuel : this.regionId] || 1, debut = franc || !avant ? plein : 0;
    const s = this.scene = { p, k: 0, canaux: new Map(), sortie: g(debut, this.musique), envoi: g(debut * .5, this.reverb), sources: [] }; s.direct = g(1, s.sortie);
      s.pompe = g(1, s.sortie); s.perc = g(1, s.sortie);
    if (!debut) { s.sortie.gain.setTargetAtTime(plein, t, .35); s.envoi.gain.setTargetAtTime(.5, t, .35); }
    const duree = 60 / p.tempo; if (duree !== this.ancres.at(-1).d) this.ancres.push({ t, d: duree }); if (this.ancres.length > 4) this.ancres.shift();
    if (!MODES[this.modeActuel] && p.vent) this.#creerVent(s, t); this.#nuit();
    if (!this.horsLigne && this.modeActuel === 'explore') for (const [m, f] of [['combat', 1], ['boss', 1]]) for (const l of composer(this.regionId, m,
      f).parTemps) for (const e of l) if (!e.echo) this.#prevoir(e.inst, e.midi); // le combat pourra éclater sans attente
  }
  #creerVent(s, t) { // souffle propre à la région : bruit filtré qui va et vient, plus un grondement
    const c = this.ctx, { f, q, v, grave } = s.p.vent, src = c.createBufferSource(), bande = c.createBiquadFilter(), bas = c.createBiquadFilter(), gb = c.createGain(),
      gg = c.createGain(), l1 = c.createOscillator(), l2 = c.createOscillator(), m1 = c.createGain(), m2 = c.createGain();
    src.buffer = this.bruit; src.loop = true; bande.type = 'bandpass'; bande.frequency.value = f; bande.Q.value = q; bas.type = 'lowpass'; bas.frequency.value = 110;
      gb.gain.value = v * Math.sqrt(q + .4) * .9; gg.gain.value = grave * 1.4;
    l1.frequency.value = .11; l2.frequency.value = .073; m1.gain.value = f * .35; m2.gain.value = gb.gain.value * .45; l1.connect(m1).connect(bande.frequency);
      l2.connect(m2).connect(gb.gain);
    s.vent = c.createGain(); s.vent.gain.value = 0; s.vent.connect(s.sortie); s.vent.connect(s.envoi); src.connect(bande).connect(gb).connect(s.vent);
      src.connect(bas).connect(gg).connect(s.vent); [src, l1, l2].forEach(x => { x.start(t); s.sources.push(x); }); this.#vent();
  }
  #vent() { const s = this.scene; if (s?.vent) s.vent.gain.setTargetAtTime(this.modeActuel === 'explore' ? [.75, .3, .18, .12, .08][this.nCouches] : .03, this.temps(), .6); }
  #canal(nom) {
    const s = this.scene; if (s.canaux.has(nom)) return s.canaux.get(nom); const c = this.ctx, d = INSTRUMENTS[nom], entree = c.createGain(); let x = entree;
    if (d.ampli) { // ampli saturé : gain, écrêtage doux, puis haut-parleur de guitare
      const forme = c.createWaveShaper(), k = new Float32Array(2049), hp = c.createBiquadFilter(), bosseF = c.createBiquadFilter(), coupe = c.createBiquadFilter();
        entree.gain.value = 1; for (let i = 0; i < 2049; i++) k[i] = Math.tanh((i / 1024 - 1) * d.ampli) * .5;
      forme.curve = k; forme.oversample = '2x'; hp.type = 'highpass'; hp.frequency.value = 75; bosseF.type = 'peaking'; bosseF.frequency.value = 900; bosseF.gain.value = 4;
        coupe.type = 'lowpass'; coupe.frequency.value = nom === 'guitareSolo' ? 4200 : 3300; x = x.connect(hp).connect(forme).connect(bosseF).connect(coupe); }
    if (d.balaie) { const f = c.createBiquadFilter(), o = c.createOscillator(), a = c.createGain(); f.type = 'lowpass'; f.Q.value = 4; f.frequency.value = 2600;
      o.frequency.value = s.p.tempo / 60 / 32; a.gain.value = 1700; o.connect(a).connect(f.frequency); o.start(); s.sources.push(o); x = x.connect(f); }
    const g = c.createGain(); g.gain.value = d.ampli ? d.g : 1; x = x.connect(g); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = d.pan;
      x = x.connect(p); }
    x.connect(d.bus === 'pompe' ? s.pompe : d.bus === 'perc' ? s.perc : s.direct); const env = c.createGain(); env.gain.value = d.env; x.connect(env).connect(s.envoi);
      const r = { entree, ampli: !!d.ampli }; s.canaux.set(nom, r); return r;
  }

  // ---- planificateur : programme les temps à venir, un par un ----
  planifier() {
    const c = this.ctx; if (!c || (!this.horsLigne && c.state !== 'running')) return; const t = c.currentTime; this.voix = this.voix.filter(v => v.fin > t);
    this.mourants = this.mourants.filter(m => { if (m.fin > t) return true; m.s.sources.forEach(x => { try { x.stop(); } catch { /* déjà arrêté */ } }); m.s.sortie.disconnect();
      m.s.envoi.disconnect(); return false; });
    if (this.prochainTemps < t - .3) { const d = this.ancres.at(-1).d, saut = Math.ceil((t + .05 - this.prochainTemps) / d); this.prochainTemps += saut * d;
      if (this.scene) this.scene.k += saut; } // onglet resté en arrière-plan
    while (this.prochainTemps < t + AVANCE) {
      const T = Math.max(this.prochainTemps, t); if (this.changer && this.#pret(t)) { this.changer = false; this.#nouvelleScene(this.prochainTemps); }
      const d = this.ancres.at(-1).d; if (this.scene) this.#jouerTemps(this.scene, T, d); this.prochainTemps += d;
    }
    if (!this.ouvrier && !this.horsLigne && this.demandes.size) { const [cle, [son, z]] = this.demandes.entries().next().value; this.#ranger(cle, calculer(son, z));
      } // sans ouvrier : un timbre par passage
  }
  #jouerTemps(s, T, d) {
    const p = s.p, niveau = this.#niveau(), sw = p.swing, balance = x => x < .5 ? x * 2 * sw : sw + (x - .5) * 2 * (1 - sw);
    for (const e of p.parTemps[s.k % p.parTemps.length]) {
      if (e.echo ? !this.equipe.includes(e.echo) || niveau === 0 : e.couche ? e.couche > niveau : niveau > 0) continue;
      const t = T + balance(e.pos) * d; if (e.inst === 'kickElec') { const g = s.pompe.gain; g.setTargetAtTime(.3, t, .008); g.setTargetAtTime(1, t + .07, d * .22); }
      this.#voix(this.#canal(e.inst), e.inst, this.#accorder(e.midi, t), t, e.duree * d * (e.role === 'chant' ? .96 : 1), e.v * (.94 + .12 * ((s.k * 7 + e.midi * 3) % 11) / 11),
        e.role === 'chant' || e.echo ? 2 : e.role === 'nappe' || e.role === 'basse' ? 1 : 0);
    }
    s.k++;
  }
  // quand le joueur vient de faire sonner une note naturelle, l'orchestre abandonne un instant l'altération qui la contredirait (sol# contre sol)
  #accorder(m, t) { if (!m) return m; const c = m % 12; if ([1, 6, 8, 10].includes(c)) for (const x of [c - 1, c + 1]) { const j = this.jouees[x % 12];
    if (j !== undefined && Math.abs(t - j) < 1.6) return m + (x - c); } return m; }

  // ---- timbres et voix ----
  #zone(nom, midi) { const d = INSTRUMENTS[nom]; return d.peau ? 0 : Math.round(midi / 4) * 4; }
  // demande un timbre à l'avance ; renvoie vrai s'il est déjà prêt
  #prevoir(nom, midi) { const z = this.#zone(nom, midi), son = INSTRUMENTS[nom].son, cle = son + z; if (this.tampons.has(cle)) return true;
    if (!this.demandes.has(cle)) { this.demandes.set(cle, [son, z]); this.ouvrier?.postMessage({ son, z }); } return false; }
  #ranger(cle, r) { const tampon = this.ctx.createBuffer(1, r.d.length, r.sr); tampon.getChannelData(0).set(r.d);
    const b = { tampon, f: r.f, boucle: r.boucle, vu: this.temps() }; this.tampons.set(cle, b); this.demandes.delete(cle); this.octets += r.d.length * 4;
    if (this.octets > MEMOIRE) for (const [k, x] of [...this.tampons].sort((a, c) => a[1].vu - c[1].vu)) { if (this.octets < MEMOIRE * .8 || this.temps() - x.vu < 20) break;
      this.tampons.delete(k); this.octets -= x.tampon.length * 4; } return b; }
  // timbre prêt, sinon le voisin le plus proche du même instrument, sinon calcul immédiat (seulement si l'ouvrier ne peut pas s'en charger ou si la note est importante)
  #tampon(nom, z, important) {
    const son = INSTRUMENTS[nom].son, cle = son + z; let b = this.tampons.get(cle); if (b) { b.vu = this.temps(); return b; }
    if (!this.horsLigne) { this.#prevoir(nom, z); for (const e of [4, -4, 8, -8, 12, -12]) if ((b = this.tampons.get(son + (z + e)))) return b;
      if (this.ouvrier && !important) return null; }
    return this.#ranger(cle, calculer(son, z));
  }
  #creerOuvrier() { try { const o = new Worker(new URL('./son.js', import.meta.url), { type: 'module' }); const rendre = () => { if (this.ouvrier === o) { this.ouvrier = null;
    } }; o.onerror = rendre; o.onmessage = ({ data }) => { if (!this.tampons.has(data.cle)) this.#ranger(data.cle, data); }; this.ouvrier = o; } catch { this.ouvrier = null; } }
  // la partition attend que ses premiers timbres soient prêts ; en attendant, la musique en cours continue
  #pret(t) { if (this.horsLigne || this.modeActuel === 'silence') return true; const p = composer(this.regionId, this.modeActuel, this.nPhase),
    franc = ['combat', 'boss'].includes(this.modeActuel), n = this.#niveau(); let ok = true;
    p.parTemps.forEach((l, k) => { for (const e of l) if ((!e.echo || this.equipe.includes(e.echo)) && !this.#prevoir(e.inst,
      e.midi) && k < 16 && (e.couche || 0) <= n) ok = false; }); this.attenteDepuis ??= t; if (!ok && t - this.attenteDepuis < (franc ? .6 : 3)) return false;
      this.attenteDepuis = null; return true; }

  // (gain à 0 dès la création : sinon le tout premier échantillon peut passer à plein volume et claquer)
  // rang : 0 décor, 1 assise, 2 chant, 3 joueur et effets. Quand tout est pris, le décor se tait et la plus vieille voix cède sa place.
  #voix(canal, nom, midi, t, duree, v, rang = 3) {
    const c = this.ctx, d = INSTRUMENTS[nom], actives = this.voix.filter(x => x.fin > t && x.t <= t);
    if (actives.length >= VOIX_MAX) { if (rang === 0) return; const w = actives.filter(x => t - x.t > x.att && x.rang <= rang).sort((a, b) => a.rang - b.rang || a.t - b.t)[0];
      if (w) { w.g.gain.cancelScheduledValues(t); w.g.gain.setTargetAtTime(0, t, .02); w.s.stop(t + .15); w.fin = t + .1; } else if (rang < 3) return;
      if (actives.length >= VOIX_MAX + (rang === 3 ? 20 : 10)) return; }
    const b = this.#tampon(nom, this.#zone(nom, midi), rang === 3); if (!b) return; const s = c.createBufferSource(), g = c.createGain(), taux = d.peau ? 1 : hz(midi) / b.f;
      g.gain.value = 0; s.buffer = b.tampon; s.playbackRate.value = taux; s.loop = !!b.boucle;
    if (d.vib && duree > .3) { const m = c.createGain(); m.gain.value = 0; m.gain.setTargetAtTime(taux * d.vib, t + .18, .15); this.ondul.connect(m).connect(s.playbackRate);
      s.onended = () => this.ondul.disconnect(m); }
    const fort = v * (canal.ampli ? 1 : d.g), tenue = d.peau ? b.tampon.duration : d.court ? Math.min(d.court, duree) : duree + (d.sonne || 0);
    let fin; if (b.boucle) { const att = Math.min(d.att, tenue * .45); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(fort, t + att);
      g.gain.setTargetAtTime(0, t + tenue, d.rel / 4); fin = t + tenue + d.rel * 1.8; }
    else { g.gain.setValueAtTime(fort, t); fin = t + b.tampon.duration / taux; if (tenue < b.tampon.duration / taux) { g.gain.setTargetAtTime(0, t + tenue, d.rel / 4);
      fin = Math.min(fin, t + tenue + d.rel * 1.8); } }
    s.connect(g).connect(canal.entree || canal); if (b.boucle) s.start(t, (midi * .37 + t * .61) % 2.6); else s.start(t); s.stop(fin);
      this.voix.push({ s, g, t, fin, rang, att: (d.att || 0) + .2 });
  }

  // ---- notes du joueur ----
  // n : « Do » à « Si » (dièses acceptés, « Sol#4 » aussi) ou numéro MIDI. octave : 3, 4, 5… = octave voulue (4 par défaut) ; .5, 1, 2 = multiplicateur.
  note(n, { dans = 0, volume = .6, octave = 4, instrument = 'harpe' } = {}) {
    if (!this.ctx || (!this.horsLigne && this.ctx.state === 'closed')) return; let m;
    if (typeof n === 'number') m = n; else { try { m = hauteur(n); } catch { return;
      } if (m < 24) m += octave >= 3 ? 12 * (octave + 1) : 60 + 12 * Math.round(Math.log2(octave || 1)); }
    const simple = String(instrument).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ /g, '_'); // « Cloche céleste » → cloche_celeste
    const nom = ALIAS[instrument] || (INSTRUMENTS[instrument] ? instrument : ALIAS[simple] || (INSTRUMENTS[simple] ? simple : 'harpe'));
    const t = this.temps() + Math.max(0, dans) + .003, v = borne(volume, 0, 1);
      this.jouees[m % 12] = t; this.#effacer(t, .62, .5);
    if (nom === 'harpe') { this.#pose('harpe', m, t, 1.4, v * .95); this.#pose('cloche', m + 12, t, .3, v * .1); if (m < 72) this.#pose('harpe', m - 12, t + .012, .8, v * .28);
      } // harpe de Lyréa : corde, halo de cloche, résonance grave
    else this.#pose(nom, INSTRUMENTS[nom].peau ? 0 : m, t, .7, v * .8);
  }
  motif(notes, pas = this.duree1 / 2) { (notes || []).forEach((n, i) => this.note(n, { dans: i * pas })); }
  // la musique s'efface un instant sous une note ou un effet important, puis revient
  #effacer(t, creux, duree) { const g = this.creux.gain; g.cancelScheduledValues(t); g.setTargetAtTime(creux, t, .025); g.setTargetAtTime(1, t + duree, .3); }

  // ---- effets : petites phrases accordées à la gamme naturelle, donc justes par-dessus toute région ----
  #sortieFx(nom) { this.fx ||= new Map(); if (this.fx.has(nom)) return this.fx.get(nom); const c = this.ctx, d = INSTRUMENTS[nom], e = c.createGain(); let x = e;
    if (d.ampli) { const f = c.createWaveShaper(), k = new Float32Array(1025), l = c.createBiquadFilter(), g = c.createGain();
      for (let i = 0; i < 1025; i++) k[i] = Math.tanh((i / 512 - 1) * d.ampli) * .5; f.curve = k; l.type = 'lowpass'; l.frequency.value = 3800; g.gain.value = d.g * 1.3;
      x = e.connect(f).connect(l).connect(g); }
    x.connect(this.effets); const r = { entree: e, ampli: !!d.ampli }; this.fx.set(nom, r); return r; }
  #pose(nom, m, t, duree, v) { this.#voix(this.#sortieFx(nom), nom, m, t, duree, v, 3); }
  #suite(nom, notes, t, pas, duree, v) { notes.forEach((m, i) => this.#pose(nom, m, t + i * pas, duree, v)); }
  #frappe(nom, t, v) { this.#pose(nom, 0, t, .3, v); }
  // bruit filtré glissant de f1 à f2 ; montee = part de la durée avant le sommet
  #souffle(t, duree, f1, f2, v, { q = 1.2, montee = .15, type = 'bandpass' } = {}) { const c = this.ctx, s = c.createBufferSource(), l = c.createBiquadFilter(),
    g = c.createGain(); g.gain.value = 0; s.buffer = this.bruit; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f1, t);
    l.frequency.exponentialRampToValueAtTime(f2, t + duree);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + duree * montee); g.gain.setTargetAtTime(0, t + duree * montee, duree * (1 - montee) / 5);
      s.connect(l).connect(g).connect(this.effets); s.start(t, (t * .7) % 2); s.stop(t + duree * 1.5); }
  #glisse(t, duree, f1, f2, v, type = 'sine') { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); g.gain.value = 0; o.type = type;
    o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + duree); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v,
    t + Math.min(.02, duree * .2)); g.gain.setTargetAtTime(0, t + duree * .5, duree / 8); o.connect(g).connect(this.effets); o.start(t); o.stop(t + duree * 1.3); }
  effet(nom) { if (!this.ctx) return false; const f = EFFETS[nom]; if (!f) return false; const t = this.temps() + .003;
    f({ pose: (...a) => this.#pose(...a), suite: (...a) => this.#suite(...a), frappe: (...a) => this.#frappe(...a), souffle: (...a) => this.#souffle(...a),
    glisse: (...a) => this.#glisse(...a), effacer: (...a) => this.#effacer(...a) }, t, this); return true; }
}

const GAMME = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93, 95, 96];
let pasPied = 0;
export const EFFETS = {
  attaque(o, t) { o.souffle(t, .16, 900, 3200, .35); o.frappe('grosse', t + .05, .55); o.pose('harpe', 64, t + .05, .3, .35); },
  attaque_parfaite(o, t) { o.souffle(t, .16, 1100, 5000, .35); o.frappe('grosse', t + .05, .7); o.frappe('crash', t + .05, .3); o.suite('harpe', [67, 72, 76, 79], t + .05, .035,
    .6, .42); o.pose('glock', 91, t + .16, .5, .35); },
  charge(o, t) { o.souffle(t, 1.1, 250, 2600, .3, { montee: .85 }); o.glisse(t, 1, 110, 440, .12, 'triangle'); o.suite('harpe', [57, 60, 64, 69, 72, 76], t + .1, .15, .3, .24); },
  parade(o, t) { o.frappe('tek', t, .8); o.pose('glock', 88, t, .6, .5); o.pose('cloche', 76, t, .4, .45); o.pose('cloche', 83, t + .05, .4, .35); },
  esquive(o, t) { o.souffle(t, .32, 3200, 500, .7, { montee: .3 }); o.pose('flute', 83, t + .04, .12, .6); o.pose('flute', 88, t + .15, .2, .6); },
  touche(o, t) { o.frappe('caisse', t, .55); o.frappe('kick', t, .7); o.pose('etouffeeFx', 45, t, .2, .4); o.glisse(t, .25, 220, 90, .22, 'triangle'); },
  vaincu(o, t) { o.effacer(t, .7, .8); o.suite('cor', [69, 65, 62, 57], t, .16, .2, .45); o.pose('timbale', 45, t + .64, .6, .6); o.souffle(t + .5, 1.1, 2400, 200, .2); },
  victoire(o, t) { // fanfare de deux mesures, qui monte jusqu'au do
    o.effacer(t, .25, 3.2); [[67, 0, .16], [67, .18, .16], [67, .36, .16], [72, .54, .5], [69, 1.08, .3], [74, 1.44, .3],
      [76, 1.8, 1.4]].forEach(([m, d, l]) => { o.pose('cuivres', m, t + d, l, .5); o.pose('trompette', m, t + d, l, .4); });
    [48, 55, 60, 64, 67].forEach(m => o.pose('cordes', m, t + 1.8, 1.3, .34)); [[48, .54], [53, 1.08], [55, 1.44], [48, 1.8]].forEach(([m, d]) => o.pose('timbale', m, t + d, .4,
      .5)); o.suite('harpe', [72, 76, 79, 84, 88, 91, 96], t + 1.9, .07, .8, .3); o.frappe('crash', t + 1.8, .4); },
  defaite(o, t) { o.effacer(t, .15, 3.4); o.suite('cordes', [69, 67, 65, 64], t, .6, .7, .4); o.suite('violoncelle', [53, 52, 50, 45], t, .6, .7, .5);
    o.pose('harpe', 57, t + 2.4, 1.5, .4); o.pose('harpe', 64, t + 2.6, 1.5, .3); },
  soin(o, t) { o.suite('harpe', [72, 76, 79, 83, 86, 88], t, .08, .8, .34); [60, 64, 67].forEach(m => o.pose('choeurO', m, t, .9, .26)); o.pose('glock', 96, t + .5, .8, .25); },
  sort_terre(o, t) { o.frappe('grosse', t, .85); o.frappe('taiko', t + .16, .6); o.frappe('grosse', t + .32, .7);
    o.souffle(t, 1.2, 140, 60, 1.1, { type: 'lowpass', montee: .1 }); [36, 48, 55].forEach(m => o.pose('cor', Math.max(41, m), t, .8, .4)); o.pose('timbale', 36, t, .8, .6); },
  sort_eau(o, t) { [79, 74, 81, 76, 84, 79].forEach((m, i) => { o.pose('vibra', m, t + i * .09, .4, .3); o.glisse(t + i * .11, .08, 500 + i * 90, 1100 + i * 130, .1); });
    o.souffle(t, 1.1, 500, 1600, .28, { montee: .45 }); o.pose('ondine', 74, t + .1, .9, .3); },
  sort_feu(o, t) { o.souffle(t, 1.1, 400, 2400, .6, { q: .6, montee: .25 }); for (let i = 0; i < 9; i++) o.souffle(t + .1 + (i * .37 % 1) * .9, .04, 2500 + i * 300, 1800, .4);
    o.pose('guitareSolo', 52, t, .7, .35); o.pose('guitareSolo', 59, t, .7, .35); o.frappe('kick', t, .8); },
  sort_vent(o, t) { o.souffle(t, 1.2, 400, 2600, .9, { q: 3, montee: .5 }); o.souffle(t + .25, .9, 2800, 700, .6, { q: 4, montee: .4 });
    o.suite('flute', [77, 81, 84, 88, 84], t + .08, .12, .14, .55); },
  sort_foudre(o, t) { o.souffle(t, .09, 7000, 3000, .8, { q: .5, montee: .02 }); o.souffle(t + .12, .07, 6000, 2500, .6, { q: .5, montee: .02 });
    o.souffle(t + .15, 1.2, 300, 70, 1.1, { type: 'lowpass', montee: .05 }); o.glisse(t, .22, 2400, 160, .16, 'sawtooth'); o.pose('guitareSolo', 67, t + .1, .6, .4);
    o.frappe('grosse', t + .13, .7); },
  sort_lumiere(o, t) { o.suite('glock', [81, 84, 88, 93, 96], t, .07, .8, .3); o.pose('cloche', 81, t + .1, .8, .4); o.pose('cloche', 88, t + .3, .8, .3);
    [57, 64, 69, 76].forEach(m => o.pose('choeurA', m, t, 1, .24)); },
  sort_ombre(o, t) { o.glisse(t, 1.1, 190, 46, .35, 'triangle'); [47, 53, 59].forEach(m => o.pose('choeurO', m, t, 1, .4)); o.souffle(t, 1.2, 900, 140, .4, { q: 3, montee: .6 });
    o.pose('glas', 47, t, .5, .4); },
  ultime(o, t) { // les sept notes, puis l'accord de tous
    o.effacer(t, .15, 3.4); [60, 62, 64, 65, 67, 69, 71].forEach((m, i) => { o.pose('harpe', m + 12, t + i * .13, .8, .42); o.pose('cordes', m, t + i * .13, .2, .3); });
      o.souffle(t, 1, 300, 5000, .3, { montee: .92 });
    const T = t + .95; [48, 55, 60, 64, 67, 72].forEach(m => { o.pose('choeurA', Math.max(50, m), T, 1.8, .26); o.pose('cordes', m, T, 1.8, .26); }); [60, 67,
      72].forEach(m => o.pose('cuivres', m, T, 1.4, .34)); o.frappe('grosse', T, .8); o.frappe('crash', T, .5); o.pose('timbale', 48, T, 1, .6); o.suite('glock',
      [84, 88, 91, 96], T + .1, .1, .8, .25); },
  menu(o, t) { o.pose('harpe', 76, t, .15, .22); },
  valider(o, t) { o.pose('harpe', 72, t, .3, .28); o.pose('harpe', 79, t + .07, .4, .3); },
  refus(o, t) { o.pose('contrebasse', 45, t, .12, .5); o.pose('contrebasse', 41, t + .12, .2, .5); },
  pas(o, t) { pasPied = (pasPied + 1) % 4; o.souffle(t, .07, 620 + pasPied * 70, 300, .22, { q: .8, montee: .1 }); o.glisse(t, .05, 110, 70, .1); },
  porte(o, t) { o.effacer(t, .6, 1.4); o.souffle(t, 1.5, 90, 240, .9, { type: 'lowpass', montee: .5 }); [45, 52, 57].forEach(m => o.pose('cor', m, t, 1.3, .3));
    o.suite('harpe', [57, 64, 69, 76, 81], t + .5, .13, .8, .3); },
  tresor(o, t) { o.effacer(t, .5, 1.3); o.suite('harpe', [67, 71, 74, 79], t, .09, .4, .34); [72, 76, 79, 84].forEach(m => { o.pose('glock', Math.max(76, m), t + .42, .9, .26);
    o.pose('harpe', m, t + .42, 1.2, .34); }); },
  eveil(o, t) { // la région se réveille : quatre secondes de montée, puis l'éclat
    o.effacer(t, .2, 5.2); o.souffle(t, 3.4, 200, 6000, .32, { montee: .95 }); GAMME.forEach((m, i) => o.pose('harpe', m, t + 3.3 * (i / GAMME.length) ** .8, .8, .16 + .012 * i));
    [[48, 0], [55, .6], [60, 1.2], [64, 1.8], [67, 2.4], [74, 2.9]].forEach(([m, d]) => { o.pose('cordes', m, t + d, 5 - d, .26); if (m >= 50) o.pose('choeurA', m, t + d + .2,
      4.6 - d, .2); }); for (let i = 0; i < 10; i++) o.pose('timbale', 43, t + 2 + i * .13, .1, .12 + i * .035);
    const T = t + 3.4; o.frappe('grosse', T, .8); o.frappe('crash', T, .5); o.pose('timbale', 48, T, 1.4, .6); [60, 64, 67, 72,
      76].forEach(m => o.pose('cuivres', m, T, 1.5, .26)); o.suite('glock', [84, 88, 91, 96, 100], T + .05, .09, 1, .24); o.pose('cloche', 84, T, 1.5, .4); },
  silence(o, t) { // tout est aspiré, puis plus rien pendant un instant
    o.effacer(t + .15, 0, 2.6); o.souffle(t, .9, 3500, 120, .5, { montee: .75 }); o.glisse(t, 1, 440, 48, .3, 'triangle'); o.frappe('grosse', t + .85, .6); },
  note_gagnee(o, t) { o.effacer(t, .4, 1.8); o.suite('harpe', [72, 76, 79, 84], t, .11, .7, .38); [60, 67, 76].forEach(m => o.pose('choeurA', m, t + .44, 1, .28));
    o.pose('cloche', 84, t + .44, 1.4, .45); o.pose('glock', 96, t + .55, 1, .25); },
  or(o, t) { o.pose('glock', 91, t, .3, .3); o.pose('glock', 96, t + .06, .5, .32); },
};
INSTRUMENTS.etouffeeFx = I('etouffee', .6, 0, .1, { rel: .05, ampli: 6 });
