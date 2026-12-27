// Noctaria : le royaume maudit. Cathédrales élancées, vitraux qui colorent le sol, orgues dans les falaises, cimetière de partitions, roses blanches,
// arbres tordus aux feuilles violettes, brume basse et bougies ; au fond, la cathédrale-orgue dont les tuyaux percent les nuages, devant une lune immense.
import { T, mergeGeometries, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, peint, nu, V, bois, feuillage, ciel, imageRond } from '../decor.js';
import {
  enrichir,
  peindre,
  uni,
  tube,
  tour,
  rocher,
  planter,
  points,
  terrain,
  deplaceur,
  cycle,
  eteindre,
  lointains,
  halos,
  rayonVivant,
  vider,
  parcours,
} from './nereide.js';
const { sin, cos, PI, max, min, pow, abs, hypot, sqrt, floor } = Math;

const LIEUX = {
  depart: [0, 16],
  zones: [
    [-2.4, 2],
    [2.4, -14],
    [-2.4, -30],
  ],
  enigme: [8.4, -23.2],
  echo: [-8.4, -7.4],
  instrument: [8.4, -39.4],
  pnj: [
    [5.6, 10.6],
    [-10.4, -21.6],
  ],
  boss: [0, -48],
};
const PALETTES = {
  jour: {
    h1: '#c4cdf0',
    h2: '#9fb0ee',
    h3: '#7a97e6',
    h4: '#4f70cc',
    n1: '#ffffff',
    n2: '#a9a6dc',
    astre: '#e6ecff',
    etoiles: 0,
    brume: '#93a9d8',
    loin: '#5a5fa8',
    soleil: '#fff0e2',
    forceSoleil: 2.1,
    ciel: '#c4d4f8',
    solR: '#7c7490',
    hemi: 1.3,
    appoint: 0.35,
    bougies: 0.5,
    vitrail: 0.75,
    taches: 0.6,
    nues: '#f4f0ff',
    pres: 24,
    loinB: 125,
  },
  aube: {
    h1: '#ffb4ae',
    h2: '#dca2d4',
    h3: '#938fe0',
    h4: '#5663bc',
    n1: '#ffe0d4',
    n2: '#a886c4',
    astre: '#fff0e4',
    etoiles: 0.25,
    brume: '#b08fc8',
    loin: '#5d4f9c',
    soleil: '#ffc6ac',
    forceSoleil: 1.9,
    ciel: '#b0a8f8',
    solR: '#6d5690',
    hemi: 1.2,
    appoint: 0.35,
    bougies: 0.85,
    vitrail: 0.95,
    taches: 0.6,
    nues: '#ffdcdc',
    pres: 20,
    loinB: 118,
  },
  soir: {
    h1: '#ff8a72',
    h2: '#d8708c',
    h3: '#5f449f',
    h4: '#2a2b74',
    n1: '#ff9c8c',
    n2: '#5c3c86',
    astre: '#ffe6bc',
    etoiles: 0.6,
    brume: '#7a64a8',
    loin: '#40337c',
    soleil: '#ffbe8c',
    forceSoleil: 1.9,
    ciel: '#98a0ec',
    solR: '#64507c',
    hemi: 1.1,
    appoint: 0.4,
    bougies: 1.1,
    vitrail: 1.4,
    taches: 0.7,
    nues: '#f0a4b4',
    pres: 18,
    loinB: 112,
  },
  nuit: {
    h1: '#5563bc',
    h2: '#36429c',
    h3: '#1d2670',
    h4: '#0c1244',
    n1: '#8c98e0',
    n2: '#262c70',
    astre: '#fff4d6',
    etoiles: 1,
    brume: '#3c4594',
    loin: '#1c2262',
    soleil: '#b4c6ff',
    forceSoleil: 1.5,
    ciel: '#7488f4',
    solR: '#3f3a7c',
    hemi: 1.05,
    appoint: 0.35,
    bougies: 1.35,
    vitrail: 1.6,
    taches: 0.9,
    nues: '#7f8cd8',
    pres: 16,
    loinB: 108,
  },
};
const RUBIS = '#e8345c',
  SAPHIR = '#2f6cf0',
  OR = '#ffc13d',
  EMERAUDE = '#1fae84',
  AMETHYSTE = '#9a4ff0',
  ROSEE = '#ff8fc0',
  AZUR = '#6fd4ff',
  JOYAUX = [RUBIS, SAPHIR, OR, EMERAUDE, AMETHYSTE, ROSEE, AZUR];
const P_BAS = '#6f6c98',
  P_HAUT = '#cbc3cf',
  P_CLAIR = '#faeedb',
  ARDOISE = ['#27507e', '#4f8fb8'];

// Contour d'une ogive de largeur w et de hauteur h, posée en y=0 ; k = élancement de la pointe.
function ogive(w, h, k = 1) {
  const L = [[-w / 2, 0]],
    h1 = h - w * 0.866 * k;
  for (let i = 0; i <= 8; i++) {
    const a = PI - ((i / 8) * PI) / 3;
    L.push([w / 2 + w * cos(a), h1 + w * sin(a) * k]);
  }
  for (let i = 7; i >= 0; i--) {
    const a = ((i / 8) * PI) / 3;
    L.push([-w / 2 + w * cos(a), h1 + w * sin(a) * k]);
  }
  L.push([w / 2, 0]);
  return L.map(a => new T.Vector2(...a));
}
const extrude = (forme, d, biseau = 0) => {
  const g = new T.ExtrudeGeometry(forme, { depth: d, bevelEnabled: biseau > 0, bevelSize: biseau, bevelThickness: biseau, bevelSegments: 1, curveSegments: 6 });
  g.translate(0, 0, -d / 2);
  return g;
};
// bande entre deux ogives : encadrement ou nervure
const cadre = (w, h, e, d, k = 1, biseau = 0.05) => extrude(new T.Shape([...ogive(w + 2 * e, h + e * 1.5 * k, k), ...ogive(w, h, k).reverse()]), d, biseau);
const boite = (w, h, d, p, r) => place(new T.BoxGeometry(w, h, d), p, r);

// Vitraux dessinés : quatre lancettes côte à côte, et une rosace.
function dessinLancettes() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const x = c.getContext('2d');
  [
    [SAPHIR, RUBIS, OR],
    [AMETHYSTE, ROSEE, AZUR],
    [EMERAUDE, OR, SAPHIR],
    [RUBIS, AMETHYSTE, OR],
  ].forEach(([a, b, d], n) => {
    x.save();
    x.translate(n * 256, 0);
    x.beginPath();
    x.rect(0, 0, 256, 512);
    x.clip();
    x.fillStyle = a;
    x.fillRect(0, 0, 256, 512);
    for (let j = 0; j < 13; j++)
      for (let i = 0; i < 6; i++) {
        const k = C(al() < 0.22 ? b : a).offsetHSL(al(-0.03, 0.03), 0, al(-0.09, 0.12));
        x.fillStyle = '#' + k.getHexString();
        x.beginPath();
        const X = i * 51 + (j % 2) * 25,
          Y = j * 42;
        x.moveTo(X, Y - 42);
        x.lineTo(X + 26, Y);
        x.lineTo(X, Y + 42);
        x.lineTo(X - 26, Y);
        x.fill();
      }
    x.strokeStyle = '#16102e';
    x.lineWidth = 4;
    for (let i = -12; i < 18; i++) {
      x.beginPath();
      x.moveTo(i * 51, 0);
      x.lineTo(i * 51 + 317, 512);
      x.moveTo(i * 51, 0);
      x.lineTo(i * 51 - 317, 512);
      x.stroke();
    }
    [96, 226, 356].forEach((Y, k) => {
      x.lineWidth = 9;
      x.fillStyle = k % 2 ? b : d;
      x.beginPath();
      x.arc(128, Y + 20, 58, 0, 7);
      x.fill();
      x.stroke();
      x.fillStyle = k % 2 ? d : '#fff3cf';
      x.lineWidth = 5; // une note par médaillon
      x.beginPath();
      x.ellipse(114, Y + 42, 19, 14, -0.4, 0, 7);
      x.fill();
      x.stroke();
      x.fillRect(128, Y - 20, 8, 62);
      x.beginPath();
      x.moveTo(132, Y - 22);
      x.quadraticCurveTo(168, Y, 152, Y + 26);
      x.quadraticCurveTo(156, Y + 4, 132, Y + 2);
      x.fill();
    });
    x.fillStyle = d;
    for (let i = 0; i < 6; i++) {
      x.beginPath();
      x.moveTo(i * 51 - 25, 512);
      x.lineTo(i * 51, 452);
      x.lineTo(i * 51 + 25, 512);
      x.fill();
      x.stroke();
    }
    x.lineWidth = 12;
    x.strokeRect(0, 0, 256, 512);
    x.restore();
  });
  return c;
}
function dessinRosace() {
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const x = c.getContext('2d');
  x.translate(512, 512);
  x.fillStyle = '#16102e';
  x.beginPath();
  x.arc(0, 0, 511, 0, 7);
  x.fill();
  x.strokeStyle = '#16102e';
  const secteur = (a, b, r0, r1, coul) => {
    x.fillStyle = coul;
    x.beginPath();
    x.arc(0, 0, r1, a, b);
    x.arc(0, 0, r0, b, a, true);
    x.closePath();
    x.fill();
    x.lineWidth = 9;
    x.stroke();
  };
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI;
    secteur(a, a + PI / 12, 440, 500, i % 2 ? SAPHIR : AMETHYSTE);
    secteur(a, a + PI / 12, 300, 440, i % 2 ? '#2450c8' : '#5a2fc0');
  }
  for (let i = 0; i < 12; i++) {
    x.save();
    x.rotate((i / 12) * 2 * PI);
    x.lineWidth = 10;
    x.fillStyle = i % 2 ? RUBIS : '#ff6a8c';
    x.beginPath();
    x.moveTo(0, 128);
    x.bezierCurveTo(100, 210, 82, 320, 0, 352);
    x.bezierCurveTo(-82, 320, -100, 210, 0, 128);
    x.fill();
    x.stroke();
    x.fillStyle = i % 2 ? OR : AZUR;
    x.beginPath();
    x.ellipse(0, 262, 30, 58, 0, 0, 7);
    x.fill();
    x.stroke();
    x.rotate(PI / 12);
    x.fillStyle = i % 2 ? '#fff0c4' : OR;
    x.beginPath();
    x.arc(0, 402, 44, 0, 7);
    x.fill();
    x.stroke();
    x.fillStyle = RUBIS;
    x.beginPath();
    x.ellipse(-6, 412, 14, 10, -0.4, 0, 7);
    x.fill();
    x.fillRect(4, 374, 5, 40);
    x.fillStyle = EMERAUDE;
    x.beginPath();
    x.moveTo(0, 150);
    x.lineTo(24, 205);
    x.lineTo(0, 250);
    x.lineTo(-24, 205);
    x.fill();
    x.stroke();
    x.restore();
  }
  for (let i = 0; i < 8; i++) secteur((i * PI) / 4, ((i + 1) * PI) / 4, 62, 128, i % 2 ? SAPHIR : ROSEE);
  x.fillStyle = '#fff3cf';
  x.beginPath();
  x.arc(0, 0, 62, 0, 7);
  x.fill();
  x.stroke();
  return c;
}
const image = c => {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const flou = (c, w, h) => {
  const d = document.createElement('canvas');
  d.width = w;
  d.height = h;
  const x = d.getContext('2d');
  x.imageSmoothingQuality = 'high';
  x.drawImage(c, 0, 0, w, h);
  return image(d);
};

export function creer(scene, { dense = 1 } = {}) {
  semence(4242);
  const g = new T.Group(),
    obstacles = [],
    { chemin, marge, niveau, libre } = parcours({
      sens: -1,
      lieux: LIEUX,
      marches: [
        [-4.6, -7.4, 0.3],
        [-20.6, -23.4, 0.3],
        [-36.6, -39, 0.7],
      ],
    });
  g.name = 'noctaria';
  scene.add(g);
  const sol = (x, z) => {
    const cote = lisse(14, 36, abs(x)),
      arriere = lisse(26, 46, z),
      plat = lisse(0, 3, marge(x, z)) * lisse(0.6, 3.2, abs(x - chemin(z)));
    return (
      niveau(z) +
      plat * (fbm(x * 0.15 + 60, z * 0.15 + 60) - 0.45) * 1.3 +
      cote * (fbm(x * 0.06 + 20, z * 0.06 + 50) * 7 - 0.6) +
      arriere * 4 * br(x * 0.07 + 60, z * 0.07 + 60) +
      lisse(-59, -67, z) * 2.2 * lisse(26, 16, abs(x))
    );
  };
  const ajoute = o => (g.add(o), o),
    maille = (geo, m, ombre = true) => {
      const o = new T.Mesh(geo, m);
      o.castShadow = ombre;
      o.receiveShadow = true;
      return ajoute(o);
    };
  const mPierre = M('#ffffff', { vertexColors: true, roughness: 0.95 }),
    mGrand = enrichir(M('#ffffff', { vertexColors: true, roughness: 0.9 }), 'grand', { brume: 0.5 });

  // ── Ciel, lune et horizon de flèches
  const uVie = { value: 1 },
    dome = ajoute(ciel({ uAstre: [0.2, 0.185, -1], uRA: 0.125, uEt: 1 }, uVie)),
    uC = dome.material.uniforms;
  dome.renderOrder = -2;
  dome.frustumCulled = false;
  dome.onBeforeRender = (r, s, cam) => dome.matrixWorld.setPosition(cam.position); // la lune reste à l'infini
  const ville = (n, s, h, base) => {
    const F = Array.from({ length: n }, (_, i) => {
      const a = ((i + al(0.1, 0.9)) / n) * 2 * PI,
        l = al(0.012, 0.03);
      return [a, l, h * al(0.4, 1), h * al(0.3, 0.7), al() < 0.4];
    });
    return a => {
      let y = base + 5 * br(a * 6 + s, s);
      for (const [c, l, hh, fl, double] of F) {
        const d = abs(a - c);
        if (d < l) y = max(y, hh + (d < l * 0.8 ? fl * (1 - d / (l * 0.8)) : 0));
        else if (double && d < l * 2.6) y = max(y, hh * 0.72 + max(0, 1 - abs(d - l * 1.8) / (l * 0.7)) * fl * 0.6);
      }
      return y;
    };
  };
  const horizon = ajoute(
    lointains(
      [
        { R: 122, mele: 0.32, haut: ville(26, 3, 24, 5) },
        { R: 104, mele: 0.55, haut: ville(24, 9, 17, 3) },
        { R: 86, mele: 0.8, haut: ville(20, 17, 11, 2) },
      ],
      -8,
      1500,
    ),
  );

  // ── Sol : lande mauve, allée pâle
  const c0 = C('#569a8c'),
    c1 = C('#7f8fb4'),
    c2 = C('#5aa67c'),
    c3 = C('#e4d4cc'),
    c4 = C('#a9b4bc');
  maille(
    terrain(
      sol,
      (x, y, z) => {
        const c = mixe(c0, c1, fbm(x * 0.12 + 70, z * 0.12 + 70) * 1.6 - 0.3),
          t = abs(x - chemin(z));
        c.lerp(c2, lisse(0.45, 0.72, fbm(x * 0.1 + 10, z * 0.1 + 90)) * 0.7);
        c.lerp(c4, 0.7 * lisse(0.8, -1, marge(x, z)));
        c.lerp(c3, lisse(2.1, 1.3, t + br(x * 1.4 + 40, z * 1.4 + 80) * 0.7) * 0.85);
        return c;
      },
      150,
      176,
    ),
    M('#ffffff', { vertexColors: true, roughness: 1 }),
    false,
  );

  // ── Trousse gothique : tout s'empile dans deux listes, pierre et vitraux
  let S = [],
    W = [];
  const listes = { S: [], W: [], GS: [], GW: [] },
    pierre = (q, bas = P_BAS, haut = P_HAUT, t = 0.12) => S.push(peindre(q, bas, haut, t));
  const batir = (fn, p, ry = 0, grand = false, e = 1) => {
    S = [];
    W = [];
    fn();
    const m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(e, e, e));
    S.forEach(q => (grand ? listes.GS : listes.S).push(q.applyMatrix4(m)));
    W.forEach(q => (grand ? listes.GW : listes.W).push(q.applyMatrix4(m)));
  };
  const vitre = (w, h, x, y, z, k = 1, n = floor(al(0, 4)), ry = 0) => {
    const q = new T.ShapeGeometry(new T.Shape(ogive(w, h, k))),
      p = q.attributes.position,
      u = q.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, (n + 0.02 + 0.96 * (p.getX(i) / w + 0.5)) / 4, p.getY(i) / h);
    W.push(place(q.toNonIndexed(), [x, y, z], [0, ry, 0]));
  };
  const pinacle = (x, y, z, h, r = 0.32) => {
    pierre(place(new T.CylinderGeometry(r, r * 1.15, h * 0.4, 4), [x, y + h * 0.2, z], [0, PI / 4, 0]));
    pierre(place(new T.ConeGeometry(r * 1.35, h * 0.7, 4), [x, y + h * 0.72, z], [0, PI / 4, 0]), P_HAUT, P_CLAIR);
    S.push(uni(place(new T.SphereGeometry(r * 0.45, 8, 6), [x, y + h * 1.08, z]), '#e8c878'));
  };
  const fleche = (x, y, z, h, r) => {
    pierre(place(new T.ConeGeometry(r, h, 8), [x, y + h / 2, z]), ARDOISE[0], ARDOISE[1]);
    S.push(uni(place(new T.SphereGeometry(r * 0.13, 8, 6), [x, y + h + r * 0.06, z]), '#f0cc7c'));
  };
  const tuyau = (x, y, z, r, h, or = false) => {
    // tuyau d'orgue : pied conique, bouche dorée, reflet peint
    const q = tour(
        [
          [r * 0.28, 0],
          [r * 0.4, r * 0.4],
          [r, r * 2.2],
          [r, h * 0.5],
          [r, h - r * 0.3],
          [r * 1.1, h - r * 0.28],
          [r * 1.1, h],
          [r * 0.82, h],
          [r * 0.8, h - r * 1.2],
        ],
        14,
      ),
      a = C(or ? '#c98a48' : '#6a6cae'),
      b = C(or ? '#ffdc8c' : '#dcdcf8'),
      n = C(or ? '#8a5640' : '#44437e');
    S.push(
      nu(
        peint(place(q, [x, y, z]), (X, Y, Z, nx, ny, nz) => {
          const k = 0.32 + 0.68 * Math.exp(-pow((nx + 0.35) / 0.42, 2)) - 0.25 * lisse(0.4, 1, nx);
          return mixe(n, mixe(a, b, k), lisse(y + h, y + h * 0.75, Y) * 0.15 + 0.85);
        }),
      ),
    );
    const by = y + r * 2.9;
    S.push(
      uni(place(new T.SphereGeometry(1, 10, 6), [x, by + r * 0.2, z + r * 0.82], [0, 0, 0], [r * 0.62, r * 0.62, r * 0.25]), n),
      uni(place(new T.CylinderGeometry(r * 1.03, r * 1.03, r * 0.28, 14), [x, by - r * 0.55, z]), '#e0b05c'),
    );
  };
  // travée de nef : mur percé, lancette, contrefort, arc-boutant vers une pile extérieure (côté +z local)
  const travee = (x, w, h, n, { arc = 0, casse = 1, pile = 0 } = {}) => {
    const H = h * casse,
      wh = min(H - 3.2, h * 0.62),
      ww = w * 0.52,
      f = new T.Shape(
        [
          [-w / 2, -3],
          [w / 2, -3],
          [w / 2, H - (casse < 1 ? al(0.4, 1.8) : 0)],
          [w * 0.1, H - (casse < 1 ? al(0, 0.8) : 0)],
          [-w / 2, H],
        ].map(a => new T.Vector2(...a)),
      );
    if (wh > ww) {
      f.holes.push(new T.Path(ogive(ww, wh).map(p => p.add(new T.Vector2(0, 2.2)))));
      const c = cadre(ww * 0.98, wh, 0.22, 0.5);
      pierre(place(c, [x, 2.2, 0.5]), P_HAUT, P_CLAIR, 0.06);
      if (casse === 1) vitre(ww, wh, x, 2.2, 0.32, 1, n);
      pierre(boite(ww + 0.8, 0.3, 0.7, [x, 2.1, 0.5]), P_HAUT, P_CLAIR, 0.06);
      if (casse === 1) for (const s of [-1, 1]) S.push(uni(boite(0.09, wh * 0.72, 0.16, [x + s * ww * 0.17, 2.2 + wh * 0.36, 0.4]), P_HAUT));
    }
    pierre(place(extrude(f, 0.8), [x, 0, 0]));
    if (casse === 1) {
      pierre(boite(w, 0.45, 1.3, [x, H, 0.1]), P_HAUT, P_CLAIR, 0.05);
      for (let i = 0; i < 4; i++)
        pierre(place(new T.CylinderGeometry(0.02, 0.3, 0.6, 4), [x - w / 2 + ((i + 0.5) * w) / 4, H + 0.5, 0.35]), P_HAUT, P_CLAIR, 0.05);
    }
    const X = x - w / 2;
    pierre(boite(0.9, H * 0.8 + 3, 1.5, [X, H * 0.4 - 1.5, 0.7]));
    pierre(boite(1.1, 0.3, 1.8, [X, H * 0.5, 0.75]), P_HAUT, P_CLAIR, 0.05);
    if (casse > 0.8) pinacle(X, H * 0.8, 0.9, 3.4);
    if (arc) {
      const pts = [],
        hh = H * 0.84;
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        pts.push(new T.Vector2(1 + t * arc, hh - (hh - pile) * pow(t, 2.1)));
      }
      for (let i = 12; i >= 0; i--) {
        const t = i / 12;
        pts.push(new T.Vector2(1 + t * arc, hh + 0.75 - (hh - pile) * t * 0.82));
      }
      const a = extrude(new T.Shape(pts), 0.55, 0.04);
      a.rotateY(-PI / 2);
      pierre(place(a, [X, 0, 0]), P_HAUT, P_CLAIR, 0.08);
      pierre(boite(1.05, pile + 4.4, 1.15, [X, pile / 2 - 1.6, arc + 1.2]));
      pierre(boite(1.35, 0.3, 1.45, [X, pile * 0.55, arc + 1.2]), P_HAUT, P_CLAIR, 0.05);
      pierre(boite(1.5, 1.2, 1.6, [X, 0.1, arc + 1.2]));
      pinacle(X, pile + 0.6, arc + 1.2, 3.8, 0.42);
    }
  };
  const nef = (n, w, h, toit = 5) => {
    for (let i = 0; i < n; i++) travee((i - (n - 1) / 2) * w, w, h, i % 4);
    const L = n * w,
      s = new T.Shape(
        [
          [-3.6, 0],
          [0, toit * 1.5],
          [3.6, 0],
        ].map(a => new T.Vector2(...a)),
      ),
      r = extrude(s, L);
    r.rotateY(PI / 2);
    pierre(place(r, [0, h + 0.2, -3.2]), ARDOISE[0], ARDOISE[1], 0.1);
    pierre(boite(L, h + 3, 5.6, [0, h / 2 - 1.5, -3.6]));
    for (let i = 0; i <= n * 2; i++) S.push(uni(place(new T.ConeGeometry(0.12, 0.8, 4), [-L / 2 + (i * w) / 2, h + toit * 1.5 + 0.5, -3.2]), '#e8c878'));
  };
  const clocher = (x, z, w, h, fl) => {
    pierre(boite(w, h + 4, w, [x, h / 2 - 2, z]));
    for (const k of [0.34, 0.68, 1]) pierre(boite(w + 0.5, 0.4, w + 0.5, [x, h * k, z]), P_HAUT, P_CLAIR, 0.05);
    for (const a of [0, 1])
      for (const s of [-1, 1]) {
        const d = w / 2 + 0.06,
          p = a ? [x + s * d, 0, z] : [x, 0, z + s * d],
          ry = a ? (s * PI) / 2 : s > 0 ? 0 : PI;
        for (const [y, hh] of [
          [h * 0.39, h * 0.25],
          [h * 0.72, h * 0.24],
        ]) {
          vitre(w * 0.36, hh, p[0], y, p[2], 1, undefined, ry);
          pierre(place(cadre(w * 0.36, hh, 0.16, 0.3), [p[0], y, p[2]], [0, ry, 0]), P_HAUT, P_CLAIR, 0.05);
        }
      }
    for (const a of [-1, 1]) for (const b of [-1, 1]) pinacle(x + (a * w) / 2, h, z + (b * w) / 2, w * 0.85, w * 0.1);
    fleche(x, h + 0.2, z, fl, w * 0.56);
  };

  // nef de gauche, ses arcs-boutants et la chapelle ruinée de droite
  const NEF = -20.5,
    FEN = [];
  batir(
    () => {
      for (let i = 0; i < 7; i++) {
        const casse = [1, 1, 1, 1, 1, 0.78, 0.5][i];
        travee(15.6 - i * 5.2, 5.2, 12.5, i % 4, { arc: i < 6 ? 5.4 : 0, casse, pile: 5.6 });
        if (casse === 1) FEN.push([i, 15.6 - i * 5.2]);
      }
      const r = extrude(
        new T.Shape(
          [
            [-3.6, 0],
            [0, 7.5],
            [3.6, 0],
          ].map(a => new T.Vector2(...a)),
        ),
        26,
      );
      r.rotateY(PI / 2);
      pierre(place(r, [5.2, 12.6, -3.4]), ARDOISE[0], ARDOISE[1], 0.1);
      clocher(20.5, -2.6, 5.4, 17, 13);
    },
    [NEF, 0, -9],
    PI / 2,
  );
  for (let i = 0; i < 6; i++) obstacles.push([NEF + 6.6, -9 - (15.6 - i * 5.2 - 2.6), 1.05]);
  batir(() => nef(4, 4.6, 10), [22, sol(20, 9) - 0.5, 9], -PI / 2 + 0.12);
  batir(
    () => {
      clocher(0, 0, 5.2, 16, 14);
    },
    [21.5, sol(21, -5) - 0.6, -5.5],
    -0.2,
  );
  batir(
    () => {
      nef(5, 4.8, 12);
      clocher(-15, -2, 5.6, 19, 16);
    },
    [-29, sol(-28, -58), -60],
    0.62,
  );
  batir(
    () => {
      nef(4, 4.8, 11);
      clocher(13, -2, 5.4, 17, 17);
    },
    [31, sol(29, -58), -61],
    -0.7,
  );
  batir(
    () => {
      nef(5, 5, 12);
      clocher(15.4, -2, 6, 20, 15);
      clocher(-15.4, -2, 6, 20, 15);
    },
    [0, sol(0, 46) - 0.5, 50],
    PI,
  );
  batir(() => clocher(0, 0, 5, 14, 13), [-24, sol(-24, 30), 30], 0.3);
  batir(() => clocher(0, 0, 5, 17, 14), [27, sol(27, 34), 33], 0.5);

  // portes de l'allée : grandes nervures d'une nef disparue, et leurs lustres
  const bougies = [],
    cierge = (x, y, z, e = al(0.7, 1.25)) => bougies.push([x, y, z, e]);
  const porte = (z, entiere) =>
    batir(() => {
      for (const s of [-1, 1]) {
        const X = s * 6.9;
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * 2 * PI;
          pierre(place(new T.CylinderGeometry(0.27, 0.27, 6.2, 8), [X + cos(a) * 0.55, 2.6, sin(a) * 0.55]));
        }
        pierre(place(new T.CylinderGeometry(1.15, 1.35, 0.9, 8), [X, 0.1, 0]), P_HAUT, P_CLAIR, 0.05);
        pierre(place(new T.CylinderGeometry(1.15, 0.7, 0.7, 8), [X, 5.6, 0]), P_HAUT, P_CLAIR, 0.05);
        if (entiere || s < 0) pinacle(X, 6.4, 0, 4.4, 0.5);
      }
      const demi = L => (entiere ? L : L.filter(p => p.x < -1.2)),
        arc = (w, h, e, d) => {
          const a = ogive(w + 2 * e, h + e, 0.66),
            b = ogive(w, h, 0.66);
          return extrude(new T.Shape([...demi(a), ...demi(b).reverse()]), d, 0.06);
        };
      pierre(place(arc(12.6, 6.4 + 1.4, 0.62, 1.3), [0, 5.2, 0]), P_HAUT, P_CLAIR, 0.1);
      pierre(place(arc(11.9, 7.3, 0.36, 0.6), [0, 5.2, 0]));
      if (entiere) {
        const y = 8.4;
        S.push(
          uni(place(new T.CylinderGeometry(0.04, 0.04, 4, 5), [0, y + 2.3, 0]), '#5a4a78'),
          uni(place(new T.TorusGeometry(1.35, 0.07, 6, 28), [0, y, 0], [PI / 2, 0, 0]), '#d8a860'),
          uni(place(new T.TorusGeometry(0.7, 0.06, 6, 20), [0, y + 0.7, 0], [PI / 2, 0, 0]), '#d8a860'),
        );
        for (let i = 0; i < 4; i++)
          S.push(
            uni(
              tube(
                [V(cos((i * PI) / 2) * 1.35, y, sin((i * PI) / 2) * 1.35), V(cos((i * PI) / 2) * 0.5, y + 1, sin((i * PI) / 2) * 0.5), V(0, y + 1.9, 0)],
                0.035,
                0.03,
                5,
                5,
              ),
              '#d8a860',
            ),
          );
      }
    }, [0, sol(0, z), z]);
  for (const [z, e] of [
    [-4.4, true],
    [-20.4, false],
    [-36.6, true],
  ]) {
    porte(z, e);
    for (const s of [-1, 1]) obstacles.push([s * 6.9, z, 1.3]);
    if (e) {
      const y = sol(0, z) + 8.45;
      for (let i = 0; i < 12; i++) cierge(cos((i * PI) / 6) * 1.35, y, z + sin((i * PI) / 6) * 1.35, 0.9);
      for (let i = 0; i < 6; i++) cierge(cos((i * PI) / 3) * 0.7, y + 0.7, z + sin((i * PI) / 3) * 0.7, 0.9);
    }
  }

  // ── Falaises aux orgues
  const falaise = (x, z, ry, n, H) => {
    const y = sol(x, z) - 1;
    batir(
      () => {
        for (const [X, Y, Zz, s, p] of [
          [0, H * 0.3, -H * 0.82, H * 0.72, 1.15],
          [-n * 0.62, H * 0.16, -H * 0.55, H * 0.52, 1.1],
          [n * 0.62, H * 0.2, -H * 0.6, H * 0.58, 1.05],
          [-n * 0.78, -0.4, 0.4, H * 0.2, 0.8],
          [n * 0.8, -0.4, 0.2, H * 0.22, 0.8],
        ])
          S.push(peindre(place(rocher(s, X + x, p, 6), [X, Y, Zz]), '#43407e', '#8f8acb', 0.22));
        pierre(boite(n * 1.05, 2.6, 2.6, [0, 0.8, 0.4]), P_BAS, P_CLAIR);
        pierre(boite(n * 1.05 + 0.4, 0.3, 3, [0, 2.1, 0.4]), P_HAUT, P_CLAIR, 0.05);
        for (let i = 0; i < n; i++) {
          const u = (i - (n - 1) / 2) / (n / 2),
            h = H * (0.62 + 0.42 * abs(cos(u * PI * 1.0)) - 0.14 * abs(u));
          tuyau(u * n * 0.5, 2.2, 0.5 - 0.4 * abs(sin(i)), 0.43, h, i % 4 === 0);
        }
        for (const s of [-1, 1]) {
          pierre(boite(1, H * 0.72, 1.4, [s * (n * 0.5 + 0.6), H * 0.3, 0.4]));
          pinacle(s * (n * 0.5 + 0.6), H * 0.66, 0.4, 3.2, 0.45);
        }
      },
      [x, y, z],
      ry,
    );
  };
  falaise(19.5, -19, -PI / 2, 13, 12);
  falaise(20.5, -41, -PI / 2 + 0.25, 11, 13);
  falaise(-20.5, -41, PI / 2 - 0.25, 11, 12);

  // ── La cathédrale-orgue
  const CZ = -84,
    CY = sol(0, -72) - 0.3,
    RY = 12.6;
  const LUM = [];
  batir(
    () => {
      for (let i = 0; i < 6; i++) pierre(boite(20 - i * 1.7, 0.5, 13 - i * 1.6, [0, 0.2 + i * 0.42, 6.5]), P_HAUT, P_CLAIR, 0.06);
      const corps = new T.Shape(
        [
          [-6.6, 0],
          [6.6, 0],
          [6.6, 18.5],
          [0, 27.5],
          [-6.6, 18.5],
        ].map(a => new T.Vector2(...a)),
      );
      pierre(place(extrude(corps, 9), [0, 0, 0]), P_BAS, P_HAUT, 0.1);
      for (const [w, h, z, d] of [
        [9.6, 20, 5, 1.1],
        [8.8, 19.2, 4.8, 0.8],
      ])
        pierre(place(cadre(w, h, 0.5, d, 0.72), [0, 1, z]), P_HAUT, P_CLAIR, 0.06);
      pierre(place(new T.TorusGeometry(4.35, 0.42, 8, 48), [0, RY, 4.9]), P_CLAIR, '#fff4e4', 0.04);
      pierre(place(new T.TorusGeometry(3.6 / 2.9, 0.14, 6, 32), [0, RY, 4.95]), P_CLAIR, '#fff4e4', 0.04);
      for (let i = 0; i < 12; i++) {
        const a = (i * PI) / 6 + PI / 12;
        S.push(uni(boite(0.13, 3, 0.16, [sin(a) * 2.7, RY + cos(a) * 2.7, 4.85], [0, 0, -a]), P_CLAIR));
      }
      for (const [w, h, z] of [
        [5.2, 7.6, 5.4],
        [4.5, 7, 5.15],
        [3.8, 6.4, 4.95],
      ])
        pierre(place(cadre(w, h, 0.32, 0.6, 0.8), [0, 1.6, z]), P_HAUT, P_CLAIR, 0.06);
      vitre(3.8, 6.4, 0, 1.6, 4.7, 0.8, 0);
      S.push(uni(boite(0.18, 5.6, 0.3, [0, 4.4, 4.8]), P_CLAIR));
      for (const s of [-1, 1]) {
        pierre(boite(5.2, 24, 6, [s * 9, 10, 0]));
        for (const y of [7, 14, 21.6]) pierre(boite(5.7, 0.5, 6.5, [s * 9, y, 0]), P_HAUT, P_CLAIR, 0.05);
        for (const [y, h] of [
          [1.6, 4.8],
          [8, 5.2],
          [15, 5.6],
        ])
          for (const k of [-1, 1]) {
            vitre(1.5, h, s * 9 + k * 1.15, y, 3.06, 1, (k + 5) % 4);
            pierre(place(cadre(1.5, h, 0.18, 0.4), [s * 9 + k * 1.15, y, 3.1]), P_HAUT, P_CLAIR, 0.05);
          }
        for (const [k, h] of [
          [-2, 16],
          [-1, 21],
          [0, 26],
          [1, 21],
          [2, 16],
        ])
          tuyau(s * 9 + k * 1.12, 21.5, 1.4 - abs(k) * 0.3, 0.56, h, k === 0);
        for (const k of [-1, 1]) pinacle(s * 9 + k * 2.6, 21.8, 2.7, 6, 0.5);
        pierre(boite(4, 15, 5, [s * 16.5, 5.5, 0]));
        pierre(boite(4.4, 0.5, 5.4, [s * 16.5, 13, 0]), P_HAUT, P_CLAIR, 0.05);
        vitre(1.8, 6.6, s * 16.5, 4, 2.56, 1, 2);
        pierre(place(cadre(1.8, 6.6, 0.2, 0.4), [s * 16.5, 4, 2.6]), P_HAUT, P_CLAIR, 0.05);
        for (const [k, h] of [
          [-1, 8],
          [0, 11.5],
          [1, 8],
        ])
          tuyau(s * 16.5 + k * 1.15, 13, 0.8, 0.55, h, k === 0);
        const pts = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12;
          pts.push(new T.Vector2(s * (11.6 + t * 10), 17 - 12 * pow(t, 2.2)));
        }
        for (let i = 12; i >= 0; i--) {
          const t = i / 12;
          pts.push(new T.Vector2(s * (11.6 + t * 10), 18.2 - 10.6 * t));
        }
        pierre(place(extrude(new T.Shape(pts), 0.8, 0.05), [0, 0, 1]), P_HAUT, P_CLAIR, 0.08);
        pierre(boite(1.6, 11, 2, [s * 21.8, 3, 1]));
        pinacle(s * 21.8, 8.4, 1, 5, 0.7);
      }
      for (let i = 0; i < 15; i++) {
        const u = (i - 7) / 7,
          h = 33 + 13 * Math.exp(-pow(u / 0.22, 2)) + 9 * Math.exp(-pow((abs(u) - 0.62) / 0.16, 2));
        tuyau(u * 12.4, 6, -5.6 - 1.6 * u * u, 0.84, h, i % 7 === 0);
      }
      for (const [x, h] of [
        [-2.3, 3.4],
        [0, 4.6],
        [2.3, 3.4],
      ]) {
        vitre(1.3, h, x, 19.4, 4.56, 1, 1);
        pierre(place(cadre(1.3, h, 0.18, 0.4), [x, 19.4, 4.6]), P_HAUT, P_CLAIR, 0.05);
      }
      for (const s of [-1, 1]) {
        const a = Math.atan2(9, 6.6),
          l = hypot(9, 6.6) + 0.8;
        pierre(boite(l, 0.6, 9.8, [s * 3.3, 23.2, 0], [0, 0, -s * a]), P_HAUT, P_CLAIR, 0.05);
        for (let i = 0; i < 7; i++)
          S.push(uni(place(new T.ConeGeometry(0.22, 0.9, 4), [s * (6.2 - i * 0.95), 19.6 + i * 1.29, 4.5], [0, 0, -s * 0.5]), P_CLAIR));
      }
      for (const s of [-1, 1])
        for (const k of [-1, 1])
          for (const [y, h] of [
            [0, 6.6],
            [7.3, 6.4],
            [14.3, 7],
          ])
            pierre(boite(0.7, h, 0.7, [s * 9 + k * 2.55, y + h / 2, 2.95]), P_HAUT, P_CLAIR, 0.06);
      for (const s of [-1, 1]) for (const y of [1.6, 6.2]) pierre(place(cadre(0.75, 3.6, 0.12, 0.3), [s * 3.95, y, 4.6]), P_HAUT, P_CLAIR, 0.05);
      for (const s of [-1, 1]) pinacle(s * 6.6, 18.5, 4, 6.5, 0.55);
      S.push(
        uni(place(new T.TorusGeometry(0.9, 0.16, 6, 24), [0, 28.6, 4]), '#ffd98a'),
        uni(place(new T.CylinderGeometry(0.12, 0.12, 2.4, 6), [0, 28, 4]), '#ffd98a'),
      );
    },
    [0, CY, CZ],
    0,
    true,
  );
  const lancettes = dessinLancettes(),
    rosace = dessinRosace(),
    tL = image(lancettes),
    tR = image(rosace),
    verre = (t, brume = 1) =>
      enrichir(M('#1a1430', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 1, roughness: 0.4 }), 'verre' + brume, { brume });
  maille(mergeGeometries(listes.S), mPierre);
  maille(mergeGeometries(listes.GS), mGrand, false);
  const mV = verre(tL),
    mVG = verre(tL, 0.45),
    mR = verre(tR, 0.4);
  mR.side = T.DoubleSide;
  maille(mergeGeometries(listes.W), mV, false);
  maille(mergeGeometries(listes.GW), mVG, false);
  maille(place(new T.CircleGeometry(4.3, 48), [0, CY + RY, CZ + 4.72]), mR, false);
  const gloire = ajoute(halos([[0, CY + RY, CZ + 7, 26]], '#b07cff', 0.06));
  gloire.material.vertexShader = gloire.material.vertexShader.replace('smoothstep(110.,40.,-m.z)', '1.').replace('min(400.,', 'min(900.,');
  // nuages percés par les tuyaux
  const boule = peindre(place(new T.SphereGeometry(1, 20, 12), [0, 0, 0], [0, 0, 0], [1, 0.82, 1]), '#b8b0dc', '#ffffff', 0.04),
    nues = [];
  for (let i = 0; i < 84; i++) {
    const u = al(-1, 1),
      av = i % 3 === 0;
    nues.push({
      p: [u * 30, 31 + al(-2.4, 1.6) + 3.5 * u * u + CY, CZ + (av ? al(5, 9) : al(-13, -3))],
      r: [0, al(0, 6), 0],
      e: al(2.2, 4.8) * (av ? 0.72 : 1),
    });
  }
  const mNues = enrichir(M('#ffffff', { vertexColors: true, roughness: 1 }), 'nues', {
    brume: 0.4,
    lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.22;',
    sommet: 'transformed.x+=sin(uT*.12+instanceMatrix[3].x)*.35;',
  });
  ajoute(planter(boule, mNues, nues, false));

  // ── Couleurs des vitraux posées au sol, et rayons
  const PX = 0.78,
    PY = 0.62,
    tache = [],
    rayons = { P: [], q: [], c: [] },
    XF = NEF + 0.5,
    poser = (f, n, m) => {
      const P = [],
        uv = [],
        I = [];
      for (let i = 0; i <= n; i++)
        for (let j = 0; j <= m; j++) {
          const [x, z, u, v] = f(i / n, j / m);
          P.push(x, sol(x, z) + 0.06, z);
          uv.push(u, v);
        }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const a = i * (m + 1) + j,
            b = a + m + 1;
          I.push(a, a + 1, b, b, a + 1, b + 1);
        }
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      q.setIndex(I);
      q.computeVertexNormals();
      return q;
    };
  for (const [i, l] of FEN) {
    const z = -9 - l,
      ww = 2.7,
      y0 = 2.2,
      wh = 7.75,
      n = i % 4;
    tache.push(
      poser(
        (s, t) => {
          const y = y0 + t * wh,
            fl = min(1, ((1 - t) * wh) / (ww * 0.866)),
            larg = ww * min(1, sqrt(max(0, 1.12 * fl)) + 0.04);
          return [XF + (y * PX) / PY + 0.2, z - (s - 0.5) * larg * 1.15 + t * 1.2, (n + 0.5 + ((s - 0.5) * 0.9 * larg) / ww) / 4, t];
        },
        6,
        16,
      ),
    );
    for (const d of [-0.7, 0.7])
      for (let k = 0; k < 4; k++) {
        const c = C(
            [
              [SAPHIR, RUBIS, OR],
              [AMETHYSTE, ROSEE, AZUR],
              [EMERAUDE, OR, SAPHIR],
              [RUBIS, AMETHYSTE, OR],
            ][n][k % 3],
          ),
          a = y0 + (k * wh) / 4,
          b = a + (wh / 4) * 0.92,
          q = (x, y, s, t) => {
            rayons.P.push(x, y, z + d);
            rayons.q.push(s, t);
            rayons.c.push(c.r, c.g, c.b);
          },
          bas = y => XF + ((y - 0.4) * PX) / PY;
        for (const [y, h, s, t] of [
          [a, 0, 0, 0],
          [b, 0, 1, 0],
          [a, 1, 0, 1],
          [a, 1, 0, 1],
          [b, 0, 1, 0],
          [b, 1, 1, 1],
        ])
          h ? q(bas(y), 0.4, s, t) : q(XF, y, s, t);
      }
  }
  const mTache = t =>
    enrichir(
      M('#000000', {
        emissive: '#ffffff',
        emissiveMap: t,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        side: T.DoubleSide,
      }),
      'tache',
      { lueur: 'diffuseColor=vec4(0.,0.,0.,diffuseColor.a);' },
    );
  const mT1 = mTache(flou(lancettes, 256, 128)),
    mT2 = mTache(flou(rosace, 128, 128));
  maille(mergeGeometries(tache), mT1, false).renderOrder = 1;
  maille(
    poser(
      (s, t) => {
        const a = s * 2 * PI,
          r = t * 7.2;
        return [cos(a) * r, -48.5 + sin(a) * r * 1.12, 0.5 + cos(a) * t * 0.5, 0.5 + sin(a) * t * 0.5];
      },
      40,
      8,
    ),
    mT2,
    false,
  ).renderOrder = 1;
  const rG = new T.BufferGeometry();
  rG.setAttribute('position', new T.Float32BufferAttribute(rayons.P, 3));
  rG.setAttribute('q', new T.Float32BufferAttribute(rayons.q, 2));
  rG.setAttribute('color', new T.Float32BufferAttribute(rayons.c, 3));
  const mRais = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexColors: true,
    uniforms: { uT: U.uT, uI: { value: 0.2 } },
    vertexShader:
      `attribute vec2 q;varying vec2 vq;varying vec3 vc;varying float vz;void main(){vq=q;vc=color;vec4 m=modelViewMatrix*vec4(position,1.);vz=-m.z;
      gl_Position=projectionMatrix*m;}`,
    fragmentShader:
      `varying vec2 vq;varying vec3 vc;varying float vz;uniform float uT,uI;
      void main(){gl_FragColor=vec4(vc,sin(vq.x*3.14159)*pow(1.-vq.y,.8)*smoothstep(0.,.06,vq.y)*(.85+.15*sin(uT*.4+vq.x*3.))*smoothstep(3.,12.,vz)*uI);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const rais = ajoute(new T.Mesh(rG, mRais));
  rais.frustumCulled = false;

  // ── Allée dallée, gravée d'une portée
  const D = [];
  for (let z = 15; z > -76; z -= 0.92)
    for (const s of [-1, 0, 1]) {
      if (al() < 0.16 || (z < -39 && z > -57 && abs(s) === 1 && al() < 0.3)) continue;
      const x = chemin(z) + s * 1.02 + al(-0.08, 0.08),
        zz = z + al(-0.08, 0.08),
        a = Math.atan(chemin(z + 0.5) - chemin(z - 0.5));
      D.push(
        peindre(
          place(
            new T.CylinderGeometry(0.62, 0.68, 0.16, 6 + floor(al(0, 3))),
            [x, sol(x, zz) - 0.015, zz],
            [al(-0.02, 0.02), al(0, 6), al(-0.02, 0.02)],
            [0.92, 1, 0.74],
          ),
          '#a297c8',
          al() < 0.3 ? '#efe6f6' : '#cfc4e4',
          0.05,
        ),
      );
      if (s === 0) for (let k = -2; k <= 2; k++) D.push(uni(boite(0.045, 0.012, 0.8, [x + k * 0.15, sol(x, zz) + 0.072, zz], [0, a, 0]), '#7166a8'));
    }
  maille(mergeGeometries(D), mPierre, false);

  // ── Cimetière de partitions
  const stele = () => {
    const f = extrude(new T.Shape(ogive(1.15, 1.9, 0.8)), 0.26, 0.05),
      L = [peindre(place(f, [0, 0, 0], [-0.06, 0, 0]), '#7a72b0', '#d4cbe8', 0.1), peindre(boite(1.5, 0.3, 0.7, [0, 0.1, 0]), '#6a639f', '#bdb3da')];
    for (let i = 0; i < 5; i++) L.push(uni(boite(0.8, 0.025, 0.03, [0, 0.72 + i * 0.13, 0.15 - i * 0.01], [-0.06, 0, 0]), '#4a4384'));
    for (const [x, y] of [
      [-0.26, 0.8],
      [-0.02, 0.98],
      [0.24, 0.88],
    ]) {
      L.push(
        uni(place(new T.SphereGeometry(0.075, 8, 6), [x, y, 0.16], [0, 0, 0.4], [1.25, 0.9, 0.4]), '#3a3270'),
        uni(boite(0.025, 0.3, 0.03, [x + 0.08, y + 0.16, 0.15]), '#3a3270'),
      );
    }
    return mergeGeometries(L);
  };
  const lutrin = () => {
    const L = [
      peindre(place(new T.CylinderGeometry(0.24, 0.34, 1.1, 8), [0, 0.5, 0]), '#6a639f', '#bdb3da'),
      peindre(place(new T.CylinderGeometry(0.5, 0.58, 0.22, 8), [0, 0.08, 0]), '#6a639f', '#bdb3da'),
    ];
    for (const s of [-1, 1]) {
      const p = new T.PlaneGeometry(0.78, 1.0, 6, 1),
        q = p.attributes.position;
      for (let i = 0; i < q.count; i++) {
        const u = q.getX(i) / 0.78 + 0.5;
        q.setXYZ(i, s * u * 0.76, q.getY(i), 0.13 * sin(u * PI * 0.8) + 0.02);
      }
      p.computeVertexNormals();
      if (s < 0) (p.index.array.reverse(), p.computeVertexNormals());
      const m = q => place(q, [0, 1.28, 0.04], [-0.9, 0, 0]);
      L.push(peindre(m(p), '#efe6f4', '#fffaf0', 0.04), peindre(m(boite(0.8, 1.08, 0.06, [s * 0.4, 0, -0.03])), '#6a5aa8', '#8f7cc8'));
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++) L.push(uni(m(boite(0.56, 0.012, 0.01, [s * 0.39, 0.34 - r * 0.3 - i * 0.045, 0.155])), '#6f64a8'));
      for (let i = 0; i < 5; i++) L.push(uni(m(place(new T.SphereGeometry(0.035, 6, 4), [s * (0.17 + i * 0.11), 0.28 - (i % 3) * 0.3, 0.165])), '#332a66'));
    }
    return mergeGeometries(L);
  };
  const croche = () => {
    const a = '#7a72b0',
      b = '#dcd3ec',
      L = [peindre(boite(1.5, 0.5, 1.1, [0, 0.2, 0]), a, b), peindre(boite(1.15, 0.3, 0.8, [0, 0.58, 0]), a, b)];
    for (const s of [-1, 1])
      L.push(
        peindre(place(new T.SphereGeometry(0.3, 14, 10), [s * 0.42 - 0.1, 1.0 + s * 0.08, 0], [0, 0, 0.35], [1.25, 0.85, 0.7]), a, b),
        peindre(boite(0.11, 1.35, 0.13, [s * 0.42 + 0.2, 1.7 + s * 0.08, 0]), a, b),
      );
    L.push(peindre(boite(0.98, 0.24, 0.15, [0.2, 2.38, 0], [0, 0, 0.19]), a, b));
    return mergeGeometries(L);
  };
  const clef = () => {
    const a = '#7a72b0',
      b = '#e4dcf0',
      pts = [
        [0, 0.55],
        [0.17, 0.5],
        [0.2, 0.34],
        [0.04, 0.2],
        [-0.2, 0.25],
        [-0.31, 0.5],
        [-0.14, 0.85],
        [0.18, 1.15],
        [0.25, 1.5],
        [0.1, 1.76],
        [-0.08, 1.5],
        [-0.02, 1.1],
        [0.09, 0.4],
        [0.13, -0.05],
        [0, -0.27],
        [-0.17, -0.16],
      ].map(([x, y]) => V(x * 1.35, y * 1.2 + 0.95, 0));
    return mergeGeometries([peindre(tube(pts, 0.085, 0.075, 7, 54), a, b, 0.05), peindre(place(new T.CylinderGeometry(0.5, 0.62, 0.5, 8), [0, 0.2, 0]), a, b)]);
  };
  const tombes = [[], [], [], []],
    pieds = [],
    tomber = (k, x, z, ry, e) => {
      tombes[k].push({ p: [x, sol(x, z) - 0.06, z], r: [al(-0.05, 0.05), ry, al(-0.07, 0.07)], e });
      if (abs(x) < 15.5) obstacles.push([x, z, 0.72 * e]);
      pieds.push([x, z, ry, e]);
    };
  const loinDe = (x, z, d) => obstacles.every(o => hypot(x - o[0], z - o[1]) > o[2] + d);
  for (const [x, z] of [
    [7.6, 12.8],
    [9.6, 14.2],
    [11.8, 13],
    [8.4, 9.8],
    [11, 10.2],
    [12.9, 7.4],
    [10.6, 6.6],
    [13, 4.4],
    [-8.4, 13.6],
    [-10.6, 12.2],
    [-7.6, 10.6],
    [-9.8, 9],
    [12.8, -2.4],
    [12.6, -5.2],
    [10.4, -5.6],
    [12.4, -8.4],
    [11.6, -21.6],
    [12.8, -24.2],
    [10.2, -23.4],
    [12.9, -34.4],
    [11.2, -36.4],
    [-9.6, -5.8],
    [-11.6, -7.4],
    [-12, -25],
    [-9.4, -26.2],
    [-12, -31],
    [-11.4, -34.6],
    [-9.6, -37],
    [-12.6, -38.6],
    [12.8, -41.4],
    [-12.8, -42.6],
    [12.6, -52],
    [-12.4, -53.6],
  ])
    if (marge(x, z) > 0.7 && loinDe(x, z, 0.5)) tomber([0, 0, 1, 0, 2, 0, 3][floor(al(0, 7))], x, z, al(-0.35, 0.35) - x * 0.025, al(0.9, 1.25));
  for (const [x, z] of points(34 * dense, [-30, 30, -58, 34], (x, z) => abs(x) > 15.6 && !(x < -15 && z < 10 && z > -28) && !(x > 16 && z > -26 && z < 20)))
    tomber(floor(al(0, 4)), x, z, al(-0.4, 0.4), al(1, 1.5));
  [stele(), lutrin(), croche(), clef()].forEach((q, k) => ajoute(planter(q, mPierre, tombes[k])));

  // ── Arbres tordus aux feuilles violettes
  const B = [],
    F = [],
    e0 = C('#3a2d5e'),
    e1 = C('#7a64a0'),
    arbre = (x, z, s, t, bloque) => {
      if (bloque && (marge(x, z) < 0.2 || !loinDe(x, z, 0.5))) return;
      const y = sol(x, z) - 0.2,
        w = al(0, 6),
        l = x > 0 ? -1 : 1,
        H = al(4.4, 5.6) * s,
        P = [
          V(x, y, z),
          V(x - l * 0.9 * s, y + H * 0.28, z + 0.4 * s),
          V(x + l * 0.6 * s, y + H * 0.56, z - 0.3 * s),
          V(x - l * 0.2 * s, y + H * 0.8, z + 0.2),
          V(x + l * 1.3 * s, y + H, z),
        ];
      if (bloque) obstacles.push([x, z, 0.75 * s]);
      B.push(bois(P, 0.55 * s, 0.2 * s, { pied: 1.3, s: w, noeuds: 0.24, K: 11, N: 22 }));
      const cr = new T.CatmullRomCurve3(P);
      for (let k = 0; k < 6; k++) {
        const a = w + k * 2.4,
          o = cr.getPoint(0.5 + k * 0.09),
          f = V(o.x + cos(a) * s * al(1.6, 2.6) + l * 0.5 * s, o.y + s * al(0.6, 1.7), o.z + sin(a) * s * al(1.2, 2));
        B.push(
          bois(
            [
              o,
              o
                .clone()
                .lerp(f, 0.45)
                .add(V(cos(a + 1.6) * 0.5 * s, -0.25 * s, sin(a + 1.6) * 0.4 * s)),
              o
                .clone()
                .lerp(f, 0.75)
                .add(V(0, 0.35 * s, 0)),
              f,
            ],
            0.17 * s,
            0.05 * s,
            { K: 6, N: 8, noeuds: 0.2 },
          ),
        );
        F.push([f, s * al(1.0, 1.5), t + al(-0.12, 0.12)]);
      }
      F.push([P[4].clone().add(V(0, 0.6 * s, 0)), s * 1.55, t + 0.1]);
    };
  [
    [-9.8, 5.6, 1, 0.5, 1],
    [12.6, -11.4, 1.15, 0.3, 1],
    [-12.4, -10.4, 1, 0.75, 1],
    [12.4, -38.4, 1.1, 0.6, 1],
    [-9.2, -39.4, 0.95, 0.4, 1],
    [13, 16, 1.2, 0.4, 1],
    [-12.6, 16.6, 1.25, 0.7, 1],
    [13.2, -46, 1.2, 0.8, 1],
    [-13.4, -49.5, 1.25, 0.3, 1],
    [-14, -57.8, 1.5, 0.5],
    [14.6, -58.6, 1.5, 0.4],
    [17.4, 1.8, 1.4, 0.7],
    [16, -30, 1.3, 0.35],
    [-17, -33.5, 1.4, 0.55],
    [-16, 22, 1.6, 0.3],
    [15.5, 24.5, 1.6, 0.6],
    [-28, 14, 1.9, 0.5],
    [30, -8, 2, 0.3],
    [-8.5, 32, 1.6, 0.6],
    [9, 33, 1.7, 0.45],
    [-21, -62, 1.8, 0.7],
    [22, -64, 1.8, 0.55],
  ].forEach(a => arbre(...a));
  B.forEach(q => peint(q, (x, y, z, nx, ny) => mixe(mixe(e0, e1, br(x * 3 + 90, z * 3 + y * 0.8 + 90)), C('#a894c8'), lisse(0.3, 1, ny) * 0.5)));
  maille(mergeGeometries(B), mPierre);
  ajoute(feuillage(F, 135 * dense, [0x5a3cb4, 0x8a50d4, 0xbc68e0, 0xf09adc]));

  // ── Rosiers blancs
  const R0 = [],
    roses = [],
    rosier = (x, z, r, h = 0) => {
      const p = V(x, sol(x, z) + r * 0.35 + h, z);
      R0.push([p, r, al(0, 1)]);
      const n = floor(5 + r * 9);
      for (let i = 0; i < n; i++) {
        const a = i * 2.4 + x,
          u = 1 - ((i + 0.5) / n) * 0.85,
          q = sqrt(1 - u * u),
          d = V(cos(a) * q, u, sin(a) * q);
        roses.push({
          p: p
            .clone()
            .addScaledVector(d, r * 1.02)
            .toArray(),
          r: [Math.acos(d.y) * 0.85, Math.atan2(d.x, d.z), 0],
          e: al(0.17, 0.27),
          c: mixe(C('#ffffff'), C('#ffe4ee'), al()),
        });
      }
    };
  for (const [x, z, ry, e] of pieds) if (al() < 0.5 && abs(x) < 16) rosier(x + al(-0.7, 0.7), z + 0.75 * e, al(0.32, 0.52));
  for (const z of [-4.4, -20.4, -36.6])
    for (const s of [-1, 1]) {
      rosier(s * 6.9 + 0.9, z + 1.1, 0.75);
      rosier(s * 6.9 - 0.8, z + 1.2, 0.6);
      rosier(s * 6.9 + 0.5, z + 0.75, 0.5, 1.5);
      rosier(s * 6.9 - 0.2, z + 0.8, 0.42, 2.7);
    }
  for (const [x, z] of points(34 * dense, [-14, 14, -57, 17], (x, z) => libre(x, z, 0.9) && loinDe(x, z, 0.5))) rosier(x, z, al(0.4, 0.85));
  for (const [x, , z] of [
    [-8.6, 0, -58.6],
    [-5.6, 0, -59.6],
    [5.6, 0, -59.4],
    [8.8, 0, -58.4],
    [12, 0, -56.6],
  ])
    rosier(x, z, 1);
  ajoute(feuillage(R0, 80 * dense, [0x1f5a5e, 0x2f8068, 0x5aa880, 0x4a90a0]));
  const petales = [],
    ourlet = C('#ffffff'),
    creux = C('#c88cb8');
  petales.push(peindre(place(new T.SphereGeometry(0.24, 7, 5), [0, 0.3, 0], [0, 0, 0], [1, 1.3, 1]), '#d8a0c4', '#fff0ea', 0.05));
  for (const [n, r, inc, l, a0] of [
    [3, 0.1, 0.12, 0.74, 0],
    [5, 0.2, 0.5, 0.84, 0.5],
    [6, 0.3, 1.02, 0.95, 0.2],
  ])
    for (let i = 0; i < n; i++) {
      const p = new T.PlaneGeometry(1.08 * l, l, 2, 2),
        q = p.attributes.position;
      for (let k = 0; k < q.count; k++) {
        const u = (q.getX(k) / l) * 1.85,
          v = q.getY(k) / l + 0.5;
        q.setXYZ(k, q.getX(k) * (0.5 + 0.6 * v - 0.25 * v * v), v * l * (1 - 0.1 * u * u), -0.24 * u * u + 0.26 * v * v * l);
      }
      p.computeVertexNormals();
      petales.push(
        nu(
          place(
            place(
              peint(p, (x, y) => mixe(creux, ourlet, lisse(0.05, 0.75, y / l))),
              [0, 0, r * 0.5],
              [inc, 0, 0],
            ),
            [0, 0.05, 0],
            [0, a0 + (i / n) * 2 * PI, 0],
          ),
        ),
      );
    }
  ajoute(
    planter(
      mergeGeometries(petales),
      enrichir(M('#ffffff', { vertexColors: true, side: T.DoubleSide, roughness: 0.8 }), 'rose', { lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.13;' }),
      roses,
      false,
    ),
  );

  // ── Herbe de lande
  const brin = new T.BufferGeometry();
  brin.setAttribute('position', new T.Float32BufferAttribute([-0.045, 0, 0, 0.045, 0, 0, -0.034, 0.38, 0.05, 0.034, 0.38, 0.05, 0, 0.8, 0.17], 3));
  brin.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3));
  brin.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const a0 = C('#58a890'),
    a1 = C('#7f9cc8'),
    a2 = C('#84bc78');
  ajoute(
    planter(
      brin,
      M('#ffffff', { side: T.DoubleSide, roughness: 1 }, { vent: 0.13, herbe: true }),
      points(
        34000 * dense,
        [-27, 27, -64, 27],
        (x, z) => abs(x - chemin(z)) > 1.7 && al() < 0.25 + lisse(-1, 2, marge(x, z)) && fbm(x * 0.3 + 20, z * 0.3 + 20) > 0.3,
      ).map(([x, z]) => ({
        p: [x, sol(x, z) - 0.03, z],
        r: [al(-0.15, 0.15), al(0, 6), al(-0.15, 0.15)],
        e: al(0.4, 0.95) * (0.38 + 0.62 * lisse(-0.5, 3, marge(x, z))),
        c: mixe(mixe(a0, a1, fbm(x * 0.2 + 50, z * 0.2 + 50) * 2 - 0.5), a2, lisse(0.5, 0.7, fbm(x * 0.16 + 9, z * 0.16 + 33))).multiplyScalar(al(0.85, 1.15)),
      })),
      false,
    ),
  );

  // ── Bougies par centaines
  for (const [x, z, ry, e] of pieds)
    if (abs(x) < 17) {
      const n = floor(al(2, 6));
      for (let i = 0; i < n; i++) {
        const X = x + al(-0.75, 0.75),
          Zz = z + al(0.45, 1);
        cierge(X, sol(X, Zz) - 0.02, Zz);
      }
    }
  for (let z = 14; z > -39; z -= 1.75)
    for (const s of [-1, 1]) {
      const n = floor(al(1, 4));
      for (let i = 0; i < n; i++) {
        const X = chemin(z) + s * (1.95 + al(0, 0.45)),
          Zz = z + al(-0.4, 0.4);
        cierge(X, sol(X, Zz) - 0.02, Zz);
      }
    }
  for (const [x, z, r, n] of [...LIEUX.zones.map(p => [...p, 6.95, 30]), [...LIEUX.boss, 9.1, 46]])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI + al(-0.05, 0.05),
        X = x + cos(a) * r,
        Zz = z + sin(a) * r;
      if (abs(X - chemin(Zz)) > 2.4 && abs(X) < 14 && loinDe(X, Zz, 0.1)) cierge(X, sol(X, Zz) - 0.02, Zz);
    }
  for (let i = 0; i < 6; i++)
    for (let k = 0; k < 7; k++) {
      const a = al(0, 6.3),
        X = NEF + 6.6 + cos(a) * 1.25,
        Zz = -22 + i * 5.2 + sin(a) * 1.25;
      cierge(X, sol(X, Zz) - 0.02, Zz);
    }
  for (const s of [-1, 1]) for (let i = 0; i < 24; i++) cierge(s * al(4.4, 8.6), CY + 0.45 + al(0, 0.1), CZ + 13 + al(-0.4, 0.3), 1.8);
  const cire = [
      peindre(
        tour(
          [
            [0, 0.5],
            [0.06, 0.5],
            [0.075, 0.47],
            [0.085, 0.2],
            [0.11, 0.05],
            [0.13, 0],
          ],
          7,
        ),
        '#e4cfe0',
        '#fff8ea',
        0.04,
      ),
    ],
    flamme = nu(
      tour(
        [
          [0, 0],
          [0.035, 0.03],
          [0.042, 0.08],
          [0.02, 0.16],
          [0, 0.23],
        ],
        6,
      ),
    ),
    mFlamme = enrichir(M('#2a1408', { emissive: '#ffb14a', emissiveIntensity: 2 }), 'flamme', {
      sommet:
        `{float d0=instanceMatrix[3].x*9.+instanceMatrix[3].z*7.;transformed.xz+=vec2(sin(uT*6.+d0),cos(uT*5.+d0*1.3))*transformed.y*.12;
      transformed.y*=1.+.18*sin(uT*9.+d0);}`,
      lueur: 'totalEmissiveRadiance*=mix(vec3(1.),vec3(1.2,1.5,2.2),smoothstep(.09,.0,vH));',
    });
  const tailles = bougies.map(b => al(0.5, 1.3));
  ajoute(
    planter(
      cire[0],
      enrichir(M('#ffffff', { vertexColors: true }), 'cire', { lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.55,.25)*.35*smoothstep(.1,.5,vH);' }),
      bougies.map(([x, y, z, e], i) => ({ p: [x, y, z], e: [e, e * tailles[i], e] })),
      false,
    ),
  );
  const flammes = ajoute(
      planter(
        flamme,
        mFlamme,
        bougies.map(([x, y, z, e], i) => ({ p: [x, y + 0.5 * e * tailles[i], z], e })),
        false,
      ),
    ),
    hB = ajoute(
      halos(
        bougies.map(([x, y, z, e], i) => [x, y + 0.6 * e * tailles[i], z, 0.85 * e]),
        '#ff9a4a',
        0.25,
      ),
    );

  // ── Partitions envolées, corbeaux, brume, poussières de lumière
  const feuille = document.createElement('canvas');
  feuille.width = 128;
  feuille.height = 180;
  {
    const x = feuille.getContext('2d');
    x.fillStyle = '#fff6e6';
    x.fillRect(0, 0, 128, 180);
    x.strokeStyle = '#9a8cc0';
    x.fillStyle = '#4a3f80';
    for (let r = 0; r < 5; r++) {
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.moveTo(10, 16 + r * 33 + i * 4.5);
        x.lineTo(118, 16 + r * 33 + i * 4.5);
        x.stroke();
      }
      for (let i = 0; i < 6; i++) {
        const X = 20 + i * 17,
          Y = 16 + r * 33 + floor(al(0, 8)) * 2.4;
        x.beginPath();
        x.ellipse(X, Y, 4, 3, -0.4, 0, 7);
        x.fill();
        x.fillRect(X + 3, Y - 15, 1.6, 15);
      }
    }
  }
  const pF = new T.PlaneGeometry(0.5, 0.7, 5, 5);
  {
    const p = pF.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, 0.09 * sin(p.getX(i) * 6) + 0.08 * sin(p.getY(i) * 5));
    pF.computeVertexNormals();
  }
  const pages = points(46 * dense, [-15, 15, -58, 16], (x, z) => libre(x, z, -0.6)).map(([x, z], i) => ({
    p: [x, sol(x, z) + (i % 3 ? 0.1 : al(3.6, 8.5)), z],
    r: i % 3 ? [-PI / 2 + al(-0.12, 0.12), al(0, 6), 0] : [al(-1, 1), al(0, 6), al(-0.7, 0.7)],
    e: al(0.8, 1.15),
  }));
  const mPage = enrichir(M('#ffffff', { map: image(feuille), side: T.DoubleSide }), 'page', {
    sommet:
      `{float vole=smoothstep(3.,4.,instanceMatrix[3].y);float d0=instanceMatrix[3].x;transformed+=vole*vec3(sin(uT*.5+d0),sin(uT*.8+d0*2.),cos(uT*.6+d0))*.6;
      transformed.z+=sin(uT*1.6+position.y*5.+d0)*.05*vole;}`,
    lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.08;',
  });
  ajoute(planter(pF, mPage, pages, false));
  const NOIR = '#2c2552',
    corps = () => [
      peindre(place(new T.SphereGeometry(1, 12, 8), [0, 0, 0], [0.35, 0, 0], [0.17, 0.17, 0.36]), NOIR, '#5a4f9a'),
      peindre(place(new T.SphereGeometry(0.13, 10, 8), [0, 0.17, 0.27]), NOIR, '#5a4f9a'),
      uni(place(new T.ConeGeometry(0.05, 0.2, 6), [0, 0.16, 0.45], [PI / 2, 0, 0]), '#e0a860'),
      uni(place(new T.BoxGeometry(0.14, 0.03, 0.34), [0, -0.12, -0.42], [0.3, 0, 0]), NOIR),
      ...[-1, 1].map(s => uni(place(new T.SphereGeometry(0.024, 6, 4), [s * 0.1, 0.21, 0.33]), '#fff0c0')),
    ];
  const pose = mergeGeometries([
    ...corps(),
    ...[-1, 1].map(s => peindre(place(new T.SphereGeometry(1, 8, 6), [s * 0.16, 0.02, -0.08], [0.4, 0, s * 0.1], [0.05, 0.15, 0.36]), '#221c44', '#4a4088')),
    ...[-1, 1].map(s => uni(boite(0.025, 0.18, 0.025, [s * 0.06, -0.22, 0.02]), '#e0a860')),
  ]);
  const aile = s => {
      const q = new T.BufferGeometry(),
        P = [
          [0.08, 0.3],
          [0.55, 0.26],
          [1.0, 0.08],
          [1.15, -0.12],
          [0.85, -0.12],
          [0.7, -0.26],
          [0.5, -0.2],
          [0.32, -0.3],
          [0.08, -0.22],
        ],
        L = [];
      for (let i = 1; i < P.length - 1; i++) for (const k of s > 0 ? [0, i + 1, i] : [0, i, i + 1]) L.push(s * P[k][0], 0.05, P[k][1]);
      q.setAttribute('position', new T.Float32BufferAttribute(L, 3));
      q.computeVertexNormals();
      return uni(q, '#3a3170');
    },
    vol = mergeGeometries([...corps(), aile(-1), aile(1)]);
  const perche = pieds
    .filter(([x]) => abs(x) < 15)
    .filter((_, i) => i % 5 === 1)
    .slice(0, 7)
    .map(([x, z, ry, e], i) => ({ p: [x + 0.75, sol(x, z) + 0.27, z + 1.3], r: [0, al(-2, 2), 0], e: 1.15 }));
  for (const [s, z] of [
    [-1, -4.4],
    [1, -20.4],
  ])
    perche.push({ p: [s * 6.9 + 1.0, sol(0, z) + 0.8, z + 0.5], r: [0, 1, 0], e: 1.2 });
  for (const x of [-3.2, 3.4]) perche.push({ p: [x * 0.8, sol(0, -36.6) + 11.2, -36.6], r: [0, x, 0], e: 1.2 });
  ajoute(planter(pose, M('#ffffff', { vertexColors: true, roughness: 0.6 }), perche));
  const vols = Array.from({ length: 13 }, (_, i) => ({ r: 11 + (i % 5) * 4, y: 14 + ((i * 1.1) % 7), v: 0.16 + (i % 4) * 0.02, a: i * 1.9 }));
  const nuee = ajoute(
      planter(
        vol,
        enrichir(M('#ffffff', { vertexColors: true, side: T.DoubleSide }), 'corbeau', {
          brume: 0.6,
          sommet: 'transformed.y+=abs(transformed.x)*sin(uT*7.+instanceMatrix[3].y*5.)*.75*smoothstep(-.6,.8,sin(uT*.8+instanceMatrix[3].y*3.));',
        }),
        vols.map(() => ({ p: [0, 0, 0], e: 1.5 })),
        false,
      ),
    ),
    d0 = new T.Object3D();
  const voler = t => {
    vols.forEach((f, i) => {
      const a = f.a + t * f.v;
      d0.position.set(cos(a) * f.r, f.y + sin(a * 3) * 0.8, -44 + sin(a) * f.r * 0.8);
      d0.rotation.set(0, Math.atan2(-sin(a), cos(a) * 0.8), -0.3, 'YXZ');
      d0.scale.setScalar(1.5);
      d0.updateMatrix();
      nuee.setMatrixAt(i, d0.matrix);
    });
    nuee.instanceMatrix.needsUpdate = true;
  };
  const nBr = floor(54 * dense),
    brG = new T.InstancedBufferGeometry(),
    pl = new T.PlaneGeometry(2, 2);
  brG.index = pl.index;
  brG.attributes.position = pl.attributes.position;
  brG.instanceCount = nBr;
  {
    const o = [];
    for (let i = 0; i < nBr; i++) {
      const x = al(-34, 34),
        z = al(-72, 26);
      o.push(x, sol(x, z) + al(0.1, 0.7), z, al(7, 13));
    }
    brG.setAttribute('o', new T.InstancedBufferAttribute(new Float32Array(o), 4));
  }
  const mBr = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uT: U.uT,
        uK: { value: C('#ffffff') },
        uI: { value: 0.3 },
        uM: {
          value: imageRond([
            [0, 1],
            [0.35, 0.6],
            [0.7, 0.16],
            [1, 0],
          ]),
        },
      },
      vertexShader:
        `attribute vec4 o;varying vec2 vU;varying float a;uniform float uT;void main(){vU=position.xy*.5+.5;vec3 c=o.xyz;c.x+=sin(uT*.07+o.z)*5.;
      vec4 m=viewMatrix*vec4(c,1.);m.xy+=position.xy*vec2(o.w,o.w*.17);a=smoothstep(4.,14.,-m.z)*smoothstep(100.,60.,-m.z);gl_Position=projectionMatrix*m;}`,
      fragmentShader:
        `uniform sampler2D uM;uniform vec3 uK;uniform float uI;varying vec2 vU;varying float a;void main(){gl_FragColor=vec4(uK,texture2D(uM,vU).a*a*uI);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    }),
    nappe = ajoute(new T.Mesh(brG, mBr));
  nappe.frustumCulled = false;
  nappe.renderOrder = 2;
  const ames = ajoute(
    halos(
      points(150 * dense, [-16, 16, -60, 18]).map(([x, z]) => [x, sol(x, z) + 0.5 + pow(al(), 1.6) * 7, z, al(0.14, 0.3)]),
      '#c8a4ff',
      0.8,
    ),
  );

  // ── Lumières et état
  const brouillard = new T.Fog(0x8888cc, 20, 118);
  scene.fog = brouillard;
  const hemi = new T.HemisphereLight(0xffffff, 0x8877aa, 1.2),
    soleil = new T.DirectionalLight(0xffffff, 2),
    appoint = new T.DirectionalLight(0xb8a8ff, 0.4),
    ecart = V(9, 16, -2);
  appoint.position.set(-6, 7, 14);
  soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 60 });
  soleil.shadow.mapSize.set(2048, 2048);
  soleil.shadow.bias = -0.0006;
  soleil.shadow.normalBias = 0.06;
  soleil.target.position.set(0, 0, 4);
  const feux = [
      [2.6, 3],
      [-3, -10],
      [2.6, -27],
      [0, -57.5],
    ].map(([x, z]) => {
      const l = new T.PointLight(0xff9a50, 0, 16, 1.5);
      l.position.set(x, sol(x, z) + 2.4, z);
      return l;
    }),
    coeur = new T.PointLight(0xb48cff, 0, 46, 1.3);
  coeur.position.set(0, CY + 12, CZ + 17);
  g.add(hemi, soleil, soleil.target, appoint, ...feux, coeur);
  const palette = cycle(PALETTES);
  let P = palette(23),
    vie = 1;
  const vecteur = (u, c) => u.value.set(c.r, c.g, c.b);
  const appliquer = () => {
    const l = (a, b) => a + (b - a) * vie,
      muet = c => eteindre(c, vie, max(0.95, 0.2 / (c.r * 0.3 + c.g * 0.59 + c.b * 0.11)));
    uVie.value = vie;
    vecteur(uC.uA, P.h1);
    vecteur(uC.uB, P.h2);
    vecteur(uC.uD, P.h3);
    vecteur(uC.uE, P.h4);
    vecteur(uC.uN1, P.n1);
    vecteur(uC.uN2, P.n2);
    vecteur(uC.uCA, P.astre);
    uC.uEt.value = P.etoiles * l(0.35, 1);
    brouillard.color.copy(muet(P.brume));
    brouillard.near = l(10, P.pres);
    brouillard.far = l(92, P.loinB);
    horizon.material.uniforms.uF.value.copy(muet(P.brume));
    horizon.material.uniforms.uK.value.copy(muet(P.loin));
    hemi.color.copy(P.ciel);
    hemi.groundColor.copy(P.solR);
    hemi.intensity = l(2.3, P.hemi);
    soleil.color.copy(P.soleil);
    soleil.intensity = P.forceSoleil * l(0.6, 1);
    appoint.intensity = P.appoint;
    mNues.color.copy(P.nues);
    for (const m of [mV, mVG, mR]) m.emissiveIntensity = P.vitrail * l(0.1, 1);
    mT1.emissiveIntensity = P.taches * l(0, 1);
    mT2.emissiveIntensity = P.taches * l(0, 0.36);
    mRais.uniforms.uI.value = P.taches * 0.2 * vie;
    mFlamme.emissiveIntensity = 2.2 * lisse(0, 0.3, vie + 0.2);
    flammes.visible = true;
    hB.material.uniforms.uI.value = 0.55 * P.bougies;
    ames.material.uniforms.uI.value = l(0, 0.5 + 0.4 * P.bougies);
    mBr.uniforms.uK.value.copy(muet(P.brume)).lerp(muet(P.n1), 0.45);
    mBr.uniforms.uI.value = l(0.5, 0.25);
    feux.forEach(f => {
      f.intensity = 13 * P.bougies * vie;
    });
    gloire.material.uniforms.uI.value = 0.22 * P.vitrail * vie;
    coeur.intensity = 70 * P.vitrail * vie;
  };
  const maj = (dt, t) => {
    U.uT.value = t;
    soleil.position.copy(soleil.target.position).add(ecart);
    voler(t * (0.3 + 0.7 * vie));
  };
  appliquer();
  maj(0, 0);
  return {
    g,
    nom: 'Noctaria',
    sol,
    bouger: deplaceur(obstacles),
    soleil,
    lieux: LIEUX,
    obstacles,
    maj,
    etat(v, rayon, x, z) {
      vie = v;
      U.uR.value = rayonVivant(rayon);
      U.uC.value.set(x, 0, z);
      appliquer();
    },
    heure(h) {
      P = palette(h);
      appliquer();
    },
    dispose() {
      vider(scene, g, brouillard);
    },
  };
}
