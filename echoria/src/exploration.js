// Se promener : déplacements au clavier, au doigt ou à la souris, caméra, compagnons qui suivent, points où agir.
import { T, lisse } from './formes.js';
import { el, poser, ui, icone, reglage, attendre } from './interface.js';
const { sin, cos, PI, max, min, abs, hypot, exp, atan2 } = Math, V = (x, y, z) => new T.Vector3(x, y, z);
const VERS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] }, tourner = (a, b, k) => a + atan2(sin(b - a), cos(b - a)) * k;
export class Exploration {
  constructor(jeu, canvas) {
    this.j = jeu; this.touches = new Set; this.manche = null; this.lacet = 0; this.actif = false; this.points = []; this.p = V(0, 0, 0); this.cap = PI; this.trace = []; this.allure = 0; this.plan = null; this.regard = V(0, 0, 0); this.pied = 0;
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return; if (VERS[e.code]) { this.touches.add(e.code); if (this.actif) e.preventDefault(); } else if (this.actif && !e.repeat && !ui.querySelector('.feuille,.choix,.dial,.atelier')) { if (['KeyE', 'Enter', 'Space'].includes(e.code)) { e.preventDefault(); this.agir(); } else if (e.code === 'KeyM') { e.preventDefault(); this.j.ouvrirCarte?.(); } else if (['KeyI', 'Escape', 'Tab'].includes(e.code)) { e.preventDefault(); this.j.ouvrirSac?.(); } } });
    addEventListener('keyup', e => this.touches.delete(e.code)); addEventListener('blur', () => { this.touches.clear(); this.lacher(); });
    // au doigt, en bas à gauche : manche ; partout ailleurs : la caméra tourne. Deux appuis brefs : vue de face
    canvas.addEventListener('pointerdown', e => { if (!this.actif) return; if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .5 && e.clientY > innerHeight * .5 && !this.manche) { const n = poser(el('div.manche.passe', {}, el('i'))); n.style.left = `${e.clientX}px`; n.style.top = `${e.clientY}px`; this.manche = { id: e.pointerId, x: e.clientX, y: e.clientY, n, dx: 0, dy: 0 }; } else if (!this.glisse) { const m = performance.now(); if (e.pointerType !== 'mouse' && m - (this.appui ?? 0) < 300) this.retour = true; this.appui = m; this.glisse = { id: e.pointerId, x: e.clientX, y: e.clientY }; } try { canvas.setPointerCapture(e.pointerId); } catch {} });
    canvas.addEventListener('pointermove', e => { const m = this.manche; if (m?.id === e.pointerId) { let x = e.clientX - m.x, y = e.clientY - m.y; const d = hypot(x, y), k = d > 52 ? 52 / d : 1; m.dx = x * k / 52; m.dy = y * k / 52; m.n.firstChild.style.transform = `translate(${x * k}px,${y * k}px)`; } else if (this.glisse?.id === e.pointerId) { const g = this.glisse, x = e.clientX - g.x, y = e.clientY - g.y, k = e.pointerType === 'mouse' ? .0065 : 4.2 / Math.max(360, Math.min(innerWidth, 620)); if (hypot(x, y) > 3) { this.appui = 0; this.retour = false; } this.lacet = atan2(sin(this.lacet - x * k), cos(this.lacet - x * k)); this.tangage = max(-1, min(1, (this.tangage ?? 0) + y * .005)); g.x = e.clientX; g.y = e.clientY; if (this.actif && !this.aTourne) { this.aTourne = true; this.j.cameraVue?.(); } } });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (this.manche?.id === e.pointerId) this.lacher(); if (this.glisse?.id === e.pointerId) this.glisse = null; });
  }
  lacher() { this.manche?.n.remove(); this.manche = null; }
  // entrer dans un lieu
  placer(x, z, cap = PI) { const j = this.j; this.p.set(x, j.decor.sol(x, z), z); this.cap = cap; this.lacet = 0; this.tangage = 0; this.retour = false; this.trace = Array.from({ length: 90 }, (_, i) => [x - sin(cap) * i * .12, z - cos(cap) * i * .12]); this.recaler(true); }
  recaler(sec) { const j = this.j; j.lior.g.position.copy(this.p); j.lior.g.rotation.set(0, this.cap, 0); j.echos.forEach((a, k) => { const [x, z] = this.#place(k); a.g.position.set(x, j.decor.sol(x, z), z); a.g.rotation.set(0, this.cap, 0); a.g.visible = true; }); if (sec) { this.plan = null; const [p, v] = this.#vue(); j.cam.position.copy(p); this.regard.copy(v); j.cam.lookAt(v); } }
  #place(k) { const d = [5, 7, 17][k] ?? 26, [x, z] = this.trace[min(d, this.trace.length - 1)] ?? [this.p.x, this.p.z], c = this.cap, e = [1.75, -1.85, 2.9][k] ?? 0; return this.j.decor.bouger(x + cos(c) * e, z - sin(c) * e, .3); }
  ouvrir(points) { this.points = points; this.#marques(); this.actif = true; }
  fermer() { this.actif = false; this.lacher(); this.bouton?.remove(); this.bouton = this.sous = null; this.j.lior.jouer('repos'); this.vit = 0; this.#marques(true); }
  #marques(rien) { this.M?.forEach(m => m.n.remove()); this.M = rien ? [] : this.points.filter(q => q.marque).map(q => ({ q, n: poser(el('div.repere.passe', {}, { html: icone('pointe', q.marque === true ? '#ffd24a' : q.marque) })) })); }
  agir() { const q = this.sous; if (!q) return; this.fermer(); q.quand(); }
  // caméra : cadrer quelqu'un qui parle, un lieu, ou suivre
  cadrer(a, vers) { const p = this.tenu?.a === a ? this.tenu.p : a.g.position, d = V(vers.x - p.x, 0, vers.z - p.z); const loin = d.length(); if (loin < .1) d.set(0, 0, 1); d.normalize(); const h = a.haut, r = (1.35 * h + 1.7) * (innerWidth < innerHeight ? 1.45 : 1), c = V(d.z, 0, -d.x); this.plan = { p: p.clone().addScaledVector(d, r).addScaledVector(c, r * (loin < r + 1 ? .92 : .36)).add(V(0, h * .74 + .25, 0)), v: p.clone().add(V(0, h * .58 - r * (innerWidth < innerHeight ? .2 : .13), 0)), k: 3.4 }; { const q = this.plan.p, [x, z] = this.j.decor.bouger(q.x, q.z, .5); if (hypot(x - q.x, z - q.z) < 4) { q.x = x; q.z = z; } } const s = this.j.decor.sol(this.plan.p.x, this.plan.p.z) + .7; if (this.plan.p.y < s) this.plan.p.y = s; }
  montrer(p, v, k = 1.6) { this.plan = { p: V(...p), v: V(...v), k }; }
  libre() { this.plan = null; this.tenu = null; }
  // un compagnon qui parle vient se placer devant Lior
  tenir(a) { const c = this.cap + .75, [x, z] = this.j.decor.bouger(this.p.x + sin(c) * 2.5, this.p.z + cos(c) * 2.5, .5); this.tenu = { a, p: V(x, this.j.decor.sol(x, z), z) }; }
  #vue() { const h = innerWidth < innerHeight ? 1.28 : 1, l = this.lacet, q = this.tangage ?? 0, d = 9 * h * (1 - .12 * abs(q)), { x, y, z } = this.p, b = lisse(.35, .9, abs(l)); let X = x * (.9 + .1 * b) + sin(l) * d, Z = z + cos(l) * d; if (b) { const [u, w] = this.j.decor.bouger(X, Z, .6); X += (u - X) * b; Z += (w - Z) * b; } const s = this.j.decor.sol(X, min(Z, 26)); return [V(X, max(y + (4.7 + q * 2.9) * h, s + 1.3), Z), V(x * .97 - sin(l) * 2, y + 1.5, z - cos(l) * 3.4)]; }
  // aller à pied jusqu'à un point (scènes et robot)
  async marcher(x, z, { arret = .3, vite = 1 } = {}) { if (!reglage.pas) { this.p.set(x, this.j.decor.sol(x, z), z); return; } this.but = { x, z, arret, vite }; let n = 0; while (this.but && n++ < 160) await attendre(50); this.but = null; }
  maj(dt, t) {
    const j = this.j; let dx = 0, dz = 0, but = this.but;
    if (but) { dx = but.x - this.p.x; dz = but.z - this.p.z; const d = hypot(dx, dz); if (d < but.arret) { this.but = null; dx = dz = 0; } else { dx /= d; dz /= d; dx *= but.vite; dz *= but.vite; } }
    else if (this.actif) { for (const c of this.touches) { dx += VERS[c][0]; dz += VERS[c][1]; } if (this.manche) { dx += this.manche.dx; dz += this.manche.dy; } if (this.robot) [dx, dz] = this.robot(); const d = hypot(dx, dz); if (d > 1) { dx /= d; dz /= d; } if (d < .12) dx = dz = 0; const l = this.lacet; [dx, dz] = [dx * cos(l) + dz * sin(l), -dx * sin(l) + dz * cos(l)]; }
    const f = hypot(dx, dz); this.vit = (this.vit ?? 0) + (f - (this.vit ?? 0)) * (1 - exp(-dt * 11));
    if (f > .02) {
      this.cap = tourner(this.cap, atan2(dx, dz), 1 - exp(-dt * 12)); const v = 5.4 * this.vit * dt, [x, z] = j.decor.bouger(this.p.x + dx / f * v, this.p.z + dz / f * v, .42), av = hypot(x - this.p.x, z - this.p.z); this.p.x = x; this.p.z = z; this.allure += av; this.pied += av; if (this.pied > 1.5) { this.pied = 0; j.son.effet('pas'); }
      while (this.allure > .12) { this.allure -= .12; this.trace.unshift([x, z]); this.trace.length = min(this.trace.length, 90); }
    }
    if (this.actif || but) { if (f > .1 && j.lior.etat !== 'marche') j.lior.jouer('marche'); if (f <= .1 && j.lior.etat === 'marche') j.lior.jouer('repos'); }
    this.p.y += (j.decor.sol(this.p.x, this.p.z) - this.p.y) * (1 - exp(-dt * 16)); j.lior.g.position.copy(this.p); if (this.capVers) { this.cap = tourner(this.cap, atan2(this.capVers.x - this.p.x, this.capVers.z - this.p.z), 1 - exp(-dt * 7)); } j.lior.g.rotation.y = this.cap;
    j.echos.forEach((a, k) => { const [x, z] = this.tenu?.a === a ? [this.tenu.p.x, this.tenu.p.z] : this.#place(k), q = a.g.position, ex = x - q.x, ez = z - q.z, d = hypot(ex, ez); if (d > 14) { q.set(x, 0, z); } else if (d > .5 || (a.court && d > .16)) { a.court = true; const v = min(d, dt * (2.4 + d * 1.7)); q.x += ex / d * v; q.z += ez / d * v; a.g.rotation.y = tourner(a.g.rotation.y, atan2(ex, ez), 1 - exp(-dt * 9)); if (a.etat !== 'marche') a.jouer('marche'); } else { a.court = false; if (a.etat === 'marche') a.jouer('repos'); if (this.tenu?.a === a) a.g.rotation.y = tourner(a.g.rotation.y, atan2(this.p.x - q.x, this.p.z - q.z), 1 - exp(-dt * 6)); } q.y += (j.decor.sol(q.x, q.z) - q.y) * (1 - exp(-dt * 14)); });
    if (this.retour) { const r = exp(-dt * 7); this.lacet *= r; this.tangage = (this.tangage ?? 0) * r; if (abs(this.lacet) < .01) this.retour = false; } const [p, v] = this.plan ? [this.plan.p, this.plan.v] : this.#vue(), k = 1 - exp(-dt * (this.plan?.k ?? 4.2)); j.cam.position.lerp(p, k); this.regard.lerp(v, k); j.cam.lookAt(this.regard.x, this.regard.y + sin(t * .6) * .02, this.regard.z);
    if (this.actif) this.#chercher();
  }
  #chercher() {
    let pres, dm = 1e9; for (const q of this.points) { const d = hypot(q.x - this.p.x, q.z - this.p.z) + (q.rang ?? 0); if (d < (q.r ?? 2.6) + (q.rang ?? 0) && d < dm) { dm = d; pres = q; } }
    if (pres?.auto) { this.sous = pres; return this.agir(); }
    if (pres !== this.sous) { this.sous = pres; this.bouton?.remove(); this.bouton = pres ? poser(el('button.b.fort.agir', { onclick: () => this.agir() }, el('kbd', {}, 'E'), ` ${pres.texte}`)) : null; }
    for (const { q, n } of this.M) { const y = this.j.decor.sol(q.x, q.z) + (q.haut ?? 2.6), a = V(q.x, y, q.z).project(this.j.cam); let x = (a.x + 1) / 2 * innerWidth, Y = (1 - a.y) / 2 * innerHeight; if (a.z > 1) { x = innerWidth - x; Y = innerHeight - 90; } n.style.transform = `translate(${max(30, min(innerWidth - 30, x))}px,${max(120, min(innerHeight - 40, Y))}px)`; const but = q.marque === true || q.auto, hors = a.z > 1 || x < 0 || x > innerWidth || Y < 0 || Y > innerHeight; n.style.opacity = q === this.sous || (hors && !but) ? 0 : 1; }
  }
}
// ---- la météo : pluie, brume, orage, vent. Tout suit la caméra.
export const TEMPS = { clair: 'Temps clair', pluie: 'Pluie', brume: 'Brume', orage: 'Orage', vent: 'Grand vent' };
export class Meteo {
  constructor(scene) {
    this.s = scene; this.nom = 'clair'; this.f = { pluie: 0, brume: 0, vent: 0 }; this.g = new T.Group; scene.add(this.g); const n = 1500, p = new Float32Array(n * 6), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * 34, y = Math.random() * 16, z = (Math.random() - .5) * 34; p.set([x, y, z, x, y, z], i * 6); s[i * 2 + 1] = 1; }
    const g = new T.BufferGeometry; g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1)); this.u = { t: { value: 0 }, c: { value: V(0, 0, 0) }, f: { value: 0 } };
    this.pluie = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.u, vertexShader: 'attribute float s;uniform float t,f;uniform vec3 c;varying float a;void main(){vec3 q=position;q.y=mod(q.y-t*15.,16.);q.xz+=floor((c.xz-q.xz)/34.+.5)*34.;q.y+=c.y-6.+s*.62;q.x+=s*.09;a=f*(.25+.75*s)*.5;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}', fragmentShader: 'varying float a;void main(){gl_FragColor=vec4(.78,.88,1.,a);}' })); this.pluie.frustumCulled = false; this.g.add(this.pluie);
    const m = 130, o = new T.PlaneGeometry(.2, .1, 2, 1); this.fe = new T.InstancedMesh(o, new T.MeshStandardMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true }), m); this.fe.frustumCulled = false; const c = new T.Color; for (let i = 0; i < m; i++) this.fe.setColorAt(i, c.set([0xf0b85a, 0x8fce5a, 0xffe9c0, 0xe88a6a][i % 4])); this.d = Array.from({ length: m }, () => [Math.random() * 30, Math.random() * 7, Math.random() * 26, Math.random() * 6]); this.g.add(this.fe); this.o = new T.Object3D; this.eclair = 0;
  }
  choisir(nom, sec) { this.nom = nom; if (sec) for (const k in this.f) this.f[k] = this.#but(k); }
  #but(k) { const n = this.nom; return k === 'pluie' ? +(n === 'pluie' || n === 'orage') : k === 'brume' ? (n === 'brume' ? 1 : n === 'pluie' ? .35 : n === 'orage' ? .45 : 0) : +(n === 'vent') || (n === 'orage' ? .6 : 0); }
  maj(dt, t, cam, { secousses, son, abri } = {}) {
    for (const k in this.f) this.f[k] += ((abri ? 0 : this.#but(k)) - this.f[k]) * (1 - exp(-dt * .9)); const { pluie, brume, vent } = this.f; this.u.t.value = t; this.u.c.value.copy(cam.position); this.u.f.value = pluie; this.pluie.visible = pluie > .02; this.fe.visible = vent > .05;
    if (this.fe.visible) { const { x: X, y: Y, z: Z } = cam.position; this.d.forEach(([x, y, z, d], i) => { this.o.position.set(X - 15 + (x + t * 7) % 30, Y - 3.4 + y + sin(t * 1.4 + d) * .7, Z - 22 + (z + t * 1.3) % 26); this.o.rotation.set(t * 3 + d, d, t * 4 + d); this.o.scale.setScalar(vent); this.o.updateMatrix(); this.fe.setMatrixAt(i, this.o.matrix); }); this.fe.instanceMatrix.needsUpdate = true; }
    const f = this.s.fog; if (f?.isFog) { if (f !== this.fog || abs(f.near - this.mis?.[0]) > .01 || abs(f.far - this.mis?.[1]) > .01) { this.fog = f; this.base = [f.near, f.far]; } this.mis = [this.base[0] * (1 - .72 * brume), this.base[1] * (1 - .62 * brume)]; [f.near, f.far] = this.mis; }
    if (this.nom === 'orage' && !abri && Math.random() < dt * .09) { this.eclair = 1; setTimeout(() => son?.effet?.('sort_foudre'), 700); } this.eclair = max(0, this.eclair - dt * 2.6); return secousses === false ? 0 : this.eclair * (.5 + .5 * sin(t * 40));
  }
}
