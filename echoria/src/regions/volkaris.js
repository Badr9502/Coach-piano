// Volkaris : terrasses de basalte, rivières de lave et forteresses de cordes. Tout au fond, le volcan porte une citadelle en forme de guitare.
// La première moitié du fichier est une petite boîte à outils, aussi utilisée par solmara.js.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from '../formes.js';
import { U, al, semence, br, fbm, M, peint, nu, V, semer, ciel, imageRond } from '../decor.js';
const { sin, cos, PI, max, min, pow, abs, hypot, floor, round } = Math;

// ───────────────────────── Outils communs ─────────────────────────
// Ajoute du code à une matière « vivante » sans perdre le sien.
export function avec(m, cle, { uniforms = {}, vert = [], frag = [] }) {
  const f = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = s => {
    f(s); Object.assign(s.uniforms, uniforms);
    for (const [a, b] of vert) s.vertexShader = s.vertexShader.replace(a, `${a}\n${b}`);
    for (const [a, b] of frag) s.fragmentShader = s.fragmentShader.replace(a, `${a}\n${b}`);
  };
  m.customProgramCacheKey = () => k + cle; return m;
}
export const BRUIT = `float hz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1,0)),f.x),mix(hz(i+vec2(0,1)),hz(i+vec2(1,1)),f.x),f.y);}
float fz(vec2 p){return nz(p)*.55+nz(p*2.1+7.)*.29+nz(p*4.3+3.)*.16;}`;

// Heures du jour, brume, lumières et état muet ou réveillé.
const CLES = [[0, 'nuit'], [4.6, 'nuit'], [6, 'aube'], [8.5, 'jour'], [16.5, 'jour'], [19, 'soir'], [21.3, 'nuit'], [24, 'nuit']];
export class Ambiance {
  constructor(scene, g, teintes, cible = [0, 0]) {
    Object.assign(this, { scene, teintes, vie: { value: 1 }, lampe: { value: 1 }, nuage1: { value: new T.Color }, nuage2: { value: new T.Color }, h: 13 });
    this.ciel = ciel({}, this.vie); this.ciel.scale.setScalar(1.6); this.ciel.position.z = -20; this.ciel.renderOrder = -2; this.ciel.frustumCulled = false; g.add(this.ciel);
    this.brumeAvant = scene.fog; scene.fog = new T.Fog(0xffffff, 30, 200);
    this.hemi = new T.HemisphereLight(0xffffff, 0xffffff, 1); this.soleil = new T.DirectionalLight(0xffffff, 1); this.appoint = new T.DirectionalLight(0xffffff, 1);
    const k = this.soleil; k.castShadow = true; Object.assign(k.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 95 });
    k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .06; k.target.position.set(cible[0], 0, cible[1]);
    this.dir = V(-1, 2, 1); this.lampes = []; this.appoint.position.set(5, 8, 14); g.add(this.hemi, k, k.target, this.appoint);
  }
  heure(h) { this.h = ((h % 24) + 24) % 24; this.appliquer(); }
  etat(vie, rayon, x, z) {
    this.vie.value = vie; U.uC.value.set(x, 0, z);
    U.uR.value = min(rayon, 5 + vie * 130) + 500 * lisse(.85, 1, vie); // muet : seul le halo du joueur garde ses couleurs ; réveillé : tout l'horizon
    this.appliquer();
  }
  lire() {
    let i = 0; while (i < CLES.length - 2 && this.h >= CLES[i + 1][0]) i++;
    const [h0, a] = CLES[i], [h1, b] = CLES[i + 1], t = lisse(0, 1, (this.h - h0) / (h1 - h0)), A = this.teintes[a], B = this.teintes[b], o = {};
    for (const k in A) o[k] = Array.isArray(A[k]) ? A[k].map((v, j) => v + (B[k][j] - v) * t) : A[k] + (B[k] - A[k]) * t;
    if ((a === 'nuit') !== (b === 'nuit')) o.ra *= abs(2 * t - 1); // l'astre s'efface pendant le passage du soleil à la lune
    return o;
  }
  appliquer() {
    const o = this.lire(), v = this.vie.value, u = this.ciel.material.uniforms, l = (a, b) => a + (b - a) * v;
    for (const [k, c] of [['uA', 'a'], ['uB', 'b'], ['uD', 'd'], ['uE', 'e'], ['uN1', 'n1'], ['uN2', 'n2'], ['uCA', 'ca'], ['uAstre', 'astre']]) u[k].value.set(...o[c]);
    u.uRA.value = max(.001, o.ra); u.uEt.value = o.et; u.uNu.value = o.nu; this.nuage1.value.setRGB(...o.n1); this.nuage2.value.setRGB(...o.n2);
    const gris = (o.br[0] * .3 + o.br[1] * .59 + o.br[2] * .11) * .62, f = this.scene.fog; f.color.setRGB(l(gris * .42, o.br[0]), l(gris * .52, o.br[1]), l(gris * .74, o.br[2]));
    f.near = l(16, o.bp); f.far = l(150, o.bl);
    this.hemi.color.setRGB(...o.hc); this.hemi.groundColor.setRGB(...o.hs); this.hemi.intensity = l(1.45, 1) * o.hi;
    this.soleil.color.setRGB(...o.sc); this.soleil.intensity = l(.8, 1) * o.si; this.appoint.color.setRGB(...o.ac); this.appoint.intensity = o.ai;
    this.dir.set(...o.sd).normalize(); this.lampe.value = o.la * v; this.lampes.forEach(([p, i]) => { p.intensity = i * (.35 + .65 * o.la) * v; }); this.suivre();
  }
  suivre() { const k = this.soleil; k.position.copy(k.target.position).addScaledVector(this.dir, 45); }
  dispose() { this.scene.fog = this.brumeAvant ?? null; this.soleil.shadow.map?.dispose(); }
}

// Amas : beaucoup de formes peintes, fondues en un seul maillage.
export class Amas {
  L = [];
  // c : couleur, ou fonction (x,y,z,nx,ny,nz) → couleur ; ombre : assombrit vers le bas, en violet
  add(geo, c, p, r, e, vif = false) {
    const g = place(geo, p, r, e); g.computeBoundingBox(); const { min: a, max: b } = g.boundingBox, k = vif ? 1 : al(.92, 1.07), bas = C(0x9a7fc0), q = new T.Color;
    this.L.push(nu(peint(g, typeof c === 'function' ? c : (x, y) => { q.copy(c); if (!vif) q.multiplyScalar(k).lerp(new T.Color(q.r * bas.r, q.g * bas.g, q.b * bas.b),
      .55 * (b.y - a.y > 1e-3 ? lisse(a.y + (b.y - a.y) * .55, a.y, y) : 0)); return q; })));
    return this;
  }
  maille(g, m, ombre = true) { if (!this.L.length) return null; const o = new T.Mesh(mergeGeometries(this.L), m); o.castShadow = ombre; o.receiveShadow = true; g.add(o);
    return o; }
}
export const boite = (l, h, p, r = .06) => new RoundedBoxGeometry(l, h, p, 1, min(r, l * .45, h * .45, p * .45));
export const tour = (pts, n = 20) => new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), n);
export const tube = (pts, r, n = 20, k = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), n, r, k);
export const facettes = g => { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); return g; };
// Croche en relief, d'environ une unité de haut
export function noteGeo(double = false, ep = .14) {
  const tete = x => { const s = new T.Shape; s.absellipse(x, .14, .2, .14, 0, 2 * PI, false, .35); return s;
    }, tige = x => new T.Shape([[x, .15], [x + .07, .15], [x + .07, 1], [x, 1]].map(p => new T.Vector2(...p)));
  const S = [tete(0), tige(.12)];
  if (double) S.push(tete(.6), tige(.72), new T.Shape([[.12, .84], [.79, .96], [.79, 1.12], [.12, 1]].map(p => new T.Vector2(...p))));
  else { const c = new T.Shape; c.moveTo(.12, 1); c.quadraticCurveTo(.24, .78, .46, .7); c.quadraticCurveTo(.54, .55, .42, .38); c.quadraticCurveTo(.46, .62, .12, .74);
    S.push(c); }
  return new T.ExtrudeGeometry(S, { depth: ep, bevelEnabled: false, curveSegments: 7 });
}
// Dessine une note sur un canevas ; s = hauteur
export function dessinerNote(x, px, py, s, double = false) {
  const tete = X => { x.beginPath(); x.ellipse(X, py, s * .2, s * .14, -.35, 0, 7); x.fill(); }; tete(px); x.fillRect(px + s * .12, py - s * .85, s * .07, s * .85);
  if (double) { tete(px + s * .6); x.fillRect(px + s * .72, py - s * .97, s * .07, s * .97); x.beginPath(); x.moveTo(px + s * .12, py - s * .85);
    x.lineTo(px + s * .79, py - s * .97); x.lineTo(px + s * .79, py - s * .8); x.lineTo(px + s * .12, py - s * .68); x.fill(); }
  else { x.beginPath(); x.moveTo(px + s * .12, py - s * .85); x.quadraticCurveTo(px + s * .25, py - s * .62, px + s * .48, py - s * .55);
    x.quadraticCurveTo(px + s * .52, py - s * .36, px + s * .4, py - s * .24); x.quadraticCurveTo(px + s * .42, py - s * .45, px + s * .12, py - s * .58); x.fill(); }
}
// Bannières, tapis, toiles, médaillons : des nappes texturées par un atlas d'une rangée de n cases
export class Toiles {
  P = []; Q = []; S = []; K = []; I = [];
  constructor(n) { this.n = n; }
  pan(f, col, { K = 8, N = 10, sp = () => 0, c = C(0xffffff), v0 = 0, v1 = 1 } = {}) {
    const d = this.P.length / 3;
    for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const u = k / K, v = i / N; this.P.push(...f(u, v));
      this.Q.push((col + .01 + u * .98) / this.n, 1 - (v0 + (v1 - v0) * v)); this.S.push(sp(u, v)); this.K.push(c.r, c.g, c.b); }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = d + i * (K + 1) + k, b = a + K + 1; this.I.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  // médaillon ou tapis posé au sol
  plat(x, y, z, l, p, ry, col, o) { this.pan((u, v) => { const a = (u - .5) * l, b = (v - .5) * p; return [x + a * cos(ry) + b * sin(ry), y, z - a * sin(ry) + b * cos(ry)];
    }, col, { K: 2, N: 2, ...o }); }
  maille(g, canevas, { ombre = true, transparent = false } = {}) {
    const q = new T.BufferGeometry, F = (n, a, t) => q.setAttribute(n, new T.Float32BufferAttribute(a, t)); F('position', this.P, 3); F('uv', this.Q, 2); F('sp', this.S, 1);
      F('color', this.K, 3); q.setIndex(this.I); q.computeVertexNormals();
    const t = new T.CanvasTexture(canevas); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
    const m = avec(M(0xffffff, { map: t, vertexColors: true, side: T.DoubleSide, roughness: 1, transparent, depthWrite: !transparent, polygonOffset: transparent,
      polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 'toile',
      { vert: [['#include <common>', 'attribute float sp;'], ['#include <begin_vertex>',
        'transformed+=sp*vec3(sin(uT*1.9+position.y*1.3+position.x)*.12,sin(uT*1.4+position.x*1.7)*.05,cos(uT*1.6+position.x*1.1+position.y*1.2)*.24);']] });
    const o = new T.Mesh(q, m); o.castShadow = ombre; o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o;
  }
}
export function atlas(n, t, f, h = t) { const c = document.createElement('canvas'); c.width = n * t; c.height = h; const x = c.getContext('2d'); for (let i = 0; i < n;
  i++) { x.save(); x.beginPath(); x.rect(i * t, 0, t, h); x.clip(); x.translate(i * t, 0); f(x, i, t, h); x.restore(); } return c; }

// Liquide en aplats animés : lave, eau, cascade ou sable. Quatre couleurs du creux à la crête ; fige : couleurs muettes (fond, fissure).
export function liquide({ c, fige, ech = [1, 1], vit = .2, eclat = 1, bord = false, seuils = [.36, .48, .6], alpha = 1, bas = false, brume = true }) {
  const v = h => { const k = C(h); return new T.Vector3(k.r, k.g, k.b); };
  return new T.ShaderMaterial({
    side: T.DoubleSide, fog: brume, transparent: alpha < 1 || bas, depthWrite: alpha === 1 && !bas,
    uniforms: { ...(brume ? T.UniformsUtils.clone(T.UniformsLib.fog) : {}), ...U, c0: { value: v(c[0]) }, c1: { value: v(c[1]) }, c2: { value: v(c[2]) }, c3: { value: v(c[3]) },
      f0: { value: v(fige[0]) }, f1: { value: v(fige[1]) },
      ech: { value: new T.Vector2(...ech) }, vit: { value: vit }, ec: { value: eclat }, se: { value: new T.Vector3(...seuils) }, al: { value: alpha } },
    vertexShader: `varying vec2 vU;varying vec3 vQ;\n#include <fog_pars_vertex>\nvoid main(){vU=uv;vec4 q=modelMatrix*vec4(position,1.);vQ=q.xyz;vec4 mvPosition=viewMatrix*q;
      gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
    fragmentShader: `varying vec2 vU;varying vec3 vQ;uniform vec3 c0,c1,c2,c3,f0,f1,uC,se;uniform vec2 ech;uniform float vit,ec,uT,uR,al;${BRUIT}\n#include <fog_pars_fragment>
    void main(){vec2 p=vU*ech;float n=fz(p+vec2(fz(p*.7+3.)*1.3,-uT*vit));float a=fwidth(n)*.8+.008;
    ${bord ? 'float b=min(vU.x,1.-vU.x);n=mix(n+.22,n,smoothstep(.02,.2,b));' : ''}
    vec3 k=mix(c0,c1,smoothstep(se.x-a,se.x+a,n));k=mix(k,c2,smoothstep(se.y-a,se.y+a,n));k=mix(k,c3,smoothstep(se.z-a,se.z+a,n));k*=ec;
    float fi=fz(p*.9+11.);vec3 m=mix(f0,f1,smoothstep(.045,.01,abs(fi-.5))*.8+.25*smoothstep(.5,.7,fi));
    float g=smoothstep(-1.3,1.3,length(vQ.xz-uC.xz)-uR);gl_FragColor=vec4(mix(k,m,g),al${bas ? '*smoothstep(1.,.72,vU.y)*mix(1.,.35,g)' : ''});
    #include <fog_fragment>
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
}
// Ruban de liquide le long d'une courbe : [x,y,z] ; lat fixe la direction de la largeur
export function coulee(pts, l0, l1, { N = 40, K = 4, lat = null, bombe = 0 } = {}) {
  const c = new T.CatmullRomCurve3(pts.map(p => V(...p))), P = [], Q = [], I = [], L = c.getLength(), h = V(0, 1, 0);
  for (let i = 0; i <= N; i++) { const t = i / N, p = c.getPointAt(t), s = lat ? V(...lat) : V(0, 0, 0).crossVectors(c.getTangentAt(t), h).normalize(), w = l0 + (l1 - l0) * t;
    for (let k = 0; k <= K; k++) { const u = k / K; P.push(p.x + s.x * (u - .5) * w, p.y + s.y * (u - .5) * w + bombe * sin(u * PI), p.z + s.z * (u - .5) * w);
    Q.push(u, t * L / 6); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(Q, 2)); g.setIndex(I);
    g.computeVertexNormals(); return g;
}
// Grands cumulus peints, sur des panneaux lointains. L : [x, y, z, largeur, modèle 0..3, inversé]
let texNuages = null;
export function cumulus(L, amb, teinte = [1, 1, 1]) {
  texNuages ??= (() => {
    semence(91); const W = 640, H = 340, c = atlas(4, W, (x, i) => {
      const n = 105, B = []; for (let k = 0; k < n; k++) { const u = al(-1, 1), haut = pow(1 - u * u, .7) * (.62 + .38 * sin(u * (4 + i) + i * 2.1) * sin(u * 9 + i)),
        v = pow(al(), .8) * haut; B.push([W / 2 + u * W * .38, H * .8 - v * H * .6, (30 + 62 * (1 - abs(u)) * (1 - v * .5)) * al(.6, 1.1), v]); }
      B.sort((a, b) => a[1] - b[1]); // du haut (derrière) vers le bas (devant)
      for (const [X, Y, r, v] of B) { const g = x.createRadialGradient(X - r * .35, Y - r * .45, r * .1, X, Y, r), l = 95 + 160 * min(1, v * 1.3 + .12), f = q => {
        const w = max(0, min(255, l * q)) | 0; return `rgb(${w},${w},${w})`; };
        const z = q => { const w = max(0, min(255, l * q)) | 0; return `rgba(${w},${w},${w},0)`; }; g.addColorStop(0, f(1.1)); g.addColorStop(.6, f(1));
          g.addColorStop(.84, f(.95)); g.addColorStop(1, z(.93)); x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }
      const d = x.createLinearGradient(0, H * .7, 0, H * .97); d.addColorStop(0, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(0,0,0,1)');
        x.globalCompositeOperation = 'destination-out'; x.fillStyle = d; x.fillRect(0, 0, W, H);
    }, H); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t;
  })();
  const G = L.map(([x, y, z, l, m, inv]) => { const g = new T.PlaneGeometry(l * (inv ? -1 : 1), l * .53), q = g.attributes.uv; for (let i = 0; i < q.count;
    i++) q.setX(i, (m + .004 + q.getX(i) * .992) / 4); return place(g, [x, y, z], [0, Math.atan2(-x, -20 - z) + PI * 0, 0]); });
  const o = new T.Mesh(mergeGeometries(G), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: texNuages }, l: amb.nuage1,
    o: amb.nuage2, v: amb.vie, te: { value: new T.Vector3(...teinte) }, uT: U.uT },
    vertexShader: 'varying vec2 q;uniform float uT;void main(){q=uv;vec3 p=position;p.x+=sin(uT*.02+p.z)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader: `varying vec2 q;uniform sampler2D t;uniform vec3 l,o,te;uniform float v;void main(){vec4 k=texture2D(t,q);float s=k.r;
      vec3 c=mix(o,l*te,smoothstep(.38,.8,s)*.75+smoothstep(.72,.95,s)*.25);
    float g=dot(c,vec3(.3,.59,.11));c=mix(g*vec3(.42,.52,.74)*.62,c,v);gl_FragColor=vec4(c,k.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); o.renderOrder = -1; o.frustumCulled = false; return o;
}
// Vapeurs, fumées, poussières ou étincelles : des points qui montent. S : [x, y, z, étalement, hauteur, taille]
export function volutes(S, parSource, { couleur = [1, 1, 1], alpha = .2, vitesse = .12, etincelle = false, amb, derive = 1, toujours = 0 }) {
  const P = [], D = [], E = []; for (const [x, y, z, r, h, t] of S) for (let i = 0; i < parSource; i++) { const a = al(0, 2 * PI), d = r * Math.sqrt(al());
    P.push(x + cos(a) * d, y, z + sin(a) * d); D.push(al(), al(), h, t * al(.7, 1.3)); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('d', new T.Float32BufferAttribute(D, 4));
  const o = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: etincelle ? T.AdditiveBlending : T.NormalBlending,
    uniforms: { ...U, m: { value: imageRond(etincelle ? [[0, 1], [.16, .9], [.34, .2], [1, 0]] : [[0, .9], [.45, .55], [.8, .15], [1, 0]]) }, c: {
      value: new T.Vector3(...couleur) }, A: { value: alpha }, vi: { value: vitesse }, v: amb.vie, de: { value: derive }, to: { value: toujours } },
    vertexShader: `attribute vec4 d;varying float a;uniform float uT,vi,v,de,to;void main(){float k=fract(d.x+uT*vi*(.6+.8*d.y));vec3 q=position;q.y+=k*d.z;
      q.x+=de*(sin(uT*.6+d.x*40.+k*5.)*.5+k*k*d.z*.22);q.z+=de*cos(uT*.5+d.y*40.+k*4.)*.4;
      a=smoothstep(0.,.18,k)*smoothstep(1.,.45,k)*mix(to,1.,v)${etincelle ? '*(.4+.6*pow(.5+.5*sin(uT*5.+d.y*60.),2.))' : ''};vec4 m=modelViewMatrix*vec4(q,1.);
      gl_PointSize=min(420.,d.w*(${etincelle ? '1.' : '.45+k'})*900./-m.z);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform sampler2D m;uniform vec3 c;uniform float A,v;varying float a;void main(){vec3 k=mix(vec3(dot(c,vec3(.3,.59,.11)))*vec3(.35,.42,.6),c,v);
      gl_FragColor=vec4(k,texture2D(m,gl_PointCoord).a*a*A);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` })); o.frustumCulled = false; o.renderOrder = 3; return o;
}
// Vol d'oiseaux en boucle : L : [x, y, z, rayon, taille, vitesse]
export function oiseaux(L, amb, couleur) {
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, .5, 0, 0, -.35, 1.15, 0, -.1, 0, 0, -.35, 0, 0, .5, -1.15, 0, -.1, .1, 0, -.3,
    -.1, 0, -.3, 0, 0, -.75], 3));
  const m = new T.InstancedMesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uT: U.uT, c: { value: new T.Vector3(...couleur) }, v: amb.vie }, transparent: true,
    vertexShader: 'attribute vec4 b;attribute vec2 s;uniform float uT;void main(){float a=b.w*6.28+uT*s.y;vec3 p=position*s.x;p.y+=abs(position.x)*s.x*(.25+.55*sin(uT*7.*(.7+b.w*.5)+b.w*50.));float r=b.x;vec3 q=vec3(sin(a)*r,b.y+sin(uT*.6+b.w*30.)*.8,cos(a)*r);float t=a+1.57;q.x+=cos(t)*p.x+sin(t)*p.z;q.z+=-sin(t)*p.x+cos(t)*p.z;q.y+=p.y;q.z+=b.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}',
    fragmentShader: 'uniform vec3 c;uniform float v;void main(){gl_FragColor=vec4(c,smoothstep(.3,.8,v));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }),
      L.length);
  g.setAttribute('b', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(([r, y, z, p]) => [r, y, z, p])), 4));
    g.setAttribute('s', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(q => [q[4], q[5]])), 2)); m.frustumCulled = false; return m;
}
// Copies d'une même forme. L : [x, y, z, ry, échelle (nombre ou [x,y,z]), couleur]
export function copies(g, geo, m, L, ombre = true) {
  const o = new T.InstancedMesh(geo, m, L.length), d = new T.Object3D; L.forEach(([x, y, z, ry = 0, e = 1, c], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0);
    Array.isArray(e) ? d.scale.set(...e) : d.scale.setScalar(e); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (c) o.setColorAt(i, c); });
  o.castShadow = ombre; o.receiveShadow = true; o.frustumCulled = false; g.add(o); return o;
}
// Terrain : grille serrée près du chemin, large au loin
export function terrain(relief, peindre, { l = 70, avant = 42, fond = -64, loin = -130, pas = .45, K = 150 } = {}) {
  const X = [], Z = [], P = [], I = []; for (let k = 0; k <= K; k++) { const s = k / K * 2 - 1; X.push(s * (.3 + .7 * s * s) * l); }
  for (let z = avant; z > fond; z -= pas) Z.push(z); for (let i = 0; i <= 34; i++) Z.push(fond + (loin - fond) * pow(i / 34, 1.4));
  for (const z of Z) for (const x of X) P.push(x, relief(x, z), z);
  for (let i = 0; i < Z.length - 1; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return peint(g, peindre);
}
// Matière dont les couleurs s'éclairent quand les lampes s'allument
export const lueur = (amb, force = 1.6) => avec(M(0xffffff, { vertexColors: true, roughness: .5, side: T.DoubleSide }), 'lueur', { uniforms: { uL: amb.lampe },
  frag: [['#include <common>', 'uniform float uL;'], ['#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor.rgb*(.12+uL)*${force.toFixed(2)};`]] });
export function pousser(x, z, r, ronds) { for (let n = 0; n < 2; n++) for (const [a, b, q] of ronds) { const dx = x - a, dz = z - b, d = hypot(dx, dz), m = q + r;
  if (d < m) { const k = d > 1e-4 ? m / d : 0; x = k ? a + dx * k : a + m; z = b + dz * k; } } return [x, z]; }
export function liberer(g) { g.traverse(o => { o.geometry?.dispose(); if (o.material) { for (const k of ['map', 'emissiveMap']) o.material[k]?.dispose(); o.material.dispose();
  } o.dispose?.(); }); g.removeFromParent(); }

// ───────────────────────── Volkaris ─────────────────────────
const TEINTES = {
  aube: { a: [1.1, .5, .34], b: [.78, .4, .5], d: [.3, .29, .62], e: [.16, .2, .5], n1: [1.25, .62, .48], n2: [.5, .24, .42], ca: [1.5, 1.1, .7], astre: [.42, .07, -1], ra: .06,
    et: .1, nu: .8, br: [.62, .3, .36], bp: 70, bl: 420,
    hc: [.72, .62, .95], hs: [.5, .26, .34], hi: 1.25, sc: [1, .66, .44], si: 2.8, sd: [12, 9, 5], ac: [.6, .55, 1], ai: .8, la: .75 },
  jour: { a: [1.05, .82, .68], b: [.62, .72, .92], d: [.2, .44, .86], e: [.07, .22, .62], n1: [1.4, 1.02, .86], n2: [.8, .4, .42], ca: [1.6, 1.4, 1], astre: [-.8, .8, -.6],
    ra: .06, et: 0, nu: .75, br: [.62, .55, .7], bp: 80, bl: 480,
    hc: [.72, .76, 1], hs: [.58, .36, .38], hi: 1.45, sc: [1, .88, .7], si: 3.1, sd: [-10, 15, 7], ac: [.75, .7, 1], ai: .5, la: .3 },
  soir: { a: [1.25, .4, .16], b: [.82, .2, .2], d: [.34, .1, .28], e: [.08, .06, .28], n1: [1.3, .42, .22], n2: [.4, .11, .24], ca: [1.6, .95, .45], astre: [-.36, .075, -1],
    ra: .08, et: .4, nu: .6, br: [.72, .25, .25], bp: 55, bl: 350,
    hc: [.7, .5, .9], hs: [.52, .26, .3], hi: 1.7, sc: [1, .58, .34], si: 3.3, sd: [-13, 10, 1], ac: [.6, .5, 1], ai: .9, la: 1 },
  nuit: { a: [.3, .08, .13], b: [.1, .055, .2], d: [.03, .035, .16], e: [.01, .015, .085], n1: [.26, .13, .25], n2: [.07, .04, .13], ca: [1.2, 1.05, .9], astre: [-.3, .2, -1],
    ra: .055, et: 1, nu: .7, br: [.1, .045, .13], bp: 55, bl: 340,
    hc: [.36, .4, .95], hs: [.4, .15, .24], hi: 1.05, sc: [.55, .62, 1], si: 1.35, sd: [-9, 14, 2], ac: [.45, .42, 1], ai: .45, la: 1.1 },
};
const LAVE = { c: [0x86183a, 0xd62d22, 0xf9641c, 0xffc23c], fige: [0x0b0e18, 0x2f3a55] };
const RIVIERES = [{ z: -5.5, l: 1.35, x: .2 }, { z: -38.3, l: 1.3, x: 0 }], PONT = 1.75; // demi-largeur du tablier
const LIEUX = { depart: [0, 14], zones: [[-.4, 3.6], [.4, -14.5], [-.4, -29.5]], enigme: [8.4, -22.2], echo: [-7.6, -8.5], instrument: [8, -35.6], pnj: [[5.2, 11.6], [-8.6,
  -21.8]], boss: [0, -49.1] };
const niveau = z => .5 * lisse(-4.4, -6.6, z) + .9 * lisse(-21, -22.9, z) + .6 * lisse(-37.2, -39.4, z);
const bordG = z => -13.1 + .7 * sin(z * .31 + 2), bordD = z => 12.6 + .7 * sin(z * .37 + .5);
const ecartRiviere = (R, x, z) => abs(z - R.z - .8 * sin(x * .33) * lisse(3.5, 9, abs(x)));
const chemin = z => .5 * sin(z * .21) + .7 * sin(z * .11 + 1);
const SOURCES = [[11.2, 8.6, 1.9], [-10.8, -25.6, 1.5]]; // sources chaudes : x, z, rayon
function relief(x, z, lits = true) {
  let h = niveau(z); const d = max(bordG(z) - x, x - bordD(z)), a = lisse(0, 9, d);
  if (x > 0) h += a * (.6 + fbm(x * .09, z * .09) * 2.6); else { h += (-2.7 - h) * lisse(-.3, 1.6, d) * lisse(26, 20, z); h += lisse(17, 27, d) * (3 + fbm(x * .1, z * .1) * 6); }
  h += (fbm(x * .5, z * .5) - .5) * .35 * lisse(-3, 3, d);
  if (lits) for (const R of RIVIERES) h -= 2.2 * lisse(R.l + .5, R.l - .3, ecartRiviere(R, x, z)) * lisse(17, 15.5, x);
  for (const [a, b, r] of SOURCES) h -= .5 * lisse(r + .1, r - .5, hypot(x - a, z - b));
  return h - lisse(-62, -80, z) * 5;
}
const hauteurPont = (R, z) => { const t = max(-1, min(1, (z - R.z) / (R.l + .45)));
  return niveau(R.z + R.l + .7) * (.5 + .5 * t) + niveau(R.z - R.l - .7) * (.5 - .5 * t) + .32 * (1 - t * t) + .04; };
function sol(x, z) { for (const R of RIVIERES) if (abs(z - R.z) < R.l + .45 && abs(x - R.x) < PONT + .1) return hauteurPont(R, z); return relief(x, z, false); }

export function creer(scene, { dense = 1 } = {}) {
  const g = new T.Group, S = scene; S.add(g); semence(23); const amb = new Ambiance(S, g, TEINTES, [0, 2]), ronds = [];
  const pierre = new Amas, feu = new Amas, metal = new Amas, B = new Toiles(4), D = new Toiles(2);
  const ROCHE = C(0x876a8c), ROCHE2 = C(0xa98074), CREME = C(0xe8cfa8), BOIS = C(0x7a4638), BOIS2 = C(0xa8623f), ROUGE = C(0xbf3a2f), OR = C(0xf0b443), ENCRE = C(0x4b3a5c),
    LAMPE = C(0xffa53a);

  // Sol : pavage hexagonal de basalte, cendre rose sur le chemin, mousse jaune
  const c0 = C(0x6d5273), c1 = C(0x8d6474), cc = C(0xc08f7c), mo = C(0xa8962e), mo2 = C(0x74833a), ch = C(0xff6a2c), nr = C(0x55395f);
  const solMat = avec(M(0xffffff, { vertexColors: true, roughness: 1 }), 'solV', { frag: [['#include <common>', `${BRUIT}
    vec4 hexa(vec2 p){const vec2 s=vec2(1.,1.7320508);vec4 c=floor(vec4(p,p-vec2(.5,.8660254))/s.xyxy)+.5;vec4 h=vec4(p-c.xy*s,p-(c.zw+.5)*s);
      return dot(h.xy,h.xy)<dot(h.zw,h.zw)?vec4(h.xy,c.xy):vec4(h.zw,c.zw+.5);}`],
  ['#include <color_fragment>',
    `{vec2 p=vQ.xz*.78+(nz(vQ.xz*1.7)-.5)*.08;vec4 x=hexa(p);vec2 q=abs(x.xy);float e=.5-max(dot(q,vec2(.5,.8660254)),q.x);float fw=fwidth(p.x)+.012;
      float k=smoothstep(.02,.035+fw,e);float t=hz(floor(x.zw*2.+.1));
    float f=smoothstep(.3,.62,fz(vQ.xz*.33+5.))*.75+.25;f*=smoothstep(.16,.03,fw);diffuseColor.rgb*=mix(1.,mix(.62,.9+.22*t,k),f);
      diffuseColor.rgb*=.93+.14*smoothstep(.42,.5,fz(vQ.xz*.8));}`]] });
  const solM = new T.Mesh(terrain(relief, (x, y, z, nx, ny) => {
    const k = fbm(x * .3, z * .3), d = abs(x - chemin(z)), n = niveau(z), q = mixe(c0, c1, k * 1.3);
      q.lerp(mixe(mo2, mo, br(x * .7, z * .7)), .85 * lisse(.5, .64, fbm(x * .22 + 30, z * .22)) * lisse(2, 4.5, d) * lisse(bordD(z) + 1, bordD(z) - 1, x));
    q.lerp(cc, .85 * lisse(2.7, 1.5, d + br(x * 1.4, z * 1.4) * 1.1) * lisse(-60, -56, z)); if (y < n - .25) q.lerp(nr, .8);
      if (ny > .3 && y < n + .4) q.lerp(ch, .6 * lisse(n - .02, n - .5, y) * lisse(-1.7, -.4, y)); return q;
  }), solMat); solM.receiveShadow = true; g.add(solM);

  // Lave : le lac et la première rivière, puis la seconde rivière et les chutes
  const lac = new T.PlaneGeometry(80, 100); lac.rotateX(-PI / 2); lac.translate(-23, -.38, -14); { const p = lac.attributes.position, u = lac.attributes.uv; for (let i = 0;
    i < p.count; i++) u.setXY(i, p.getX(i) * .2, p.getZ(i) * .2); }
  g.add(new T.Mesh(lac, liquide({ ...LAVE, ech: [1.5, 1.2], vit: .1, eclat: 1.1, seuils: [.38, .51, .66] })));
  const F = [coulee([[17, 1.36, -38.9], [8, 1.34, -38.1], [0, 1.3, -38.3], [-8, 1.26, -38.7], [-13, 1.2, -38.0], [-14.4, .5, -37.8], [-14.9, -.5, -37.8]], 3.4, 3.4, { N: 50,
    lat: [0, 0, 1] }),
    coulee([[24, 8.5, -7.2], [19, 8.2, -7], [17.2, 7, -6.7], [16.6, 3, -6.5], [16.2, -.7, -6.4]], 2.6, 2.6, { lat: [0, 0, 1] }), coulee([[24, 8, -39.4], [19, 7.6, -39.2], [17.6,
      6.4, -39], [17, 3, -38.9], [16.4, 1.2, -38.9]], 2.4, 2.6, { lat: [0, 0, 1] }),
    coulee([[-46, 13, -30], [-37.5, 12.6, -29], [-35, 11, -28.6], [-34, 5, -28.2], [-33, -.9, -28]], 5, 6.5, { lat: [.25, 0, 1] }), coulee([[-44, 11, -52], [-33, 10.6, -50],
      [-30.5, 9, -49.4], [-29.6, 4, -49], [-29, -.9, -48.8]], 4, 5, { lat: [.4, 0, 1] })];
  g.add(new T.Mesh(mergeGeometries(F), liquide({ ...LAVE, ech: [2.2, 2.2], vit: .45, eclat: 1.15, bord: true, seuils: [.38, .54, .7] })));

  // Orgues basaltiques, en terrasses autour de la zone de jeu
  const geoOrgue = facettes(new T.LatheGeometry([[0, 0], [.44, 0], [.5, -.02], [.5, -1]].map(p => new T.Vector2(...p)).reverse(), 6));
    peint(geoOrgue, (x, y, z, nx, ny) => ny > .5 ? C(0xffffff) : C(0xb79dbd)); geoOrgue.deleteAttribute('uv');
  const matOrgue = avec(M(0xffffff, { vertexColors: true, roughness: .95 }), 'orgue', { frag: [['#include <common>', BRUIT], ['#include <color_fragment>',
    `{float i=hz(floor(vQ.xz*1.1));float j=abs(fract(vQ.y*.62+i*3.)-.5);diffuseColor.rgb*=mix(1.,.8,smoothstep(.035,.0,j)*step(vH,-.001));
    diffuseColor.rgb*=mix(vec3(.72,.62,.86),vec3(1.),smoothstep(-1.5,3.5,vQ.y));}`]] });
  const orgues = [], T0 = C(0x7a5f88), T1 = C(0xa57482), T2 = C(0xa3943c), libre = (x, z, r) => ronds.every(([a, b, q]) => hypot(x - a, z - b) > q + r) && [...LIEUX.zones,
    LIEUX.enigme, LIEUX.echo, LIEUX.instrument, ...LIEUX.pnj].every(([a, b]) => hypot(x - a, z - b) > 2.4);
  // grands ouvrages : on réserve leur place avant de semer les colonnes
  const TOURS = [[16.6, -24, 2.3, 9.5, 1], [-17.5, -17.5, 2.2, 8.5, 0], [17.6, -49, 2.7, 11, 1], [-18, -44.5, 2.7, 11.5, 1], [19.5, 4, 2.2, 8, 0], [-23, 6, 2.4, 9.5, 0], [-27,
    -34, 3, 14, 1], [28, -33, 3, 15, 0]];
  const FORGE = [12.4, -14.2], reserve = (x, z) => TOURS.some(([a, b, r]) => hypot(x - a, z - b) < r + .9) || (x < 19 && abs(z - FORGE[1]) < 3.9) || SOURCES.some(([a, b,
    r]) => hypot(x - a, z - b) < r + .9) || (abs(z + 60.5) < 2.6 && abs(x) < 21) || (abs(x) > 9 && abs(x) < 16 && z < -50.5);
  const colonne = (x, z, h, e, t) => { const y = relief(x, z); orgues.push([x, y + h, z, al(0, .12), [e * 1.13, h + 3, e * 1.13], mixe(mixe(T0, T1, t), T2, lisse(.56, .66,
    fbm(x * .3 + 9, z * .3)) * .5).multiplyScalar(al(.86, 1.1))]); };
  for (let pas = .98, j = 0; j < 118; j++) for (let i = -40; i < 41; i++) {
    const x = (i + (j % 2) * .5) * pas, z = 24 - j * pas * .866, d = max(bordG(z) - x, x - bordD(z)); if (d < .1 || abs(x) > 31 || reserve(x, z)) continue;
    if (RIVIERES.some(R => ecartRiviere(R, x, z) < R.l + .4 && x < 18)) continue; if (x > 16 && RIVIERES.some(R => abs(z - R.z + 1) < 1.9)) continue;
    const n = fbm(x * .16 + 3, z * .16), q = v => round(v / .42) * .42;
    if (x > 0) { const h = q(d * .16 + lisse(1, 12, d) * n * 7.5 * lisse(22, 8, z) + br(x * .9, z * .9) * .9); colonne(x, z, h, pas, n); }
    else if (d < 1.5) colonne(x, z, niveau(z) - relief(x, z) - .1 - d * .3 + br(x * .8, z * .8) * .3, pas, n);
    else { const m = fbm(x * .2 + 40, z * .2); if (m > .6 || d > 15) colonne(x, z, 2.4 + q(max(0, m - .6) * 26 + max(0, d - 15) * .5), pas, n); }
  }
  for (let i = 0; i < 620; i++) { const s = i % 2 ? 1 : -1, x = s * al(30, 58), z = al(-92, 24);
    if (reserve(x, z) || F.length && s < 0 && (abs(z + 29) < 4 || abs(z + 50) < 3.5) && x > -48) continue; const n = fbm(x * .1, z * .1);
    colonne(x, z, 2 + n * 15 + (s < 0 ? 3 : 0), al(2.2, 3.1), n); }
  // rive des rivières : petites marches hexagonales
  for (const R of RIVIERES) for (let x = -12.5; x < 13; x += .62) for (const s of [-1, 1]) { if (abs(x - R.x) < PONT + .35) continue;
    const z = R.z + .8 * sin(x * .33) * lisse(3.5, 9, abs(x)) + s * (R.l + .18 + al(0, .1));
    orgues.push([x, niveau(z) + al(-.12, .04) + (s < 0 ? al(0, .2) : 0), z, al(0, 1), [.86, 2.6, .86], mixe(T0, T1, al()).multiplyScalar(al(.9, 1.1))]); }
  copies(g, geoOrgue, matOrgue, orgues);

  // Ouvrages : tours crénelées, amplis géants, murailles
  const creneaux = (A, x, y, z, r, n, c, e = .5) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI;
    A.add(boite(e * 1.3, e * 1.5, e), c, [x + sin(a) * r, y + e * .6, z + cos(a) * r], [0, a, 0]); } };
  const ampli = (x, y, z, ry, l, h, p, hp = 2) => { // caisse, façade de toile, haut-parleurs, boutons
    const R = (a, b, c) => [x + a * cos(ry) + c * sin(ry), y + b, z - a * sin(ry) + c * cos(ry)];
    pierre.add(boite(l, h, p, .18), C(0x6d4a6e), R(0, h / 2, 0), [0, ry, 0]); pierre.add(boite(l * .9, h * .72, .12, .05), C(0xd9a45c), R(0, h * .41, p / 2 + .02), [0, ry, 0]);
      metal.add(boite(l * .9, h * .13, .16, .04), OR, R(0, h * .87, p / 2 + .02), [0, ry, 0]);
    for (const s of [-1, 1]) for (const k of [0, 1]) metal.add(new T.SphereGeometry(.13 * l * .5, 8, 6), OR, R(s * l * .48, k * h * .96 + h * .02, p * .47));
    for (let i = 0; i < 5; i++) feu.add(new T.SphereGeometry(l * .028, 8, 6), i % 2 ? C(0xff5a3a) : LAMPE, R((i - 2) * l * .16, h * .87, p / 2 + .14), [0, 0, 0], 1, true);
    const n = hp === 1 ? [[0, .41, .32]] : [[-.23, .41, .2], [.23, .41, .2]];
    for (const [a, b, r] of n) { // cône de haut-parleur tourné vers l'avant : cerclage puis membrane rougeoyante
      const w = min(r * l, h * .34), couche = d => place(tour(d, 24), [0, 0, 0], [PI / 2, 0, 0]), O = R(a * l, b * h, p / 2 + .08);
      metal.add(couche([[w * .99, 0], [w * 1.02, .1], [w * .9, .16], [w * .84, .02]]), ENCRE, O, [0, ry, 0]);
      feu.add(couche([[w * .86, .06], [w * .5, -.02], [w * .3, .0], [w * .24, .1], [0, .15]]), (X, Y, Z) => mixe(C(0xffb83e), C(0x8e2745), lisse(.15, .85, hypot(X - O[0],
        Y - O[1], Z - O[2]) / w)), O, [0, ry, 0], 1, true);
    }
  };
  const bannieres = (x, y, z, ry, l, h, col) => { const dx = cos(ry), dz = -sin(ry);
    metal.add(new T.CylinderGeometry(.05, .05, l * 1.25, 6), OR, [x, y + .05, z], [0, ry, PI / 2]);
    B.pan((u, v) => [x + dx * (u - .5) * l + sin(ry) * .1, y - v * h, z + dz * (u - .5) * l + cos(ry) * .1], col, { K: 6, N: 10, sp: (u, v) => v * v * 1.1 }); };
  for (const [x, z, r, h, amp] of TOURS) {
    const y = max(-2, relief(x, z) - .4), t = mixe(ROCHE, ROCHE2, al(.2, .8)), versC = Math.atan2(-x * .8, 9); if (abs(x) < 17) ronds.push([x, z, r + .5]);
    pierre.add(tour([[r * 1.35, 0], [r * 1.12, h * .1], [r, h * .2], [r * .94, h * .78], [r * 1.25, h * .88], [r * 1.28, h], [r * 1.05, h], [r * 1.05, h * .95], [0, h * .95]],
      22), t, [x, y, z]); creneaux(pierre, x, y + h, z, r * 1.17, 11, t, r * .24);
    for (let i = 0; i < 26; i++) { const a = al(0, 2 * PI), v = al(.14, .74); pierre.add(boite(al(.4, .8), al(.25, .4), .16), t.clone().multiplyScalar(al(.84, 1.2)),
      [x + sin(a) * r * .99, y + h * v, z + cos(a) * r * .99], [0, a, 0]); }
    for (const [a, v] of [[versC, .5], [versC + .75, .62], [versC - .8, .36]]) { const q = [x + sin(a) * r * .97, y + h * v, z + cos(a) * r * .97];
      feu.add(new T.CapsuleGeometry(.2, .5, 3, 8), LAMPE, q, [0, a, 0], [1, 1, .4], true);
      pierre.add(tour([[.3, 0], [.42, 0], [.42, .12], [.3, .12]], 12), CREME, [q[0], q[1] + .28, q[2]], [PI / 2 * 0, a, 0], [.8, .6, .8]); }
    if (amp) ampli(x, y + h * .96, z, versC, r * 1.75, r * 1.5, r * .9, 2); else { pierre.add(tour([[r * 1.22, 0], [r * .9, h * .13], [r * .42, h * .32], [0, h * .5]], 16),
      ROUGE, [x, y + h * 1.06, z]); pierre.add(tour([[r * .7, 0], [r * .7, h * .12]], 14), t, [x, y + h * .95, z]);
      metal.add(noteGeo(), OR, [x, y + h * 1.54, z], [0, versC, 0], 1.3); }
    bannieres(x + sin(versC) * r * 1.3, y + h * .8, z + cos(versC) * r * 1.3, versC, r * .95, h * .42, floor(al(0, 4)));
  }
  // muraille au fond de l'arène, porte entre deux murs d'amplis
  { const y = niveau(-60) - .3, z = -60.8; for (const s of [-1, 1]) { pierre.add(boite(14, 4, 1.8, .1), ROCHE, [s * 10.6, y + 2, z]); for (let i = 0; i < 11;
    i++) pierre.add(boite(.8, .9, 1.9), ROCHE2, [s * (4.2 + i * 1.28), y + 4.4, z]);
      for (let i = 0; i < 30; i++) pierre.add(boite(al(.6, 1.2), al(.3, .5), .2), mixe(ROCHE, ROCHE2, al()), [s * al(4, 17), y + al(.6, 3.6), z + .9]);
      ampli(s * 12.4, y + .3, -56.6, -s * .42, 4.6, 3.6, 2, 2); ampli(s * 12.6, y + 3.9, -56.8, -s * .42, 4.2, 3, 1.8, 2);
        ampli(s * 13.4, y + .3, -51.8, -s * .95, 3.6, 3, 1.6, 1); ronds.push([s * 12.4, -56.6, 2.7], [s * 13.6, -51.8, 2]);
      pierre.add(tour([[1.75, 0], [1.4, .8], [1.3, 5], [1.7, 5.7], [1.7, 6.4], [0, 6.4]], 18), ROCHE2, [s * 4.1, y, z]);
        creneaux(pierre, s * 4.1, y + 6.4, z, 1.5, 8, ROCHE2, .4); pierre.add(tour([[1.5, 0], [.9, 1.2], [0, 3.6]], 14), ROUGE, [s * 4.1, y + 6.9, z]);
        bannieres(s * 4.1, y + 4.9, z + 1.55, 0, 1.7, 3.2, 0); bannieres(s * 8, y + 3.8, z + 1.1, 0, 1.6, 2.6, s > 0 ? 1 : 2); }
    pierre.add(boite(7, 1.2, 1.6, .1), ROCHE, [0, y + 4.9, z]); for (let i = 0; i < 6; i++) metal.add(new T.CylinderGeometry(.06, .06, 4.4, 6), OR, [-1.9 + i * .76, y + 2.2, z]);
      } // herse : six cordes
  // braseros
  const brasero = (x, z, e = 1) => { const y = relief(x, z); metal.add(tour([[.34, 0], [.12, .15], [.1, .85], [.5, 1.15], [.56, 1.35], [.46, 1.35], [.3, 1.2], [0, 1.15]], 14),
    C(0x8a5a5a), [x, y, z], [0, 0, 0], e); for (let k = 0; k < 4; k++) feu.add(tour([[0, -.3], [.17, -.2], [.2, -.05], [.11, .2], [0, .5 + k * .08]], 8), [C(0xff5a24),
    C(0xff8a2a), C(0xffc84a), C(0xffa030)][k], [x + sin(k * 1.7) * .16 * e, y + (1.55 + k * .06) * e, z + cos(k * 1.7) * .16 * e], [.1, k, .12], e, true);
    ronds.push([x, z, .45]); };
  [[-3.5, 12.4], [2.9, 12.8], [-7.8, -40.6], [7.8, -40.6], [-9.8, -50.5], [9.8, -46.5], [-3.6, -22.2], [3.9, -22.2]].forEach(p => brasero(...p, 1.1));

  // Ponts : manches de guitare tendus de cordes et de chaînes
  for (const R of RIVIERES) {
    const L = R.l + .55, n = 15; for (let i = 0; i < n; i++) { const z = R.z - L + (i + .5) / n * 2 * L;
      pierre.add(boite(PONT * 2 + .1, .16, 2 * L / n - .03, .03), i % 2 ? BOIS : BOIS2, [R.x + al(-.04, .04), hauteurPont(R, z) - .1, z]);
      if (i % 3 === 1) metal.add(boite(PONT * 2 + .16, .06, .07, .02), OR, [R.x, hauteurPont(R, z) + .0, z + .1]);
      if (i % 6 === 4) metal.add(new T.CylinderGeometry(.17, .17, .04, 14), CREME, [R.x, hauteurPont(R, z) - .02, z - .08]); }
    for (const s of [-1, 1]) for (const b of [-1, 1]) { const x = R.x + s * (PONT + .28), z = R.z + b * (L + .12), y = niveau(z);
      pierre.add(tour([[.36, -.4], [.34, .2], [.24, .4], [.22, 1.7], [.36, 1.85], [.3, 2.1], [0, 2.15]], 10), BOIS, [x, y, z]);
      metal.add(new T.TorusGeometry(.27, .05, 6, 14), OR, [x, y + 1.3, z], [PI / 2, 0, 0]);
      feu.add(new T.SphereGeometry(.17, 10, 8), LAMPE, [x, y + 2.25, z], [0, 0, 0], 1, true); for (let k = 0; k < 3;
      k++) metal.add(new T.CylinderGeometry(.05, .05, .34, 6), OR, [x + s * .3, y + .75 + k * .42, z], [0, 0, PI / 2]); ronds.push([x, z, .3]); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = R.x + s * (PONT + .28), p = b => niveau(R.z + b * L) + .75 + k * .42, P = [-1, -.5, 0, .5, 1].map(t => [x,
      (p(1) + p(-1)) / 2 + (p(1) - p(-1)) / 2 * t - .34 * (1 - t * t), R.z + t * L]); metal.add(tube(P, .028 + (2 - k) * .012, 16, 5), k ? OR : C(0xd9c4c8), [0, 0, 0]);
      if (!k) for (let i = 0; i < 17; i++) { const t = -1 + i / 8; metal.add(new T.TorusGeometry(.085, .026, 5, 8), C(0xb98f7a), [x,
      (p(1) + p(-1)) / 2 + (p(1) - p(-1)) / 2 * t - .34 * (1 - t * t), R.z + t * L], [i % 2 ? 0 : PI / 2, 0, PI / 2 * (i % 2)]); } }
  }
  // Forge : gueule de four, cheminée, enclume, soufflet et guitares-lames suspendues
  { const [x, z] = FORGE, y = niveau(z) - .1, ry = -PI / 2; ronds.push([x + .8, z, 3.4], [x - 2.2, z + 3, .9], [x - 2.4, z - 3.1, .8]);
    pierre.add(boite(4.6, 3.4, 6, .25), ROCHE2, [x + 1.2, y + 1.7, z]); pierre.add(tour([[2.9, 0], [2.5, .5], [1.5, 1.9], [.9, 2.4], [.8, 5.6], [1.15, 5.9], [1.15, 6.4], [.8,
      6.4]], 4), ROUGE, [x + 1.2, y + 3.2, z], [0, PI / 4, 0], [1.15, 1, 1.45]);
    for (let i = 0; i < 34; i++) pierre.add(boite(.2, al(.28, .45), al(.5, 1)), mixe(ROCHE, CREME, al(0, .7)), [x - 1.12, y + al(.3, 3.1), z + (i % 2 ? 1 : -1) * al(1.6, 2.8)]);
    for (let i = 0; i < 11; i++) { const a = i / 10 * PI; pierre.add(boite(.5, .55, .5), i % 2 ? CREME : ROUGE, [x - 1.15, y + 1.15 + sin(a) * 1.35, z + cos(a) * 1.35], [a, 0,
      0]); } feu.add(new T.CylinderGeometry(1.15, 1.15, .3, 24), (X, Y, Z) => mixe(C(0xffa02e), C(0xa52a24), hypot(Y - y - 1, Z - z) / 1.25), [x - 1.0, y + 1.1, z], [0, 0,
      PI / 2], 1, true);
    for (let k = 0; k < 9; k++) feu.add(tour([[0, -.3], [.2, -.18], [.24, 0], [.12, .3], [0, .7]], 8), [C(0xffd65a), C(0xff8a2a), C(0xf2502a)][k % 3], [x - 1.2 - (k % 3) * .06,
      y + .35 + (k % 2) * .12, z + (k - 4) * .2], [0, k, .12 * (k % 3 - 1)], 1.35 - abs(k - 4) * .16, true); // flammes du foyer
    metal.add(boite(.7, .3, 1.3, .08), C(0x7d6f92), [x - 2.2, y + .95, z + 3]); metal.add(new T.ConeGeometry(.17, .6, 8), C(0x7d6f92), [x - 2.2, y + .98, z + 3.9], [PI / 2, 0,
      0]); pierre.add(tour([[.5, 0], [.34, .3], [.36, .8]], 10), BOIS, [x - 2.2, y, z + 3]);
    pierre.add(boite(.18, 2.6, .18), BOIS, [x - 2.2, y + 1.3, z - 2.2]); pierre.add(boite(.18, 2.6, .18), BOIS, [x - 2.2, y + 1.3, z - 4.1]);
      pierre.add(boite(.2, .16, 2.2), BOIS2, [x - 2.2, y + 2.55, z - 3.15]);
    for (let i = 0; i < 3; i++) { const Z = z - 2.6 - i * .55; metal.add(tour([[0, 0], [.2, .06], [.13, .32], [.17, .5], [0, .58]], 10), [ROUGE, OR, C(0x4aa6a0)][i], [x - 2.2,
      y + .9, Z], [0, 0, 0], [.6, 1, 1.1]); metal.add(boite(.05, 1.1, .08), BOIS2, [x - 2.2, y + 1.95, Z]); }
    bannieres(x - 1.35, y + 5.4, z, ry, 0, 0, 0); }
  // Amplis épars, notes de métal et lithophone de l'énigme
  ampli(-9.6, niveau(5) - .1, 11.4, 1.0, 2.2, 1.8, 1.1, 1); ronds.push([-9.6, 11.4, 1.3]); ampli(-10.6, niveau(-30) - .1, -33.6, 1.1, 2.6, 2, 1.2, 2);
    ampli(-10.7, niveau(-30) + 1.9, -33.7, 1.2, 1.8, 1.2, 1, 1); ronds.push([-10.6, -33.6, 1.6]);
  { const [x, z] = LIEUX.enigme, N7 = [0xd98b5a, 0x5aa9e0, 0xf0562f, 0x7ed6a0, 0xf5d142, 0xfff0c0, 0x9a6fd0]; for (let i = 0; i < 7;
    i++) { const a = -.9 + i * .3, X = x + 1.0 + cos(a) * 1.5, Z = z + sin(a) * 2.2, h = .5 + i * .2, y = relief(X, Z);
    pierre.add(facettes(new T.CylinderGeometry(.33, .36, h, 6)), ROCHE, [X, y + h / 2, Z]);
    feu.add(facettes(new T.CylinderGeometry(.27, .33, .1, 6)), C(N7[i]), [X, y + h + .05, Z], [0, 0, 0], 1, true); ronds.push([X, Z, .35]); } }
  // piédestal de l'instrument
  { const [x, z] = LIEUX.instrument, X = x + 1.6, y = relief(X, z); pierre.add(facettes(new T.CylinderGeometry(.75, .95, .7, 6)), ROCHE2, [X, y + .35, z]);
    pierre.add(facettes(new T.CylinderGeometry(.6, .7, .3, 6)), CREME, [X, y + .85, z]); metal.add(noteGeo(true), OR, [X - .3, y + 1.15, z], [0, -.6, 0], .9);
    ronds.push([X, z, 1]); }
  // cercle de résonance de l'Écho : diapasons plantés
  { const [x, z] = LIEUX.echo; for (let i = 0; i < 5; i++) { const a = 1.9 + i * .62, X = x + sin(a - PI) * 2.1 * 1, Z = z + cos(a) * 2.1, h = 1.6 + (i % 2) * .7, y = relief(X,
    Z); if (X > x + 1) continue; for (const s of [-1, 1]) metal.add(new T.CylinderGeometry(.07, .08, h, 7), OR, [X, y + h * .5 + .6, Z + s * .2]);
    metal.add(new T.TorusGeometry(.2, .075, 6, 10, PI), OR, [X, y + .62, Z], [PI, 0, PI / 2 * 0].map((v, k) => k === 1 ? PI / 2 : v));
    metal.add(new T.CylinderGeometry(.08, .12, .6, 7), OR, [X, y + .2, Z]); ronds.push([X, Z, .35]); } }
  // vasques des sources chaudes
  const EAU = []; for (const [x, z, r] of SOURCES) { const y = niveau(z); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI;
    pierre.add(new T.SphereGeometry(al(.24, .38), 8, 6), mixe(CREME, C(0xf2a25a), al(0, .7)), [x + cos(a) * r, y + .02, z + sin(a) * r], [0, 0, 0], [1.2, .7, 1.2]);
    } const e = new T.CircleGeometry(r, 30); e.rotateX(-PI / 2); e.translate(x, y - .06, z); EAU.push(e); ronds.push([x, z, r + .25]); }
  [[15.6, 9.6, 1.7, 1.5], [18.8, 12.2, 1.9, 3]].forEach(([x, z, r, h]) => { const y = relief(x, z) + h;
    pierre.add(tour([[r * .75, -h - 2], [r * .9, -.6], [r * 1.12, 0], [r * 1.05, .12], [r * .95, 0]], 22), CREME, [x, y, z]); const e = new T.CircleGeometry(r, 30);
    e.rotateX(-PI / 2); e.translate(x, y, z); EAU.push(e); });
  g.add(new T.Mesh(mergeGeometries(EAU), liquide({ c: [0x1f8f9c, 0x35b9b4, 0x72dcc6, 0xe6fff2], fige: [0x2a3346, 0x3a465e], ech: [5, 5], vit: .12, seuils: [.36, .5, .66] })));

  // Toiles : bannières (éclair, croche, médiator, crête) et médaillons au sol
  const TB = [['#c8352f', '#f6c453'], ['#e39a2d', '#7a2340'], ['#7b2f5e', '#ffcf6a'], ['#f0e0c0', '#c8352f']];
  B.maille(g, atlas(4, 256, (x, i, t, h) => {
    const [a, b] = TB[i]; x.fillStyle = a; x.fillRect(0, 0, t, h); x.fillStyle = b; x.fillRect(0, 0, t, 26); x.fillRect(16, 26, 10, h); x.fillRect(t - 26, 26, 10, h); x.save();
      x.translate(t / 2, h * .42);
    if (i === 0) { x.beginPath(); [[14, -110], [-52, 16], [-8, 16], [-26, 112], [56, -26], [8, -26], [44, -110]].forEach(p => x.lineTo(...p)); x.fill();
      } else if (i === 1) dessinerNote(x, -22, 70, 150); else if (i === 2) { x.beginPath(); x.moveTo(0, 90); x.bezierCurveTo(-90, -20, -80, -80, 0, -82);
      x.bezierCurveTo(80, -80, 90, -20, 0, 90); x.fill(); x.fillStyle = a; dessinerNote(x, -14, 26, 76); } else for (let k = 0; k < 6;
      k++) x.fillRect(-60 + k * 22, -80 + abs(k - 2.5) * 16, 9, 160 - abs(k - 2.5) * 32);
    x.restore(); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-2, h); x.lineTo(t / 2, h - 80); x.lineTo(t + 2, h); x.fill();
  }, 512)).material.alphaTest = .5;
  for (const [x, z] of LIEUX.zones) D.plat(x, niveau(z) + .03, z, 9, 9, .3, 0); D.plat(LIEUX.boss[0], niveau(-48) + .03, LIEUX.boss[1], 15, 15, 0, 1);
  D.maille(g, atlas(2, 1024, (x, i, t) => {
    x.translate(t / 2, t / 2); const rond = (r, l, c) => { x.lineWidth = l; x.strokeStyle = c; x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke();
      }, c = 'rgba(255,214,150,.62)', f = 'rgba(110,50,80,.42)';
    x.fillStyle = 'rgba(196,130,120,.30)'; x.beginPath(); x.arc(0, 0, 496, 0, 7); x.fill(); rond(486, 14, c); rond(452, 5, f); for (let k = 0; k < 5;
      k++) rond(330 + k * 22, 3, c); x.fillStyle = c; for (let k = 0; k < (i ? 14 : 9); k++) { x.save(); x.rotate(k / (i ? 14 : 9) * 2 * PI);
      dessinerNote(x, 0, -352 + (k % 3) * 22, 84, k % 3 === 0); x.restore(); }
    x.fillStyle = f; x.beginPath(); for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI, r = k % 2 ? 130 : 262; x.lineTo(sin(a) * r, -cos(a) * r); } x.fill();
      x.fillStyle = c; x.beginPath(); [[20, -170], [-70, 24], [-12, 24], [-36, 172], [76, -40], [12, -40], [62, -170]].forEach(p => x.lineTo(...p)); x.fill();
  }), { ombre: false, transparent: true });

  repere(g, amb, pierre);
  pierre.maille(g, M(0xffffff, { vertexColors: true, roughness: .9 })); metal.maille(g, M(0xffffff, { vertexColors: true, roughness: .35, metalness: .35, side: T.DoubleSide }));
    feu.maille(g, lueur(amb, 1.7), false);

  // Végétation : herbe dorée, touffes de fleurs rouges, coussins de mousse
  const loin = (x, z) => x > bordG(z) + .4 && x < bordD(z) + 1.5 && z > -58 && z < 22 && abs(x - chemin(z)) > 2.1 + br(x, z) && RIVIERES.every(R => ecartRiviere(R, x,
    z) > R.l + .7) && SOURCES.every(([a, b, r]) => hypot(x - a, z - b) > r + .5) && !(x > 8.6 && abs(z - FORGE[1]) < 4);
  const combat = (x, z) => min(...LIEUX.zones.map(([a, b]) => hypot(x - a, z - b)), hypot(x, z - LIEUX.boss[1]) - 2), bas = (x, z) => .38 + .62 * lisse(4.5, 7.5, combat(x, z));
  const brin = new T.BufferGeometry; brin.setAttribute('position', new T.Float32BufferAttribute([-.05, 0, 0, .05, 0, 0, -.036, .38, .05, .036, .38, .05, 0, .8, .2], 3));
    brin.setAttribute('normal', new T.Float32BufferAttribute(Array(5).fill([0, 1, 0]).flat(), 3)); brin.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  const h0 = C(0xb98a2c), h1 = C(0xa94a34), h2 = C(0x7c8a38), semis = (geo, m, n, choix, ech, coul, ombre) => { const o = semer(geo, m, n * dense, 45, relief, choix, ech, coul,
    0, -20); o.castShadow = !!ombre; g.add(o); };
  semis(brin, M(0xffffff, { side: T.DoubleSide, roughness: 1 }, { vent: .14, herbe: true }), 19000, (x, z) => loin(x, z) && fbm(x * .28 + 60, z * .28) > .5, (x, z) => al(.55,
    1.05) * bas(x, z), (c, x, z) => c.copy(h0).lerp(h1, lisse(.42, .62, fbm(x * .2, z * .2 + 7))).lerp(h2, lisse(.5, .65, fbm(x * .3 + 5, z * .3))).multiplyScalar(al(.85, 1.2)));
  const fleur = []; for (let k = 0; k < 7; k++) { const a = k * 2.4, r = .06 + k * .035, X = cos(a) * r, Z = sin(a) * r, h = .42 + .16 * sin(k * 5);
    fleur.push(nu(peint(place(new T.CylinderGeometry(.012, .02, h, 3, 1, true), [X, h / 2, Z]), () => C(0x7d8a3c)))); for (let p = 0; p < 5;
    p++) fleur.push(nu(peint(place(new T.OctahedronGeometry(.085), [X + cos(p * 1.257) * .075, h, Z + sin(p * 1.257) * .075], [0, 0, 0], [1, .55, 1]), () => mixe(C(0xe02f3c),
    C(0xff7a4a), k / 7)))); fleur.push(nu(peint(place(new T.OctahedronGeometry(.06), [X, h + .03, Z]), () => C(0xffd85a)))); }
  semis(mergeGeometries(fleur), M(0xffffff, { vertexColors: true, roughness: .8 }, { vent: .03 }), 520, (x, z) => loin(x, z) && combat(x, z) > 5 && fbm(x * .3 + 11, z * .3) > .5,
    () => al(.8, 1.45));
  const mousse = mergeGeometries([[0, 0, 0, .4], [.36, -.02, .12, .28], [-.24, -.03, .28, .24], [.08, -.02, -.3, .22]].map(([a, b, c,
    q]) => nu(peint(place(new T.IcosahedronGeometry(q, 1), [a, b, c], [0, a * 9, 0], [1.2, .62, 1.1]), (x, y) => mixe(C(0x6d7a34), C(0xc9ae3a), lisse(0, .22, y))))));
  semis(mousse, M(0xffffff, { vertexColors: true, roughness: 1 }), 420, (x, z) => loin(x, z) && combat(x, z) > 6.8, () => al(.5, 1.6), null, true);

  // Air : cumulus rouges, fumerolles, braises
  g.add(cumulus([[-95, 34, -165, 95, 0, 0], [92, 40, -170, 105, 1, 0], [-48, 24, -190, 70, 2, 1], [52, 22, -195, 78, 3, 0], [-150, 40, -90, 100, 1, 1], [150, 46, -80, 110, 2, 0],
    [-140, 46, 60, 110, 3, 0], [140, 40, 70, 110, 0, 1], [0, 50, 180, 130, 1, 0]], amb));
  g.add(cumulus([[20, 34, -150, 44, 0, 1], [38, 48, -152, 66, 2, 0], [-22, 30, -156, 34, 3, 0]], amb, [1.1, .62, .55])); // panache du volcan
  const vap = SOURCES.map(([x, z, r]) => [x, niveau(z), z, r, 3.4, .75]); vap.push([15.6, relief(15.6, 9.6) + 1.5, 9.6, 1.4, 3, .8], [18.8, relief(18.8, 12.2) + 3, 12.2, 1.4, 3,
    .8], [-9.4, .5, -17, .3, 4, .6], [9.6, 1.4, -27, .3, 4, .6], [-11.4, 0, 1, .3, 3.6, .6], [11, 2, -44.4, .3, 4, .6], [FORGE[0] + 1.2, 9.8, FORGE[1], .4, 5, 1]);
  g.add(volutes(vap, 7, { couleur: [1.05, .92, .92], alpha: .26, vitesse: .13, amb, toujours: .25 }));
  const br0 = []; for (let i = 0; i < 26; i++) br0.push([al(-30, 16), -.6, al(-56, 16), 6, 9, .085]);
    g.add(volutes(br0, 14 * dense | 0, { couleur: [2.6, .95, .3], alpha: .95, vitesse: .07, etincelle: true, amb, derive: 2.2 }));
  g.add(oiseaux(Array.from({ length: 16 }, () => [al(14, 34), al(13, 24), al(-75, -40), al(), al(.4, .7), al(.08, .16)]), amb, [.32, .1, .16]));

  // Lumières ponctuelles : forge, lac, boss
  [[8.4, 3, -14.2, 0xff8a3a, 36, 14], [-14, 1.4, 1, 0xff6a30, 60, 17], [-14, 2.4, -30, 0xff6a30, 60, 17], [0, 3.4, -38.3, 0xff7a34, 45, 14], [0, 5, -57.5, 0xffa04a, 60,
    18]].forEach(([x, y, z, c, i, d]) => { const p = new T.PointLight(c, i, d, 1.5); p.position.set(x, y, z); g.add(p); amb.lampes.push([p, i]); });

  amb.heure(13); amb.etat(1, 90, 0, 0);
  return {
    g, nom: 'Volkaris', sol, lieux: LIEUX, soleil: amb.soleil, heure: h => amb.heure(h), etat: (v, r, x, z) => amb.etat(v, r, x, z),
    bouger(x, z, r = .5) {
      z = max(-58.2, min(17.6, z)); const libreX = () => { x = max(bordG(z) + r, min(bordD(z) - r, x)); }; libreX();
      [x, z] = pousser(x, z, r, ronds);
      for (const R of RIVIERES) { const e = ecartRiviere(R, x, z); if (e > R.l + r * .6) continue;
        if (abs(x - R.x) < PONT) x = max(R.x - PONT + r * .7, min(R.x + PONT - r * .7, x)); else { if (abs(x - R.x) < 9) x += Math.sign(R.x - x) * .065; const c = R.z + .8 * sin(x * .33) * lisse(3.5, 9, abs(x));
        z = c + (z > c ? 1 : -1) * (R.l + r * .6 + .01); } }
      z = max(-58.2, min(17.6, z)); libreX(); return [x, z];
    },
    maj(dt, t) { U.uT.value = t; amb.suivre(); amb.lampes.forEach(([p, i], k) => { if (amb.vie.value > 0) p.intensity = i * (.35 + .65 * amb.lampe.value / max(.01,
      amb.vie.value)) * amb.vie.value * (1 + .1 * sin(t * 7 + k * 2) * sin(t * 3.1 + k)); }); },
    dispose() { amb.dispose(); liberer(g); },
  };
}

// Le repère : volcan à trois coulées, et la citadelle-guitare dressée dans son cratère
function repere(g, amb) {
  const X = 0, Z = -114, Y = -5, R = 60, rc = 11, H = 20, h = (r, a) => r < rc ? H - 3 * (1 - r / rc) : H * pow(max(0, (R - r) / (R - rc)),
    1.75) * (1 + .1 * sin(a * 9) * lisse(rc, 30, r)) + (fbm(r * .2 + 9, a * 3) - .5) * 3 * lisse(rc, 24, r);
  const P = [], I = [], K = 110, N = 44; for (let i = 0; i <= N; i++) { const r = R * pow(i / N, 1.15); for (let k = 0; k <= K; k++) { const a = k / K * 2 * PI;
    P.push(X + sin(a) * r, Y + h(r, a), Z + cos(a) * r); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const v = new T.BufferGeometry; v.setAttribute('position', new T.Float32BufferAttribute(P, 3)); v.setIndex(I); v.computeVertexNormals();
  peint(v, (x, y, z) => { const n = fbm(x * .12, z * .12 + y * .1), q = mixe(C(0x6b4870), C(0xa4585a), lisse(.3, .7, n)); q.lerp(C(0xa8a04c), lisse(3, -3, y) * lisse(.4, .6, n));
    return q.lerp(C(0xf0683a), .65 * lisse(8, 15.5, y)); }); g.add(new T.Mesh(v, M(0xffffff, { vertexColors: true, roughness: 1 })));
  const F = [[.08, 60, 4.2, 9], [-.52, 44, 3, 6], [.62, 48, 3.2, 7]].map(([a0, fin, l0, l1]) => { const p = []; for (let i = 0; i <= 9;
    i++) { const r = rc - 1 + (fin - rc + 1) * i / 9, a = a0 + .1 * sin(i * 1.3 + a0 * 5); p.push([X + sin(a) * r, Y + h(r, a) + .7, Z + cos(a) * r]);
    } return coulee(p, l0, l1, { N: 60, K: 8, bombe: .8 }); });
  g.add(new T.Mesh(mergeGeometries(F), liquide({ ...LAVE, ech: [1.6, .8], vit: .22, eclat: 1.15, bord: true, seuils: [.36, .52, .68] })));
  // guitare : corps à deux cornes, face vers le joueur (+z)
  const A = new Amas, L = new Amas, y0 = Y + H - 5, e = 1.13, q = (x, y, z) => [X + x * e, y0 + y * e, Z + z * e], PTS = [[0, 0], [3.8, .5], [5.7, 3], [5.2, 5.6], [3.9, 7.3],
    [4.5, 9.2], [5.3, 11.6], [3.7, 11.2], [2.2, 9.9], [1.1, 9.7], [-1.1, 9.7], [-2.4, 10.3], [-3.9, 12.2], [-5.9, 13.4], [-5.1, 9.8], [-4.1, 7.4], [-5.3, 5.6], [-5.8, 3], [-3.9,
    .5]];
  const s = new T.Shape; s.moveTo(...PTS[0]); s.splineThru([...PTS.slice(1), PTS[0]].map(p => new T.Vector2(...p)));
    const corps = d => new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .28, bevelThickness: .28, bevelSegments: 2, curveSegments: 5 });
  A.add(corps(2), (x, y, z, nx, ny, nz) => nz > .8 ? mixe(C(0xe2492f), C(0xb32a45), lisse(y0 + 14, y0 + 1, y)) : mixe(C(0xc8a596), C(0x8f6f92), lisse(y0 + 16, y0, y)), [X, y0,
    Z - e], [0, 0, 0], e);
  const plaque = new T.Shape; plaque.moveTo(1.2, 9); plaque.splineThru([[3.6, 9.6], [3.4, 7], [4.4, 4.2], [3.3, 2], [1.6, 2.2], [1.3, 5]].map(p => new T.Vector2(...p)));
    A.add(new T.ExtrudeGeometry(plaque, { depth: .16, bevelEnabled: false }), C(0xf3dfb8), q(0, 0, 1.34), [0, 0, 0], e);
  A.add(boite(1.9, 10.4, 1.1, .1), C(0x7b4a3e), q(0, 13.8, .9), [0, 0, 0], e); const tete = new T.Shape([[-.95, 0], [.95, 0], [1.5, 1], [1.35, 4.2], [.5, 5.2], [-.2, 4.5], [-1.6,
    5.8], [-1.35, 1]].map(p => new T.Vector2(...p))); A.add(new T.ExtrudeGeometry(tete, { depth: .9, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 1 }),
    C(0xd9402f), q(0, 18.6, .4), [0, 0, 0], e);
  for (let i = 0; i < 11; i++) A.add(boite(2.15, .13, .24, .03), C(0xf5c45a), q(0, 10.6 + i * .78, 1.52), [0, 0, 0], e);
  for (const [y, l] of [[3.6, 3], [6.6, 2.7]]) { A.add(boite(l, .8, .7, .1), C(0x5a3f66), q(0, y, 1.6), [0, 0, 0], e); for (let i = 0; i < 6;
    i++) L.add(new T.SphereGeometry(.13, 8, 6), C(0xffd884), q((i - 2.5) * .4, y, 2), [0, 0, 0], e, true); }
  for (const [x, y, r, t] of [[5.3, 11.4, .85, 3], [-5.9, 13.2, .95, 3.6], [-5.6, 2.2, 1, 5], [5.5, 2.2, 1, 4.6]]) { A.add(tour([[r, 0], [r * .92, t], [r * 1.25, t + .4],
    [r * 1.25, t + 1], [0, t + 1]], 14), C(0xb893a0), q(x, y - 1.6, .4), [0, 0, 0], e);
    A.add(tour([[r * 1.35, 0], [r * .7, 1.3], [0, 3.2]], 12), C(0xd9432f), q(x, y - .6 + t, .4), [0, 0, 0], e); for (let k = 0; k < 7;
    k++) A.add(boite(.4, .5, .3), C(0xc9a4a6), q(x + sin(k * .9) * r * 1.15, y - .4 + t, .4 + cos(k * .9) * r * 1.15), [0, k * .9, 0], e);
    L.add(new T.CapsuleGeometry(.17, .4, 3, 8), C(0xffb648), q(x, y + t * .3, .4 + r * .95), [0, 0, 0], e, true); }
  for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { A.add(new T.CylinderGeometry(.13, .13, .9, 8), C(0xf0b84a), q(k * 1.7, 20 + i * 1.15, .8), [0, 0, PI / 2], e);
    A.add(tour([[.42, 0], [.5, .3], [0, 1.2]], 10), C(0xf5cc6a), q(k * 2.35, 19.7 + i * 1.15, .8), [0, 0, 0], e); }
  for (let i = 0; i < 44; i++) { const t = al(0, 2 * PI), x = cos(t) * al(3, 4.6), y = 4 + sin(t) * al(2, 3.4); if (abs(x) < 2.2 || x > 1) continue;
    L.add(new T.CapsuleGeometry(.1, .22, 2, 6), C(al() < .5 ? 0xffc45a : 0xff9a3c), q(x, y, 1.34), [0, 0, 0], e, true); }
  L.add(new T.CylinderGeometry(.75, .75, .2, 24), C(0xffd66a), q(0, 1.4, 1.36), [PI / 2, 0, 0], [e, e, e * 1.5], true); for (let i = 0; i < 6;
    i++) L.add(new T.CylinderGeometry(.05, .05, 19, 5), C(0xffcf7a), q((i - 2.5) * .27, 11, 2.05), [.0, 0, 0], e, true);
  A.maille(g, M(0xffffff, { vertexColors: true, roughness: .8 }), false); L.maille(g, lueur(amb, 2.2), false);
}
