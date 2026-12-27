import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { COULEURS } from './regles.js';
// Le Silence : hors du rayon, le décor perd ses couleurs et sa lumière.
const U = { uC: { value: new T.Vector3 }, uR: { value: 3 }, uB: { value: .5 } };
function silence(m) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <project_vertex>', `#include <project_vertex>
    vec4 q=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    q=instanceMatrix*q;
    #endif
    vQ=(modelMatrix*q).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;uniform vec3 uC;uniform float uR,uB;').replace('#include <opaque_fragment>', `
    vec2 dq=vQ.xz-uC.xz;float an=atan(dq.y,dq.x);float e=length(dq)+max(0.,vQ.y-2.)*.35-uR+sin(an*5.+uC.x)*.22+sin(an*9.+vQ.y)*.14;
    float g=smoothstep(-.7,.7,e);float l=dot(outgoingLight,vec3(.3,.59,.11));
    outgoingLight=mix(outgoingLight,vec3(l)*vec3(.6,.68,.84),g);outgoingLight+=vec3(1.,.66,.3)*exp(-e*e*26.)*uB;
    #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'silence'; return m;
}
const M = (c, o = {}) => silence(new T.MeshStandardMaterial({ color: c, roughness: .7, ...o })), lum = (c, i = 2) => M(c, { emissive: c, emissiveIntensity: i });
const boite = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), cyl = (a, b, h, n = 20) => new T.CylinderGeometry(a, b, h, n), sph = r => new T.SphereGeometry(r, 20, 14);
const violon = (() => { const h = [[0, 3.1], [.75, 3.02], [1.45, 2.5], [1.5, 1.75], [1.08, 1.05], [.98, .3], [1.2, -.4], [1.8, -1.1], [1.95, -2], [1.4, -2.9], [.6, -3.15]], p = [...h, [0, -3.18], ...h.slice(1).reverse().map(([x, y]) => [-x, y])].map(a => new T.Vector2(...a)), s = new T.Shape; s.moveTo(p[0].x, p[0].y); s.splineThru([...p.slice(1), p[0]]); return s; })();
export class Monde {
  constructor(canvas) {
    this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.toneMapping = T.ACESFilmicToneMapping; this.r.shadowMap.type = T.PCFSoftShadowMap;
    this.s = new T.Scene; this.s.background = new T.Color(0x070c17); this.s.fog = new T.Fog(0x070c17, 17, 46); this.cam = new T.PerspectiveCamera(38, 1, .1, 90);
    this.s.add(new T.HemisphereLight(0x6f92d6, 0x1c1626, 1.05)); const k = this.lune = new T.DirectionalLight(0x9dbcff, 1.1); k.position.set(-10, 15, 9); Object.assign(k.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, far: 45 }); k.shadow.bias = -.0005; k.shadow.normalBias = .04; k.shadow.mapSize.set(2048, 2048); this.s.add(k, k.target);
    const b = new T.DirectionalLight(0x86a8ff, 1.1); b.position.set(6, 8, -10); this.s.add(b);
    this.lampe = new T.PointLight(0xffb870, 9, 10, 1.5); this.s.add(this.lampe);
    this.comp = new EffectComposer(this.r, new T.WebGLRenderTarget(4, 4, { samples: 4, type: T.HalfFloatType })); this.comp.addPass(new RenderPass(this.s, this.cam)); this.bloom = new UnrealBloomPass(new T.Vector2(256, 256), .42, .6, .9); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass);
    this.froide = new T.PointLight(0xe4e2f4, 0, 14, 1.4); this.s.add(this.froide); this.fx = []; this.pos = new T.Vector3; this.vise = new T.Vector3; this.secousse = 0; this.eclat = 0; this.rayon = 3; this.t = 0; this.luminosite = 1; this.basse = false;
    addEventListener('resize', () => this.taille()); this.qualite(false);
  }
  taille() { const w = innerWidth, h = innerHeight, d = this.basse ? 1 : Math.min(2, devicePixelRatio); this.r.setPixelRatio(d); this.r.setSize(w, h, false); this.comp.setPixelRatio(d); this.comp.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  qualite(basse) { this.basse = basse; this.r.shadowMap.enabled = !basse; this.lune.castShadow = !basse; this.s.traverse(o => o.material && (o.material.needsUpdate = true)); this.taille(); }
  aj(geo, m, x = 0, y = 0, z = 0, p = this.g, ombre = true) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; p.add(o); return o; }
  // ------------------------------------------------------------ décor
  construire(salle, i, ouverte) {
    if (this.g) { this.s.remove(this.g); this.g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
    const g = this.g = new T.Group; this.s.add(g); this.salle = salle; this.obst = []; this.lampes = []; this.cordes = [];
    const { l, p } = salle, zf = -p / 2, aj = this.aj.bind(this);
    const mur = [0x2f4d5c, 0x2d4a63, 0x4a4038, 0x3a3858, 0x2c4f50, 0x35506a, 0x4a3a4c, 0x2e4450][i], tapis = [0x7d2a2a, 0x1f5a5e, 0x6a4524, 0x7a2540, 0x7a4a1e, 0x24685c, 0x7a3a5c, 0x1f5f6a][i], bois = i === 2 || i === 6;
    const m = this.mt = { mur: M(mur), mur2: M(new T.Color(mur).multiplyScalar(.7)), laiton: M(0xd09a48, { metalness: .35, roughness: .35 }), bois: M(0x9c4a22, { roughness: .4 }), sombre: M(0x3a1f18), ivoire: M(0xf3e6c8, { roughness: .45 }), ebene: M(0x1c1a20, { roughness: .35 }) };
    const sol = new T.InstancedMesh(boite(.96, .4, .96), M(0xffffff, { roughness: .42 }), l * p), mx = new T.Matrix4, c = new T.Color; let k = 0; const al = n => { const x = Math.sin(n * 127.1 + i * 31) * 43758.5; return x - Math.floor(x); };
    for (let x = 0; x < l; x++) for (let z = 0; z < p; z++) { mx.setPosition(x - l / 2 + .5, -.2 + (al(k) - .5) * .06, z - p / 2 + .5); sol.setMatrixAt(k, mx); c.set(Math.abs(x - l / 2 + .5) < 1.6 ? tapis : bois ? ((x >> 1) + z) % 2 ? 0x5c4a3c : 0x4d3e34 : (x + z) % 2 ? 0x3f5f6b : 0x34505e).offsetHSL(0, 0, (al(k + 999) - .5) * .06); sol.setColorAt(k++, c); } sol.receiveShadow = true; g.add(sol); aj(boite(l + .5, 1.2, p + .5, .1), m.mur2, 0, -1.02);
    // mur du fond percé de fenêtres, porte au centre
    const grand = i % 4 === 3, h = grand ? 10 : 8, sh = new T.Shape; sh.moveTo(-l / 2, 0); sh.lineTo(l / 2, 0); sh.lineTo(l / 2, h); sh.lineTo(-l / 2, h); const fen = grand ? [-8.4, -5, 5, 8.4] : i === 6 ? [-5.2, 5.2] : [-6.4, 6.4];
    for (const x of fen) { const q = new T.Path; q.moveTo(x - 1.15, 1.2); q.lineTo(x - 1.15, 4.6); q.absarc(x, 4.6, 1.15, Math.PI, 0, true); q.lineTo(x + 1.15, 1.2); sh.holes.push(q); }
    aj(new T.ExtrudeGeometry(sh, { depth: .7, bevelEnabled: false, curveSegments: 16 }), m.mur, 0, 0, zf - .7); aj(new T.PlaneGeometry(120, 50), silence(new T.MeshBasicMaterial({ color: 0x24507a })), 0, 6, zf - 4, g, false);
    const notes = Object.values(COULEURS);
    for (const x of fen) {
      aj(new T.TorusGeometry(1.22, .09, 8, 32, Math.PI), m.laiton, x, 4.6, zf); for (let q = 0; q < 6; q++) this.cordes.push(aj(cyl(.022, .022, 4.6, 6), lum(notes[q % 4], 1.4), x - .85 + q * .34, 3.3, zf - .3, g, false));
      const ge = new T.BufferGeometry; ge.setAttribute('position', new T.Float32BufferAttribute([x - 1.1, 5.4, zf, x + 1.1, 5.4, zf, x + 2.5, .04, zf + 6, x + .3, .04, zf + 6], 3)); ge.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2)); ge.setIndex([0, 3, 1, 1, 3, 2]);
      g.add(new T.Mesh(ge, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float a=smoothstep(0.,.25,u.x)*smoothstep(1.,.75,u.x)*(.1+.9*u.y)*smoothstep(1.,.72,u.y);gl_FragColor=vec4(.3,.46,.75,a*.24);}' })));
    }
    for (const x of [-l / 2 + .5, -3.3, 3.3, l / 2 - .5]) { aj(cyl(.32, .38, h - .4), m.mur2, x, h / 2, zf + .3); aj(cyl(.52, .38, .4), m.laiton, x, h - .5, zf + .3); aj(cyl(.44, .55, .4), m.laiton, x, .2, zf + .3); }
    this.#porte(salle, zf); this.soufflets = []; [this.#hall, this.#galerie, this.#atelier, this.#grande, this.#passage, this.#voliere, this.#chambre, this.#tribune][i].call(this, l, p, zf);
    // brume et poussière
    for (let q = 0; q < 3; q++) { const o = new T.Mesh(new T.PlaneGeometry(l, p), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: this.tu ??= { value: 0 } }, vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying vec2 p;uniform float t;float h(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5);}float n(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}void main(){vec2 q=p*.45+vec2(t*.12,t*.05)+${(q * 1.7).toFixed(1)};float v=n(q)*.6+n(q*2.3)*.4;gl_FragColor=vec4(.16,.24,.4,smoothstep(.42,.85,v)*.13);}` })); o.rotation.x = -Math.PI / 2; o.position.y = .06 + q * .08; g.add(o); }
    const pp = new Float32Array(330); for (let q = 0; q < 110; q++) { pp[q * 3] = (al(q + 5) - .5) * l; pp[q * 3 + 1] = al(q + 77) * 6; pp[q * 3 + 2] = (al(q + 333) - .5) * p; } const pg = new T.BufferGeometry; pg.setAttribute('position', new T.BufferAttribute(pp, 3)); this.poussiere = new T.Points(pg, new T.PointsMaterial({ color: 0xffd99a, size: .06, transparent: true, opacity: .8, depthWrite: false })); g.add(this.poussiere);
    if (ouverte) this.ouvrirPorte(true);
  }
  #porte(s, zf) {
    const m = this.mt, P = this.porte = new T.Group; P.position.set(0, 0, zf + .15); this.g.add(P); this.battants = []; this.portePos = new T.Vector3(0, 0, zf);
    if (s.porte.orgue) { // façade de l'orgue : elle se lève quand la berceuse est juste
      const V = this.violon = new T.Group; V.position.set(0, 5.1, .1); P.add(V); const etain = M(0xb9c6cc, { metalness: .55, roughness: .32 });
      for (let i = 0; i < 15; i++) { const k = i - 7, a = Math.abs(k), h = 7.4 - a * .42 + (a % 3 === 0 ? 1.1 : 0), r = .2 + (a % 3 === 0 ? .06 : 0), x = k * .47; this.aj(cyl(r, r, h), i % 3 === 1 ? m.laiton : etain, x, h / 2 - 3.6, .1, V); this.aj(new T.ConeGeometry(r, .8, 20), i % 3 === 1 ? m.laiton : etain, x, -4, .1, V).rotation.x = Math.PI; this.aj(boite(r * 1.3, .3, .1, .02), m.ebene, x, -3.2, .1 + r * .93, V); this.cordes.push(this.aj(cyl(.03, .03, .5, 6), lum(Object.values(COULEURS)[i % 7], 1.8), x, -2.8, .13 + r, V, false)); }
      this.aj(boite(7.6, .5, .9), m.sombre, 0, -4.4, .1, V); this.aj(new T.TorusGeometry(3.7, .13, 8, 48, Math.PI), m.laiton, 0, 1.2, .3, V);
      for (const k of [-1, 1]) { this.aj(boite(.5, 4.2, .8), m.sombre, k * 3.8, 2.1, .1, P); this.aj(sph(.34), m.laiton, k * 3.8, 4.5, .1, P); } this.aj(boite(3.4, 1, 1.1), m.sombre, 0, .5, 1.9, P); for (let i = 0; i < 3; i++) { this.aj(boite(3, .14, .36, .03), m.ivoire, 0, 1.06 + i * .16, 2.2 - i * .3, P); for (let k = 0; k < 14; k++) if (k % 7 !== 2 && k % 7 !== 6) this.aj(boite(.1, .06, .22, .02), m.ebene, -1.32 + k * .205, 1.15 + i * .16, 2.13 - i * .3, P, false); } this.aj(boite(1.8, .16, .5), m.bois, 0, .7, 3.1, P);
      this.battants = [V]; this.portePos.z += 3; return;
    }
    if (s.porte.violon) {
      const V = this.violon = new T.Group; V.position.set(0, 5.1, .1); P.add(V); const a = this.aj(new T.ExtrudeGeometry(violon, { depth: .3, bevelSize: .14, bevelThickness: .14, bevelSegments: 3, curveSegments: 12 }), m.sombre, 0, 0, -.2, V); a.scale.set(1.13, 1.1, 1);
      this.aj(new T.ExtrudeGeometry(violon, { depth: .35, bevelSize: .12, bevelThickness: .12, bevelSegments: 4, curveSegments: 12 }), m.bois, 0, 0, .05, V);
      for (const k of [-1, 1]) this.aj(new T.TubeGeometry(new T.CatmullRomCurve3([[.55, .4], [.78, .27], [.72, -.25], [.9, -.8], [1.08, -.97]].map(([x, y]) => new T.Vector3(k * x, y, .58))), 24, .065, 8), lum(0xffb45a, 1.8), 0, 0, 0, V, false);
      this.aj(boite(.5, 4, .18), m.ebene, 0, 2.4, .7, V); this.aj(boite(1.1, .3, .2), m.ivoire, 0, -1, .7, V); ['La', 'Do', 'Mi', 'Sol'].forEach((n, i) => this.cordes.push(this.aj(cyl(.018, .018, 5.8, 6), lum(COULEURS[n], 2.4), -.17 + i * .115, 1.3, .86, V, false)));
      for (let i = 0; i < 4; i++) { for (let k = 0; k < 8; k++) this.aj(boite(.58, .3 + i * .3, .6, .04), m.ivoire, -2.05 + k * .586, .15 + i * .15, 2.6 - i * .6, P); for (const k of [0, 1, 3, 4, 5]) this.aj(boite(.3, .1, .34, .03), m.ebene, -1.76 + k * .586, .34 + i * .3, 2.45 - i * .6, P); }
      this.battants = [V]; this.portePos.z += 3; return;
    }
    this.aj(new T.TorusGeometry(1.5, .14, 8, 32, Math.PI), m.laiton, 0, 2.9, 0, P); for (const k of [-1, 1]) { this.aj(boite(.3, 2.9, .3), m.laiton, k * 1.5, 1.45, 0, P); }
    const q = new T.Shape; q.moveTo(0, 0); q.lineTo(1.4, 0); q.lineTo(1.4, 2.9); q.absarc(0, 2.9, 1.4, 0, Math.PI / 2, false);
    for (const k of [-1, 1]) { const b = new T.Group; b.position.set(k * 1.4, 0, 0); P.add(b); const o = this.aj(new T.ExtrudeGeometry(q, { depth: .14, bevelEnabled: false }), silence(new T.MeshStandardMaterial({ color: 0x7a3a1e, roughness: .5, side: T.DoubleSide })), -k * 1.4, 0, 0, b); o.scale.x = k; this.aj(boite(.8, 1.2, .08), m.sombre, -k * .72, 1.1, .16, b); this.aj(sph(.08), m.laiton, -k * 1.2, 1.5, .22, b); this.battants.push(b); }
    s.porte.notes.forEach((n, i) => this.cordes.push(this.aj(sph(.11), lum(COULEURS[n], 1.6), (i - (s.porte.notes.length - 1) / 2) * (s.porte.notes.length > 4 ? .4 : .5), 4.75, .15, P, false)));
  }
  ouvrirPorte(vite) { const d = this.salle.porte.violon ? null : 1; this.anim(vite ? .01 : 1.6, p => { const e = p * p * (3 - 2 * p); if (d) this.battants.forEach((b, i) => b.rotation.y = (i ? 1 : -1) * -1.75 * e); else this.violon.position.y = 5.1 + 8 * e; }); }
  lampeMetro(x, z) {
    const m = this.mt, g = new T.Group; g.position.set(x, 0, z); this.g.add(g); this.aj(cyl(.34, .74, 1.7, 4), m.sombre, 0, .95, 0, g).rotation.y = Math.PI / 4; this.aj(boite(1.25, .16, 1.25), m.laiton, 0, .08, 0, g); this.aj(boite(.56, .12, .56), m.laiton, 0, 1.83, 0, g); for (let i = 0; i < 5; i++) this.aj(boite(.2, .025, .03, .01), m.laiton, 0, .5 + i * .2, .52 - i * .05, g, false);
    const a = new T.Group; a.position.y = .5; g.add(a); this.aj(cyl(.03, .03, 2, 8), m.laiton, 0, 1, .56, a); const b = this.aj(sph(.2), new T.MeshStandardMaterial({ color: 0x5d6678, emissive: 0xffb75e, emissiveIntensity: 0 }), 0, 2, .56, a, false); const L = new T.PointLight(0xff9440, 0, 9, 1.7); L.position.set(0, 2.7, .7); g.add(L); this.lampes.push({ a, b, L, v: 0, but: 0, x, z }); this.obst.push([x, z, .85]);
  }
  #pupitre(x, z, r) { const m = this.mt, g = new T.Group; g.position.set(x, 0, z); g.rotation.y = r; this.g.add(g); this.aj(cyl(.045, .045, 1.4, 8), m.laiton, 0, .7, 0, g); this.aj(cyl(.06, .4, .12), m.laiton, 0, .06, 0, g); this.aj(boite(1, .7, .06), m.sombre, 0, 1.5, 0, g).rotation.x = -.4; this.aj(boite(.8, .56, .03, .01), m.ivoire, 0, 1.52, .05, g).rotation.x = -.4; this.obst.push([x, z, .5]); }
  #hall(l, p) { for (const k of [-1, 1]) { for (let i = 0; i < 9; i++) { const h = 2.6 + Math.sin(i / 8 * Math.PI) * 3, z = -6.6 + i * .8; this.aj(cyl(.28, .28, h), this.mt.laiton, k * (l / 2 - .6), h / 2 + .8, z); this.aj(new T.ConeGeometry(.28, .5, 16), this.mt.laiton, k * (l / 2 - .6), .55, z).rotation.x = Math.PI; } this.aj(boite(1.1, .5, 7.8), this.mt.sombre, k * (l / 2 - .6), .25, -3.4); this.obst.push([k * (l / 2 - .6), -3.4, 0, 1, 4]); this.lampeMetro(k * 5, 3.6); } this.lampeMetro(-4.4, -5); this.aj(cyl(.7, .95, .9, 8), this.mt.mur2, 0, .45); this.aj(cyl(.8, .8, .12, 8), this.mt.laiton, 0, .93); this.obst.push([0, 0, 1.05]); }
  #galerie(l, p) { for (const k of [-1, 1]) { for (const z of [-6, -1.6, 2.8, 7.2]) { const x = k * (l / 2 - .8); this.aj(cyl(.34, .4, 6.4), this.mt.mur2, x, 3.2, z); this.aj(cyl(.55, .4, .35), this.mt.laiton, x, 6.3, z); this.aj(cyl(.48, .58, .35), this.mt.laiton, x, .18, z); this.obst.push([x, z, .65]); } const f = Object.values(COULEURS); for (let i = 0; i < 14; i++) this.cordes.push(this.aj(cyl(.025, .025, 6, 6), lum(f[i % 4], 1.1), k * (l / 2 - .8), 3.1, -5.4 + i * .9, this.g, false)); this.lampeMetro(k * 6, -5.4); } this.lampeMetro(6, 5.4); this.#pupitre(-6, 2.4, .8); this.#pupitre(6.4, .4, -.9); this.#pupitre(-6.6, -1.6, 1); }
  #atelier(l, p) {
    const m = this.mt; for (const [x, z, r] of [[-7.4, -2, 0], [7.4, -2.6, 0], [-7.4, 3.6, 0]]) { this.aj(boite(2.2, .2, 3.2), m.bois, x, 1.15, z); for (const a of [-1, 1]) for (const b of [-1, 1]) this.aj(boite(.18, 1.1, .18), m.sombre, x + a * .9, .55, z + b * 1.35); for (let i = 0; i < 4; i++) this.aj(cyl(.05, .07, .5, 8), m.laiton, x - .6 + i * .4, 1.45, z - 1).rotation.z = (i - 1.5) * .4; const v = this.aj(new T.ExtrudeGeometry(violon, { depth: .9, bevelEnabled: false, curveSegments: 8 }), m.bois, x, 1.3, z + .3); v.scale.setScalar(.28); v.rotation.x = -Math.PI / 2; this.obst.push([x, z, 0, 1.4, 1.9]); }
    for (let i = 0; i < 6; i++) { const x = -5.2 + i * 2.08, a = this.aj(new T.ExtrudeGeometry(violon, { depth: .7, bevelEnabled: false, curveSegments: 8 }), i % 2 ? m.bois : m.sombre, x, 5.4 + (i % 2) * .5, -p / 2 + 1.6); a.scale.setScalar(.24); this.aj(cyl(.012, .012, 3, 5), m.laiton, x, 7.6, -p / 2 + 1.6, this.g, false); }
    for (const [x, z, r, h] of [[7.6, 2.4, 1, 1.1], [-7.8, 6.8, .8, .9]]) { this.aj(cyl(r, r, h, 28), m.bois, x, h / 2, z); this.aj(cyl(r * 1.02, r * 1.02, .08, 28), m.ivoire, x, h, z); this.aj(new T.TorusGeometry(r, .05, 6, 30), m.laiton, x, h, z).rotation.x = Math.PI / 2; this.obst.push([x, z, r + .3]); } this.lampeMetro(-4.6, -6.4); this.lampeMetro(4.6, -6.4); this.lampeMetro(5.4, 6);
  }
  #grande(l, p) { this.lampeMetro(-4.6, -7); this.lampeMetro(4.6, -7); this.lampeMetro(-6.6, 4); this.lampeMetro(6.6, 4); const ch = (x, z, r, t) => { const g = new T.Group; g.position.set(x, t ? .3 : 0, z); g.rotation.set(0, r, t ? 1.5 : 0); this.g.add(g); this.aj(boite(.8, .1, .8), this.mt.bois, 0, .75, 0, g); this.aj(boite(.8, 1, .1), this.mt.bois, 0, 1.3, .36, g); for (const a of [-1, 1]) for (const b of [-1, 1]) this.aj(boite(.08, .75, .08, .02), this.mt.sombre, a * .33, .37, b * .33, g); this.obst.push([x, z, .65]); }; [[-8.6, -4], [-8.8, -1.4], [-8.2, 1.4], [8.6, -4], [8.8, -1.2], [8.2, 1.6]].forEach(([x, z], i) => { ch(x, z, i * 1.3, i % 3 === 1); this.#pupitre(x + (x < 0 ? 1.5 : -1.5), z - .3, x < 0 ? .9 : -.9); }); this.obst.push([0, -p / 2 + 1.6, 0, 2.5, 1.5]); }
  #soufflet(x, z, r, e = 1) { // grand soufflet de cuir qui respire
    const m = this.mt, g = new T.Group; g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(e); this.g.add(g); this.aj(boite(2.3, .3, 1.7), m.bois, 0, .15, 0, g); const c = new T.Group; c.position.y = .3; g.add(c), g.userData.c = c; const cuir = M(0x7a2f2a, { roughness: .55 }), pli = M(0x3d1518);
    for (let i = 0; i < 7; i++) { this.aj(boite(2.1, .13, 1.5, .06), cuir, 0, .1 + i * .24, 0, c); this.aj(boite(1.8, .13, 1.22, .04), pli, 0, .22 + i * .24, 0, c, false); } const t = new T.Group; t.position.y = 2; g.add(t); this.aj(boite(2.3, .2, 1.7), m.bois, 0, 0, 0, t); this.aj(cyl(.1, .1, 1), m.laiton, 0, .5, 0, t); this.aj(sph(.2), m.laiton, 0, 1.05, 0, t);
    this.soufflets.push({ c, t, d: x + z }); this.obst.push([x, z, 0, 1.25 * e, 1.25 * e]);
  }
  #tuyau(pts, r = .16) { this.aj(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', .2), 40, r, 12), this.mt.laiton); }
  #passage(l, p) { for (const k of [-1, 1]) { this.#soufflet(k * (l / 2 - 1.7), -4.6, k * -Math.PI / 2); this.#soufflet(k * (l / 2 - 1.7), .2, k * -Math.PI / 2, .85); const x = k * (l / 2 - .5); this.#tuyau([[x, .4, 6], [x, 3.4, 5.6], [x, 3.7, 0], [x, 3.4, -5], [x - k * 1.2, 5.6, -8]], .22); this.#tuyau([[x, .3, 4.6], [x, 4.6, 4.2], [x, 4.8, -1], [x, 5.6, -7]], .14); for (const z of [3, -2.4]) { this.aj(cyl(.42, .42, .12, 24), this.mt.ivoire, x - k * .3, 3.6, z).rotation.z = Math.PI / 2; this.aj(new T.TorusGeometry(.42, .06, 8, 28), this.mt.laiton, x - k * .36, 3.6, z).rotation.y = Math.PI / 2; } this.lampeMetro(k * 4.6, 4.4); } this.lampeMetro(-4.2, -6.6); }
  #cage(x, y, z, e, sol) { const m = this.mt, g = new T.Group; g.position.set(x, y, z); g.scale.setScalar(e); this.g.add(g); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, c = new T.CatmullRomCurve3([[1, 0], [1.05, 1], [.95, 1.7], [.55, 2.2], [.04, 2.4]].map(([r, h]) => new T.Vector3(Math.sin(a) * r, h, Math.cos(a) * r))); this.aj(new T.TubeGeometry(c, 14, .025, 5), m.laiton, 0, 0, 0, g); } for (const [h, r] of [[.05, 1], [1, 1.05]]) this.aj(new T.TorusGeometry(r, .05, 6, 36), m.laiton, 0, h, 0, g).rotation.x = Math.PI / 2; this.aj(cyl(1, 1, .08, 28), m.sombre, 0, 0, 0, g); this.aj(new T.TorusGeometry(.14, .035, 6, 18), m.laiton, 0, 2.52, 0, g); if (!sol) this.aj(cyl(.02, .02, 5, 5), m.laiton, 0, 5.1, 0, g, false);
    const F = Object.values(COULEURS); for (let i = 0; i < 2; i++) { const f = new T.Group; f.position.set(i * .4 - .2, 1.05, 0); f.rotation.set(.2, i * 2, .45 - i * .8); g.add(f); this.aj(cyl(.07, .06, 1.3, 14), m.bois, 0, 0, 0, f); for (let k = 0; k < 5; k++) this.cordes.push(this.aj(sph(.035), lum(F[(i * 3 + k) % 7], 1.6), 0, -.4 + k * .17, .06, f, false)); } if (sol) this.obst.push([x, z, e * 1.15]); }
  #voliere(l, p) { for (const [x, z, e] of [[-7.6, -4.6, 1.25], [7.6, -4.2, 1.1], [-7.8, 2.2, 1], [7.4, 1.6, 1.25]]) this.#cage(x, 0, z, e, true); for (const [x, y, z, e] of [[-4.4, 4.3, -7, .7], [4.6, 4.7, -7.2, .8], [-2.4, 5.2, -8.4, .55], [2.6, 5.4, -8.2, .5]]) this.#cage(x, y, z, e); for (const k of [-1, 1]) this.lampeMetro(k * 5, -7.4); this.lampeMetro(-5.6, 6.6); this.#pupitre(6.2, 5, -.8); this.#pupitre(-5.4, -.4, .9); }
  #chambre(l, p, zf) {
    const m = this.mt, drap = M(0xb58aa6), x = -l / 2 + 1.7; this.aj(boite(2.1, .45, 3.6), m.bois, x, .4, -2.6); this.aj(boite(1.95, .3, 3.4, .12), drap, x, .72, -2.5); this.aj(boite(1.5, .24, .8, .11), m.ivoire, x, .95, -3.8); this.aj(boite(2.2, 1.7, .16), m.bois, x, .95, -4.45); this.obst.push([x, -2.6, 0, 1.15, 1.95]);
    const X = l / 2 - 1.4; this.aj(boite(1.5, .14, 2.8), m.bois, X, 1.1, -2.4); for (const a of [-1, 1]) this.aj(boite(1.3, 1.05, .14), m.sombre, X, .52, -2.4 + a * 1.2); for (let i = 0; i < 6; i++) this.aj(boite(.5, .02, .7, .005), m.ivoire, X - .3 + (i % 2) * .55, 1.19 + i * .012, -3.3 + i * .36).rotation.y = Math.sin(i * 9) * .5; this.obst.push([X, -2.4, 0, .85, 1.5]); this.aj(boite(1.2, 3.2, 1.8), m.sombre, l / 2 - .8, 1.6, 2.2); this.obst.push([l / 2 - .8, 2.2, 0, .7, 1]);
    // sept diapasons au mur : la place du quatrième est vide
    const F = Object.entries(COULEURS); this.aj(boite(.16, .3, 4.4), m.bois, -l / 2 + .12, 3.9, 1.6); F.forEach(([n, c], i) => { const z = 3.4 - i * .6, u = -l / 2 + .28; this.aj(sph(.06), m.laiton, u, 3.9, z); if (n === 'Fa') return; const v = lum(c, 1.2), H = 1.05 - i * .07; this.aj(cyl(.03, .03, .4, 8), v, u, 3.68, z, this.g, false); for (const k of [-1, 1]) this.aj(cyl(.03, .03, H, 8), v, u, 3.42 - H / 2, z + k * .11, this.g, false); this.aj(boite(.06, .06, .28, .02), v, u, 3.45, z, this.g, false); });
    for (let i = 0; i < 9; i++) this.aj(new T.PlaneGeometry(.55, .75), silence(new T.MeshStandardMaterial({ color: 0xe9dcc0, side: T.DoubleSide })), -2.3 + (i % 3) * .1 + (i > 4 ? 4.4 : 0), 2 + (i % 5) * .75, zf + .04, this.g, false).rotation.z = Math.sin(i * 5) * .25; this.lampeMetro(-3.4, -5.6); this.lampeMetro(3.4, -5.6); this.lampeMetro(-5.6, 5); this.#pupitre(3.6, 3.6, -.7);
  }
  #tribune(l, p) { for (const k of [-1, 1]) { this.lampeMetro(k * 4.9, -7); this.lampeMetro(k * 6.4, 4.4); this.#soufflet(k * 9, -4.4, k * -Math.PI / 2); for (let i = 0; i < 9; i++) { const h = 3 + Math.sin(i / 8 * Math.PI) * 3.4; this.aj(cyl(.26, .26, h), i % 2 ? this.mt.laiton : this.mt.ivoire, k * (l / 2 - .55), h / 2 + .5, -1.4 + i * .72); } this.aj(boite(1, .5, 6.8), this.mt.sombre, k * (l / 2 - .55), .25, 1.4); this.obst.push([k * (l / 2 - .55), 1.4, 0, .7, 3.6]); } this.obst.push([0, -p / 2 + 1.9, 0, 4, 1.7]); }
  objet(o) { // diapason, orbe, boîte, écho
    const g = new T.Group; g.position.set(o.x, 0, o.z); this.g.add(g); const m = this.mt, vif = (c, i) => new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: i });
    if (o.type === 'diapason') { const a = new T.Group; a.position.y = 1.9; g.add(a); const v = vif(0xffd07a, .9); this.aj(cyl(.04, .04, .9), v, 0, -.3, 0, a); this.aj(new T.TorusGeometry(.18, .045, 8, 20, Math.PI), v, 0, .33, 0, a).rotation.z = Math.PI; for (const k of [-1, 1]) this.aj(cyl(.045, .045, .7), v, k * .18, .66, 0, a); g.userData.tourne = a; }
    if (o.type === 'orbe') { const a = new T.Group; a.position.y = 1.4; g.add(a); this.aj(sph(.26), vif(COULEURS[o.note], 2.2), 0, 0, 0, a, false); this.aj(new T.TorusGeometry(.45, .025, 6, 40), vif(COULEURS[o.note], 1.4), 0, 0, 0, a, false); g.userData.tourne = a; }
    if (o.type === 'boite') { this.aj(cyl(.5, .65, .8, 8), m.sombre, 0, .4, 0, g); this.aj(boite(.9, .5, .7), m.bois, 0, 1.05, 0, g); const a = new T.Group; a.position.y = 1.35; g.add(a); this.aj(boite(.9, .08, .7), m.bois, 0, .3, -.32, a).rotation.x = -1.1; this.aj(cyl(.03, .16, .4, 12), vif(COULEURS.La, 1.6), 0, .2, 0, a); }
    if (o.type === 'echo') { const a = new T.Group; a.position.y = 1.2; g.add(a); this.aj(boite(.5, .7, .03, .01), vif(0xcfe4ff, .8), 0, 0, 0, a, false); this.aj(sph(.08), vif(0x9b7bff, 2), -.08, -.12, .03, a, false); this.aj(boite(.03, .35, .02, .005), vif(0x9b7bff, 2), -.01, .05, .03, a, false); g.userData.tourne = a; }
    g.userData.oter = () => this.g.remove(g); return g;
  }
  // ------------------------------------------------------------ effets
  anim(d, f, fin) { this.fx.push({ t: 0, d, f, fin }); }
  onde(p, c, max = 6) { const o = new T.Mesh(new T.TorusGeometry(1, .02, 6, 60), new T.MeshBasicMaterial({ color: c, transparent: true })); o.rotation.x = Math.PI / 2; o.position.set(p.x, .12, p.z); this.s.add(o); this.anim(1, q => { o.scale.setScalar(.3 + max * q); o.material.opacity = 1 - q; }, () => { this.s.remove(o); o.geometry.dispose(); o.material.dispose(); }); this.eclat = 3; }
  trait(a, b, couleurs, d = .5) {
    const n = couleurs.length; couleurs.forEach((c, j) => {
      const P = []; for (let i = 0; i <= 40; i++) { const t = i / 40, q = t * 9 + j * 6.28 / Math.max(n, 2), w = (n > 1 ? .6 : .25) * Math.sin(t * Math.PI); P.push(new T.Vector3().lerpVectors(a, b, t).add(new T.Vector3(0, Math.cos(q) * w, Math.sin(q) * w))); }
      const g = new T.TubeGeometry(new T.CatmullRomCurve3(P), 80, .05, 6), m = new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.3, transparent: true }), o = new T.Mesh(g, m), N = g.index.count; g.setDrawRange(0, 0); this.s.add(o);
      this.anim(d + .45, q => { const s = q * (d + .45) / d; g.setDrawRange(0, Math.floor(Math.min(1, s) * N / 36) * 36); m.opacity = s < 1 ? 1 : Math.max(0, 1 - (s - 1) * d / .45); }, () => { this.s.remove(o); g.dispose(); m.dispose(); });
    });
  }
  eclats(p, c, n = 26) { const g = new T.BufferGeometry, a = new Float32Array(n * 3), v = Array.from({ length: n }, () => new T.Vector3(Math.random() - .5, Math.random() * .9, Math.random() - .5).multiplyScalar(6)); for (let i = 0; i < n; i++) p.toArray(a, i * 3); g.setAttribute('position', new T.BufferAttribute(a, 3)); const m = new T.PointsMaterial({ color: c, size: .16, transparent: true, depthWrite: false }), o = new T.Points(g, m); o.frustumCulled = false; this.s.add(o); this.anim(.8, (q, dt) => { v.forEach((w, i) => { w.y -= 7 * dt; a[i * 3] += w.x * dt; a[i * 3 + 1] += w.y * dt; a[i * 3 + 2] += w.z * dt; }); g.attributes.position.needsUpdate = true; m.opacity = 1 - q; }, () => { this.s.remove(o); g.dispose(); m.dispose(); }); }
  secouer(v) { if (this.avecSecousses !== false) this.secousse = Math.max(this.secousse, v); }
  allumer(toutes) { this.lampes.forEach(l => l.but = toutes ? 1 : l.but); }
  bouger(x, z, r = .55) { // reste dans la salle et contourne les obstacles
    const { l, p } = this.salle; x = Math.max(-l / 2 + .9, Math.min(l / 2 - .9, x)); z = Math.max(-p / 2 + .8, Math.min(p / 2 - .7, z));
    for (const [ox, oz, or, hx, hz] of this.obst) if (or) { const dx = x - ox, dz = z - oz, d = Math.hypot(dx, dz) || .01; if (d < or + r) { x = ox + dx / d * (or + r); z = oz + dz / d * (or + r); } } else { const dx = x - ox, dz = z - oz, px = hx + r - Math.abs(dx), pz = hz + r - Math.abs(dz); if (px > 0 && pz > 0) { if (px < pz) x += Math.sign(dx || 1) * px; else z += Math.sign(dz || 1) * pz; } }
    return [x, z];
  }
  viser(mode, p, net) { const a = this.cam.aspect; let k = Math.max(1, (mode === 'combat' ? 1.72 : 1.05) / a); if (mode === 'combat' && a < 1) k = 1.5; let c, v; if (mode === 'combat') { c = [0, 3.4 + k * .9, p.z + 11 * k]; v = [.2, a < 1 ? .9 : 1.45, p.z - .6]; this.froide.position.set(a < 1 ? 2.4 : 3.4, 4.4, p.z + 3.4); } else if (mode === 'titre') { c = [Math.sin(this.t * .15) * 2.5, 3.4, 9]; v = [0, 2.1, -2]; if (a < 1) { c[2] = 12; v = [0, .1, 0]; } } else { const z = this.salle.p / 2; c = [p.x * .8, 6.2 + k, Math.min(p.z + 8.6 * Math.sqrt(k), z + 7)]; v = [p.x * .88, 1.3, p.z - 2.2]; } this.froide.intensity = mode === 'combat' ? 26 : 0; this.pc = new T.Vector3(...c); this.vc = new T.Vector3(...v); if (net) { this.pos.copy(this.pc); this.vise.copy(this.vc); } }
  ecran(p) { const v = p.clone().project(this.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
  maj(dt, lior, phase, couches) {
    this.t += dt; if (this.tu) this.tu.value = this.t; for (const f of [...this.fx]) { f.t += dt; const q = Math.min(1, f.t / f.d); f.f(q, dt); if (q >= 1) { this.fx.splice(this.fx.indexOf(f), 1); f.fin?.(); } }
    this.eclat = Math.max(0, this.eclat - dt); const but = this.rayon + (this.eclat > 0 ? Math.min(1, this.eclat) * 3.4 : 0); U.uR.value += (but - U.uR.value) * Math.min(1, dt * 3.5); U.uB.value = U.uR.value > 18 ? 0 : .32; U.uC.value.set(lior.x, 0, lior.z);
    this.lampe.position.set(lior.x + .7, 2.9, lior.z + 1.5); this.lampe.intensity = 9 + Math.min(1, this.eclat) * 14 + (1 - phase) ** 3 * 1.5;
    this.lampes.forEach((l, i) => { if (Math.hypot(l.x - lior.x, l.z - lior.z) < this.rayon + (this.eclat > 0 ? 3 : 0)) l.but = 1; l.v += (l.but - l.v) * Math.min(1, dt * 3); l.b.material.emissiveIntensity = l.v * 3; l.L.intensity = l.v * 20; l.a.rotation.z = Math.sin(this.t * 2.6 + i) * .32 * l.v; });
    this.cordes.forEach((c, i) => c.scale.x = c.scale.z = 1 + Math.max(0, 1 - phase * 3) * .9 * ((i % 4) < couches + 1 ? 1 : 0)); if (this.poussiere) this.poussiere.position.y = Math.sin(this.t * .3) * .3;
    this.soufflets?.forEach(s => { const e = .72 + .28 * Math.sin(this.t * .9 + s.d); s.c.scale.y = e; s.t.position.y = .34 + 1.72 * e; });
    this.g.traverse(o => { if (o.userData.tourne) { o.userData.tourne.rotation.y += dt * 1.2; o.userData.tourne.position.y += Math.sin(this.t * 2) * dt * .12; } });
    const e = Math.min(1, dt * 4); this.pos.lerp(this.pc, e); this.vise.lerp(this.vc, e); this.secousse = Math.max(0, this.secousse - dt * 1.4); this.cam.position.copy(this.pos); const q = this.secousse ** 2 * .6; this.cam.position.x += Math.sin(this.t * 71) * q; this.cam.position.y += Math.sin(this.t * 83) * q; this.cam.lookAt(this.vise);
    this.r.toneMappingExposure = 1.25 * this.luminosite;
  }
  rendre() { if (this.basse) this.r.render(this.s, this.cam); else this.comp.render(); }
}
