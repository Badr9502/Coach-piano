// Violoniste déchu et Maestro du Silence. Regardent vers +Z. `g.userData.phase` (1 à 3) change posture et apparence.
// Le début du fichier est une petite boîte à outils de sculpture pour géants, partagée avec boss3.js.
import { T, mergeGeometries, C, mixe, lisse, place, tissu, surface, ruban, grp } from '../formes.js';
import { calque, visage, expression } from './echos2.js';
const { sin, cos, PI, max, min, pow, abs, sqrt, exp, sign } = Math;
export const V = (x, y, z) => new T.Vector3(x, y, z), va = a => V(a[0], a[1], a[2]);
export const cloche = (x, y, cx, cy, l, h) => exp(-(pow((x - cx) / l, 2) + pow((y - cy) / h, 2)));
// valeur lissée dans une liste de paliers (nombres ou couleurs), v de 0 à 1
export const palier = (L, v) => {
  if (L.length === 1) return L[0].isColor ? L[0].clone() : L[0]; const x = max(0, min(1, v)) * (L.length - 1), i = min(L.length - 2, Math.floor(x)), f = lisse(0, 1, x - i);
  return L[0].isColor ? L[i].clone().lerp(L[i + 1], f) : L[i] + (L[i + 1] - L[i]) * f;
};

// ---------------------------------------------------------------- assemblage : une seule pièce par groupe et par matière
const MATIERES = {
  peint: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: T.DoubleSide }),
  verni: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .12, side: T.DoubleSide }),
  metal: () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .5, side: T.DoubleSide }),
  tissu: () => tissu,
  // s'ajoute à l'image : noir = invisible
  halo: () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
  lueur: () => new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
};
export function peindre(geo, c) {
  const p = geo.attributes.position, a = new Float32Array(p.count * 3), fn = typeof c === 'function';
  for (let i = 0; i < p.count; i++) (fn ? c(p.getX(i), p.getY(i), p.getZ(i)) : c).toArray(a, i * 3);
  geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo;
}
export function atelier(g) {
  const L = new Map, mats = g.userData.mats = {};
  // ajoute une ou plusieurs géométries ; `cl` : nom de matière, avec suffixe libre pour une copie animable (« lueur:cœur »)
  const p = (gr, geo, c, cl = 'peint') => {
    const k = gr.uuid + cl; if (!L.has(k)) L.set(k, { gr, cl, geos: [] });
    for (const q of [geo].flat(3)) {
      if (c && !(q.attributes.color && !q.attributes.uv)) peindre(q, c); q.deleteAttribute('uv'); const n = q.attributes.position.count;
      if (!q.index) q.setIndex([...Array(n).keys()]);
      if (cl.startsWith('tissu')) { if (!q.attributes.onde) q.setAttribute('onde', new T.BufferAttribute(new Float32Array(n), 1));
        if (!q.attributes.lisere) q.setAttribute('lisere', new T.BufferAttribute(new Float32Array(n * 4), 4)); }
      else { q.deleteAttribute('onde'); q.deleteAttribute('lisere'); }
      L.get(k).geos.push(q);
    }
  };
  const fini = () => {
    for (const { gr, cl, geos } of L.values()) {
      const m = mats[cl] ??= MATIERES[cl.split(':')[0]](), o = new T.Mesh(mergeGeometries(geos), m); const nue = /^(lueur|halo)/.test(cl); o.castShadow = !nue;
        o.userData.sansTrait = nue;
      o.frustumCulled = false; gr.add(o);
    }
  };
  return { p, fini, mats };
}
// image miroir selon X, faces remises à l'endroit
export function miroir(geo) {
  geo = geo.clone(); geo.applyMatrix4(new T.Matrix4().makeScale(-1, 1, 1)); if (!geo.index) geo.setIndex([...Array(geo.attributes.position.count).keys()]);
  const I = geo.index; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, a); } return geo;
}

// ---------------------------------------------------------------- volumes
// boyau : volume rond balayé le long d'une courbe ; R rayons, c couleurs (listes de paliers) ; ex, ez aplatissent ; cote fixe l'axe large
export function boyau(pts, R, c, { K = 10, N = 0, ex = 1, ez = 1, cote = null, rond = true, onde = 0, tension } = {}) {
  R = [R].flat(); c = [c].flat(); N ||= max(6, pts.length * 5);
  const cr = new T.CatmullRomCurve3(pts.map(va), false, tension === undefined ? 'centripetal' : 'catmullrom', tension), Lg = cr.getLength(), r0 = min(R[0], Lg * .4) / Lg,
    r1 = min(R.at(-1), Lg * .4) / Lg;
  const ts = []; if (rond) ts.push(0, r0 * .06, r0 * .3, r0 * .65); for (let i = 0; i <= N; i++) ts.push(rond ? r0 + (1 - r0 - r1) * i / N : i / N);
    if (rond) ts.push(1 - r1 * .65, 1 - r1 * .3, 1 - r1 * .06, 1);
  const P = [], co = [], I = [], on = [], c0 = cote && va(cote); let n = null;
  ts.forEach((s, i) => {
    const p = cr.getPointAt(s), d = cr.getTangentAt(s), k = s < r0 ? sqrt(max(0, 1 - pow(1 - s / r0, 2))) : s > 1 - r1 ? sqrt(max(0, 1 - pow(1 - (1 - s) / r1, 2))) : 1,
      r = palier(R, s) * (rond ? k : 1), q = palier(c, s);
    if (c0) n = c0.clone(); else n ??= abs(d.y) < .9 ? V(0, 1, 0) : V(1, 0, 0); n = n.addScaledVector(d, -n.dot(d)).normalize(); const b = V(0, 0, 0).crossVectors(d, n);
    for (let j = 0; j <= K; j++) { const a = -j / K * 2 * PI, x = p.clone().addScaledVector(n, cos(a) * r * ex).addScaledVector(b, sin(a) * r * ez);
      P.push(x.x, x.y, x.z); co.push(q.r, q.g, q.b); on.push(onde * s * s); }
    if (i) for (let j = 0; j < K; j++) { const a = (i - 1) * (K + 1) + j, e = a + K + 1; I.push(a, e, a + 1, a + 1, e, e + 1); }
  });
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(co, 3));
    if (onde) g.setAttribute('onde', new T.Float32BufferAttribute(on, 1));
  g.setIndex(I); g.computeVertexNormals(); return g;
}
// robe ou cape autour de l'axe ; ouvre : demi-ouverture à l'avant ; dents, dech : lambeaux du bas ; vent : traîne ; c : couleurs de haut en bas ; bord : galon fin
export function robe({ y0, y1, r, z = 1, plis = 8, amp = .16, ouvre = 0, vent = [0, 0], dents = 0, dech = .5, c, bord = null, lg = .035, s = 0, onde = .8, K = 110,
  N = 16, leve = 0, creux = .3 }) {
  const pli = (a, v) => sin(a * plis + s + v * 1.2) * .7 + sin(a * plis * 1.7 + s * 2 + v * 2) * .4, bas = a => { if (!dents) return 0;
    const q = a / (2 * PI) * dents + s, i = Math.floor(q), t = abs((q - i) * 2 - 1), h = .5 + .5 * sin(i * 12.9 + s * 7); return dech * (pow(t, 1.5) * .8 + h * .45); };
  const L = [ouvre].flat(), ang = (u, v) => { const o = L[0] + (L.at(-1) - L[0]) * v; return o + u * 2 * (PI - o); }, T0 = v => pow(v, .9);
  return surface(K, N, (u, w) => {
    const v = T0(w), a = ang(u, v), arr = (1 - cos(a)) / 2, R = palier(r, v) * (1 + amp * pow(v, 1.3) * pli(a, v)), e = v * v * (.3 + arr * .9);
    return [sin(a) * R + vent[0] * e, y0 + (y1 - y0) * v + (bas(a) + leve * (.3 + arr)) * pow(v, 3), cos(a) * R * z + vent[1] * e];
  }, (u, w) => palier(c, T0(w)).multiplyScalar(1 + creux * pli(ang(u, T0(w)), T0(w)) * pow(w, .7)), (u, w) => w * w * onde,
    bord && ((u, w) => [bord, max(-1, .5 + (w - 1 + lg) * 30, L[0] ? .5 + (.007 - min(u, 1 - u)) * 90 : 0)]));
}
export const boule = (r, p = [0, 0, 0], e = 1, rot = [0, 0, 0], K = r < .05 ? 8 : r < .13 ? 12 : 16) => place(new T.SphereGeometry(r, K, Math.round(K * .7)), p, rot, e);
export const anneau = (r, e, p = [0, 0, 0], rot = [0, 0, 0], ec = 1, K = 36) => place(new T.TorusGeometry(r, e, 7, K), p, rot, ec);
export const tourne = (prof, K = 24, p = [0, 0, 0], rot = [0, 0, 0], e = 1) => place(new T.LatheGeometry(prof.map(a => new T.Vector2(...a)), K), p, rot, e);
export const plaque = (pts, ep, { bis = .02, lisse: li = true, seg = 24, trous = [] } = {}) => {
  const f = P => { const s = new T.Shape; if (li) { const q = new T.CatmullRomCurve3(P.map(([x, y]) => V(x, y, 0)), true, 'catmullrom', .5).getPoints(P.length * 3);
    s.setFromPoints(q.slice(0, -1).map(a => new T.Vector2(a.x, a.y))); } else s.setFromPoints(P.map(a => new T.Vector2(...a))); return s; };
  const s = f(pts); s.holes = trous.map(f); return new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: bis > 0, bevelSize: bis, bevelThickness: bis, bevelSegments: 1,
    curveSegments: seg }).translate(0, 0, -ep / 2);
};

// ---------------------------------------------------------------- mains : longueur 1, doigts vers +Z, paume vers -Y, pouce côté +X (main droite)
export function mainFine({ courbe = [.3, .3, .3, .3], pouce = .4, ecart = 1, gros = 1, c, ongle, ombre, os = false, gauche = false } = {}) {
  const L = [], o2 = ombre || c.clone().multiplyScalar(.72), osselet = (a, b, r) => boyau([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b],
    [r * 1.25, r * .62, r * 1.15], [c, o2, c], { K: 8, N: 6 });
  const doigt = (base, dirs, lg, r) => {
    const P = [base]; dirs.forEach((d, i) => P.push(P[i].map((x, j) => x + d[j] * lg[i])));
    if (os) { for (let i = 0; i < 3; i++) L.push(osselet(P[i], P[i + 1].map((x, j) => x - dirs[i][j] * r * .5), r)); return; }
    // jointures légèrement renflées, bout effilé, ongle
    L.push(boyau(P, [r * 1.05, r * .95, r * 1.08, r * .88, r * .98, r * .84, r * .7], [c, c, c, c], { K: 7, N: 9 }));
    if (ongle) { const d = va(dirs[2]), h = V(0, 1, 0).addScaledVector(d, -d.y).normalize(),
      q = P[3].map((x, j) => x - d.toArray()[j] * r * .75 + h.toArray()[j] * r * .52); const n = new T.SphereGeometry(r * .62, 7, 5); n.scale(.95, .32, 1.35);
      n.applyMatrix4(new T.Matrix4().makeBasis(V(0, 0, 0).crossVectors(h, d), h, d).setPosition(...q)); L.push(peindre(n, ongle)); }
  };
  for (let k = 0; k < 4; k++) {
    const lg = [.45, .51, .47, .36][k], s = (1.35 - k) * .13 * ecart, w = courbe[k]; let a = w * .55 - .06; const dirs = [];
      for (let i = 0; i < 3; i++) { if (i) a += w * (i === 1 ? 1.1 : .8); dirs.push([sin(s) * cos(a), -sin(a), cos(s) * cos(a)]); }
    const base = [.158 - k * .103, -.005 - (k === 3 ? .012 : 0), .45 - [.012, 0, .014, .05][k]];
      doigt(base, dirs, [lg * .44, lg * .31, lg * .25], (.056 - k * .003) * gros * (os ? .8 : 1));
    if (os) L.push(osselet([.05 - k * .035, 0, .08], base, .042));
  }
  const m = (a, b) => { const d = V(0, 0, 0).lerpVectors(va(a), va(b), pouce).normalize(); return d.toArray(); };
  doigt([.15, -.03, .14], [m([.85, -.05, .5], [.45, -.6, .55]), m([.6, -.1, .75], [-.05, -.65, .7]), m([.4, -.1, .9], [-.4, -.45, .75])], [.2, .17, .13],
    .064 * gros * (os ? .85 : 1));
  if (os) L.push(peindre(boule(.09, [0, 0, .04], [1.2, .6, .8]), c));
  else { // paume galbée, éminence du pouce, poignet
    const p = new T.SphereGeometry(1, 16, 12), q = p.attributes.position; for (let i = 0; i < q.count; i++) { let x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      const f = v => sign(v) * pow(abs(v), .72), t = (z + 1) / 2;
      q.setXYZ(i, f(x) * (.135 + .075 * t) + .005, f(y) * .072 * (1.15 - .25 * t) - (y < 0 ? -.025 * (1 - x * x) * t : 0), .22 + f(z) * .26); }
    p.deleteAttribute('uv'); p.computeVertexNormals();
      L.push(peindre(p, (x, y) => mixe(c, o2, lisse(.02, -.06, y) * .5)), peindre(boule(.088, [.115, -.045, .17], [.8, .75, 1.35], [0, .4, 0]), c),
      boyau([[0, 0, -.16], [0, 0, .1]], [.098, .105, .1], [c, c], { K: 12, N: 4, ex: .78, cote: [0, 1, 0] }));
  }
  L.forEach(x => { x.deleteAttribute('uv'); if (!x.index) x.setIndex([...Array(x.attributes.position.count).keys()]); }); const g = mergeGeometries(L);
    return gauche ? miroir(g) : g;
}

// ---------------------------------------------------------------- têtes : ovale sculpté, repère du visage x, y de -1 à 1
export function tete({ l = .45, h = .62, p = .5, c, ombre = C(0x6a4a70), rose = C(0xd9806a), nez = .34, nezL = 1, orbite = .2, arcade = .1, pommette = .09, creux = .1,
  menton = .12, machoire = .42, bouche = .06, rides = 0, K = 70, N = 52 }) {
  const relief = (x, y) => {
    const X = abs(x), t = lisse(.32, -.2, y) * (y < -.2 ? lisse(-.335, -.2, y) : 1), wn = (.075 + .05 * lisse(.2, -.2, y)) * nezL;
    return -orbite * cloche(X, y, .37, .13, .19, .13) + arcade * cloche(X, y, .36, .33, .27, .07) + nez * t * exp(-pow(x / wn, 2)) + nez * .27 * cloche(X, y, .125 * nezL,
      -.215, .055, .06) + pommette * cloche(X, y, .55, -.08, .2, .14)
      - creux * cloche(X, y, .56, -.42, .18, .2) + bouche * cloche(x, y, 0, -.5, .28, .16) + menton * cloche(x, y, 0, -.85, .22, .14) - .03 * cloche(x, y, 0, -.66, .2,
        .05) - rides * .05 * cloche(X - .28, y + .4 + (X - .28) * .9, 0, 0, .05, .14);
  };
  const f = (x, y, z) => { const av = lisse(0, .4, z), t = 1 - machoire * pow(lisse(.05, -1, y), 1.5) - .04 * lisse(.4, 1, y);
    return [x * l * t * (1 + (z < 0 ? .05 * -z : 0)), y * h, (z > 0 ? z * p * (.92 - .1 * lisse(0, -1, y)) : z * p * 1.12 * (1 - .4 * lisse(.1, -.8, y))) + relief(x,
    y) * av * l]; };
  const pt = (x, y, e = 0) => { const z = sqrt(max(0, 1 - x * x - y * y)), q = f(x, y, z); if (!e) return q;
    const d = .02, a = va(f(x + d, y, sqrt(max(0, 1 - (x + d) ** 2 - y * y)))), b = va(f(x, y + d, sqrt(max(0, 1 - x * x - (y + d) ** 2)))), o = va(q),
    n = a.sub(o).cross(b.sub(o)).normalize(); return o.addScaledVector(n, e).toArray(); };
  const teint = (x, y, z) => { const X = abs(x), av = lisse(0, .3, z);
    return c.clone().lerp(ombre, av * min(.8, .55 * cloche(X, y, .37, .12, .2, .13) + .3 * cloche(X, y, .6, -.42, .16, .2) * (creux > .05 ? 1 : .3) + .45 * cloche(X, y,
    .1, -.3, .1, .035)) + .25 * lisse(-.7, -1, y)).lerp(rose, av * (.32 * cloche(X, y, .55, -.14, .2, .13) + .3 * cloche(x, y, 0, -.19, .1, .08))); };
  const boite = (a, b) => [sin(a) * cos(b), sin(b), cos(a) * cos(b)], dir = (u, v) => { const s = u * 2 - 1; return boite(PI * s * (.42 + .58 * s * s), (.5 - v) * PI); };
  return { l, h, p, pt, f, relief, geo: surface(K, N, (u, v) => f(...dir(u, v)), (u, v) => teint(...dir(u, v))),
    // trait posé sur la peau : lèvres, sourcils, rides
    trait: (pts, r, co, o = {}) => boyau(pts.map(([x, y]) => pt(x, y, o.haut ?? 0)), r, co, { K: 6, N: 9, ...o }) };
}
// œil complet : globe, iris, pupille, reflets, paupières et cil ; s = -1 droite, 1 gauche ; ouvre 0 à 1, triste = pente des paupières
export function oeil(t, s, { x = .37, y = .1, r = .115, iris, blanc = C(0xf3ead8), peau, cil = C(0x2a1a2e), ouvre = .7, bas = .55, triste = 0, regard = [0, 0],
  enfonce = .5, grand = .6, part = null }) {
  // part : « globe » sans la paupière du haut, « haut » pour elle seule, centrée sur l'œil (tableau.centre) afin de pouvoir cligner
  const c = t.pt(s * x, y), M = new T.Matrix4().compose(V(c[0], c[1], c[2] - r * enfonce), new T.Quaternion().setFromEuler(new T.Euler(0, s * .2, 0)), V(1.12, 1, .9)),
    L = [], put = (g, co, rot = [0, 0, 0]) => { g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot, 'ZYX'))); g.applyMatrix4(M);
    g.deleteAttribute('uv'); return peindre(g, co); };
  const cap = (R, a, co, dx = 0, dy = 0) => { const g = new T.SphereGeometry(R, 16, 4, 0, 2 * PI, 0, a); g.rotateX(PI / 2);
    return put(g, co, [-(regard[1] + dy), regard[0] + dx, 0]); };
  L.centre = [c[0], c[1], c[2] - r * enfonce]; if (part === 'haut') M.setPosition(0, 0, 0);
  if (part !== 'haut') L.push(put(new T.SphereGeometry(r, 14, 10), blanc)); if (iris && part !== 'haut') L.push(cap(r * 1.015, grand, iris.clone().multiplyScalar(.45)),
    cap(r * 1.025, grand * .86, iris), cap(r * 1.035, grand * .48, C(0x1b1226)), cap(r * 1.05, .15, C(0xffffff), .24, .26), cap(r * 1.05, .08, C(0xffffff), -.2, -.22));
  const pau = (th, haut) => { const g = new T.SphereGeometry(r * 1.13, 18, 7, 0, 2 * PI, 0, th); if (!haut) g.rotateX(PI);
    return put(g, peau, [haut ? -.12 : .1, 0, -s * triste * (haut ? 1 : .4)]); }, th = PI / 2 - (ouvre * 1.0 - .22), tb = PI / 2 - bas;
  if (part !== 'haut') L.push(pau(tb, false)); if (part === 'globe') return L;
  L.push(pau(th, true)); const lg = new T.TorusGeometry(r * 1.13 * sin(th), r * .085, 5, 22); lg.rotateX(PI / 2); lg.translate(0, r * 1.13 * cos(th), 0);
    L.push(put(lg, cil, [-.12, 0, -s * triste]));
  return L;
}

// ---------------------------------------------------------------- mouvement
export const elan = (a, b, x) => lisse(a, b, x);
// poids des états, tous nuls au repos
export const poids = (etat, te) => {
  const A = etat === 'attaque'; return { arme: A ? elan(0, .2, te) * (1 - elan(.22, .42, te)) : 0, coup: A ? elan(.24, .43, te) * (1 - elan(.56, .9, te)) : 0,
    touche: etat === 'touche' ? pow(sin(min(1, te / .6) * PI), .8) : 0,
    vaincu: etat === 'vaincu' ? elan(0, 1.3, te) : 0, charge: etat === 'charge' ? elan(0, .5, te) : 0, marche: etat === 'marche' ? 1 : 0, vif: A || etat === 'touche' ? 1 : 0 };
};
// phases en fondu doux : f.un, f.deux, f.trois (somme 1)
export function phases(g, t, vite = 2.2) {
  const u = g.userData, p = u.phase || 1, cible = [p >= 2 ? 1 : 0, p >= 3 ? 1 : 0]; if (!u.f) u.f = { t, a: cible[0], b: cible[1] };
    const f = u.f, q = 1 - exp(-min(.1, max(0, t - f.t)) * vite); f.t = t;
  f.a += (cible[0] - f.a) * q; f.b += (cible[1] - f.b) * q; const a = lisse(0, 1, f.a), b = lisse(0, 1, f.b); return { un: 1 - a, deux: max(0, a - b), trois: b, apres1: a };
}
// amortit toute la pose : aucun saut entre deux états
export function amortir(g, t, cible, k = 11) {
  const u = g.userData; if (!u.ps) { u.ps = { t, v: structuredClone(cible) }; return u.ps.v; } const q = 1 - exp(-min(.1, max(0, t - u.ps.t)) * k), v = u.ps.v; u.ps.t = t;
  for (const n in cible) if (Array.isArray(cible[n])) for (let i = 0; i < cible[n].length; i++) v[n][i] += (cible[n][i] - v[n][i]) * q; else v[n] += (cible[n] - v[n]) * q;
  return v;
}
export const cligne = t => { const q = (t * .27 + .13 * sin(t * .31)) % 1; return .75 * exp(-pow((q - .5) / .012, 2)); }; // battement de paupières
export const noms = g => g.userData.n ??= (() => { const l = {}; g.traverse(o => { if (o.name) l[o.name] = o; }); return l; })();
// mélange de listes : somme pondérée
export const mel = (...L) => { const r = [0, 0, 0]; for (const [w, a] of L) for (let i = 0; i < 3; i++) r[i] += w * a[i]; return r; };
export const plus = (a, b, k = 1) => a.map((x, i) => x + b[i] * k);
const q1 = new T.Quaternion, q2 = new T.Quaternion, q3 = new T.Quaternion, M1 = new T.Matrix4, M2 = new T.Matrix4;
// tourne un quaternion pour que l'axe `axe` de la main suive `sens`, et que sa paume (-Y) regarde vers `paume`
export function orienter(q, sens, paume, axe = [0, 0, 1]) {
  const repere = (u, w, m) => { const A = va(u).normalize(), B = va(w); B.addScaledVector(A, -B.dot(A)); if (B.lengthSq() < 1e-5) B.set(A.y, A.z, A.x); B.normalize();
    return m.makeBasis(A, B, V(0, 0, 0).crossVectors(A, B)); };
  return q.setFromRotationMatrix(repere(sens, paume, M1).multiply(repere(axe, [0, -1, 0], M2).transpose()));
}
// bras : épaule → coude → main par géométrie. `sens` : direction voulue pour l'axe `axe` de la main ; `paume` : direction approchée de la paume
export function plier({ bras, avant, main, a, b }, cible, coude, sens, paume, axe = [0, 0, 1]) {
  const S = bras.position, d = va(cible).sub(S), Lg = max(abs(a - b) + .02, min(d.length(), (a + b) * .998)); d.normalize();
    const x = (a * a - b * b + Lg * Lg) / (2 * Lg), y = sqrt(max(0, a * a - x * x)), p = va(coude); p.addScaledVector(d, -p.dot(d)).normalize();
  const E = d.clone().multiplyScalar(x).addScaledVector(p, y), W = d.clone().multiplyScalar(Lg), base = (dir, q) => { const Y = dir.clone().normalize().negate(),
    Z = p.clone().addScaledVector(Y, -p.dot(Y)).normalize().negate(), X = V(0, 0, 0).crossVectors(Y, Z); return q.setFromRotationMatrix(M1.makeBasis(X, Y, Z)); };
  base(E, q1); bras.quaternion.copy(q1); base(W.clone().sub(E), q2); avant.quaternion.copy(q1).invert().multiply(q2);
  orienter(q3, sens, paume, axe); main.quaternion.copy(q2).invert().multiply(q3);
}
// prépare les trois groupes d'un bras (longueurs a et b le long de -Y)
export const membre = (g, nom, epaule, a, b) => { const bras = grp(g, nom, epaule), avant = grp(bras, nom + 'Av', [0, -a, 0]),
  main = grp(avant, nom + 'Main', [0, -b, 0]); return { bras, avant, main, a, b }; };

// ---------------------------------------------------------------- lutherie
// violon : table vers +Z, manche vers +Y, corps centré ; hauteur totale environ 1,05
export function violon(clair = C(0xd97a26), fonce = C(0x7a2a12)) {
  const D = [[0, -.315], [.12, -.305], [.195, -.22], [.183, -.125], [.17, -.1], [.118, -.055], [.112, .02], [.15, .065], [.142, .085], [.162, .165], [.11, .245],
    [.03, .272]], P = [...D, ...D.slice(1).reverse().map(([x, y]) => [-x, y])], noir = C(0x2a1822), ivoire = C(0xefe0c0);
  const corps = peindre(plaque(P, .07, { bis: .022 }), (x, y, z) => z > .04 ? mixe(clair, fonce, lisse(.0, .032, (x * x) + y * y * .42 - .012)) : mixe(fonce, noir, .25));
  const f = s => boyau([[s * .062, .07, .06], [s * .05, .088, .062], [s * .044, .06, .062], [s * .066, 0, .062], [s * .088, -.06, .062], [s * .08, -.085, .062],
    [s * .07, -.07, .06]], [.009, .007, .01, .007, .009], noir, { K: 5, N: 9 });
  const volute = []; for (let i = 0; i <= 10; i++) { const a = i * .62, r = .055 * (1 - i / 13); volute.push([0, .715 + sin(a - 1.4) * r, -.02 + cos(a - 1.4) * r - .03]); }
  return [corps, f(1), f(-1), peindre(place(new T.BoxGeometry(.05, .46, .03), [0, .4, .055]), noir),
    boyau([[0, .2, .03], [0, .45, .03], [0, .64, .015]], [.028, .024, .026], fonce, { K: 8 }), boyau(volute, [.03, .028, .02, .014], [fonce, clair], { K: 6, N: 16 }),
    peindre(boule(.02, [0, .715, -.05], [2.4, 1, 1]), fonce),
    ...[0, 1, 2, 3].map(i => peindre(boule(.016, [(i % 2 ? 1 : -1) * .055, .62 + i * .022, .0], [2.4, .8, 1]), noir)),
      peindre(place(new T.BoxGeometry(.09, .012, .05), [0, -.03, .075]), ivoire),
      peindre(plaque([[-.018, -.27], [.018, -.27], [.034, -.13], [-.034, -.13]], .02, { bis: .006, lisse: false }).translate(0, 0, .08), noir),
      peindre(boule(.045, [-.085, -.27, .065], [1.3, .7, .5]), noir),
    ...[-1.5, -.5, .5, 1.5].map(i => peindre(place(new T.BoxGeometry(.005, .82, .005), [i * .011, .26, .098], [.03, 0, 0]), ivoire))];
}
// archet : talon à l'origine, pointe vers +X, crins vers -Y
export function archet(L = 2.2, bois = C(0x8c3a1c), crin = C(0xf2e6cc)) {
  return [boyau([[-.12, .05, 0], [L * .3, .018, 0], [L * .62, .012, 0], [L, .06, 0]], [.03, .026, .02], [C(0x3a1a20), bois, bois], { K: 7, N: 16 }),
    boyau([[L - .02, .06, 0], [L + .05, .03, 0], [L - .03, -.05, 0]], [.026, .02, .016], bois, { K: 7 }),
    peindre(place(new T.BoxGeometry(L - .16, .012, .05), [L / 2 + .06, -.055, 0]), crin), peindre(place(new T.BoxGeometry(.17, .1, .055), [.08, -.01, 0]), C(0x2a1822)),
      peindre(boule(.02, [.08, -.01, .03], [1, 1, .4]), C(0xefe0c0)), peindre(boule(.032, [-.13, .05, 0]), C(0xe0a94a))];
}
const Zp = (gs, m) => gs.map(x => x.applyMatrix4(m));

export const CREER = {
  // géant aux six bras, dont le torse est un violon
  violoniste(g) {
    const A = atelier(g), noir = C(0x2a2145), nuit = C(0x473a70), sang = C(0xa8283c), miel = C(0xe08a30), acajou = C(0x8a3216), brun = C(0x4d1a16), or = C(0xe3aa48),
      crin = C(0xf3e8cf), crin2 = C(0xcfae7c), peau = C(0xe2b48c), ivoire = C(0xf4ead6);
    const jupe = grp(g, 'jupe', [0, 0, 0]), corps = grp(g, 'corps', [0, 3.15, 0]), torse = grp(corps, 'torse');
    // robe de concert en lambeaux
    A.p(jupe, [robe({ y0: 3.42, y1: .02, r: [.5, .72, .92, 1.2, 1.75], plis: 9, amp: .17, dents: 13, dech: .75, vent: [.15, -.7], c: [nuit, noir, C(0x191430)], s: 1 }),
      robe({ y0: 3.36, y1: .12, r: [.46, .66, .84, 1.05, 1.5], plis: 11, amp: .12, dents: 9, dech: .5, vent: [.1, -.5], c: [sang, C(0x6e1a34), C(0x4a1430)], s: 5, N: 12 }),
      robe({ y0: 3.46, y1: 1.5, r: [.54, .86, 1.12, 1.45], plis: 7, amp: .17, dents: 9, dech: 1.1, ouvre: .5, vent: [.2, -.55], c: [C(0x51437c), nuit, noir], bord: or,
        lg: .012, s: 4 })], null, 'tissu');
    for (const [s, x] of [[1, .3], [7, -.12]]) A.p(jupe, ruban([[x, 3.2, .66], [x * 1.6, 2.5, .95], [x * 1.3, 1.6, 1.15], [x * 2.6, .75, 1.5]], .3, sang, C(0x5e1530), s),
      null, 'tissu');
    // caisse du violon : table bombée, éclisses, filet, ouïes
    const H = 2.55, larg = y => { const v = y / H; return palier([.72, .84, .77, .6, .58, .8, 1.0, .95, .58, .28], v) + .1 * cloche(v, 0, .27, 0, .022,
      1) + .1 * cloche(v, 0, .56, 0, .022, 1); }, prof = y => palier([.4, .5, .5, .46, .5, .52, .42, .24], y / H), E = .5, sp = v => sign(v) * pow(abs(v), E);
    const table = (x, y) => { const s = min(1, pow(abs(x) / larg(y), 1 / E)); return prof(y) * pow(sqrt(max(0, 1 - s * s)), E); };
    A.p(torse, surface(60, 42, (u, v) => { const a = u * 2 * PI, y = H * (1 - v); return [sp(sin(a)) * larg(y), y, sp(cos(a)) * prof(y)]; },
      (u, v) => { const a = u * 2 * PI, k = abs(sin(a)), dev = abs(cos(a)); return dev > .42 ? mixe(mixe(miel, C(0xf2ab4a), cloche(v, k, .45, 0, .3, .5) * .8), acajou,
      lisse(.35, .9, k * k + pow(abs(v - .45) * 1.5, 3))).multiplyScalar(1 - .09 * lisse(.2, .9, sin(k * 34 + sin(v * 11) * 1.6))) : mixe(brun, acajou,
      .3 + .3 * sin(v * 40)); }, () => 0, (u, v) => [C(0x3a1420), abs(abs(cos(u * 2 * PI)) - .42) < .05 ? 1 : 0]), null, 'tissu');
    const pose = (P, r, c, cl, o = {}) => A.p(torse, boyau(P.map(([x, y]) => [x, y, table(x, y) + (o.haut || .0)]), r, c, { K: 6, N: 16, ez: 1, ...o }), null, cl);
    for (const s of [-1, 1]) { const F = [[.33, 1.62], [.27, 1.72], [.21, 1.62], [.27, 1.42], [.38, 1.2], [.47, .98], [.42, .86],
      [.35, .95]].map(([x, y]) => [s * x, y - .1]); pose(F, [.065, .05, .06, .075, .06, .05, .065], C(0x2a1020), 'verni', { haut: -.01 });
      pose(F, [.03, .022, .03, .04, .03, .022, .03], C(0xffa040), 'lueur:ouies', { haut: .045 });
      pose([[s * .3, 1.33 - .1], [s * .39, 1.27 - .1]], [.03, .03], C(0x2a1020), 'verni', { haut: .02 }); }
    A.p(torse, plaque([[-.3, .0], [.3, 0], [.26, .16], [.14, .2], [.1, .1], [-.1, .1], [-.14, .2], [-.26, .16]], .07, { bis: .02 }).translate(0, 1.05, .56), ivoire,
      'verni'); A.p(torse, plaque([[-.08, .06], [.08, .06], [.17, .78], [.1, .86], [-.1, .86], [-.17, .78]], .07, { bis: .025, lisse: false }).translate(0, -.0, .52),
      C(0x3a1a28), 'verni');
    for (let i = 0; i < 4; i++) { const x = (i - 1.5) * .07; A.p(torse, boyau([[x, .84, .6], [x, 1.24, .67], [x * .8, 2.3, .5]], .011, C(0xfff0d0), { K: 5, N: 8 }), null,
      'verni'); } A.p(torse, boyau([[.13, .84, .6], [.3, .75, .9], [.5, .95, .95], [.42, 1.12, .85], [.32, 1.0, .85]], .011, C(0xfff0d0), { K: 5, N: 24 }), null, 'verni');
    // étole déchirée, ceinture, collerette
    A.p(torse, robe({ y0: 2.64, y1: .3, r: [.28, .95, 1.2, 1.22, 1.35], plis: 8, amp: .12, dents: 11, dech: .8, ouvre: .8, vent: [.15, -.7], c: [C(0x51437c), nuit, noir],
      bord: or, lg: .012, s: 3, z: .82 }), null, 'tissu');
    A.p(torse, boyau([0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = i / 8 * 2 * PI; return [sin(a) * .7, .1 + .05 * cos(a), cos(a) * .58]; }), .1, sang,
      { K: 9, N: 40, rond: false }), null, 'tissu'); A.p(torse, boule(.13, [0, .15, .68], [1.2, 1.1, .6]), or, 'verni');
    for (const [r0, r1, y, n] of [[.2, .62, 2.62, 13], [.18, .47, 2.72, 11]]) A.p(torse,
      surface(88, 4, (u, v) => { const a = u * 2 * PI, r = r0 + (r1 - r0) * v; return [sin(a) * r, y - .12 * v * v + .075 * v * sin(a * n), cos(a) * r + .03]; },
      (u, v) => mixe(C(0xcbb9c9), ivoire, .3 + v + .3 * sin(u * 2 * PI * n)), () => 0), null, 'tissu');
    // six bras de bois tourné ; à gauche les violons, à droite les archets
    const B = [[.98, 2.12, .06], [.94, 1.72, -.1], [.72, 1.3, -.2]]; g.userData.bras = [];
    B.forEach((e, k) => { for (const s of [1, -1]) {
      const m = membre(torse, `b${k}${s > 0 ? 'G' : 'D'}`, [s * e[0], e[1], e[2]], 1.38, 1.36), f = 1 - k * .06; g.userData.bras.push(m);
      A.p(m.bras, [peindre(boule(.27 * f), brun), boyau([[0, -.1, 0], [0, -.4, 0], [0, -.85, 0], [0, -1.3, 0]], [.13, .2 * f, .14, .1], [miel, miel, acajou],
        { K: 12, N: 8 }), peindre(anneau(.15 * f, .026, [0, -.9, 0], [PI / 2, 0, 0], 1, 16), or),
        surface(26, 4, (u, v) => { const a = u * 2 * PI, r = .24 + .1 * v; return [sin(a) * r, .1 - v * (.55 + .16 * sin(a * 3 + k + s) + .08 * sin(a * 7)), cos(a) * r];
        }, (u, v) => mixe(nuit, noir, v), () => 0)], null, 'verni');
      A.p(m.avant, [peindre(boule(.145), brun), boyau([[0, -.08, 0], [0, -.38, .015], [0, -.8, 0], [0, -1.3, 0]], [.1, .16 * f, .11, .085], [miel, miel, acajou],
        { K: 12, N: 8 }), peindre(anneau(.125, .024, [0, -1.0, 0], [PI / 2, 0, 0], 1, 16), or),
        surface(36, 3, (u, v) => { const a = u * 2 * PI, r = .09 + .14 * v; return [sin(a) * r, -1.12 - v * .16 + .03 * v * sin(a * 9), cos(a) * r]; },
        (u, v) => mixe(C(0xcbb9c9), ivoire, v), () => 0)], null, 'verni');
      const cm = C(0xefc394), M = mainFine(s > 0 ? { courbe: [.75, .8, .85, .95], pouce: .55, ecart: .7, c: cm, ombre: acajou, ongle: ivoire, gauche: true } : {
        courbe: [.75, .95, .95, .8], pouce: .85, ecart: .8, c: cm, ombre: acajou, ongle: ivoire }); A.p(m.main, place(M, [0, 0, 0], [0, 0, 0], .86), null, 'verni');
      if (s > 0) A.p(m.main, Zp(violon(), new T.Matrix4().makeBasis(V(0, 0, 2.35), V(-2.35, 0, 0), V(0, -2.35, 0)).setPosition(1.17, -.05, .42)), null, 'verni');
        else A.p(m.main, Zp(archet(2.5), new T.Matrix4().makeTranslation(.02, -.12, .36)), null, 'verni');
    } });
    // cou, tête d'homme fatigué
    const t = grp(torse, 'tete', [0, 2.95, .1]), F = tete({ l: .5, h: .68, p: .52, c: peau, ombre: C(0x8a4a52), nez: .36, creux: .07, pommette: .09, machoire: .48,
      menton: .1, orbite: .13, K: 56, N: 42 }); A.p(torse, boyau([[0, 2.4, 0], [0, 2.8, .04]], [.2, .17], [C(0xb87850), peau]), null, 'peint');
    const tt = [0, .42, .08], at = x => [x].flat().map(q => q.translate(...tt)); A.p(t, at(F.geo)); for (const s of [-1, 1]) {
      A.p(t, at([F.trait([[s * .24, -.11], [s * .38, -.15], [s * .54, -.09]], [.006, .01, .004], C(0xa8605a)), F.trait([[s * .17, -.25], [s * .27, -.4], [s * .3, -.52]],
        [.005, .01, .004], C(0xa8605a)), F.trait([[s * .02, -.4], [s * .14, -.41], [s * .25, -.48], [s * .34, -.45]], [.02, .024, .014, .004], C(0xc9a26a),
        { haut: .012 }), peindre(boule(.1, [s * .5, .0, -.02], [.45, 1.1, .75]), peau)])); }
    A.p(t, at([boyau([F.pt(0, -.66), plus(F.pt(0, -.82), [0, 0, .02]), plus(F.pt(0, -.96), [0, -.02, .03]), plus(F.pt(0, -.98), [0, -.14, .05])], [.02, .06, .055, .008],
      [C(0xc9a26a), C(0xc9a26a), crin], { ez: .6, cote: [1, 0, 0] })]));
    // vrai visage, peint sur la peau : grands yeux fatigués, sourcils en accent, rides douces
    const plisse = (x, c, L) => { x.strokeStyle = c; x.lineCap = 'round'; for (const s of [-1, 1]) for (const [w, a, b, d, e, f, h] of L) { x.lineWidth = w; x.beginPath();
      x.moveTo(s * a, b);
      x.quadraticCurveTo(s * d, e, s * f, h); x.stroke(); } };
    t.add(calque(F.geo, [-.44, .44, -.5, .92], visage('violonisteVrai', { fen: [-.44, .44, -.92, .5], joues: { x: .27, y: -.11, r: .11, c: '#d8604a' },
      yeux: { x: .2, y: .05, l: .135, h: .135, iris: ['#7a4210', '#f0a83a', '#ffe08a'], cils: 1, penche: -.12, lourd: .3, trait: 1.1, blanc: '#fff6e6' },
      sourcils: { x: .2, y: .235, l: .13, e: .04, c: '#8a6a4c', penche: -.3 }, bouche: { y: -.36, l: .1, encre: '#6a2c36', sourire: .1, fossettes: false, h: .8 },
      fond: x => plisse(x, 'rgba(150,80,70,.55)', [[.012, .1, -.08, .2, -.13, .31, -.06], [.011, .13, -.22, .19, -.28, .18, -.36], [.01, .03, .36, .12, .38, .2, .34]]) }),
        { nom: 'vraiVisage', nz: .02 }));
    // crins d'archet en guise de chevelure
    const ch = grp(t, 'cheveux', [0, .55, 0]),
      meche = (P, r, k = 0, o = .5) => A.p(ch, boyau(P, [r * .7, r, r * .85, r * .5, .006], k ? [crin2, crin, crin2] : [crin, crin, crin2],
      { K: 6, N: 10, ex: 1, ez: .45, onde: o }), null, 'tissu');
    A.p(ch, surface(40, 16, (u, v) => { const a = (u - .5) * 2 * PI, b = v * 1.75 * (1 - .42 * pow(max(0, cos(a)), 2));
      return [sin(a) * sin(b) * .55, -.1 + cos(b) * .72, .04 + cos(a) * sin(b) * .6]; }, (u, v) => mixe(crin, crin2, .5 + .5 * sin(u * 90)), () => 0), null, 'tissu');
    for (let i = 0; i < 17; i++) { // nappe arrière
      const a = PI * (.42 + 1.16 * i / 16), x = sin(a), z = cos(a), L = 1.75 + .5 * sin(i * 2.3), w = .8 + .25 * sin(i * 1.7);
      meche([[x * .12, .6, z * .1 + .05], [x * .44, .42, z * .46], [x * .66, -.1, z * .68], [x * w + .06 * sin(i), -.6 - L * .4, z * w * 1.1 - .15],
        [x * w * 1.15, -.5 - L, z * w * 1.2 - .2]], .15, i % 2);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { // mèches de la raie jusqu'aux tempes, puis le long des joues
      const q = i / 5; meche([[s * .03, .635 - q * .03, .3 - q * .3], [s * .3, .52 - q * .03, .46 - q * .36], [s * .52, .14, .4 - q * .38],
        [s * (.6 + .06 * sin(i * 3)), -.45, .36 - q * .3], [s * (.64 + .12 * sin(i * 2)), -1.05 - .55 * abs(sin(i * 1.9 + s)), .48 - q * .4]], .13 - .02 * (i % 2), i % 2,
        .35);
    }
    meche([[.03, .63, .28], [-.14, .5, .52], [-.3, .25, .62], [-.42, -.14, .56]], .06, 0, .1);
      meche([[-.03, .63, .28], [.12, .53, .52], [.26, .34, .6], [.36, .1, .58]], .045, 1, .1);
    // masque de porcelaine fendu, en deux moitiés
    const Q = tete({ l: .545, h: .74, p: .585, c: ivoire, ombre: C(0x9a86b4), rose: C(0xd98a86), nez: .24, creux: .06, orbite: .12, arcade: .07, bouche: .03, K: 10,
      N: 10 }), zig = y => .055 * sin(y * 13 + .5) + .035 * sin(y * 29) + .02;
    // le masque aussi a un visage peint : l'encre de ses partitions a coulé sous les yeux
    const larme = (x, e) => { x.fillStyle = '#3b3f94'; for (const s of [-1, 1]) for (const [a, b, L, w] of [[.2, -.07, e === 7 ? .34 : .26, .026], [.275, -.045, .13,
      .016]]) { x.beginPath(); x.moveTo(s * a - w * .5, b);
      x.quadraticCurveTo(s * a - w * .3, b - L * .6, s * a - w, b - L); x.arc(s * a, b - L, w, Math.PI, 0, false); x.quadraticCurveTo(s * a + w * .3, b - L * .6, s * a + w * .5,
        b); x.fill(); } };
    const encre = visage('violonisteMasque', { fen: [-.5, .5, -.68, .62], joues: { x: .32, y: -.13, r: .11, c: '#c4506a' }, fond: larme,
      yeux: { x: .22, y: .075, l: .165, h: .175, iris: ['#8a3a10', '#ffb347', '#ffe9a0'], cils: 2, penche: -.1, lourd: .35, trait: 1.25 },
      sourcils: { x: .22, y: .3, l: .15, e: .035, c: '#4d1a16', penche: -.22 }, bouche: { y: -.4, l: .1, encre: '#8a2338', sourire: -.35, fossettes: false } }); let couche;
    const peintMasque = geo => { const o = calque(geo, [-.5, .5, -.68, .62], encre, { nom: 'visage', nz: .02, ec: .006 }); if (couche) o.material = couche; couche = o.material;
      return o; };
    for (const s of [1, -1]) {
      const m = grp(t, s > 0 ? 'masqueG' : 'masqueD', [tt[0], tt[1], tt[2]]), n = (u, v) => { const y = .93 - 1.86 * v, B = sqrt(max(0, 1 - y * y)) * .985,
        a = max(-B, min(B, zig(y))); return s > 0 ? [a + (B - a) * u, y] : [-B + (a + B) * u, y]; };
      const moitie = surface(28, 40, (u, v) => Q.pt(...n(u, v)), (u, v) => { const [x, y] = n(u, v), X = abs(x);
        return ivoire.clone().lerp(C(0x9a86b4), .7 * cloche(X, y, .37, .12, .22, .15) + .25 * lisse(.75, 1, X)).lerp(C(0xc4506a),
        .55 * cloche(X, y, .58, -.2, .12, .1)).lerp(brun, abs(x - zig(y)) < .022 ? .85 : 0); }, () => 0); A.p(m, moitie, null, 'verni');
      A.p(m, Q.trait([[s * .1, .55], [s * .22, .66], [s * .36, .56], [s * .28, .48], [s * .22, .55]], [.012, .012, .008], or), null, 'verni');
      m.add(peintMasque(moitie));
    }
    A.fini();
  },
  // chef d'orchestre immense, manteau de nuit doublé d'une partition effacée
  maestro(g) {
    const A = atelier(g), nuit = C(0x2f4486), nuit2 = C(0x1c2658), nuit3 = C(0x131a40), arg = C(0xc9d3ee), or = C(0xdfb566), os = C(0xf1e6cc), papier = C(0xeadfc4),
      peau = C(0xe9c4a4), rid = C(0xa8685c), blanc = C(0xf4f4fb), gris = C(0xb3bcd8);
    const jambes = grp(g, 'jambes'), manteau = grp(g, 'manteau', [0, 0, 0]), corps = grp(g, 'corps', [0, 3.5, 0]), torse = grp(corps, 'torse');
    // jambes longues, souliers vernis
    for (const s of [-1, 1]) { const j = grp(jambes, s > 0 ? 'jG' : 'jD', [s * .24, 3.5, 0]);
      A.p(j, [boyau([[0, .1, 0], [s * .04, -.9, .06], [s * .05, -1.75, .04], [s * .06, -2.6, -.03], [s * .06, -3.28, 0]], [.27, .25, .19, .18, .16], [nuit2, nuit3],
      { K: 14, N: 14, rond: false }), peindre(boule(.17, [s * .07, -3.38, .16], [.85, .68, 1.75]), C(0x1a1430)),
      boyau([[s * .06 + s * .17, -.2, .05], [s * .06 + s * .19, -1.7, .05], [s * .2, -3.2, 0]], .018, arg, { K: 5 })], null, 'verni'); }
    // manteau : dehors la nuit et son galon, dedans la partition
    const cour = { y0: 5.62, y1: .06, r: [.5, .84, .74, .98, 1.32, 1.95, 2.55], plis: 8, vent: [.35, -1.5], leve: .1 };
    A.p(manteau, [robe({ ...cour, amp: .13, ouvre: [.55, 1.02], c: [nuit, nuit, nuit2, nuit3], bord: or, lg: .02, s: 2, N: 26 })], null, 'tissu');
    const dou = robe({ ...cour, y0: 5.6, y1: .09, r: cour.r.map(x => x - .06), amp: .13, ouvre: [.55, 1.02], c: [C(0xffffff).multiplyScalar(1.5)], s: 2, N: 26,
      creux: .12 }), nu = 111, uv = []; for (let i = 0; i < dou.attributes.position.count; i++) uv.push((i % nu) / 110 * 5, 1 - Math.floor(i / nu) / 26);
    dou.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const [carte, notes] = partitionEffacee(),
      md = new T.MeshStandardMaterial({ map: carte, vertexColors: true, roughness: .9, side: T.DoubleSide, emissive: 0xffc860, emissiveMap: notes, emissiveIntensity: 0 });
    md.onBeforeCompile = x => tissu.onBeforeCompile(x); const od = new T.Mesh(dou, md); od.frustumCulled = false; od.userData.sansTrait = true; manteau.add(od);
      g.userData.mats.doublure = md;
    // revers retournés, qui montrent la doublure de face
    for (const s of [-1, 1]) { const rv = surface(10, 40, (u, v) => { const a = .55 + .47 * pow(v, .9) + .02, R = palier(cour.r, pow(v, .9)) + .05, e = v * v * .3,
      l = u * (.12 + .75 * pow(sin(PI * min(1, v * .62 + .1)), 1.5) + .5 * v), b = a + l / R * .8;
      return [s * (sin(b) * (R + .1 * sin(u * PI) + .03)) + .35 * e, 5.6 - 5.45 * v + .16 * u * v, cos(b) * (R + .12 * sin(u * PI) + .03) - 1.5 * e]; },
      () => C(0xffffff).multiplyScalar(1.12), (u, v) => v * v * .8, (u, v) => [or, u > .93 || v > .985 ? 1 : 0]);
      const q = []; for (let i = 0; i <= 40; i++) for (let k = 0; k <= 10; k++) q.push(s * k / 10 * .32, 1 - i / 40);
        rv.setAttribute('uv', new T.Float32BufferAttribute(q, 2)); const o = new T.Mesh(rv, md); o.frustumCulled = false; o.castShadow = true; manteau.add(o); }
    // buste cintré, gilet, cage-métronome
    const H = 2.15, lar = [.44, .4, .46, .62, .74, .7, .3], pro = [.33, .31, .36, .43, .42, .32, .2],
      avant = (x, y) => palier(pro, y / H) * sqrt(max(0, 1 - pow(x / palier(lar, y / H), 2)));
    A.p(torse, surface(44, 26, (u, v) => { const a = u * 2 * PI, y = H * (1 - v), q = 1 - v; return [sin(a) * palier(lar, q), y - .15 * max(0, q - .9) * 10 * abs(sin(a)),
      cos(a) * palier(pro, q)]; }, (u, v) => mixe(nuit2, nuit, .4 + .6 * v).multiplyScalar(cos(u * 2 * PI) > 0 ? 1 : .8), () => 0), null, 'peint');
    A.p(torse, plaque([[-.36, .12], [.36, .12], [.2, 1.62], [0, 1.74], [-.2, 1.62]], .04, { bis: .03 }).translate(0, 0, .42), C(0x120d2a), 'verni');
    A.p(torse, boyau([[-.38, .1, .45], [.38, .1, .45], [.29, .9, .5], [.21, 1.64, .47], [0, 1.77, .45], [-.21, 1.64, .47], [-.29, .9, .5], [-.38, .1, .45]], .035, or,
      { K: 7, N: 50, tension: .1, rond: false }), null, 'metal');
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { const y = .5 + i * .27, k = 1 - abs(i - 2.4) * .08;
      A.p(torse, boyau([[s * .64 * k, y + .22, .12], [s * .6 * k, y + .13, .42], [s * .4 * k, y + .02, .62], [s * .17 * k, y - .03, .66]], [.03, .055, .05, .035],
      [mixe(os, or, .4), os, os], { K: 8, N: 14 }), null, 'verni'); }
    for (let i = 0; i < 9; i++) A.p(torse, place(new T.BoxGeometry(i % 2 ? .1 : .18, .016, .02), [0, .35 + i * .14, .475]), or, 'metal');
    const bal = grp(torse, 'balancier', [0, .24, .54]);
      A.p(bal, [boyau([[0, 0, 0], [0, 1.32, 0]], .02, os, { K: 7 }),
      peindre(plaque([[-.09, .78], [.09, .78], [.13, 1.02], [-.13, 1.02]], .07, { bis: .015, lisse: false }), or), peindre(boule(.05, [0, 0, .02]), or)], null, 'metal');
    A.p(bal, boule(.055, [0, 1.35, 0]), blanc, 'lueur:coeur');
    // grand col dressé, jabot, broche
    for (const [e, c] of [[0, nuit2], [-.025, papier]]) A.p(torse,
      surface(48, 12, (u, v) => { const a = .55 + u * 2 * (PI - .55), arr = (1 - cos(a)) / 2, q = 1 - v, R = .36 + e + .62 * pow(q, 1.4) * (.45 + .6 * arr);
      return [sin(a) * R, 1.98 + q * (.35 + 1.0 * pow(arr, .8)) + .05 * sin(a * 9) * q, cos(a) * R * .85 - .06 - .15 * q]; },
      (u, v) => e ? c.clone().multiplyScalar(abs((v * 9) % 1 - .5) < .09 && v < .72 ? .62 : 1) : mixe(c, nuit, v), () => 0,
      e ? null : (u, v) => [or, v < .03 || min(u, 1 - u) < .015 ? 1 : 0]), null, 'tissu');
    for (let i = 0; i < 4; i++) A.p(torse, surface(26, 3, (u, v) => { const a = (u - .5) * 2.6, w = .12 + .05 * i + v * .15;
      return [sin(a) * w * 1.15, 2.14 - i * .09 - v * .15 + .018 * sin(a * 9 + i), .3 + cos(a) * w * .55 + v * .06]; }, (u, v) => mixe(gris, blanc, .4 + v), () => 0),
      null, 'tissu'); A.p(torse, boule(.075, [0, 2.12, .5], [1, 1.2, .6]), C(0x7fa8ff), 'verni');
      A.p(torse, anneau(.085, .018, [0, 2.12, .5], [0, 0, 0], [1, 1.2, 1], 18), or, 'metal');
    // épaulettes en pans de nuit
    A.p(torse, [robe({ y0: 2.12, y1: 1.02, r: [.3, .82, 1.08, 1.16], plis: 6, amp: .07, ouvre: .85, vent: [.05, -.3], c: [nuit, nuit, nuit2], bord: or, lg: .05, s: 1,
      z: .72, K: 70, N: 12, onde: .4 })], null, 'tissu');
    // bras : longues manches, manchettes de dentelle ; baguette à droite, index levé à gauche
    g.userData.bras = [];
    for (const s of [1, -1]) {
      const m = membre(torse, s > 0 ? 'bG' : 'bD', [s * .7, 1.8, 0], 1.42, 1.4); g.userData.bras.push(m);
      A.p(m.bras, boyau([[0, .05, 0], [0, -.3, 0], [0, -.9, 0], [0, -1.42, 0]], [.24, .25, .19, .165], [nuit, nuit, nuit2], { K: 14, N: 12 }), null, 'peint');
      A.p(m.avant, [boyau([[0, .02, 0], [0, -.4, 0], [0, -.8, 0]], [.165, .17, .15], [nuit2, nuit], { K: 14, N: 8 }),
        surface(40, 9, (u, v) => { const a = u * 2 * PI, r = .15 + .26 * pow(v, 1.6); return [sin(a) * r, -.55 - v * .72, cos(a) * r * 1.1 + .1 * v * v]; },
        (u, v) => mixe(nuit, nuit2, v), () => 0),
        surface(40, 5, (u, v) => { const a = u * 2 * PI, r = .14 + .25 * v; return [sin(a) * r, -.75 - v * .5, cos(a) * r * 1.1 + .1 * v * v]; },
        (u, v) => papier.clone().multiplyScalar(.8 + .2 * v), () => 0),
        ...[0, 1].map(i => surface(54, 3, (u, v) => { const a = u * 2 * PI, r = .09 + (.12 - i * .03) * v;
        return [sin(a) * r, -1.05 - i * .08 - v * .16 + .02 * v * sin(a * 11), cos(a) * r]; }, (u, v) => mixe(gris, blanc, .4 + v), () => 0)),
        peindre(anneau(.42, .022, [0, -1.27, .1], [PI / 2, 0, 0], [1, 1.1, 1]), or)], null, 'peint');
      A.p(m.main, place(mainFine(s > 0 ? { courbe: [.08, .75, .95, .95], pouce: .6, ecart: .8, c: peau, ombre: rid, ongle: C(0xf7e2d2), gauche: true } : {
        courbe: [.5, .75, .9, .8], pouce: .8, ecart: .8, c: peau, ombre: rid, ongle: C(0xf7e2d2) }), [0, 0, 0], [0, 0, 0], .74), null, 'peint');
      if (s < 0) { A.p(m.main, [boyau([[.03, -.13, .16], [.02, -.1, .5], [0, -.04, 2.15]], [.035, .028, .009], blanc, { K: 8, N: 8 }),
        peindre(boule(.062, [.03, -.135, .12], [1, 1, 1.5]), os)], null, 'verni'); A.p(m.main, boule(.035, [0, -.04, 2.16]), blanc, 'lueur:pointe'); }
    }
    // tête âgée, triste et douce
    const t = grp(torse, 'tete', [0, 2.3, .06]), F = tete({ l: .48, h: .68, p: .5, c: peau, ombre: C(0x9a5e6a), nez: .42, nezL: 1.15, creux: .1, pommette: .1,
      machoire: .42, menton: .14, orbite: .2, arcade: .12, rides: 1 }), tt = [0, .55, .06], at = x => [x].flat().map(q => q.translate(...tt));
    A.p(torse, boyau([[0, 1.95, -.05], [0, 2.4, .02]], [.2, .17], [rid, peau]), null, 'peint'); A.p(t, at(F.geo));
    for (const s of [-1, 1]) {
      const O = { iris: C(0x6f9fd8), peau: C(0xdcae92), r: .14, y: .07, x: .38, ouvre: .5, bas: .4, triste: .42, enfonce: .74, grand: .72, regard: [0, -.12] },
        hb = oeil(F, s, { ...O, part: 'haut' }); A.p(t, at(oeil(F, s, { ...O, part: 'globe' })));
      A.p(grp(t, s > 0 ? 'paupG' : 'paupD', plus(hb.centre, tt)), hb);
      A.p(t, at([F.trait([[s * .1, .44], [s * .26, .42], [s * .48, .31], [s * .7, .1]], [.03, .055, .045, .006], blanc, { haut: .02 }),
        F.trait([[s * .2, .4], [s * .36, .42], [s * .56, .34], [s * .74, .24]], [.01, .035, .03, .004], gris, { haut: .02 }),
        F.trait([[s * .2, -.1], [s * .36, -.17], [s * .54, -.1]], [.004, .012, .004], C(0xc48a78)), F.trait([[s * .24, -.17], [s * .38, -.23], [s * .5, -.18]],
          [.003, .007, .003], C(0xc48a78)), F.trait([[s * .17, -.22], [s * .29, -.38], [s * .33, -.58]], [.005, .012, .004], C(0xb87868)),
          F.trait([[s * .66, .08], [s * .78, .13]], [.004, .009], rid), F.trait([[s * .67, .03], [s * .8, .02]], [.004, .009], rid),
          F.trait([[s * .26, -.6], [s * .25, -.72]], [.009, .003], rid),
        F.trait([[s * .05, .58], [s * .2, .6], [s * .36, .56]], [.007, .009, .003], rid), F.trait([[s * .05, .68], [s * .18, .7], [s * .3, .67]], [.006, .008, .003],
          rid), F.trait([[s * .05, .3], [s * .06, .42]], [.004, .01], rid), peindre(boule(.12, [s * .485, .0, -.04], [.45, 1.25, .8]), peau),
          peindre(boule(.07, [s * .52, .02, -.02], [.4, 1.1, .7]), rid)]));
    }
    A.p(t, at([F.trait([[-.2, -.555], [-.08, -.51], [0, -.52], [.08, -.51], [.2, -.555]], [.006, .016, .014, .016, .006], C(0xc07a70)),
      F.trait([[-.15, -.57], [0, -.585], [.15, -.57]], [.008, .022, .008], C(0xcd8a7e)), F.trait([[-.23, -.585], [-.12, -.545], [0, -.547], [.12, -.545], [.23, -.585]],
      .007, C(0x5a2a3a), { haut: .012 })]));
    // crinière blanche rejetée en arrière
    const ch = grp(t, 'cheveux', tt), meche = (P, r, k = 0, o = .25) => A.p(ch, boyau(P, [r * .55, r, r, r * .6, .008], k ? [gris, blanc, blanc] : [blanc, blanc, gris],
      { K: 6, N: 10, ex: 1, ez: .55, onde: o }), null, 'tissu');
    A.p(ch, surface(36, 14, (u, v) => { const a = (u - .5) * 2 * PI, b = v * 1.8 * (1 - .5 * pow(max(0, cos(a)), 1.5));
      return [sin(a) * sin(b) * .53, cos(b) * .74, -.03 + cos(a) * sin(b) * .55]; }, () => gris, () => 0), null, 'tissu');
    for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, X = abs(q);
      meche([[q * .3, .5 - X * .1, .4 - X * .14], [q * .38, .68 - X * .13, .22 - X * .08], [q * .5, .66 - X * .22, -.22], [q * .62, .3, -.62],
      [q * .74 + .05 * sin(i * 3), -.12 - .1 * sin(i * 2), -.92]], .15, i % 2 * 0); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = i / 5;
      meche([[s * .42, .38 - q * .06, .2 - q * .2], [s * .58, .24 - q * .16, .06 - q * .25], [s * (.68 + .05 * sin(i * 2)), -.1 - q * .1, -.08 - q * .35],
      [s * (.62 + .1 * sin(i * 3)), -.5 - .1 * sin(i * 5), .02 - q * .5], [s * (.78 - q * .2), -.72 - .12 * sin(i * 4), .06 - q * .75]], .115 - q * .01, i % 2); }
    for (const s of [-1, 1]) meche([[s * .47, .1, .12], [s * .5, -.12, .17], [s * .45, -.36, .23], [s * .4, -.46, .28]], .07, 1, 0);
    // voile de deuil suspendu à un bandeau
    const vo = grp(t, 'voile', [0, .98, .06]), hv = 1.5;
      A.p(vo, surface(56, 26, (u, v) => { const a = (u - .5) * 3.5, R = .57 + .1 * v + .035 * v * sin(a * 8) - .05 * cloche(v, 0, .55, 0, .2, 1),
      nz = .13 * exp(-pow(a / .22, 2)) * cloche(v, 0, .4, 0, .16, 1); return [sin(a) * R, -v * hv + .06 * v * sin(a * 8 + 1) + .22 * v * v * pow(abs(a) / 1.75, 2),
      cos(a) * (R + nz) * 1.02 + .06 * v]; }, (u, v) => mixe(C(0x2a2f6e), C(0x171a48), v).multiplyScalar(1 + .22 * sin((u - .5) * 28) * v), (u, v) => .35 * v * v,
      (u, v) => [arg, v > .955 || (v > .885 && v < .905) ? 1 : 0]), null, 'tissu');
    for (const s of [-1, 1]) A.p(vo, boule(.05, [s * .185, -.38, .655], [1.5, .5, .3], [0, 0, -s * .4]), blanc, 'lueur:regard');
    const ba = grp(t, 'bandeau', [0, .98, .06]);
      A.p(ba, [boyau([-3, -2, -1, 0, 1, 2, 3].map(i => { const a = i * .62; return [sin(a) * .575, .0 + .02 * cos(a), cos(a) * .575]; }), .035, arg, { K: 7, N: 30 }),
      peindre(boule(.06, [0, .03, .61], [1, 1.4, .6]), C(0x7fa8ff))], null, 'metal');
    // auréole de portée brisée et ses notes
    const au = grp(torse, 'aureole', [0, 2.7, -.75]); for (let k = 0; k < 5; k++) for (let j = 0; j < 3; j++) { const R = 1.75 + k * .13, a0 = j * 2.094 + .1 + k * .06,
      a1 = a0 + 1.7 - (k % 2) * .25, P = []; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8; P.push([sin(a) * R, cos(a) * R, 0]);
      } A.p(au, boyau(P, .013, blanc, { K: 4, N: 26 }), null, 'lueur:aureole'); }
    for (let i = 0; i < 9; i++) { const a = i * .698 + .3, R = 1.78 + (i * 5 % 4) * .13, no = [boule(.075, [0, 0, 0], [1.3, .9, .5], [0, 0, .4]),
      place(new T.BoxGeometry(.018, .42, .018), [.085, .22, 0])]; if (i % 2) no.push(place(new T.BoxGeometry(.13, .035, .018), [.14, .41, 0], [0, 0, -.6]));
      A.p(au, no.map(q => place(q, [sin(a) * R, cos(a) * R, .03], [0, 0, -a])), blanc, 'lueur:aureole'); }
    A.fini();
  },
};
// deux images : papier à portées gommées, et les seules notes qui se rallument en phase 3
function partitionEffacee() {
  const L = 512, H = 1024, toile = () => { const c = document.createElement('canvas'); c.width = L; c.height = H; return [c, c.getContext('2d')]; }, [a, x] = toile(),
    [b, y] = toile(); x.fillStyle = '#e6d9ba'; x.fillRect(0, 0, L, H); y.fillStyle = '#000'; y.fillRect(0, 0, L, H);
  for (let j = 0; j < 8; j++) for (let k = 0; k < 5; k++) { const h = 50 + j * 124 + k * 13;
    for (const [q, c] of [[x, 'rgba(92,72,104,.6)'], [y, '#6a4a14']]) { q.strokeStyle = c; q.lineWidth = 2.4; q.beginPath(); q.moveTo(0, h); q.lineTo(L, h); q.stroke(); } }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 9; i++) { const u = 30 + i * 55, v = 50 + j * 124 + (i * 7 + j * 5) % 9 * 6.5, bas = (i + j) % 3 ? -1 : 1;
    for (const [q, c] of [[x, 'rgba(70,52,92,.75)'], [y, '#fff']]) { q.fillStyle = q.strokeStyle = c; q.beginPath(); q.ellipse(u, v, 9.5, 7, -.4, 0, 7); q.fill();
    q.lineWidth = 3; q.beginPath(); q.moveTo(u - bas * 8.5, v); q.lineTo(u - bas * 8.5, v + bas * 44); q.stroke(); } }
  for (let i = 0; i < 46; i++) { const u = (i * 197) % L, v = (i * 331) % H, r = 40 + (i * 53) % 60; x.save(); x.translate(u, v); x.rotate(-.4 + i % 3 * .3);
    x.scale(2, .55); const d = x.createRadialGradient(0, 0, r * .2, 0, 0, r); d.addColorStop(0, 'rgba(236,225,198,.97)'); d.addColorStop(1, 'rgba(236,225,198,0)');
    x.fillStyle = d; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore(); }
  return [a, b].map(c => { const q = new T.CanvasTexture(c); q.colorSpace = T.SRGBColorSpace; q.wrapS = T.RepeatWrapping; q.anisotropy = 4; return q; });
}

const ANIMER = {
  violoniste(g, t, te, etat, n) {
    // l'archet garde sa course quand le tempo change
    const f = phases(g, t), w = poids(etat, te), tempo = f.un * 1.5 + f.deux * 3.2 + f.trois * 2.4, u = g.userData;
      u.ar = (u.ar ?? t) + min(.1, max(0, t - (u.at ?? t))) * tempo; u.at = t;
    const R = {}, coup = sin(u.ar * 2), souffle = sin(t * 1.3), vivant = 1 - w.vaincu;
    // positions des mains dans le repère du torse : [main, coude, sens de l'objet, paume] pour chaque phase
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) {
      const b = u.bras[k * 2 + (s > 0 ? 0 : 1)], e = b.bras.position, o = sin(t * 1.1 + k * 1.3 + s),
        pend = { m: [e.x + s * (.42 - k * .06), e.y - 2.5 + k * .12, .12 + .25 * (1 - k) + .05 * o], c: [s * .9, 0, -.5], a: [s * .22, -1, .12 + .04 * o],
        p: s > 0 ? [0, .15, 1] : [-s, 0, 0] };
      let P1 = pend, P2, P3; const joue = k === 0;
      if (joue) {
        P1 = s > 0 ? { m: [1.28, 2.2, 1.62], c: [.7, -1, -.1], a: [-.9, .16, -.62], p: [-.1, 1, .25] } : { m: [-1.2 + coup * .38, 2.2 - coup * .02, 1.55 - coup * .12],
          c: [-1, -.35, -.2], a: [1, .16, -.3], p: [0, -1, .2] };
        P2 = s > 0 ? { ...P1, m: [1.32, 2.42, 1.6] } : { ...P1, m: [-1.2 + coup * .5, 2.42, 1.55 - coup * .16] };
        P3 = s > 0 ? { m: [1.45, 1.0, .85], c: [1, -.1, -.8], a: [.3, -.9, .35], p: [.2, .3, 1] } : { m: [-1.75, 2.1 + .06 * o, 1.75], c: [-1, -.7, -.2],
          a: [.75, .42 + .06 * o, 1], p: [.3, -.8, .3] };
      } else if (k === 1) {
        P2 = s > 0 ? { m: [2.6, 3.0 + .12 * o, .35], c: [.6, -1, -.2], a: [-.25, .95, .1], p: [-.5, 0, 1] } : { m: [-2.55, 3.05 + .12 * coup, .4], c: [-.6, -1, -.2],
          a: [.1 + .3 * coup, 1, .15], p: [.4, 0, 1] };
        P3 = { m: [s * 1.75, 3.35 + .08 * o, -.9], c: [s, -.5, -.6], a: s > 0 ? [.4, .9, -.25] : [-.5, 1, -.35], p: [-s * .5, 0, 1] };
      } else {
        P2 = s > 0 ? { m: [2.65, .95 + .1 * o, .75], c: [.5, -.9, -.5], a: [.75, -.55, .2], p: [0, .2, 1] } : { m: [-2.6, 1.0 - .12 * coup, .8], c: [-.5, -.9, -.5],
          a: [-.7 + .2 * coup, -.35, .75], p: [.5, -.6, 0] };
        P3 = { m: [s * 2.35, 2.15 + .08 * o, -.9], c: [s * .5, -.8, -.8], a: s > 0 ? [.95, .3, -.3] : [-1, .5, -.4], p: [0, -.3, 1] };
      }
      const mix = q => mel([f.un, P1[q]], [f.deux, P2[q]], [f.trois, P3[q]]); let M = mix('m'), c = mix('c'), a = mix('a'), p = mix('p'); const actif = joue ? 1 : f.apres1;
      if (s < 0) { // archets : levés, puis abattus en fouet
        const d = k * .1; M = plus(plus(M, [-.5 + d, 1.0 - k * .1, -.9], w.arme * actif), f.trois > .5 && joue ? [.55, .15, .95] : [.9, -.75, 1.2], w.coup * actif);
          a = plus(plus(a, [-1.0, 1.5, -.8], w.arme * actif), [.1, -.9, 1.7], w.coup * actif);
        M = plus(M, [-.35, .9 - k * .3, -.2], w.charge * actif); a = plus(a, [-.3, 1.6, .2], w.charge * actif); M[1] += w.charge * .05 * sin(t * 31 + k);
      } else { M = plus(M, [.15, .25, -.2], (w.arme + w.charge) * actif); M = plus(M, [.1, -.3, -.3], w.coup * actif); }
      M = plus(M, [s * .3, .25 * (1 - k), -.35], w.touche);
      if (w.vaincu) { const z = w.vaincu, V0 = { m: [s * (1.15 + k * .3), .05 + k * .1, 1.15 - k * .6], a: s > 0 ? [.5, -.35, .7] : [-.4, -.3, .8], p: [0, -.4, .6],
        c: [s, .3, -.4] }; M = mel([1 - z, M], [z, V0.m]); a = mel([1 - z, a], [z, V0.a]); p = mel([1 - z, p], [z, V0.p]); c = mel([1 - z, c], [z, V0.c]); }
      R[`m${k}${s}`] = M; R[`c${k}${s}`] = c; R[`a${k}${s}`] = a; R[`p${k}${s}`] = p;
    }
    const bal = w.marche * sin(t * 4);
    R.corps = [bal * .05, 3.15 + souffle * .035 + .18 * f.deux - .22 * f.trois - w.vaincu * 1.9 + abs(bal) * .1 - w.coup * .15,
      w.coup * .55 - w.touche * .3 - w.arme * .2 + f.trois * .15];
    R.torse = [.08 * f.un + .02 - .06 * f.deux + .2 * f.trois + w.coup * .34 - w.arme * .22 - w.touche * .25 - w.charge * .16 + w.vaincu * .55,
      -.12 * f.un + .05 * coup * f.deux - .42 * f.trois + w.arme * -.3 + w.coup * .35, -.05 * f.un + bal * .05 + w.touche * .1];
    R.tete = [.14 * f.un - .05 * f.deux - .12 * f.trois - w.vaincu * .12 - w.touche * .3 + .04 * souffle, .22 * f.un + .4 * f.trois * vivant + .1 * sin(t * .8),
      -.16 * f.un * vivant + .1 * f.trois + .05 * sin(t * tempo) * f.deux + w.charge * .03 * sin(t * 37)];
      R.jupe = [1 + .05 * f.deux + w.vaincu * .3, 1 + .05 * f.deux - .06 * f.trois - w.vaincu * .6, 1 + w.vaincu * .3];
    const v = amortir(g, t, R, 9 + 11 * w.vif); n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
      n.jupe.scale.set(...v.jupe); n.jupe.position.set(v.corps[0] * .5, 0, v.corps[2] * .5); n.cheveux.rotation.set(-.05 * w.coup + .04 * souffle, 0, .03 * sin(t * .9));
    for (let k = 0; k < 3; k++) for (const s of [1, -1]) plier(u.bras[k * 2 + (s > 0 ? 0 : 1)], v[`m${k}${s}`], v[`c${k}${s}`], v[`a${k}${s}`], v[`p${k}${s}`], [1, 0, 0]);
    // le masque s'ouvre : une moitié remonte dans la chevelure, l'autre tombe
    const z = f.trois, G = n.masqueG, D = n.masqueD, z2 = lisse(0, .7, z); G.position.set(z2 * .42, .42 + z2 * .42, .08 - z2 * .28);
      G.rotation.set(-z2 * .75, z2 * .85, -z2 * .35); D.position.set(-z * .7, .42 - z * 2.2 * z, .08 + sin(z * PI) * .9); D.rotation.set(z * 1.5, -z * 1.2, z * 2);
      D.scale.setScalar(max(.001, 1 - lisse(.45, 1, z))); D.visible = z < .985;
    // regard : le masque puis le vrai visage prennent la même expression ; les yeux s'allument avant un grand coup
    const c0 = (t + .4) % 4.3 < .13,
      ex = etat === 'vaincu' ? (te < .3 ? 'douleur' : 'vaincu') : etat === 'touche' ? 'douleur' : etat === 'attaque' || etat === 'charge' ? 'volonte' : c0 ? 'cligne' : 'calme';
    expression(n, ex); expression({ visage: n.vraiVisage }, ex); n.visage.material.emissiveIntensity = .2 + .12 * f.deux + w.charge * (.45 + .15 * sin(t * 12));
      u.mats['lueur:ouies'].color.setScalar((.22 * f.un + 1.3 * f.deux + .9 * f.trois + w.charge * .8 + .2 * coup * f.apres1) * vivant + .04);
  },
};
ANIMER.maestro = (g, t, te, etat, n) => {
  const f = phases(g, t), w = poids(etat, te), u = g.userData, R = {}, so = sin(t * 1.1), b1 = t * 1.35, b2 = t * 2.6, z = w.vaincu,
    mix = (a, b, c) => mel([f.un, a], [f.deux, b], [f.trois, c]);
  // main droite : la baguette ; main gauche : l'index devant la bouche, puis l'appel, puis le cœur
  let D = mix([-1.15 + .16 * sin(b1), 1.5 + .12 * sin(b1 * 2), 1.45], [-1.75 + .45 * sin(b2), 2.75 + .3 * abs(cos(b2)), 1.15], [-1.35, .55 + .04 * so, 1.0]),
    aD = mix([.35 + .15 * sin(b1), .25 + .1 * sin(b1 * 2), 1], [.25 + .5 * sin(b2), .85, .75], [-.12, -.5, 1]), pD = [0, -1, .1],
    cD = mix([-1, -.6, -.2], [-1, -.5, -.3], [-1, -.2, -.7]);
  let G = mix([.16, 1.95 + .02 * so, 1.12], [2.05, 2.85 + .2 * sin(b2 + 1), .85], [.42, 1.28 + .02 * so, .86]), aG = mix([-.1, 1, -.08], [.45, .9, .35 + .2 * sin(b2)],
    [-.95, .22, .1]), pG = mix([-.2, .1, -1], [-.3, -.1, 1], [0, 0, -1]), cG = mix([1, -.8, .2], [1, -.6, -.2], [1, -.6, .1]);
  D = plus(plus(D, [-.25, 1.2, -1.0], w.arme), [1.1, -.7, 1.0], w.coup); aD = plus(plus(aD, [-.4, 1.4, -1.1], w.arme), [.9, -.9, 1.1], w.coup);
    G = plus(plus(G, [.4, .2, -.2], w.arme), [.5, -.2, .1], w.coup);
  if (w.charge) { const c = w.charge, v = .03 * sin(t * 33); D = mel([1 - c, D], [c, [-.75 + v, 4.0, .7]]); aD = mel([1 - c, aD], [c, [.45, 1, .15]]);
    G = mel([1 - c, G], [c, [1.0 - v, 3.8, .75]]); aG = mel([1 - c, aG], [c, [-.35, 1, .1]]); pG = mel([1 - c, pG], [c, [-.4, 0, 1]]); }
  D = plus(D, [-.4, .5, -.4], w.touche); G = plus(G, [.5, .3, -.3], w.touche);
  if (z) { D = mel([1 - z, D], [z, [-1.1, -.15, 1.25]]); aD = mel([1 - z, aD], [z, [.3, -.22, 1]]); G = mel([1 - z, G], [z, [.4, 1.15, .85]]);
    aG = mel([1 - z, aG], [z, [-.95, .22, .1]]); pG = mel([1 - z, pG], [z, [0, 0, -1]]); }
  Object.assign(R, { D, aD, G, aG, pG, cD, cG, pas: [w.marche * sin(t * 4), z * 1.7, 0] });
  R.corps = [0, 3.5 + .03 * so + .12 * f.deux - 1.75 * z + .05 * w.marche * abs(cos(t * 4)), .35 * w.coup - .3 * w.touche - .1 * w.arme];
  R.torse = [.1 * f.un - .06 * f.deux + .04 * f.trois + .2 * w.coup - .16 * w.arme - .24 * w.touche - .1 * w.charge + .22 * z,
    .14 * f.un + .1 * sin(b2) * f.deux - .3 * w.arme + .4 * w.coup, .02 * so + .06 * w.touche];
  R.tete = [.16 * f.un - .1 * f.deux + .12 * f.trois + .42 * z - .2 * w.touche - .15 * w.charge, -.12 * f.un + .1 * sin(t * .7) + .1 * f.trois,
    .07 * f.un + .05 * sin(b2) * f.deux - .1 * f.trois * (1 - z)];
  R.pan = [1 + .16 * f.deux + .03 * f.trois + .1 * w.coup + .12 * z, 1 + .02 * f.deux - .44 * z, 1 + .1 * f.deux + .06 * so * .3 + .1 * z];
  const v = amortir(g, t, R, 8 + 12 * w.vif); n.corps.position.set(...v.corps); n.torse.rotation.set(...v.torse); n.tete.rotation.set(...v.tete);
    n.manteau.scale.set(...v.pan); n.manteau.position.set(0, 0, v.corps[2]); n.manteau.rotation.set(0, v.torse[1] * .6, 0);
  n.jambes.position.z = v.corps[2]; for (const s of [1, -1]) { const j = s > 0 ? n.jG : n.jD; j.position.y = v.corps[1];
    j.rotation.x = v.pas[0] * .28 * s - v.pas[1] * .55; j.scale.y = 1 - v.pas[1] * .22; j.position.z = 0; }
  plier(u.bras[0], v.G, v.cG, v.aG, v.pG); plier(u.bras[1], v.D, v.cD, v.aD, pD); n.cheveux.rotation.set(.02 * so, 0, .015 * sin(t * 1.7));
  // le voile s'enroule vers le bandeau : tout le visage, puis la bouche seule, puis le visage entier
  const ouv = lisse(0, 1, f.apres1) * .5 + f.trois * .47; n.voile.scale.set(1 + ouv * .03, 1 - ouv, 1 + ouv * .05);
    n.voile.rotation.x = -.08 * f.deux * (1 + .5 * sin(t * 2.1)) - .1 * w.touche; n.voile.rotation.x -= .62 * f.trois;
    n.voile.position.set(0, .98 - .06 * f.trois, .06 - .06 * f.trois); n.voile.visible = f.trois < .97; n.bandeau.rotation.x = n.voile.rotation.x;
    n.bandeau.position.copy(n.voile.position); n.bandeau.scale.setScalar(1 - .05 * f.trois);
  n.paupG.rotation.x = n.paupD.rotation.x = min(.75, cligne(t) + .62 * z + .2 * w.touche);
  const m = u.mats; m['lueur:regard'].color.setRGB(.8, .9, 1.3).multiplyScalar((.55 * f.un + 1.2 * f.deux + w.charge) * (1 - z) * (1 - f.trois));
    n.balancier.rotation.z = -.42 * (1 - f.apres1) + f.deux * (.42 * sign(sin(t * 5)) * pow(abs(sin(t * 5)), .3)) + f.trois * .36 * sin(t * 2.2) * (1 - z);
  m['lueur:coeur'].color.setRGB(1.5, 1.05, .55).multiplyScalar(.25 + .5 * f.deux + 1.1 * f.trois);
    m['lueur:pointe'].color.setRGB(1.1, 1.3, 1.8).multiplyScalar(.6 + .6 * f.deux + 2 * w.charge);
    m.doublure.emissiveIntensity = f.trois * (.9 + .25 * sin(t * 2.2)) + .15 * f.deux;
  n.aureole.scale.setScalar(.55 + .45 * f.apres1 + .12 * w.charge); n.aureole.rotation.z = t * .12 + f.deux * .3 * sin(t * .8); n.aureole.visible = f.apres1 > .02;
    m['lueur:aureole'].color.setRGB(.55 + .9 * f.trois, .75 + .3 * f.trois, 1.5 - .9 * f.trois).multiplyScalar(f.apres1 * (.8 + .7 * w.charge) * (1 - .6 * z));
};
export function animer(g, t, te, etat, id) { ANIMER[id](g, t, te, etat, noms(g)); }
