// Néréide : le royaume sous-marin. Sable doré, caustiques, laminaires, coraux ronds, ruines en touches de nacre et, au fond, le piano-corail.
// Les outils exportés en tête de fichier (matières enrichies, semis, cycle du jour, silhouettes, halos) servent aussi à Noctaria.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, peint, nu, V, imageRond } from '../decor.js';
const { sin, cos, PI, max, min, pow, abs, hypot, sqrt, floor } = Math;

// ───────────── Outils communs aux deux régions des profondeurs ─────────────

// Ajoute du code à une matière déjà passée par vivant() : sommet (déplacement), teinte (couleur), lueur (émission), brume (part du brouillard reçue).
export function enrichir(m, cle, { tete = '', sommet = '', tetePixel = '', teinte = '', lueur = '', brume = 1, uniformes = {} }) {
  const avant = m.onBeforeCompile,
    cleAvant = m.customProgramCacheKey();
  m.onBeforeCompile = s => {
    avant(s);
    Object.assign(s.uniforms, uniformes);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n${tete}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${sommet}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uT;\n${tetePixel}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${teinte}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${lueur}`);
    if (brume !== 1)
      s.fragmentShader = s.fragmentShader.replace(
        '#include <fog_fragment>',
        `gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(fogNear,fogFar,vFogDepth)*${brume.toFixed(3)});`,
      );
  };
  m.customProgramCacheKey = () => cleAvant + cle;
  return m;
}
// Peinture douce : dégradé du bas vers le haut, avec de larges taches.
export function peindre(g, bas, haut, tache = 0.14) {
  g.computeBoundingBox();
  const { min: a, max: b } = g.boundingBox,
    h = b.y - a.y || 1,
    c0 = C(bas),
    c1 = C(haut);
  return nu(
    peint(g, (x, y, z) =>
      mixe(c0, c1, lisse(0, 1, (y - a.y) / h + (fbm(x * 1.3 + y + 9, z * 1.3 - y + 9) - 0.5) * 0.5)).multiplyScalar(
        1 - tache / 2 + tache * br(x * 2 + 50, z * 2 + y * 2 + 50),
      ),
    ),
  );
}
export const uni = (g, c) => {
  const k = C(c);
  return nu(peint(g, () => k));
};
// Tube souple à bout rond.
export function tube(pts, r0, r1, K = 7, N = 9) {
  const cr = new T.CatmullRomCurve3(pts),
    F = cr.computeFrenetFrames(N),
    P = [],
    I = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N,
      p = cr.getPointAt(t),
      R = (r0 + (r1 - r0) * t) * (i === N ? 0.05 : i === N - 1 ? 0.9 : 1);
    if (i === N) p.addScaledVector(F.tangents[i], r1 * 0.3);
    for (let k = 0; k <= K; k++) {
      const a = (k / K) * 2 * PI,
        q = p
          .clone()
          .addScaledVector(F.normals[i], cos(a) * R)
          .addScaledVector(F.binormals[i], sin(a) * R);
      P.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < N; i++)
    for (let k = 0; k < K; k++) {
      const a = i * (K + 1) + k,
        b = a + K + 1;
      I.push(a, a + 1, b, a + 1, b + 1, b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
}
export const tour = (pts, K = 16) =>
  new T.LatheGeometry(
    pts.map(a => new T.Vector2(...a)),
    K,
  );
// Rocher rond et mou.
export function rocher(s, graine = 0, plat = 0.7, detail = 5) {
  const g = new T.IcosahedronGeometry(1, detail),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      w = 0.78 + 0.42 * br(x * 1.7 + graine + 20, z * 1.7 + y * 1.4 + 20) + 0.12 * br(x * 4 + graine + 20, z * 4 + y * 3 + 20);
    p.setXYZ(i, x * w * s, y * w * s * plat, z * w * s);
  }
  const f = mergeGeometries([g]);
  f.computeVertexNormals();
  return lisserNormales(f);
}
// Normales moyennées aux sommets confondus (les icosaèdres de Three.js sont à facettes).
export function lisserNormales(g) {
  const p = g.attributes.position,
    n = g.attributes.normal,
    S = new Map(),
    k = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) {
    const q = k(i),
      v = S.get(q) ?? S.set(q, V(0, 0, 0)).get(q);
    v.x += n.getX(i);
    v.y += n.getY(i);
    v.z += n.getZ(i);
  }
  for (const v of S.values()) v.normalize();
  for (let i = 0; i < p.count; i++) {
    const v = S.get(k(i));
    n.setXYZ(i, v.x, v.y, v.z);
  }
  return g;
}
// Copies d'une même forme : liste de { p:[x,y,z], r:[rx,ry,rz], e:échelle ou [ex,ey,ez], c:couleur }.
export function planter(geo, m, liste, ombre = true) {
  const o = new T.InstancedMesh(geo, m, max(1, liste.length)),
    d = new T.Object3D(),
    c = new T.Color();
  o.count = liste.length;
  liste.forEach((k, i) => {
    d.position.set(...k.p);
    d.rotation.set(...(k.r ?? [0, 0, 0]), 'YXZ');
    Array.isArray(k.e) ? d.scale.set(...k.e) : d.scale.setScalar(k.e ?? 1);
    d.updateMatrix();
    o.setMatrixAt(i, d.matrix);
    if (k.c !== undefined) o.setColorAt(i, k.c.isColor ? k.c : c.set(k.c));
  });
  o.castShadow = ombre;
  o.receiveShadow = true;
  o.frustumCulled = false;
  return o;
}
// Tire n points dans un rectangle, acceptés par ok(x, z).
export function points(n, [x0, x1, z0, z1], ok = () => true) {
  const L = [];
  let k = 0;
  while (L.length < n && k++ < n * 14) {
    const x = al(x0, x1),
      z = al(z0, z1);
    if (ok(x, z)) L.push([x, z]);
  }
  return L;
}
// Terrain à mailles serrées au centre, larges au loin.
export function terrain(sol, couleur, demi = 150, n = 176, cz = -20) {
  const g = new T.PlaneGeometry(2, 2, n, n);
  g.rotateX(-PI / 2);
  const p = g.attributes.position,
    e = u => demi * (0.3 * u + 0.7 * u * u * u);
  for (let i = 0; i < p.count; i++) {
    const x = e(p.getX(i)),
      z = cz + e(p.getZ(i));
    p.setXYZ(i, x, sol(x, z), z);
  }
  g.computeVertexNormals();
  g.deleteAttribute('uv');
  return peint(g, couleur);
}
// Déplacement : obstacles ronds [x, z, rayon] et bords de la zone jouable.
export const deplaceur =
  (obstacles, [x0, x1, z0, z1] = [-14, 14, -58, 18]) =>
  (x, z, r = 0.5) => {
    for (let k = 0; k < 5; k++) {
      let heurt = false;
      for (const [ox, oz, or] of obstacles) {
        const dx = x - ox,
          dz = z - oz,
          d = hypot(dx, dz),
          D = or + r;
        if (d < D) {
          heurt = true;
          if (d < 1e-4) {
            z = oz + D;
            continue;
          }
          x = ox + (dx / d) * (D + 0.002);
          z = oz + (dz / d) * (D + 0.002);
        }
      }
      x = max(x0, min(x1, x));
      z = max(z0, min(z1, z));
      if (!heurt) break;
    }
    return [x, z];
  };
// Cycle du jour : quatre palettes, de mêmes clés (couleurs en texte, nombres).
export function cycle({ nuit, aube, jour, soir }) {
  const P = [
      [0, nuit],
      [4.3, nuit],
      [6, aube],
      [8.6, jour],
      [16.4, jour],
      [18.8, soir],
      [19.8, soir],
      [22, nuit],
      [24, nuit],
    ].map(([h, o]) => [h, o]),
    lu = new Map();
  for (const o of [nuit, aube, jour, soir]) lu.set(o, Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? C(v) : v])));
  return h => {
    h = ((h % 24) + 24) % 24;
    let i = 0;
    while (i < P.length - 2 && P[i + 1][0] <= h) i++;
    const t = lisse(P[i][0], P[i + 1][0], h),
      a = lu.get(P[i][1]),
      b = lu.get(P[i + 1][1]),
      r = {};
    for (const k in a) r[k] = a[k].isColor ? a[k].clone().lerp(b[k], t) : a[k] + (b[k] - a[k]) * t;
    return r;
  };
}
// Couleur éteinte d'une région muette : gris bleu, comme dans ciel().
export const eteindre = (c, vie, clair = 1) => {
  const l = (c.r * 0.3 + c.g * 0.59 + c.b * 0.11) * clair;
  return c.clone().lerp(new T.Color(l * 0.27, l * 0.34, l * 0.49), 1 - vie);
};
// Silhouettes lointaines en anneaux : { R, haut(angle) → hauteur, mele } ; elles se fondent dans la brume à leur pied.
export function lointains(couches, bas = -6, n = 1100) {
  const P = [],
    H = [],
    I = [];
  couches.forEach(({ R, haut, mele }) => {
    const b = P.length / 3;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2 * PI,
        y = haut(a);
      for (const k of [0, 1]) {
        P.push(sin(a) * R, k ? y : bas, -20 + cos(a) * R);
        H.push(k * min(1, y / 16), mele);
      }
      if (i < n) {
        const q = b + i * 2;
        I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('h', new T.Float32BufferAttribute(H, 2));
  g.setIndex(I);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { uF: { value: C(0) }, uK: { value: C(0) } },
    vertexShader: 'attribute vec2 h;varying vec2 vH;void main(){vH=h;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      `uniform vec3 uF,uK;varying vec2 vH;void main(){gl_FragColor=vec4(mix(uF,uK,vH.y*(.35+.65*smoothstep(0.,.8,vH.x))),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const o = new T.Mesh(g, m);
  o.frustumCulled = false;
  return o;
}
// Lueurs rondes autour des lampes : [x, y, z, taille].
export function halos(L, couleur, vacille = 0.12) {
  const g = new T.BufferGeometry();
  g.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      L.flatMap(a => a.slice(0, 3)),
      3,
    ),
  );
  g.setAttribute(
    'ta',
    new T.Float32BufferAttribute(
      L.map(a => a[3]),
      1,
    ),
  );
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: {
      ...U,
      uI: { value: 1 },
      uK: { value: C(couleur) },
      uM: {
        value: imageRond([
          [0, 1],
          [0.1, 0.55],
          [0.35, 0.16],
          [1, 0],
        ]),
      },
    },
    vertexShader: `attribute float ta;varying float a;uniform float uT,uR;uniform vec3 uC;void main(){vec4 m=modelViewMatrix*vec4(position,1.);
      float d=position.x*3.7+position.z*5.1;
      a=(1.-${vacille.toFixed(2)}+${vacille.toFixed(2)}*sin(uT*7.+d)*sin(uT*4.3+d*2.))*smoothstep(uR+1.,uR-1.,length(position.xz-uC.xz))*smoothstep(110.,40.,-m.z);
      gl_PointSize=min(400.,ta*900./-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader:
      'uniform sampler2D uM;uniform vec3 uK;uniform float uI;varying float a;void main(){gl_FragColor=vec4(uK,texture2D(uM,gl_PointCoord).a*a*uI);}',
  });
  const o = new T.Points(g, m);
  o.frustumCulled = false;
  return o;
}
// Uniforme de rayon : une région entièrement réveillée ne doit pas griser son horizon.
export const rayonVivant = r => r + 400 * lisse(45, 85, r);
// Libère tout ce que contient un groupe.
export function vider(scene, g, brouillard) {
  g.traverse(o => {
    o.geometry?.dispose();
    o.shadow?.map?.dispose();
    if (o.isInstancedMesh) o.dispose();
    for (const m of [o.material ?? []].flat()) {
      m.map?.dispose();
      m.emissiveMap?.dispose();
      m.uniforms?.uM?.value?.dispose?.();
      m.dispose();
    }
  });
  scene.remove(g);
  if (scene.fog === brouillard) scene.fog = null;
}
// Terrain jouable : chemin en S, replats des combats et des rencontres.
export function parcours({ sens = 1, lieux, marches }) {
  const chemin = z => sens * 2.4 * sin(((z + 6) * PI) / 16) * lisse(-46, -36, z) * lisse(16, 9, z);
  const ronds = [...lieux.zones.map(p => [...p, 7]), [...lieux.boss, 9.1]],
    petits = [lieux.depart, lieux.enigme, lieux.echo, lieux.instrument, ...lieux.pnj].map(p => [...p, 2.6]);
  const marge = (x, z) => {
    let m = 99;
    for (const [a, b, r] of ronds) m = min(m, hypot(x - a, z - b) - r);
    for (const [a, b, r] of petits) m = min(m, hypot(x - a, z - b) - r);
    return m;
  };
  const niveau = z => marches.reduce((h, [a, b, d]) => h + d * lisse(a, b, z), 0);
  const libre = (x, z, m = 0) => marge(x, z) > m && abs(x - chemin(z)) > 1.9 + m && !(z > 12 && abs(x) < 6.5 + m);
  return { chemin, marge, niveau, libre };
}

// ───────────── La région ─────────────

const LIEUX = {
  depart: [0, 16],
  zones: [
    [2.4, 2],
    [-2.4, -14],
    [2.4, -30],
  ],
  enigme: [-8.4, -23.2],
  echo: [8.4, -7.4],
  instrument: [-8.4, -39.4],
  pnj: [
    [-5.6, 10.6],
    [10.4, -17.2], // devant l’arche : sa colonne ne cache plus Perline depuis le sentier
  ],
  boss: [0, -48],
};
const PALETTES = {
  jour: {
    horizon: '#0f86ae',
    haut: '#2fb4c8',
    zenith: '#8ae6dc',
    loin: '#0b4f86',
    soleil: '#fff0c8',
    forceSoleil: 2.1,
    ciel: '#8fe4ee',
    solR: '#7a6cb8',
    hemi: 1.25,
    eclat: '#fff6d0',
    caus: 1.05,
    rideaux: 0.055,
    lampes: 0.45,
    appoint: 0.4,
    pres: 18,
    loinB: 100,
  },
  aube: {
    horizon: '#3f86b8',
    haut: '#8fb4d8',
    zenith: '#ffd0c0',
    loin: '#2f5a9a',
    soleil: '#ffcdb8',
    forceSoleil: 1.75,
    ciel: '#8fb8f4',
    solR: '#7f6aa8',
    hemi: 1.2,
    eclat: '#ffcfae',
    caus: 0.95,
    rideaux: 0.055,
    lampes: 0.8,
    appoint: 0.4,
    pres: 18,
    loinB: 108,
  },
  soir: {
    horizon: '#2f5fa4',
    haut: '#7a78c4',
    zenith: '#ffa88c',
    loin: '#23357e',
    soleil: '#ffb490',
    forceSoleil: 1.75,
    ciel: '#7c9cf4',
    solR: '#6b4c8c',
    hemi: 1.15,
    eclat: '#ffb478',
    caus: 1.1,
    rideaux: 0.06,
    lampes: 1.1,
    appoint: 0.4,
    pres: 18,
    loinB: 108,
  },
  nuit: {
    horizon: '#1c3f86',
    haut: '#3468b8',
    zenith: '#a4d4ff',
    loin: '#142a66',
    soleil: '#9cc4ff',
    forceSoleil: 1.1,
    ciel: '#6a8cf0',
    solR: '#3f3a86',
    hemi: 0.95,
    eclat: '#8fc4ff',
    caus: 0.8,
    rideaux: 0.05,
    lampes: 1.6,
    appoint: 0.4,
    pres: 16,
    loinB: 100,
  },
};
// Filet de lumière : motif de caustiques à trois passes, puis durci comme un coup de pinceau.
const CAUSTIQUE = `float caus(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float k=t*(1.-3.5/float(n+1));
      i=p+vec2(cos(k-i.x)+sin(k+i.y),sin(k-i.y)+cos(k+i.x));c+=1./length(vec2(p.x/(sin(i.x+k)*200.),p.y/(cos(i.y+k)*200.)));}
  c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}\nfloat filet(vec2 p,float t){vec2 q=mod(p,6.28318)-250.;return smoothstep(.06,.42,caus(q,t));}`;
const CORAUX = ['#ff6f6a', '#ff9a45', '#ff5f9a', '#ffcf4d', '#b06be8', '#ff8f7a', '#f2557a', '#58d0b4', '#7f8bff'];
const NACRE = ['#fff2e6', '#f3e6ff', '#e2fbf2', '#ffe6ee'];

export function creer(scene, { dense = 1 } = {}) {
  semence(1234);
  const g = new T.Group(),
    obstacles = [],
    { chemin, marge, niveau, libre } = parcours({
      lieux: LIEUX,
      marches: [
        [-4.6, -7.4, 0.35],
        [-20.6, -23.4, 0.35],
        [-36.6, -39, 0.6],
      ],
    });
  g.name = 'nereide';
  scene.add(g);
  const sol = (x, z) => {
    const cote = lisse(13, 34, abs(x)),
      arriere = lisse(24, 44, z),
      fond = lisse(-60, -70, z),
      plat = lisse(0, 3.2, marge(x, z)) * lisse(0.6, 3.4, abs(x - chemin(z)));
    return (
      niveau(z) +
      plat * (fbm(x * 0.16 + 40, z * 0.16 + 40) - 0.42) * 1.5 +
      cote * (1.2 + fbm(x * 0.07 + 30, z * 0.07 + 30) * 8) +
      arriere * (1 + 5 * br(x * 0.08 + 60, z * 0.08 + 60)) +
      fond * (2.4 - 1.2 * cote)
    );
  };
  const uCaus = { value: 0.7 },
    uEclat = { value: C('#fff6d0') };
  const eau = {
    tetePixel: `uniform float uCaus;uniform vec3 uEclat;${CAUSTIQUE}`,
    uniformes: { uCaus, uEclat },
    lueur: `{float hn=dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)),lo=smoothstep(62.,16.,vViewPosition.z);if(lo>0.){
      totalEmissiveRadiance+=diffuseColor.rgb*uEclat*uCaus*lo*smoothstep(-.1,.7,hn)*filet(vQ.xz*.62+vQ.y*.35,uT*.42+20.);}}`,
  };
  const IRISE = `{float fn=abs(dot(normalize(vNormal),normalize(vViewPosition)));vec3 ir=.5+.5*cos(6.283*(fn*1.15+vQ.y*.10+vQ.x*.05+vec3(0.,.33,.67)));
      diffuseColor.rgb*=mix(vec3(1.),.70+.52*ir,.55);}`;
  const matCouleurs = (o = {}, v, sup = {}, cle = 'eau') => enrichir(M('#ffffff', { vertexColors: true, ...o }, v), cle, { ...eau, ...sup });
  const mCorail = matCouleurs(),
    mNacre = matCouleurs({ roughness: 0.35 }, {}, { teinte: IRISE }, 'nacre'),
    ajoute = o => (g.add(o), o);
  const maille = (geo, m, ombre = true) => {
    const o = new T.Mesh(geo, m);
    o.castShadow = ombre;
    o.receiveShadow = true;
    return ajoute(o);
  };

  // ── Ciel d'eau : dégradé et surface miroitante vue d'en dessous
  const uCiel = { uT: U.uT, uA: { value: C(0) }, uB: { value: C(0) }, uD: { value: C(0) }, uL: { value: C(0) }, uF: { value: 1 } };
  const dome = ajoute(
    new T.Mesh(
      new T.SphereGeometry(158, 48, 28),
      new T.ShaderMaterial({
        side: T.BackSide,
        depthWrite: false,
        uniforms: uCiel,
        vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec3 vD;uniform float uT,uF;uniform vec3 uA,uB,uD,uL;${CAUSTIQUE}
    void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uA,uB,smoothstep(.03,.30,y));c=mix(c,uD,smoothstep(.2,.7,y));
    vec2 p=d.xz/(y+.13);float w=filet(p*1.5+vec2(uT*.03,0.),uT*.3+20.),w2=filet(p*.7+3.,uT*.22+40.);c+=uL*(w*.24+w2*.18)*smoothstep(.06,.24,y)*uF;
    float r=acos(clamp(dot(d,normalize(vec3(-.32,.42,-.85))),-1.,1.));float an=atan(d.x+.32,.42-d.y);float ray=.6+.4*sin(an*23.+uT*.25)*sin(an*11.-uT*.17);
    c+=uL*(exp(-r*5.)*.40+exp(-r*2.)*.16*ray)*uF;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`,
      }),
    ),
  );
  dome.position.z = -20;
  dome.renderOrder = -2;
  const pic = (a, c, l, h) => {
      let d = abs(a - c);
      d = min(d, 2 * PI - d);
      return h * Math.exp(-pow(d / l, 2));
    },
    algue = (a, f, s) => sqrt(abs(sin(a * f + sin(a * 7 + s) * 1.5))) * lisse(0.35, 0.75, br(a * 9 + 9, s + 9));
  const horizon = ajoute(
    lointains([
      { R: 118, mele: 0.34, haut: a => 6 + 22 * br(a * 5 + 11, 3) * br(a * 13 + 5, 8) + pic(a, 2.2, 0.13, 16) + pic(a, 4.3, 0.1, 20) + pic(a, 0.7, 0.2, 14) },
      { R: 98, mele: 0.55, haut: a => 4 + 13 * br(a * 8 + 31, 13) + 7 * algue(a, 15, 2) + pic(a, 1.9, 0.06, 9) + pic(a, 4.0, 0.07, 11) },
      { R: 80, mele: 0.8, haut: a => (3 + 7 * br(a * 11 + 51, 23) + 5 * algue(a, 21, 5)) * (1 - 0.55 * Math.exp(-pow((a - PI) / 0.34, 2))) },
    ]),
  );

  // ── Fond de sable, ridé, avec un sentier plus clair
  const s0 = C('#dcae86'),
    s1 = C('#eccba0'),
    s2 = C('#b98aa8'),
    s3 = C('#5f9c92'),
    s4 = C('#f5dca6');
  maille(
    terrain(sol, (x, y, z) => {
      const c = mixe(s0, s1, fbm(x * 0.13 + 70, z * 0.13 + 70) * 1.5 - 0.2),
        l = marge(x, z),
        t = abs(x - chemin(z));
      c.lerp(s2, lisse(0.45, 0.75, fbm(x * 0.09 + 10, z * 0.09 + 90)) * 0.55 * lisse(0, 4, l));
      c.lerp(s3, lisse(0.5, 0.7, fbm(x * 0.17 + 33, z * 0.17 + 12)) * lisse(1, 6, l) * lisse(2, 5, t) * lisse(-62, -56, z) * 0.8);
      c.lerp(s4, max(lisse(2, 1.1, t + br(x + 40, z + 80) * 0.8), 0.55 * lisse(0.6, -0.6, l)) * 0.75);
      return c;
    }),
    enrichir(M('#ffffff', { vertexColors: true, roughness: 1 }), 'sable', {
      ...eau,
      teinte: `{float ri=sin(vQ.z*3.1+sin(vQ.x*.55)*2.2+sin(vQ.x*1.7+vQ.z*.4)*.5);diffuseColor.rgb*=mix(vec3(.90,.86,.93),vec3(1.05),smoothstep(-.35,.25,ri)*.7+.3);}`,
    }),
    false,
  );

  // ── Touches de nacre : dalles du sentier, arches-claviers, colonnes tombées
  const L = [],
    blanche = (w, h, l, p, r) => L.push(peindre(place(new RoundedBoxGeometry(w, h, l, 1, 0.06), p, r), '#f2ddd8', NACRE[floor(al(0, 4))], 0.06));
  const noire = (w, h, l, p, r) => L.push(peindre(place(new RoundedBoxGeometry(w, h, l, 1, 0.06), p, r), '#33285e', '#4d4390', 0.1));
  for (let z = 14.6, k = 0; z > -39; z -= 0.86, k++) {
    if (al() < 0.1) continue;
    const x = chemin(z),
      a = -Math.atan(chemin(z - 0.5) - chemin(z + 0.5)) + al(-0.05, 0.05),
      d = al(-0.18, 0.18),
      y = sol(x, z);
    blanche(2.5, 0.16, 0.78, [x + d, y - 0.025, z], [al(-0.015, 0.015), a, al(-0.02, 0.02)]);
    if ([1, 2, 4, 5, 6].includes(k % 7)) noire(1.35, 0.12, 0.4, [x + d + (floor(k / 7) % 2 ? 0.55 : -0.55) * cos(a), y + 0.085, z + 0.43], [0, a, 0]);
  }
  const colonne = (x, z, h, r = 0.72, incl = 0) => {
    // colonne cannelée faite de touches dressées
    const y = sol(x, z) - 0.25,
      n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI,
        e = al(-0.25, 0.12);
      blanche((0.5 * r) / 0.72, h + e, 0.26, [x + sin(a) * r * 0.74 + (incl * h) / 2, y + (h + e) / 2, z + cos(a) * r * 0.74], [0, a, -incl]);
      if (i % 3)
        noire(0.2, h * 0.55, 0.2, [x + sin(a + PI / n) * r * 0.86 + incl * h * 0.7, y + h * 0.7, z + cos(a + PI / n) * r * 0.86], [0, a + PI / n, -incl]);
    }
    for (const [yy, q] of [
      [0.2, 1.36],
      [0.5, 1.15],
    ])
      L.push(peindre(place(new T.CylinderGeometry(r * q, r * q * 1.06, 0.32, 20), [x, y + yy, z]), '#e9c9d4', '#fff1e4', 0.05));
  };
  const chapiteau = (x, y, z, r) => {
    const c = tour(
        [
          [0.5, 0],
          [0.72, 0.1],
          [0.62, 0.25],
          [1.05, 0.75],
          [1.2, 0.95],
          [1.1, 1.08],
          [0, 1.1],
        ],
        26,
      ),
      p = c.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)),
        k = 1 + 0.09 * abs(sin(a * 6.5)) * lisse(0.2, 0.8, p.getY(i));
      p.setX(i, p.getX(i) * k);
      p.setZ(i, p.getZ(i) * k);
    }
    c.computeVertexNormals();
    L.push(peindre(place(c, [x, y, z], [0, 0, 0], r), '#e8a9b8', '#fff0dc', 0.05));
  };
  const arche = (cx, z, R, h, garde, haut = 2.3) => {
    // un clavier courbé en plein cintre
    const y = sol(cx, z) + h,
      n = 23,
      ang = PI / n;
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * ang;
      if (!garde(a)) continue;
      const q = al(-0.12, 0.16),
        rr = R + haut / 2 + q;
      blanche(ang * (R + 0.15) * 0.96, haut, 1.35, [cx - cos(a) * rr, y + sin(a) * rr, z], [0, 0, PI / 2 - a]);
    }
    for (let i = 1; i < n; i++) {
      const a = i * ang;
      if ([0, 3].includes(i % 7) || !garde(a - ang * 0.6) || !garde(a + ang * 0.6)) continue;
      const rr = R + haut * 0.68;
      noire(ang * R * 0.56, haut * 0.66, 1.75, [cx - cos(a) * rr, y + sin(a) * rr, z], [0, 0, PI / 2 - a]);
    }
    for (const s of [-1, 1]) {
      const X = cx + s * (R + haut / 2),
        hh = h;
      colonne(X, z, hh, 0.95);
      chapiteau(X, sol(X, z) + hh - 0.7, z, 1.12);
      obstacles.push([X, z, 1.25]);
    }
  };
  arche(0, -4.4, 6.4, 4.3, () => true);
  arche(0, -20.4, 6.3, 4, a => a > 1.75 || a < 0.3);
  arche(0, -36.6, 6.6, 4.6, a => a < 1.02 || a > 2.5, 2.6);
  for (const [x, z, h, i] of [
    [-12.4, 8, 5.2, 0.05],
    [-13.2, 4.5, 3, 0],
    [12.8, 6.8, 2.4, 0],
    [13.4, 10.6, 4.6, -0.06],
    [12.2, -28, 3.6, 0.04],
    [13.2, -33.5, 5.6, 0],
    [-13, -22.5, 2.6, 0],
    [-12.6, -38.4, 4.4, 0.05],
    [12.4, -41, 3, 0],
  ]) {
    colonne(x, z, h, 0.72, i);
    obstacles.push([x, z, 1.05]);
  }
  for (const [x, z, a, n] of [
    [-13, -9.5, 2.7, 9],
    [12.6, 0.4, -0.7, 8],
    [-19, -34, 1.1, 12],
  ])
    for (let i = 0; i < n; i++) {
      const X = x + cos(a) * i * 0.62,
        Z = z - sin(a) * i * 0.62,
        y = sol(X, Z) + 0.32 + i * 0.2;
      blanche(0.58, 0.4, 2.5, [X, y, Z], [0.05, a, 0.32]);
      if (i % 7 !== 2 && i % 7 !== 6) noire(0.32, 0.3, 1.5, [X + 0.3, y + 0.36, Z - 0.4], [0.05, a, 0.32]);
      if (i % 2 === 0 && abs(X) < 15) obstacles.push([X, Z, 1.15]);
    }
  maille(mergeGeometries(L), mNacre);

  // ── Formes de coraux, en gris clairs : la couleur vient de chaque copie
  const OMBRE = '#8d78b4',
    CLAIR = '#ffffff';
  const cerveau = () => {
    const s = new T.SphereGeometry(1, 40, 18, 0, 2 * PI, 0, PI * 0.58),
      p = s.attributes.position,
      S = [];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        v = 0.5 + 0.5 * sin(fbm(x * 1.4 + 8, z * 1.4 + y + 8) * 34),
        k = 1 + 0.075 * pow(v, 0.6);
      S.push(v);
      p.setXYZ(i, x * k, y * k * 0.82, z * k);
    }
    s.computeVertexNormals();
    let i = 0;
    const a = C('#8a66a8'),
      b = C(CLAIR);
    return nu(peint(s, (x, y) => mixe(a, b, S[i++] * 0.75 + 0.25 * lisse(0, 0.8, y))));
  };
  const framboise = () => {
    const L = [],
      n = 36;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / n) * 1.35,
        r = sqrt(max(0, 1 - y * y)),
        a = i * 2.39996,
        d = V(cos(a) * r, y, sin(a) * r),
        q = new T.SphereGeometry(0.27, 9, 4, 0, 2 * PI, 0, PI * 0.55);
      q.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d));
      L.push(peindre(place(q, d.multiplyScalar(0.84).toArray()), i % 5 ? '#cbb0dc' : '#f4e8ff', CLAIR, 0.05));
    }
    const c = new T.SphereGeometry(0.9, 14, 8);
    L.push(uni(c, OMBRE));
    return place(mergeGeometries(L), [0, 0.1, 0]);
  };
  const bouquet = () => {
    const L = [],
      bras = (o, a, inc, l, r, k) => {
        const d = V(sin(inc) * cos(a), cos(inc), sin(inc) * sin(a)),
          f = o.clone().addScaledVector(d, l),
          m = o
            .clone()
            .lerp(f, 0.5)
            .add(V(0, -l * 0.1, 0));
        L.push(tube([o, m, f], r, r * 0.85, 6, 2));
        if (k) {
          for (const s of [-1, 1]) bras(f.clone().addScaledVector(d, -r * 0.4), a + s * al(0.6, 1.1), inc * 0.8 + al(-0.1, 0.25), l * 0.62, r * 0.78, k - 1);
        } else L.push(place(new T.SphereGeometry(r * 1.35, 6, 4), f.toArray()));
      };
    for (let i = 0; i < 6; i++) bras(V(0, -0.1, 0), (i / 6) * 2 * PI + al(-0.2, 0.2), i ? al(0.45, 0.85) : 0.1, al(0.6, 0.8), 0.13, 2);
    L.forEach(q => q.deleteAttribute('uv'));
    return peindre(mergeGeometries(L.map(q => (q.index ? q.toNonIndexed() : q))), '#7a5a9c', CLAIR, 0.05);
  };
  const ombrelle = () => {
    const L = [];
    for (const [y, r, x, z] of [
      [0.55, 1, 0, 0],
      [1.02, 0.72, 0.22, 0.1],
      [1.42, 0.46, -0.1, -0.05],
    ]) {
      const c = tour(
          [
            [0.0, -0.34],
            [0.12, -0.3],
            [0.2, -0.16],
            [0.62, -0.03],
            [0.96, 0.03],
            [1, 0.09],
            [0.93, 0.13],
            [0.4, 0.12],
          ],
          24,
        ),
        p = c.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = Math.atan2(p.getZ(i), p.getX(i)),
          R = hypot(p.getX(i), p.getZ(i)),
          k = 1 + 0.07 * sin(a * 9 + y * 9) * R;
        p.setXYZ(i, p.getX(i) * k * r + x, p.getY(i) + y + 0.05 * sin(a * 5) * R * r, p.getZ(i) * k * r + z);
      }
      c.computeVertexNormals();
      const h = C('#8a66a8'),
        b = C(CLAIR);
      L.push(nu(peint(c, (X, Y, Z, nx, ny) => mixe(h, b, lisse(-0.5, 0.5, ny) * 0.8 + 0.2 * lisse(0.6, 1, hypot(X - x, Z - z) / r)))));
    }
    L.push(uni(tube([V(0, -0.3, 0), V(0.05, 0.5, 0), V(0, 1.3, 0)], 0.2, 0.12, 9, 6), OMBRE));
    return mergeGeometries(L);
  };
  const eponge = () => {
    const L = [];
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = i ? 0.28 + 0.07 * i * 0.5 : 0,
        h = al(0.8, 1.7) * (i ? 1 : 1.15),
        c = tour(
          [
            [0.13, 0],
            [0.19, h * 0.4],
            [0.23, h * 0.85],
            [0.27, h * 0.97],
            [0.24, h],
            [0.17, h * 0.93],
            [0.13, h * 0.6],
          ],
          11,
        );
      const b = C(OMBRE),
        k = C(CLAIR);
      L.push(
        nu(
          peint(place(c, [cos(a) * r, 0, sin(a) * r], [sin(a) * 0.22 * (i ? 1 : 0), 0, -cos(a) * 0.22 * (i ? 1 : 0)]), (x, y, z, nx, ny) =>
            mixe(b, k, lisse(0, 0.9, y / h) - (hypot(x - cos(a) * r * (1 + y * 0.7), z - sin(a) * r * (1 + y * 0.7)) < 0.16 && y > h * 0.5 ? 0.8 : 0)),
          ),
        ),
      );
    }
    return mergeGeometries(L);
  };
  const formes = [cerveau(), framboise(), bouquet(), ombrelle(), eponge()],
    pres = formes.map(() => []),
    loin = formes.map(() => []),
    rochers = [];
  const teinte = (k = floor(al(0, CORAUX.length))) => {
    const c = C(CORAUX[k]);
    c.offsetHSL(al(-0.015, 0.015), 0, al(-0.03, 0.03));
    return c;
  };
  // un massif : rocher mauve, gros coraux au sommet, petits au pied
  const massif = (x, z, s, n, pal, bloque) => {
    if (bloque && marge(x, z) < s - 1) return;
    n = Math.ceil(n * (bloque ? 0.8 : 0.6));
    const y = sol(x, z),
      R = pal => teinte(pal[floor(al(0, pal.length))]);
    rochers.push(peindre(place(rocher(s, x * 3 + z, 0.62), [x, y + s * 0.04, z]), '#5f64ac', '#a99ad6', 0.16));
    if (bloque) obstacles.push([x, z, s * 0.98]);
    for (let i = 0; i < n; i++) {
      const a = i * 2.4 + x,
        d = i ? s * sqrt(i / n) * 1.12 : 0,
        X = x + cos(a) * d,
        Z = z + sin(a) * d,
        h = d < s * 0.95 ? s * 0.55 * sqrt(1 - pow(d / s, 2)) : 0,
        e = (i ? al(0.3, 0.52) : 0.62) * (bloque ? 1 : 1.25) * pow(s, 0.8) * (1.15 - (0.4 * d) / s),
        k = i ? floor(al(0, 5)) : floor(al(0, 2.99)) % 3 === 2 ? 3 : floor(al(0, 2));
      (abs(x) < 14.5 && z > -58 && z < 18 ? pres : loin)[k].push({
        p: [X, max(sol(X, Z), y + h) - e * 0.1, Z],
        r: [al(-0.15, 0.15) + ((sin(a) * d) / s) * 0.35, al(0, 6), al(-0.15, 0.15) - ((cos(a) * d) / s) * 0.35],
        e,
        c: R(pal),
      });
    }
  };
  const P1 = [0, 1, 3, 5],
    P2 = [2, 4, 6, 8],
    P3 = [0, 2, 3, 7],
    P4 = [1, 3, 5, 7],
    P5 = [4, 8, 7, 2];
  [
    [-11.4, 6.2, 1.5, 6, P1, 1],
    [11.9, -4.2, 1.9, 7, P2, 1],
    [-11.2, -6.2, 1.8, 7, P3, 1],
    [10.6, -8.0, 1.2, 5, P1, 1],
    [-12.6, -15.5, 2.0, 8, P4, 1],
    [11.8, -25.6, 1.6, 6, P5, 1],
    [-9.4, -22.8, 1.3, 5, P1, 1],
    [-12.6, -35, 1.7, 6, P2, 1],
    [11, -37.6, 1.8, 7, P3, 1],
    [-13, -45, 2.0, 7, P1, 1],
    [13, -48, 2.1, 7, P4, 1],
    [11.6, 13.4, 1.5, 6, P4, 1],
    [-11.4, 14.6, 1.6, 6, P5, 1],
    [-18.5, 1, 3.4, 9, P2],
    [19, 2.5, 3.6, 9, P1],
    [-19.5, -12, 4, 10, P1],
    [20, -13, 4.2, 10, P3],
    [-19, -26, 3.6, 9, P5],
    [19.5, -30, 4, 10, P4],
    [-20, -44, 4.2, 10, P4],
    [20.5, -45, 4, 9, P2],
    [-17.5, 19, 3, 8, P3],
    [17.5, 21, 3.2, 8, P1],
    [-15.5, -57, 3.4, 9, P2],
    [16, -58, 3.4, 9, P1],
    [-31, -20, 6.5, 9, P3],
    [32, -24, 7, 9, P2],
    [-29, 8, 5.5, 8, P4],
    [31, 10, 6, 8, P5],
    [-28, -58, 6, 8, P1],
    [30, -60, 6, 8, P3],
    [-9, 36, 4.5, 8, P1],
    [10, 38, 5, 8, P2],
    [0, 46, 6, 8, P4],
    [-24, 32, 5, 7, P5],
    [25, 34, 5, 7, P3],
  ].forEach(a => massif(...a));
  for (const [k, x, z, e, c] of [
    [1, -16.8, -5.4, 3.1, 0],
    [0, 17.6, -8.4, 3.4, 3],
    [3, -17.2, -19.5, 4.6, 4],
    [1, 17.4, -21.6, 3.2, 1],
    [0, -17, -39.5, 3.5, 6],
    [3, 17.8, -38, 4.8, 5],
    [1, 16.8, 9.5, 2.8, 8],
    [3, -16.6, 8.6, 3.8, 1],
    [0, -11, -62.5, 3.2, 2],
    [1, 12, -63, 3.4, 0],
    [2, 17, -52, 3.6, 2],
    [4, -16.4, -50, 3, 3],
    [3, 27, 2, 7, 0],
    [1, -28, -33, 6, 3],
    [0, 29, -42, 7, 4],
    [3, -27, -8, 7.5, 7],
  ])
    loin[k].push({ p: [x, sol(x, z) - e * 0.08, z], r: [0, x, 0], e, c: teinte(c) });
  for (const [x, z] of points(26 * dense, [-14, 14, -57, 17], (x, z) => libre(x, z, 1.1) && obstacles.every(o => hypot(x - o[0], z - o[1]) > o[2] + 0.7))) {
    const k = floor(al(0, 5)),
      e = al(0.28, 0.55);
    pres[k].push({ p: [x, sol(x, z) - 0.05, z], r: [0, al(0, 6), 0], e, c: teinte() });
    if (e > 0.4) obstacles.push([x, z, e * 0.8]);
  }

  // ── Le piano-corail
  const piano = ajoute(new T.Group());
  piano.position.set(1.5, sol(0, -78) - 0.2, -79);
  piano.rotation.y = -1.02;
  piano.scale.setScalar(1.75);
  const mPiano = matCouleurs({ roughness: 0.5 }, {}, { brume: 0.5, lueur: '' }, 'piano'),
    mVoile = matCouleurs(
      { roughness: 0.4, side: T.DoubleSide },
      {},
      { brume: 0.42, lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.16;', teinte: IRISE },
      'voile',
    );
  const large = t => (t < 0.3 ? 9 : t < 0.84 ? 9 - 4.9 * lisse(0.3, 0.8, t) : 4.1 * sqrt(max(0, 1 - pow((t - 0.84) / 0.16, 2)))),
    Z = 15,
    contour2 = (r = 0) => {
      const s = [];
      for (let i = 0; i <= 60; i++) {
        const t = i / 60;
        s.push(new T.Vector2(-4.5 + large(t) - (large(t) > r * 2 ? r : large(t) / 2), t * (Z - 2 * r) + r));
      }
      s.push(new T.Vector2(-4.5 + r, Z - r - 1));
      s.push(new T.Vector2(-4.5 + r, r));
      return s;
    };
  const B = [],
    P0 = 4.4,
    caisse = new T.Shape(contour2());
  caisse.holes.push(new T.Path(contour2(0.42)));
  const couche = (sh, h, y) => {
    const e = new T.ExtrudeGeometry(sh, { depth: h, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2, curveSegments: 4 });
    e.rotateX(-PI / 2);
    e.translate(0, y, 0);
    return e;
  }; // y de la forme → -z
  B.push(peindre(couche(caisse, 2.5, P0), '#c93a5a', '#ff7a62', 0.12), peindre(couche(new T.Shape(contour2(0.3)), 0.3, P0 + 0.1), '#ffb84a', '#ffd98a', 0.1));
  B.push(peindre(couche(new T.Shape(contour2(-0.16)), 0.22, P0 - 0.12), '#ffe4d6', '#fff6ea', 0.05));
  for (const [x, z] of [
    [-3.2, -2],
    [3.2, -2],
    [-2.2, -12.4],
  ])
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 2 * PI,
        k = al(0.7, 1.2);
      B.push(
        peindre(
          tube(
            [
              V(x + cos(a) * 1.35 * k, -2.4, z + sin(a) * 1.35 * k),
              V(x + cos(a + 0.8) * 0.55, 1, z + sin(a + 0.8) * 0.55),
              V(x + cos(a + 1.6) * 0.32, 2.6, z + sin(a + 1.6) * 0.32),
              V(x + cos(a + 2) * 0.9, P0 + 0.1, z + sin(a + 2) * 0.9),
            ],
            0.46,
            0.3,
            9,
            12,
          ),
          '#9a3f8a',
          '#ff8f7a',
          0.1,
        ),
      );
    }
  for (const [x, z, r] of [
    [1, -6, 0.8],
    [-3.4, -7.5, 0.7],
    [3.6, -4.8, 0.6],
    [-1, 1.4, 0.55],
  ])
    B.push(
      peindre(
        tube([V(x * 1.3, -2.4, z), V(x * 0.8, 0.4, z + 0.5), V(x * 1.1, 2.6, z - 0.3), V(x, P0 + 0.1, z)], r, r * 0.7, 10, 10),
        '#7a4a9c',
        '#e87a9a',
        0.1,
      ),
    );
  B.push(peindre(place(new RoundedBoxGeometry(9.3, 0.5, 2.9, 3, 0.15), [0, P0 + 0.1, 1.25]), '#c93a5a', '#ff7a62'));
  for (const s of [-1, 1]) B.push(peindre(place(new RoundedBoxGeometry(0.65, 1.5, 2.9, 3, 0.22), [s * 4.4, P0 + 0.9, 1.25]), '#d8455a', '#ff9070'));
  B.push(peindre(place(new RoundedBoxGeometry(8.6, 1.9, 0.35, 2, 0.1), [0, P0 + 1.4, -0.2]), '#e0506a', '#ff9a78'));
  maille(mergeGeometries(B), mPiano, false);
  piano.add(g.children.at(-1));
  const K = [];
  for (let i = 0; i < 24; i++) {
    const x = -3.95 + i * 0.343,
      w = sin(i * 0.8) * 0.07;
    K.push(peindre(place(new RoundedBoxGeometry(0.32, 0.3, 2.3, 1, 0.05), [x, P0 + 0.62 + w, 1.4], [w * 0.3, 0, 0]), '#ffe9e0', '#fffaf2', 0.04));
    if (![2, 6].includes(i % 7) && i < 23) K.push(uni(place(new RoundedBoxGeometry(0.19, 0.32, 1.4, 1, 0.05), [x + 0.17, P0 + 0.86 + w, 1.0]), '#3a2d6e'));
  }
  // couvercle : voile gonflée, nervurée comme une coquille
  const VO = (haut, ep) => {
    const nu2 = 72,
      nv = 26,
      P = [],
      I = [],
      c = [];
    const cc = [C('#ff9aa0'), C('#fff0e2'), C('#ffd3dc'), C('#ff6f6a')];
    for (let i = 0; i <= nu2; i++)
      for (let j = 0; j <= nv; j++) {
        const t = i / nu2,
          v = j / nv,
          W = large(min(0.9999, t)) * 1.03,
          ner = sin((t * 8.5 + v * 0.4) * PI * 2) * 0.11 * v,
          gonfle = sin(v * PI * 0.9) * (0.9 + 0.5 * sin(t * PI)) + ner + ep,
          a = haut;
        P.push(-4.5 + cos(a) * v * W - sin(a) * gonfle, P0 + 2.7 + sin(a) * v * W * 1.12 + cos(a) * gonfle, -t * Z * 1.02 + sin(v * 2) * 0.5);
        const col = mixe(cc[1], cc[2], 0.5 + 0.5 * sin((t * 8.5 + v * 0.4) * PI * 2))
          .lerp(cc[3], lisse(0.9, 0.95, v) + lisse(0.975, 0.99, t) + lisse(0.02, 0.008, t))
          .lerp(cc[0], lisse(0.35, 0, v) * 0.8);
        c.push(col.r, col.g, col.b);
      }
    for (let i = 0; i < nu2; i++)
      for (let j = 0; j < nv; j++) {
        const a = i * (nv + 1) + j,
          b = a + nv + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    q.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    q.setIndex(I);
    q.computeVertexNormals();
    return nu(q);
  };
  K.push(VO(1.02, 0));
  K.push(peindre(tube([V(3.7, P0 + 2.4, -4), V(2.2, P0 + 6, -4.3), V(0.4, P0 + 9.6, -4.6)], 0.16, 0.13, 8, 10), '#ffb84a', '#ffe09a')); // la béquille
  {
    const o = maille(mergeGeometries(K), mVoile, false);
    piano.add(o);
  }
  for (const [x, z, s] of [
    [-5, -78, 5],
    [9, -76, 5.5],
    [1, -73.5, 4],
    [-14, -80, 6.5],
    [18, -82, 7],
    [4, -88, 7],
  ])
    massif(x, z, s, 9, [P1, P3, P4][floor(al(0, 3))]);
  // cordes : rayons qui montent vers la surface, parcourus de battements
  const RAYON = (pal, L, pulse) => {
    const P = [],
      Q = [],
      I = [],
      c = [];
    L.forEach(([x, y, z, x1, y1, w0, w1, k], i) => {
      const b = P.length / 3,
        q = C(pal[k % pal.length]);
      for (const [X, Y, w, v] of [
        [x, y, w0, 0],
        [x1, y1, w1, 1],
      ])
        for (const s of [-1, 1]) {
          P.push(X + s * w, Y, z);
          Q.push((s + 1) / 2, v, i);
          c.push(q.r, q.g, q.b);
        }
      I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    });
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    G.setAttribute('q', new T.Float32BufferAttribute(Q, 3));
    G.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    G.setIndex(I);
    const m = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexColors: true,
      uniforms: { uT: U.uT, uI: { value: 1 }, uK: { value: C('#ffffff') } },
      vertexShader:
        `attribute vec3 q;varying vec3 vq;varying vec3 vc;varying float vz;void main(){vq=q;vc=color;vec4 m=modelViewMatrix*vec4(position,1.);vz=-m.z;
      gl_Position=projectionMatrix*m;}`,
      fragmentShader: `varying vec3 vq,vc;varying float vz;uniform float uT,uI;uniform vec3 uK;void main(){float b=pow(sin(vq.x*3.14159),${pulse ? '1.5' : '2.2'});
      float h=${pulse ? 'smoothstep(0.,.03,vq.y)*pow(1.-vq.y,.7)' : 'smoothstep(0.,.35,vq.y)*smoothstep(1.,.75,vq.y)*(.55+.45*sin(uT*.35+vq.z*2.1))\
        *(.75+.25*sin(vq.x*19.+vq.z*3.+uT*.5))'};
        float p=${pulse ? '.55+1.1*pow(.5+.5*sin(vq.y*16.-uT*2.2+vq.z*1.7),6.)' : 'smoothstep(5.,20.,vz)'};gl_FragColor=vec4(vc*uK,b*h*p*uI);
      \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`,
    });
    const o = new T.Mesh(G, m);
    o.frustumCulled = false;
    return ajoute(o);
  };
  const y0 = piano.position.y + 1.75 * (P0 + 2),
    cordes = [];
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    cordes.push([-5 + t * 17, y0 - 0.6 + sin(t * 9) * 0.2, -80 + t * 1.5, -13 + t * 40, 58, 0.09, 0.34, i]);
    if (i % 3 === 0) cordes.push([-5 + t * 17, y0, -81 + t * 1.5, -13 + t * 40, 58, 0.5, 2.6, i]);
  }
  const mCordes = RAYON(['#ff9a7a', '#7af0dc', '#8ac4ff', '#ffa4d4', '#ffe07a', '#b4f08a', '#cfaaff'], cordes, true).material;
  const rid = [];
  for (let i = 0; i < 15; i++) {
    const x = -34 + i * 5 + al(-1.5, 1.5);
    rid.push([x, sol(x, -10) - 2, [6, -9, -22, -36, -52][i % 5] + al(-2, 2), x - al(9, 13), 36, al(1.4, 3), al(2.4, 4.6), 0]);
  }
  const mRideaux = RAYON(['#ffffff'], rid, false).material;

  // ── Rochers, coraux, gorgones
  maille(mergeGeometries(rochers), mCorail);
  formes.forEach((f, k) => {
    ajoute(planter(f, mCorail, pres[k]));
    ajoute(planter(f, mCorail, loin[k], false));
  });
  const toile = document.createElement('canvas');
  toile.width = toile.height = 256;
  const x2 = toile.getContext('2d');
  x2.strokeStyle = '#fff';
  x2.lineCap = 'round';
  const rameau = (x, y, a, l, w) => {
    if (l < 9) return;
    const X = x + sin(a) * l,
      Y = y - cos(a) * l;
    x2.lineWidth = w;
    x2.beginPath();
    x2.moveTo(x, y);
    x2.quadraticCurveTo(x + sin(a) * l * 0.5 + 3, y - cos(a) * l * 0.5, X, Y);
    x2.stroke();
    rameau(X, Y, a - al(0.2, 0.42), l * al(0.74, 0.86), w * 0.77);
    rameau(X, Y, a + al(0.2, 0.42), l * al(0.74, 0.86), w * 0.77);
  };
  rameau(128, 252, 0, 52, 17);
  const tEv = new T.CanvasTexture(toile);
  tEv.anisotropy = 4;
  const pEv = new T.PlaneGeometry(2, 2, 8, 6);
  {
    const p = pEv.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i), p.getY(i) + 0.95, 0.18 * p.getX(i) ** 2 + 0.1 * sin(p.getY(i) * 2));
  }
  pEv.computeVertexNormals();
  const SOUPLE = k =>
    `{float k0=max(0.,transformed.y);transformed.x+=sin(uT*.8+instanceMatrix[3].x*.7+k0*.3)*k0*k0*${k};transformed.z+=cos(uT*.63+instanceMatrix[3].z+k0*.25)*k0*k0*${k}*.7;}`;
  const mEv = enrichir(M('#ffffff', { map: tEv, alphaTest: 0.45, side: T.DoubleSide }), 'eventail', { sommet: SOUPLE('.03') });
  const bord = (n, a, b, m, z0 = -60, z1 = 22) => points(n, [-b, b, z0, z1], (x, z) => abs(x) > a && libre(x, z, m));
  ajoute(
    planter(
      pEv,
      mEv,
      bord(46 * dense, 7, 20, 1.6).map(([x, z]) => ({
        p: [x, sol(x, z) - 0.1, z],
        r: [0, al(-0.7, 0.7), al(-0.12, 0.12)],
        e: al(0.7, 1.6),
        c: teinte([2, 4, 0, 6, 1][floor(al(0, 5))]),
      })).filter(q => LIEUX.pnj.every(([x, z]) => hypot(q.p[0] - x, q.p[2] - z) > 10)), // la caméra des dialogues passe par là : pas de grand éventail autour des habitants
    ),
  );

  // ── Laminaires géantes
  const lame = [];
  {
    const H = 1;
    lame.push(peindre(tube([V(0, 0, 0), V(0.012, 0.35, 0.008), V(-0.01, 0.7, 0), V(0, H, 0)], 0.008, 0.003, 5, 14), '#3c6b3a', '#a8b843'));
    for (let i = 0; i < 19; i++) {
      const t = 0.05 + (i / 19) * 0.93,
        a = i * 2.4,
        l = 0.3 * (1.1 - 0.5 * t),
        q = new T.PlaneGeometry(0.085, l, 2, 5),
        p = q.attributes.position;
      for (let k = 0; k < p.count; k++) {
        const v = p.getY(k) / l + 0.5,
          u = p.getX(k);
        p.setXYZ(
          k,
          u * (sin(pow(min(1, v * 0.96 + 0.04), 0.7) * PI) * 0.95 + 0.08),
          l * (0.85 * v - 0.75 * v * v),
          0.008 + v * l * 0.62 + abs(u) * -0.35 + sin(v * 8 + i) * 0.006,
        );
      }
      q.computeVertexNormals();
      lame.push(peindre(place(q, [0, t, 0], [0, a, 0]), i % 2 ? '#2f7a4a' : '#3c8f4f', i % 3 ? '#c9d24e' : '#8fc45a', 0.1));
    }
  }
  const mAlgue = enrichir(M('#ffffff', { vertexColors: true, side: T.DoubleSide }), 'laminaire', {
    sommet:
      `{float k0=transformed.y;float d0=instanceMatrix[3].x*.6+instanceMatrix[3].z*.4;transformed.x+=(sin(uT*.6+d0+k0*3.)*.10+.05)*k0*k0;
      transformed.z+=cos(uT*.47+d0+k0*2.4)*.07*k0*k0;}`,
    lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.07;',
  });
  const bosquets = points(17, [-42, 42, -76, 40], (x, z) => abs(x) > 15.5 && !(z < -62 && abs(x) < 22));
  const tiges = [];
  for (const [x, z] of [...bosquets, [-13.4, -10.8], [13.6, -17.5], [-13.6, -26.5], [13.6, -12], [-13.8, 11.6], [14, 3.4]]) {
    const n = abs(x) < 15 ? 4 : 11;
    for (let i = 0; i < n * 0.8 * max(0.5, dense); i++) {
      const X = x + al(-1, 1) * (n > 5 ? 4 : 0.9),
        Zz = z + al(-1, 1) * (n > 5 ? 4 : 0.9);
      if (!libre(X, Zz, 0.5)) continue;
      const h = al(8, 17) * (n > 5 ? 1.15 : 0.8);
      tiges.push({ p: [X, sol(X, Zz) - 0.2, Zz], r: [0, al(0, 6), 0], e: [h * 0.82, h, h * 0.82], c: mixe(C('#ffffff'), C('#a4e0c8'), al()) });
    }
  }
  ajoute(planter(mergeGeometries(lame), mAlgue, tiges, false));
  // herbier et anémones
  const brin = new T.BufferGeometry();
  brin.setAttribute('position', new T.Float32BufferAttribute([-0.05, 0, 0, 0.05, 0, 0, -0.045, 0.45, 0.05, 0.045, 0.45, 0.05, 0, 1, 0.2], 3));
  brin.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3));
  brin.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const h0 = C('#3fae86'),
    h1 = C('#a6d160'),
    h2 = C('#4a8fc4'),
    touffe = (x, z) => fbm(x * 0.17 + 33, z * 0.17 + 12);
  ajoute(
    planter(
      brin,
      M('#ffffff', { side: T.DoubleSide, roughness: 1 }, { vent: 0.14, herbe: true }),
      points(12500 * dense, [-27, 27, -62, 26], (x, z) => touffe(x, z) > 0.47 + al(0, 0.12) && marge(x, z) > 0.5 && abs(x - chemin(z)) > 2).map(([x, z]) => ({
        p: [x, sol(x, z) - 0.03, z],
        r: [al(-0.15, 0.15), al(0, 6), al(-0.15, 0.15)],
        e: al(0.45, 1) * lisse(-0.2, 3.5, marge(x, z)) + 0.12,
        c: mixe(mixe(h0, h1, al(-0.2, 0.9)), h2, lisse(0.5, 0.7, fbm(x * 0.2 + 80, z * 0.2 + 5))),
      })),
      false,
    ),
  );
  const anem = [];
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = 0.06 + 0.34 * sqrt(i / 24),
      l = 0.75 - (0.25 * i) / 24,
      o = 0.25 + r * 1.5;
    anem.push(
      peindre(
        tube(
          [V(cos(a) * r, 0.2, sin(a) * r), V(cos(a) * r * 1.5, 0.2 + l * 0.6, sin(a) * r * 1.5), V(cos(a) * (r + o * 0.5), 0.2 + l, sin(a) * (r + o * 0.5))],
          0.07,
          0.055,
          5,
          3,
        ),
        '#c08ad0',
        '#ffffff',
        0.03,
      ),
    );
  }
  anem.push(
    peindre(
      tour(
        [
          [0.42, 0],
          [0.36, 0.15],
          [0.44, 0.3],
          [0, 0.3],
        ],
        16,
      ),
      '#a070b8',
      '#e8c8ee',
    ),
  );
  const mAnem = matCouleurs({}, {}, { sommet: SOUPLE('.12') }, 'anemone');
  ajoute(
    planter(
      mergeGeometries(anem),
      mAnem,
      bord(44 * dense, 0, 17, 0.9).map(([x, z]) => ({
        p: [x, sol(x, z) - 0.04, z],
        r: [0, al(0, 6), 0],
        e: al(0.7, 1.5),
        c: teinte([2, 7, 8, 1, 4][floor(al(0, 5))]),
      })),
      false,
    ),
  );
  // galets, étoiles de mer
  const etoile = () => {
    const s = new T.SphereGeometry(1, 40, 8),
      p = s.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        a = Math.atan2(z, x),
        k = 0.32 + 0.68 * pow(0.5 + 0.5 * cos(a * 5), 1.6);
      p.setXYZ(i, x * k, y * 0.16 * (1.3 - hypot(x, z) * 0.8), z * k);
    }
    s.computeVertexNormals();
    return peindre(s, '#e0c0d0', '#ffffff', 0.1);
  };
  ajoute(
    planter(
      etoile(),
      mCorail,
      bord(38 * dense, 0, 15, 0.1).map(([x, z]) => ({
        p: [x, sol(x, z) + 0.03, z],
        r: [0, al(0, 6), 0],
        e: al(0.2, 0.38),
        c: teinte([0, 1, 3, 2][floor(al(0, 4))]),
      })),
      false,
    ),
  );
  ajoute(
    planter(
      peindre(rocher(1, 5, 0.6, 1), '#8f8fd0', '#e6dcf4'),
      mCorail,
      bord(210 * dense, 0, 22, -0.4).map(([x, z]) => ({
        p: [x, sol(x, z), z],
        r: [0, al(0, 6), 0],
        e: al(0.08, 0.34),
        c: [C('#ffffff'), C('#ffd9c8'), C('#bcd8ff')][floor(al(0, 3))],
      })),
      false,
    ),
  );

  // ── Coquillages-lampes : deux valves ouvertes sur une perle
  const valve = haute => {
    // éventail bombé, charnière à l'origine, bord festonné vers +z
    const P = [],
      I = [],
      n = 6,
      k = 34;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= k; j++) {
        const r = i / n,
          a = (j / k - 0.5) * 2.75,
          cote = cos(a * 11),
          R = r * (1 + 0.05 * cote * r) * (0.82 + 0.2 * cos(a)),
          y = -0.34 * sin(r * PI * 0.82) + 0.035 * cote * r;
        P.push(sin(a) * R, haute ? -y : y, cos(a) * R);
      }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < k; j++) {
        const a = i * (k + 1) + j,
          b = a + k + 1;
        I.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const q = new T.BufferGeometry();
    q.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    q.setIndex(I);
    q.computeVertexNormals();
    const creux = C('#ff7f9c'),
      clair = C('#ffeedd');
    nu(peint(q, (x, y, z) => mixe(creux, clair, hypot(x, z) * (0.75 + 0.3 * cos(Math.atan2(x, z) * 11)))));
    return place(q.index ? q.toNonIndexed() : q, [0, 1.2, -0.42], [haute ? -1.15 : -0.12, 0, 0], 0.95);
  };
  const pied = tube([V(0, -0.2, 0), V(0.06, 0.5, 0.03), V(0, 1.05, 0)], 0.16, 0.1, 8, 6),
    lampes = [],
    pose = (x, z, e = 1, h = 1.05) => {
      if (hypot(x - LIEUX.pnj[1][0], z - LIEUX.pnj[1][1]) < 10) return; // la perle boucherait la caméra des dialogues de Perline
      const y = sol(x, z);
      lampes.push({ x, z, y: y + (h - 1.05) * e, e, a: Math.atan2(chemin(z) - x, 0.9) });
      obstacles.push([x, z, 0.32 * e]);
    };
  for (const [i, z] of [12.6, -4.9, -7.6, -21, -37].entries())
    for (const s of [-1, 1]) {
      const x = chemin(z) + s * (2.35 + (i % 2) * 0.3);
      if (marge(x, z + s * 0.5) > -0.1) pose(x, z + s * 0.5, 0.85);
    }
  for (const [x, z, r] of [...LIEUX.zones.map(p => [...p, 7.3]), [...LIEUX.boss, 9.5]])
    for (const a of [0.55, 2.6, 3.7, 5.75]) {
      const X = x + cos(a) * r,
        Zz = z + sin(a) * r;
      if (abs(X) < 13.6 && marge(X, Zz) > 0.15 && obstacles.every(o => hypot(X - o[0], Zz - o[1]) > o[2] + 0.4)) pose(X, Zz, 1.15);
    }
  const uLampe = { value: 0.3 },
    mLampe = matCouleurs(
      { side: T.DoubleSide, roughness: 0.4 },
      {},
      {
        teinte: IRISE,
        lueur: eau.lueur + 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.5)*uLampe;',
        tetePixel: eau.tetePixel + '\nuniform float uLampe;',
        uniformes: { ...eau.uniformes, uLampe },
      },
      'coquille',
    ),
    inst = lampes.map(l => ({ p: [l.x, l.y, l.z], r: [0, l.a, 0], e: l.e }));
  ajoute(planter(mergeGeometries([peindre(pied, '#9a4f8a', '#ff8f8a'), valve(false), valve(true)]), mLampe, inst));
  const mPerle = M('#fff2d8', { emissive: '#ffcf80', emissiveIntensity: 1.6, roughness: 0.3 });
  ajoute(
    planter(
      nu(new T.SphereGeometry(0.2, 12, 9)),
      mPerle,
      lampes.map(l => ({ p: [l.x + sin(l.a) * 0.1 * l.e, l.y + 1.22 * l.e, l.z + cos(l.a) * 0.1 * l.e], e: l.e })),
      false,
    ),
  );
  const hLampes = ajoute(
    halos(
      lampes.map(l => [l.x, l.y + 1.35 * l.e, l.z, 1.5 * l.e]),
      '#ffc070',
    ),
  );

  // ── Bancs de poissons, baleine, méduses, bulles
  const pois = [];
  {
    const c = new T.SphereGeometry(1, 10, 7),
      p = c.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i),
        k = z < 0 ? 1 + z * 0.45 : 1;
      p.setXYZ(i, p.getX(i) * 0.3 * k, p.getY(i) * 0.56 * k, z * 0.85);
    }
    c.computeVertexNormals();
    const a = C('#ffffff'),
      b = C('#ffeccb'),
      d = C('#5a4a9a');
    pois.push(nu(peint(c, (x, y, z) => (abs(z - 0.18) < 0.1 ? d : y < -0.12 ? b : a))));
    const nag = (pts, col) => {
      const q = new T.BufferGeometry();
      q.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
      q.computeVertexNormals();
      return uni(q, col);
    };
    pois.push(
      nag([0, 0, -0.62, 0, 0.62, -1.42, 0, 0.1, -1.15, 0, 0, -0.62, 0, 0.1, -1.15, 0, -0.62, -1.42], '#ffffff'),
      nag([0, 0.45, 0.35, 0, 0.95, -0.35, 0, 0.35, -0.55, 0, -0.45, 0.2, 0, -0.35, -0.45, 0, -0.8, -0.3], '#d8c8ff'),
    );
    for (const s of [-1, 1]) pois.push(uni(place(new T.SphereGeometry(0.1, 6, 4), [s * 0.2, 0.12, 0.56]), '#241a3e'));
  }
  const mPois = enrichir(M('#ffffff', { vertexColors: true, side: T.DoubleSide, roughness: 0.5 }), 'poisson', {
    sommet: 'transformed.x+=sin(uT*7.+instanceMatrix[3].y*9.+transformed.z*2.2)*.16*smoothstep(.5,-1.3,transformed.z);',
    lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*.10;',
  });
  const bancs = [
    [-9, 9.6, -16, 13, 7, '#ff9a45', 0.18, 1],
    [11, 9.4, -28, 11, 8, '#ffd24a', -0.15, 0.9],
    [0, 8.6, -56, 17, 10, '#ff7a9a', 0.13, 1.25],
    [-22, 6, -30, 10, 8, '#7fd8ff', -0.16, 1],
    [22, 8.5, -6, 10, 7, '#c79aff', 0.17, 1.1],
    [-13, 9.2, 8, 12, 5, '#5fe0c0', -0.14, 0.85],
  ];
  const poissons = [];
  bancs.forEach(([x, y, z, n, r, c, v, e], b) => {
    for (let i = 0; i < n * 2.4 * dense; i++)
      poissons.push({
        b,
        x,
        y,
        z,
        r,
        v,
        ph: al(-0.55, 0.55) + b,
        dr: al(-1.3, 1.3),
        dy: al(-1, 1),
        e: al(0.24, 0.38) * e,
        c: mixe(C(c), C('#ffffff'), al(0, 0.25)),
        w: al(0, 6),
      });
  });
  const banc = ajoute(
      planter(
        mergeGeometries(pois),
        mPois,
        poissons.map(f => ({ p: [f.x, f.y, f.z], e: f.e, c: f.c })),
        false,
      ),
    ),
    d0 = new T.Object3D();
  const nager = t => {
    poissons.forEach((f, i) => {
      const a = f.ph + t * f.v,
        r = f.r + f.dr + sin(t * 0.3 + f.w) * 0.4,
        dir = Math.sign(f.v);
      d0.position.set(f.x + cos(a) * r, f.y + f.dy + sin(t * 0.7 + f.w) * 0.25 + sin(a * 2) * 0.6, f.z + sin(a) * r * 0.62);
      d0.rotation.set(0, Math.atan2(-sin(a) * r * dir, cos(a) * r * 0.62 * dir), 0);
      d0.scale.setScalar(f.e);
      d0.updateMatrix();
      banc.setMatrixAt(i, d0.matrix);
    });
    banc.instanceMatrix.needsUpdate = true;
  };
  // baleine aux sillons tendus comme des cordes
  const corps = new T.SphereGeometry(1, 56, 28);
  corps.rotateX(PI / 2);
  {
    const p = corps.attributes.position,
      bl = C('#4a6fc0'),
      bv = C('#7fa4e8'),
      ve = C('#fff0e2'),
      sil = C('#e8b8c8');
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i),
        q = z < 0 ? pow(1 + z, 0.75) * 0.9 + 0.1 : 1;
      p.setXYZ(i, x * 1.45 * q, y * (y < 0 ? 1.25 : 1.05) * q + max(0, -z) * 0.5, z * (z < 0 ? 5 : 2.9));
    }
    corps.computeVertexNormals();
    peint(corps, (x, y, z) => {
      const v = lisse(-0.1, -0.3, y - max(0, -z) * 0.12);
      return mixe(mixe(bl, bv, br(x + 9, z + 9)), abs(sin(Math.atan2(x, -y) * 11)) < 0.3 && z > -1.5 ? sil : ve, v);
    });
  }
  const nageoire = (pts, e) => {
      const s = new T.Shape(pts.map(a => new T.Vector2(...a)));
      const q = new T.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.08, bevelSegments: 2 });
      q.rotateX(-PI / 2);
      return q;
    },
    BA = [nu(corps)];
  BA.push(
    peindre(
      place(
        nageoire(
          [
            [0, 0],
            [1.1, 0.5],
            [2.2, 1.5],
            [1.5, 1.7],
            [0.4, 1.15],
            [0, 0.95],
            [-0.4, 1.15],
            [-1.5, 1.7],
            [-2.2, 1.5],
            [-1.1, 0.5],
          ],
          0.12,
        ),
        [0, 0.5, -4.6],
      ),
      '#3f62b0',
      '#5f86d4',
    ),
  );
  for (const s of [-1, 1]) {
    BA.push(
      peindre(
        place(
          nageoire(
            [
              [0, 0.5],
              [s * 1.2, 0.35],
              [s * 2.6, 1.4],
              [s * 2.2, 1.7],
              [s * 0.8, 1.3],
              [0, 1.2],
            ],
            0.12,
          ),
          [s * 1.1, -0.55, 1.9],
          [0, 0, -s * 0.35],
        ),
        '#3f62b0',
        '#6f94de',
      ),
    );
    BA.push(uni(place(new T.SphereGeometry(0.11, 10, 8), [s * 1.3, -0.05, 1.75]), '#1d1838'));
  }
  const baleine = new T.Mesh(
    mergeGeometries(
      BA.map(q => {
        q.deleteAttribute('uv');
        return q;
      }),
    ),
    enrichir(M('#ffffff', { vertexColors: true, roughness: 0.6 }), 'baleine', {
      brume: 0.72,
      sommet: 'transformed.y+=sin(uT*.9+transformed.z*.45)*.42*smoothstep(1.,-5.,transformed.z);',
    }),
  );
  baleine.frustumCulled = false;
  baleine.scale.setScalar(1.9);
  ajoute(baleine);
  const ME = [];
  {
    const cl = tour(
        [
          [0, 0.72],
          [0.3, 0.68],
          [0.62, 0.48],
          [0.82, 0.14],
          [0.86, -0.04],
          [0.74, -0.02],
          [0.5, 0.2],
          [0, 0.3],
        ],
        32,
      ),
      p = cl.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i));
      p.setY(i, p.getY(i) + (p.getY(i) < 0.1 ? 0.06 * cos(a * 8) : 0));
    }
    cl.computeVertexNormals();
    ME.push(peindre(cl, '#ff9ad0', '#fff4ff', 0.05));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 2 * PI,
        r = i % 2 ? 0.66 : 0.3,
        l = i % 2 ? 1.7 : 2.4;
      ME.push(
        peindre(
          tube(
            [V(cos(a) * r, 0, sin(a) * r), V(cos(a + 0.3) * r * 0.9, -l * 0.5, sin(a + 0.3) * r * 0.9), V(cos(a) * r * 0.7, -l, sin(a) * r * 0.7)],
            i % 2 ? 0.03 : 0.07,
            0.012,
            5,
            8,
          ),
          '#8f8aff',
          '#ffc4ec',
          0.05,
        ),
      );
    }
  }
  const uMed = { value: 1 },
    mMed = enrichir(M('#ffffff', { vertexColors: true, transparent: true, opacity: 0.86, side: T.DoubleSide }), 'meduse', {
      uniformes: { uMed },
      tetePixel: 'uniform float uMed;',
      brume: 0.6,
      lueur: 'totalEmissiveRadiance+=diffuseColor.rgb*uMed;',
      sommet:
        `{float d0=instanceMatrix[3].x*2.+instanceMatrix[3].z;float b0=sin(uT*1.5+d0);transformed.xz*=1.+.11*b0*smoothstep(.75,-.1,transformed.y);
      transformed.x+=sin(uT*1.1+d0+transformed.y*2.)*.12*min(0.,transformed.y);transformed.z+=cos(uT*.9+d0+transformed.y*2.4)*.1*min(0.,transformed.y);
      transformed.y+=.5*sin(uT*.45+d0)-.09*b0;}`,
    });
  const med = [];
  [
    [-17, 12, -34, 1.7],
    [15, 13, -40, 2],
    [-24, 15, -50, 2.4],
    [25, 12, -28, 1.8],
    [-13, 16, -62, 2.2],
    [22, 17, -64, 2.6],
    [-28, 10, -16, 1.6],
    [28, 14, -6, 1.8],
    [-20, 13, 4, 1.4],
    [12.5, 9.6, -19, 1],
    [-12, 9, -27, 0.95],
    [-36, 18, -66, 3],
  ].forEach(([x, y, z, e], i) =>
    med.push({ p: [x, y, z], r: [al(-0.2, 0.2), al(0, 6), al(-0.2, 0.2)], e, c: ['#ffb0dc', '#b8c4ff', '#ffd8a8', '#a8f4ec'][i % 4] }),
  );
  ajoute(planter(mergeGeometries(ME), mMed, med, false));
  {
    const n = floor(520 * dense),
      p = [],
      q = [],
      S = points(14, [-13, 13, -56, 14], (x, z) => libre(x, z, 0.5));
    for (let i = 0; i < n; i++) {
      const bulle = i % 3 === 0,
        s = S[i % S.length];
      p.push(...(bulle ? [s[0] + al(-0.4, 0.4), sol(...s), s[1] + al(-0.4, 0.4)] : [al(-22, 22), al(0, 14), al(-62, 24)]));
      q.push(al(0, 40), bulle ? al(0.05, 0.17) : al(0.03, 0.06), bulle ? 1 : 0);
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    G.setAttribute('q', new T.Float32BufferAttribute(q, 3));
    const uB = { ...U, uI: { value: 1 }, uK: { value: C('#ffffff') } };
    const o = new T.Points(
      G,
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: uB,
        vertexShader: `attribute vec3 q;varying float vA;varying float vB;uniform float uT,uR;uniform vec3 uC;void main(){vec3 p=position;vB=q.z;
      float k=fract(q.x*.31+uT*.055);if(q.z>.5){p.y+=k*17.;p.x+=sin(uT*1.3+q.x)*.35*k*3.;p.z+=cos(uT+q.x)*.3*k*2.;
      }else p+=vec3(sin(uT*.2+q.x),sin(uT*.27+q.x*2.),cos(uT*.23+q.x))*.8;
      vec4 m=modelViewMatrix*vec4(p,1.);vA=(q.z>.5?smoothstep(1.,.85,k):.35+.3*sin(uT+q.x*3.))*smoothstep(uR+2.,uR-1.,length(p.xz-uC.xz))*smoothstep(1.,4.,-m.z);
      gl_PointSize=min(90.,q.y*(1.+k*q.z)*1700./-m.z);gl_Position=projectionMatrix*m;}`,
        fragmentShader: `varying float vA,vB;uniform vec3 uK;uniform float uI;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;if(r>1.)discard;
      float a=vB>.5?smoothstep(.62,.88,r)*smoothstep(1.,.92,r)*.8+.12+smoothstep(.26,.12,length(p+vec2(.17,.17)))*.95:(1.-r)*.8;gl_FragColor=vec4(uK,a*vA*uI);
      \n#include <colorspace_fragment>\n}`,
      }),
    );
    o.frustumCulled = false;
    o.name = 'bulles';
    ajoute(o);
  }
  const uBulles = g.getObjectByName('bulles').material.uniforms;

  // ── Lumières et état
  const brouillard = new T.Fog(0x38b3c6, 20, 118);
  scene.fog = brouillard;
  const hemi = new T.HemisphereLight(0xffffff, 0x8877aa, 1.8),
    soleil = new T.DirectionalLight(0xffffff, 3),
    appoint = new T.DirectionalLight(0x9ab8ff, 0.8),
    ecart = V(-9, 17, 3);
  appoint.position.set(6, 7, 14);
  soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 60 });
  soleil.shadow.mapSize.set(2048, 2048);
  soleil.shadow.bias = -0.0006;
  soleil.shadow.normalBias = 0.06;
  soleil.target.position.set(0, 0, 4);
  const feux = LIEUX.zones.map(([x, z], i) => {
      const l = new T.PointLight(0xffb870, 0, 15, 1.5);
      l.position.set(x + (i % 2 ? 7.4 : -7.4), sol(x, z) + 2.4, z - 2.5);
      return l;
    }),
    coeur = new T.PointLight(0xffc0a0, 0, 60, 1.3);
  coeur.position.set(6, 17, -66);
  g.add(hemi, soleil, soleil.target, appoint, ...feux, coeur);
  const palette = cycle(PALETTES);
  let P = palette(13),
    vie = 1;
  const appliquer = () => {
    const l = (a, b) => a + (b - a) * vie,
      muet = c => eteindre(c, vie, 0.85),
      hz = eteindre(P.horizon, vie, 2.3);
    brouillard.color.copy(hz);
    brouillard.near = l(10, P.pres);
    brouillard.far = l(88, P.loinB);
    uCiel.uA.value.copy(hz);
    uCiel.uB.value.copy(muet(P.haut)).multiplyScalar(l(0.8, 1));
    uCiel.uD.value.copy(muet(P.zenith));
    uCiel.uL.value.copy(muet(P.eclat));
    uCiel.uF.value = l(0.35, 1);
    horizon.material.uniforms.uF.value.copy(hz);
    horizon.material.uniforms.uK.value.copy(muet(P.loin));
    hemi.color.copy(P.ciel);
    hemi.groundColor.copy(P.solR);
    hemi.intensity = P.hemi * l(1.3, 1);
    soleil.color.copy(P.soleil);
    soleil.intensity = P.forceSoleil * l(0.55, 1);
    appoint.intensity = P.appoint * l(0.8, 1);
    uCaus.value = P.caus * l(0.12, 1);
    uEclat.value.copy(P.eclat);
    mRideaux.uniforms.uK.value.copy(muet(P.eclat));
    mRideaux.uniforms.uI.value = P.rideaux * l(0.35, 1);
    mCordes.uniforms.uI.value = l(0.05, 0.42 + 0.12 * P.lampes);
    mCordes.uniforms.uK.value.copy(eteindre(C('#ffffff'), vie));
    mPerle.emissiveIntensity = l(0, 0.7 + P.lampes);
    uLampe.value = l(0, 0.12 + 0.22 * P.lampes);
    hLampes.material.uniforms.uI.value = 0.75 * P.lampes * lisse(0, 0.3, vie + 0.25);
    feux.forEach(f => {
      f.intensity = 13 * P.lampes * vie;
    });
    coeur.intensity = 60 * vie;
    uMed.value = l(0.05, 0.18 + 0.25 * P.lampes);
    uBulles.uI.value = l(0.25, 0.85);
    uBulles.uK.value.copy(muet(P.zenith));
  };
  const suivre = () => {
    soleil.position.copy(soleil.target.position).add(ecart);
  };
  const maj = (dt, t) => {
    U.uT.value = t;
    suivre();
    nager(t * (0.25 + 0.75 * vie));
    const a = t * 0.035 + 3.6;
    baleine.position.set(cos(a) * 38, 17 + sin(t * 0.2) * 1.5, -52 + sin(a) * 24);
    baleine.rotation.set(-0.06, Math.atan2(-sin(a) * 38, cos(a) * 24), 0.05, 'YXZ');
  };
  appliquer();
  maj(0, 0);
  return {
    g,
    nom: 'Néréide',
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
