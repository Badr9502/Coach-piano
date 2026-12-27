import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { CREATURES, animerCreature, temps } from './creatures.js';
import { construireFamilier, animerFamilier } from './familier.js';
import { MODELES } from './config-modeles.js';
const cache = {};
const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .8 });
const aj = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
const sph = r => new T.SphereGeometry(r, 24, 16), tour = p => new T.LatheGeometry(p.map(a => new T.Vector2(...a)), 36);
const PROVISOIRES = {
  lior(g) { aj(g, tour([[0, 0], [.55, 0], [.4, .8], [.2, 1.4], [0, 1.4]]), mat(0xd98f1c)); aj(g, sph(.42), mat(0x8a5236), 0, 1.8); },
  ...CREATURES, familier: construireFamilier,
};
async function source(role) {
  if (cache[role]) return cache[role];
  const c = MODELES[role];
  if (c.fichier) try {
    const g = await new GLTFLoader().loadAsync(c.fichier), b = new T.Box3().setFromObject(g.scene), k = c.hauteur / (b.max.y - b.min.y), p = new T.Group;
    g.scene.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    g.scene.scale.multiplyScalar(k); g.scene.position.y = -b.min.y * k; g.scene.rotation.y = (c.tourne || 0) * Math.PI / 180; p.add(g.scene);
    return cache[role] = { objet: p, clips: g.animations };
  } catch (e) { console.warn(`Modèle ${role} illisible, modèle provisoire utilisé :`, e.message); }
  const g = new T.Group; PROVISOIRES[role](g); return cache[role] = { objet: g, clips: [], provisoire: true };
}
export const precharger = () => Promise.all(Object.keys(MODELES).map(source));
export async function creerActeur(role) { return new Acteur(role, await source(role)); }
const DUREES = { attaque: .9, touche: .6, vaincu: 1.4 };
export class Acteur {
  constructor(role, s) {
    this.role = role; this.groupe = new T.Group; this.corps = clone(s.objet); this.groupe.add(this.corps); this.flotte = s.objet.userData.flotte; this.provisoire = s.provisoire; this.hauteur = MODELES[role].hauteur;
    this.mixeur = new T.AnimationMixer(this.corps); this.clips = {}; for (const [n, f] of Object.entries(MODELES[role].animations)) { const k = s.clips.find(x => x.name === f); if (k) { const a = this.clips[n] = this.mixeur.clipAction(k); if (DUREES[n]) { a.setLoop(T.LoopOnce); a.clampWhenFinished = true; } } }
    this.t = Math.random() * 5; this.jouer('repos');
  }
  jouer(n) {
    if (n === this.etat && !DUREES[n]) return; this.etat = n; this.te = 0; const a = this.clips[n];
    if (this.act && this.act !== a) this.act.fadeOut(.18); if (a) { a.reset().fadeIn(.12).play(); this.act = a; } else if (this.clips.repos) { this.act = this.clips.repos.reset().fadeIn(.15).play(); }
  }
  maj(dt) {
    this.t += dt; this.te += dt; this.mixeur.update(dt); const c = this.corps, e = this.etat, p = Math.min(1, this.te / (DUREES[e] || 1)), b = Math.sin(p * Math.PI); let y = 0, z = 0, rx = 0, rz = 0, sy = 1;
    temps.value = performance.now() / 1000; if (this.provisoire && this.role !== 'lior') (this.role === 'familier' ? animerFamilier : animerCreature)(c, this.t, this.te, e, this.role);
    if (this.flotte) y = .15 + Math.sin(this.t * 2) * .12;
    if (!this.clips[e]) {
      if (e === 'repos') sy = 1 + Math.sin(this.t * 2.2) * .01; if (e === 'marche') { y += Math.abs(Math.sin(this.t * 8)) * .12; rz = Math.sin(this.t * 8) * .06; }
      if (e === 'touche') { z = -.35 * b; rx = -.22 * b; } if (e === 'vaincu') { rx = -1.25 * p * p; y -= .3 * p; sy = 1 - .35 * p; }
    }
    if (e === 'attaque') z = p < .35 ? -.35 * p / .35 : 1.1 * Math.sin((p - .35) / .65 * Math.PI);
    c.position.set(0, y, z); c.rotation.set(rx, 0, rz); c.scale.set(2 - sy, sy, 2 - sy);
    if (DUREES[e] && p >= 1 && e !== 'vaincu') this.jouer('repos');
  }
}
