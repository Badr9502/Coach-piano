// Ce qui se dessine dans l'air : portées lumineuses, cercles de tempo, sorts.
import { T, mergeGeometries, place } from './formes.js';
import { U } from './decor.js';
const { sin, cos, PI } = Math, vif = (c, k = 1.6) => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), fog: false });
// notes : [place le long de la courbe, hauteur sur la portée (0 = Do sous la portée), couleur]
export function porteeVolante(pts, notes, e = 1) {
  const g = new T.Group, cr = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), pas = .17 * e, L = [];
  const y = (t, h) => cr.getPoint(t).add(new T.Vector3(0, (h - 6) * pas / 2, 0));
  for (let k = 0; k < 5; k++) { const P = []; for (let i = 0; i <= 60; i++) { const t = i / 60, env = Math.min(1, t * 5, (1 - t) * 4); P.push(cr.getPoint(t).add(new T.Vector3(0, (k - 2) * pas * (.15 + .85 * env), 0))); } L.push(new T.TubeGeometry(new T.CatmullRomCurve3(P), 120, .0095 * e, 5)); }
  g.add(new T.Mesh(mergeGeometries(L), vif(0xffcf7a, 1.25)));
  for (const [t, h, c] of notes) { const p = y(t, h), m = new T.Mesh(mergeGeometries([place(new T.SphereGeometry(.115 * e, 18, 12), [0, 0, 0], [0, 0, .4], [1.3, .9, .9]), place(new T.CylinderGeometry(.017 * e, .017 * e, .62 * e, 6), [.13 * e, .32 * e, 0])]), vif(c, 1.7)); m.position.copy(p); m.rotation.y = -.35; g.add(m); }
  // étincelles le long de la portée
  const n = 90, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sin(i * 91.7) * 43758.5, f = s - Math.floor(s), q = y(i / n, 6 + sin(i * 7.1) * 6); q.x += (f - .5) * .4; q.z += cos(i * 3.3) * .2; q.toArray(a, i * 3); } const G = new T.BufferGeometry; G.setAttribute('position', new T.BufferAttribute(a, 3)); g.add(new T.Points(G, new T.PointsMaterial({ color: 0xffe0a0, size: .045 * e, transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false }))); return g;
}
export function cercles(x, z, r, c, sol = () => 0) { const g = new T.Group; [1, 1.32, 1.75].forEach((k, i) => { const m = new T.Mesh(new T.TorusGeometry(r * k, .018 - i * .004, 6, 90), vif(c, 1.5 - i * .35)); m.rotation.x = PI / 2; m.position.set(x, sol(x, z) + .2, z); g.add(m); }); return g; }
export function tornade(x, z, h, sol = () => 0) {
  const g = new T.Group, F = `varying vec2 vU;uniform float uT,uK;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float a=vU.x*6.2832+vU.y*(5.+uK)-uT*(3.+uK);vec2 q=vec2(cos(a),sin(a));float f=n(q*2.2+vec2(0.,vU.y*7.-uT*2.)+uK*9.)*.6+n(q*5.+vec2(vU.y*13.,uK*5.))*.4;float b=smoothstep(.42,.72,f);float bo=smoothstep(0.,.08,vU.y)*smoothstep(1.,.62,vU.y);vec3 c=mix(vec3(.95,.16,.02),vec3(1.5,.62,.10),b);c=mix(c,vec3(1.9,1.35,.6),smoothstep(.72,.95,f));gl_FragColor=vec4(c,b*bo*.72);}`;
  [[.28, 1.0, 0], [.42, 1.35, 1], [.58, 1.75, 2]].forEach(([r0, r1, k]) => { const P = []; for (let i = 0; i <= 40; i++) { const v = i / 40; P.push(new T.Vector2(r0 + (r1 - r0) * v ** 1.6 + .06 * sin(v * 17 + k * 2), v * h)); } const G = new T.LatheGeometry(P, 64), p = G.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) / h; p.setX(i, p.getX(i) + sin(v * 4.2) * .22); p.setZ(i, p.getZ(i) + cos(v * 3.6) * .15); } g.add(new T.Mesh(G, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { uT: U.uT, uK: { value: k } }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: F }))); });
  const n = 240, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const s = sin(i * 12.99) * 43758.5, f = s - Math.floor(s), v = (i * .618) % 1, r = .5 + 1.9 * v ** 1.3 + f * .7, t = i * 2.4; a.set([cos(t) * r, v * h * 1.1, sin(t) * r], i * 3); } const G = new T.BufferGeometry; G.setAttribute('position', new T.BufferAttribute(a, 3)); g.add(new T.Points(G, new T.PointsMaterial({ color: new T.Color(2, 1, .35), size: .065, transparent: true, blending: T.AdditiveBlending, depthWrite: false })));
  g.position.set(x, sol(x, z), z); return g;
}
