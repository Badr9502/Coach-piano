// Les habitants des sept régions (deux par région) et les cinq sorciers du tournoi. Regardent vers +Z.
// CREER.habitant(g, { region, variante }) ou les raccourcis sylvaria0 … noctaria1 ; sorcier0 … sorcier4 ; becarre.
// passant0 … passant6 : figurants sans rôle, pour peupler les places ou le public des concerts.
import { T, C, mixe, lisse, grp, ruban, bosse } from '../formes.js';
import { temps } from '../formes.js';
import { grille, corps, meche, FEUILLE, boule, cyl, tore, boite, cone, fil, tour, plaque, etoile, mailles, crane, calotte, calque, visage, expression, cles, noms,
  humeur } from './echos2.js';
import { formeTete, visageAnime, FENETRE } from './tetes.js';
import { pied as foulee } from './lior.js';
const { sin, cos, PI, max, min, abs, pow, sqrt, floor, exp } = Math, D = 2 * PI;
const OR = C(0xf0b445), ARGENT = C(0xcfd6e6), BOIS = C(0x9a5a30), BOISC = C(0xe0a865), EBENE = C(0x33202e), CREME = C(0xfff0d8), CUIR = C(0x9c5c34), CUIRF = C(0x5e3426),
  ROSE = '#ff8f86';

// ---------------------------------------------------------------- petites pièces
const galon = (L, c, e = .03) => (u, v) => [c, .5 + (e - min(...L.map(q => abs(v - q)))) * 26];
const rayures = (n, c, l = .25) => u => [c, .5 + (l - abs((u * n) % 1 - .5)) * 7];
const pois = (n, m, c, r = .26) => (u, v) => { const b = v * m, k = floor(b), a = u * n + (k % 2) * .5; return [c, .5 + (r - Math.hypot((a % 1) - .5, (b - k) - .5)) * 5]; };
// jupe, robe ou basque : tombe de la taille en plis irréguliers, ourlet replié vers l'intérieur ; ouvre = demi-ouverture devant
const plisse = (a, n) => .78 * cos(a * n + .7 * sin(a * 2)) + .3 * cos(a * n * 2 + 1.3);
const surJupe = (h, r0, r1, { plis = 8, amp = .085, prof = .8, y = .06, bosseV = 0, serre = 0 }, a, v, e = 0) => {
  const R = (- serre * pow(max(0, 1 - v * 7), 1.5) + r0 + (r1 - r0) * pow(v, .8) + bosseV * sin(v * PI)) * (1 + amp * pow(v, .85) * plisse(a, plis)) + e;
  return [sin(a) * R, y - (h + y) * v + .012 * v * sin(a * plis), cos(a) * R * (prof + (1 - prof) * v * .7)]; };
function jupe(h, r0, r1, c0, c1, o = {}) {
  const { plis = 8, ouvre = 0, lis, onde = .35, K = 64, N = 18 } = o, M = N - 2, bas = v => min(1, v * N / M), S = mixe(c1, C(0x2a1a3e), .35);
  return grille(K, N, (u, v) => { const k = max(0, v * N - M), p = surJupe(h, r0, r1, o, ouvre + u * (D - 2 * ouvre), bas(v), -.011 * k); p[1] += .016 * k * k; return p; },
    { coul: (u, v) => { const a = ouvre + u * (D - 2 * ouvre), b = bas(v); return v * N > M + 1 ? S : mixe(c0, c1, b).multiplyScalar(1 + .17 * pow(b, .7) * plisse(a, plis)); },
      lis: lis && ((u, v) => v * N > M + .5 ? [c1, 0] : lis(u, bas(v))), onde: (u, v) => pow(bas(v), 2) * onde, ferme: !ouvre });
}
// tablier posé sur une jupe : suit les mêmes plis, de la taille à v1, large de deux fois demi
const tablier = (h, r0, r1, o, c, { demi = .95, v0 = .02, v1 = .78, lis } = {}) => grille(24, 14, (u, v) =>
  surJupe(h, r0, r1, o, (u - .5) * 2 * demi * (1 - .1 * v), v0 + (v1 - v0) * v, .017), { coul: (u, v) => c.clone().multiplyScalar(1 + .06 * v * plisse((u - .5) * 2 * demi,
    o.plis ?? 8)),
  ferme: false, lis, onde: (u, v) => pow(v0 + (v1 - v0) * v, 2) * .35 });
// ceinture ovale, à la forme de la taille
const ceinture = (R, e, y, c, prof = .8, z = 0) => tore(R, e, null, c, DRESSE, D, 34).scale(1, 1.25, prof).translate(0, y, z);
// courbe douce passant par une table [y, …valeurs]
const courbe = L => y => { let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; const q = k => L[max(0, min(L.length - 1, k))], a = q(i), b = q(i + 1), h = b[0] - a[0],
  s = max(0, min(1, (y - a[0]) / h)), s2 = s * s, s3 = s2 * s, m = (k, c) => (q(k + 1)[c] - q(k - 1)[c]) / (q(k + 1)[0] - q(k - 1)[0]) * h;
  return a.slice(1).map((_, c) => (2 * s3 - 3 * s2 + 1) * a[c + 1] + (s3 - 2 * s2 + s) * m(i, c + 1) + (3 * s2 - 2 * s3) * b[c + 1] + (s3 - s2) * m(i + 1, c + 1)); };
// point du buste à l'angle a : poitrine et omoplates un peu plates, creux du dos
const surBuste = (B, a, y, e = 0) => { const [w, av, ar] = B(y), s = sin(a), c = cos(a), dos = c < 0 ? -.008 * bosse(s, y, 0, .3, .2, .22) + .007 * bosse(abs(s), y, .5, .42,
  .28, .09) : 0;
  return [Math.sign(s) * pow(abs(s), .9) * (w + e), y, Math.sign(c) * pow(abs(c), .92) * ((c > 0 ? av : ar) + e + dos)]; };
// bretelle ou bride : monte devant depuis y0, passe l'épaule et descend dans le dos jusqu'à y1
const bretelle = (B, s, c, r, y0, y1, { x = .1, dos = .05, e = .006 } = {}) => { const z = (x, y, k) => { const q = B(y); return (k > 0 ? q[1] : -q[2]) * pow(max(.1,
  1 - pow(abs(x) / q[0], 2.2)), .46) + k * e; },
  L = [0, .5, 1].map(k => mixte(y0, .47, k)).map(y => [s * x, y, z(x, y, 1)]), d = [0, .5, 1].map(k => { const y = mixte(.47, y1, k), X = mixte(x, dos,
    .3 + .7 * k); return [s * X, y, z(X, y, -1)]; });
  return fil([...L, [s * x, .565, .045], [s * x, .578, -.02], [s * x * .97, .55, -.075], ...d], r, c, 34); };
// gilet ouvert devant : épouse le buste, s'évase en bas, bord replié
const gilet = (B, c, { ouvre = .4, y0 = .585, y1 = -.05, e = .02, evase = .03, lis } = {}) => grille(48, 20, (u, v) => { const k = max(0, v * 20 - 18), b = min(1, v / .9),
  p = surBuste(B, ouvre * (.75 + .25 * b) + u * (D - 2 * ouvre * (.75 + .25 * b)), y0 + (y1 - y0) * b, e + evase * pow(b, 2.2) - .012 * k); p[1] += .014 * k * k; return p; },
  { coul: (u, v) => c.clone().multiplyScalar(1 + .1 * v * plisse(u * D, 5)), ferme: false, lis: lis && ((u, v) => lis(u, min(1, v / .9))) });
// col, écharpe ou collerette autour du cou
const col = (c, r = .1, y = .64, e = .035) => tore(r, e, [0, y, .005], c, [PI / 2 + .12, 0, 0], D, 24);
const boutons = (n, y0, y1, z, c) => Array.from({ length: n }, (_, i) => boule([.014, .014, .008], [0, y0 + (y1 - y0) * i / (n - 1), z(y0 + (y1 - y0) * i / (n - 1))], c, null,
  8));
// main potelée au bout de l'avant-bras ; prise = doigts repliés sur un objet tenu selon l'axe z
function main(s, c, prise = 0) {
  const L = [boule([.028, .05, .042], [0, -.29, 0], c, null, 14)];
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .021, l = [.062, .075, .07, .055][3 - i], k = prise;
    L.push(meche([[0, -.315, z], [-s * .018 * k - s * .002, -.315 - l * (.6 - .2 * k), z * 1.05], [-s * (.008 + .055 * k), -.315 - l * (1.05 - .75 * k), z]], .0135, .0135, c,
    c, { profil: t => 1 - .45 * pow(t, 5), K: 7, N: 6, dehors: [1, 0, .01] })); }
  L.push(meche([[0, -.275, .03], [-s * .02, -.3, .052], [-s * (.025 + .02 * prise), -.335 + .02 * prise, .05 - .02 * prise]], .0145, .0145, c, c,
    { profil: t => 1 - .45 * pow(t, 5), K: 7, N: 6, dehors: [1, 0, .01] })); return L;
}
// caisse d'instrument à cordes frottées, debout, haute de L
function violon(L, c, c1, { ep = .1 } = {}) {
  const k = L / .66, F = new T.Shape, d = [[0, -.055], [.13, -.055, .235, 0, .23, .1], [.226, .16, .19, .19, .165, .195], [.17, .215, .115, .25, .115, .3], [.115, .35, .15,
    .385, .15, .4], [.175, .405, .195, .44, .19, .49], [.185, .57, .1, .6, 0, .6]].map(a => a.map((v, i) => i % 2 ? v + .055 : v));
  F.moveTo(...d[0]); for (const q of d.slice(1)) F.bezierCurveTo(...q); for (let i = d.length - 1; i > 0; i--) { const q = d[i], a = d[i - 1];
    F.bezierCurveTo(-q[2], q[3], -q[0], q[1], -a.at(-2), a.at(-1)); }
  const e = ep, z = e + .02; return [plaque(F, e / k, c, null, null, k, .018), ...[-1,
    1].map(s => fil([[s * .06, .37, 0], [s * .085, .33, 0], [s * .09, .25, 0], [s * .12, .22, 0]].map(([x, y]) => [x * k, y * k, z + .004]), .008 * k, EBENE, 10)),
    boite([.05 * k, .75 * k, .035 * k], .006, [0, .72 * k, z], c1), boite([.1 * k, .035 * k, .05 * k], .006, [0, .24 * k, z + .01], CREME), boite([.05 * k, .17 * k, .02], .006,
      [0, .1 * k, z + .005], EBENE), tore(.035 * k, .018 * k, [0, 1.13 * k, z], c1, [0, PI / 2, 0], D, 16), ...[-1,
      1].flatMap(s => [0, 1].map(i => boite([.075 * k, .02 * k, .025 * k], .006, [s * .045 * k, (1.03 + i * .05) * k, z], EBENE)))];
}
const notes = (x, y, z, c, k = 1) => [boule([.03 * k, .022 * k, .015], [x, y, z], c, [0, 0, .4], 10), cyl(.005 * k, .005 * k, .12 * k, [x + .026 * k, y + .06 * k, z], c, null,
  6), meche([[x + .026 * k, y + .12 * k, z], [x + .06 * k, y + .09 * k, z], [x + .055 * k, y + .05 * k, z]], .012 * k, .006, c, c, { N: 6, K: 6 })];

// ---------------------------------------------------------------- têtes
// ligne d'implantation : hauteur du bord des cheveux devant, sur les tempes, derrière
const bordCheveux = (fr, te, ar) => a => cles(abs(a), [[0, fr], [.75, fr - .03], [1.2, te], [1.75, te - .1], [2.15, ar], [3.2, ar]]);
// mèche qui glisse sur le crâne puis tombe : points [angle, hauteur, épaisseur au-dessus du crâne]
const surCrane = (f, P) => P.map(([a, y, e]) => { const c = sqrt(max(0, 1 - y * y)), d = [sin(a) * c, y, cos(a) * c]; return f(...d).map((q, i) => q + d[i] * e); });
const mecheT = (f, P, w, c0, c1, o = {}) => { const L = surCrane(f, P), m = L[L.length >> 1];
  return meche(L, w, o.e || .02, c0, c1, { dehors: [m[0], .05, m[2] + .02], N: 10, ...o }); };
// mèches de nuque posées sur une calotte lisse, pour que les cheveux ne fassent pas casque
const nuque = (f, c, bas = -.5, { n = 9, de = 1.75, l = .085 } = {}) => { const s = mixe(c, C(0x2a1a3e), .28), cl = c.clone().multiplyScalar(1.12), L = [];
  for (const [m, h0, b, e] of [[n, .15, bas - .13, .026], [n - 1, .5, bas + .22, .036]]) for (let i = 0; i < m; i++) { const a = de + i / (m - 1) * (D - 2 * de), k = .05 * sin(i * 2.4 + m);
    L.push(mecheT(f, [[a, h0, e * .5], [a, mixte(h0, b, .4), e], [a, mixte(h0, b, .75), e + .006], [a + (a - PI) * .04, b + k, e + .012]], l, cl, s, { e: .02, N: 9, K: 7 })); } return L; };
// cheveux tirés vers un chignon ou une tresse : but = [angle, hauteur] sur le crâne ; les mèches partent du bord et se serrent en arrivant
const tirees = (f, c, [at, yt], { n = 11, de = 1.25, bas = -.46, tempe = .05, l = .062, e = .036, tiers = .92 } = {}) => {
  const s = mixe(c, C(0x2a1a3e), .2), cl = c.clone().multiplyScalar(1.1), dir = (a, y) => new T.Vector3(sin(a) * sqrt(1 - y * y), y, cos(a) * sqrt(1 - y * y)), but = dir(at,
    yt), L = [];
  for (let i = 0; i < n; i++) { const a = de + i / (n - 1) * (D - 2 * de), d0 = dir(a, mixte(bas, tempe, pow(abs(i / (n - 1) * 2 - 1), 3)) + .03 * sin(i * 2.4)), P = [0, .35,
    .7, tiers].map((k, q) => {
      const d = d0.clone().lerp(but, k).normalize(), h = q ? e + .006 * (i % 2) : e * .7; return f(d.x, d.y, d.z).map((v, j) => v + d.getComponent(j) * h); }),
        m = d0.lerp(but, .5);
    L.push(meche(P, l, .02, i % 2 ? c : cl, i % 2 ? s : c, { dehors: m.toArray(), profil: t => pow(sin(min(1, t * 5 + .12) * PI / 2), .8) * (1 - .55 * t), N: 9, K: 7 })); }
  return L; };
const mixte = (a, b, k) => a + (b - a) * k;
const boucles = (f, c0, c1, { n = 90, r = .055, y0 = -.4, ep = .05, front = .42, tempe = 0, haut = 1 } = {}) => { // tête bouclée : spirale de boules sur le crâne
  const b = bordCheveux(front, tempe, y0), L = []; for (let i = 0; i < n; i++) { const y = 1 - 1.6 * (i + .5) / n, a = ((i * 2.39996) % D) - PI; if (y < b(a) || y > haut) continue;
    L.push(boule(r * (.9 + .25 * sin(i * 7)), surCrane(f, [[a, y, ep]])[0], i % 3 ? c0 : c1, null, 10)); } return L; };
const tresse = (P, r, c0, c1, n = 9) => { const cr = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), L = []; for (let i = 0; i < n;
  i++) { const p = cr.getPoint(i / (n - 1)), k = 1 - .35 * i / n;
  for (const s of [-1, 1]) L.push(boule([r * .75 * k, r * 1.05 * k, r * .8 * k], [p.x + s * r * .42 * k, p.y + (s > 0 ? r * .4 : 0), p.z], s > 0 ? c0 : c1, [0, 0, s * .55],
  10)); } const q = cr.getPoint(1); L.push(cyl(r * .5, r * .5, r * .6, [q.x, q.y - r * .8, q.z], OR, null, 10),
  meche([[q.x, q.y - r, q.z], [q.x, q.y - r * 2.2, q.z + .01], [q.x, q.y - r * 3.4, q.z]], r * .7, r * .5, c0, c1, { profil: FEUILLE, N: 6 })); return L; };
const lunettes = (f, r, c, { y = -.014, x = .09 } = {}) => { r *= 1.12; const z = f(.38, -.05, .92)[2] + .022;
  return [...[-1, 1].flatMap(s => [tore(r, .0065, [s * x, y, z], c, [0, s * .22, 0], D, 26),
  fil([[s * (x + r * .95), y + .01, z - .015], [s * .2, y + .015, .06], [s * .215, y, -.03]], .005, c, 10)]),
  fil([[-x + r * .9, y + .01, z + .008], [0, y + .02, z + .02], [x - r * .9, y + .01, z + .008]], .006, c, 8)]; };
const moustache = (f, c, l = .1, e = .03, bas = 0) => { const z = f(0, -.44, .9)[2] + .008, Y = -.042;
  return [-1, 1].map(s => meche([[0, Y - .088, z + .012], [s * l * .5, Y - .1, z + .006], [s * l, Y - .092 - bas * .5, z - .032], [s * l * 1.18, Y - .066 - bas, z - .055]], e, .016, c, c,
  { N: 10 })); };
function barbe(f, c0, c1, { l = .12, n = 9, w = .045 } = {}) { const L = []; for (let i = 0; i < n;
  i++) { const a = (i / (n - 1) - .5) * 2.7, k = 1 - pow(abs(a) / 1.6, 2) * .6;
  L.push(meche([...surCrane(f, [[a, abs(a) > 1 ? -.3 : -.64, .0], [a, abs(a) > 1 ? -.55 : -.86, .018]]), surCrane(f,
  [[a, -.9, .01]])[0].map((q, j) => j === 1 ? q - l * k : q * .9 + (j === 2 ? .02 : 0))], w, .03, c0, c1, { dehors: [sin(a), 0, cos(a)], N: 8 })); } return L; }
const taches = c => x => { x.fillStyle = c; for (const s of [-1, 1]) for (const [a, b] of [[.07, -.07], [.085, -.058], [.098, -.074], [.082, -.084], [.058,
  -.06]]) { x.beginPath(); x.arc(s * a, b, .0038, 0, 7); x.fill(); } };
// chapeau pointu de sorcier : bord souple et pointe qui part de travers
function chapeau(c0, c1, { h = .5, bord = .4, r = .215, penche = [.12, .0, -.2], y = .1, ruban: cr = OR, lis, mou = .05, plis = 3 } = {}) {
  const b = grille(56, 8, (u, v) => { const a = u * D, R = r + (bord - r) * v;
    return [sin(a) * R, y + mou * v * sin(a * plis + 1) - .03 * v * v + .02 * (1 - v), cos(a) * R * 1.02]; }, { coul: (u, v) => mixe(c1, c0, .3 + v * .7),
    lis: (u, v) => [cr, .5 + (v - .93) * 14] });
  const p = corps([[0, y, 0, r, r * 1.02, c0], [0, y + h * .22, 0, r * .84, r * .86, c0], [penche[0] * .25, y + h * .5, penche[2] * .2, r * .52, r * .52, c0], [penche[0] * .9,
    y + h * .82, penche[2] * .75, r * .27, r * .27, mixe(c0, c1, .5)], [penche[0] * 2.1, y + h * .95 + penche[1], penche[2] * 1.5, r * .06, r * .06, c1]], { K: 36, pas: 8,
    bouts: .2, lis: lis || ((u, v) => [cr, .5 + (.045 - abs(v - .075)) * 22]) });
  const dessous = grille(40, 2, (u, v) => { const a = u * D, R = r + (bord - r) * v * .97;
    return [sin(a) * R, y - .012 + mou * v * sin(a * plis + 1) - .03 * v * v + .02 * (1 - v), cos(a) * R]; }, { coul: c1 }); return [b, p, dessous];
}

// ---------------------------------------------------------------- corps humain
// poses de bras : [avance, écarte, coude, vers l'intérieur, pli latéral] ; négatif = vers l'avant
const POSES = { libre: [.05, .13, -.28, .1, 0], hanche: [.25, .72, -.15, 0, 1.7], porte: [-.3, .24, -1.35, .75, 0], tient: [-.2, .2, -1.3, .1, 0], bas: [-.1, .16, -.75, .25,
  0], leve: [-1.9, .25, -.75, .1, 0], croise: [-.45, .2, -1.5, 1.15, 0], epaule: [-.5, .3, -2.15, -.1, 0], archet: [-.55, .5, -1.85, -.1, 0] };
// chaussure tournée un peu vers l'extérieur, semelle plate posée au sol
function pied(s, sol, c, pointe = 0) {
  const g = corps([[0, sol + .052, -.045, .048, .05, c], [0, sol + .044, .02, .053, .05, c], [0, sol + .032, .1, .058, .042, c], [0, sol + .026 + pointe, .165, .042, .032, c]],
    { K: 18, bouts: .7, lis: (u, v, p) => [mixe(c, EBENE, .6), .5 + (sol + .016 - p[1]) * 90] }), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setY(i, max(sol, P.getY(i))); g.computeVertexNormals(); return g.rotateY(s * .15);
}
function humain(g, o) {
  const p = { taille: 1, gros: 0, tete: 1, jambes: 1, epaules: 1, peau: C(0xf0b98e), haut: C(0x5a8a6a), bas: C(0x5a4a6a), chaussures: CUIRF, poseG: 'libre', poseD: 'libre',
    geste: 'D', ...o }, b = p.gros, S = {}, J = p.jambes *= p.formeF ? 1 : 1.06;
  // mêmes proportions que Lior : tête plus petite, cou dégagé, taille d'adulte
  const robot = !!p.formeF; g.scale.setScalar(p.taille * (robot ? 1.04 : p.taille > 1.2 ? 1.03 : 1.1)); g.userData.def = p; const lot = (n, m, ...L) => { ((S[n] ??= {})[m] ??= []).push(...L.flat(4)); }, H = .06 + .87 * J, z = grp(g, 'tout'),
    ba = grp(z, 'bassin', [0, H, 0]), to = grp(ba, 'torse'), te = grp(to, 'tete', [0, robot ? .73 : .635 + .2 * p.tete, .02]);
  p.hanche = H; te.scale.setScalar((robot ? 1.12 : .74) * p.tete); const G = { tout: z, bassin: ba, torse: to, tete: te }, sh = p.manche || p.haut, haut2 = p.haut2 || mixe(p.haut, EBENE, .12),
    E = p.epaules;
  // buste
  const zv = y => cles(y, [[-.05, .125 + .15 * b], [.14, .118 + .2 * b + .05 * b * b], [.4, .138 + .08 * b], [.55, .1], [.64, .08]]), B = courbe([[-.07, .152 + .1 * b,
    .113 + .13 * b,
    .11 + .13 * b], [.02, .157 + .12 * b, .12 + .16 * b, .112 + .14 * b], [.13, .148 + .155 * b, .114 + .19 * b + .05 * b * b, .096 + .15 * b], [.27, .163 + .13 * b,
      .128 + .14 * b + .03 * b * b, .114 + .1 * b],
    [.39, .181 * E + .07 * b, .137 + .08 * b, .13 + .07 * b], [.47, .184 * E + .045 * b, .126 + .05 * b, .13 + .05 * b], [.535, .16 * E + .02 * b, .103, .114], [.585,
      .108 * E, .085, .096],
    [.62, .069, .067, .076], [.65, .06, .06, .064]]); p.zv = zv; p.buste = B;
  const ym = [-.07, .02, .16, .36, .5, .585, .62], rang = y => { let i = 0; while (i < 5 && y > ym[i + 1]) i++; return min(1, (i + (y - ym[i]) / (ym[i + 1] - ym[i])) / 6); };
  lot('torse', 'tissu', grille(34, 26, (u, v) => surBuste(B, PI / 2 - u * D, -.07 + .72 * v, -.5 * max(0, .02 - .72 * v + .03)), { coul: (u, v) => mixe(haut2, p.haut,
    lisse(.02, .1, -.07 + .72 * v)),
    lis: p.motif && ((u, v) => p.motif(u, rang(-.07 + .72 * v))) }));
  lot('torse', 'tissu', corps([[0, .57, 0, .062, .062, p.peau], [0, robot ? .75 : .8, .012, .053, .055, p.peau]], { K: 16, bouts: 0 }));
  // tête et visage
  const f = p.formeF || formeTete(p.forme), cr = crane(f, { coul: (x, y, zz) => mixe(p.peau, p.ombre || mixe(p.peau, C(0xd06a5a), .35), .5 * lisse(-.45, -.95,
    y) + .25 * bosse(x, y, 0, -.2, .1, .08) * (zz > 0 ? 1 : 0)), K: 60, N: 46 }), v = p.visage || {};
  lot('tete', 'tissu', cr); if (!p.sansOreilles) for (const s of [-1, 1]) lot('tete', 'tissu', boule([.018, .045, .03], [s * .199, -.035, -.01], p.peau,
    [0, s * -.35, s * -.12], 14), boule([.01, .025, .016], [s * .209, -.035, .003], mixe(p.peau, C(0xb84a4a), .3), [0, s * -.35, 0], 10));
  const enc = v.encre || '#33202c', Y = { x: .079, y: -.012, l: .04, h: .05, iris: ['#4a2a18', '#b0703a'], cils: 1, rond: .56, penche: .05, encre: enc, ri: .8, ovale: .84, trait: 1.1,
    ...v.yeux }, So = { x: .08, y: .068, l: .036, e: .009, c: '#5a3a2a', penche: .05, ...v.sourcils }, Bo = { y: -.128, l: .043, ep: .0058, encre: '#7a3038', dents: 1, h: .95, ...v.bouche },
    Jo = { x: .112, y: -.07, r: .036, c: ROSE, ...v.joues }, fen = robot ? [-.185, .185, -.21, .165] : FENETRE, nez = v.nez || 'rgba(140,60,50,.6)';
  const image = robot ? visage(p.cle, { fen, yeux: Y, sourcils: So, bouche: Bo, joues: Jo, fond: v.fond, dessus: v.dessus })
    : visageAnime(p.cle, { yeux: Y, sourcils: So, bouche: Bo, joues: Jo, fond: v.fond, dessus: v.dessus, encre: enc, nez, rides: p.age ? v.ride || 'rgba(130,60,55,.5)' : null,
      ombre: '#' + mixe(p.peau, C(0x5a2a40), .55).getHexString() });
  te.add(calque(cr, fen, image, { nom: 'visage', nz: .04, ec: .0025, eclat: .3 }));
  // bras : manche, avant-bras, main
  for (const s of [-1, 1]) {
    const L = s > 0 ? 'G' : 'D', br = G['bras' + L] = grp(to, 'bras' + L, [s * (.185 * E + .035 * b), .515, -.005]), av = G['av' + L] = grp(br, 'av' + L, [0, -.27, 0]),
      k = p.bras || 1, bouf = p.bouffant || 0, nue = p.courtes;
    lot('bras' + L, 'tissu', corps([[-s * .032, .042, 0, .042 * k, .052 * k, sh], [s * .002, -.012, 0, (.058 + bouf * .03) * k, (.063 + bouf * .03) * k, sh], [s * .012, -.09,
      0, (.059 + bouf * .06) * k,
      (.063 + bouf * .06) * k, sh], [0, -.2, 0,
      (.05 + bouf * .035) * k, (.052 + bouf * .035) * k, sh], [0, -.27, 0, .045 * k, .046 * k, sh]], { K: 16 }));
    lot('av' + L, 'tissu', corps(nue ? [[0, 0, 0, .043 * k, .044 * k, p.peau], [0, -.1, 0, .044 * k, .046 * k, p.peau], [0, -.27, 0, .028, .032, p.peau]] : [[0, 0, 0, .046 * k,
      .047 * k, sh], [0, -.12, 0, (.046 + (p.evase || 0) * .3) * k, (.047 + (p.evase || 0) * .4) * k, sh], [0, -.235, 0, .038 + (p.evase || 0), .042 + (p.evase || 0) * 1.5,
      sh]], { K: 16, bouts: nue || !p.evase ? .4 : 0, lis: !nue && p.evase && p.poignet ? (u, v) => [p.poignet, .5 + (v - .84) * 14] : null }), nue ? [tore(.049 * k, .014,
        [0, -.01, 0],
      p.poignet || sh, [PI / 2, 0, 0], D, 18), p.gants && corps([[0, -.19, 0, .041, .044, p.gants], [0, -.26, 0, .034, .038, p.gants]], { K: 14, pas: 2, bouts: .2 })]
      : [corps([[0, -.2, 0, .026, .03, p.gants || p.peau], [0, -.27, 0, .027, .032, p.gants || p.peau]], { K: 12 }), !p.evase && p.poignet
      && corps([[0, -.185, 0, .046, .05, p.poignet], [0, -.24, 0, .046, .05, p.poignet]], { K: 16, pas: 2, bouts: .15 })], main(s, p.gants || p.peau, p['prise' + L] ?? .35));
  }
  // jambes
  if (!p.sansJambes) for (const s of [-1, 1]) {
    const L = s > 0 ? 'G' : 'D', j = G['jambe' + L] = grp(z, 'jambe' + L, [s * (.088 + .05 * b), H, 0]), mo = G['mollet' + L] = grp(j, 'mollet' + L, [0, -.43 * J, 0]),
      w = 1 + (p.ample || 0), c = p.collants || p.bas, bo = p.bottes, cb = bo ? p.chaussures : p.bas2 || c;
    lot('jambe' + L, 'tissu', corps([[0, .04, 0, .092 + .04 * b, .1 + .05 * b, c], [0, -.12, .005, (.09 + .03 * b) * w, (.098 + .03 * b) * w, c], [0, -.32 * J - .02, .005,
      .068 * w * w, .074 * w * w, c], [0, -.43 * J, 0, .058 * w, .062 * w, c]], { K: 16 }));
    lot('mollet' + L, 'tissu', corps([[0, 0, 0, .058 * w, .062 * w, c], [0, -.13 * J, -.008, .062 * w * (p.ample ? 1.15 : 1), .068 * w * (p.ample ? 1.15 : 1), c], [0, -.3 * J,
      0, .05, .054, cb === c ? c : c], [0, -.4 * J - .03, 0, .044, .048, c]], { K: 16, pas: 6, lis: cb === c ? null : (u, v) => [cb, .5 + (v - .34) * 30] }),
      bo ? tore(.066 * w, .016, [0, -.14 * J, -.005],
      p.revers || mixe(p.chaussures, CREME, .2), [PI / 2, 0, 0], D, 20) : null);
    // la chaussure a son propre groupe, à la cheville, pour que le pied se pose et se déroule
    G['pied' + L] = grp(mo, 'pied' + L, [0, -.38 * J, 0]); lot('pied' + L, 'tissu', pied(s, -.06 * J - .054, p.chaussures, p.babouche ? .03 : 0));
    if (p.babouche) lot('pied' + L, 'tissu', meche([[0, -.42 * J - .035, .165], [0, -.41 * J - .035, .22], [0, -.36 * J - .035, .235], [0, -.33 * J - .035, .205]], .024,
      .02, p.chaussures, OR, { N: 8 }).rotateY(s * .15).translate(0, .38 * J, 0));
  }
  const groupe = (parent, nom, pos, rot) => G[nom] = grp(G[parent], nom, pos, rot); p.faire?.({ lot: (n, m, ...L) => lot(n, m, ...L), groupe, f, p, B, zv, H, te });
  // bassin du pantalon : une seule forme des hanches à l'entrejambe, avec sa ceinture
  if (!p.sansJambes && (!G.jupe || p.pantalon)) lot('bassin', 'tissu', corps([[0, .045, 0, .164 + .12 * b, .126 + .155 * b, p.bas], [0, -.01, 0, .177 + .1 * b,
    .125 + .14 * b, p.bas], [0, -.06, 0, .158 + .09 * b,
    .106 + .1 * b, p.bas], [0, -.1, 0, .1 + .05 * b, .08 + .05 * b, p.bas], [0, -.135, 0, .02, .04, p.bas]], { K: 26, pas: 3, bouts: .15,
    lis: (u, v) => [mixe(p.bas, EBENE, .3), .5 + (.13 - v) * 20] }));
  // objet tenu : à l'horizontale de l'avant-bras, l'axe y de l'objet pointe vers le haut
  for (const [n, l] of Object.entries(S)) { for (const k in l) l[k] = l[k].filter(Boolean); mailles(G[n], l); }
}
const enMain = [0, -.31, 0], DRESSE = [PI / 2, 0, 0];

// caractère de chacun : L longueur du pas, v vitesse (unités par seconde), St part du pas au sol, lev lever du pied, roulis, ecart des pieds, bras balancés, saut de joie, vif et gestes quand il parle
const CARACTERE = { sylvaria0: { gestes: ['offre', 'coeur', 'bat'] }, jazzara0: { L: 1.05, roulis: 1.6, gestes: ['large', 'coeur', 'offre'] },
  jazzara1: { roulis: 1.6, gestes: ['montre', 'bat', 'hausse'] }, volkaris0: { ecart: 1.25, gestes: ['bat', 'montre'] },
  volkaris1: { L: .95, v: .85, St: .66, lev: 1.1, roulis: 2.6, ecart: 1.5, amp: .017, saut: .4, vif: .7, gestes: ['bat', 'offre'] },
  nereide0: { roulis: 1.8, ecart: 1.2, gestes: ['montre', 'large', 'hausse'] }, solmara0: { gestes: ['offre', 'coeur'] }, solmara1: { gestes: ['large', 'montre', 'offre'] },
  neonys0: { L: .72, v: .8, St: .6, lev: .9, roulis: 1.8, amp: .012, raide: 1, saut: .5, cote: .42, gestes: ['bat', 'montre'] }, neonys1: { L: .85, bras: .5, gestes: ['hausse', 'bat', 'offre'] },
  noctaria0: { L: .7, v: .6, vif: .65, gestes: ['coeur', 'offre'] }, noctaria1: { gestes: ['coeur', 'offre', 'montre'] }, becarre: { gestes: ['montre', 'bat', 'offre'], vif: 1.15 } };
// gestes de la main : [avance, écarte, coude, vers l'intérieur], ajoutés à la pose ; toujours sous le menton
const GESTES = { offre: [-.38, .24, -.62, -.35], bat: [-.34, .1, -.8, .05], montre: [-.72, .5, -.12, -.1], coeur: [-.22, .02, -1.5, 1.05], hausse: [-.1, .3, -1.1, -.6], large: [-.42, .62, -.5, -.35] };
const melange = (a, b, k) => a + (b - a) * k, hasard = (i, g) => { const x = sin(i * 127.1 + g * 311.7) * 43758.5453; return x - floor(x); };
// suite de positions tenues puis quittées en douceur, entre -1 et 1 : regards, transferts de poids
const tenue = (t, T, g, d = .4) => { const x = t / T + g, i = floor(x), h = k => hasard(k, g) * 2 - 1; return melange(h(i - 1), h(i), lisse(0, d / T, x - i)); };
// du bout du pied [z, y, inclinaison] à la cheville [y, z]
const cheville = (al, [z, y, i]) => [y + .075 * max(0, sin(-i)) + al.hc * cos(i) + al.zb * sin(i), z + al.hc * sin(i) - al.zb * cos(i)];
// foulée propre au gabarit, préparée une fois : longueur du pas bornée par la robe, hauteur du bassin que les jambes peuvent tenir
function allure(p, n) {
  const id = (p.cle || '').slice(7), J = p.jambes, petit = p.taille < .8, jeune = p.taille < .9 && !p.age;
  const c = { L: p.age ? .8 : 1, v: p.age ? .8 : petit ? 1.2 : 1.1, St: p.age ? .66 : .6, lev: petit ? 1.25 : p.age ? .7 : 1, roulis: 1, ecart: 1, amp: .016, bras: 1, saut: p.age ? .25 : jeune ? 1.2 : .8,
    vif: p.age ? .85 : 1, raide: 0, cote: 0, gestes: jeune ? ['large', 'montre', 'bat', 'offre'] : ['offre', 'bat', 'coeur'], ...CARACTERE[id] };
  let jupe = null;
  if (n.jupe) { const b = new T.Box3; for (const o of n.jupe.children) if (o.isMesh) { o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox); }
    jupe = { bas: -b.min.y, prof: min(b.max.z, -b.min.z) }; }
  let L = 1.32 * J * c.L; if (jupe && jupe.bas > .5 * J) { L = min(L, (jupe.prof * 1.12 + .02) / (.52 * c.St)); c.lev *= .8; } const k = L / 1.45, f = min(1, pow(k, .8));
  const A = { L, St: c.St, zf: .04 + L * c.St * .5, fin: .72 * f, pose: -.24 * f,
    vol: [[.3, -.36 * k, .12 * c.lev * f, .8 * f], [.6, .1 * k, .075 * c.lev, .2 * f], [.85, .43 * k, .06 * c.lev, -.26 * f]] };
  const al = { ...c, A, L, jupe, la: .43 * J, lb: .38 * J, hc: .06 * J + .054, zb: .15, hx: .088 + .05 * p.gros, x: (.075 + .045 * p.gros) * c.ecart }; let y = 9;
  for (let u = 0; u < A.St * .92; u += .02) { const [Y, Z] = cheville(al, foulee(A, u)); y = min(y, Y + sqrt((.99 * (al.la + al.lb)) ** 2 - Z * Z) - c.amp * cos(4 * PI * (u - A.St / 2))); }
  al.y = min(p.hanche - .012, y); return al;
}

function animHumain(g, n, t, s, te) {
  const p = g.userData.def, al = p.al ??= allure(p, n), H = p.hanche, J = p.jambes, vole = p.vole || 0, dec = p.dec || 0, v = s.v, gen = v * (1 - vole), coup = max(0, s.a), arme = max(0, -s.a);
  // déplacement réel, lu sur la scène ; sur place (visionneuse), vitesse habituelle
  const e = g.matrixWorld.elements, ech = Math.hypot(e[0], e[1], e[2]) || 1, cap = Math.atan2(e[8], e[10]), w = g.userData.pas ??= { t, x: e[12], z: e[14], r: cap, ph: dec, v: 0, tour: 0, q: 1 };
  const dt = max(0, min(.1, t - w.t)); w.t = t;
  if (dt > 0) {
    let d = Math.hypot(e[12] - w.x, e[14] - w.z); if (d > 1.2) d = 0; const dr = Math.atan2(sin(cap - w.r), cos(cap - w.r)); w.x = e[12]; w.z = e[14]; w.r = cap;
    w.v += (d / dt - w.v) * (1 - exp(-dt * 14)); w.tour += (min(1, abs(dr) / dt * .6) - w.tour) * (1 - exp(-dt * 8)); const place = w.v < .05; if (place && s.m > .3) d = al.v * dt;
    w.q = max(.45, min(1.2, sqrt((place ? al.v : w.v) / al.v))); w.ph += (d / ech / (al.L * w.q) + (place ? w.tour * dt * 1.6 : 0)) * D; }
  const raide = al.raide, ph = w.ph, pivote = s.m < .5 ? w.tour * (1 - s.m) : 0, m = max(s.m, pivote) * (1 - v), c0 = cos(ph), sv = m * (1 - pivote), St = al.A.St, r = sin(t * 1.9 + dec), calme = (1 - m) * (1 - v) * (1 - s.e), sol = 1 - vole;
  // vie au repos : le poids passe d'une jambe à l'autre, le regard se pose ici puis là, ou sur la personne qui approche
  const poids = calme * sol * (raide ? 0 : tenue(t, p.age ? 7 : 5.2, dec, 1.1)), haut = tenue(t, 4.3, dec + 3, .35) * .07,
    vu = melange(tenue(t, 3.1, dec + 7, .32) * .42 * (1 - .75 * s.p), g.userData.regard ?? 0, g.userData.attention ?? 0);
  // joie : on plie les genoux, on saute, on se reçoit
  const saut = s.j * al.saut, f = (t * (1.35 + .1 * al.saut) + dec) % 1, air = lisse(.28, .3, f) * (1 - lisse(.84, .86, f)), u = max(0, min(1, (f - .29) / .56)),
    tasse = s.j * .09 * (f < .29 ? sin(PI * f / .29) : f > .85 ? .5 * sin(PI * (f - .85) / .15) : 0), avance = s.a * .3 - s.h * .26;
  n.tout.position.set(0, vole * (.14 + .05 * sin(t * 1.6) + .03 * sv * sin(t * 3.1)) + saut * 4 * u * (1 - u) * .13 - v * vole * .1, avance);
  n.tout.rotation.set(-s.h * .16 + s.a * .1 + vole * sv * .16, 0, s.c * sin(t * 40) * .01 + vole * sin(t * 1.3 + dec) * .03);
  // bassin : monte et descend de quelques centimètres, se porte au-dessus du pied d'appui
  const phA = ph - PI * St, bx = sol * (sv * .017 * al.roulis * cos(phA) + poids * .03), roul = sol * (sv * .022 * al.roulis * cos(phA) + poids * .045), lacet = -sol * sv * .09 * c0 * min(1, al.L), cible = {};
  let by = melange(H - .008 - .003 * (1 + r), al.y + al.amp * cos(2 * phA), m * sol) - tasse - s.c * .05 - coup * .07 - arme * .04 - s.h * .04;
  if (n.jambeG) for (const [L, k, o] of [['G', 1, 0], ['D', -1, .5]]) {
    const P = foulee(al.A, ph / D + o), av = (p.frappe || 'D') === L ? -1 : 1; P[0] *= w.q * (1 - pivote * .9); P[1] *= 1 - .3 * pivote;
    const [Y, Z] = cheville(al, P), z0 = (k * (dec % 2 > 1 ? -1 : 1) > 0 ? .035 : -.03) * (1 - raide), pend = air * saut;
    // au combat, les pieds restent plantés pendant que le corps recule puis se fend
    const zr = z0 + s.c * k * .1 + s.e * (av > 0 ? -avance * (1 - coup) + .16 * coup : -avance), yr = al.hc + s.e * (av > 0 ? .07 * sin(PI * min(1, coup)) : 0);
    const c = cible[L] = { x: k * melange(al.hx + .014 + s.c * .05 + s.j * .02, al.x, m), y: melange(yr, Y, m), z: melange(zr, Z, m), i: melange(pend * .55, P[2], m), dy: k * al.hx * sin(roul), dz: -k * al.hx * sin(lacet) };
    const X = c.x - k * al.hx - bx, Q = c.z - c.dz; by = min(by, c.y - c.dy + sqrt(max(.01, (.999 * (al.la + al.lb)) ** 2 - X * X - Q * Q)));
  }
  by = melange(by, H - .47 * J, gen); n.bassin.position.set(bx, by, 0); n.bassin.rotation.set(sv * .03 * sol, lacet, roul);
  // parole : un geste après l'autre, choisi selon le caractère
  const parle = s.p * (1 - v), xG = t * al.vif / 2.3 + dec, iG = floor(xG), env = parle * lisse(0, .22, xG - iG) * (1 - lisse(.7, .98, xG - iG)), nom = al.gestes[floor(hasard(iG, dec) * al.gestes.length)], GE = GESTES[nom],
    scande = sin(t * 5.2 * al.vif), crante = raide ? x => Math.round(x * 6) / 6 : x => x;
  n.torse.rotation.set((p.voute || 0) + r * .012 + gen * .32 + vole * v * .5 + s.c * .16 - s.h * .12 + coup * .14 - arme * .1 + sv * .035 * sol + tasse * 2 - saut * air * .1,
    -arme * .5 + coup * .3 + crante(vu * .28 * calme + parle * .07 * sin(t * 1.1 + dec)) - lacet * 2.1, -roul * 1.25 + r * .004 + s.j * sin(t * 4.2) * .05); n.torse.scale.y = 1 + r * .006;
  n.tete.rotation.set(-(p.voute || 0) * .7 + (p.penche || 0) + r * .014 + haut * calme + v * .5 - s.h * .28 + s.c * .12 - saut * air * .12 + parle * (.045 * scande * env + .05 * sin(t * 1.7 + dec)),
    crante(vu * .75 * (1 - v) * (1 - s.e)) + arme * .4 - coup * .25 + s.h * .3 - lacet * .9, -roul * .5 + calme * .05 * tenue(t, 6.1, dec + 11, .6) + v * .12 + parle * .06 * tenue(t, 1.9, dec + 5, .4));
  // le bras qui parle est le plus libre des deux ; celui qui tient un objet accompagne à peine
  const libre = L => p['pose' + L] === 'libre' || p['pose' + L] === 'hanche', autre = p.geste === 'D' ? 'G' : 'D', dit = p.geste === 'deux' || libre(p.geste) || !libre(autre) ? p.geste : autre,
    deux = dit === 'deux' || nom === 'large' || nom === 'hausse';
  for (const [L, k] of [['G', 1], ['D', -1]]) {
    const nomP = p['pose' + L], P = POSES[nomP], li = libre(L), fixe = nomP === 'libre' ? 1 : .2, ge = env * (dit === L ? 1 : deux ? .85 : 0) * (li ? 1 : nom === 'coeur' ? 0 : .3) * (p.joue ? .4 : 1), at = p.joue ? 0 : 1, bas = v * .85;
    const mi = (a, b) => a * (1 - bas) + b * bas, frappe = (p.frappe || 'D') === L || p.frappe === 'deux' ? 1 : .35, bal = sol * sv * fixe * al.bras * (raide ? .3 : .4) * c0 * k * min(1, al.L), porte = P[2] < -.9;
    const tend = at * frappe * coup, x0 = P[0] + (-1.25 - P[0]) * tend, x2 = P[2] + (-.2 - P[2]) * tend, z1 = nomP === 'hanche' ? melange(P[1], .16, ge) : P[1]; // à l'impact, le bras se tend vers la cible
    n['bras' + L].rotation.set(crante(mi(x0, .1) + ge * (GE[0] + .07 * scande)) + bal - at * frappe * arme * 1.9 - s.h * .4 - s.c * .3 - s.j * (porte ? .1 : 1.15 + .25 * sin(t * 7 + k)) + vole * sv * .35 + (li ? .03 : .012) * r, 0,
      k * (mi(z1 + (porte ? al.cote * -.3 : 0), .12) + r * .012 + ge * GE[1] + s.h * .4 + s.j * (porte ? .12 : .6)) - roul * .6);
    n['av' + L].rotation.set(mi(x2, -.2) + ge * (GE[2] + .16 * scande) - at * frappe * arme * .5 - sv * fixe * .22 + min(0, bal) * .4 - s.j * (porte ? 0 : .35), -k * mi(P[3] - (porte ? al.cote * 1.3 : 0), .1) * (1 - tend) - k * ge * GE[3],
      -k * P[4] * (1 - bas) * (1 - s.e) * (1 - ge));
  }
  // jambes : la cheville suit la foulée, la cuisse et le genou en découlent
  const Q = [], B = al.jupe, { la, lb } = al;
  if (n.jambeG) for (const [L, k] of [['G', 1], ['D', -1]]) {
    const c = cible[L], X = c.x - k * al.hx - bx, Y = c.y - by - c.dy, Z = c.z - c.dz, l = min((la + lb) * .9995, max(.2, Math.hypot(X, Y, Z))), pli = Math.acos(max(-1, min(1, (l * l - la * la - lb * lb) / (2 * la * lb)))),
      y1 = la + lb * cos(pli), ga = Math.asin(max(-.5, min(.5, X / y1))), a = melange(Math.atan2(-Z, -Y) - Math.atan2(lb * sin(pli), y1 * cos(ga)), -.12, gen), b = melange(pli, 1.68, gen);
    n['jambe' + L].position.set(bx + k * al.hx, by + c.dy, c.dz); n['jambe' + L].rotation.set(a, 0, melange(ga, k * .13, gen)); n['mollet' + L].rotation.x = b;
    if (n['pied' + L]) n['pied' + L].rotation.x = melange(c.i - a - b, 1.2, gen);
    if (B) { const zk = -la * sin(a), yk = la * cos(a), za = zk - lb * sin(a + b), ya = yk + lb * cos(a + b); // cuisse, genou, tibia : [profondeur sous la taille, avancée], tant que la jupe les couvre
      for (const [y, z] of [[yk * .55, zk * .55], [yk, zk], [(yk + ya) / 2, (zk + za) / 2], [ya, za]]) if (y < B.bas * 1.02) Q.push([y, z]); else { const [y0, z0] = Q.length && Q[Q.length - 1][2] === L ? Q[Q.length - 1] : [0, 0]; Q.push([B.bas, z0 + (z - z0) * (B.bas - y0) / (y - y0), L]); break; }
      for (const q of Q) q[2] = L; }
  }
  // la jupe s'ouvre juste assez pour contenir la foulée, et traîne derrière le mouvement
  if (n.jupe) {
    let hi = 0, lo = 0, ouvre = 1; const pas = (1 - gen * gen) * min(1, m * 1.6 + s.e + s.c + gen * 3); for (const [y, z] of Q) { hi = max(hi, z / max(.2, y)); lo = min(lo, z / max(.2, y)); }
    const pente = Q.length ? (hi + lo) / 2 * (1 - gen * gen) : 0; for (const [y, z] of Q) ouvre = max(ouvre, 1 + pas * ((abs(z - pente * y) + .1) / (.13 + (B.prof - .13) * pow(min(1, y / B.bas), .8)) - 1));
    n.jupe.scale.set(1 + gen * .28 + (ouvre - 1) * .15, 1 - gen * (p.jupeBas || .5), melange(ouvre, 1.35, gen * gen));
    n.jupe.rotation.set(-Math.atan(max(-.4, min(.4, pente))) + vole * (sv * .3 + .05 * sin(t * 1.6 - 1)) - s.a * .08, sv * sol * .05 * sin(ph - .6), sol * sv * .035 * cos(phA - .7) - poids * .035);
  }
  p.bouge?.(n, t, s, te);
}

// ---------------------------------------------------------------- les quatorze habitants
const HABITANTS = {
  // Mamie Bourdon, apicultrice : écharpe rayée, pot de miel, abeilles familières
  sylvaria0: { peau: C(0xf2c19c), haut: C(0x6f9a5c), bas: C(0x6b4a3a), chaussures: CUIRF, courtes: 1, age: 1, poseG: 'porte', poseD: 'tient', prisD: 1, priseG: .8, priseD: 1,
    geste: 'G', forme: { joue: .5, machoire: .3 }, dec: 1, bouge(n, t, s) { n.abeilles.rotation.y = t * .9; n.abeilles.position.y = .22 + .04 * sin(t * 3.1); },
    visage: { yeux: { iris: ['#3a5a32', '#8fc06a'], cils: 2, h: .046 }, sourcils: { c: '#7a5a48', e: .008 }, bouche: { sourire: .6 } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xe6dde4), c1 = C(0xbfb0c4), h = [calotte(f, bordCheveux(.5, .12, -.5), .028, { coul: (a, v) => mixe(c, c1, abs(a) > .9 && abs(a) < 1.7 ? v : .1) }),
        tirees(f, c, [PI, .72]), boule([.1, .09, .1], [0, .24, -.12], c), tore(.07, .03, [0, .25, -.12], c1, [1.1, 0, 0], D, 20), [-1,
        1].map(s => mecheT(f, [[s * .05, .78, .03], [s * .55, .55, .04], [s * 1.15, .2, .025], [s * 1.4, -.25, .02]], .06, c, c1)), cyl(.009, .009, .24, [.03, .27, -.1],
        C(0xf2b632), [.4, 0, 1.1], 8)]; lot('tete', 'tissu', h); lot('tete', 'metal', lunettes(f, .052, OR));
      lot('torse', 'tissu', grille(20, 14, (u, v) => { const a = (u - .5) * 2.1, y = .46 - v * .5;
        return [sin(a) * (.2 + .02 * v) * (.72 + .28 * lisse(0, .5, v)), y, cos(a) * (zv(y) + .022)]; }, { coul: C(0xc98a4a), ferme: false }), [-1,
        1].map(s => fil([[s * .1, .46, .14], [s * .1, .6, .06], [s * .05, .62, -.08]], .012, CUIR, 10)), boite([.13, .07, .02], .008, [.02, .1, zv(.1) + .03], CUIR));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.62, .175, .29, C(0x8a5140), C(0x6e3d38), { lis: galon([.93], C(0xe8b860), .025) }), tablier(.62, .175, .29, {},
        C(0xc98a4a), { lis: galon([.95], CUIR, .03) }), ceinture(.183, .018, .03, CUIR, .86));
      const M = C(0xf2a51e), pot = groupe('avG', 'objet', [-.02, -.33, .0], DRESSE);
        lot('objet', 'tissu', corps([[0, -.03, 0, .075, .075, M], [0, .06, 0, .095, .095, M], [0, .14, 0, .07, .07, M]], { K: 22, bouts: .1,
        lis: (u, v) => [CREME, .5 + (.13 - abs(v - .5)) * 14] }), corps([[0, .15, 0, .085, .085, C(0xd8483c)], [0, .18, 0, .08, .08, C(0xd8483c)]], { K: 20 }), tore(.078, .008,
        [0, .14, 0], CREME, DRESSE, D, 20));
      groupe('avD', 'outil', enMain, DRESSE); lot('outil', 'tissu', cyl(.01, .01, .2, [0, .03, 0], BOIS, null, 8), [0, 1, 2,
        3].map(k => boule([.034 - abs(k - 1.5) * .006, .011, .034 - abs(k - 1.5) * .006], [0, .14 + k * .021, 0], BOISC, null, 12)));
      lot('torse', 'tissu', corps([[0, .56, .0, .1, .1, M], [0, .66, .012, .095, .09, M]], { K: 24, lis: rayures(9, EBENE, .22) }),
        meche([[.07, .6, .08], [.1, .45, .19], [.09, .24, .21]], .055, .016, M, M, { profil: () => 1, lis: (u, v) => [EBENE, .5 + (.2 - abs((v * 5) % 1 - .5)) * 8], N: 24 }));
      groupe('tete', 'abeilles', [0, .22, 0]); lot('abeilles', 'tissu', [0, 1,
        2].map(k => { const a = k * 2.1 + .5, x = sin(a) * .42, z = cos(a) * .42, y = [.06, -.08, .14][k];
        return [boule([.036, .032, .048], [x, y, z], (X, Y, Z) => abs((Z * 1.6 + 5) % 1 - .5) < .22 ? EBENE : M, [0, a + PI / 2, 0], 14), [-1,
        1].map(q => boule([.032, .006, .018], [x + sin(a) * q * .026, y + .042, z + cos(a) * q * .026], C(0xeaf6ff), [0, a, q * .5], 8))]; }));
    } },
  // Sergent Croche : képi, moustache en guidon, carnet de suspects
  jazzara1: { peau: C(0xf6c4a4), haut: C(0x34508c), bas: C(0x2a3c70), gros: .85, taille: .97, chaussures: C(0x2a2030), poseG: 'porte', poseD: 'tient', priseG: .3, priseD: 1,
    geste: 'G', poignet: C(0xd8483c), forme: { joue: 1, machoire: .12, nez: 1.35 }, dec: 2.2,
    visage: { yeux: { iris: ['#2a4a7a', '#7ab6e6'], h: .044, l: .038 }, sourcils: { c: '#a8552a', e: .014, y: .07 }, bouche: { y: -.146, l: .04 }, joues: { r: .046,
      c: '#ff6f66' } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xc8662e), c1 = C(0x8f3f22); lot('tete', 'tissu', nuque(f, c, -0.4), calotte(f, bordCheveux(.6, .05, -.4), .022, { coul: c }), moustache(f, c, .115, .032, -.03), [-1,
        1].map(s => mecheT(f, [[s * 1.3, .2, .02], [s * 1.45, -.1, .03], [s * 1.4, -.38, .02]], .04, c, c1)));
      const B0 = C(0x34508c), RG = C(0xd8483c); lot('tete', 'tissu',
        corps([[0, .1, -.01, .222, .226, RG], [0, .17, -.01, .218, .222, RG], [0, .28, -.02, .2, .2, B0], [0, .3, -.02, .185, .185, B0]], { K: 32, bouts: .1,
        lis: (u, v) => [v > .8 ? OR : B0, v > .8 ? .5 + (.05 - abs(v - .86)) * 20 : .5 + (v - .34) * 26] }), grille(22, 4,
        (u, v) => { const a = (u - .5) * 2.1, R = .22 + .11 * v * cos(a * .75); return [sin(a) * R, .115 - .045 * v, cos(a) * R]; }, { coul: EBENE, ferme: false }));
        lot('tete', 'metal', plaque(etoile(5, .045, .02), .01, OR, [0, .21, .2], [-.08, 0, 0]));
      lot('torse', 'tissu', corps([[0, .55, 0, .1, .095, RG], [0, .63, .0, .09, .088, RG]], { K: 24 }), [-1,
        1].map(q => corps([[q * .08, .592, 0, .02, .035, OR], [q * .2, .562, 0, .022, .05, OR]], { K: 12, ref: [0, 1, 0] })));
        for (const [L, q] of [['G', 1], ['D', -1]]) lot('bras' + L, 'tissu', boule([.075, .02, .078], [q * .012, .052, 0], OR, [0, 0, -q * .3], 18), Array.from({ length: 9 },
        (_, m) => { const a = (m - 4) * .36; return cyl(.012, .009, .05, [q * (.012 + .072 * cos(a)), .012, sin(a) * .076], C(0xffd070), null, 6); }));
        lot('torse', 'metal', [-1, 1].map(q => boutons(4, .44, .1, y => zv(y) + .008, OR).map(b => b.translate(q * .055, 0, -.004))),
        fil([[.17, .5, .1], [.12, .36, .24], [.02, .42, .2]], .007, OR, 14));
      lot('bassin', 'tissu', jupe(.17, .27, .315, B0, C(0x2a3c70), { prof: .95, amp: .02, y: 0, onde: 0, lis: galon([.93], RG, .06) }), ceinture(.275, .026, .015, CUIR, .95,
        .02)); lot('bassin', 'metal', boite([.09, .07, .02], .01, [0, .015, .31], OR));
        for (const [L, q] of [['G', 1], ['D', -1]]) { const ga = (n, P) => lot(n, 'tissu', meche(P.map(([x, y]) => [q * x, y, 0]), .016, .008, RG, RG, { dehors: [q, 0, .01],
          profil: () => 1, N: 14 })); ga('jambe' + L, [[.125, 0], [.117, -.12], [.078, -.35], [.063, -.455]]); ga('mollet' + L, [[.062, .01], [.066, -.13], [.054, -.3],
            [.047, -.44]]); }
      groupe('avG', 'carnet', [-.03, -.33, .03], DRESSE); lot('carnet', 'tissu', boite([.15, .02, .2], .006, null, RG, [.5, 0, 0]), boite([.135, .02, .18], .004,
        [0, .014, .006], CREME, [.5, 0, 0]), [0, 1, 2, 3].map(q => boite([.1, .004, .007], .001, [0, .045 - q * .017, -.03 + q * .031], C(0x5a5a8a), [.5, 0, 0])));
        groupe('avD', 'objet', enMain, DRESSE); lot('objet', 'tissu', cyl(.011, .011, .16, [0, .03, 0], C(0xf2c832), null, 8), cone(.011, .03, [0, -.065, 0], EBENE, [PI, 0, 0],
        8));
    } },
  // contrebassiste de rue : casquette, longues tresses, sourire tranquille
  passant0: { peau: C(0x8a5238), haut: C(0xf4e6cf), bas: C(0x4a3f78), chaussures: C(0x3a2238), taille: 1.04, epaules: 1.05, courtes: 1, poseG: 'archet', poseD: 'bas',
    priseG: .8, geste: 'D', jambes: 1.05, forme: { machoire: .22, menton: .6, nez: 1.2 }, dec: .4,
    visage: { yeux: { iris: ['#2e1a12', '#8a5230'], h: .042, lourd: .7, cils: 1 }, sourcils: { c: '#24141a', e: .012 }, bouche: { encre: '#4a1c24', sourire: .7 },
      joues: { c: '#b04a38' }, nez: 'rgba(60,20,20,.6)' },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0x2c1a26), c1 = C(0x5a3444); lot('tete', 'tissu', calotte(f, bordCheveux(.6, .1, -.3), .03, { coul: c }), Array.from({ length: 13 },
        (_, i) => { const a = 1.25 + i / 12 * (D - 2.5), L = .2 + .06 * (i % 3);
        return corps([...surCrane(f, [[a, .35, .02], [a, -.1, .045]]), surCrane(f, [[a, -.4, .06]])[0]].concat([[sin(a) * .26, -.1 - L, cos(a) * .24 - .02]]).map((q,
        k) => [...q, .024, .024, k > 2 ? c1 : c]), { K: 8, pas: 3, lis: (u, v) => [OR, .5 + (.04 - abs(v - .86)) * 20] }); }), barbe(f, c, c, { l: .03, n: 5, w: .03 }));
      const v0 = C(0x2f8f8a); lot('tete', 'tissu', corps([[0, .1, .0, .225, .23, v0], [0, .17, .01, .24, .255, v0], [0, .235, .03, .16, .19, v0], [0, .25, .03, .04, .05, v0]],
        { K: 30, lis: (u, v) => [C(0x1f5f66), .5 + (.13 - v) * 9] }), grille(20, 4,
        (u, v) => { const a = (u - .5) * 2.2, R = .22 + .11 * v * cos(a * .7); return [sin(a) * R, .12 - .03 * v, cos(a) * R + .01]; }, { coul: C(0x1f5f66), ferme: false }));
      lot('torse', 'tissu', gilet(B, C(0x7a3a5e), { ouvre: .42, lis: (u, v) => [OR, .5 + (.012 - min(u, 1 - u)) * 40] }), [-1,
        1].map(s => meche([[0, .62, .085], [s * .04, .625, .1], [s * .07, .61, .1]], .035, .02, C(0xd84a3c), C(0xd84a3c), { profil: t => .3 + t * .7 })),
        boule([.02, .02, .015], [0, .62, .1], C(0xb83030)));
      groupe('tout', 'basse', [.46, .16, .34], [-.1, -.35, -.1]); const k = violon(1.0, C(0xb5582a), EBENE, { ep: .2 });
        lot('basse', 'tissu', k, cyl(.012, .012, .2, [0, -.08, .1], ARGENT, null, 8), [-1.5, -.5, .5,
        1.5].map(i => fil([[i * .012, 1.62, .28], [i * .022, .37, .31], [i * .018, .2, .245]], .0035, CREME, 6)));
    }, bouge(n, t, s) { n.basse.rotation.z = -.1 + .02 * sin(t * 1.9) + s.v * -.12 + s.a * .1; n.avD.rotation.x += sin(t * 5.2) * .12 * (1 - s.v) * (1 - s.p); } },
  // Nine Quinquet, tenancière de La Contrebande : coiffe de boucles, robe émeraude à franges, plateau
  jazzara0: { peau: C(0x9c5f40), haut: C(0x1f8a6e), bas: C(0x1f8a6e), chaussures: C(0xe8b03c), poseG: 'hanche', poseD: 'tient', priseD: .1, geste: 'D', courtes: 1,
    manche: C(0x9c5f40), gros: .22, poignet: OR, forme: { joue: .7, machoire: .28, nez: 1.05 }, dec: 3,
    visage: { yeux: { iris: ['#3a1c10', '#b06a2a'], cils: 3, h: .048, l: .044, penche: .16, lourd: .35 }, sourcils: { c: '#2a1420', e: .008, penche: .16, y: .074 },
      bouche: { encre: '#8a1c3a', dedans: '#a02040', ep: .009, l: .044, sourire: .7 }, joues: { c: '#c8503c' }, dessus: (x, e) => { x.fillStyle = '#3a1420'; x.beginPath();
      x.arc(.066, -.112, .0045, 0, 7); x.fill(); x.fillStyle = 'rgba(80,200,170,.35)'; if (![1, 4, 6, 7].includes(e)) for (const s of [-1, 1]) { x.beginPath();
      x.ellipse(s * .082, .046, .036, .011, s * .15, 0, 7); x.fill(); } } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0x3a1c28), c1 = C(0x6a3040); lot('tete', 'tissu', calotte(f, bordCheveux(.55, .1, -.5), .04, { coul: c }), boucles(f, c, c1,
        { n: 120, r: .085, ep: .1, front: .42, tempe: -.1, y0: -.55 }), Array.from({ length: 7 },
        (_, i) => { const a = i / 7 * D; return meche([[-.19, .15, .15], [-.19 + cos(a) * .05, .15 + sin(a) * .05, .185], [-.19 + cos(a) * .1, .15 + sin(a) * .1, .175]], .034,
        .012, C(0xffb03c), C(0xffe08a), { N: 6 }); }), boule(.03, [-.19, .15, .19], C(0xd8483c)));
        lot('tete', 'metal', [-1, 1].map(s => [tore(.036, .007, [s * .222, -.105, .01], OR, [0, .5, 0], D, 20), boule(.014, [s * .222, -.15, .01], OR)]));
      lot('torse', 'tissu', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = -2.5 + i / 11 * 5, x = sin(a), z = cos(a);
        return boule([.075, .06, .07], [x * .2, .53 - .05 * z, z * .13], i % 2 ? C(0xb04a9a) : C(0xd873b4), null, 12); }), [.4, .29,
        .18].map(y => { const [w, z] = B(y); return ceinture(w + .003, .009, y, OR, (z + .004) / w); })); 
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.8, .188, .33, C(0x1f8a6e), C(0x125a58),
        { lis: (u, v) => { const q = (v * 4) % 1, k = abs((u * 26) % 1 - .5);
        return [OR, v < .1 ? 0 : max(.5 + (.07 - abs(q - .1)) * 14, q > .1 && q < .55 ? .5 + (.13 - k) * 6 : 0)]; }, amp: .05, K: 156, N: 40 }));
      groupe('avD', 'objet', [0, -.33, .035], DRESSE); lot('objet', 'metal', cyl(.17, .18, .018, [0, 0, 0], OR, null, 30));
        lot('objet', 'tissu', [[.05, .05, C(0xd8483c)], [-.07, .02, C(0x5fc0c8)], [.0, -.08, C(0xf2a03c)]].map(([x, z, q]) => [cyl(.03, .042, .085, [x, .055, z], q, null, 14),
        boule(.016, [x + .02, .11, z], C(0xffe08a), null, 8)]));
    } },
  // Berta Larsen, forgeronne : carrure, tresse rousse, lunettes de forge, casque antibruit, marteau
  volkaris0: { peau: C(0xd99468), haut: C(0x4a4458), bas: C(0x6a4a42), chaussures: C(0x3a2a30), bottes: 1, courtes: 1, bras: 1.38, epaules: 1.22, gants: C(0xb5602e),
    taille: 1.03, poseG: 'hanche', poseD: 'tient', priseD: 1, priseG: .8, geste: 'D', forme: { machoire: .18, menton: .6, joue: .4 }, dec: 1.7,
    visage: { yeux: { iris: ['#7a3a10', '#f0a030'], cils: 1, h: .045 }, sourcils: { c: '#a8371e', e: .014, penche: .02 }, bouche: { sourire: .75, l: .05 },
      dessus: x => { taches('rgba(160,70,40,.75)')(x); x.fillStyle = 'rgba(60,40,50,.45)'; x.beginPath(); x.ellipse(-.115, -.105, .024, .009, .5, 0, 7); x.fill(); } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0xd8502a), c1 = C(0x9a2c22); lot('tete', 'tissu', calotte(f, bordCheveux(.52, .1, -.55), .03, { coul: (a, v) => mixe(c, c1, v * .6) }), [[-.1, .4],
        [.35, .55], [-.5, .35]].map(([a, d], i) => mecheT(f, [[a, .85, .03], [a + d * .5, .6, .06], [a + d * 1.2, .34, .04], [a + d * 1.9, .12, .02]], .055, c, c1)), [-1,
        1].map(s => mecheT(f, [[s * 1.1, .4, .03], [s * 1.3, .0, .035], [s * 1.25, -.35, .03]], .035, c, c1)),
        tirees(f, c, [PI, -.02], { bas: -.5, tempe: -.1, n: 12, e: .044 }), tirees(f, c, [PI, .1], { bas: .8, tempe: .5, de: 1.7, n: 7, e: .044, l: .075 }), tresse([[0, -.02,
          -.24], [.04, -.16, -.3], [.12, -.3, -.24], [.2, -.42, -.02], [.21, -.52, .12]], .062, c, c1, 10));
      lot('tete', 'tissu', [-1, 1].map(s => cyl(.058, .05, .05, [s * .245, -.02, -.01], C(0xf2c832), [0, 0, -s * PI / 2], 20)), tore(.222, .016, [0, .1, -.005], CUIRF,
        [PI / 2 - .12, 0, 0], D, 36)); lot('tete', 'metal', [-1, 1].map(s => [tore(.05, .016, [s * .062, .125, .2], OR, [-.35, s * .28, 0], D, 24)]));
        lot('tete', 'tissu', [-1, 1].map(s => boule([.046, .046, .018], [s * .062, .125, .2], C(0x4fd0c8), [-.35, s * .28, 0], 16)));
      lot('torse', 'tissu', grille(24, 14, (u, v) => { const a = (u - .5) * 2.4, y = .47 - v * .5;
        return [sin(a) * .215 * (.7 + .3 * lisse(0, .45, v)), y, cos(a) * (zv(y) + .025)]; }, { coul: C(0xa8683a), ferme: false,
        lis: (u, v) => [CUIRF, .5 + (.03 - min(u, 1 - u, v)) * 30] }), [-1, 1].map(s => bretelle(B, s, CUIRF, .016, .45, .06, { x: .11, dos: -.07, e: .012 })),
        corps([[0, .56, 0, .085, .08, C(0xd8483c)], [0, .64, .005, .08, .078, C(0xd8483c)]], { K: 18 }), meche([[.03, .6, .08], [.06, .52, .15], [.05, .42, .19]], .05, .015,
        C(0xd8483c), C(0xf2a03c)));
      lot('bassin', 'tissu', grille(24, 10, (u, v) => { const a = (u - .5) * 2.7, R = .19 + .05 * v; return [sin(a) * R, .02 - v * .5, cos(a) * R * (.74 + .1 * v) + .022]; },
        { coul: C(0xa8683a), ferme: false, lis: (u, v) => [CUIRF, .5 + (.03 - min(u, 1 - u, 1 - v)) * 30], onde: (u, v) => v * v * .15 }), ceinture(.186, .02, .02, CUIRF,
          .84, .022)); lot('bassin', 'metal', boite([.08, .06, .02], .01, [0, .02, .2], OR), [cyl(.012, .012, .2, [.2, -.08, .06], ARGENT, [0, 0, .2], 8),
        tore(.03, .009, [.18, .03, .06], ARGENT)]);
      groupe('avD', 'objet', enMain, [PI / 2, 0, .45]); lot('objet', 'tissu', cyl(.019, .022, .56, [0, .05, 0], BOIS, null, 12));
        lot('objet', 'metal', boite([.13, .13, .26], .025, [0, .34, 0], C(0x8a90a8)), tore(.05, .014, [0, .25, 0], OR, [PI / 2, 0, 0], D, 20));
    } },
  // batteur à la retraite : bandana, queue de cheval blanche, gilet à badges
  passant1: { peau: C(0xe8b08c), haut: C(0x2f2c3e), bas: C(0x5a6a8a), chaussures: C(0x2c2430), bottes: 1, courtes: 1, age: 1, voute: .13, poseG: 'epaule', poseD: 'tient',
    priseG: 1, priseD: 1, geste: 'D', epaules: .98, forme: { machoire: .3, nez: 1.5, menton: .5, joue: .1, long: 1.05 }, dec: 4.4, motif: (u, v) => [C(0xe85a3a),
    .5 + (.05 - abs(abs(v - .56) + abs(u - .25) * 1.1 - .04)) * 14],
    visage: { yeux: { iris: ['#3a4a6a', '#8fb0d8'], h: .038, l: .037, cils: 0, lourd: .5 }, sourcils: { c: '#e8e2ea', e: .017, y: .066 }, bouche: { y: -.136, sourire: .55 } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0xf0ecf4), c1 = C(0xc3bcd4); lot('tete', 'tissu', nuque(f, c, -0.5), calotte(f, a => abs(a) < 1.1 ? .5 : bordCheveux(.5, .05, -.5)(a), .02, { coul: c }), calotte(f,
        a => .42 + .03 * cos(a), .036, { coul: C(0xd8402f), lis: (a, v) => [CREME, .5 + (.2 - Math.hypot(((a * 3) % 1 + 1) % 1 - .5, (v * 4) % 1 - .5)) * 6] }), [-1,
        1].map(s => meche([[s * .02, .1, -.24], [s * .09, .02, -.32], [s * .11, -.1, -.33]], .045, .014, C(0xd8402f), C(0xa82a28))),
        corps([[0, .02, -.22, .06, .05, c], [0, -.1, -.3, .075, .06, c], [0, -.3, -.3, .06, .05, c1], [0, -.46, -.27, .01, .01, c1]], { K: 12 }), barbe(f, c, c1,
        { l: .11, n: 9, w: .05 }), moustache(f, c, .085, .03, .03));
      lot('tete', 'metal', tore(.03, .006, [.217, -.085, .005], OR, [0, .5, 0], D, 18)); const G0 = C(0x6a3430);
      lot('torse', 'tissu', gilet(B, G0, { ouvre: .7, e: .024, lis: (u, v) => [C(0xe0b070), .5 + (.014 - min(u, 1 - u, (1 - v) * .5)) * 40] }));
        lot('torse', 'metal', [[.14, .42, OR], [.155, .34, ARGENT], [-.14, .4, C(0x4fd0c8)], [-.155, .3, C(0xff8a5a)]].map(([x, y, q]) => boule([.022, .022, .01],
        [x, y, zv(y) * sqrt(max(.1, 1 - pow(x / .23, 2))) + .035], q, [0, x * 4, 0], 12)));
      lot('bassin', 'tissu', ceinture(.172, .02, .02, CUIRF)); lot('bassin', 'metal', boite([.08, .055, .02], .01, [0, .02, .135], ARGENT));
        for (const L of ['G', 'D']) { groupe('av' + L, 'objet' + L, enMain, DRESSE);
        lot('objet' + L, 'tissu', cyl(.012, .009, .44, [0, .13, 0], BOISC, null, 10), boule([.017, .026, .017], [0, .36, 0], CREME, null, 10));
        lot('av' + L, 'tissu', corps([[0, -.19, 0, .036, .038, C(0xd8402f)], [0, -.245, 0, .034, .038, C(0xd8402f)]], { K: 14 })); }
    }, bouge(n, t, s) { n.avD.rotation.x += pow(max(0, sin(t * PI * 2)), 6) * .35 * (1 - s.v) * (1 - s.e); } },
  // Capitaine Soupir : scaphandre corail, casquette de marine, barbe d'écume, casque de laiton sous le bras
  nereide0: { peau: C(0xb87850), haut: C(0xf07a5c), bas: C(0xe0604c), chaussures: C(0x2f7f8f), bottes: 1, poseG: 'porte', poseD: 'libre', priseG: .2, geste: 'D', age: 1,
    ample: .12, gants: C(0x2f7f8f), poignet: C(0x2f7f8f), forme: { joue: .3, machoire: .22, nez: 1.4, menton: .4 }, dec: 2.7, motif: galon([.34], CREME, .02),
    visage: { yeux: { iris: ['#17525c', '#6fd0d8'], cils: 0, h: .042, l: .039, lourd: .55 }, sourcils: { c: '#f2f0f6', e: .015, penche: -.18, y: .066 }, bouche: { y: -.138,
      l: .036, sourire: .5 }, joues: { c: '#d8604a' }, nez: 'rgba(100,40,30,.6)' },
    faire({ lot, groupe, f, p }) {
      const c = C(0xf6f3fa), c1 = C(0xc3cfe0), B0 = C(0x2a4a6a);
        lot('tete', 'tissu', nuque(f, c, -0.5), calotte(f, bordCheveux(.6, .05, -.5), .024, { coul: c }), barbe(f, c, c1, { l: .07, n: 13, w: .05 }), moustache(f, c, .085, .03, .02),
        corps([[0, .1, 0, .222, .226, B0], [0, .16, 0, .22, .225, B0], [0, .2, -.01, .285, .285, CREME], [0, .26, -.01, .24, .24, CREME], [0, .275, -.01, .1, .1, CREME]],
        { K: 34, bouts: .1 }), grille(22, 4, (u, v) => { const a = (u - .5) * 2, R = .22 + .1 * v * cos(a * .75); return [sin(a) * R, .12 - .05 * v, cos(a) * R]; },
        { coul: EBENE, ferme: false })); lot('tete', 'metal', tore(.226, .008, [0, .125, 0], OR, DRESSE, D, 40), tore(.026, .007, [0, .185, .237], OR, null, D, 16), cyl(.006,
        .006, .07, [0, .185, .24], OR, null, 6));
      lot('torse', 'metal', tore(.135, .035, [0, .58, 0], OR, [PI / 2 + .1, 0, 0], D, 32), Array.from({ length: 6 },
        (_, i) => boule(.018, [sin(i + .3) * .15, .61, cos(i + .3) * .15], CREME, null, 8)));
        lot('torse', 'tissu', [-1, 1].map(s => corps([[s * .085, .06, -.16, .06, .06, C(0x2f7f8f)], [s * .085, .42, -.18, .06, .06, C(0x2f7f8f)]], { K: 16,
        lis: (u, v) => [OR, .5 + (.05 - abs(v - .72)) * 20] })), ceinture(.165, .02, .04, C(0x2f7f8f)));
      for (const L of ['G', 'D']) lot('pied' + L, 'tissu', meche([[0, -.475, .1], [0, -.475, .22], [0, -.495, .33]], .1, .014, C(0x2f7f8f), C(0x5fc0b8), { dehors: [0, 1, 0],
        profil: t => .55 + .45 * t }).translate(0, .38 * p.jambes, 0));
      groupe('avG', 'objet', [.03, -.3, .0], [PI / 2, 0, 0]); lot('objet', 'metal', boule([.17, .17, .17], [.02, .13, .02], OR, null, 28), tore(.13, .024, [.02, -.02, .02],
        C(0xc98a30), [PI / 2, 0, 0], D, 28), tore(.085, .02, [.02, .14, .175], C(0xc98a30), null, D, 24), [-1,
        1].map(s => tore(.055, .015, [.02 + s * .165, .14, .03], C(0xc98a30), [0, PI / 2, 0], D, 18)));
        lot('objet', 'tissu', boule([.078, .078, .02], [.02, .14, .175], C(0x9fe8ee), null, 20));
    } },
  // accordeur de perles : vieux sage à longue moustache, chapeau coquillage
  passant2: { peau: C(0xf0c8a0), haut: C(0x8fd0c8), bas: C(0x5fa8b0), age: 1, taille: .9, voute: .1, evase: .055, poseG: 'croise', poseD: 'tient', priseD: 1, geste: 'D',
    chaussures: C(0x3f6a86), poignet: CREME, forme: { machoire: .3, joue: .35, nez: .95, long: 1.02 }, dec: 5,
    visage: { yeux: { iris: ['#2a2430', '#6a5a70'], h: .032, l: .042, cils: 0, penche: .1, lourd: .6 }, sourcils: { c: '#f4f0f6', e: .013, l: .042, penche: -.12, y: .06 },
      bouche: { l: .036, sourire: .55, y: -.138 } },
    faire({ lot, groupe, f }) {
      const c = C(0xf4f0f8), c1 = C(0xbfc8dc); lot('tete', 'tissu', nuque(f, c, -0.5), calotte(f, bordCheveux(.62, .1, -.5), .02, { coul: c }), [-1,
        1].map(s => meche([[0, -.09, .222], [s * .06, -.1, .21], [s * .12, -.17, .2], [s * .13, -.32, .19], [s * .16, -.42, .2]], .02, .012, c, c1, { N: 14 })),
        meche([[0, -.2, .19], [0, -.32, .21], [.01, -.46, .19]], .04, .02, c, c1),
        corps([[0, -.02, -.2, .05, .04, c], [0, -.3, -.22, .06, .03, c1], [0, -.55, -.2, .01, .01, c1]], { K: 10 }));
      // coquille Saint-Jacques en guise de chapeau
      lot('tete', 'tissu', grille(64, 12, (u, v) => { const a = u * D, k = 1 + .06 * v * cos(a * 14), R = .33 * pow(v, .75) * k;
        return [sin(a) * R, .29 - .19 * v * v + .012 * v * cos(a * 14), cos(a) * R]; }, { coul: (u, v) => mixe(C(0xffe6dc), C(0xf29a94), v),
        lis: galon([.6, .85], CREME, .025) })); lot('tete', 'metal', boule(.04, [0, .32, 0], C(0xfff4ec), null, 14)); 
      const per = (n, r, R, y, q) => Array.from({ length: n }, (_, i) => { const a = i / n * D;
        return boule(r * (1 + .5 * max(0, cos(a))), [sin(a) * R, y - .1 * (1 + cos(a)) * q, cos(a) * R * .85 + .02], [CREME, C(0xffd6dc), C(0xcfe8f4)][i % 3], null, 12); });
        lot('torse', 'tissu', per(18, .021, .15, .6, 1), per(22, .024, .19, .55, 1.7));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.8, .175, .31, C(0x8fd0c8), C(0x4f98a8),
        { lis: (u, v) => { const w = .8 + .035 * sin(u * D * 10); return [CREME, max(.5 + (.02 - abs(v - w)) * 26, .5 + (.014 - abs(v - w - .08)) * 26)]; } }), ceinture(.17,
          .035, .06, C(0xf29a94)), ruban([[.05, .05, .15], [.08, -.15, .21], [.05, -.35, .25], [.1, -.55, .28]], .08, C(0xf29a94), C(0xffc8b8), 0));
      groupe('avD', 'objet', enMain, DRESSE); lot('objet', 'metal', cyl(.01, .01, .16, [0, .06, 0], ARGENT, null, 8),
        fil([[-.04, .34, 0], [-.04, .2, 0], [0, .14, 0], [.04, .2, 0], [.04, .34, 0]], .011, ARGENT, 24)); lot('objet', 'lueur', boule(.024, [0, .3, 0], C(0xbff6ff)));
    } },
  // Idris, cartographe : turban, barbiche, cartes roulées dans le dos, plan déplié
  solmara1: { peau: C(0xc98a5c), haut: C(0xf6ead0), bas: C(0x7a3f8a), chaussures: C(0xd8483c), babouche: 1, ample: .38, evase: .03, poseG: 'porte', poseD: 'porte', priseG: .9,
    priseD: .9, geste: 'D', forme: { nez: 1.4, joue: .2, machoire: .32, menton: .5 }, dec: .9,
    visage: { yeux: { iris: ['#33200f', '#9a6a30'], h: .045, cils: 1 }, sourcils: { c: '#2e1a1e', e: .017, y: .068 }, bouche: { y: -.133, l: .045, sourire: .7 },
      joues: { c: '#e8705a' } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0x3a2028), c1 = C(0x5a3038); lot('tete', 'tissu', nuque(f, c, -0.45), calotte(f, bordCheveux(.6, .1, -.45), .02, { coul: c }), barbe(f, c, c1, { l: .035, n: 5, w: .032 }));
        const tb = [C(0x3a6ac0), C(0x5a90e0)];
      lot('tete', 'tissu', [0, 1, 2, 3, 4].map(i => tore(.2 - i * .022 - (i > 3 ? .03 : 0), .062 - i * .004, [0, .12 + i * .052, -.01], tb[i % 2],
        [PI / 2 + (i % 2 ? .22 : -.2), 0, (i % 2 ? .12 : -.12)], D, 36)), boule([.13, .08, .13], [0, .32, -.01], tb[1]),
        meche([[.03, .28, .19], [.04, .4, .2], [.02, .54, .14], [-.03, .62, .04]], .05, .018, C(0x35b5ab), OR));
        lot('tete', 'metal', boule([.034, .045, .02], [0, .2, .225], C(0x35c5bb), null, 14), tore(.04, .011, [0, .2, .222], OR, null, D, 20));
      lot('torse', 'tissu', gilet(B, C(0x2f8f9a), { ouvre: .58, e: .024, evase: .055, y1: -.08, lis: (u, v) => [OR, .5 + (.018 - min(u, 1 - u, (1 - v) * .6)) * 36] }),
        corps([[0, -.04, .0, .185, .145, C(0xe8923c)], [0, .1, .0, .175, .142, C(0xe8923c)]], { K: 28, lis: rayures(1, OR, 0) }),
        ruban([[.12, .0, .2], [.18, -.16, .24], [.15, -.34, .25], [.2, -.5, .24]], .11, C(0xe8923c), C(0xd8483c), 0));
      const roule = (x, y, r, q, q1, rz) => { const e = grp(new T.Group, '');
        return [corps([[x - sin(rz) * -.42, y - .42, -.24, r, r, q], [x, y, -.24, r, r, q], [x + sin(rz) * -.42, y + .42, -.24, r, r, q]], { K: 18, bouts: .05,
        lis: (u, v) => { const k = abs(v - .5) * 2; return [q1, max(.5 + (.05 - abs(k - .8)) * 20, .5 + (.3 - abs((u * 6) % 1 - .5) - abs((v * 7) % 1 - .5)) * 4)]; } }),
        Array.from({ length: 8 }, (_, i) => { const a = i / 8 * D;
        return cyl(.007, .012, .07, [x - sin(rz) * .42 + cos(a) * r * .7, y + .46, -.24 + sin(a) * r * .7], CREME, null, 6); })]; };
      lot('torse', 'tissu', roule(-.09, .5, .05, CREME, C(0xd8483c), .35), roule(.09, .5, .045, C(0xf2dcae), C(0x3a6ac0), -.3), roule(.0, .56, .05, C(0xe8c890), C(0x7a3f8a),
        .05), fil([0, 1, 2, 3, 4, 5, 6].map(k => surBuste(B, -1.3 + k * .44, .5 - k * .062, .034)), .015, CUIR, 24));
      groupe('torse', 'objet', [0, .27, .4], [-.75, 0, 0]); lot('objet', 'tissu', grille(40, 30,
        (u, v) => [(u - .5) * .5, .02 * sin(u * 9) + .05 * pow(abs(u - .5) * 2, 3), (v - .5) * .34], { coul: C(0xf6e4b8), ferme: false,
        lis: (u, v) => { const ch = abs(v - .5 - .22 * sin(u * 7)), croix = min(abs(u - .8 - (v - .25)), abs(u - .8 + (v - .25)));
        return Math.hypot(u - .8, v - .25) < .09 ? [C(0xd8483c), .5 + (.02 - croix) * 30] : [C(0x3a6ac0), max(.5 + (.02 - ch) * 26 * (sin(u * 60) > -.3 ? 1 : 0),
        .5 + (.02 - min(u, 1 - u, v, 1 - v)) * 26)]; } }), [-1, 1].map(s => cyl(.022, .022, .4, [s * .255, .05, 0], BOIS, DRESSE, 12)));
    }, bouge(n, t, s) { n.objet.position.set(0, .27 - s.v * .1, .4 + s.e * .05); n.objet.rotation.x = -.75 + .03 * sin(t * 1.4); } },
  // Tante Safran : voile turquoise, plateau de thé et de dattes
  solmara0: { peau: C(0xb57a52), haut: C(0xe8823c), bas: C(0xd0562f), age: 1, taille: .84, gros: .4, voute: .12, evase: .05, poseG: 'porte', poseD: 'porte', priseG: .3,
    priseD: .2, geste: 'D', chaussures: C(0x7a3f8a), poignet: OR, forme: { joue: .8, machoire: .16, nez: 1.3 }, dec: 3.6, sansOreilles: 1,
    visage: { yeux: { iris: ['#3a2414', '#a8743a'], h: .036, l: .04, cils: 1, lourd: .4 }, sourcils: { c: '#e8dce0', e: .011 }, bouche: { sourire: .8, l: .046, y: -.134 },
      joues: { c: '#e8604a', r: .042 }, dessus: x => { x.fillStyle = '#35b5ab'; for (const [a, b] of [[0, .085], [0, .108], [-.014, .097], [.014, .097]]) { x.beginPath();
      x.arc(a, b, .0055, 0, 7); x.fill(); } } },
    faire({ lot, groupe, f }) {
      const v0 = C(0x2fa8a8), v1 = C(0x1f7f8f), c = C(0xe8e0ea);
        lot('tete', 'tissu', calotte(f, bordCheveux(.45, 0, -.4), .012, { coul: c }), [-1,
        1].map(s => mecheT(f, [[s * .02, .68, .02], [s * .5, .42, .025], [s * .95, .1, .02]], .045, c, C(0xc0b4c8))));
      lot('tete', 'tissu', calotte(f, a => cles(abs(a), [[0, .62], [.7, .45], [1.15, -.1], [1.45, -.75], [3.2, -.8]]), .05, { coul: (a, v) => mixe(v0, v1,
        v * .4 + .22 * pow(v, 2) * cos(a * 11)), relief: (a, v) => .011 * v * v * cos(a * 11) * lisse(1.2, 1.8, abs(a)),
        lis: (a, v) => [OR, .5 + (v - .9) * 18], N: 20 }), grille(48, 14, (u, v) => { const a = .75 + u * (D - 1.5), R = .2 + .17 * v;
        return [sin(a) * R, -.1 - .36 * v + .02 * cos(a * 7), cos(a) * R * .9 - .03]; }, { coul: (u, v) => mixe(v0, v1, v), ferme: false, onde: (u, v) => v * v * .25,
        lis: (u, v) => [OR, .5 + (.03 - min(u, 1 - u, 1 - v)) * 24] }));
      lot('tete', 'metal', Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .26, q = surCrane(f, [[a, .56 - .03 * abs(i - 4), .055]])[0];
        return cyl(.016, .016, .006, [q[0], q[1] - .015, q[2] + .004], OR, [PI / 2 - .3, 0, -a], 12); }), lunettes(f, .036, OR, { y: -.03 }));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.8, .25, .4, C(0xe8823c), C(0xc0462f), { plis: 10, prof: .9,
        lis: (u, v) => { const k = abs((u * 18) % 1 - .5) + abs((v * 9) % 1 - .5) * .9;
        return [v > .72 && v < .9 ? OR : C(0xffd98a), max(.5 + (.014 - min(abs(v - .7), abs(v - .93))) * 30, v > .72 && v < .9 ? .5 + (.32 - k) * 5 : 0)]; } }), ceinture(.24,
          .04, .05, C(0x7a3f8a), .9, .02));
      groupe('torse', 'plateau', [0, .27, .44]); lot('plateau', 'metal', cyl(.2, .22, .02, null, OR, null, 36),
        tour([[0, 0], [.055, .005], [.075, .05], [.06, .1], [.03, .125], [.012, .14], [.016, .155], [0, .165]], ARGENT, [-.05, .012, -.02], null, 24),
        fil([[.01, .05, -.02], [.05, .07, -.02], [.065, .13, -.02]], .01, ARGENT, 10), tore(.04, .008, [-.125, .07, -.02], ARGENT, null, D, 16));
        lot('plateau', 'tissu', [[.11, .05, C(0x7ac86a)], [.12, -.06, C(0xf2a03c)]].map(([x, z, q]) => cyl(.02, .027, .06, [x, .042, z], q, null, 14)),
        Array.from({ length: 7 }, (_, i) => boule([.024, .014, .014], [-.02 + (i % 4) * .024 - (i > 3 ? -.012 : 0), .022 + (i > 3 ? .018 : 0), .1 + (i % 2) * .018],
        C(0x7a3a22), [0, i, 0], 10)));
      groupe('torse', 'vapeur', [.02, .45, .42]); lot('vapeur', 'lueur', [0,
        1].map(k => meche([[k * .09, 0, 0], [k * .09 + .025, .05, 0], [k * .09 - .015, .1, 0], [k * .09 + .015, .16, 0]], .008, .008, C(0xfff4e0), CREME, { profil: FEUILLE })));
    }, bouge(n, t, s) { n.plateau.position.set(0, .27 - s.v * .12, .44); n.plateau.rotation.z = .02 * sin(t * 1.9);
      n.vapeur.scale.y = (1 + .25 * sin(t * 2.3)) * (1 - s.v * .9); n.vapeur.rotation.y = sin(t * 1.1); } },
  // réparatrice de synthés : carré rose, salopette, clavier sous le bras
  passant3: { peau: C(0xf6d2b4), haut: C(0xf4f0fa), bas: C(0x33447e), chaussures: C(0xf2c832), bottes: 1, courtes: 1, poseG: 'porte', poseD: 'tient', priseD: 1, geste: 'D',
    gants: null, poignet: C(0x3fd8d0), forme: { joue: .55, machoire: .34, nez: .8 }, dec: 1.2, motif: galon([.62, .72], C(0x3fd8d0), .02),
    visage: { yeux: { iris: ['#6a2a7a', '#e87ad0'], cils: 2, h: .053, l: .042, penche: .12 }, sourcils: { c: '#b03a80', e: .009 }, bouche: { sourire: .6, l: .04 } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0xf25aa0), c1 = C(0x8a5af0); lot('tete', 'tissu', calotte(f, bordCheveux(.45, -.1, -.68), .038, { coul: (a, v) => mixe(c, c1, v * .35) }),
        Array.from({ length: 13 }, (_, i) => { const a = 1.0 + i / 12 * (D - 2.0), g = a < PI;
        return mecheT(f, [[a, .35, .04], [a, -.15, .06], [a, g ? -.6 : -.5, .075], [a * .97 + .1, g ? -.86 : -.62, .1]], .07, c, c1, { e: .028 }); }), [[-.62, .5], [-.3, .42],
        [.02, .42], [.34, .44], [.66, .52]].map(([a, y]) => mecheT(f, [[a * .5 + .2, .92, .035], [a * .85 + .1, .62, .06], [a, y - .08, .045], [a * 1.05, y - .27, .022]], .06,
        c, c1)));
      lot('tete', 'tissu', fil([[-.272, .0, 0], [-.255, .2, 0], [0, .335, 0], [.255, .2, 0], [.272, .0, 0]], .02, C(0x33447e), 30), [-1,
        1].map(s => [cyl(.062, .062, .06, [s * .285, -.02, .0], C(0xf2c832), [0, 0, PI / 2], 22)]));
        lot('tete', 'lueur', [-1, 1].map(s => tore(.04, .008, [s * .317, -.02, 0], C(0x5ff4ea), [0, PI / 2, 0], D, 20)), boule(.012, [.2, -.115, .2], C(0x5ff4ea)));
        lot('tete', 'tissu', fil([[.285, -.06, .03], [.265, -.115, .12], [.2, -.115, .19]], .006, C(0x33447e), 10));
      lot('torse', 'tissu', grille(24, 12, (u, v) => { const a = (u - .5) * 2.3, y = .42 - v * .46;
        return [sin(a) * .2 * (.68 + .32 * lisse(0, .5, v)), y, cos(a) * (zv(y) + .022)]; }, { coul: C(0x33447e), ferme: false,
        lis: (u, v) => [C(0xf2c832), .5 + (.022 - min(u, 1 - u, v)) * 36] }), [-1,
        1].map(s => [bretelle(B, s, C(0x33447e), .016, .4, .05, { e: .012 }), boule([.02, .02, .01],
        [s * .1, .4, .165], C(0xf2c832), null, 10)]), boite([.12, .08, .02], .008, [0, .26, zv(.26) + .03], C(0x4a5ea8)), ceinture(.175, .02, .02, CUIR, .86,
          .02)); lot('torse', 'lueur', boite([.05, .012, .008], .003, [-.02, .28, zv(.26) + .045], C(0xff7ad8)), boite([.03, .012, .008], .003, [.035, .25, zv(.26) + .045],
        C(0x5ff4ea)));
      groupe('avG', 'objet', [.0, -.33, .02], [PI / 2, 0, -.2]);
        lot('objet', 'tissu', boite([.5, .16, .05], .015, [-.05, .0, .03], C(0xe8e4f4)), Array.from({ length: 11 },
        (_, i) => boite([.034, .085, .02], .004, [-.255 + i * .041, -.025, .06], CREME)), [0, 1, 3, 4, 5, 7,
        8].map(i => boite([.02, .05, .025], .004, [-.235 + i * .041, -.005, .068], EBENE)), [0, 1,
        2].map(i => cyl(.014, .014, .02, [.05 + i * .045, .055, .06], [C(0xf25aa0), C(0xf2c832), C(0x3fd8d0)][i], DRESSE, 12)));
        lot('objet', 'lueur', boite([.14, .03, .01], .004, [-.18, .055, .056], C(0x7ffcf0)));
      groupe('avD', 'outil', enMain, DRESSE); lot('outil', 'tissu', cyl(.018, .018, .1, [0, 0, 0], C(0xf25aa0), null, 10), cyl(.006, .006, .14, [0, .12, 0], ARGENT, null, 8));
        lot('outil', 'lueur', boule(.011, [0, .19, 0], C(0xfff0a0), null, 8));
    } },
  // Maï, DJ clandestine : capuche, casque à oreilles de chat, disque serré contre soi
  neonys1: { peau: C(0xa86e4a), haut: C(0xa58ae8), bas: C(0x3a3560), chaussures: C(0xf25aa0), taille: .82, tete: 1.14, jambes: .9, gros: .18, bras: 1.25, poseG: 'croise',
    poseD: 'croise', priseG: .2, priseD: .2, geste: 'D', penche: .1, poignet: C(0x7a5ed0), forme: { joue: .8, machoire: .3, nez: .8 }, dec: 2, sansOreilles: 1,
    visage: { yeux: { iris: ['#2f4a8a', '#7ac8ff'], cils: 1, h: .056, l: .043 }, sourcils: { c: '#2e2038', e: .009, penche: -.22 }, bouche: { l: .026, sourire: .5,
      fossettes: false }, joues: { c: '#ff6a70', r: .044 }, nez: 'rgba(90,30,30,.6)' },
    faire({ lot, groupe, f, zv }) {
      const c = C(0x33264a), c1 = C(0x5a4a90), k = C(0xa58ae8), k1 = C(0x7a5ed0);
        lot('tete', 'tissu', calotte(f, bordCheveux(.45, 0, -.3), .02, { coul: c }), [[-.7, .3], [-.38, .22], [-.08, .3], [.22, .1], [.45, -.12],
        [.7, -.1]].map(([a, y], i) => mecheT(f, [[a * .4, .88, .035], [a * .75, .6, .06], [a, .3 + y * .3, .05], [a * 1.08, y - .06, .028]], .064, c, c1)));
      lot('tete', 'tissu', calotte(f, a => cles(abs(a), [[0, .66], [.7, .5], [1.1, -.0], [1.35, -.7], [3.2, -.85]]), .062, { coul: (a, v) => mixe(k, k1,
        v * .3 + .3 * v * lisse(1.3, 2, abs(a)) * cos(a * 8)), relief: (a, v) => .012 * v * cos(a * 8) * lisse(1.3, 2, abs(a)),
        lis: (a, v) => [k1, .5 + (v - .88) * 18], N: 20 })); 
      lot('tete', 'tissu', fil([[-.27, -.0, .01], [-.26, .2, .01], [0, .37, .01], [.26, .2, .01], [.27, -.0, .01]], .022, C(0xf4f0fa), 30), [-1,
        1].map(s => [cyl(.075, .075, .055, [s * .28, -.02, .01], C(0xf25aa0), [0, 0, PI / 2], 24), meche([[s * .14, .3, .01], [s * .19, .4, .01], [s * .22, .47, .01]], .075,
        .025, C(0xf4f0fa), C(0xf25aa0), { profil: t => 1 - t * .97, N: 8 })]));
        lot('tete', 'lueur', [-1, 1].map(s => tore(.05, .009, [s * .31, -.02, .01], C(0xff9ae8), [0, PI / 2, 0], D, 20)));
      lot('torse', 'tissu', corps([[0, .54, -.02, .13, .13, k1], [0, .62, -.02, .125, .12, k]], { K: 24 }), [-1,
        1].map(s => corps([[s * .035, .55, .13, .008, .008, CREME], [s * .045, .42, .175, .008, .008, CREME], [s * .04, .34, .18, .011, .011, C(0xf25aa0)]], { K: 8 })));
        lot('bassin', 'tissu', corps([[0, -.1, .0, .192, .155, k1], [0, -.05, 0, .212, .176, k1], [0, .01, 0, .212, .176, k], [0, .06, 0, .204, .168, k], [0, .12, 0, .165,
          .135, k]], { K: 26, bouts: .2 }));
      groupe('torse', 'disque', [0, .27, .29], [-.12, 0, 0]); lot('disque', 'tissu', cyl(.19, .19, .012, null, C(0x2a2440), DRESSE, 40), [.17, .145, .12,
        .095].map(r => tore(r, .0025, [0, 0, .007], C(0x5a5088), null, D, 40)), cyl(.068, .068, .016, null, C(0xf25aa0), DRESSE, 24), cyl(.012, .012, .02, null, CREME, DRESSE,
        12)); lot('disque', 'lueur', notes(-.01, -.02, .012, C(0xffe9a0), .55));
    }, bouge(n, t, s) { n.disque.rotation.z = t * 1.5; n.disque.position.set(0, .27 - s.v * .05, .29); } },
  // Frère Murmure : grande silhouette, trousseau de clés et lanterne
  noctaria0: { peau: C(0xe6cfc4), haut: C(0x3d3358), bas: C(0x3d3358), chaussures: EBENE, taille: 1.08, age: 1, voute: .16, evase: .045, poseD: 'tient', poseG: 'bas',
    priseD: 1, priseG: 1, geste: 'G', epaules: .92, forme: { machoire: .36, long: 1.16, nez: 1.7, joue: -.4, menton: .6 }, dec: 4, poignet: C(0x8a3a6a),
    visage: { yeux: { iris: ['#4a5a4a', '#a8c89a'], h: .042, l: .038, cils: 0, lourd: .5 }, sourcils: { c: '#8a8298', e: .013, penche: -.2, y: .07 }, bouche: { y: -.148,
      l: .038, sourire: .45 }, joues: { c: '#d89aa0', r: .03 }, fond: x => { x.fillStyle = 'rgba(120,80,130,.22)';
      for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * .08, -.05, .038, .018, 0, 0, 7); x.fill(); } } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xa8a0b8), c1 = C(0x7a7290); lot('tete', 'tissu', calotte(f, a => cles(abs(a), [[0, .6], [.35, .62], [.75, .7], [1.15, .1], [1.75, -.1], [2.15, -.5]]), .02,
        { coul: c }),
        Array.from({ length: 11 }, (_, i) => { const a = 1.3 + i / 10 * (D - 2.6);
        return mecheT(f, [[a, .4, .02], [a, .0, .04], [a, -.42, .05], [a, -.6, .12 + .03 * (i % 2)]], .055, c, c1); }), [-.62, -.37, -.12, .13, .38,
        .63].map((a, i) => mecheT(f, [[a, abs(a) > .5 ? .7 : .585, .008], [a * 1.05, .74, .036], [a * 1.3, .9, .03], [a * 2.2, .96, .02]], .05, i % 2 ? c : mixe(c, CREME,
          .3), c1, { N: 9 })),
        corps([[0, .2, -.03, .12, .12, C(0x5a2f5e)], [0, .25, -.03, .125, .125, C(0x8a3a6a)], [0, .27, -.03, .02, .02, OR]], { K: 20 }));
      lot('torse', 'tissu', grille(30, 5, (u, v) => { const a = .35 + u * (D - .7), R = .082 + .05 * v; return [sin(a) * R, .58 + .13 * v, cos(a) * R - .015]; },
        { coul: C(0x8a3a6a), ferme: false }), boite([.05, .05, .02], .006, [0, .61, .085], CREME), jupe(.2, .105, .245, C(0x4d406c), C(0x3d3358),
        { y: 0, prof: .75, plis: 6, amp: .04, lis: galon([.93], C(0x8a3a6a), .05), onde: .05 }).translate(0, .57, 0));
        lot('torse', 'metal', boutons(6, .4, .02, y => zv(y) + .01, OR));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.86, .17, .27, C(0x3d3358), C(0x2c2444), { plis: 7, lis: galon([.95], C(0x8a3a6a), .03) }), ceinture(.17, .02, .05,
        C(0xc9a050)), fil([[.06, .05, .145], [.08, -.15, .19], [.07, -.35, .21]], .01, C(0xc9a050), 10));
      groupe('avD', 'lanterne', enMain, DRESSE); lot('lanterne', 'metal', fil([[0, .02, 0], [0, -.05, 0]], .008, OR, 4), tore(.045, .008, [0, -.06, 0], OR, null, PI, 16),
        cone(.085, .07, [0, -.09, 0], C(0xc9a050), [0, PI / 4, 0], 4), [0, 1, 2,
        3].map(i => cyl(.007, .007, .16, [cos(i * PI / 2) * .062, -.2, sin(i * PI / 2) * .062], OR, null, 6)), cyl(.078, .078, .022, [0, -.29, 0], C(0xc9a050), [0, PI / 4, 0],
        4)); lot('lanterne', 'lueur', meche([[0, -.27, 0], [.006, -.2, 0], [0, -.13, 0]], .034, .034, C(0xffc860), C(0xfff2b8), { profil: FEUILLE }));
      groupe('avG', 'cles', [0, -.35, .02], [PI / 2, 0, 0]); lot('cles', 'metal', tore(.05, .008, null, OR, [0, PI / 2, 0], D, 22), [-1, 0,
        1].map(i => [cyl(.007, .007, .13, [i * .012, -.12, i * .025], i ? OR : ARGENT, [i * .3, 0, 0], 6), boite([.012, .03, .035], .003, [i * .012, -.17, i * .045 + .015],
        i ? OR : ARGENT)]));
    }, bouge(n, t, s) { n.lanterne.rotation.x = -n.avD.rotation.x - n.brasD.rotation.x - n.torse.rotation.x + sin(t * 1.7) * .08;
      n.cles.rotation.x = -n.avG.rotation.x - n.brasG.rotation.x - n.torse.rotation.x + sin(t * 2.1) * .12 + s.m * sin(t * 7) * .2; } },
  // enfant fantôme : aube de choriste, bougie, corps qui finit en fumée
  passant4: { peau: C(0xd6e8fa), ombre: C(0xa8b8ec), haut: C(0xf0f4ff), bas: C(0xc8d6f8), taille: .8, tete: 1.22, jambes: .85, vole: 1, sansJambes: 1, evase: .05, bouffant: .3,
    poseG: 'porte', poseD: 'libre', priseG: 1, geste: 'D', poignet: C(0x9ab0ee), forme: { joue: 1, machoire: .22, nez: .55 }, dec: 1.4,
    visage: { yeux: { iris: ['#3a4ab0', '#9ae0ff', '#e0fbff'], cils: 1, h: .062, l: .046, encre: '#2e2f66', ri: .84 }, sourcils: { c: '#8a96d0', e: .008, penche: -.15,
      y: .08 }, bouche: { l: .034, encre: '#4a4a8a', dedans: '#5a4a90', sourire: .6, y: -.125 }, joues: { c: '#ffa0c8', r: .042 }, nez: 'rgba(100,110,190,.6)' },
    faire({ lot, groupe, f }) {
      const c = C(0xb8c8f8), c1 = C(0x8aa0ea); lot('tete', 'tissu', calotte(f, bordCheveux(.5, .0, -.55), .04, { coul: (a, v) => mixe(c, c1, v * .4) }), [[-.75, .3],
        [-.45, .24], [-.12, .34], [.2, .26], [.5, .3], [.8, .26]].map(([a, y], i) => mecheT(f, [[a * .3, .93, .04], [a * .8, .62, .075], [a, y + .08, .055],
        [a * 1.15 + .06, y - .06, .06]], .065, c, c1)), Array.from({ length: 9 }, (_, i) => { const a = 1.2 + i / 8 * (D - 2.4);
        return mecheT(f, [[a, .45, .04], [a, .0, .07], [a, -.4, .08], [a, -.5, .16]], .075, c, c1); }), meche([[0, .25, 0], [.03, .36, .02], [.1, .4, .0], [.13, .35, -.03]],
        .035, .02, c, c1));
      lot('torse', 'tissu', jupe(.17, .08, .23, C(0x5a5fc0), C(0x7a86dc), { y: 0, prof: .85, plis: 10, amp: .06, lis: galon([.9], CREME, .05), onde: .1 }).translate(0, .6, 0),
        [-1, 1].map(s => meche([[0, .57, .1], [s * .05, .59, .13], [s * .1, .56, .13]], .045, .018, C(0xe85a8a), C(0xc03a70), { profil: t => .25 + .75 * t })), [-1,
        1].map(s => meche([[0, .57, .11], [s * .03, .47, .16], [s * .05, .38, .18]], .028, .01, C(0xe85a8a), C(0xc03a70))));
      groupe('bassin', 'jupe'); const w = C(0xf0f4ff); lot('jupe', 'tissu', jupe(.42, .165, .3, w, C(0xaebcf4),
        { plis: 7, amp: .12, onde: .8, y: .1, lis: galon([.86], C(0x7a86dc), .035) }),
        corps([[0, .0, 0, .17, .15, w], [0, -.25, -.02, .2, .19, C(0xb8c6f8)], [.03, -.5, -.08, .13, .12, C(0x94a8f0)], [-.02, -.68, -.2, .06, .06, C(0x7f94ea)], [.05, -.76,
        -.34, .01, .01, C(0x7f94ea)]], { K: 20, onde: (u, v) => v * v * .9 }));
      groupe('avG', 'objet', enMain, DRESSE); lot('objet', 'metal', tour([[0, -.03], [.075, -.02], [.085, .0], [.03, .0], [.028, .03]], OR, null, null, 20));
        lot('objet', 'tissu', cyl(.022, .024, .13, [0, .08, 0], CREME, null, 12));
        lot('objet', 'lueur', meche([[0, .145, 0], [.004, .19, 0], [0, .25, 0]], .024, .024, C(0x9adcff), C(0xeafcff), { profil: FEUILLE }));
    } },
};

// ---------------------------------------------------------------- les cinq sorciers du tournoi
const SORCIERS = {
  // la dame à l'accordéon, chapeau-jardin
  passant5: { peau: C(0xf8cdb0), haut: C(0xe0408a), bas: C(0xe0408a), gros: .75, taille: .93, age: 1, bouffant: .9, chaussures: C(0x7a2f8a), poseG: 'porte', poseD: 'porte',
    geste: 'deux', joue: 1, forme: { joue: 1.1, machoire: .1, nez: .9 }, dec: 1, poignet: CREME,
    visage: { yeux: { iris: ['#2f6a4a', '#7ae0a0'], cils: 3, h: .046 }, sourcils: { c: '#a85a9a', e: .009, y: .076 }, bouche: { encre: '#a01c50', dedans: '#a02050', ep: .008,
      ouverte: .8, l: .046 }, joues: { r: .05, c: '#ff5a80' } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xf4e6f4), c1 = C(0xd8a8dc); lot('tete', 'tissu', calotte(f, bordCheveux(.45, 0, -.5), .03, { coul: c }), boucles(f, c, c1,
        { n: 80, r: .06, ep: .05, front: .38, tempe: -.35, y0: -.6, haut: .5 }), chapeau(C(0x8a3fb0), C(0x5a2a80),
        { h: .52, bord: .5, penche: [-.14, 0, -.12], ruban: C(0xffd05a), y: .13 }));
      lot('tete', 'tissu', Array.from({ length: 11 }, (_, i) => { const a = i / 11 * D, q = [sin(a) * .29, .19, cos(a) * .29], h = [C(0xff7a5a), C(0xffd05a), C(0xff9ac8),
        CREME][i % 4]; return [0, 1, 2, 3, 4].map(k => boule([.034, .02, .034], [q[0] + sin(k * 1.257) * .036, q[1], q[2] + cos(k * 1.257) * .036], h, null,
        8)).concat(boule(.02, [q[0], q[1] + .016, q[2]], OR, null, 8),
        meche([[q[0], q[1] - .02, q[2]], [q[0] * 1.2, q[1] - .01, q[2] * 1.2], [q[0] * 1.42, q[1] - .03, q[2] * 1.42]], .03, .008, C(0x5fb060), C(0x8fd880),
        { dehors: [0, 1, 0], N: 5, K: 6 })); }));
      lot('torse', 'tissu', grille(48, 4, (u, v) => { const a = u * D, R = .08 + .13 * v; return [sin(a) * R, .63 - .03 * v + .02 * v * cos(a * 11), cos(a) * R * .9]; },
        { coul: CREME })); groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.66, .27, .47, C(0xe0408a), C(0xb02a78),
        { bosseV: .08, prof: .95, plis: 11, lis: (u, v) => v > .86 ? [CREME, 1] : pois(22, 8, CREME, .24)(u, v), K: 176, N: 44 }));
      const ac = groupe('torse', 'accordeon', [0, .3, .38], [.1, 0, 0]); for (const s of [-1, 1]) { const n = s > 0 ? 'boiteG' : 'boiteD';
        groupe('accordeon', n, [s * .17, 0, 0]); lot(n, 'tissu', boite([.07, .33, .19], .02, null, C(0xc82a3c)), boite([.02, .28, .15], .006, [s * .04, 0, 0], CREME),
        s < 0 ? Array.from({ length: 9 }, (_, i) => boite([.02, .012, .06], .002, [s * .053, -.12 + i * .03, .03], i % 3 ? EBENE : C(0xffd05a))) : Array.from({ length: 12 },
        (_, i) => boule(.011, [s * .052, -.11 + floor(i / 2) * .045, -.02 + (i % 2) * .045], EBENE, null, 8))); lot(n, 'metal', tore(.04, .01, [0, .0, .096], OR, null, D, 20)); }
      groupe('accordeon', 'soufflet'); lot('soufflet', 'tissu', grille(4, 24,
        (u, v) => { const k = floor(v * 24 + .5) % 2, a = u * D + PI / 4, r = k ? .205 : .165; return [(v - .5) * .27, sin(a) * r * 1.05, cos(a) * r * .62]; },
        { coul: (u, v) => floor(v * 24 + .5) % 2 ? C(0xffd9a0) : C(0x8a3fb0) }));
    }, bouge(n, t, s) { const o = (1 + .32 * sin(t * 2.4) + s.e * .5 * sin(t * 16)) * (1 - s.v * .35), x = .17 * o; n.boiteG.position.x = x; n.boiteD.position.x = -x;
      n.soufflet.scale.x = o; n.brasG.rotation.z += (o - 1) * .45; n.brasD.rotation.z -= (o - 1) * .45; n.accordeon.position.y = .3 + s.e * .05; } },
  // Rufus Pompadour, vedette au saxophone : mèche impeccable
  sorcier2: { pantalon: 1, peau: C(0x7a4632), haut: C(0x1f8f96), bas: C(0x1f7f8c), chaussures: CREME, taille: 1.1, jambes: 1.1, epaules: 1.04, poseG: 'porte', poseD: 'bas',
    priseG: .7,
    priseD: .7, geste: 'G', joue: 1, forme: { machoire: .3, long: 1.12, menton: .8, nez: 1.3, joue: 0 }, dec: 2.5, motif: rayures(26, C(0x4fc0bc), .08), poignet: CREME,
    visage: { yeux: { iris: ['#6a3a08', '#ffb52e'], h: .038, l: .042, lourd: .8, penche: .14, cils: 0 }, sourcils: { c: '#1f121c', e: .011, penche: .12 },
      bouche: { encre: '#3a141c', sourire: .6, x: .008, l: .042, y: -.136 }, joues: { c: '#a03c30', r: .03 }, nez: 'rgba(50,16,16,.7)' },
    faire({ lot, groupe, f, zv }) {
      const c = C(0x2a1826); lot('tete', 'tissu', nuque(f, c, -0.42), calotte(f, bordCheveux(.55, .1, -.3), .016, { coul: c }), barbe(f, c, c, { l: .09, n: 3, w: .03 }), moustache(f, c, .062,
        .013, -.012), chapeau(C(0x2aa0a0), C(0x155a68), { h: .85, bord: .37, penche: [.16, -.02, -.1], ruban: C(0xff8a3a), y: .19, mou: .03 }), mecheT(f,
        [[-.95, .34, .02], [-.45, .36, .05], [.05, .4, .075], [.5, .33, .07], [.8, .18, .045]], .062, C(0x4a2a5a), C(0x8a4fa0), { e: .06, N: 16 }),
        meche([[.2, .2, .08], [.3, .34, .02], [.33, .5, -.08], [.26, .6, -.14]], .05, .015, C(0xff8a3a), C(0xffd05a)));
        lot('tete', 'metal', tore(.03, .006, [.218, -.085, .005], OR, [0, .5, 0], D, 18));
      lot('torse', 'tissu', [-1, 1].map(s => meche([[s * .03, .62, .09], [s * .1, .48, .15], [s * .07, .3, .165], [s * .02, .14, .15]], .05, .014, C(0xff8a3a), C(0xd85a2a),
        { dehors: [s * .3, 0, 1] })), boite([.05, .3, .015], .006, [0, .45, .135], CREME, [-.05, 0, 0]), meche([[0, .6, .1], [0, .5, .155], [.01, .36, .175]], .03, .012,
        C(0x5a2a80), C(0x8a3fb0), { profil: t => .4 + .6 * t - (t > .85 ? (t - .85) * 5 : 0) })); groupe('bassin', 'jupe');
        lot('jupe', 'tissu', jupe(.52, .18, .27, C(0x1f8f96), C(0x166a78), { y: .09, serre: .03, ouvre: .55, plis: 5, lis: (u, v) => [C(0xff8a3a), .5 + (.014 - min(u, 1 - u,
          (1 - v) * .6)) * 36] }));
      groupe('torse', 'sax', [.0, .2, .26], [.12, -.25, .3]); const O2 = C(0xffc24a);
        lot('sax', 'metal', corps([[-.02, .4, -.02, .014, .014, EBENE], [-.02, .42, .05, .016, .016, O2], [-.03, .36, .1, .022, .022, O2], [-.02, .2, .1, .03, .03, O2], [0, .0,
        .1, .04, .04, O2], [.03, -.16, .11, .052, .052, O2], [.1, -.22, .13, .062, .062, O2], [.17, -.14, .15, .075, .075, O2], [.2, .0, .17, .1, .1, O2], [.22, .09, .19, .15,
        .15, O2]], { K: 20, bouts: 0 }), tore(.15, .012, [.222, .092, .191], O2, [PI / 2 - .2, 0, -.2], D, 28), Array.from({ length: 6 },
        (_, i) => cyl(.018, .018, .02, [-.02 + i * .006, .24 - i * .062, .145], C(0xfff0c8), DRESSE, 12)), fil([[.04, .24, .11], [.055, .05, .12], [.07, -.1, .13]], .006,
        ARGENT, 10));
    }, bouge(n, t, s) { n.sax.rotation.x = .12 - s.a * .55 + .04 * sin(t * 2.4) + s.v * .2; n.sax.rotation.z = .3 + .05 * sin(t * 1.2);
      n.avD.rotation.y += .1 * sin(t * 9) * s.e; } },
  // Barnabé Couac : l'enthousiaste au banjo, chapeau trois fois trop grand
  sorcier0: { peau: C(0xf0b48a), haut: C(0xf6e6c0), bas: C(0x4a7a4a), chaussures: C(0x8a4a2a), bottes: 1, taille: .74, tete: 1.3, jambes: .82, courtes: 1, poseG: 'archet',
    poseD: 'bas', priseG: .8, geste: 'D', joue: 1, ample: .1, forme: { joue: 1, machoire: .22, nez: .8 }, dec: 3.3, motif: rayures(20, C(0xe8743c), .18),
    visage: { yeux: { iris: ['#2a5a30', '#8fe05a'], h: .058, l: .044, cils: 1 }, sourcils: { c: '#c8501e', e: .012, y: .078 }, bouche: { ouverte: 1.0, l: .05 },
      joues: { c: '#ff7a66', r: .042 }, dessus: x => { taches('rgba(190,90,50,.8)')(x); x.fillStyle = '#fff'; x.strokeStyle = '#d8a890'; x.lineWidth = .003;
      x.fillRect(.06, -.102, .045, .016); x.strokeRect(.06, -.102, .045, .016); } },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0xe8662a), c1 = C(0xb03c1c); lot('tete', 'tissu', calotte(f, bordCheveux(.45, 0, -.5), .035, { coul: c }), Array.from({ length: 15 },
        (_, i) => { const a = -PI + .42 * i + .15, dev = abs(a) < 1.1;
        return mecheT(f, [[a, .6, .04], [a, dev ? .42 : .1, .06], [a + .1, dev ? .22 : -.35, .06], [a + .2, dev ? .12 : -.5, .13]], .06, c, c1); }));
      lot('tete', 'tissu', chapeau(C(0xf28a2a), C(0xb0501a), { h: .8, bord: .52, r: .25, penche: [-.2, -.12, -.16], ruban: C(0x4a7a4a), y: .155, mou: .07, plis: 2 }),
        boite([.11, .11, .012], .004, [.13, .26, .215], C(0xffd98a), [-.15, .5, .12]), boule(.045, [-.42, .73, -.24], C(0xffd98a)));
      lot('torse', 'tissu', [-1, 1].map(s => bretelle(B, s, C(0x4a7a4a), .017, .03, .03)), corps([[0, .57, 0, .09, .085, C(0xd8403a)], [0, .63, .005, .085, .082,
        C(0xd8403a)]], { K: 18 }), meche([[.0, .6, .09], [.03, .52, .14], [.02, .43, .16]], .05,
        .014, C(0xd8403a), C(0xf2a03c)));
      groupe('torse', 'banjo', [-.02, .16, .27], [0, 0, -.95]);
        lot('banjo', 'tissu', cyl(.17, .17, .06, null, BOIS, DRESSE, 36), cyl(.15, .15, .012, [0, 0, .033], C(0xfff4de), DRESSE, 32), boite([.04, .5, .03], .008, [0, .38, .02],
        BOISC), boite([.075, .13, .03], .012, [0, .67, .015], EBENE), boite([.07, .014, .02], .004, [0, -.06, .045], EBENE), [-1.5, -.5, .5,
        1.5].map(i => fil([[i * .012, .64, .036], [i * .014, -.1, .052]], .0026, CREME, 3)));
        lot('banjo', 'metal', tore(.165, .014, [0, 0, .03], OR, null, D, 40), Array.from({ length: 10 },
        (_, i) => boule(.014, [cos(i * .628) * .178, sin(i * .628) * .178, 0], OR, null, 8)), [-1,
        1].map(s => [0, 1].map(i => boule(.017, [s * .05, .64 + i * .055, .015], ARGENT, null, 8))));
    }, bouge(n, t, s) { n.avD.rotation.x += sin(t * 10) * .12 * (1 - s.v) * (.35 + s.e); n.banjo.rotation.z = -.95 + .04 * sin(t * 2.4) + s.a * .25; } },
  // la sonneuse de cor des forêts, chapeau de mousse et de champignons
  passant6: { peau: C(0xf4c8a8), haut: C(0x4a6a3e), bas: C(0x6a4a34), chaussures: CUIRF, bottes: 1, taille: 1.06, epaules: 1.18, bras: 1.2, gros: .15, poseG: 'libre',
    poseD: 'tient', priseD: 1, geste: 'G', frappe: 'D', forme: { machoire: .2, menton: .5, joue: .5, nez: 1.1 }, dec: 4.1, revers: CREME,
    visage: { yeux: { iris: ['#2a5a8a', '#8fdcff'], h: .046, cils: 2 }, sourcils: { c: '#c89a4a', e: .013 }, bouche: { sourire: .7, l: .05 },
      dessus: x => { x.fillStyle = '#3a9a8a'; for (const s of [-1, 1]) for (const k of [0, 1]) { x.beginPath(); x.moveTo(s * .085, -.062 - k * .018);
      x.lineTo(s * .13, -.056 - k * .018); x.lineTo(s * .088, -.071 - k * .018); x.fill(); } } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xf2c860), c1 = C(0xc8923a); lot('tete', 'tissu', nuque(f, c, -0.5), calotte(f, bordCheveux(.45, .0, -.6), .032, { coul: c }), [-1,
        1].map(s => [mecheT(f, [[s * .02, .8, .03], [s * .45, .5, .05], [s * .95, .12, .04], [s * 1.3, -.25, .03]], .065, c, c1),
        tresse([[s * .21, -.12, .02], [s * .25, -.25, .08], [s * .22, -.42, .17], [s * .2, -.62, .2]], .06, c, c1, 10)]));
      const v0 = C(0x6a9a42), v1 = C(0x3f6a34); lot('tete', 'tissu', chapeau(v0, v1,
        { h: .55, bord: .43, penche: [.1, 0, -.22], ruban: C(0x8a5a34), y: .12, mou: .035, plis: 5 }), [[.27, .1, .15, .07], [.33, -.05, .13, .045], [-.24, .2, .15, .055],
        [-.05, .36, .12, .05]].map(([x, z, y, r]) => [cyl(r * .3, r * .24, r * 1.3, [x, y + r * .6, z], CREME, null, 10), grille(18, 6,
        (u, v) => { const a = u * D, b = v * 1.65; return [x + sin(a) * sin(b) * r, y + r * 1.1 + cos(b) * r * .8, z + cos(a) * sin(b) * r]; }, { coul: C(0xe0452f),
        lis: (u, v) => [CREME, .5 + (.2 - Math.hypot((u * 5) % 1 - .5, v * 2 % 1 - .5)) * 5] })]), [-1,
        1].map(s => corps([[s * .18, .18, -.02, .024, .024, BOISC], [s * .32, .3, -.04, .02, .02, BOISC], [s * .38, .48, -.02, .014, .014, CREME], [s * .36, .58, .02, .004,
        .004, CREME]], { K: 8 })), [-1, 1].map(s => corps([[s * .34, .36, -.035, .015, .015, BOISC], [s * .46, .42, .0, .012, .012, CREME], [s * .5, .5, .02, .003, .003,
        CREME]], { K: 8 })));
      lot('torse', 'tissu', Array.from({ length: 22 }, (_, i) => { const r = i % 2, a = i / 22 * D;
        return meche([[sin(a) * .11, .6, cos(a) * .1], [sin(a) * .235, .54 - r * .02, cos(a) * .19], [sin(a) * .285, .42 - r * .05, cos(a) * .235]], .06, .028,
        r ? CREME : C(0xd8c0a0), r ? C(0xe8d4b8) : C(0xb89a78), { dehors: [sin(a), .4, cos(a)], N: 8 }); }), ceinture(.175, .024, .04, CUIR, .8, .005));
        lot('torse', 'metal', boule([.045, .045, .02], [0, .5, .215], OR, null, 16), boite([.07, .06, .02], .01, [0, .04, .16], OR));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.42, .185, .28, C(0x4a6a3e), C(0x3a5434), { plis: 8,
        lis: (u, v) => [C(0xffd98a), v > .74 && v < .92 ? .5 + (.4 - abs((u * 16) % 1 - .5) - abs((v - .83) * 5.5)) * 5 : .5 + (.012 - min(abs(v - .72), abs(v - .94))) * 30] }));
      groupe('avD', 'cor', enMain, [PI / 2, 0, 0]); lot('cor', 'tissu',
        corps([[0, -.2, .06, .02, .02, CREME], [0, .0, 0, .03, .03, C(0xf4e2c0)], [0, .24, .0, .045, .045, C(0xe0b880)], [-.1, .44, .04, .068, .068, C(0xc08a50)], [-.3, .54, .1,
        .105, .105, C(0x9a6236)]], { K: 20, bouts: 0, lis: (u, v) => [OR, .5 + (.02 - min(abs(v - .3), abs(v - .62), abs(v - .97))) * 34] }));
    }, bouge(n, t, s) { n.cor.rotation.x = PI / 2 - s.e * .7; } },
  // Octave Sansfin, champion las : cape d'étoiles, clavecin en bandoulière, radis au chapeau
  sorcier4: { peau: C(0xe8d0dc), haut: C(0x2c2f6e), bas: C(0x23234e), chaussures: C(0x16163a), bottes: 1, taille: 1.03, poseG: 'porte', poseD: 'porte', priseG: .2, priseD: .2,
    geste: 'D', joue: 1, evase: .03, poignet: C(0xf0f0ff), forme: { machoire: .38, menton: .3, joue: 0, nez: 1 }, dec: .2, age: 1, revers: OR,
    visage: { yeux: { iris: ['#5a2a9a', '#d08aff'], h: .044, l: .043, cils: 2, penche: .2, lourd: .45 }, sourcils: { c: '#d8d4ee', e: .013, penche: -.15 }, bouche: { l: .034,
      sourire: .35, y: -.14, encre: '#6a2a5a' }, joues: { c: '#e88ab8', r: .03 }, dessus: x => { x.fillStyle = '#f0b445'; x.beginPath();
      for (let i = 0; i <= 8; i++) { const a = i * PI / 4, r = i % 2 ? .004 : .013; x.lineTo(.108 + cos(a) * r, -.075 + sin(a) * r); } x.fill(); } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xf0eefc), c1 = C(0xb0a8e0); lot('tete', 'tissu', calotte(f, bordCheveux(.5, -.1, -.6), .035, { coul: (a, v) => mixe(c, c1, v * .3) }),
        Array.from({ length: 11 }, (_, i) => { const a = 1.25 + i / 10 * (D - 2.5), q = surCrane(f, [[a, .3, .035], [a, -.3, .06]]);
        return meche([...q, [sin(a) * .26, -.34, cos(a) * .22 - .03], [sin(a) * .29, -.56 - .05 * (i % 2), cos(a) * .24 - .05]], .068, .03, c, c1,
        { dehors: [sin(a), 0, cos(a)] }); }), [[-.55, .3], [-.2, .42], [.55, .15]].map(([a, y]) => mecheT(f,
        [[a * .6, .6, 0], [a * .8, .5, .02], [a, y, .04], [a * 1.3, y - .3, .03]], .055, c, c1)));
      const n0 = C(0x262a6a), n1 = C(0x4a3a9a); lot('tete', 'tissu', chapeau(n0, n1,
        { h: .72, bord: .42, penche: [.2, -.06, -.18], ruban: OR, y: .12, mou: .04, lis: (u, v) => { if (v < .12) return [OR, .5 + (.045 - abs(v - .075)) * 22];
        const a = u * 7, b = v * 6, k = floor(b), dx = ((a + k * .37) % 1) - .5, dy = b - k - .5, t = Math.atan2(dy, dx);
        return [C(0xffe39a), .5 + (.17 + .1 * cos(t * 4) - Math.hypot(dx, dy)) * 6]; } }));
        lot('tete', 'tissu', moustache(f, c, .085, .024, .01), [0,
        1].map(k => [boule([.042, .05, .042], [-.24 + k * .08, .2 + k * .015, .2 + k * .035], C(0xe8356a), null, 14), cone(.012, .05,
        [-.24 + k * .08, .14 + k * .015, .215 + k * .035], CREME, [PI, 0, 0], 8), [-1, 0,
        1].map(q => meche([[-.24 + k * .08, .24, .2 + k * .035], [-.24 + k * .08 + q * .03, .3, .2 + k * .035], [-.24 + k * .08 + q * .06, .35, .19 + k * .035]], .02, .007,
        C(0x4f9a44), C(0x8fd06a), { N: 6 }))])); lot('tete', 'metal', plaque(etoile(5, .06, .027), .012, OR, [.42, .75, -.27], [0, -.4, .2]), tore(.048, .006,
        [-.079, -.012, .225], OR, [0, -.2, 0], D, 26), fil([[-.125, -.03, .215], [-.16, -.12, .17], [-.17, -.2, .1]], .003, OR, 10));
      lot('torse', 'tissu', jupe(1.05, .13, .42, n0, n1, { y: 0, ouvre: 1.05, plis: 7, amp: .1, onde: 1, prof: .9, N: 22, lis: (u, v) => { const a = u * 13, b = v * 9,
        k = floor(b), h = Math.hypot(((a + k * .41) % 1) - .5, b - k - .5); return [OR, max(.5 + (.012 - min(u, 1 - u, (1 - v) * .8)) * 40, .5 + (.13 - h) * 8)];
        } }).translate(0, .6, -.03), Array.from({ length: 9 }, (_, i) => boule([.05, .035, .04],
        [sin((i - 4) * .16) * .06, .6 - i * .001 - .02 * (i % 3), .11 + .012 * (i % 3)], CREME, null, 10)), meche([[0, .6, .12], [0, .5, .17], [0, .4, .17]], .05, .02, CREME,
        CREME, { profil: t => .5 + .5 * t }));
      lot('torse', 'metal', boutons(4, .3, .08, y => zv(y) + .008, OR), [-1, 1].map(s => boule([.03, .03, .015], [s * .13, .56, .09], OR, null, 12)));
        groupe('torse', 'clavier', [0, .2, .33], [.45, 0, -.12]);
        lot('clavier', 'tissu', boite([.72, .07, .22], .02, null, C(0x8a2f5a)), boite([.6, .02, .12], .005, [0, .035, .04], EBENE), Array.from({ length: 15 },
        (_, i) => boite([.034, .02, .1], .003, [-.273 + i * .039, .045, .05], CREME)), [0, 1, 3, 4, 5, 7, 8, 10, 11,
        12].map(i => boite([.02, .022, .055], .003, [-.253 + i * .039, .056, .025], EBENE)), plaque(etoile(4, .05, .016), .008, OR, [.0, .037, -.07], [-PI / 2, 0, 0]), [-1,
        1].map(s => fil([[s * .32, .03, -.09], [s * .24, .1, -.17], [s * .15, .2, -.27], [s * .11, .24, -.38]], .013, OR, 14)));
    }, bouge(n, t, s) { n.clavier.position.set(0, .2 + .01 * sin(t * 2), .33);
      for (const L of ['G', 'D']) n['av' + L].rotation.x += .08 * sin(t * 8 + (L === 'G' ? 0 : 2)) * (1 - s.v) * (.5 + s.e); } },
};

// ---------------------------------------------------------------- personnages propres à l'histoire
const enfant = { taille: .74, tete: 1.3, jambes: .82, chaussures: CUIRF };
const HISTOIRE = {
  // Tilio, l'élève d'Aurèle Brisebois : béret, bretelles, violon trop grand
  sylvaria1: { ...enfant, peau: C(0xe8ae84), haut: C(0xfaf0dc), bas: C(0x9a5a3a), collants: C(0xe8ae84), courtes: 1, poseG: 'porte', poseD: 'tient', priseG: .8, priseD: 1,
    geste: 'D', forme: { joue: 1, machoire: .24, nez: .75 }, dec: 2.2,
    visage: { yeux: { iris: ['#4a2a18', '#c8843c'], h: .06, l: .044, cils: 1 }, sourcils: { c: '#5a3020', e: .011, y: .08, penche: -.12 }, bouche: { l: .036, sourire: .55 },
      joues: { c: '#ff7a66', r: .042 }, dessus: taches('rgba(170,90,50,.6)') },
    faire({ lot, groupe, f, zv, B }) {
      const c = C(0x6a3a26), c1 = C(0x9a5a34), V0 = C(0x3f8f78);
        lot('tete', 'tissu', calotte(f, bordCheveux(.45, 0, -.55), .035, { coul: c }), [[-.7, .2], [-.4, .3], [-.1, .2], [.22, .32], [.5, .18],
        [.8, .1]].map(([a, y]) => mecheT(f, [[a * .3, .9, .04], [a * .8, .62, .065], [a, y + .1, .05], [a * 1.15 + .08, y - .02, .05]], .062, c, c1)), Array.from({ length: 9 },
        (_, i) => { const a = 1.2 + i / 8 * (D - 2.4); return mecheT(f, [[a, .4, .035], [a, 0, .06], [a + .1, -.3, .05], [a + .15, -.42, .06]], .068, c, c1); }),
        corps([[-.02, .13, -.03, .2, .2, V0], [-.04, .19, -.04, .27, .27, V0], [-.07, .25, -.05, .2, .2, V0], [-.08, .275, -.05, .04, .04, V0]], { K: 30,
          lis: (u, v) => [C(0x2a6a5e), .5 + (.13 - v) * 12] }), cyl(.012, .01, .05, [-.08, .3, -.05], V0, null, 8));
      lot('torse', 'tissu', [-1, 1].map(s => bretelle(B, s, C(0xd8483c), .014, .03, .03)), meche([[0, .6, .08], [-.06, .61, .11], [-.11, .59, .11]], .045, .016, C(0xd8483c),
        C(0xd8483c), { profil: t => .3 + .7 * t }),
        meche([[0, .6, .08], [.06, .61, .11], [.11, .59, .11]], .045, .016, C(0xd8483c), C(0xd8483c), { profil: t => .3 + .7 * t }));
      for (const [L, s] of [['G', 1], ['D', -1]]) { lot('jambe' + L, 'tissu', corps([[0, .03, 0, .105, .115, C(0x9a5a3a)], [s * .008, -.22, 0, .112, .118, C(0x9a5a3a)]],
        { K: 18, bouts: .1, lis: galon([.93], C(0x6a3a2a), .05) }));
        lot('mollet' + L, 'tissu', corps([[0, -.18, 0, .064, .068, CREME], [0, -.34, 0, .054, .058, CREME]], { K: 16, lis: galon([.12], C(0xd8483c), .08) })); }
      groupe('avG', 'violon', [0, -.32, .03], [PI / 2, 0, .5]); lot('violon', 'tissu', violon(.38, C(0xb5582a), EBENE, { ep: .045 }).map(q => q.translate(0, -.3, -.02)));
        groupe('avD', 'objet', enMain, DRESSE); lot('objet', 'tissu', meche([[0, .05, 0], [.02, -.05, .02], [-.01, -.16, .02]], .07, .02, CREME, C(0xe0d0f0),
        { profil: t => .5 + .5 * t, onde: .1 }));
    } },
  // Petit-Fracas : trois mètres d'armure, une toute petite voix
  volkaris1: { pantalon: 1, taille: 1.3, tete: .88, epaules: 1.5, bras: 1.75, gros: .55, jambes: .92, ample: .3, peau: C(0xd8a07a), haut: C(0x5a5468), bas: C(0x4a3a48),
    manche: C(0x8a3a34),
    chaussures: C(0x3a3040), bottes: 1, gants: C(0x5e3426), poseG: 'croise', poseD: 'tient', priseD: 1, geste: 'G', voute: .06, revers: C(0xd98a3a), forme: { joue: .9,
    machoire: .1, nez: 1.2, menton: .3 }, dec: 4.4,
    visage: { yeux: { iris: ['#4a3a1a', '#c8a04a'], h: .052, l: .042, cils: 1 }, sourcils: { c: '#7a3a20', e: .016, penche: -.32, y: .078 }, bouche: { l: .024, sourire: .5,
      fossettes: false }, joues: { c: '#ff6a5a', r: .048 } },
    faire({ lot, groupe, f, zv }) {
      const F = C(0x8a90a8), F1 = C(0x5a6078), L0 = C(0xff8a3a), c = C(0xb0522a);
        lot('tete', 'tissu', calotte(f, bordCheveux(.5, 0, -.5), .02, { coul: c }), [-1,
        1].map(s => tresse([[s * .2, -.05, .05], [s * .23, -.17, .08], [s * .22, -.3, .1]], .045, c, C(0xd8743c), 6)));
      lot('tete', 'metal', calotte(f, a => cles(abs(a), [[0, .42], [.6, .46], [1.1, .1], [1.5, -.35], [3.2, -.5]]), .05, { coul: F, lis: (a, v) => [F1, .5 + (v - .85) * 16] }),
        meche([[0, .1, .24], [0, .22, .2], [0, .3, .0], [0, .2, -.2]], .03, .03, OR, OR, { profil: () => 1 }), Array.from({ length: 5 },
        (_, i) => cone(.03, .13, [0, [.24, .3, .33, .29, .2][i], [.18, .1, 0, -.11, -.2][i]], L0, [[.8, .4, 0, -.4, -.9][i], 0, 0], 10)));
        lot('tete', 'tissu', [-1, 1].map(s => corps([[s * .2, .12, -.02, .055, .055, CREME], [s * .33, .16, -.02, .045, .045, CREME], [s * .41, .28, 0, .028, .028,
        C(0xe0b070)], [s * .4, .4, .03, .004, .004, C(0x9a5a30)]], { K: 14 })));
      lot('torse', 'metal', grille(40, 16, (u, v) => { const a = u * D, y = .56 - v * .5; return [sin(a) * (.27 + .06 * sin(v * 2.6)), y, cos(a) * (zv(y) + .05)]; }, { coul: F,
        lis: (u, v) => { const x = sin(u * D), dv = cos(u * D) > 0 ? abs(abs(x) * .7 + v * .6 - .5) : 1;
        return [L0, max(.5 + (.02 - min(v, 1 - v)) * 26, .5 + (.035 - dv) * 26)]; } }), [-1,
        1].map(s => [0, 1, 2].map(k => boule([.13 - k * .012, .085, .13 - k * .012], [s * (.29 + k * .035), .56 - k * .06, 0], k === 1 ? F1 : F, [0, 0, -s * .45], 18))), [-1,
        1].map(s => cone(.035, .12, [s * .33, .67, 0], L0, [0, 0, -s * .5], 10)));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', Array.from({ length: 11 }, (_, i) => { const a = i / 11 * D, k = i % 2;
        return meche([[sin(a) * .26, .05, cos(a) * .24], [sin(a) * .3, -.12, cos(a) * .28], [sin(a) * .33, -.32, cos(a) * .31]], .085, .014, k ? C(0x8a3a34) : C(0x6a4a42),
        k ? C(0x8a3a34) : C(0x6a4a42), { dehors: [sin(a), 0, cos(a)], profil: () => 1, lis: (u, v) => [L0, .5 + (v - .88) * 16] }); }), ceinture(.27, .035, .04, CUIRF, .93,
          .01)); lot('jupe', 'metal', boule([.07, .07, .025], [0, .04, .29], OR, null, 18));
        for (const L of ['G', 'D']) lot('av' + L, 'metal', corps([[0, -.05, 0, .085, .09, F], [0, -.2, 0, .068, .074, F]], { K: 18, bouts: .1, lis: galon([.1, .9], L0, .05) }));
      groupe('avD', 'hallebarde', enMain, [PI / 2, 0, .48]); lot('hallebarde', 'tissu', cyl(.02, .024, 1.75, [0, .12, 0], BOIS, null, 12)); const H = new T.Shape;
        H.moveTo(0, -.13); H.quadraticCurveTo(.12, -.12, .24, -.2); H.quadraticCurveTo(.32, 0, .24, .2); H.quadraticCurveTo(.12, .12, 0, .13);
        lot('hallebarde', 'metal', plaque(H, .025, F, [-.01, .8, .012], [0, PI, 0]), cone(.05, .24, [0, 1.12, 0], F, null, 8), meche([[.02, .8, 0], [.1, .82, 0], [.16, .76, 0]], .05,
        .015, F, L0), tore(.03, .012, [0, .64, 0], OR, DRESSE, D, 16));
    } },
  // Perline : fillette aux coquillages, panier débordant de sons perdus
  nereide1: { ...enfant, peau: C(0x9a6244), haut: C(0xff9a86), bas: C(0xff9a86), collants: C(0x9a6244), chaussures: C(0x5fc0b8), courtes: 1, bouffant: .5, poseG: 'porte',
    poseD: 'libre', priseG: 1, geste: 'D', poignet: CREME, forme: { joue: 1.1, machoire: .24, nez: .7 }, dec: 5,
    visage: { yeux: { iris: ['#1a4a5a', '#5fe0d0'], h: .06, l: .046, cils: 2 }, sourcils: { c: '#2a1a30', e: .009, y: .08 }, bouche: { ouverte: .9, l: .04 },
      joues: { c: '#d85a4a', r: .042 }, nez: 'rgba(70,25,25,.6)' },
    faire({ lot, groupe, f }) {
      const c = C(0x2c2348), c1 = C(0x4a5a9a); lot('tete', 'tissu', nuque(f, c, -0.5), calotte(f, bordCheveux(.45, .05, -.5), .035, { coul: c }), [[-.6, .25], [-.25, .34], [.1, .3], [.45, .32],
        [.75, .15]].map(([a, y]) => mecheT(f, [[a * .3, .9, .04], [a * .8, .6, .065], [a, y, .045]], .07, c, c1)), [-1,
        1].map(s => [boule([.1, .1, .1], [s * .2, .17, -.06], c, null, 16), tresse([[s * .26, .1, -.06], [s * .33, -.04, -.03], [s * .34, -.2, .02]], .06, c, c1, 7), boule(.03,
        [s * .24, .13, .02], CREME, null, 12)]));
      lot('tete', 'tissu', grille(56, 10, (u, v) => { const a = (u - .5) * 2.3, R = .17 * v * (1 + .07 * cos(a * 11));
        return [-.1 + sin(a) * R * .8, .17 + cos(a) * R * .9, .165 - .05 * v + .02 * v * cos(a * 11)]; }, { coul: (u, v) => mixe(CREME, C(0xffa8a0), v), ferme: false,
        lis: galon([.6, .86], CREME, .03) }));
      lot('torse', 'tissu', Array.from({ length: 13 }, (_, i) => { const a = (i - 6) * .32;
        return boule(.02 + .008 * cos(a), [sin(a) * .13, .57 - .07 * max(0, cos(a)), cos(a) * .125 + .02], [CREME, C(0xffd6dc), C(0xbfeef0)][i % 3], null, 10); }));
        groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.38, .165, .33, C(0xff9a86), C(0xf0705f), { plis: 9, amp: .1, y: .1, K: 96,
        lis: (u, v) => { const w = .84 + .04 * abs(sin(u * D * 7)); return [CREME, .5 + (v - w) * 18]; } }), ceinture(.168, .02, .08, C(0x5fc0b8)));
      groupe('avG', 'panier', [-.02, -.36, -.02], DRESSE); const O = C(0xd8a45a);
        lot('panier', 'tissu', corps([[0, -.2, 0, .1, .08, O], [0, -.08, 0, .15, .12, O]], { K: 24, bouts: .1,
        lis: (u, v) => [CUIR, .5 + (.1 - abs((v * 4 + floor(u * 12) * .5) % 1 - .5)) * 8] }), tore(.15, .018, [0, -.07, 0], O, [PI / 2, 0, 0], D, 26), tore(.14, .012,
        [0, -.07, 0], O, null, PI, 20), [[.05, .03, 0xffa8a0], [-.06, .02, 0xbfeef0], [0, -.04, 0xfff0d8], [.02, .06, 0xc8a8f0]].map(([x, z, q],
        i) => [cone(.045, .1, [x, -.03, z], C(q), [.6 * i, i, .9], 10), boule([.045, .035, .045], [x, -.05, z], C(q), null, 12)]));
    } },
  // Zéro-Neuf, robot d'entretien : écran souriant, balai, antenne
  neonys0: { peau: C(0xe8f0f8), haut: C(0xe8f0f8), haut2: C(0x35b5c0), bas: C(0x4a5a8a), manche: C(0x7a8ab8), gants: C(0xf2c832), chaussures: C(0xf2c832), bottes: 1,
    taille: .94, gros: .3, bras: 1.15, jambes: .8, tete: 1.12, sansOreilles: 1, poseG: 'hanche', poseD: 'tient', priseD: 1, geste: 'D', ombre: C(0xc0d0e8), dec: 1.2,
    formeF: (x, y, z) => { const q = (a, k) => Math.sign(a) * pow(abs(a), .42) * k; return [q(x, .225), q(y, .19) - .01, q(z, .19)]; },
    visage: { encre: '#123048', yeux: { iris: ['#0f8a9a', '#5ffce8', '#d0fff6'], h: .062, l: .05, cils: 0, rond: .72, penche: 0, y: .012, blanc: '#ffffff' },
      sourcils: { c: '#123048', e: .007, y: .1 }, bouche: { y: -.092, l: .042, encre: '#123048', sourire: .6, dents: 0 }, joues: { c: '#ff7ad8', y: -.06, x: .125 },
      nez: 'rgba(0,0,0,0)', fond: x => { x.fillStyle = '#26406a'; x.beginPath(); x.roundRect(-.18, -.152, .36, .3, .05); x.fill(); x.fillStyle = '#b8f6ec'; x.beginPath();
      x.roundRect(-.168, -.14, .336, .276, .04); x.fill(); x.fillStyle = 'rgba(255,255,255,.4)'; for (let i = 0; i < 7; i++) x.fillRect(-.168, -.12 + i * .038, .336, .012); } },
    faire({ lot, groupe, f, zv }) {
      const O = C(0xf2c832), G0 = C(0x7a8ab8); lot('tete', 'tissu', [-1,
        1].map(s => [cyl(.07, .06, .05, [s * .24, 0, 0], O, [0, 0, -s * PI / 2], 20), cyl(.035, .035, .03, [s * .27, 0, 0], G0, [0, 0, PI / 2], 16)]), cyl(.012, .012, .16,
        [.06, .24, 0], G0, [0, 0, -.12], 8), cyl(.06, .045, .03, [.05, .175, 0], O, null, 18), boite([.3, .025, .02], .008, [-.0, .165, .16], C(0x35b5c0)));
        groupe('tete', 'voyant', [.075, .34, 0]); lot('voyant', 'lueur', boule(.035, null, C(0xffa0e0), null, 14));
      lot('torse', 'tissu', boite([.22, .17, .03], .015, [0, .3, zv(.3) + .005], C(0x35b5c0)), [-1,
        1].map(s => tore(.075, .012, [s * .235, .515, 0], O, [0, PI / 2, 0], D, 20)));
        lot('torse', 'lueur', [0, 1, 2, 4].map(i => boite([.022, .03 + .02 * ((i * 3) % 4), .01], .003, [-.07 + i * .035, .3, zv(.3) + .025], [C(0x5ffce8), C(0xffe070),
        C(0xff9ad8), 0, C(0x5ffce8)][i]))); lot('bassin', 'tissu', ceinture(.21, .03, .03, O, .93), [-1,
        1].map(s => cyl(.03, .03, .16, [s * .21, -.1, 0], [C(0xff7ab0), 0, C(0x5fc8f0)][s + 1], null, 12)));
      groupe('avD', 'balai', enMain, DRESSE); lot('balai', 'tissu', cyl(.014, .014, 1.2, [0, .1, 0], BOISC, null, 10), boite([.26, .05, .07], .015, [0, -.5, 0], C(0xd8483c)),
        Array.from({ length: 9 }, (_, i) => meche([[-.11 + i * .0275, -.51, 0], [-.115 + i * .029, -.57, .005], [-.12 + i * .03, -.63, .01]], .019, .03, O, C(0xffe890),
        { profil: t => .7 + .3 * t, N: 4, K: 6 })));
    }, bouge(n, t, s) { n.voyant.scale.setScalar(1 + .25 * max(0, sin(t * 5))); n.balai.rotation.z = .1 * sin(t * 1.9) * (1 - s.v); } },
  // Corbeline, jardinière des tombes : grand chapeau, nattes noires, arrosoir et jonquilles
  noctaria1: { taille: .86, tete: 1.18, jambes: .88, peau: C(0xf4d8d0), haut: C(0x4a3f78), bas: C(0x4a3f78), manche: C(0x5e5296), bouffant: .5, chaussures: C(0x3f7a5a),
    bottes: 1, poseG: 'porte', poseD: 'tient', priseG: .8, priseD: 1, geste: 'G', poignet: C(0xf4eefa), forme: { joue: .7, machoire: .34, nez: .75 }, dec: 1.4,
    visage: { yeux: { iris: ['#3a2a6a', '#a890f0'], h: .056, l: .045, cils: 2, lourd: .2 }, sourcils: { c: '#241a38', e: .009, penche: -.18, y: .078 }, bouche: { l: .032,
      sourire: .5 }, joues: { c: '#ff8a9a', r: .036 } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0x2a2040), c1 = C(0x5a4a90), P = C(0xe8c878);
        lot('tete', 'tissu', nuque(f, c, -0.55), calotte(f, bordCheveux(.45, 0, -.55), .032, { coul: c }), [[-.75, .1], [-.42, .3], [-.12, .22], [.18, .22], [.48, .3],
        [.8, .1]].map(([a, y]) => mecheT(f, [[a * .6, .62, 0], [a * .85, .48, .015], [a, y + .02, .035]], .062, c, c1)), [-1,
        1].map(s => tresse([[s * .2, -.12, .02], [s * .25, -.24, .07], [s * .23, -.42, .13]], .055, c, c1, 9)),
        grille(56, 14, (u, v) => { const a = u * D, k = min(1, v / .45), q = max(0, (v - .45) / .55), R = .225 * pow(sin(k * PI / 2), .6) + .24 * q;
          return [sin(a) * R, .325 - .17 * pow(k, 3) - .05 * q * q + .025 * q * sin(a * 3 + 1), cos(a) * R]; }, { coul: (u, v) => mixe(P, C(0xc89a50), .5 + .5 * sin(v * 50)),
          lis: (u, v) => [C(0x7a4fb0), .5 + (.06 - abs(v - .38)) * 22] }), meche([[-.2, .17, .1], [-.32, .28, .06], [-.4, .42, -.04], [-.4, .52, -.14]], .05, .012, C(0x2a2a50),
          C(0x5a6ac0)));
      const jonq = (x, y, z, k) => [cyl(.005 * k, .005 * k, .16 * k, [x, y - .08 * k, z], C(0x4f9a54), null, 6), Array.from({ length: 6 },
        (_, i) => { const a = i / 6 * D; return meche([[x, y, z], [x + cos(a) * .03 * k, y + sin(a) * .03 * k, z + .008], [x + cos(a) * .06 * k, y + sin(a) * .06 * k,
        z + .002]], .02 * k, .006, C(0xffe04a), C(0xfff08a), { N: 5, K: 6 }); }), cyl(.013 * k, .024 * k, .035 * k, [x, y, z + .022 * k], C(0xff9a2a), DRESSE, 12)];
        lot('tete', 'tissu', jonq(.16, .18, .2, .9), jonq(.23, .19, .12, .75));
      lot('torse', 'tissu', [-1, 1].map(s => meche([[0, .605, .08], [s * .07, .6, .12], [s * .12, .56, .12]], .055, .012, C(0xf4eefa), C(0xf4eefa),
        { profil: t => .5 + .5 * sin(t * PI) })), grille(20, 12, (u, v) => { const a = (u - .5) * 2, y = .42 - v * .42;
        return [sin(a) * .19 * (.7 + .3 * v), y, cos(a) * (zv(y) + .02)]; }, { coul: C(0x5f9a6a), ferme: false })); groupe('bassin', 'jupe');
        lot('jupe', 'tissu', jupe(.6, .17, .33, C(0x4a3f78), C(0x342a60), { plis: 9, lis: galon([.93], C(0xa890f0), .03) }), tablier(.6, .17, .33, { plis: 9 }, C(0x5f9a6a),
          { v1: .68,
        lis: (u, v) => [C(0x3f7a5a), .5 + (.035 - min(u, 1 - u, 1 - v)) * 28] }), ceinture(.18, .018, .03, C(0x3f7a5a), .86));
      groupe('avG', 'bouquet', enMain, DRESSE); lot('bouquet', 'tissu', [[0, .2, 0], [.07, .16, .02], [-.07, .17, .02], [.02, .13, .06]].map(q => jonq(...q, 1.1)),
        meche([[0, -.06, 0], [0, .02, .01], [.0, .08, .01]], .04, .035, C(0x4f9a54), C(0x7ac070)));
      groupe('avD', 'arrosoir', [0, -.34, 0], DRESSE); const A = C(0x5fa8b8);
        lot('arrosoir', 'tissu', tore(.075, .013, [0, -.03, 0], A, [0, PI / 2, 0], PI, 18), corps([[0, -.22, 0, .1, .1, A], [0, -.05, 0, .085, .085, A]],
        { K: 22, bouts: .1, lis: galon([.25, .85], CREME, .04) }),
        corps([[0, -.17, .08, .024, .024, A], [0, -.08, .19, .018, .018, A], [0, -.0, .25, .018, .018, A], [0, .025, .27, .045, .045, A]], { K: 12, bouts: 0 }));
    }, bouge(n, t, s) { n.arrosoir.rotation.x = -n.avD.rotation.x - n.brasD.rotation.x - n.torse.rotation.x + sin(t * 1.8) * .06; } },
  // Madame Bécarre, directrice du conservatoire : lunettes au bout du nez, chignon, châle, baguette
  becarre: { peau: C(0xf2cdb4), haut: C(0x7a3f6a), bas: C(0x7a3f6a), chaussures: C(0x4a2a4a), taille: .93, age: 1, voute: .07, evase: .02, poignet: CREME, poseG: 'hanche',
    poseD: 'tient', priseD: 1, geste: 'D', forme: { machoire: .34, joue: .35, nez: 1.35, long: 1.04 }, dec: .7,
    visage: { yeux: { iris: ['#2a4a6a', '#7ab8d8'], h: .044, l: .041, cils: 2, lourd: .25, y: 0 }, sourcils: { c: '#c8b8cc', e: .009, penche: .12, y: .084 }, bouche: { l: .04,
      sourire: .7, y: -.136, encre: '#8a2f48' }, joues: { c: '#ff8a90', r: .034 } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0xf2ecf6), c1 = C(0xb8a8cc), V0 = C(0x2f8f86), V1 = C(0x1f6a70);
        lot('tete', 'tissu', calotte(f, bordCheveux(.52, .1, -.5), .032, { coul: (a, v) => mixe(c, c1, v * .5) }), [-1,
        1].flatMap(s => [mecheT(f, [[s * .03, .74, .035], [s * .5, .56, .05], [s * 1.05, .28, .04], [s * 1.5, -.1, .025]], .062, c, c1), mecheT(f,
        [[s * .03, .85, .035], [s * .7, .7, .05], [s * 1.3, .4, .04]], .06, c1, c)]), tirees(f, c, [PI, .86], { n: 12, bas: -.47 }), boule([.115, .1, .11], [0, .29, -.07], c,
          null, 22), tore(.085, .036, [0, .27, -.07], c1,
        [1.35, 0, 0], D, 28), mecheT(f, [[1.15, .1, .02], [1.2, -.2, .035], [1.1, -.45, .03]], .018, c, c1), cyl(.008, .008, .34, [0, .3, -.06], EBENE, [0, 0, 1.15], 8),
        boule(.022, [-.155, .37, -.06], C(0xd8483c), null, 12));
      lot('tete', 'metal', lunettes(f, .043, OR, { y: -.052, x: .066 }), fil([[.21, -.03, .0], [.25, -.16, .02], [.19, -.26, .08]], .004, OR, 12), [-1,
        1].map(s => boule(.015, [s * .222, -.085, .01], OR, null, 10)));
      lot('torse', 'tissu', corps([[0, .57, .0, .085, .08, CREME], [0, .66, .012, .072, .07, CREME]], { K: 22 }), grille(64, 18,
        (u, v) => { const a = .28 + u * (D - .56), dv = (1 + cos(a)) / 2, R = .12 + .17 * pow(v, .5);
        return [sin(a) * R * 1.4, .61 - (.2 + .2 * dv + .12 * pow(1 - dv, 2)) * v + .012 * sin(a * 9) * v, cos(a) * R * .88]; }, { coul: (u, v) => mixe(V0, V1, v),
        ferme: false, lis: (u, v) => [C(0xf2c86a), max(.5 + (.022 - abs(v - .86)) * 28, .5 + (.018 - min(u, 1 - u)) * 28)], onde: (u, v) => v * v * .12 }),
        Array.from({ length: 26 }, (_, i) => { const a = .34 + i / 25 * (D - .68), dv = (1 + cos(a)) / 2, y = .61 - (.2 + .2 * dv + .12 * pow(1 - dv, 2));
        return cyl(.006, .011, .05, [sin(a) * .406, y - .022, cos(a) * .255], C(0xf2c86a), null, 6); }));
        lot('torse', 'metal', boule([.036, .036, .014], [0, .54, .17], OR, null, 18)); lot('torse', 'tissu', boule([.024, .024, .016], [0, .54, .176], C(0xc83a6a), null, 14));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.8, .175, .32, C(0x7a3f6a), C(0x54284e), { plis: 9, lis: galon([.9, .95], C(0xf2c86a), .012), N: 28 }),
        ceinture(.172, .016, .04, C(0x54284e))); lot('jupe', 'metal', tore(.035, .006, [.16, -.05, .1], OR, [0, .9, 0], D, 16), [0, 1,
        2].map(i => boite([.012, .09, .01], .003, [.165 + i * .01, -.12, .1 - i * .018], [OR, ARGENT, OR][i], [0, 0, (i - 1) * .25])));
      groupe('avD', 'baguette', enMain, DRESSE); lot('baguette', 'tissu',
        corps([[0, -.04, 0, .015, .015, EBENE], [0, .03, 0, .012, .012, CREME], [0, .34, 0, .005, .005, CREME]], { K: 10 }));
    }, bouge(n, t, s) { n.avD.rotation.y += .12 * sin(t * PI) * (1 - s.v); } },
  // Philomène Virgule, bibliothécaire : tailleur, plume au chapeau, clarinette et registre
  sorcier1: { peau: C(0xc89070), haut: C(0x7a2f4a), bas: C(0x3a2a48), chaussures: C(0x3a2030), taille: 1.03, epaules: .93, poseG: 'porte', poseD: 'tient', priseG: .3,
    priseD: 1, geste: 'D', poignet: CREME, forme: { machoire: .38, long: 1.05, nez: 1.2, joue: 0 }, dec: 2.9,
    visage: { yeux: { iris: ['#2a4a3a', '#6ac09a'], h: .045, l: .042, cils: 2, penche: .14, lourd: .4 }, sourcils: { c: '#3a2030', e: .009, penche: .22, y: .078 },
      bouche: { l: .032, sourire: .25, encre: '#7a2038' }, joues: { c: '#d8604a', r: .028 } },
    faire({ lot, groupe, f, zv }) {
      const c = C(0x3a2434), c1 = C(0x6a4058); lot('tete', 'tissu', calotte(f, bordCheveux(.5, .05, -.5), .026, { coul: c }), [-1,
        1].map(s => mecheT(f, [[s * .02, .5, .012], [s * .5, .38, .035], [s * 1.05, .06, .03], [s * 1.4, -.22, .02]], .055, c, c1)), tirees(f, c, [PI, -.2], { bas: -.5,
          tempe: .1, n: 13, e: .03 }), boule([.1, .09, .09], [0, -.05, -.25], c, null,
        18), tore(.065, .028, [0, -.05, -.3], c1, null, D, 22), chapeau(C(0x8a3a5a), C(0x5a2040),
        { h: .66, bord: .37, r: .24, penche: [.05, .03, -.1], ruban: CREME, y: .12, mou: .015 }), meche([[.19, .18, .1], [.3, .36, .05], [.36, .56, -.04], [.34, .72, -.14]], .055,
        .012, CREME, C(0xf0d8e8)), cone(.008, .1, [.16, .12, .12], EBENE, [0, 0, 2.7], 6));
        lot('tete', 'metal', lunettes(f, .05, OR, { y: -.015 }), [-1, 1].map(s => fil([[s * .205, -.01, .02], [s * .24, -.16, .03], [s * .18, -.3, -.04]], .004, OR, 12)));
      lot('torse', 'tissu', [-1, 1].map(s => meche([[s * .03, .62, .085], [s * .085, .5, .145], [s * .06, .32, .16], [s * .01, .18, .145]], .045, .012, C(0x5a2040),
        C(0x5a2040), { dehors: [s * .3, 0, 1] })), Array.from({ length: 6 }, (_, i) => boule([.05 - i * .004, .03, .03], [0, .6 - i * .038, .1 + i * .012], CREME, null, 12)));
        lot('torse', 'metal', boule([.022, .028, .012], [0, .61, .135], C(0x5fd0b0), null, 12));
      groupe('bassin', 'jupe'); lot('jupe', 'tissu', jupe(.7, .172, .24, C(0x3a2a48), C(0x2a1e38), { plis: 6, amp: .04, lis: rayures(16, C(0x5a4470), .08) }), jupe(.2, .18,
        .25, C(0x7a2f4a), C(0x5a2040), { y: .09, serre: .032, ouvre: .35, plis: 5, onde: 0, lis: (u, v) => [CREME, .5 + (.02 - min(u, 1 - u, 1 - v)) * 30] }));
      groupe('avG', 'registre', [-.05, -.33, .05], DRESSE); lot('registre', 'tissu', boite([.2, .26, .06], .01, null, C(0x2f6a5a), [.25, 0, .1]), boite([.185, .24, .045], .004,
        [.012, 0, .0], CREME, [.25, 0, .1]), plaque(etoile(4, .045, .015), .006, OR, [0, 0, .034], [.25, 0, .1])); groupe('avD', 'clarinette', enMain, DRESSE);
        lot('clarinette', 'tissu', corps([[0, -.3, 0, .05, .05, EBENE], [0, -.24, 0, .026, .026, EBENE], [0, .2, 0, .02, .02, EBENE], [0, .32, 0, .012, .012, EBENE]], { K: 14,
        bouts: .1 })); lot('clarinette', 'metal', [-.2, -.05, .1, .21].map(y => tore(.024, .006, [0, y, 0], ARGENT, DRESSE, D, 14)), [-.13, -.09, .02, .06,
        .15].map(y => boule([.012, .012, .008], [0, y, .024], ARGENT, null, 8)));
    } },
};
// les jumelles Dièse et Bémol : même silhouette, couleurs échangées
const jumelle = (c0, c1, cheveu, s, notes2) => ({ taille: .84, tete: 1.2, jambes: .9, peau: C(0xf2c4a0), haut: c0, bas: c1, manche: CREME, collants: c1, chaussures: c0,
  bottes: 1, poseG: s > 0 ? 'hanche' : 'tient', poseD: s > 0 ? 'tient' : 'hanche', priseG: s > 0 ? .5 : 1, priseD: s > 0 ? 1 : .5, geste: s > 0 ? 'D' : 'G', penche: 0,
  frappe: 'deux', forme: { joue: .8, machoire: .3, nez: .75 }, dec: s > 0 ? 0 : 1.3,
  visage: { yeux: { iris: s > 0 ? ['#8a3a10', '#ffb04a'] : ['#1a4a8a', '#7ad0ff'], h: .056, l: .044, cils: 2 }, sourcils: { c: '#4a2a4a', e: .009, penche: s * .1, y: .078 },
    bouche: { l: .04, ...(s > 0 ? { ouverte: .85 } : { sourire: .7 }) }, joues: { r: .038 } },
  faire({ lot, groupe, f }) {
    const h1 = mixe(cheveu, CREME, .35); lot('tete', 'tissu', nuque(f, cheveu, -.55), calotte(f, bordCheveux(.45, 0, -.55), .034, { coul: cheveu, K: 36 }), [[-.7, .1], [-.35, .28], [0, .24],
      [.35, .28], [.7, .1]].map(([a, y]) => mecheT(f, [[a * .7 + s * .05, .62, 0], [a * .85, .48, .02], [a, y, .04]], .07, cheveu, h1)), mecheT(f,
      [[s * 1.35, .3, .05], [s * 1.5, .1, .1], [s * 1.5, -.05, .16]], .06, cheveu, h1),
      meche([[s * .24, .06, -.02], [s * .38, .06, -.03], [s * .43, -.12, 0], [s * .36, -.36, .04]], .09, .06, cheveu, h1), tore(.045, .02, [s * .25, .06, -.02], c1,
      [0, 0, PI / 2 * 0], D, 16), chapeau(c0, c1, { h: .55, bord: .36, penche: [-s * .16, 0, -.1], ruban: OR, y: .13, mou: .03 }),
      s > 0 ? [-1, 1].map(k => [cyl(.009, .009, .15, [k * .022, .27, .222], CREME, [-.12, 0, 0], 6), boite([.1, .02, .012], .004, [0, .27 + k * .025, .23], CREME,
        [-.12, 0, .2])]) : fil([[-.03, .35, .2], [-.03, .22, .23], [.03, .23, .232], [.035, .265, .226], [-.03, .27, .222]], .009, CREME, 20));
    lot('torse', 'tissu', grille(44, 4, (u, v) => { const a = u * D, R = .075 + .12 * v; return [sin(a) * R, .625 - .05 * v + .014 * v * cos(a * 10), cos(a) * R * .85]; },
      { coul: CREME }), boule([.03, .03, .018], [0, .57, .13], OR, null, 12)); groupe('bassin', 'jupe');
      lot('jupe', 'tissu', jupe(.36, .17, .33, c0, mixe(c0, c1, .3), { plis: 10, amp: .09, lis: galon([.86, .95], c1, .03), K: 60 }), ceinture(.17, .018, .05, c1));
    const L = s > 0 ? 'avD' : 'avG'; groupe(L, 'objet', enMain, DRESSE);
      lot('objet', 'tissu', notes2 ? [corps([[0, -.12, 0, .016, .016, c1], [0, .34, 0, .016, .016, c1]], { K: 12, lis: galon([.1, .5, .85], OR, .03) }), [0, 1, 2, 3,
      4].map(i => boule(.007, [0, .08 + i * .04, .015], EBENE, null, 6))] : [tore(.15, .024, [0, .14, 0], c0, [0, 0, 0], D, 32), cyl(.145, .145, .014, [0, .14, 0], CREME,
      DRESSE, 28), Array.from({ length: 8 }, (_, i) => cyl(.026, .026, .012, [cos(i * .785) * .155, .14 + sin(i * .785) * .155, 0], OR, [0, i * .785, 0], 10))]);
  } });
const DUO = [jumelle(C(0xf2784a), C(0x3a5ab8), C(0xf2b84a), 1, true), jumelle(C(0x4a78d8), C(0xe8623c), C(0x6a4ab0), -1, false)];

const REGIONS = ['sylvaria', 'jazzara', 'volkaris', 'nereide', 'solmara', 'neonys', 'noctaria'], TOUS = { ...HABITANTS, ...SORCIERS, ...HISTOIRE };
export const CREER = Object.fromEntries(Object.entries(TOUS).map(([id, d]) => [id, g => humain(g, { ...d, cle: 'visage-' + id })]));
CREER.sorcier3 = g => { g.userData.duo = DUO.map((d, i) => { const o = grp(g, '', [i ? .5 : -.5, 0, i ? -.05 : .05], [0, i ? -.18 : .18, 0]), h = new T.Group; o.add(h);
  humain(h, { ...d, cle: 'visage-jumelle' + i }); return h; }); };
CREER.habitant = (g, { region = 'sylvaria', variante = 0 } = {}) => CREER[(REGIONS.includes(region) ? region : 'sylvaria') + (variante ? 1 : 0)](g);
export function animer(g, t, te, etat, id) {
  // Bémol réagit un peu après Dièse
  if (g.userData.duo) { g.userData.duo.forEach((h, i) => animer(h, t + i * .9, etat === 'attaque' || !i ? te : max(0, te - .12), etat, id)); return; }
  temps.value = t; const n = noms(g), s = humeur(g, t, te, etat); expression(n, s.expr); animHumain(g, n, t, s, te);
}
