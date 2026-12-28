// Tous les personnages du jeu derrière une même façade : creerActeur(id) → { g, jouer(etat), maj(dt, t), … }
import { T, contour } from './formes.js';
import { liberer } from './ciel.js';
import { construireLyrea, animerLyrea } from './lyrea.js';
import { creerLior } from './perso/lior.js';
const FICHIERS = { ronce: 'sylvaria', pupitre: 'sylvaria', metronome: 'sylvaria', trompeur: 'jazzara', contretemps: 'jazzara', ampliroc: 'volkaris', cymbalier: 'volkaris', meduson: 'nereide', conquin: 'nereide', oudin: 'solmara', sablier: 'solmara', glitchon: 'neonys', basseur: 'neonys', choriste: 'noctaria', gargorgue: 'noctaria',
  sylpheo: 'echos1', drakhor: 'echos1', gravorn: 'echos1', tambora: 'echos2', violyn: 'echos2', astreon: 'echos2', forgeron: 'boss1', mirage: 'boss1', violoniste: 'boss2', maestro: 'boss2', baron: 'boss3', abyssine: 'boss3', algorythme: 'boss3', cantor: 'boss3' };
const DUREE = { attaque: .9, touche: .6 };
let attente; export const chargerLior = () => attente ??= creerLior();
export async function creerActeur(id, { stade = 1 } = {}) {
  const g = new T.Group, o = new T.Group; g.add(o); let anime;
  if (id === 'lyrea') { construireLyrea(o); o.scale.setScalar(1 + (stade - 1) * .09); if (stade > 1) parer(o, stade); anime = animerLyrea; }
  else { const f = FICHIERS[id] ?? 'habitants', m = await import(`./perso/${f}.js`), c = m.CREER[id]; if (!c) throw new Error(`Personnage inconnu : ${id}`); c(o, { stade }); anime = m.animer; }
  contour(o); g.traverse(m => { if (m.isMesh && !m.userData.trait) m.castShadow = true; }); const b = new T.Box3().setFromObject(o), a = { id, g, o, stade, haut: Math.max(.8, b.max.y), etat: 'repos', te: 0, fige: false,
    jouer(e) { if (a.etat === 'vaincu' && e !== 'repos') return; if (a.etat !== e || DUREE[e]) { a.etat = e; a.te = 0; } },
    maj(dt, t) { a.te += dt; if (DUREE[a.etat] && a.te >= DUREE[a.etat]) { a.etat = a.suite ?? 'repos'; a.te = 0; } anime(o, t, a.te, a.etat, id); },
    phase(n) { o.userData.phase = n; }, liberer() { g.removeFromParent(); liberer(g); } };
  return a;
}
// Lyréa qui grandit : couronne de cordes, puis halo d'ailes de lumière
function parer(o, stade) {
  const m = new T.MeshStandardMaterial({ color: 0xffd77a, emissive: 0xffa030, emissiveIntensity: .7, metalness: .4, roughness: .4 }), tete = o.getObjectByName('tete') ?? o;
  for (let k = 0; k < stade - 1; k++) { const c = new T.Group, R = .2 + k * .1; c.position.set(0, .34 + k * .09, -.04); c.rotation.x = -.22; tete.add(c); const r = new T.Mesh(new T.TorusGeometry(R, .013, 8, 40), m); r.rotation.x = Math.PI / 2; c.add(r); for (let i = 0; i < 7; i++) { const e = new T.Mesh(new T.OctahedronGeometry(.026 + k * .01), m), a = i / 7 * Math.PI * 2; e.position.set(Math.cos(a) * R, .02, Math.sin(a) * R); c.add(e); } }
}
// Lior, avec la même façade
export async function acteurLior() {
  const l = await chargerLior(), a = { id: 'lior', g: l.groupe, haut: 2.7, etat: 'repos', te: 0, stade: 1, mine: (...x) => l.mine(...x),
    jouer(e) { l.lever(e === 'charge' ? 1 : 0); const c = e === 'charge' || e === 'parle' ? 'repos' : e; if (a.etat !== c || DUREE[c]) { a.etat = c; a.te = 0; l.jouer(c); } if (e === 'attaque' || e === 'charge') l.mine('effort', .9); if (e === 'touche') l.mine('peine', .8); if (e === 'vaincu') l.mine('peine'); },
    maj(dt) { a.te += dt; if (DUREE[a.etat] && a.te >= DUREE[a.etat]) a.jouer('repos'); l.maj(dt); }, phase() {}, liberer() { l.groupe.removeFromParent(); } };
  l.jouer('repos'); return a;
}
export function ombre(r = .8) { const m = new T.Mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ color: 0x1a1a40, transparent: true, opacity: .25, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; }
