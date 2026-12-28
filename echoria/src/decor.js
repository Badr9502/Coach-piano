// Boîte à outils des décors : matières vivantes, bruit, arbres, feuillage, semis, ciel.
// Tout le décor passe par « vivant » : hors du rayon réveillé, il perd ses couleurs et sa lumière.
import { T, mergeGeometries, RoundedBoxGeometry, C, mixe, lisse, place } from './formes.js';
const { sin, cos, PI, max, min, pow, abs, hypot } = Math;
export const U = { uC: { value: new T.Vector3(0, 0, 0) }, uR: { value: 5 }, uT: { value: 0 }, uO: { value: new T.Vector4(0, 0, 0, 0) } }; // centre et rayon réveillés, temps, onde d'un sort (x, z, rayon, force)
let graine = 7; export const semence = n => { graine = n; }; export const al = (a = 0, b = 1) => { graine = (graine * 16807) % 2147483647; return a + (b - a) * graine / 2147483647; };
const h2 = (x, z) => { const s = sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
const br = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = lisse(0, 1, x - i), v = lisse(0, 1, z - j); return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v; };
const fbm = (x, z) => br(x, z) * .55 + br(x * 2.1 + 7, z * 2.1) * .28 + br(x * 4.3, z * 4.3 + 3) * .17;
// Le silence : encre indigo dans les ombres, lune pâle dans les lumières, et un souvenir de la couleur perdue.
export const MUET = 'mix(vec3(.012,.014,.038),vec3(.45,.52,.62),pow(max(l,1e-4)/(max(l,1e-4)+.55),1.25))+outgoingLight*.05';
// Coups de pinceau : deux couches de touches étirées, chaudes et froides, qui s'effacent au loin. Posés au sol et, plus légers, sur les murs.
const TOUCHES = `float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1,0)),f.x),mix(ph(i+vec2(0,1)),ph(i+vec2(1,1)),f.x),f.y);}
        vec3 pinceau(vec3 q,vec3 n,float loin){float sol=step(.55,abs(n.y)/max(length(n),1e-4)),f=exp(-loin*.04)*mix(.42,.9,sol);if(f<.03)return vec3(1.);
        vec2 p=mix(vec2(q.x+q.z,q.y),q.xz,sol);p+=.5*(pn(p*.8)-.5);
        float a=pn(vec2(dot(p,vec2(.92,.39))*.8,dot(p,vec2(-.39,.92))*3.1)),b=pn(vec2(dot(p,vec2(.5,-.87))*1.6+5.,dot(p,vec2(.87,.5))*5.8));
        float k=smoothstep(.36,.62,a)*.55+smoothstep(.44,.56,b)*.45;return mix(vec3(1.),mix(vec3(.79,.83,.98),vec3(1.15,1.09,.95),k),f);}`;
// genre : vent = souplesse, feuille = normale donnée par l'instance, herbe = teinte selon la hauteur
export function vivant(m, { vent = 0, feuille = false, herbe = false, matiere = '' } = {}) {
  const touches = m.isMeshStandardMaterial && !feuille && !herbe && !matiere;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vQ;varying float vH;varying float vO;uniform float uT;uniform vec4 uO;${feuille ? 'attribute vec3 aN;' : ''}`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\n${feuille ? 'transformedNormal=normalize(normalMatrix*aN);' : herbe ? 'transformedNormal=normalize(normalMatrix*vec3(0.,1.,0.));' : ''}`)
      .replace('#include <project_vertex>', `vec4 q=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      q=modelMatrix*q;vH=position.y;float so=${vent.toFixed(3)}*${herbe ? 'position.y*position.y' : '1.'};
      vec2 r=q.xz-uO.xy;float dO=length(r);vO=uO.w*exp(-(dO-uO.z)*(dO-uO.z)*2.25);
      q.x+=so*(sin(uT*1.5+q.x*.45+q.z*.35)+.4*sin(uT*3.7+q.x*1.9+q.z*2.3));q.z+=so*.6*sin(uT*1.2+q.x*.6);
      q.xz+=normalize(r+.001)*vO*${herbe ? 'position.y*.5' : '0.'};
      vQ=q.xyz;vec4 mvPosition=viewMatrix*q;gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;varying float vH;varying float vO;uniform vec3 uC;uniform float uR;')
      .replace('#include <opaque_fragment>', `
      vec2 dq=vQ.xz-uC.xz;float an=atan(dq.y,dq.x);float e=length(dq)+max(0.,vQ.y-3.)*.3-uR+sin(an*5.+1.)*.35+sin(an*11.+vQ.y)*.2;
      float g=smoothstep(-1.3,1.3,e);outgoingLight=clamp(outgoingLight,0.,60.);float l=dot(outgoingLight,vec3(.3,.59,.11));
      outgoingLight+=vec3(1.,.72,.32)*vO*.55;
      outgoingLight=mix(outgoingLight,${MUET},g);outgoingLight+=vec3(1.,.7,.34)*exp(-e*e*5.)*${herbe ? '.10' : '.05'}*step(uR,40.);
      #include <opaque_fragment>`);
    if (touches) {
      s.vertexShader = s.vertexShader.replace('varying float vH;', 'varying float vH;varying vec3 vNp;').replace('vH=position.y;', `vH=position.y;vNp=normal;
      #ifdef USE_INSTANCING
      vNp=mat3(instanceMatrix)*vNp;
      #endif
      vNp=mat3(modelMatrix)*vNp;`);
      s.fragmentShader = s.fragmentShader.replace('uniform float uR;', `uniform float uR;varying vec3 vNp;${TOUCHES}`)
        .replace('#include <lights_physical_fragment>', 'diffuseColor.rgb*=pinceau(vQ,vNp,length(vViewPosition));\n#include <lights_physical_fragment>');
    }
    if (matiere) { // pierre ou écorce : grain, fissures et mousse calculés dans l'espace
      s.vertexShader = s.vertexShader.replace('varying float vH;', 'varying float vH;varying vec3 vNm;').replace('vH=position.y;', 'vH=position.y;vNm=normalize(mat3(modelMatrix)*normal);');
      s.fragmentShader = s.fragmentShader.replace('uniform float uR;', `uniform float uR;varying vec3 vNm;
        float hh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
        float ff(vec3 p){return nn(p)*.5+nn(p*2.1+3.)*.28+nn(p*4.4+9.)*.15+nn(p*9.1)*.07;}`)
        .replace('#include <color_fragment>', matiere === 'pierre' ? `#include <color_fragment>
        float gr=ff(vQ*2.2),fi=smoothstep(.035,.0,abs(nn(vQ*1.7+4.)-.5)*(.6+gr));vec3 st=mix(vec3(.36,.32,.33),vec3(.80,.73,.66),smoothstep(.25,.75,gr));st*=1.-.5*fi;st*=.82+.36*nn(vQ*17.);
        float ms=smoothstep(.42,.66,ff(vQ*1.5+20.)+vNm.y*.24+smoothstep(1.6,.1,vQ.y)*.13);vec3 mo=mix(vec3(.16,.30,.10),vec3(.50,.62,.20),nn(vQ*6.)*.7+nn(vQ*15.)*.3);diffuseColor.rgb=mix(st*diffuseColor.rgb*1.5,mo,ms);`
        : `#include <color_fragment>
        vec3 qe=vec3(vQ.x*5.5+nn(vQ*1.3)*2.5,vQ.y*.9,vQ.z*5.5+nn(vQ*1.1+5.)*2.5);float ec=ff(qe);diffuseColor.rgb*=.45+1.15*smoothstep(.25,.7,ec);float ms=smoothstep(.55,.72,ff(vQ*1.8+11.)+max(0.,vNm.y)*.22+smoothstep(2.4,.0,vQ.y)*.17);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.15,.28,.10),vec3(.46,.60,.20),nn(vQ*9.)),ms*.85);`)
        .replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
        {float b0=ff(vQ*${matiere === 'pierre' ? '4.' : 'vec3(6.,1.1,6.)'});vec3 dx=dFdx(vQ),dy=dFdy(vQ);vec3 nw=normalize(cross(dx,dy));float e0=dFdx(b0),e1=dFdy(b0);vec3 vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);vec3 r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1);vec3 gd=sign(dt)*(e0*r1+e1*r2);normal=normalize(abs(dt)*normal-gd*.07);}`);
    }
    if (herbe) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=mix(.34,1.2,smoothstep(0.,.75,vH));');
    if (herbe) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;'); // le dos d'un brin reçoit la même lumière
    if (feuille) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse+=diffuseColor.rgb*.10;');
  };
  m.customProgramCacheKey = () => `vivant${vent}${feuille}${herbe}${matiere}${touches}`; return m;
}
// Prairie : à partir des couleurs douces du terrain, une lisière franche herbe et terre, frangée de brins, avec des nappes de soleil.
export function prairie(m) {
  const f = m.onBeforeCompile, k = m.customProgramCacheKey();
  m.onBeforeCompile = s => { f(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    {vec3 v=diffuseColor.rgb;vec2 p=vQ.xz;float t=smoothstep(.30,.60,v.r/(v.r+v.g+.001)),br=pn(p*vec2(13.,3.2)),la=pn(p*1.1+3.);
    t=smoothstep(.44,.56,t+(br-.5)*.62+(la-.5)*.30);float so=smoothstep(.42,.60,pn(p*.34+pn(p*.9)*.9)),to=smoothstep(.45,.6,pn(p*vec2(5.,1.7)+20.));
    vec3 he=mix(vec3(.052,.235,.085),vec3(.20,.45,.075),so);he*=.80+.26*to+.22*br;vec3 te=mix(vec3(.60,.36,.165),vec3(.74,.50,.25),smoothstep(.35,.65,la*.6+br*.4));
    float bo=smoothstep(.0,.5,t)*smoothstep(1.,.5,t);diffuseColor.rgb=mix(mix(he,te,t),vec3(.15,.20,.06),bo*.55);}`); };
  m.customProgramCacheKey = () => `${k}prairie`; return m;
}
const M = (c, o = {}, v) => vivant(new T.MeshStandardMaterial({ color: c, roughness: .85, ...o }), v), peint = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) f(p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)).toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
const nu = g => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); return g; };
const V = (x, y, z) => new T.Vector3(x, y, z), E0 = C(0x3a2a35), E1 = C(0x7a5d58), MOUSSE = C(0x6f9a3a);
// branche ou tronc noueux, effilé le long d'une courbe
function bois(pts, r0, r1, { K = 14, N = 26, noeuds = .16, pied = 0, s = 0 } = {}) {
  const cr = new T.CatmullRomCurve3(pts), P = [], I = [], F = cr.computeFrenetFrames(N);
  for (let i = 0; i <= N; i++) { const t = i / N, p = cr.getPointAt(t), R = r0 + (r1 - r0) * pow(t, .8); for (let k = 0; k <= K; k++) { const a = k / K * 2 * PI, ev = pied * pow(1 - t, 9), r = R * (1 + noeuds * (sin(a * 3 + t * 5 + s) * .6 + sin(a * 5 - t * 11 + s * 2) * .4)) * (1 + ev * (.55 + .75 * pow(max(0, sin(a * 2.5 + s)), 2))); const q = p.clone().addScaledVector(F.normals[i], cos(a) * r).addScaledVector(F.binormals[i], sin(a) * r); P.push(q.x, q.y, q.z); } }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
  return nu(peint(g, (x, y, z, nx, ny) => mixe(mixe(E0, E1, br(x * 3 + y * .7, z * 3 + y * .8) * .9), MOUSSE, lisse(.1, .8, ny + br(x * 2, z * 2 + y) * .5) * .75)));
}
function imageFeuilles() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); graine = 31;
  for (let i = 0; i < 26; i++) { const a = al(0, 2 * PI), r = pow(al(), .6) * 82; x.save(); x.translate(128 + cos(a) * r, 128 + sin(a) * r); x.rotate(al(0, 2 * PI)); const v = 170 + al(0, 85) | 0; x.fillStyle = `rgb(${v},${v},${v})`; x.beginPath(); x.moveTo(0, -30); x.quadraticCurveTo(17, -6, 0, 28); x.quadraticCurveTo(-17, -6, 0, -30); x.fill(); x.restore(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
function imageRond(d = [[0, 1], [.25, .55], [1, 0]]) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); d.forEach(([p, a]) => g.addColorStop(p, `rgba(255,255,255,${a})`)); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); }
const CIEL = `varying vec3 vD;uniform float uV,uT,uEt,uNu;uniform vec3 uA,uB,uD,uE,uAstre,uCA,uN1,uN2;uniform float uRA;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 lune=normalize(uAstre);float m=dot(d,lune);
vec3 c=mix(uA,uB,smoothstep(0.,.14,y));c=mix(c,uD,smoothstep(.08,.36,y));c=mix(c,uE,smoothstep(.3,.85,y));
vec2 p=d.xz/(d.y+.16);float cl=fb(p*1.15+vec2(uT*.01,0.));float w=smoothstep(.47,.72,cl)*smoothstep(.0,.1,y);float li=smoothstep(.0,.16,fb(p*1.15+vec2(.12,-.16)+vec2(uT*.01,0.))-cl+.1);
c=mix(c,mix(uN1,uN2,li)*(1.05-.55*smoothstep(.1,.6,y)),w*.82*uNu);
vec2 g=floor(d.xy*190.);float st=step(.9965,h(g))*smoothstep(.2,.5,y)*(1.-w);c+=uEt*st*vec3(.9,.92,1.)*(.5+.5*sin(uT*2.+h(g+3.)*40.));
float r=acos(clamp(m,-1.,1.));float disque=smoothstep(uRA,uRA*.965,r);float cr=.84+.2*fb(d.xy*34.)*1.3-.1;c=mix(c,uCA*cr,disque);c+=uCA*(exp(-r*7.)*.36);
float l=dot(c,vec3(.3,.59,.11));c=mix(l*vec3(.46,.55,.74)*.8,c,uV);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
// Dôme du ciel. Toutes les couleurs se changent ensuite dans .material.uniforms (uA horizon, uB, uD, uE zénith, uN1/uN2 nuages, uCA astre, uAstre direction, uRA rayon, uEt étoiles, uNu nuages, uV vie).
export const SOIR = { uA: [1, .5, .36], uB: [.62, .28, .62], uD: [.17, .16, .5], uE: [.035, .05, .22], uN1: [1, .62, .55], uN2: [.4, .28, .62], uCA: [.98, .84, .6], uAstre: [.012, .088, -1], uRA: .083, uEt: 1, uNu: 1 };
export function ciel(teintes = {}, vie = { value: 1 }) {
  const u = { uV: vie, uT: U.uT }; for (const [k, v] of Object.entries({ ...SOIR, ...teintes })) u[k] = { value: Array.isArray(v) ? new T.Vector3(...v) : v };
  return new T.Mesh(new T.SphereGeometry(150, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: CIEL }));
}
// blobs : [centre Vector3, rayon, teinte 0..1 le long de pal]
export function feuillage(blobs, parBlob, palette = [0x2f7f6a, 0x5fa548, 0xc9b24a, 0x7a5bb8]) {
  const n = Math.floor(parBlob), m = new T.InstancedMesh(new T.PlaneGeometry(1, 1), M(0xffffff, { map: imageFeuilles(), alphaTest: .5, side: T.DoubleSide, roughness: 1 }, { vent: .05, feuille: true }), blobs.length * n), N = new Float32Array(m.count * 3), o = new T.Object3D, pal = palette.map(C), c = new T.Color; let i = 0;
    for (const [p, r, t] of blobs) for (let k = 0; k < n; k++, i++) { const u = al(-1, 1), a = al(0, 2 * PI), q = Math.sqrt(1 - u * u), d = V(q * cos(a), u, q * sin(a)), w = r * (.72 + .3 * pow(al(), .5)); o.position.copy(p).addScaledVector(d, w); o.position.y -= u < 0 ? -u * r * .3 * -1 : 0; o.rotation.set(al(0, 6), al(0, 6), al(0, 6)); o.scale.setScalar(r * al(.34, .56)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); d.y += .25; d.normalize().toArray(N, i * 3); const x = min(pal.length - 1.01, max(0, t * (pal.length - 1) + al(-.35, .35))), j = x | 0; c.copy(pal[j]).lerp(pal[j + 1], x - j).multiplyScalar((.5 + .5 * lisse(-1, .7, u)) * al(.8, 1.15)); m.setColorAt(i, c); }
    m.geometry.setAttribute('aN', new T.InstancedBufferAttribute(N, 3)); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; return m;
}
// sème n copies de geo dans un disque de rayon R centré en (cx, cz). choix(x,z) → accepté ou non, ech(x,z) → échelle, coul(couleur,x,z)
export function semer(geo, m, n, R, sol, choix, ech, coul, cx = 0, cz = -2) { n = Math.floor(n); const o = new T.InstancedMesh(geo, m, n), d = new T.Object3D, c = new T.Color; let i = 0, essais = 0; while (i < n && essais++ < n * 9) { const a = al(0, 2 * PI), r = R * pow(al(), .62), x = cx + cos(a) * r, z = cz + sin(a) * r; if (!choix(x, z)) continue; d.position.set(x, sol(x, z) - .02, z); d.rotation.set(al(-.16, .16), al(0, 6.3), al(-.16, .16)); d.scale.setScalar(ech(x, z)); d.updateMatrix(); o.setMatrixAt(i, d.matrix); if (coul) o.setColorAt(i, coul(c, x, z)); i++; } o.count = i; o.receiveShadow = true; o.frustumCulled = false; return o; }
export { h2, br, fbm, M, peint, nu, V, bois, imageFeuilles, imageRond };
