// Outillage commun aux deux villes (Jazzara et Neonys) : seaux de géométrie fusionnée, matières lumineuses,
// reflets par géométrie retournée, heures du jour, cumulus, fumées, passants et obstacles.
import { T, C, mixe, lisse } from '../formes.js';
import { U, al, semence, br, vivant, ciel, imageRond, V } from '../decor.js';
const { sin, cos, PI, max, min, pow, abs, hypot, floor, sign } = Math;
const P2 = 2 * PI;

// Ajoute du code à une matière déjà « vivante » sans perdre le sien.
export function enrichir(m, cle, f) {
  const avant = m.onBeforeCompile, k = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = s => { avant?.(s); f(s); };
  m.customProgramCacheKey = () => k + cle; return m;
}
const BRUIT = `
float hv(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hv(i),hv(i+vec2(1,0)),f.x),mix(hv(i+vec2(0,1)),hv(i+vec2(1,1)),f.x),f.y);}`;
export { BRUIT };

// ---------- formes élémentaires ----------
export const boite = (w, h, d, a = 1, b = 1, c = 1) => new T.BoxGeometry(w, h, d, a, b, c);
export const cyl = (r1, r2, h, k = 10, n = 1) => new T.CylinderGeometry(r1, r2, h, k, n);
export const boule = (r, k = 10, n = 8) => new T.SphereGeometry(r, k, n);
export const tour = (pts, k = 16) => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), k);
export const tuyau = (pts, r, n = 16, k = 6, clos = false) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p)), clos), n, r, k, clos);
const o1 = new T.Object3D;
export const poser = (g, p = [0, 0, 0], r = [0, 0, 0], e = 1) => {
  o1.position.set(...p); o1.rotation.set(...r, 'YXZ'); Array.isArray(e) ? o1.scale.set(...e) : o1.scale.setScalar(e); o1.updateMatrix(); return g.applyMatrix4(o1.matrix);
};
// demi-disque ou arche pleine, à plat dans le plan XY
export const forme = (pts, ep = .1, bis = 0) => {
  const s = new T.Shape(pts.map(p => new T.Vector2(...p)));
  return ep ? new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: bis > 0, bevelSize: bis, bevelThickness: bis, bevelSegments: 1,
    curveSegments: 6 }) : new T.ShapeGeometry(s);
};
export const arc = (r, a0, a1, n = 12, cx = 0, cy = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n;
  return [cx + cos(a) * r, cy + sin(a) * r]; });

// ---------- seau : accumule des morceaux et rend un seul maillage ----------
export class Seau {
  constructor() { this.p = []; this.n = []; this.c = []; this.b = []; this.h = []; this.i = []; this.nb = 0; }
  // coul : couleur ou fonction (x, y, z, nx, ny, nz) → couleur, avant déformation. passe : transforme position puis normale. ph : [phase, genre, niveau ou fonction]
  verse(g, coul, { passe, base = 0, ph = [0, 0, 0] } = {}) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3, w = new T.Vector3, f = typeof coul === 'function';
    for (let k = 0; k < p.count; k++) {
      v.fromBufferAttribute(p, k); w.fromBufferAttribute(n, k); const q = f ? coul(v.x, v.y, v.z, w.x, w.y, w.z) : coul, niv = typeof ph[2] === 'function' ? ph[2](v.x, v.y,
        v.z) : ph[2];
      this.c.push(q.r, q.g, q.b); if (passe) passe(v, w); this.p.push(v.x, v.y, v.z); this.n.push(w.x, w.y, w.z); this.b.push(typeof base === 'function' ? base(v) : base);
        this.h.push(ph[0], ph[1], niv);
    }
    if (g.index) for (const k of g.index.array) this.i.push(k + this.nb); else for (let k = 0; k < p.count; k++) this.i.push(k + this.nb);
    this.nb += p.count; g.dispose(); return this;
  }
  geo() {
    const g = new T.BufferGeometry, a = (x, k) => new T.Float32BufferAttribute(x, k);
    g.setAttribute('position', a(this.p, 3)); g.setAttribute('normal', a(this.n, 3)); g.setAttribute('color', a(this.c, 3)); g.setAttribute('sb', a(this.b, 1));
      g.setAttribute('ph', a(this.h, 3)); g.setIndex(this.i); return g;
  }
}

// ---------- heures : le ciel, la lumière et la brume à quelques moments, mélangés entre eux ----------
const NUIT = { A: 0x8a5cae, B: 0x4a4aae, D: 0x223080, E: 0x0c1544, N1: 0xa294e6, N2: 0x3a3c8c, CA: 0xf2d9a0, astre: [.012, .30, -1], RA: .05, Et: 1, Nu: .7,
  brume: 0x44408e, hc: 0x8f98ff, hs: 0x4a3668, hi: 1.12, sc: 0xa8bcff, si: 1.15, sd: [7, 13, 5], nuit: 1, c1: 0x6d68ba, c2: 0x4e4a9c };
const AUBE = { A: 0xffd0a0, B: 0xffa9a4, D: 0xa6a2e0, E: 0x4f74cc, N1: 0xffe2cc, N2: 0xc596c4, CA: 0xfff0cc, astre: [-.42, .10, -1], RA: .07, Et: .15, Nu: .8,
  brume: 0xe8b4bc, hc: 0xd0c4ff, hs: 0x806070, hi: 1.75, sc: 0xffc8a0, si: 2.4, sd: [-10, 9, -2], nuit: .55, c1: 0xffe0cc, c2: 0xb693c8 };
const JOUR = { A: 0xd8f0f8, B: 0x8fd2fa, D: 0x3d9cec, E: 0x1a5fca, N1: 0xffffff, N2: 0xb0c8ea, CA: 0xfffbe8, astre: [.5, 1.3, -.8], RA: .04, Et: 0, Nu: .35,
  brume: 0xaed8f0, hc: 0xd4e6ff, hs: 0x9a8474, hi: 1.7, sc: 0xfff0d2, si: 3.1, sd: [-7, 14, 6], nuit: 0, c1: 0xffffff, c2: 0x9fbbe6 };
const SOIR = { A: 0xffa45c, B: 0xf06e84, D: 0x6a4eb4, E: 0x262e86, N1: 0xffb890, N2: 0x94509c, CA: 0xffe6a8, astre: [-.4, .1, -1], RA: .082, Et: .4, Nu: .8,
  brume: 0xb4688f, hc: 0xb8a6ff, hs: 0x6a4456, hi: 1.65, sc: 0xffa86c, si: 3, sd: [-10, 9, -5], nuit: .8, c1: 0xffb48c, c2: 0x8a4c98 };
const CLES = [[0, NUIT], [4.5, NUIT], [6, AUBE], [8.6, JOUR], [16.5, JOUR], [19, SOIR], [21, NUIT], [24, NUIT]];
const enVec = h => { const c = C(h); return [c.r, c.g, c.b]; };

export class Ville {
  constructor(scene, { nom, dense = 1, graine = 7, niveau, teintes = {} }) {
    this.s = scene; this.nom = nom; this.dense = dense; this.g = new T.Group; scene.add(this.g); semence(graine); this.niveau = niveau; this.teintes = teintes;
    this.vieU = { value: 1 }; this.vie = 1; this.h = 19; this.murs = []; this.jeter = []; this.lampes = [];
    // uniformes propres aux villes : allumage, occupation des fenêtres, vitre éteinte, couleur du reflet du ciel, éclat
    this.u = { uAl: { value: 1 }, uOc: { value: .8 }, uVi: { value: C(0x3a4a7a) }, uCi: { value: C(0x8888cc) }, uEc: { value: 1.5 }, uFu: { value: C(0xffffff) },
      uNt: { value: 1 }, uVie: this.vieU, uP: { value: 1 } };
    this.pierre = new Seau; this.repere = new Seau; this.loin = new Seau; this.feux = new Seau; this.halo = new Seau;
    scene.fog = new T.Fog(0x4a4692, 26, 190);
    this.ciel = ciel({}, this.vieU); this.ciel.renderOrder = -5; this.g.add(this.ciel);
    this.hemi = new T.HemisphereLight(0xffffff, 0x444444, 1.6); this.soleil = new T.DirectionalLight(0xffffff, 3); this.appoint = new T.DirectionalLight(0x9fb0ff, 1.1);
      this.appoint.position.set(5, 8, 14);
    const k = this.soleil; k.castShadow = true; Object.assign(k.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 70 });
      k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .06; this.dir = V(-8, 13, 4);
    this.g.add(this.hemi, k, k.target, this.appoint); k.target.position.set(0, 0, -2);
  }
  // ---------- matières ----------
  matMur(miroir = false, brume = 1) {
    const m = vivant(new T.MeshStandardMaterial({ vertexColors: true, roughness: .86, side: miroir ? T.DoubleSide : T.FrontSide }));
    return enrichir(m, `mur${miroir}${brume}`, s => {
      if (miroir) this.#retourne(s); this.#percer(s, brume);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + BRUIT)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 pl=vec2(vQ.x+vQ.z,vQ.y); float la=nv(pl*vec2(.55,.4))*.6+nv(pl*vec2(2.3,1.1)+7.)*.4; diffuseColor.rgb*=.80+.40*la;
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.86,.9,1.16),smoothstep(.55,.8,nv(pl*.8+31.))*.5); }`);
      if (miroir) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>',
        'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
    });
  }
  #percer(s, k) { if (k !== 1) s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', `vFogDepth=-mvPosition.z*${k.toFixed(2)};`);
    } // lumières et repère géant traversent mieux la brume
  #retourne(s) { // reflet : la même géométrie, renversée sous sa ligne de base, avec un léger tremblement d'eau
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sb;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n{float hb=max(position.y-sb,0.);transformed.y=sb-.02-hb;transformed.x+=sin(hb*3.1+uT*1.6)*min(hb,3.)*.022;}');
  }
  matFeu(miroir = false) { // tout ce qui s'allume. genre 0 fixe, 1 fenêtre, 2 néon, 3 défilé, 4 barre d'égaliseur, 5 battement
    const m = vivant(new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    return enrichir(m, 'feu' + miroir, s => {
      Object.assign(s.uniforms, this.u); if (miroir) this.#retourne(s); this.#percer(s, .55);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 ph;varying vec3 vPh;').replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvPh=ph;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPh;uniform float uAl,uOc,uEc,uT,uNt;uniform vec3 uVi;' + BRUIT)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float k=vPh.y,a=1.,ph=vPh.x;
          if(k>.5&&k<1.5){a=mix(.0,1.,step(fract(ph*7.13+floor(uT*.05+ph*9.)*.37),uOc));a*=.86+.14*sin(uT*.7+ph*50.);}
          else if(k>1.5&&k<2.5){float f=step(.985,hv(vec2(floor(uT*9.),floor(ph*91.))));a=(.9+.1*sin(uT*2.+ph*20.))*(1.-.7*f);}
          else if(k>2.5&&k<3.5)a=.28+.95*pow(.5+.5*sin(uT*2.4-ph*6.2832),3.);
          else if(k>3.5&&k<4.5){float b=.5+.5*sin(uT*3.1416+ph*2.1),c=nv(vec2(ph*3.7,uT*1.9+ph*13.));float h=.10+.88*(c*.72+b*.28)*(.55+.45*nv(vec2(ph*.9,uT*.35)));
            a=mix(.10,1.,1.-smoothstep(h-.02,h+.02,vPh.z));a+=.8*(1.-smoothstep(0.,.035,abs(vPh.z-h-.03)));}
          else if(k>4.5)a=.55+.6*pow(.5+.5*cos(uT*3.1416+ph*6.2832),4.);
          float dedans=1.-smoothstep(-1.2,1.2,length(vQ.xz-uC.xz)+max(0.,vQ.y-3.)*.3-uR);
          a*=uAl*dedans; vec3 vit=uVi*(.7+.5*nv(vQ.xy*.35+vQ.z));
          vec3 al=diffuseColor.rgb*uEc*mix(.72,1.,uNt); if(k<.5||k>1.5)vit=mix(vit,diffuseColor.rgb*.45,.6);
          diffuseColor.rgb=mix(vit,al,min(a,1.))+al*max(a-1.,0.); }`);
    });
  }
  // ---------- raccourcis de pose ----------
  mur(g, coul, o) { this.pierre.verse(g, coul, o); }
  feu(g, coul, ph, o = {}) { this.feux.verse(g, coul, { ...o, ph }); }
  flaque(x, y, z, r, coul, force = 1) { // halo de lampe posé au sol ou au mur
    const g = new T.PlaneGeometry(2 * r, 2 * r, 1, 1); poser(g, [x, y, z], [-PI / 2, 0, 0]); const u = [[0, 1], [1, 1], [0, 0], [1, 0]], c = C(coul).multiplyScalar(force);
      let i = 0;
    const s = this.halo; g.computeVertexNormals(); const p = g.attributes.position; for (; i < 4; i++) { s.p.push(p.getX(i), p.getY(i), p.getZ(i));
      s.n.push(u[i][0], u[i][1], 0); s.c.push(c.r, c.g, c.b); s.b.push(0); s.h.push(0, 0, 0); } for (const k of g.index.array) s.i.push(k + s.nb); s.nb += 4;
  }
  halo3(x, y, z, r, coul, force = 1) { // halo vertical tourné vers l'entrée de la rue
    const s = this.halo, c = C(coul).multiplyScalar(force); [[-1, 1, 0, 1], [1, 1, 1, 1], [-1, -1, 0, 0], [1, -1, 1, 0]].forEach(([a, b, u, v]) => { s.p.push(x + a * r,
      y + b * r, z); s.n.push(u, v, 0); s.c.push(c.r, c.g, c.b); s.b.push(0); s.h.push(0, 0, 0); });
    s.i.push(s.nb, s.nb + 2, s.nb + 1, s.nb + 2, s.nb + 3, s.nb + 1); s.nb += 4;
  }
  obstacle(x, z, a, b) { this.murs.push(b === undefined ? { x, z, r: a } : { x, z, a, b }); }
  // ---------- fin de construction : un maillage par seau ----------
  coule({ reflets = true } = {}) {
    const maille = (s, m, ombre) => { const g = s.geo(), o = new T.Mesh(g, m); o.castShadow = ombre; o.receiveShadow = true; o.frustumCulled = false; this.g.add(o);
      return o; };
    const a = this.mMur = maille(this.pierre, this.matMur(), true), f = maille(this.feux, this.matFeu(), false), q = maille(this.repere, this.matMur(false, .5), false),
      l = maille(this.loin, a.material, false);
    this.compte = Object.fromEntries(Object.entries({ pierre: a, feux: f, repere: q, loin: l }).map(([k, o]) => [k, o.geometry.index.count / 3]));
    const mr = this.matMur(true); if (reflets) for (const [o, m] of [[a, mr], [q, mr], [f, this.matFeu(true)]]) { const r = new T.Mesh(o.geometry, m);
      r.frustumCulled = false; r.userData.sansTrait = true; this.g.add(r); }
    const h = new T.Mesh(this.halo.geo(), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U,
      ...this.u }, vertexShader: `attribute vec3 color;varying vec3 c;varying vec2 v;varying float a;uniform vec3 uC;uniform float uR;void main(){c=color;v=normal.xy*2.-1.;
      vec4 m=modelMatrix*vec4(position,1.);a=1.-smoothstep(-1.,1.,length(m.xz-uC.xz)-uR);gl_Position=projectionMatrix*viewMatrix*m;}`, fragmentShader: `varying vec3 c;
      varying vec2 v;varying float a;uniform float uAl,uNt;void main(){float r=length(v);float k=pow(max(0.,1.-r),1.7);gl_FragColor=vec4(c*k*a*uAl*(.12+.88*uNt),1.);}` }));
    h.frustumCulled = false; h.renderOrder = 3; this.g.add(h); this.pierre = this.repere = this.loin = this.feux = this.halo = null;
  }
  // ---------- sol : la peinture vient du fragment `peinture` (variables : vQ, d = écart au chemin, fl = eau 0..1, col) ----------
  terrain({ x0 = -75, x1 = 75, z0 = -60, z1 = 50, peinture, sol, cle }) {
    const nx = 30, nz = Math.ceil((z1 - z0) / .5), g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sol(0, p.getZ(i))); g.computeVertexNormals();
    const m = enrichir(vivant(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .9, transparent: true })), 'sol' + cle, s => {
      Object.assign(s.uniforms, this.u); s.fragmentShader = s.fragmentShader.replace('#include <common>',
        '#include <common>\nuniform float uT,uAl,uNt,uEc;uniform vec3 uCi;' + BRUIT)
        .replace('#include <color_fragment>', `#include <color_fragment>\nfloat fl=0.;vec3 lu=vec3(0.),col=vec3(.5);{${peinture}}diffuseColor.rgb=col;`)
        .replace('#include <opaque_fragment>', `float vuE=length(vQ.xz-uC.xz)-uR,ded=1.-smoothstep(-1.2,1.2,vuE);
        vec3 re=normalize(vViewPosition);float fr=pow(1.-saturate(dot(re,normalize(vNormal))),2.);
        outgoingLight=mix(outgoingLight,uCi*.55+outgoingLight*.15,fl*.75);diffuseColor.a=1.-fl*(.42+.34*fr);outgoingLight+=lu*uAl*ded;
        #include <opaque_fragment>`);
    });
    const o = new T.Mesh(g, m); o.receiveShadow = true; o.renderOrder = -2; o.frustumCulled = false; this.g.add(o); return o;
  }
  eau(x0, x1, z0, z1, y, teinte = 0x2f6fa8, sens = 1) { // eau peinte : reflets visibles au travers, traits clairs qui glissent
    const g = new T.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
    const m = this.mEau ??= {}, c = C(teinte), k = `${teinte}${sens}`; const M = m[k] ??= enrichir(vivant(new T.MeshBasicMaterial({ color: c, transparent: true })), 'eau',
      s => {
      Object.assign(s.uniforms, this.u); s.uniforms.uSe = { value: sens };
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT,uSe;uniform vec3 uCi;' + BRUIT)
        .replace('#include <opaque_fragment>', `vec2 w=mix(vQ.zx,vQ.xz,step(0.,uSe));float o1=nv(w*vec2(.35,1.5)+vec2(uT*.25,uT*.1)),o2=nv(w*vec2(.6,2.6)-vec2(uT*.2,0.));
        float t=smoothstep(.62,.66,o1*.6+o2*.4);vec3 re=normalize(cameraPosition-vQ);float fr=pow(1.-saturate(re.y),2.);
        outgoingLight=mix(outgoingLight*(.35+uCi*1.1),uCi,.25+.35*fr)+uCi*t*.45;diffuseColor.a=.62-.2*fr+t*.3;
        #include <opaque_fragment>`);
    }); const o = new T.Mesh(g, M); o.renderOrder = -3; this.g.add(o); return o;
  }
  // ---------- grands cumulus peints ----------
  cumulus(liste) { // [angle, hauteur, taille, distance]
    const s = new Seau, blanc = C(0xffffff); for (const [a, y, e, R] of liste) {
      const cx = sin(a) * R, cz = -cos(a) * R, n = 17; for (let i = 0; i < n;
        i++) { const u = i / (n - 1) * 2 - 1, etage = i % 3, r = e * (.52 - .3 * abs(u)) * al(.75, 1.15) * (1 - etage * .14), g = new T.IcosahedronGeometry(r, 3),
        lx = u * e * 1.55 + al(-.1, .1) * e, ly = (etage * .34 * (1 - abs(u) * .9) + al(0, .08)) * e;
        g.computeVertexNormals(); g.translate(lx, ly, al(-.2, .2) * e);
          g.attributes.position.array.forEach((v, k, A) => { if (k % 3 === 1 && v < -.12 * e) A[k] = -.12 * e + (v + .12 * e) * .12; }); const ca = cos(-a), sa = sin(-a);
        s.verse(g, blanc, { passe: (p, w) => { const h = p.y / e; let x = p.x * ca + p.z * sa, z = -p.x * sa + p.z * ca; p.set(cx + x, y + p.y, cz + z);
          x = w.x * ca + w.z * sa; z = -w.x * sa + w.z * ca; w.set(x, w.y, z); p.h = h; }, ph: [0, 0, (x, yy) => yy / e] }); }
    }
    const m = new T.ShaderMaterial({ transparent: true, uniforms: { uN1: { value: C(0xffffff) }, uN2: { value: C(0x99aadd) }, uB: { value: C(0xffffff) },
      uL: { value: V(-.5, .7, .4) }, uV: this.vieU }, vertexShader: `attribute vec3 ph;varying vec3 vN;varying float h;void main(){vN=normal;h=ph.z;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 vN;varying float h;uniform vec3 uN1,uN2,uB,uL;uniform float uV;void main(){vec3 n=normalize(vN);
        float l=dot(n,normalize(uL))*.75+h*.55+n.y*.2;vec3 c=mix(uN2,mix(uN2,uN1,.62),smoothstep(.0,.2,l));c=mix(c,uN1,smoothstep(.36,.62,l));
        c=mix(uB,c,smoothstep(-.15,.5,h)*.6+.3);
      float g=dot(c,vec3(.3,.59,.11));c=mix(g*vec3(.46,.56,.78)*.66,c,uV);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    m.transparent = false; const o = this.nuages = new T.Mesh(s.geo(), m); o.frustumCulled = false; o.renderOrder = -4; this.g.add(o);
  }
  // ---------- points : fumées, brume, papillons ----------
  fumees(sources) { // [x, y, z, taille, montée, couleur, opacité]
    const n = 9, N = sources.length * n, p = new Float32Array(N * 3), d = new Float32Array(N * 4), c = new Float32Array(N * 4); let i = 0;
    for (const [x, y, z, e, m, k, o] of sources) for (let j = 0; j < n; j++, i++) { p.set([x, y, z], i * 3); d.set([j / n + al(0, .05), e, m, al(0, 6)], i * 4);
      const q = C(k); c.set([q.r, q.g, q.b, o], i * 4); }
    this.points(p, { d: [d, 4], k: [c, 4] }, `attribute vec4 d,k;varying vec4 q;varying float a;uniform float uT,uR,uP,uVie;uniform vec3 uC;
      void main(){float f=fract(uT*.07*(.7+.3*fract(d.w))+d.x);vec3 w=position;w.y+=f*d.z;w.x+=(sin(f*4.+d.w)*.22+f*.35)*d.y*1.2;w.z+=cos(f*3.+d.w)*.2*d.y;q=k;
      a=k.a*smoothstep(0.,.15,f)*(1.-smoothstep(.35,1.,f))*mix(.25,1.,uVie);vec4 m=modelViewMatrix*vec4(w,1.);gl_PointSize=min(uP*d.y*(.45+f*1.5)*1100./-m.z,420.);
      gl_Position=projectionMatrix*m;}`,
      `uniform sampler2D uM;uniform vec3 uFu;varying vec4 q;varying float a;void main(){float t=texture2D(uM,gl_PointCoord).a;gl_FragColor=vec4(q.rgb*uFu,t*a);
        \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`, T.NormalBlending, [[0, 1], [.35, .75], [.7, .25], [1, 0]]);
  }
  papillons(n, coul, { x = 15, y0 = .5, y1 = 7, z0 = -58, z1 = 18, taille = 1 } = {}) {
    n = floor(n * this.dense); const p = new Float32Array(n * 3), d = new Float32Array(n), c = new Float32Array(n * 3), L = coul.map(C); for (let i = 0; i < n;
      i++) { p.set([al(-x, x), y0 + (y1 - y0) * pow(al(), 1.5), al(z0, z1)], i * 3); d[i] = al(0, 40); L[floor(al(0, L.length))].toArray(c, i * 3); }
    this.points(p, { d: [d, 1], k: [c, 3] }, `attribute float d;attribute vec3 k;varying vec3 q;varying float a;uniform float uT,uR,uP,uVie;uniform vec3 uC;
      void main(){vec3 w=position+vec3(sin(uT*.5+d),sin(uT*.8+d*2.)*.45,cos(uT*.4+d*1.3))*.9;q=k;
      a=(.35+.65*pow(.5+.5*sin(uT*1.6+d*3.),2.))*smoothstep(uR+.6,uR-1.,length(w.xz-uC.xz));vec4 m=modelViewMatrix*vec4(w,1.);
      gl_PointSize=uP*${taille.toFixed(2)}*(110.+90.*fract(d))/-m.z;gl_Position=projectionMatrix*m;}`,
      `uniform sampler2D uM;uniform float uT,uNt;varying vec3 q;varying float a;void main(){vec2 v=gl_PointCoord*2.-1.;float ail=abs(sin(uT*7.+q.x*9.))*.6+.4;
        vec2 w=vec2(abs(v.x)/ail,v.y);float f=smoothstep(.34,.2,length((w-vec2(.3,-.16))*vec2(1.,1.15)))+smoothstep(.24,.12,length(w-vec2(.22,.2)));
        float t=texture2D(uM,gl_PointCoord).a;gl_FragColor=vec4(q*1.6,(min(f,1.)*.95+t*.35)*a*(.55+.45*uNt));}`, T.AdditiveBlending, [[0, .8], [.2, .35], [1, 0]]);
  }
  points(p, att, vs, fs, blending, degrade) {
    const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3));
      for (const [k, [a, t]] of Object.entries(att)) g.setAttribute(k, new T.BufferAttribute(a, t));
    const tx = imageRond(degrade); this.jeter.push(tx); const o = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { ...U,
      ...this.u, uM: { value: tx } }, vertexShader: vs, fragmentShader: fs })); o.frustumCulled = false; o.renderOrder = 4; this.g.add(o); return o;
  }
  // ---------- passants : manteau, tête, chapeau ; ils vont et viennent le long d'un segment ----------
  passants(liste, couleurs, chapeau = true) { // [x0, z0, x1, z1, vitesse]
    const s = new Seau, b = C(0xffffff), peau = C(0xe8b890), f = C(0x3a2c44);
      s.verse(poser(tour([[.0, 0], [.34, .02], [.3, .5], [.21, 1.05], [.12, 1.28], [0, 1.3]], 10), [0, .22, 0]), b); s.verse(poser(boule(.17, 10, 8), [0, 1.68, 0]), peau);
    for (const k of [-1, 1]) { s.verse(poser(cyl(.05, .06, .3, 6), [k * .1, .14, 0]), f); s.verse(poser(cyl(.05, .06, .62, 6), [k * .25, 1.12, 0], [0, 0, k * .22]), b); }
    if (chapeau) { s.verse(poser(cyl(.3, .32, .04, 12), [0, 1.78, 0]), f); s.verse(poser(cyl(.16, .19, .2, 10), [0, 1.9, 0]), f);
      } else s.verse(poser(boule(.2, 10, 8), [0, 1.74, -.04]), f);
    const m = new T.InstancedMesh(s.geo(), enrichir(vivant(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })), 'gens',
      q => { // seul le manteau (blanc) prend la couleur du passant
      q.vertexShader = q.vertexShader.replace('#include <color_vertex>', 'vColor=color;if(color.r+color.g+color.b>2.98)vColor*=instanceColor;');
        }), liste.length), c = new T.Color; liste.forEach((_, i) => m.setColorAt(i, c.set(couleurs[i % couleurs.length]))); m.castShadow = true; m.frustumCulled = false;
        this.g.add(m); this.gens = { m, L: liste, t: 0 }; this.#marche(0);
  }
  #marche(dt) {
    const G = this.gens; if (!G) return; G.t += dt * this.vie; G.L.forEach(([x0, z0, x1, z1, v, y], i) => { const L = hypot(x1 - x0, z1 - z0),
      u = (G.t * v + i * 3.7) % (2 * L), a = u < L, k = (a ? u : 2 * L - u) / L, x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;
      o1.position.set(x, (y ? (typeof y === 'function' ? y(x, z) : y) : this.sol(x, z)) + abs(sin(G.t * v * 4 + i)) * .05, z);
      o1.rotation.set(0, Math.atan2((x1 - x0) * (a ? 1 : -1), (z1 - z0) * (a ? 1 : -1)), sin(G.t * v * 4 + i) * .05); o1.scale.setScalar(1.05 + (i % 3) * .08);
      o1.updateMatrix(); G.m.setMatrixAt(i, o1.matrix); }); G.m.instanceMatrix.needsUpdate = true;
  }
  lampe(x, y, z, coul, force, portee = 16) { const l = new T.PointLight(coul, force, portee, 1.4); l.position.set(x, y, z); l.userData.f = force; this.g.add(l);
    this.lampes.push(l); return l; }
  // ---------- déplacement ----------
  bouger(x, z, r = .5) {
    for (let k = 0; k < 3; k++) {
      x = max(-14 + r, min(14 - r, x)); z = max(-58 + r, min(18 - r, z));
      for (const m of this.murs) {
        if (m.r !== undefined) { const dx = x - m.x, dz = z - m.z, d = hypot(dx, dz), R = m.r + r; if (d < R) { const q = d || 1; x = m.x + (d ? dx / q : 1) * R;
          z = m.z + (d ? dz / q : 0) * R; } continue; }
        const dx = x - m.x, dz = z - m.z, ax = m.a + r - abs(dx), az = m.b + r - abs(dz); if (ax <= 0 || az <= 0) continue; if (ax < az) x += (sign(dx) || 1) * ax;
          else z += (sign(dz) || 1) * az;
      }
    }
    return [max(-14 + r, min(14 - r, x)), max(-58 + r, min(18 - r, z))];
  }
  // ---------- heure et vie ----------
  heure(h) { this.h = ((h % 24) + 24) % 24; this.#accorde(); }
  etat(vie, rayon, x = 0, z = 0) { this.vie = this.vieU.value = vie; U.uR.value = rayon + 160 * lisse(.6, 1, vie); U.uC.value.set(x, 0, z); this.#accorde(); }
  #accorde() {
    let i = 0; while (i < CLES.length - 2 && CLES[i + 1][0] <= this.h) i++;
      const [h0, a] = CLES[i], [h1, b] = CLES[i + 1], t = lisse(h0, h1, this.h), v = this.vie,
      nom = o => o === NUIT ? 'nuit' : o === AUBE ? 'aube' : o === JOUR ? 'jour' : 'soir';
    const A = { ...a, ...this.teintes[nom(a)] }, B = { ...b, ...this.teintes[nom(b)] }, n = k => A[k] + (B[k] - A[k]) * t, c = k => C(A[k]).lerp(C(B[k]), t),
      u = this.ciel.material.uniforms, muet = k => { const q = c(k), l = q.r * .3 + q.g * .59 + q.b * .11;
      return C(0).setRGB(l * .44, l * .54, l * .76).multiplyScalar(.72).lerp(q, v); };
    for (const k of ['A', 'B', 'D', 'E', 'N1', 'N2', 'CA']) { const q = c(k); u['u' + k].value.set(q.r, q.g, q.b);
      } u.uAstre.value.set(...[0, 1, 2].map(k => A.astre[k] + (B.astre[k] - A.astre[k]) * t)); u.uRA.value = n('RA'); u.uEt.value = n('Et') * (.35 + .65 * v);
      u.uNu.value = n('Nu');
    const nuit = n('nuit'), f = muet('brume'); this.nuit = nuit; this.s.fog.color.copy(f); this.s.fog.near = 26 + 12 * v; this.s.fog.far = 190 + 60 * v;
      this.dir.set(...[0, 1, 2].map(k => A.sd[k] + (B.sd[k] - A.sd[k]) * t));
    this.hemi.color.copy(c('hc')); this.hemi.groundColor.copy(c('hs')); this.hemi.intensity = n('hi') * (1.55 - .55 * v) + 1.2 * nuit * (1 - v);
      this.soleil.color.copy(c('sc')); this.soleil.intensity = n('si') * (.8 + .2 * v); this.appoint.intensity = .9;
    const q = this.u; q.uAl.value = v * (.5 + .5 * lisse(0, .5, nuit)); q.uNt.value = nuit; q.uOc.value = .2 + .62 * nuit; q.uEc.value = 1.15 + .35 * nuit;
      q.uVi.value.copy(muet('D')).multiplyScalar(.55).lerp(muet('B'), .3); q.uCi.value.copy(muet('B')).lerp(muet('A'), .3);
      q.uFu.value.copy(muet('c1')).lerp(C(0xffffff), .3 * (1 - nuit));
    for (const l of this.lampes) l.intensity = l.userData.f * v * (.12 + .88 * nuit);
    if (this.nuages) { const w = this.nuages.material.uniforms; w.uN1.value.copy(c('c1')); w.uN2.value.copy(c('c2')); w.uB.value.copy(c('B'));
      w.uL.value.copy(this.dir).normalize(); }
    this.accord?.(v, nuit); this.#suit();
  }
  #suit() { this.soleil.position.copy(this.soleil.target.position).add(this.dir).addScaledVector(this.dir, .9); } // le jeu déplace soleil.target sur le joueur
  maj(dt, t) {
    U.uT.value = t; const h = globalThis.innerHeight || 700; this.u.uP.value = h / 700 * min(2, globalThis.devicePixelRatio || 1); this.#suit();
      if (this.nuages) this.nuages.rotation.y = sin(t * .004) * .12; this.#marche(dt); this.vivre?.(dt, t);
  }
  dispose() {
    this.s.remove(this.g); this.s.fog = null; const vus = new Set; this.g.traverse(o => { if (o.geometry) vus.add(o.geometry); if (o.material) { vus.add(o.material);
      if (o.material.map) vus.add(o.material.map); } if (o.isInstancedMesh) vus.add(o); if (o.isLight && o.shadow) o.shadow.dispose?.(); });
    vus.forEach(o => o.dispose()); this.jeter.forEach(o => o.dispose());
  }
  region(lieux) { const s = this; return { g: s.g, nom: s.nom, soleil: s.soleil, lieux, sol: (x, z) => s.sol(x, z), bouger: (x, z, r) => s.bouger(x, z, r),
    etat: (...a) => s.etat(...a), heure: h => s.heure(h), maj: (d, t) => s.maj(d, t), dispose: () => s.dispose(), ville: s }; }
}

// ---------- bâtiment : section arrondie, profil libre, éléments collés aux façades et déformés avec elles ----------
export class Bati {
  // l largeur, p profondeur, h hauteur, n carrure (2 rond, 8 presque carré), profil(t) échelle selon la hauteur 0..1, penche décalage du sommet
  constructor(v, { x, z, y, ry = 0, l, p, h, n = 7, profil = () => 1, penche = 0, seau, torsion = 0, base }) {
    Object.assign(this, { v, x, z, y: y ?? v.niveau(z), ry, l, p, h, n, profil, penche, torsion, s: seau || v.pierre }); this.base = base ?? this.y;
    const c = cos(ry), s = sin(ry); this.passe = (q, w) => { const t = q.y / h, e = profil(max(0, min(1, t))), T0 = torsion * t, ct = cos(T0), st = sin(T0);
      let X = q.x * e + penche * t * t, Z = q.z * e; if (torsion) [X, Z] = [X * ct + Z * st, -X * st + Z * ct]; q.set(x + X * c + Z * s, this.y + q.y, z - X * s + Z * c);
      let a = w.x, b = w.z; if (torsion) [a, b] = [a * ct + b * st, -a * st + b * ct]; w.set(a * c + b * s, w.y, -a * s + b * c); };
  }
  bord(a, e = 1) { const k = 2 / this.n, c = cos(a), s = sin(a); return [sign(c) * pow(abs(c), k) * this.l / 2 * e, sign(s) * pow(abs(s), k) * this.p / 2 * e]; }
  // anneaux [y, échelle, couleur], normales lissées ; ferme pose un couvercle
  loft(rangs, { K = 40, ferme = true, lum, ph } = {}) {
    const P = [], I = [], col = [], g = new T.BufferGeometry; for (const [y, e, c] of rangs) for (let k = 0; k <= K;
      k++) { const [a, b] = this.bord(k / K * P2 + PI / 4, e); P.push(a, y, b); col.push(C(c)); }
    for (let i = 0; i < rangs.length - 1; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    if (ferme) { const [y, e, c] = rangs.at(-1), o = P.length / 3; P.push(0, y, 0); col.push(C(c)); for (let k = 0; k <= K;
      k++) { const [a, b] = this.bord(k / K * P2 + PI / 4, e); P.push(a, y, b); col.push(C(c)); } for (let k = 0; k < K; k++) I.push(o, o + k + 2, o + k + 1); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const n = g.attributes.normal, m = K + 1;
    for (let i = 0; i < rangs.length; i++) { const a = i * m, b = a + K, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = hypot(x, y,
      z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); }
    let i = 0; (lum ? this.v.feux : this.s).verse(g, () => col[i++], { passe: this.passe, base: this.base, ph }); return this;
  }
  // repère d'une façade : face 0 avant, 1 droite, 2 arrière, 3 gauche ; a le long du mur, y, d vers l'extérieur
  repere(face, a) {
    const cote = face % 2, L = cote ? this.p : this.l, D = cote ? this.l : this.p, n = this.n, q = min(.995, abs(2 * a / L)), z = D / 2 * pow(1 - pow(q, n), 1 / n),
      gx = sign(a) * pow(q, n - 1) / L, gz = pow(2 * z / D, n - 1) / D;
    return [z, Math.atan2(gx, gz)];
  }
  colle(g, face, a, y, d, coul, { lum, r = [0, 0, 0], plat = false } = {}) {
    if (r[0] || r[1] || r[2]) poser(g, [0, 0, 0], r); const [z, t] = this.repere(face, a), A = face * PI / 2, f = plat ? 0 : t, c = cos(f), s = sin(f), C1 = cos(A),
      S1 = sin(A);
    const passe = (q, w) => { const X = q.x * c + (q.z + d) * s + a, Z = -q.x * s + (q.z + d) * c + z; q.set(X * C1 + Z * S1, q.y + y, -X * S1 + Z * C1);
      const u = w.x * c + w.z * s, k = -w.x * s + w.z * c; w.set(u * C1 + k * S1, w.y, -u * S1 + k * C1); this.passe(q, w); };
    (lum ? this.v.feux : this.s).verse(g, coul, { passe, base: this.base, ph: lum }); return this;
  }
  monde(face, a, y, d = 0) { const [z] = this.repere(face, a), A = face * PI / 2, Z = z + d, q = new T.Vector3(a * cos(A) + Z * sin(A), y, -a * sin(A) + Z * cos(A)),
    w = new T.Vector3(0, 0, 1); this.passe(q, w); return q; }
}

// ---------- tubes de néon : lettres et dessins en traits, dans un carré de 1 ----------
const LET = {
  A: [[0, 0, .3, 1, .6, 0], [.12, .4, .48, .4]], B: [[0, 0, 0, 1, .42, .95, .45, .6, 0, .52, .5, .45, .5, .08, 0, 0]], C: [[.55, .85, .3, 1, .03, .7, .03, .3, .3, 0, .55,
    .15]], D: [[0, 0, 0, 1, .4, .85, .55, .5, .4, .12, 0, 0]],
  E: [[.5, 1, 0, 1, 0, 0, .5, 0], [0, .52, .4, .52]], F: [[.5, 1, 0, 1, 0, 0], [0, .52, .4, .52]], G: [[.55, .85, .3, 1, .03, .7, .03, .3, .3, 0, .55, .2, .55, .45, .32,
    .45]], I: [[.1, 0, .1, 1]], L: [[0, 1, 0, 0, .5, 0]], M: [[0, 0, .06, 1, .35, .4, .64, 1, .7, 0]],
  N: [[0, 0, 0, 1, .52, 0, .52, 1]], O: [[.3, 1, .03, .7, .03, .3, .3, 0, .57, .3, .57, .7, .3, 1]], R: [[0, 0, 0, 1, .45, .92, .45, .58, 0, .5, .5, 0]], S: [[.5, .87, .25,
    1, .03, .78, .25, .52, .5, .25, .25, 0, 0, .14]], T: [[0, 1, .6, 1], [.3, 1, .3, 0]], U: [[0, 1, 0, .25, .27, 0, .54, .25, .54, 1]], V: [[0, 1, .3, 0, .6, 1]], W: [[0,
    1, .16, 0, .38, .7, .6, 0, .76, 1]],
};
export const DESSINS = {
  croche: [[.3, .16, .2, .02, .02, .06, .06, .24, .24, .28, .34, .16, .34, 1, .5, .72, .66, .6, .58, .38]],
  doubles: [[.24, .14, .12, 0, 0, .1, .1, .24, .24, .18, .24, .95, .84, 1.06, .84, .24, .72, .1, .6, .2, .7, .34, .84, .28], [.24, .76, .84, .88]],
  lune: [[.7, .95, .3, .92, .06, .6, .1, .25, .4, .02, .75, .08, .48, .3, .42, .65, .7, .95]],
  tasse: [[.05, .55, .1, .2, .25, .05, .55, .05, .7, .2, .75, .55, .05, .55], [.74, .48, .95, .45, .92, .22, .7, .22], [.28, .68, .36, .8, .26, .9, .34, 1.02], [.52, .68,
    .6, .8, .5, .9, .58, 1.02]],
  chat: [[.1, .05, .06, .5, .1, .95, .3, .75, .55, .75, .75, .95, .8, .5, .72, .05, .1, .05], [.24, .5, .32, .56, .38, .5], [.5, .5, .56, .56, .64, .5], [.4, .34, .44, .3,
    .48, .34]],
  trompette: [[0, .5, .95, .5, 1.2, .72, 1.2, .28, .95, .5], [.25, .5, .2, .3, .35, .22, .7, .22, .8, .36, .72, .5], [.38, .5, .38, .72], [.52, .5, .52, .72], [.66, .5,
    .66, .72]],
  etoile: [arcEt()], onde: [[0, .5, .12, .8, .24, .5, .36, .1, .5, .5, .62, 1, .76, .5, .88, .25, 1, .5]], coeur: [[.5, .05, .06, .5, .08, .85, .3, .95, .5, .72, .7, .95,
    .92, .85, .94, .5, .5, .05]],
  poisson: [[0, .5, .3, .78, .62, .66, .95, .85, .88, .5, .95, .15, .62, .34, .3, .22, 0, .5], [.2, .58, .23, .6]],
};
function arcEt() { const L = []; for (let i = 0; i <= 10; i++) { const a = PI / 2 + i * PI / 5, r = i % 2 ? .22 : .5; L.push(.5 + cos(a) * r, .5 + sin(a) * r); } return L;
  }
export function neon(traits, r = .035, e = 1) { // renvoie des géométries de tubes centrées en bas à gauche
  return traits.map(t => { const c = new T.CurvePath; let q = null; for (let i = 0; i < t.length; i += 2) { const p = V(t[i] * e, t[i + 1] * e, 0);
    if (q) c.add(new T.LineCurve3(q, p)); q = p; } return new T.TubeGeometry(c, max(6, t.length * 3), r, 5, false); });
}
export const mot = (m, vertical = false) => [...m].flatMap((l, i) => LET[l].map(t => t.map((v,
  k) => k % 2 ? v - (vertical ? i * 1.25 : 0) : v + (vertical ? .3 - largeur(l) / 2 : [...m].slice(0, i).reduce((a, x) => a + largeur(x) + .22, 0)))));
export const largeur = l => max(...LET[l].flatMap(t => t.filter((_, k) => k % 2 === 0)));
export const longueur = m => [...m].reduce((a, x) => a + largeur(x) + .22, -.22);
export const nuance = (c0, c1, y0, y1) => { const a = C(c0), b = C(c1); return (x, y) => mixe(a, b, (y - y0) / (y1 - y0)); };
export const varie = (c, d = .1) => C(c).multiplyScalar(al(1 - d, 1 + d));
export { br, V, al, C, mixe, lisse, T, U };
