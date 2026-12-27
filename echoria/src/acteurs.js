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
function parer(o, stade) { const m = new T.MeshStandardMaterial({ color: 0xffd77a, emissive: 0xffa030, emissiveIntensity: .7, metalness: .4, roughness: .4 }), b = new T.Box3().setFromObject(o), h = b.max.y; for (let k = 0; k < stade - 1; k++) { const r = new T.Mesh(new T.TorusGeometry(.26 + k * .13, .018, 8, 40), m); r.position.set(0, h + .1 + k * .1, .1); r.rotation.x = Math.PI / 2 - .25; o.add(r); for (let i = 0; i < 7; i++) { const e = new T.Mesh(new T.OctahedronGeometry(.035 + k * .012), m), a = i / 7 * Math.PI * 2; e.position.set(Math.cos(a) * (.26 + k * .13), 0, Math.sin(a) * (.26 + k * .13)); e.position.applyAxisAngle(new T.Vector3(1, 0, 0), .25); e.position.add(r.position); o.add(e); } } }
// Lior, avec la même façade
export async function acteurLior() {
  const l = await chargerLior(), a = { id: 'lior', g: l.groupe, haut: 2.7, etat: 'repos', te: 0, stade: 1, mine: (...x) => l.mine(...x),
    jouer(e) { const c = e === 'charge' || e === 'parle' ? 'repos' : e; if (a.etat !== c || DUREE[c]) { a.etat = c; a.te = 0; l.jouer(c); } if (e === 'attaque' || e === 'charge') l.mine('effort', .9); if (e === 'touche') l.mine('peine', .8); if (e === 'vaincu') l.mine('peine'); },
    maj(dt) { a.te += dt; if (DUREE[a.etat] && a.te >= DUREE[a.etat]) a.jouer('repos'); l.maj(dt); }, phase() {}, liberer() { l.groupe.removeFromParent(); } };
  l.jouer('repos'); return a;
}
export function ombre(r = .8) { const m = new T.Mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ color: 0x1a1a40, transparent: true, opacity: .25, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m; }
