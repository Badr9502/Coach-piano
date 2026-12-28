// Solmara : désert aux ombres mauves, bazar, bassins et palais flottants. Au fond, un oud colossal dont la rosace est un portail de lumière.
import { T, mergeGeometries, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, peint, nu, V, bois, semer, imageRond } from '../decor.js';
import { avec, BRUIT, Ambiance, Amas, boite, tour, tube, facettes, noteGeo, dessinerNote, Toiles, atlas, liquide, coulee, cumulus, volutes, oiseaux, copies, terrain, lueur,
  pousser, liberer } from './volkaris.js';
const { sin, cos, PI, max, min, pow, abs, hypot, floor } = Math;

const TEINTES = {
  aube: { a: [1.12, .66, .46], b: [.86, .56, .62], d: [.36, .42, .76], e: [.13, .2, .54], n1: [1.3, .84, .66], n2: [.56, .4, .62], ca: [1.6, 1.2, .8], astre: [.34, .08, -1],
    ra: .065, et: .1, nu: .55, br: [.72, .45, .46], bp: 70, bl: 430,
    hc: [.72, .66, 1], hs: [.6, .38, .46], hi: 1.3, sc: [1, .72, .5], si: 2.7, sd: [12, 8, 5], ac: [.62, .55, 1], ai: .7, la: .7 },
  jour: { a: [.98, .84, .68], b: [.46, .74, .92], d: [.12, .44, .84], e: [.04, .2, .6], n1: [1.4, 1.3, 1.16], n2: [.62, .62, .84], ca: [1.6, 1.4, 1], astre: [-.8, .8, -.6],
    ra: .06, et: 0, nu: .5, br: [.72, .64, .62], bp: 85, bl: 520,
    hc: [.66, .78, 1], hs: [.62, .4, .5], hi: 1.3, sc: [1, .88, .68], si: 2.75, sd: [-11, 13, 7], ac: [.72, .66, 1], ai: .45, la: .25 },
  soir: { a: [1.35, .56, .22], b: [.92, .3, .2], d: [.42, .17, .34], e: [.08, .08, .34], n1: [1.35, .6, .32], n2: [.44, .17, .36], ca: [1.7, 1.05, .5], astre: [-.34, .085, -1],
    ra: .085, et: .45, nu: .5, br: [.66, .27, .24], bp: 60, bl: 400,
    hc: [.68, .54, .98], hs: [.56, .3, .38], hi: 1.45, sc: [1, .6, .34], si: 3, sd: [-13, 9, 2], ac: [.6, .5, 1], ai: .8, la: 1 },
  nuit: { a: [.16, .17, .36], b: [.07, .1, .28], d: [.025, .05, .2], e: [.01, .02, .11], n1: [.24, .25, .44], n2: [.06, .07, .19], ca: [1.15, 1.1, .95], astre: [-.3, .21, -1],
    ra: .055, et: 1.2, nu: .4, br: [.07, .085, .2], bp: 60, bl: 390,
    hc: [.36, .46, 1], hs: [.3, .2, .42], hi: 1.1, sc: [.6, .7, 1], si: 1.45, sd: [-9, 13, 3], ac: [.45, .45, 1], ai: .5, la: 1.1 },
};
const LIEUX = { depart: [0, 14], zones: [[.5, 3], [0, -14], [0, -30]], enigme: [7.4, -23.6], echo: [-7.8, -5], instrument: [7.8, -38], pnj: [[5.4, 12], [-7.4, -21]], boss: [0,
  -48.7] };
const EAU = { c: [0x127f93, 0x1fa9ab, 0x55d3c4, 0xf2fff4], fige: [0x232c40, 0x323d55] }, CHUTE = { c: [0x3fb8c4, 0x86dfe0, 0xd2f7f4, 0xffffff], fige: [0x3d4962, 0x4c5a76] },
  SABLE = { c: [0xd98a4a, 0xf0b25a, 0xffd98a, 0xfff3c8], fige: [0x3f4a62, 0x55627e] };
const OASIS = [-10.4, 9.6, 3], BASSINS = [[-11, -30], [11, -30]], DB = [1.45, 4.6]; // bassins : centre et demi-côtés
const niveau = z => .5 * lisse(-4.6, -7, z) + .6 * lisse(-20.8, -23.2, z) + .8 * lisse(-37, -39.6, z);
const chemin = z => .6 * sin(z * .17);
const dune = (x, z) => { const u = x * .052 + z * .036 + .55 * sin(z * .05 + x * .012), f = u - floor(u);
  return (f < .74 ? pow(f / .74, 1.7) : 1 - pow((f - .74) / .26, .75)) * (3.2 + 6 * fbm(x * .03 + 4, z * .03)); };
function relief(x, z) {
  const d = max(abs(x) - 13.2, z - 21), fond = lisse(-61.5, -66, z); let h = niveau(z) * (1 - lisse(2, 16, d)) + (fbm(x * .4, z * .4) - .5) * .4 * lisse(-1.5, 3, d);
  h += dune(x, z) * max(lisse(1, 15, d) * lisse(48, 30, z), fond); h -= fond * 12;
  const e = hypot(x - OASIS[0], (z - OASIS[1]) * 1.1) + (br(x * .8, z * .8) - .5) * .9; h -= .75 * lisse(OASIS[2] + .3, OASIS[2] - 1, e);
  for (const [a, b] of BASSINS) h -= .9 * lisse(.05, -.25, max(abs(x - a) - DB[0], abs(z - b) - DB[1]));
  return h;
}

export function creer(scene, { dense = 1 } = {}) {
  const g = new T.Group; scene.add(g); semence(58); const amb = new Ambiance(scene, g, TEINTES, [0, 2]), ronds = [[OASIS[0], OASIS[1], OASIS[2] + .15]];
  const mur = new Amas, feu = new Amas, or = new Amas, E = new Toiles(8), D = new Toiles(3), EAUX = [], CHUTES = [];
  const CREME = C(0xf0d9b4), ROSE = C(0xe0a184), TERRE = C(0xc86f4a), TURQ = C(0x2aa7a6), BLEU = C(0x2f5fae), OR = C(0xf3b43a), BOIS = C(0x8a5038), BOIS2 = C(0xb9783f),
    MAG = C(0xc43d6e), SAF = C(0xf0a63c), LAMPE = C(0xffc25a), VIOL = C(0x7a55a8), TEINTS = [TERRE, TURQ, MAG, SAF, BLEU, VIOL];

  // ── Sable, rides du vent et chemin de zelliges
  const s0 = C(0xcc8f55), s1 = C(0xe3ae6c), om = C(0x8f66a6), vert = C(0x7e9c48);
  const solMat = avec(M(0xffffff, { vertexColors: true, roughness: 1 }), 'solS', { frag: [['#include <common>', `${BRUIT}
    vec3 zellige(vec2 p){vec2 c=floor(p),f=fract(p)-.5;float a=abs(f.x)+abs(f.y),b=max(abs(f.x),abs(f.y)),w=fwidth(p.x)+.02;float et=min(a*.78,b*1.12);
      float s=mod(c.x+c.y,2.);vec3 k=mix(vec3(.78,.60,.42),vec3(.70,.49,.36),s);vec3 e=mix(vec3(.05,.36,.38),vec3(.60,.20,.10),s);k=mix(k,e,smoothstep(.34+w,.34,et));
      k=mix(k,vec3(.86,.68,.40),smoothstep(.17+w,.17,et));return mix(vec3(.45,.32,.28),k,smoothstep(.5,.485-w*.5,b))*(.86+.24*hz(c));}`],
  ['#include <color_fragment>',
    `{vec2 p=vQ.xz;float w=p.y+1.1*sin(p.x*.55)+2.2*nz(p*.22)+p.x*.35;float ri=sin(w*3.4);float loin=smoothstep(.55,.06,fwidth(w*3.4));
      diffuseColor.rgb*=1.-loin*.13*smoothstep(.1,.75,ri);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.76,.98),loin*.5*smoothstep(.55,.95,ri));
    float ch=.6*sin(p.y*.17),d=abs(p.x-ch),n=nz(p*1.3)*.5+nz(p*3.1)*.2;float cour=length(p-vec2(0.,-48.7));
    float m=smoothstep(1.62,1.56,d)*step(p.y,30.)*step(-58.,p.y);m=max(m,smoothstep(9.4,9.34,cour));for(int i=0;i<3;i++){vec2 z=i==0?vec2(.5,3.):i==1?vec2(0.,-14.):vec2(0.,-30.);
      m=max(m,smoothstep(4.65,4.6,length(p-z)));}
    m*=smoothstep(.56,.5,n);vec3 z=zellige(p*1.45);float bord=max(smoothstep(1.36,1.4,d)*step(d,1.6),smoothstep(9.1,9.14,cour)*step(cour,9.36))*step(1.6,min(min(length(p-vec2(.5,3.))-3.,length(p-vec2(0.,-14.))-3.),length(p-vec2(0.,-30.))-3.));
    z=mix(z,vec3(.06,.33,.42),bord);diffuseColor.rgb=mix(diffuseColor.rgb,z,m*.76);}`]] });
  const solM = new T.Mesh(terrain(relief, (x, y, z, nx, ny, nz) => {
    const q = mixe(s0, s1, fbm(x * .08, z * .08) * 1.2 + y * .03); q.lerp(om, .55 * lisse(.0, .34, nx * .8 - nz * .35)); const o = hypot(x - OASIS[0], z - OASIS[1]);
    q.lerp(vert, .85 * lisse(6.6, 3.6, o + br(x, z) * 1.6)); return z < -62 ? q.lerp(om, .12) : q;
  }, { l: 125, avant: 48, fond: -64, loin: -230, K: 170 }), solMat); solM.receiveShadow = true; g.add(solM);
  // marches douces entre les terrasses
  for (const [z0, z1] of [[-4.6, -7], [-20.8, -23.2], [-37, -39.6]]) for (let i = 0; i < 5; i++) { const z = z0 + (z1 - z0) * (i + .5) / 5;
    mur.add(boite(7.4, .3, .54, .04), i % 2 ? CREME : ROSE, [chemin(z), niveau(z - .1) - .13, z]); }

  // ── Maçonnerie
  const merlons = (x, y, z, ry, l, c, e = .5) => { const n = max(2, floor(l / (e * 1.35))); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * l / n;
    for (const [w, h] of [[1, .5], [.6, .95]]) mur.add(boite(e * w, e * h, e * .7, .03), c, [x + a * cos(ry), y + e * h / 2, z - a * sin(ry)], [0, ry, 0]); } };
  const coupole = (x, y, z, r, c, p = 1) => { (c === OR ? or : mur).add(tour([[r * .92, 0], [r * 1.02, r * .16], [r * 1.1, r * .5], [r * .98, r * .92], [r * .62, r * 1.34],
    [r * .24, r * 1.62], [0, r * 1.95 * p]], 24), c, [x, y, z]); or.add(new T.SphereGeometry(r * .11, 8, 6), OR, [x, y + r * 2 * p, z]);
    or.add(new T.TorusGeometry(r * .15, r * .035, 5, 12, 5), OR, [x, y + r * 2.25 * p, z]);
    mur.add(tour([[r * 1.02, 0], [r * 1.1, .02], [r * 1.1, r * .16], [r, r * .17]], 24), c === OR ? CREME : OR, [x, y - r * .08, z]); };
  // arche en fer à cheval percée dans un panneau, claveaux alternés, bandeau de portée
  const profil = (r, h) => { const p = [], b = .34; p.push([r * cos(b), 0]); for (let i = 0; i <= 26; i++) { const a = -b + i / 26 * (PI + 2 * b);
    p.push([r * cos(a), h + r * sin(a) * 1.06]); } p.push([-r * cos(b), 0]); return p.map(q => new T.Vector2(...q)); };
  const arche = (x, z, ry, r, h, c, k = TURQ, y = relief(x, z) - .1) => {
    const L = r + .95, H = h + r + 1.15, s = new T.Shape([[-L, 0], [L, 0], [L, H], [-L, H]].map(q => new T.Vector2(...q))), trou = new T.Path(profil(r, h)); s.holes.push(trou);
      const R = (a, b, d) => [x + a * cos(ry) + d * sin(ry), y + b, z - a * sin(ry) + d * cos(ry)];
    mur.add(place(new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }), [0, 0, -.5]), c, R(0, 0, 0), [0, ry, 0]);
    for (let i = 0; i < 15; i++) { const a = -.3 + (i + .5) / 15 * (PI + .6); mur.add(place(boite(.52, (r + .1) * .24, 1.16, .04), [r + .17, 0, 0], [0, 0,
      0]).applyMatrix4(new T.Matrix4().makeRotationZ(a)), i % 2 ? CREME : k, R(0, h, 0), [0, ry, 0]); }
    mur.add(boite(2 * L + .3, .24, 1.3, .05), k, R(0, H, 0), [0, ry, 0]); merlons(x, y + H + .1, z, ry, 2 * L, c, .55);
      for (const q of [-1, 1]) { mur.add(boite(1.25, .7, 1.35, .08), k, R(q * (r + .5), .35, 0), [0, ry, 0]);
      or.add(new T.SphereGeometry(.16, 10, 8), OR, R(q * (r + .5), h + r + .55, .52), [0, 0, 0]); }
    for (const f of [1, -1]) E.pan((u, v) => R(f * (u - .5) * 2 * (L - .25), H - .12 - v * .62, f * .53), 6, { K: 1, N: 1 });
    return [R(-r - .5, 0, 0), R(r + .5, 0, 0)];
  };
  for (const z of [-22, -38.3]) for (const p of arche(0, z, 0, 3.3, 3.5, z < -30 ? CREME : ROSE, z < -30 ? BLEU : TURQ, niveau(z) - .25)) ronds.push([p[0], p[2], .75]);

  // ── Palmiers
  const palmier = (H, c, n) => { const B = [bois([V(0, -.3, 0), V(c * .25, H * .35, 0), V(c * .7, H * .72, 0), V(c, H, 0)], .24, .13, { K: 7, N: 12, noeuds: .1, pied: .8 })];
    peint(B[0], (x, y) => mixe(C(0xa8683f), C(0xd19a5c), .5 + .5 * sin(y * 9)));
    for (let k = 0; k < n; k++) { const a = k / n * 2 * PI + al(-.15, .15), L = al(1.9, 2.6), leve = al(.1, 1.0), P = [], N = 11, dir = [cos(a), sin(a)],
      pt = t => [c + dir[0] * L * t * (1 - .12 * t), H + leve * t * 1.5 - 2.3 * t * t * (1 - leve * .25), dir[1] * L * t * (1 - .12 * t)];
      for (let i = 0; i < N; i++) { const t = (i + .4) / N, p = pt(t), q = pt(min(1, t + .11)), w = .62 * sin(PI * min(1, t * .85 + .16));
        for (const s of [-1, 1]) { const f = [q[0] - dir[1] * s * w, q[1] - .3 * w - .06, q[2] + dir[0] * s * w]; P.push(...p, ...(s > 0 ? [...f, ...q] : [...q, ...f])); } }
      const f = new T.BufferGeometry; f.setAttribute('position', new T.Float32BufferAttribute(P, 3)); f.computeVertexNormals(); const N0 = f.attributes.normal; for (let i = 0;
        i < N0.count; i++) { const v = V(N0.getX(i), abs(N0.getY(i)) + .7, N0.getZ(i)).normalize(); N0.setXYZ(i, v.x, v.y, v.z); }
      const teinte = mixe(C(0x2f8a5a), C(0x9bb84a), al()); B.push(peint(f, (x, y, z) => teinte.clone().multiplyScalar(.72 + .5 * lisse(0, L, hypot(x - c, z))))); }
    for (let i = 0; i < 6; i++) B.push(nu(peint(place(new T.IcosahedronGeometry(.13, 1), [c + cos(i) * .2, H - .16 - (i % 2) * .12, sin(i) * .2]), () => C(0xd9702f))));
      return mergeGeometries(B); };
  const PAL = [[-13.6, 6.6, 1.15], [-13.9, 12, 1.3], [-9.3, 13.9, 1.05], [-6.6, 11.4, .8], [-12.2, 4.9, .85], [13.4, 13.6, 1.2], [15.4, 3, 1.25], [14.2, -1.6, 1], [-15, -2, 1.2],
    [-12.7, -36, 1.05], [12.7, -24.3, 1], [-13, -24.2, 1.15], [13.4, -35.8, 1.2], [-17, -27, 1.4], [17.4, -31, 1.35], [-17.6, -40, 1.3], [18, -42, 1.4], [-24, 14, 1.5], [22, 12,
    1.5], [-29, -30, 1.5], [30, -20, 1.5], [-19, 20, 1.4], [16, 20, 1.2], [-33, -5, 1.6], [26, -52, 1.5], [-25, -54, 1.5]];
  const matPal = avec(M(0xffffff, { vertexColors: true, side: T.DoubleSide, roughness: .9 }), 'palmier', { vert: [['#include <begin_vertex>',
    'transformed.x+=sin(uT*1.1+instanceMatrix[3].x)*.012*position.y*position.y*.4;transformed.y+=sin(uT*2.1+position.x*2.+position.z*3.+instanceMatrix[3].z)*.05*length(position.xz);']] });
  const PG = [palmier(5.2, 1.1, 13), palmier(4.4, -.8, 12)]; for (const k of [0, 1]) copies(g, PG[k], matPal, PAL.filter((_, i) => i % 2 === k).map(([x, z, e]) => {
    if (abs(x) < 14.2) ronds.push([x, z, .45]); return [x, relief(x, z), z, al(0, 6), e, C(0xffffff).multiplyScalar(al(.88, 1.1))]; }));

  // ── Oasis et bassins
  const disque = (x, y, z, r, a = 1) => { const c = new T.CircleGeometry(r, 36); c.rotateX(-PI / 2); c.scale(1, 1, a); c.translate(x, y, z);
    const p = c.attributes.position, u = c.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .3, p.getZ(i) * .3); EAUX.push(c); };
  disque(OASIS[0], -.3, OASIS[1], 3.5, .95); for (let i = 0; i < 24; i++) { const a = al(0, 2 * PI), r = OASIS[2] + al(.0, .5), s = al(.18, .5);
    mur.add(new T.IcosahedronGeometry(s, 2), mixe(ROSE, C(0xa98ab0), al()), [OASIS[0] + cos(a) * r, -.05, OASIS[1] + sin(a) * r * .92], [0, a, 0], [1.3, .7, 1]); }
  for (const [x, z] of BASSINS) {
    const y = niveau(z), [a, b] = DB; const c = new T.PlaneGeometry(2 * a, 2 * b); c.rotateX(-PI / 2); c.translate(x, y - .12, z);
      const p = c.attributes.position, u = c.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) * .3, p.getZ(i) * .3); EAUX.push(c);
    for (const s of [-1, 1]) { mur.add(boite(.42, .5, 2 * b + .8, .06), CREME, [x + s * (a + .15), y + .1, z]);
      mur.add(boite(2 * a + .7, .5, .42, .06), CREME, [x, y + .1, z + s * (b + .15)]); for (let i = 0; i < 12;
      i++) mur.add(boite(.46, .1, .5, .03), [TURQ, BLEU, SAF][i % 3], [x + s * (a + .15), y + .34, z + (i - 5.5) * .77]); }
    for (let k = -1; k < 2; k++) { const Z = z + k * 3; mur.add(tour([[.5, 0], [.2, .2], [.16, .7], [.62, .95], [.68, 1.08], [.5, 1.05], [0, .95]], 16), k ? ROSE : CREME, [x,
      y - .3, Z]); for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI; CHUTES.push(coulee([[x, y + 1.5, Z], [x + cos(t) * .28, y + 1.55, Z + sin(t) * .28], [x + cos(t) * .7,
      y + .9, Z + sin(t) * .7], [x + cos(t) * .92, y - .1, Z + sin(t) * .92]], .07, .16, { N: 9, K: 1 })); } }
    for (let k = -2; k <= 2; k++) ronds.push([x, z + k * 1.95, 1.85]);
  }
  const lotus = new Amas; for (let k = 0; k < 2; k++) for (let i = 0; i < 8 - k * 3; i++) { const a = i / (8 - k * 3) * 2 * PI + k;
    lotus.add(place(new T.SphereGeometry(.13, 6, 4), [0, .12, 0], [0, 0, 0], [.5, 1.3, .22]), (x, y) => mixe(C(0xffe3ea), C(0xe8568e), lisse(.05, .32, y)),
    [sin(a) * (.16 - k * .07), .02, cos(a) * (.16 - k * .07)], [.8 - k * .45, a, 0]); } lotus.add(new T.CircleGeometry(.42, 12), C(0x4f9a58), [.1, 0, .1], [-PI / 2, 0, 0]);
    lotus.add(new T.CircleGeometry(.3, 12), C(0x6fae5a), [-.4, .01, -.1], [-PI / 2, 0, 0]);
  const LO = []; for (let i = 0; i < 13; i++) { const a = al(0, 6.28), r = al(.4, 2.3); LO.push([OASIS[0] + cos(a) * r, -.28, OASIS[1] + sin(a) * r * .9, a, al(.7, 1.1)]);
    } for (const [x, z] of BASSINS) for (let i = 0; i < 9; i++) LO.push([x + al(-1.1, 1.1), niveau(z) - .1, z + al(-4.2, 4.2), al(0, 6), al(.6, .95)]);
    copies(g, mergeGeometries(lotus.L), M(0xffffff, { vertexColors: true, side: T.DoubleSide }), LO, false);

  // ── Jarres, coussins, tambours : le bric-à-brac du bazar
  const jarre = (x, y, z, e, c, k) => { const P = [[[0, 0], [.2, 0], [.4, .35], [.42, .6], [.24, .88], [.17, .98], [.26, 1.1], [.18, 1.1], [.12, .96]], [[0, 0], [.24, 0], [.3,
    .2], [.2, .72], [.12, 1.1], [.2, 1.25], [.13, 1.25]], [[0, 0], [.3, 0], [.48, .26], [.4, .52], [.28, .6], [.33, .68], [.24, .68]]][k];
    mur.add(tour(P, 16), (X, Y) => { const t = (Y - y) / e; return t > .5 && t < .6 || t > .3 && t < .34 ? CREME.clone() : mixe(c.clone().multiplyScalar(.7), c, lisse(0, .6, t));
    }, [x, y, z], [0, al(0, 6), 0], e); };
  const darbouka = (x, y, z, e, c) => { mur.add(tour([[.3, 0], [.17, .3], [.16, .5], [.36, .8], [.4, 1.02], [.36, 1.06]], 18), c, [x, y, z], [0, 0, 0], e);
    mur.add(tour([[.37, 0], [0, .03]], 18), CREME, [x, y + 1.05 * e, z], [0, 0, 0], e); or.add(new T.TorusGeometry(.39, .035, 5, 18), OR, [x, y + .98 * e, z], [PI / 2, 0, 0], e);
    or.add(new T.TorusGeometry(.18, .03, 5, 14), OR, [x, y + .42 * e, z], [PI / 2, 0, 0], e); };
  const lanterne = (x, y, z, e = 1, c = LAMPE) => { feu.add(tour([[0, 0], [.13, .06], [.2, .24], [.15, .42], [0, .46]], 8), c, [x, y - .52 * e, z], [0, 0, 0], e, true);
    or.add(tour([[.17, 0], [.1, .12], [.02, .2]], 8), OR, [x, y - .1 * e, z], [0, 0, 0], e);
    or.add(tour([[0, 0], [.07, .07], [.14, .08]], 8), OR, [x, y - .56 * e, z], [0, 0, 0], e); };
  const oudGeo = (A, x, y, z, ry, e, c) => { A.add(place(new T.SphereGeometry(.3, 12, 10), [0, 0, 0], [0, 0, 0], [1, 1.3, .55]), c, [x, y, z], [0, ry, 0], e);
    A.add(boite(.1, .75, .07, .02), BOIS, [x, y + .7 * e, z], [0, ry, 0], e); A.add(boite(.09, .3, .07, .02), OR, [x, y + 1.08 * e, z], [.7, ry, 0], e); };
  // étal : face tournée vers ry, toile bombée à festons, marchandises
  const etal = (x, z, ry, col, sorte) => {
    const y = niveau(z) - .05, R = (a, b, c) => [x + a * cos(ry) + c * sin(ry), y + b, z - a * sin(ry) + c * cos(ry)];
      ronds.push([...[R(-.9, 0, 0)].map(p => [p[0], p[2]])[0], 1.35], [...[R(.9, 0, 0)].map(p => [p[0], p[2]])[0], 1.35]);
    for (const s of [-1, 1]) for (const [c, h] of [[-.95, 3.1], [1, 2.55]]) { mur.add(new T.CylinderGeometry(.07, .09, h, 7), BOIS, R(s * 1.75, h / 2, c));
      or.add(new T.SphereGeometry(.12, 8, 6), OR, R(s * 1.75, h + .06, c)); }
    E.pan((u, v) => { const a = (u - .5) * 3.9, c = -1.05 + v * 2.55; return R(a, 3.15 - v * .62 - .22 * sin(PI * v) - .1 * sin(PI * u), c);
      }, col, { K: 12, N: 8, v1: .8, sp: (u, v) => .12 * sin(PI * u) }); E.pan((u, v) => R((u - .5) * 3.9, 2.52 - v * .55 - .1 * sin(PI * u), 1.5 + .02 * v), col, { K: 12, N: 3,
      v0: .8, sp: (u, v) => v * .4 });
    mur.add(boite(3.3, .85, 1.1, .06), BOIS2, R(0, .43, .35), [0, ry, 0]); E.pan((u, v) => R((u - .5) * 3.36, .9 - (v < .15 ? 0 : (v - .15) * .85), v < .15 ? .3 + v * 4.2 : .94),
      4 + sorte % 2, { K: 8, N: 6, v1: .62 });
    if (sorte === 0) for (let i = 0; i < 6; i++) jarre(...R(-1.35 + i * .54, .88, .2 + (i % 2) * .3), al(.45, .65), TEINTS[i % 6], i % 3);
    else if (sorte === 1) for (let i = 0; i < 4; i++) { const p = R(-1.2 + i * .8, .88, .4); mur.add(tour([[0, 0], [.2, 0], [.36, .16], [.33, .17], [0, .1]], 14), OR, p);
      for (let k = 0; k < 9; k++) mur.add(new T.IcosahedronGeometry(.11, 1), [C(0xf07a2a), C(0xd8344a), C(0xf2c23a), C(0x9a4ab0)][i],
      [p[0] + cos(k * 2.4) * .19 * (k > 5 ? .4 : 1), p[1] + .2 + (k > 5 ? .13 : 0), p[2] + sin(k * 2.4) * .19 * (k > 5 ? .4 : 1)]); }
    else { for (let i = 0; i < 3; i++) darbouka(...R(-1.1 + i * 1.1, .88, .35), .62, TEINTS[(i * 2 + sorte) % 6]); for (let i = 0; i < 3;
      i++) oudGeo(mur, ...R(-1.1 + i * 1.1, 1.75, -.8), ry, .8, [BOIS2, TERRE, SAF][i]); }
    for (const a of [-1.2, 0, 1.2]) lanterne(...R(a, 2.3, .9), .8, TEINTS[floor(al(0, 6))].clone().lerp(LAMPE, .72));
  };
  etal(-9.9, -9.4, PI / 2 - .12, 0, 0); etal(-10.2, -14.1, PI / 2, 1, 2); etal(-9.9, -18.6, PI / 2 + .12, 2, 1); etal(9.9, -9.6, -PI / 2 + .12, 3, 1);
    etal(10.2, -14.2, -PI / 2, 0, 3); etal(9.9, -18.7, -PI / 2 - .1, 1, 0);
  for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1, z = al(-20.4, -7.4), x = s * al(11.4, 13), e = al(.7, 1.3);
    jarre(x, niveau(z) - .03, z, e, TEINTS[floor(al(0, 6))], i % 3); }
  for (const [x, z, e, c, k] of [[-6.8, 13.4, 1.1, TERRE, 0], [-6.1, 14, .8, TURQ, 2], [7.6, 10.2, 1.2, BLEU, 1], [3.6, -23.6, 1.2, TERRE, 0], [-3.7, -23.7, 1.3, TURQ, 0], [4.2,
    -40.4, 1.3, MAG, 1], [-4.2, -40.4, 1.3, BLEU, 1], [-7.5, -37.4, 1, SAF, 0]]) { jarre(x, relief(x, z) - .03, z, e, c, k); ronds.push([x, z, .45 * e]); }

  // ── Maisons d'argile et tours-flûtes derrière le bazar
  const maison = (x, z, ry, l, h, p, c, dome) => {
    const y = min(relief(x, z), niveau(z)) - .8, R = (a, b, q) => [x + a * cos(ry) + q * sin(ry), y + b, z - a * sin(ry) + q * cos(ry)]; h += .8;
      mur.add(boite(l, h, p, .22), c, R(0, h / 2, 0), [0, ry, 0]); mur.add(boite(l + .2, .22, p + .2, .05), [TURQ, SAF, BLEU][floor(al(0, 3))], R(0, h - .5, 0), [0, ry, 0]);
      merlons(...R(0, h, p / 2 - .25), ry, l, c, .5);
    for (let i = -1; i < 2; i++) { const a = i * l * .28, b = h * (.42 + .16 * (i & 1));
      feu.add(new T.CapsuleGeometry(.24, .5, 3, 8), LAMPE, R(a, b, p / 2), [0, ry, 0], [1, 1, .3], true);
      mur.add(new T.TorusGeometry(.33, .09, 6, 14, PI), CREME, R(a, b + .28, p / 2 + .04), [0, ry, 0]);
      mur.add(boite(.8, .12, .4, .03), BOIS, R(a, b - .56, p / 2 + .12), [0, ry, 0]); mur.add(new T.CylinderGeometry(.05, .05, .9, 5), BOIS, R(a, h - .85, p / 2 + .2), [PI / 2,
      ry, 0]); }
    if (dome) coupole(...R(0, h + .1, -.1), min(l, p) * .4, dome); };
  [[-16.8, -8.2, PI / 2 - .2, 5, 4.6, 4, ROSE, TURQ], [-17.6, -14.2, PI / 2, 5.4, 6.4, 4.4, CREME, OR], [-16.8, -20.6, PI / 2 + .2, 5, 4.2, 4, C(0xe8b98c), null], [-23, -11,
    PI / 2, 6, 8.6, 5, C(0xe8b98c), TURQ], [16.8, -7.4, -PI / 2 + .2, 5, 4.4, 4, CREME, null], [17.4, -13, -PI / 2, 5.2, 5.6, 4.4, ROSE, OR], [16.8, -19.4, -PI / 2 - .2, 5.2,
    4.8, 4, CREME, BLEU], [23.4, -16, -PI / 2, 6, 8, 5, ROSE, TURQ]].forEach(a => maison(...a));
  const flute = (x, z, r, h, c) => { const y = min(relief(x, z), 1) - 1; mur.add(tour([[r * 1.25, 0], [r * 1.1, h * .08], [r, h * .12], [r * .9, h * .78], [r * 1.25, h * .82],
    [r * 1.25, h * .86], [r * .8, h * .86], [r * .74, h * .97], [0, h * .97]], 18), c, [x, y, z]); coupole(x, y + h * .97, z, r * .82, OR); const a = Math.atan2(-x * .7, 14);
    for (let i = 0; i < 6; i++) { const q = [x + sin(a) * r * (.99 - i * .012), y + h * (.24 + i * .085), z + cos(a) * r * (.99 - i * .012)];
    mur.add(new T.TorusGeometry(r * .3, r * .08, 6, 14), [TURQ, SAF][i % 2], q, [0, a, 0]);
    feu.add(new T.CircleGeometry(r * .27, 14), LAMPE, [q[0] + sin(a) * .04, q[1], q[2] + cos(a) * .04], [0, a, 0], 1, true); } };
  flute(-20.5, -18, 1.5, 15, CREME); flute(20.6, -9.4, 1.4, 13, ROSE); flute(-16.5, -46, 1.5, 13, ROSE); flute(17, -50, 1.6, 15, CREME);
  // guirlandes de lanternes et fanions au-dessus du bazar
  for (const z of [-7.2, -20.4]) { const y = niveau(z), H = z > -10 ? 4 : 0; // la première passe au-dessus de la caméra du deuxième combat
    for (const s of [-1, 1]) { mur.add(new T.CylinderGeometry(.1, .15, 7.4 + H, 8), BOIS, [s * 8.4, y + 3.6 + H / 2, z]);
    or.add(new T.SphereGeometry(.2, 10, 8), OR, [s * 8.4, y + 7.4 + H, z]); ronds.push([s * 8.4, z, .3]); } const f = t => [t * 8.4, y + H + 7.2 - 1.15 * (1 - t * t), z];
    or.add(tube([-1, -.5, 0, .5, 1].map(f), .025, 20, 4), BOIS); for (let i = 0; i < 9; i++) { const p = f(-.86 + i * .215); if (i % 2) lanterne(p[0], p[1] - .05, p[2], 1.1);
    else E.pan((u, v) => [p[0] + (u - .5) * .9 * (1 - v), p[1] - v * 1.0, p[2]], i % 4, { K: 3, N: 4, sp: (u, v) => v * .8, v1: .5 }); } }
  // grande tente de caravane, près de l'entrée
  { const x = 11.2, z = 7.6, n = 40; E.pan((u, v) => { const a = u * 2 * PI, r = .1 + 3.1 * pow(v, 1.35), h = 4.3 - 2.6 * pow(v, .72);
    return [x + sin(a) * r * (1 + .03 * cos(a * 8) * v), h + .1 * cos(a * 8) * v, z + cos(a) * r * (1 + .03 * cos(a * 8) * v)];
    }, 7, { K: n, N: 10, v1: .8, sp: (u, v) => v * .1 }); E.pan((u, v) => { const a = u * 2 * PI, r = 3.2 + .05 * v;
    return [x + sin(a) * r, 1.7 + .1 * cos(a * 8) - v * .45, z + cos(a) * r]; }, 7, { K: n, N: 2, v0: .8, sp: (u, v) => v * .3 });
    mur.add(new T.CylinderGeometry(.09, .11, 4.6, 8), BOIS, [x, 2.2, z]); or.add(noteGeo(), OR, [x - .1, 4.4, z], [0, -.5, 0], .8); for (let i = 0; i < 8;
      i++) { const a = i / 8 * 2 * PI; mur.add(new T.CylinderGeometry(.05, .06, 1.8, 6), BOIS, [x + sin(a) * 3.1, .85, z + cos(a) * 3.1]); } for (let i = 0; i < 7;
      i++) mur.add(new T.SphereGeometry(.36, 12, 8), TEINTS[i % 6], [x + sin(i * .9 + 3) * 1.7, .2, z + cos(i * .9 + 3) * 1.7], [0, i, 0], [1.2, .55, 1]);
      darbouka(x - .6, 0, z + .5, .8, MAG); lanterne(x - 1.4, 2.7, z + .6, 1.2); ronds.push([x, z, 3.3]); }

  // ── Énigme : sept jarres accordées ; Écho : cercle de tambours ; instrument : socle
  { const [x, z] = LIEUX.enigme, N7 = [0xd98b5a, 0x5aa9e0, 0xf0562f, 0x7ed6a0, 0xf5d142, 0xfff0c0, 0x9a6fd0]; for (let i = 0; i < 7;
    i++) { const a = -1.15 + i * .38, X = x + .9 + cos(a) * 1.9, Z = z + sin(a) * 2, e = 1.35 - i * .1, y = relief(X, Z); jarre(X, y, Z, e, C(N7[i]).multiplyScalar(.85), 0);
    feu.add(new T.CircleGeometry(.2 * e, 12), C(N7[i]), [X, y + 1.04 * e, Z], [-PI / 2, 0, 0], 1, true); ronds.push([X, Z, .5]); } }
  { const [x, z] = LIEUX.echo; for (let i = 0; i < 5; i++) { const a = PI * .62 + i * .52, X = x + cos(a) * 2.2, Z = z + sin(a) * 2, e = 1 + (i % 2) * .45;
    darbouka(X, relief(X, Z) - .03, Z, e, TEINTS[i]); ronds.push([X, Z, .5 * e]); } }
  { const [x, z] = LIEUX.instrument, X = x + 1.7, y = relief(X, z); mur.add(facettes(new T.CylinderGeometry(.9, 1.05, .5, 8)), CREME, [X, y + .2, z]);
    mur.add(facettes(new T.CylinderGeometry(.66, .74, .5, 8)), TURQ, [X, y + .66, z]); or.add(noteGeo(true), OR, [X - .3, y + 1.1, z], [0, -.7, 0], .9); ronds.push([X, z, 1.1]); }

  // ── Cour du boss : arcades latérales, balustrade, vasques de feu
  for (const s of [-1, 1]) { for (const z of [-43.6, -48.9, -54.2]) for (const p of arche(s * 13, z, s * -PI / 2, 1.55, 2, z === -48.9 ? CREME : ROSE, z === -48.9 ? BLEU : TURQ,
    1.8)) ronds.push([p[0], p[2], .75]);
    for (const z of [-41.2, -57.6]) { const x = s * 10, y = relief(x, z); mur.add(tour([[.7, 0], [.5, .3], [.36, 1.2], [.8, 1.7], [.9, 1.95], [.7, 1.95], [0, 1.8]], 16), CREME,
      [x, y, z]); for (let k = 0; k < 4; k++) feu.add(tour([[0, -.3], [.2, -.2], [.24, -.05], [.13, .24], [0, .66]], 8), [C(0xffa03a), C(0xffd05a), C(0xff7a4a), C(0xffe08a)][k],
      [x + sin(k * 1.7) * .2, y + 2.2 + k * .05, z + cos(k * 1.7) * .2], [.1, k, .1], 1, true); ronds.push([x, z, .8]); } }
  for (let i = 0; i < 27; i++) { const x = (i - 13) * 1.02, y = 1.85; mur.add(tour([[.2, 0], [.12, .15], [.2, .45], [.1, .8], [.18, .95]], 9), CREME, [x, y, -60]);
    if (i % 4 === 1) { mur.add(boite(.6, 1.5, .6, .06), ROSE, [x, y + .7, -60]); coupole(x, y + 1.5, -60, .3, i % 8 === 1 ? TURQ : OR);
    } } mur.add(boite(27.4, .22, .55, .05), TURQ, [0, 2.88, -60]); mur.add(boite(27.4, 6, .9, .1), ROSE, [0, -1.1, -60.1]);

  // ── Îles flottantes
  const roche = new Amas, SOURCESV = [];
  const ile = (x, y, z, r, s, vertes = 1) => { // plateau de sable et d'herbe, racine de roche en stalactite
    const q = new T.LatheGeometry([[0, .12], [.6, .1], [.9, .02], [1, -.08], [.95, -.22], [.7, -.5], [.42, -.85], [.2, -1.2], [0, -1.55]].reverse().map(p => new T.Vector2(...p)),
      26), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), Y = p.getY(i),
      k = 1 + .13 * sin(a * 3 + s) + .09 * sin(a * 7 + s * 2) * (Y < -.05 ? 1.7 : .7); p.setXYZ(i, p.getX(i) * k * r, Y * r * (Y < 0 ? 1 + .25 * sin(a * 5 + s) * lisse(-.1, -.8,
      Y) : .6), p.getZ(i) * k * r); } q.deleteAttribute('normal'); q.computeVertexNormals();
    roche.add(q, (X, Y, Z, nx, ny) => ny > .55 ? mixe(C(0xe6b472), C(0x86a84e), lisse(.42, .56, fbm(X * .25, Z * .25)) * vertes) : mixe(mixe(C(0xd08a6a), C(0x8d6aa6), lisse(0,
      -1.1, (Y - y) / r)), C(0xf0c08a), lisse(.55, .75, .5 + .5 * sin(Y * 2.2 + sin(X * .5))) * .45), [x, y, z]); };
  const palais = (x, y, z, e, n, s) => { // grappe de tours blanches à coupoles
    mur.add(tour([[1.5, 0], [1.4, 2.2], [1.65, 2.4], [1.65, 2.7], [0, 2.7]], 18), CREME, [x, y, z], [0, 0, 0], e); coupole(x, y + 2.75 * e, z, 1.35 * e, OR);
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + s, R = (1.9 + .5 * (i % 2)) * e, h = (1.6 + 1.9 * ((i * 7 + 3) % 5) / 4) * e, X = x + sin(a) * R, Z = z + cos(a) * R,
      r = .52 * e; mur.add(tour([[r * 1.2, -.3 * e], [r, .1 * h], [r * .92, h * .86], [r * 1.25, h * .93], [r * 1.25, h], [0, h]], 12), i % 3 ? CREME : ROSE, [X, y, Z]);
      coupole(X, y + h, Z, r * .95, [OR, TURQ, OR, BLEU][i % 4]); feu.add(new T.CapsuleGeometry(.09 * e, .22 * e, 2, 6), LAMPE, [X + sin(a) * r * .95, y + h * .55,
      Z + cos(a) * r * .95], [0, a, 0], [1, 1, .5], true); }
    for (let i = 0; i < 7; i++) { const a = (i - 3) * .42; feu.add(new T.CapsuleGeometry(.13 * e, .4 * e, 2, 6), LAMPE, [x + sin(a) * 1.42 * e, y + 1.35 * e,
      z + cos(a) * 1.42 * e], [0, a, 0], [1, 1, .4], true); } };
  const cascade = (x, y, z, l, h) => { CHUTES.push(coulee([[x, y + .12, z - l * 1.3], [x, y + .05, z], [x, y - h * .12, z + l * .28], [x, y - h * .5, z + l * .36], [x, y - h,
    z + l * .4]], l, l * 1.25, { N: 26, lat: [1, 0, 0] })); SOURCESV.push([x, y - h, z + l * .4, l * .8, 3, 3]); };
  const ILES = [[-36, 15, -74, 9, 1, 1.35], [34, 19, -84, 10, 2.4, 1.6], [-62, 25, -106, 13, 3.7, 2], [64, 14, -104, 12, 5, 1.8], [-33, 13, -27, 5, 1.8, .8], [37, 15.5, -36, 6,
    4.2, .95], [-15, 24, -128, 5, 6.1, .8], [20, 27, -136, 6, 7.3, .95]];
  for (const [x, y, z, r, s, e] of ILES) { ile(x, y, z, r, s); palais(x + (x > 0 ? 1 : -1) * r * .12, y + r * .05, z - r * .1, e * 1.05, 6, s);
    cascade(x - (x > 0 ? 1 : -1) * r * .5, y + .05, z + r * .84, r * .24, r * 2.1); }
  const PT = []; for (const [x, y, z, r, s] of ILES) for (let i = 0; i < 4; i++) { const a = s + i * 1.9, q = r * .72;
    PT.push([x + sin(a) * q, y + r * .03, z + cos(a) * q * .8, a, r * .085 + .15]); } copies(g, PG[1], matPal, PT, false);
  // île-mère de l'oud
  const O = { x: 0, y: 7, z: -112 }; ile(O.x, O.y, O.z, 21, .6); roche.add(new T.IcosahedronGeometry(1, 3), C(0xd9a878), [-17, 6, -106], [0, 0, 0], [5, 3, 5]);
  for (const [x, z, e, s] of [[-12.5, -106, 1.5, 1], [12.8, -106.5, 1.6, 2], [-8.2, -101.5, .85, 3], [8.4, -101, .9, 4]]) palais(O.x + x, O.y + .7, z, e, 6, s);
    cascade(-5, 7.3, -88.4, 3.4, 18); cascade(5, 7.3, -89.4, 2.8, 18);
  { // l'oud : caisse à côtes, table claire, manche, chevillier renversé
    const B = new Amas, e = 1.0, Y = O.y + .6, ry = -.16, Rz = p => [O.x + p[0] * cos(ry) + p[2] * sin(ry), Y + p[1], O.z - p[0] * sin(ry) + p[2] * cos(ry)], K = 40, N = 24,
      demi = v => 9 * pow(sin(PI * pow(v, .72)), .72) * (1 - .28 * v) + .55 * v, H = 20.5, P = [], I = [];
    for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const v = i / N, a = k / K * PI, w = demi(v); P.push(cos(a) * w, v * H, -sin(a) * w * .95 + .2); } for (let i = 0;
      i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    const dos = new T.BufferGeometry; dos.setAttribute('position', new T.Float32BufferAttribute(P, 3)); dos.setIndex(I); dos.computeVertexNormals(); const col = [];
      for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) (floor(k / 2.5) % 2 ? C(0xa8542f) : C(0xe09a4c)).toArray(col, col.length);
      const dn = place(dos, Rz([0, 0, 0]), [0, ry, 0]); dn.setAttribute('color', new T.Float32BufferAttribute(col, 3)); B.L.push(nu(dn));
    const contourF = k => { const p = []; for (let i = 0; i <= 40; i++) p.push(new T.Vector2(demi(i / 40) * k, H * .5 + (i / 40 - .5) * H * k)); for (let i = 40; i >= 0;
      i--) p.push(new T.Vector2(-demi(i / 40) * k, H * .5 + (i / 40 - .5) * H * k)); return new T.Shape(p); };
    B.add(new T.ExtrudeGeometry(contourF(1.03), { depth: .5, bevelEnabled: false }), C(0x8a3f34), Rz([0, 0, 0]), [0, ry, 0], 1, true);
      B.add(new T.ExtrudeGeometry(contourF(.96), { depth: .3, bevelEnabled: false }), (X, y) => mixe(C(0xf6cf8a), C(0xd98f4a), .5 + .5 * sin((y - Y) * .9)).lerp(C(0xf6cf8a), .6),
      Rz([0, 0, .35]), [0, ry, 0], 1, true);
    B.add(boite(1.9, 7.5, .9, .15), C(0x7a3a34), Rz([0, H + 2.4, .3]), [0, ry, 0], 1, true); B.add(boite(2.4, .5, 1.1, .1), OR, Rz([0, H + 6.1, .3]), [0, ry, 0], 1, true);
      B.add(boite(1.6, 5.4, .8, .15), C(0xb5523a), Rz([0, H + 7.6, -1.9]), [-.95, ry, 0], 1, true); for (let i = 0; i < 5;
      i++) for (const s of [-1, 1]) B.add(boite(1.5, .3, .3, .08), OR, Rz([s * 1.3, H + 6.6 + i * .52, -.5 - i * .74]), [0, ry, 0], 1, true);
    B.add(boite(6.2, .7, .8, .15), C(0x7a3a34), Rz([0, 2.7, 1]), [0, ry, 0], 1, true); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .28;
      feu.add(tube([Rz([a * 2.6, 2.8, 1.35]), Rz([a, H + 6.1, 1])], .07, 1, 5), C(0xffdf8a), [0, 0, 0], [0, 0, 0], 1, true); }
    for (let i = 0; i < 34; i++) { const v = i / 34 * PI * 2, w = 5; or.add(new T.SphereGeometry(.26, 7, 5), i % 2 ? TURQ : OR, Rz([sin(v) * w, 9.6 + cos(v) * w, .85])); }
    B.maille(g, M(0xffffff, { vertexColors: true, roughness: .75 }), false);
    // rosace : portail ajouré devant un disque de lumière tournante
    const cx = atlas(1, 1024, x => { x.translate(512, 512); x.fillStyle = '#6d3340'; x.beginPath(); x.arc(0, 0, 510, 0, 7); x.fill();
      x.globalCompositeOperation = 'destination-out'; const trou = (r, l, n, d) => { for (let i = 0; i < n; i++) { x.save(); x.rotate((i + d) / n * 2 * PI); x.beginPath();
      x.moveTo(0, -r - l); x.quadraticCurveTo(l * .62, -r, 0, -r + l); x.quadraticCurveTo(-l * .62, -r, 0, -r - l); x.fill(); x.restore(); } }; trou(400, 78, 16, 0);
      trou(290, 66, 12, .5); trou(300, 24, 12, 0); x.beginPath(); x.arc(0, 0, 205, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#f6c65a';
      x.strokeStyle = '#f6c65a'; x.lineWidth = 14; for (const r of [500, 348, 205]) { x.beginPath(); x.arc(0, 0, r - 4, 0, 7); x.stroke(); } x.save();
      dessinerNote(x, -62, 96, 230, true); x.restore(); });
    const t = new T.CanvasTexture(cx); t.colorSpace = T.SRGBColorSpace; const ros = new T.Mesh(new T.CircleGeometry(4.7, 48), M(0xffffff, { map: t, alphaTest: .5,
      emissive: 0xffc070, emissiveMap: t, emissiveIntensity: .25 })); ros.position.set(...Rz([0, 9.6, 1.05])); ros.rotation.y = ry; g.add(ros);
    const por = new T.Mesh(new T.CircleGeometry(4.7, 48), new T.ShaderMaterial({ uniforms: { ...U, v: amb.vie, la: amb.lampe },
      vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 q;uniform float uT,v,la;${BRUIT}void main(){float r=length(q),a=atan(q.y,q.x);float n=fz(vec2(a*1.9+r*4.-uT*.35,r*5.-uT*.5));
      float s=smoothstep(.46,.5,n);vec3 c=mix(vec3(1.5,.72,.22),vec3(2.1,1.75,.95),s);c=mix(vec3(2.3,2.1,1.6),c,smoothstep(.1,.55,r));
      c=mix(vec3(.035,.05,.09)+.03*s,c*(.65+.35*min(la,1.)),v);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
       por.position.set(...Rz([0, 9.6, .92])); por.rotation.y = ry; g.add(por);
    const h = new T.Mesh(new T.PlaneGeometry(26, 26), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { m: {
      value: imageRond([[0, .9], [.2, .5], [.5, .14], [1, 0]]) }, la: amb.lampe },
      vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 q;uniform sampler2D m;uniform float la;void main(){gl_FragColor=vec4(1.,.68,.3,texture2D(m,q).a*la*.6);}' }));
      h.position.set(...Rz([0, 9.6, 2.4])); h.renderOrder = 2; g.add(h);
  }
  // rubans de sable d'île en île
  const RUB = [[[-36, 15.4, -74], [-26, 21, -84], [-22, 13, -96], [-15, 8.4, -104]], [[34, 19.4, -84], [28, 25, -92], [21, 13, -100], [14, 8.4, -106]], [[-62, 25.6, -106], [-50,
    31, -94], [-44, 20, -82], [-38, 15.6, -76]], [[64, 14.6, -104], [52, 23, -100], [46, 24, -90], [37, 19.6, -86]], [[-33, 13.4, -27], [-37, 20, -40], [-42, 19, -58], [-38,
    15.6, -70]], [[37, 15.8, -36], [43, 22, -50], [42, 24, -66], [36, 19.6, -80]], [[-20, 2, -20], [-27, 4, -18], [-31, 9, -22], [-33, 13.4, -26]], [[24, 2, -44], [33, 6, -46],
    [38, 11, -42], [37, 15.8, -37]]];
  g.add(new T.Mesh(mergeGeometries(RUB.map(p => coulee(p, 1.5, 1.5, { N: 44 }))), liquide({ ...SABLE, ech: [1.4, 1.4], vit: .5, eclat: 1.05, seuils: [.3, .44, .62] })));
  g.add(new T.Mesh(mergeGeometries(EAUX), liquide({ ...EAU, ech: [3, 3], vit: .1, seuils: [.38, .54, .72] })));
    g.add(new T.Mesh(mergeGeometries(CHUTES), liquide({ ...CHUTE, ech: [2, 1.3], vit: .8, eclat: 1, bord: true, seuils: [.3, .44, .58] })));
  // buttes rocheuses à l'horizon
  for (const [x, z, r, h] of [[-105, -120, 24, 26], [-78, -170, 26, 20], [98, -140, 28, 30], [70, -190, 30, 22], [-118, -40, 22, 24], [116, -50, 24, 22], [-100, 30, 24, 20],
    [100, 34, 26, 24]]) { const q = tour([[1.25, -.3], [1.05, .25], [.86, .3], [.8, .72], [.66, .76], [.62, 1], [0, 1.02]], 22), p = q.attributes.position; for (let i = 0;
    i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .16 * sin(a * 3 + x) + .08 * sin(a * 8 + z);
    p.setXYZ(i, p.getX(i) * k * r, p.getY(i) * h, p.getZ(i) * k * r); } q.computeVertexNormals();
    roche.add(q, (X, Y) => mixe(C(0xb8705e), C(0xe2a070), .5 + .5 * sin(Y * .9)), [x, -9, z]); }
  roche.maille(g, M(0xffffff, { vertexColors: true, roughness: 1 }), false);

  // ── Tapis posés, tapis volants
  for (const [x, z, l, p, ry, c] of [[-6.9, -9.2, 1.7, 2.7, .15, 0], [7, -18.3, 1.7, 2.7, -.2, 1], [6.9, 6.9, 2.2, 3.2, -.9, 1], [-7.2, -18, 1.5, 2.4, -.1, 1], [-5.4, 8.6, 1.8,
    2.8, .7, 0]]) D.plat(x, relief(x, z) + .035, z, l, p, ry, c);
  D.plat(LIEUX.boss[0], niveau(-48) + .03, LIEUX.boss[1], 11, 11, 0, 2);
  const TISSUS = [['#c8443f', '#f8e2b8'], ['#1f9c9c', '#f8e2b8'], ['#e79a2e', '#8c2f5a'], ['#7a4fa3', '#f3c25a']], motifTapis = (x, i, t, h) => { const [f, b,
    o] = i ? ['#1d5f7a', '#f2c25a', '#c8443f'] : ['#a82f3f', '#f4d9a0', '#1f7f86']; x.fillStyle = b; x.fillRect(0, 0, t, h); x.fillStyle = f;
    x.fillRect(t * .05, t * .05, t * .9, h - t * .1); x.fillStyle = o; x.fillRect(t * .16, t * .16, t * .68, h - t * .32); x.fillStyle = b; for (let k = 0; k < 7;
    k++) { dessinerNote(x, t * (.1 + k * .125), t * .145, t * .08); dessinerNote(x, t * (.1 + k * .125), h - t * .065, t * .08); }
    x.fillStyle = f; for (let k = 0; k < 3; k++) { const cy = h * (.27 + k * .23), r = h * .115; x.beginPath(); for (let a = 0; a < 16;
      a++) x.lineTo(t / 2 + sin(a * PI / 8) * r * (a % 2 ? .72 : 1), cy - cos(a * PI / 8) * r * (a % 2 ? .72 : 1)); x.fill(); x.fillStyle = b;
      dessinerNote(x, t / 2 - r * .15, cy + r * .4, r * .95); x.fillStyle = f; } };
  E.maille(g, atlas(8, 256, (x, i, t, h) => {
    if (i < 4 || i === 7) { const [a, b] = i === 7 ? ['#2f62a8', '#f8e2b8'] : TISSUS[i], n = i === 7 ? 16 : 8; for (let k = 0; k < n; k++) { x.fillStyle = k % 2 ? b : a;
      x.fillRect(k * t / n, 0, t / n + 1, h); } x.fillStyle = '#f2b53c'; x.fillRect(0, h * .8, t, 10); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#fff';
      for (let k = 0; k <= n; k++) { x.beginPath(); x.moveTo((k - .5) * t / n, h); x.quadraticCurveTo(k * t / n, h * .86, (k + .5) * t / n, h); x.fill(); } }
    else if (i < 6) motifTapis(x, i - 4, t, h);
    else { x.fillStyle = '#17708a'; x.fillRect(0, 0, t, h); x.fillStyle = '#f6d68c'; for (let k = 0; k < 5; k++) x.fillRect(0, h * (.24 + k * .13), t, 9);
      x.fillStyle = '#fff1c8'; for (let k = 0; k < 6; k++) { x.save(); x.translate(t * (.04 + k * .165), h * (.8 - (k * 3 % 4) * .1)); x.scale(.22, 1);
      dessinerNote(x, 0, 0, 260, k % 3 === 1); x.restore(); } }
  }, 512)).material.alphaTest = .5;
  const texD = atlas(3, 512, (x, i, t, h) => { if (i < 2) return motifTapis(x, i, t, h);
    x.scale(1, h / t); x.translate(t / 2, t / 2); const c = 'rgba(255,222,150,.85)';
      for (const [r, f] of [[250, 'rgba(24,96,118,.8)'], [214, 'rgba(240,205,150,.85)'], [150, 'rgba(178,66,58,.75)']]) { x.fillStyle = f; x.beginPath(); for (let k = 0; k < 32;
      k++) x.lineTo(sin(k * PI / 16) * r * (k % 2 ? .88 : 1), cos(k * PI / 16) * r * (k % 2 ? .88 : 1)); x.fill(); } x.fillStyle = 'rgba(24,96,118,.9)'; for (let k = 0; k < 12;
      k++) { x.save(); x.rotate(k * PI / 6); dessinerNote(x, -6, -158, 40, k % 2 === 0); x.restore(); } x.fillStyle = c; x.beginPath(); for (let k = 0; k < 16;
      k++) x.lineTo(sin(k * PI / 8) * (k % 2 ? 58 : 122), cos(k * PI / 8) * (k % 2 ? 58 : 122)); x.fill(); x.fillStyle = 'rgba(24,96,118,.95)'; dessinerNote(x, -14, 26, 76);
      }, 768);
  D.maille(g, texD, { ombre: false, transparent: true });
  const vols = [0, 1, 0].map((c, i) => { const W = new Toiles(2); W.pan((u, v) => [(u - .5) * 2, .12 * sin(v * 7), (v - .5) * 3.2], c, { K: 6, N: 12, sp: () => .5 });
    const o = W.maille(g, atlas(2, 256, motifTapis, 384), {}); o.userData.vol = [[-17, 9, -34, 9, .11], [16, 11, -26, 10, -.09], [0, 13, -72, 22, .07]][i]; return o; });

  mur.maille(g, M(0xffffff, { vertexColors: true, roughness: .92, side: T.DoubleSide }));
    or.maille(g, M(0xffffff, { vertexColors: true, roughness: .35, metalness: .4, side: T.DoubleSide })); feu.maille(g, lueur(amb, 1.15), false);

  // ── Végétation
  const combat = (x, z) => min(...LIEUX.zones.map(([a, b]) => hypot(x - a, z - b)), hypot(x, z - LIEUX.boss[1]) - 3), semis = (geo, m, n, choix, ech, coul, ombre) => {
    const o = semer(geo, m, n * dense, 46, relief, choix, ech, coul, 0, -18); o.castShadow = !!ombre; g.add(o);
    }, oas = (x, z) => hypot(x - OASIS[0], z - OASIS[1]), bati = (x, z) => ronds.every(([a, b, r]) => hypot(x - a, z - b) > r + .25) && !BASSINS.some(([a,
    b]) => abs(x - a) < DB[0] + .6 && abs(z - b) < DB[1] + .7) && !(abs(x) > 8.8 && abs(x) < 26 && z < -5.4 && z > -24) && z > -59 && z < 24;
  const brin = new T.BufferGeometry; brin.setAttribute('position', new T.Float32BufferAttribute([-.05, 0, 0, .05, 0, 0, -.036, .38, .05, .036, .38, .05, 0, .8, .2], 3));
    brin.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3)); brin.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const mh = M(0xffffff, { side: T.DoubleSide, roughness: 1 }, { vent: .16, herbe: true }), v0 = C(0x4f9450), v1 = C(0xa6ae48), d0 = C(0xd9a850);
  semis(brin, mh, 13000, (x, z) => bati(x, z) && combat(x, z) > 4.8 && abs(x - chemin(z)) > 2.2 && (oas(x, z) < 6.5 + br(x, z) * 2 || fbm(x * .3 + 60, z * .3) > .62), (x,
    z) => oas(x, z) < 7.5 ? al(.6, 1.15) : al(.4, .8), (c, x, z) => c.copy(oas(x, z) < 7.5 ? v0 : d0).lerp(v1, al(0, .7)).multiplyScalar(al(.85, 1.15)));
  const agave = []; for (let k = 0; k < 15; k++) { const a = k * 2.4, i = .35 + k * .07, L = .75 - k * .018, c = new T.ConeGeometry(.1, L, 4, 1); c.scale(1, 1, .45);
    agave.push(nu(peint(place(place(c, [0, L / 2, 0]), [0, 0, 0], [1.35 - i * .85, a, 0]), (x, y, z) => mixe(C(0x3f8f86), C(0xb8dca0), lisse(.1, .8, hypot(x, y, z)))))); }
  semis(mergeGeometries(agave), M(0xffffff, { vertexColors: true, roughness: .9 }), 190, (x, z) => bati(x, z) && combat(x, z) > 7 && abs(x - chemin(z)) > 2.6, () => al(.7, 1.6),
    null, true);
  const fleur = []; for (let k = 0; k < 6; k++) { const a = k * 2.4, r = .05 + k * .04, X = cos(a) * r, Z = sin(a) * r, h = .34 + .15 * sin(k * 5);
    fleur.push(nu(peint(place(new T.CylinderGeometry(.012, .02, h, 3, 1, true), [X, h / 2, Z]), () => C(0x6f8f48)))); for (let p = 0; p < 5;
    p++) fleur.push(nu(peint(place(new T.OctahedronGeometry(.085), [X + cos(p * 1.257) * .08, h, Z + sin(p * 1.257) * .08], [0, 0, 0], [1, .5, 1]), () => mixe(C(0xd23a7c),
    C(0xff9ab0), k / 6)))); fleur.push(nu(peint(place(new T.OctahedronGeometry(.06), [X, h + .03, Z]), () => C(0xffd85a)))); }
  semis(mergeGeometries(fleur), M(0xffffff, { vertexColors: true, roughness: .8 }, { vent: .03 }), 360, (x, z) => bati(x, z) && combat(x,
    z) > 5.6 && abs(x - chemin(z)) > 2.2 && (oas(x, z) < 8 || fbm(x * .3 + 11, z * .3) > .55), () => al(.8, 1.4));

  // ── Air
  g.add(cumulus([[-110, 40, -170, 100, 0, 0], [105, 46, -175, 115, 1, 0], [-52, 26, -195, 74, 2, 1], [46, 24, -198, 80, 3, 0], [-155, 44, -80, 100, 1, 1], [155, 50, -70, 110, 2,
    0], [-140, 48, 60, 110, 3, 0], [140, 42, 70, 110, 0, 1], [0, 52, 180, 130, 1, 0]], amb));
  g.add(volutes(SOURCESV, 5, { couleur: [.95, 1.0, 1.02], alpha: .3, vitesse: .1, amb })); const pou = [], ecl = [[0, 9, -108, 6, 16, .3]]; for (let i = 0; i < 16;
    i++) pou.push([al(-26, 26), al(.2, 1.5), al(-56, 16), 5, 2.5, 1.6]); for (let i = 0; i < 24; i++) ecl.push([al(-13, 13), .3, al(-56, 16), 5, 6, .07]);
  g.add(volutes(pou, 3, { couleur: [1, .8, .56], alpha: .1, vitesse: .05, amb, derive: 3 }));
    g.add(volutes(ecl, 11 * dense | 0, { couleur: [2.2, 1.4, .5], alpha: .85, vitesse: .06, etincelle: true, amb, derive: 2 }));
  g.add(oiseaux(Array.from({ length: 26 }, (_, i) => [al(12, 46), al(12, 26), al(-90, -30), al(), al(.35, .6), al(.07, .15)]), amb, [1.1, 1.0, .92]));
  [[-7.6, 3.4, -14, 0xffb45a, 17, 13], [7.6, 3.4, -14, 0xffa050, 17, 13], [9, 2.6, 7.6, 0xffb060, 14, 10], [0, 5, -57.5, 0xffc878, 60, 19], [0, 5.4, -30, 0xffc070, 26,
    14]].forEach(([x, y, z, c, i, d]) => { const p = new T.PointLight(c, i, d, 1.5); p.position.set(x, y + niveau(z), z); g.add(p); amb.lampes.push([p, i]); });

  amb.heure(13); amb.etat(1, 90, 0, 0);
  return {
    g, nom: 'Solmara', sol: relief, lieux: LIEUX, soleil: amb.soleil, heure: h => amb.heure(h), etat: (v, r, x, z) => amb.etat(v, r, x, z),
    bouger(x, z, r = .5) { const borne = () => { z = max(-58.2, min(17.6, z)); x = max(-13.2 + r, min(13.2 - r, x)); }; borne(); [x, z] = pousser(x, z, r, ronds); borne();
      return [x, z]; },
    maj(dt, t) { U.uT.value = t; amb.suivre(); const k = .3 + .7 * amb.vie.value; vols.forEach((o, i) => { const [x, y, z, r, w] = o.userData.vol, a = t * w * k + i * 2;
      o.position.set(x + sin(a) * r, y + sin(t * .7 + i) * .5 * k, z + cos(a) * r * .6); o.rotation.set(0, a + (w > 0 ? PI / 2 : -PI / 2), .12 * sin(t + i)); }); },
    dispose() { amb.dispose(); liberer(g); },
  };
}
