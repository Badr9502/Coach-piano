// Effets visibles : particules peintes, sorts, éclats. Tout s'ajoute à un seul groupe et se nettoie tout seul.
import { T, mergeGeometries, place, lisse } from './formes.js';
import { imageRond } from './decor.js';
import { cercles, tornade, porteeVolante } from './magie.js';
import { ELEMENT } from './interface.js';
const { sin, cos, PI, max, min, random, sqrt } = Math, V = (x, y, z) => new T.Vector3(x, y, z), alea = (a, b) => a + (b - a) * random(), N = 900;
// Matière commune des sorts, peinte par le calcul : un seul programme graphique, huit dessins (uG).
const DESSIN = { flamme: 0, vague: 1, colonne: 2, flaque: 3, couronne: 4, vent: 5, fissure: 6, halo: 7 };
const TOILE = `varying vec2 u;uniform float uG,k,t;uniform vec3 a,b,c;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float s(float x,float y,float z){return x<y?smoothstep(x,y,z):1.-smoothstep(y,x,z);}
void main(){vec2 p=u*2.-1.;float r=length(p),an=atan(p.y,p.x+1e-5),q=1.;vec3 o=b;vec2 d=vec2(cos(an),sin(an));
if(uG<.5){float y=u.y,w=.82*pow(max(0.,1.-y),.62)*s(-.12,.24,y)+.001,f=1.-abs(p.x+.16*sin(y*6.-t*7.)*y)/w;f+=(n(vec2(p.x*2.4,y*3.2-t*3.4))-.5)*1.9*y+(n(vec2(p.x*6.,y*7.-t*5.))-.5)*.7*y;
f-=k*k*1.1;o=mix(a,b,s(.18,.26,f));o=mix(o,c,s(.48,.58,f));q=s(.02,.09,f);}
else if(uG<1.5){float m=n(vec2(u.x*9.,u.y*3.-t*1.8)),z=n(vec2(u.x*22.,u.y*5.-t*3.));o=mix(a,b,s(.1,.75,u.y+(m-.5)*.3));o=mix(o,b*1.35,s(.60,.66,m)*.7);
float e=s(.74,.79,u.y+(z-.5)*.34)+s(.72,.76,z)*s(.3,.7,u.y)*.8;o=mix(o,c,min(1.,e));q=s(.0,.16,min(u.x,1.-u.x)+(m-.5)*.14)*s(0.,.1,u.y)*.94*s(0.,.12,k)*s(1.,.8,k);}
else if(uG<2.5){float f=n(vec2(u.x*26.,t*.5))*.6+n(vec2(u.x*60.,t*.9+4.))*.4;o=mix(b,c,s(.55,.8,f));q=(.07+.42*s(.42,.8,f))*pow(1.-u.y,.8)*s(0.,.03,u.y)*sin(min(1.,k)*3.1416);}
else if(uG<3.5){float w=an+r*3.5-t*1.6;vec2 e=vec2(cos(w),sin(w));float m=n(e*2.+r*3.),l=.80+(n(d*3.+t*.6)-.5)*.32;o=mix(a,b,s(.55,.75,m)*s(.1,.7,r));o=mix(o,c,s(l-.16,l-.03,r));q=s(l+.01,l-.05,r)*.94;}
else if(uG<4.5){float m=n(d*3.4+vec2(t*.35,0.))*.6+n(d*9.-vec2(0.,t*.5))*.4,z=s(.42,.44,r);o=mix(a,mix(c,b,s(.44,.62,r)),z);q=mix(1.,s(.6+.75*m*m,.42,r)+s(.50,.44,r),z);q=min(1.,q);}
else if(uG<5.5){float w=u.x*6.2832-t*7.+u.y*3.;vec2 e=vec2(cos(w),sin(w));float f=n(e*1.1+vec2(u.y*13.,u.y*4.)),g=s(.60,.70,f)*s(.05,.35,n(e*.9+7.)+.1);o=mix(a,c,s(.68,.82,f));q=g*s(0.,.12,u.y)*s(1.,.75,u.y)*sin(min(1.,k)*3.1416);}
else if(uG<6.5){float m=abs(n(d*2.6+r*1.4)-.5)+abs(n(p*5.)-.5)*.35,l=s(.20,.07,m+r*.12);o=mix(a,mix(b,c,s(.6,.1,r)),s(.13,.05,m+r*.10));q=l*s(1.,.55,r+(1.-min(1.,k*7.)))*s(1.,.7,k);}
else{float y=n(d*7.+t*.4);o=mix(b,c,s(.6,.0,r));q=pow(max(0.,1.-r),1.6)*(.55+.9*s(.5,.8,y));}
if(q<.01)discard;gl_FragColor=vec4(o,q);}`;
const POSE = `varying vec2 u;uniform float uF;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);
if(uF>.5){m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));}gl_Position=projectionMatrix*m;}`;
const mixte = c => new T.Color(c).lerp(new T.Color('#ffffff'), .6), teinte = (c, k = 1) => new T.Color(c).multiplyScalar(k);
// un segment de tube entre deux points
const troncon = (a, b, r0, r1 = r0, n = 5) => { const d = b.clone().sub(a), g = new T.CylinderGeometry(r1, r0, d.length() * 1.03, n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize())); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); return g; };
// une lame d'eau qui s'enroule vers l'ennemi, en croissant
function lameEau(l = 7.4, h = 2.7) {
  const g = new T.PlaneGeometry(1, 1, 36, 18), p = g.attributes.position, q = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = q.getX(i) * 2 - 1, v = q.getY(i), e = (1 - .62 * x * x) * (1 + .07 * sin(x * 9)), w = v * 2.5;
    p.setXYZ(i, x * l / 2, h * e * sin(min(w, 2.2) * .72) * (1 - .16 * max(0, w - 1.9)), 1.5 * cos(w * .9) * e - .5 + x * x * 1.5 - .5 * v * v);
  }
  return g;
}
export class Effets {
  constructor(scene) {
    this.s = scene; this.g = new T.Group; scene.add(this.g); this.L = []; this.P = []; this.t = 0; this.uT = { value: 0 }; this.libres = Array.from({ length: N }, (_, i) => N - 1 - i);
    const g = new T.BufferGeometry; for (const [k, n] of [['position', 3], ['c', 3], ['t', 1]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(N * n), n).setUsage(T.DynamicDrawUsage));
    this.pts = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { m: { value: imageRond([[0, 1], [.2, .85], [.42, .22], [1, 0]]) }, h: { value: innerHeight } }, vertexShader: 'attribute vec3 c;attribute float t;varying vec3 q;uniform float h;void main(){q=c;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=t*h*1.3/max(.1,-m.z);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform sampler2D m;varying vec3 q;void main(){gl_FragColor=vec4(q,texture2D(m,gl_PointCoord).a);}' })); this.pts.frustumCulled = false; this.g.add(this.pts);
  }
  // matière peinte : genre dans DESSIN, trois couleurs du bord vers le cœur ; face = toujours tournée vers la caméra ; plus = lumière ajoutée
  peint(genre, A, B, Cc, { face = false, plus = false } = {}) {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: plus ? T.AdditiveBlending : T.NormalBlending, vertexShader: POSE, fragmentShader: TOILE,
      uniforms: { uG: { value: DESSIN[genre] }, uF: { value: +face }, k: { value: 0 }, t: this.uT, a: { value: teinte(A) }, b: { value: teinte(B, 1.25) }, c: { value: teinte(Cc, 1.5) } } });
  }
  // pose un dessin de sort au point p pendant d secondes
  dessin(geo, m, p, d, maj) { const o = new T.Mesh(geo, m); o.position.copy(p); return this.objet(o, d, (q, k, dt) => { m.uniforms.k.value = k; maj?.(q, k, dt); }); }
  auSol(genre, p, r, d, A, B, Cc, plus = false) {
    return this.dessin(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), this.peint(genre, A, B, Cc, { plus }), V(p.x, p.y + .07, p.z), d,
      (o, k) => o.scale.setScalar(r * lisse(0, .22, k) * (genre === 'fissure' ? 1 : 1 - lisse(.78, 1, k)) + .01));
  }
  flamme(p, l, h, d, maj) {
    return this.dessin(new T.PlaneGeometry(1, 1).translate(0, .42, 0), this.peint('flamme', '#f0401c', '#ff9a2a', '#fff0a8', { face: true }), p, d, (o, k, dt) => { o.scale.set(l, h, 1); maj?.(o, k, dt); });
  }
  // une bouffée : n grains depuis p, vitesse v, couleur c, durée d, taille t, g pesanteur
  grains(p, n, c, { v = 2.5, d = .8, t = .22, g = -2, haut = 1, r = .2 } = {}) { const k = new T.Color(c); for (let i = 0; i < n && this.libres.length; i++) { const a = random() * 2 * PI, u = alea(-1, 1), q = sqrt(1 - u * u), f = v * alea(.35, 1); this.P.push({ i: this.libres.pop(), x: p.x + cos(a) * q * r, y: p.y + u * r, z: p.z + sin(a) * q * r, vx: cos(a) * q * f, vy: u * f + haut, vz: sin(a) * q * f, g, d: d * alea(.6, 1.2), a: 0, t: t * alea(.5, 1.2), k }); } }
  // un objet éphémère : maj(o, avancement 0..1, dt)
  objet(o, d, maj, fin) { this.g.add(o); const e = { o, d, a: 0, maj, fin }; this.L.push(e); maj?.(o, 0, 0); return new Promise(r => { e.r = r; }); }
  maj(dt) {
    this.t += dt; this.uT.value = this.t % 100; const { position: p, c, t } = this.pts.geometry.attributes, vieux = [];
    this.P = this.P.filter(q => { q.a += dt; const k = q.a / q.d; if (k >= 1) { t.array[q.i] = 0; this.libres.push(q.i); return false; } q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; p.setXYZ(q.i, q.x, q.y, q.z); const l = (1 - k) * 1.4; c.setXYZ(q.i, q.k.r * l, q.k.g * l, q.k.b * l); t.array[q.i] = q.t * (1 - k * .6); return true; }); p.needsUpdate = c.needsUpdate = t.needsUpdate = true;
    this.L = this.L.filter(e => { e.a += dt; const k = min(1, e.a / e.d); e.maj?.(e.o, k, dt); if (k < 1) return true; vieux.push(e); return false; });
    for (const e of vieux) { this.g.remove(e.o); e.o.traverse(o => { o.geometry?.dispose(); [].concat(o.material ?? []).forEach(m => m.dispose()); }); e.fin?.(); e.r(); }
  }
  vif(c, o = 1) { return new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.5), transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide, fog: false }); }
  onde(p, c, r = 3, d = .6) { const m = new T.Mesh(new T.RingGeometry(.86, 1, 60), this.vif(c)); m.position.copy(p); m.rotation.x = -PI / 2; return this.objet(m, d, (o, k) => { o.scale.setScalar(.2 + r * (1 - (1 - k) ** 2.2)); o.material.opacity = 1 - k; }); }
  // éclair d'impact en étoile, face caméra
  choc(p, c = 0xfff0c0, e = 1, cam) { const s = new T.Shape, n = 9; for (let i = 0; i <= n * 2; i++) { const a = i / n * PI, r = i % 2 ? .34 : alea(.8, 1.25); s[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } const m = new T.Mesh(new T.ShapeGeometry(s), this.vif(c)); m.position.copy(p); if (cam) { m.quaternion.copy(cam.quaternion); m.position.lerp(cam.position, .14); } m.renderOrder = 5; m.material.depthTest = false; this.objet(m, .26, (o, k) => { o.scale.setScalar(e * (.5 + k * .9)); o.material.opacity = 1 - k * k; }); this.grains(p, 16 * e, c, { v: 5, d: .5, t: .2 }); }
  // une note de lumière vole de a vers b
  note(a, b, c, d = .42) { const g = new T.Group, m = this.vif(c); m.transparent = false; m.depthWrite = true; g.add(new T.Mesh(mergeGeometries([place(new T.SphereGeometry(.15, 14, 10), [0, 0, 0], [0, 0, .4], [1.3, .9, .9]), place(new T.CylinderGeometry(.025, .025, .6, 6), [.16, .32, 0])]), m)); const h = alea(.6, 1.5), l = alea(-.8, .8); return this.objet(g, d, (o, k) => { o.position.lerpVectors(a, b, k); o.position.y += sin(k * PI) * h; o.position.x += sin(k * PI) * l; o.rotation.z = sin(k * 9) * .4; this.grains(o.position, 2, c, { v: .4, d: .45, t: .16, haut: 0, g: 0 }); }); }
  trait(a, b, c, l = .05) { // éclair en zigzag
    const P = []; for (let i = 0; i <= 9; i++) { const q = V(0, 0, 0).lerpVectors(a, b, i / 9); if (i && i < 9) q.add(V(alea(-.4, .4), alea(-.1, .1), alea(-.3, .3))); P.push(q); } 
    const G = P.slice(1).map((q, i) => troncon(P[i], q, l)), halo = new T.Mesh(mergeGeometries(P.slice(1).map((q, i) => troncon(P[i], q, l * 3.6))), this.vif(c, .3)); halo.material.blending = T.AdditiveBlending;
    this.objet(halo, .3, (o, k) => { o.material.opacity = .34 * (1 - k); });
    for (const i of [3, 5, 7]) { let q = P[i]; for (let j = 0; j < 2; j++) { const v = q.clone().add(V(alea(-.5, .5) + (i % 4 - 1) * .35, alea(-.6, -.2), alea(-.3, .3))); G.push(troncon(q, v, l * (.6 - j * .25), l * (.35 - j * .25))); q = v; } } // petites branches
    return this.objet(new T.Mesh(mergeGeometries(G), this.vif(mixte(c))), .3, (o, k) => { o.material.opacity = k < .15 || (k > .3 && k < .5) || k > .6 ? 1 - k * .7 : .3; }); }
  portee(a, b, notes) { const g = porteeVolante([a.toArray(), a.clone().lerp(b, .35).add(V(-.6, 1.3, 0)).toArray(), a.clone().lerp(b, .7).add(V(.5, 1.1, 0)).toArray(), b.toArray()], notes, .9); return this.objet(g, 1.15, (o, k) => { const e = lisse(0, .22, k) * (1 - lisse(.78, 1, k)); o.traverse(m => { if (m.material && !m.userData.vu) { m.material.transparent = true; m.userData.vu = 1; } if (m.material && 'opacity' in m.material) m.material.opacity = e; }); }); }
  // ---- les dix visages d'un sort. cibles : points au sol des ennemis touchés ; equipe : points de l'équipe
  async sort(visuel, element, cibles, equipe, sol, { coup, force = 1 } = {}) {
    const c = ELEMENT[element]?.[1] ?? '#fff', centre = cibles.reduce((s, p) => s.add(p), V(0, 0, 0)).multiplyScalar(1 / max(1, cibles.length)), ot = m => new T.MeshStandardMaterial({ color: m, roughness: .8 }), apres = ms => new Promise(r => { this.L.push({ o: new T.Group, d: ms / 1000, a: 0, r }); });
    if (visuel === 'soin') { for (const p of equipe) { this.objet(cercles(p.x, p.z, .75, c, sol), 1.3, (o, k) => { o.position.y = k * 1.7; o.visible = k < .97; }); this.grains(p.clone().add(V(0, .4, 0)), 26, '#a8f0a0', { v: .8, haut: 1.8, g: 0, d: 1.3, r: .7 }); } await apres(500); coup?.(); await apres(600); return; }
    const sommets = cibles.map(p => p.clone().add(V(0, 1.1, 0)));
    if (visuel === 'tornade') { const T0 = tornade(centre.x, centre.z, 5, sol); this.objet(T0, 1.9, (o, k) => { const e = lisse(0, .2, k) * (1 - lisse(.8, 1, k)); o.scale.set(.2 + e * 1.1, max(.02, e), .2 + e * 1.1); }); await apres(650); coup?.(); await apres(900); return; }
    if (visuel === 'eclairs') { for (let i = 0; i < 3; i++) { for (const p of sommets) { this.trait(p.clone().add(V(alea(-1.4, 1.4), 7, alea(-1, 1))), p, i === 2 ? '#fff6c0' : c, .05 + i * .02); this.grains(p, 9, c, { v: 4, d: .4 }); } if (i === 2) { sommets.forEach(p => this.onde(p.clone().setY(p.y - 1), c, 2.4)); coup?.(); } await apres(i === 2 ? 450 : 170); } return; }
    if (visuel === 'eclipse') {
      const p = centre.clone().add(V(0, 3.9, -.6)), e = k => lisse(0, .28, k) * (1 - lisse(.86, 1, k)); for (const q of cibles) this.auSol('flaque', q, 1.7, 1.7, '#0d0620', '#2c1660', '#8a5cf0');
      this.dessin(new T.PlaneGeometry(2, 2), this.peint('couronne', '#080312', '#7a4af0', '#ffe2a0', { face: true }), p, 1.7, (o, k) => o.scale.setScalar(1.95 * e(k) + .001)); await apres(650);
      for (let i = 0; i < 4; i++) sommets.forEach(q => this.trait(p, q, i % 2 ? '#ffd24a' : '#a878ff', .055)); coup?.();
      sommets.forEach(q => { this.grains(q, 40, '#a878ff', { v: 5, t: .26 }); this.onde(q.clone().setY(q.y - 1), '#a878ff', 2.6); }); await apres(850); return;
    }
    if (visuel === 'vague') {
      this.dessin(lameEau(), this.peint('vague', '#0e4f9a', '#2fb4dc', '#f4fdff'), centre, 1.15, (o, k) => {
        const z = centre.z + 4.6 - k * 7.4; o.position.set(centre.x, centre.y - 2.2 + 2.2 * lisse(0, .3, k) - 1.9 * lisse(.72, 1, k), z); o.scale.y = .75 + .4 * sin(k * PI);
        this.grains(V(centre.x + alea(-3, 3), centre.y + 2 * sin(k * PI) + .4, z - .4), 4, '#d8f4ff', { v: 1.8, d: .6, t: .17 }); });
      await apres(560); coup?.(); sommets.forEach(q => { this.grains(q, 26, '#bfeaff', { v: 4, haut: 3, g: -7, t: .26 }); this.onde(q.clone().setY(q.y - 1), '#7fd8f8', 2.4); }); await apres(600); return;
    }
    if (visuel === 'seisme') {
      for (const p of cibles) {
        this.auSol('fissure', p, 2.6, 1.3, '#2a140c', '#ff7a2a', '#ffe08a'); this.onde(p.clone().setY(p.y + .1), '#e8b880', 3);
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * 2 * PI + .3, h = alea(1, 2.1), x = p.x + cos(a) * 1.05, z = p.z + sin(a) * 1.05;
          const m = new T.Mesh(new T.ConeGeometry(alea(.3, .46), h, 5, 2), new T.MeshStandardMaterial({ color: ['#c98a52', '#9a6242', '#7c4a38'][i % 3], roughness: .9, flatShading: true })); m.castShadow = true; m.rotation.set(sin(a) * .5, i, -cos(a) * .5);
          this.objet(m, 1.1 + i * .03, (o, k) => { const e = lisse(.0, .14, k) * (1 - lisse(.78, 1, k)); o.position.set(x, sol(x, z) - h * .6 + e * h, z); }); this.grains(V(x, p.y + .2, z), 6, '#c89a68', { v: 2.6, haut: 1.6, t: .34 });
        }
      }
      await apres(130); coup?.(); await apres(850); return;
    }
    if (visuel === 'flammes') {
      for (const p of cibles) this.flamme(p, 2.4, 2.9, .5, (o, k) => { o.position.set(p.x, p.y + 5 - k * 4.4, p.z + 3 - k * 3); this.grains(o.position, 3, '#ff7a3a', { v: .8, d: .5, t: .3 }); });
      await apres(500); coup?.();
      for (const [i, p] of sommets.entries()) {
        this.auSol('halo', cibles[i], 2.6, .9, '#f0401c', '#ff7a2a', '#ffd060', true); this.grains(p, 34, '#ff8a3a', { v: 4.5, t: .24, haut: 2.4, g: 0 }); this.onde(p.clone().setY(p.y - 1), '#ff9a4a', 3);
        for (const [x, l, h, d] of [[0, 2.5, 3.3, .85], [-.85, 1.5, 2, .7], [.85, 1.6, 2.3, .78]]) this.flamme(V(p.x + x, p.y - 1.05, p.z + .35 - (x ? .2 : 0)), l, h, d, (o, k) => { o.scale.y = h * (.35 + .65 * lisse(0, .2, k)); });
      }
      await apres(650); return;
    }
    if (visuel === 'vent') {
      const tour = (r0, r1, h) => new T.LatheGeometry(Array.from({ length: 13 }, (_, i) => new T.Vector2(r0 + (r1 - r0) * (i / 12) ** 1.4, i / 12 * h)), 40);
      for (const p of cibles) {
        for (const [a, b, h, s] of [[.75, 1.45, 3.1, 1], [1.15, 1.9, 2.5, -1]]) this.dessin(tour(a, b, h), this.peint('vent', '#4fc89a', '#b8f4d8', '#ffffff'), p, 1, (o, k, dt) => { o.rotation.y += dt * 5 * s; o.scale.set(.6 + k * .7, 1, .6 + k * .7); });
        this.auSol('halo', p, 2.2, .9, '#2f9e7a', '#5fd0a4', '#d8fff0', true);
      }
      await apres(330); coup?.(); sommets.forEach(p => { this.grains(p, 26, '#8fe8c0', { v: 4, haut: 2, t: .2 }); this.onde(p.clone().setY(p.y - 1), '#a8f0d0', 2.6); }); await apres(620); return;
    }
    if (visuel === 'lumiere') {
      for (const p of cibles) {
        for (const [r, h] of [[1.25, 7.5], [.7, 6]]) this.dessin(new T.CylinderGeometry(r * .8, r, h, 28, 1, true).translate(0, h / 2, 0), this.peint('colonne', '#ffb84a', '#ffcf70', '#fff2c0', { plus: true }), p, 1.05, (o, k) => { const e = .35 + .65 * lisse(0, .25, k); o.scale.set(e, 1, e); });
        this.auSol('halo', p, 2.5, 1, '#ffb84a', '#ffc860', '#fff4d0', true); this.grains(p.clone().add(V(0, .4, 0)), 30, '#ffdc80', { v: 1.2, haut: 3.2, g: 0, d: 1, t: .2, r: .9 });
      }
      await apres(420); coup?.(); sommets.forEach(p => this.onde(p.clone().setY(p.y - 1), '#ffe9a0', 2.8)); await apres(580); return;
    }
    for (const p of cibles) {
      this.auSol('flaque', p, 2.1, 1.25, '#0d0620', '#3a1c7c', '#a878ff'); this.grains(p, 22, '#a98be8', { v: 2, haut: 2 });
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 2 * PI, h = alea(1.7, 2.6), g = new T.ConeGeometry(.17, h, 7, 6), q = g.attributes.position; for (let j = 0; j < q.count; j++) { const v = q.getY(j) / h + .5; q.setX(j, q.getX(j) + v * v * .55); }
        this.objet(new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x4a2a90, emissive: 0x2c1470 })), 1.1, (o, k) => { const e = sin(k * PI); o.position.set(p.x + cos(a) * (1.35 - e * .5), p.y - 1.2 + e * 2.1, p.z + sin(a) * (1.35 - e * .5)); o.rotation.set(0, PI - a + k * .8, 0); });
      }
    }
    await apres(480); coup?.(); await apres(620);
  }
  vider() { this.L.forEach(e => { e.a = e.d; }); this.maj(0); this.P.forEach(q => { this.pts.geometry.attributes.t.array[q.i] = 0; this.libres.push(q.i); }); this.P = []; }
}
