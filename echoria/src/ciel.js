// Ciel peint, cumulus et lumière selon l'heure (0 à 24) et la vie de la région (0 muette, 1 réveillée).
import { T, C, lisse } from './formes.js';
import { U, ciel, al } from './decor.js';
const { sin, cos, PI, max, min } = Math, hex = c => new T.Color(c);
// heure : horizon, bas, haut, zénith, nuage clair, nuage ombre, astre, brume, [ambiance ciel, sol, force], [soleil, force], étoiles, position de l'astre
const JOUR = [
  [0, 0x4a5aa8, 0x2c3580, 0x1a2260, 0x0c1240, 0x9fb0e8, 0x46539c, 0xe8efff, 0x2c3a72, [0x8fa0ff, 0x2c3050, 1.35], [0xa8bcff, 1.35], 1, [.2, .5, -1]],
  [5, 0x8a78b8, 0x4c4c98, 0x283070, 0x121a4c, 0xe0b0d0, 0x6a5ca0, 0xe8efff, 0x4e4c86, [0x9a9cff, 0x3a3450, 1.4], [0xb8b4ff, 1.3], .8, [-.5, .3, -1]],
  [6.6, 0xffc890, 0xf6a0a0, 0x9a92d8, 0x5878c8, 0xfff0d8, 0xd89ac0, 0xfff0c0, 0xd8a8b0, [0xc8c0ff, 0x6a5458, 1.55], [0xffc890, 2.5], .1, [-.5, .12, -1]],
  [9, 0xe0f2ec, 0xa4dcf2, 0x5cb0ea, 0x2c78cc, 0xffffff, 0xa8c4ea, 0xfffbe0, 0xb4dcec, [0xb8d4ff, 0x7a8a60, 1.3], [0xffeec4, 2.35], 0, [-.7, .8, -.7]],
  [14, 0xd8f0f4, 0x96d6f4, 0x46a4e8, 0x1f6cc4, 0xffffff, 0x9cbcea, 0xfffbe0, 0xacd8ee, [0xb8d4ff, 0x80905c, 1.3], [0xfff0cc, 2.45], 0, [.5, .9, -.6]],
  [17.5, 0xffe0a0, 0xf8c0a0, 0x86b0e0, 0x3c78c4, 0xfff2d0, 0xd0a8c8, 0xfff0b8, 0xecc0a0, [0xd8ccff, 0x7a6450, 1.4], [0xffcc88, 2.7], 0, [.4, .3, -1]],
  [19.3, 0xff9a62, 0xd86a90, 0x6c50a8, 0x283488, 0xffb494, 0x9a5c9c, 0xffe2a0, 0xb87494, [0xb4a0ff, 0x5a4450, 1.6], [0xffa870, 3.1], .35, [.1, .1, -1]],
  [21, 0x6c62b0, 0x3e3c8c, 0x222a6c, 0x101848, 0xa8a4e0, 0x504a98, 0xe8efff, 0x3a3f7a, [0x94a0ff, 0x30304e, 1.4], [0xa8b8ff, 1.4], 1, [.15, .4, -1]],
  [24, 0x4a5aa8, 0x2c3580, 0x1a2260, 0x0c1240, 0x9fb0e8, 0x46539c, 0xe8efff, 0x2c3a72, [0x8fa0ff, 0x2c3050, 1.35], [0xa8bcff, 1.35], 1, [.2, .5, -1]]];
// un cumulus peint : grappes de ronds, éclairés par le haut (rouge = lumière, alpha = forme)
function nuage(s) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), R = []; let g = s * 7919 + 3; const h = () => (g = (g * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const u = (h() + h()) / 2, X = 60 + u * 392, t = 1 - Math.abs(u - .5) * 2, r = 16 + t * 34 * (.5 + h()); R.push([X, 205 - h() * t * 130, r]); } R.sort((a, b) => a[1] - b[1]);
  for (const [X, Y, r] of R) { const f = x.createLinearGradient(0, Y - r, 0, Y + r); f.addColorStop(0, '#fff'); f.addColorStop(.42, '#f4f4f4'); f.addColorStop(.62, '#8c8c8c'); f.addColorStop(1, '#3c3c3c'); x.fillStyle = f; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); }
  x.globalCompositeOperation = 'destination-out'; const b = x.createLinearGradient(0, 196, 0, 250); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(1, '#000'); x.fillStyle = b; x.fillRect(0, 190, 512, 66); return new T.CanvasTexture(c);
}
export class Ciel {
  constructor(scene, { brume = [26, 120], muet = 0x26324c, nuages = 16, ombres = 19, table = JOUR } = {}) {
    this.s = scene; this.g = new T.Group; this.vie = { value: 1 }; this.h = 12; this.brume = brume; this.muet = hex(muet); this.table = table; scene.add(this.g); scene.fog = new T.Fog(0xffffff, ...brume);
    this.dome = ciel({ uNu: .35, uRA: .06 }, this.vie); this.dome.renderOrder = -3; this.g.add(this.dome); this.u = this.dome.material.uniforms; for (const k of ['uA', 'uB', 'uD', 'uE', 'uN1', 'uN2', 'uCA']) this.u[k].value = new T.Color;
    const tx = [1, 2, 3, 4].map(nuage); this.nu = tx.map(t => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { t: { value: t }, a: this.u.uN1, b: this.u.uN2, h: this.u.uA, v: this.vie }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform vec3 a,b,h;uniform float v;varying vec2 u;void main(){vec4 q=texture2D(t,u);vec3 c=mix(b,a,q.r);c=mix(c,h,smoothstep(.55,.05,u.y)*.55);c=mix(vec3(dot(c,vec3(.3,.59,.11)))*vec3(.42,.52,.74)*.75,c,v);gl_FragColor=vec4(c*.86,q.a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
    this.cum = []; for (let i = 0; i < nuages; i++) { const m = new T.Mesh(new T.PlaneGeometry(2, 1), this.nu[i % 4]), k = 22 + (i * 37 % 34); m.scale.setScalar(k); m.userData = { a: PI + (i / nuages - .5) * 5.4 + (i % 3) * .1, r: 138 - (i % 4) * 6, y: k * .3 + 2 + (i * 13 % 15) }; m.renderOrder = -2; this.g.add(m); this.cum.push(m); }
    this.hemi = new T.HemisphereLight(0xffffff, 0x808080, 1.6); this.soleil = new T.DirectionalLight(0xffffff, 3); this.appoint = new T.DirectionalLight(0xaebcff, .9); this.appoint.position.set(6, 9, 14);
    const k = this.soleil; k.castShadow = true; Object.assign(k.shadow.camera, { left: -ombres, right: ombres, top: ombres, bottom: -ombres, near: 1, far: 70 }); k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .05; this.g.add(this.hemi, k, k.target, this.appoint); this.c = [0, 0]; this.regler();
  }
  heure(h) { this.h = ((h % 24) + 24) % 24; this.regler(); }
  etat(v) { this.vie.value = v; this.regler(); }
  suivre(x, z) { this.c = [x, z]; this.dome.position.set(x, 0, z); this.#place(); }
  #place() { const [x, z] = this.c, d = this.dir; this.soleil.target.position.set(x, 0, z - 3); this.soleil.position.set(x + d[0] * 26, d[1] * 26, z - 3 + d[2] * 26); }
  maj(t) { for (const m of this.cum) { const a = m.userData.a + t * .0012, r = m.userData.r; m.position.set(this.c[0] + sin(a) * r, m.userData.y, this.c[1] + cos(a) * r); m.rotation.y = a + PI; } }
  regler() {
    const L = this.table, i = max(1, L.findIndex(q => q[0] > this.h)), A = L[i - 1], B = L[i], t = lisse(0, 1, (this.h - A[0]) / (B[0] - A[0])), v = this.vie.value, m = (a, b) => hex(a).lerp(hex(b), t), n = (a, b) => a + (b - a) * t;
    ['uA', 'uB', 'uD', 'uE', 'uN1', 'uN2', 'uCA'].forEach((k, j) => this.u[k].value.copy(m(A[j + 1], B[j + 1]))); this.u.uEt.value = n(A[11], B[11]); this.u.uAstre.value.set(...A[12].map((q, j) => n(q, B[12][j])));
    this.s.fog.color.copy(this.muet).lerp(m(A[8], B[8]), v); this.s.fog.near = this.brume[0] * (.45 + .55 * v); this.s.fog.far = this.brume[1] * (.7 + .3 * v);
    this.hemi.color.copy(hex(0x93a4d8)).lerp(m(A[9][0], B[9][0]), v); this.hemi.groundColor.copy(hex(0x343a52)).lerp(m(A[9][1], B[9][1]), v); this.hemi.intensity = 1.5 + (n(A[9][2], B[9][2]) - 1.5) * v;
    this.soleil.color.copy(hex(0xa8b8e4)).lerp(m(A[10][0], B[10][0]), v); this.soleil.intensity = 1.2 + (n(A[10][1], B[10][1]) - 1.2) * v; this.nuit = lisse(18, 20, this.h) + lisse(7, 5.4, this.h); // allume les lampes
    const a = this.h / 24 * 2 * PI, d = [-.75 * cos((this.h - 6) / 13 * PI), .85, -.35 + .5 * sin(a) ** 2 * .3], l = Math.hypot(...d); this.dir = d.map(q => q / l); this.#place();
  }
  liberer() { this.s.remove(this.g); this.s.fog = null; this.g.traverse(o => { o.geometry?.dispose(); }); this.nu.forEach(m => { m.uniforms.t.value.dispose(); m.dispose(); }); this.dome.material.dispose(); this.soleil.shadow.map?.dispose(); }
}
// vide un groupe de tout ce qu'il a réservé en mémoire graphique
export function liberer(g) { g.traverse(o => { o.geometry?.dispose(); for (const m of [].concat(o.material ?? [])) { for (const k of ['map', 'emissiveMap', 'alphaMap', 'normalMap']) m[k]?.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); }); }
