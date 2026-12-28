// Visionneuse de développement.
// Personnages : voir.html?perso=fichier:id,id2&etat=repos&t=1.2&angle=0.4&stade=2&d=8&y=1.4
// Région     : voir.html?region=jazzara&vie=1&heure=21&cam=x,y,z&vise=x,y,z&dense=1
import { T } from './formes.js';
import { creerRendu } from './scene.js';
import { contour } from './style.js';
import { U } from './decor.js';
const q = new URLSearchParams(location.search), n = (k, d) => q.has(k) ? +q.get(k) : d, v3 = (k, d) => q.has(k) ? q.get(k).split(',').map(Number) : d;
const R = creerRendu(document.getElementById('c')); U.uT.value = n('t', 1.2);
if (q.has('lior')) { // voir.html?lior=repos&te=.4&angle=0&mine=joie
  const { creerLior } = await import('./perso/lior.js'), l = await creerLior(n('demarche', 1)); R.s.background = new T.Color(0x6d7bb0); R.s.add(new T.HemisphereLight(0xc8c6ff, 0x5a4660, 1.7), l.groupe);
  const k = new T.DirectionalLight(0xffdcb0, 3); k.position.set(-4, 8, 8); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.normalBias = .03; const b = new T.DirectionalLight(0x8fa8ff, 1.6); b.position.set(6, 5, -7); R.s.add(k, b);
  if (q.has('v')) l.forcer(n('v', 0)); l.lever(n('leve', 0)); l.mine(q.get('mine') || 'calme'); for (let i = 0; i < 60; i++) l.maj(1 / 60); l.jouer(q.get('lior') || 'repos'); for (let i = 0; i < Math.round(n('te', .4) * 60); i++) l.maj(1 / 60); l.groupe.rotation.y = n('angle', 0); R.cam.fov = n('fov', 30); R.cam.updateProjectionMatrix();
  const y = n('y', 1.4), d = n('d', 6.6); R.cam.position.set(n('x', 0), y + n('h', .2), d); R.cam.lookAt(n('x', 0), y, 0);
} else if (q.has('perso')) {
  R.s.background = new T.Color(q.has('clair') ? 0x6d7bb0 : 0x3a3c55); R.cam.fov = n('fov', R.cam.fov); R.cam.updateProjectionMatrix(); const [f, ids] = q.get('perso').split(':'), m = await import(`./perso/${f}.js`), L = ids.split(',');
  R.s.add(new T.HemisphereLight(0xb8b6ff, 0x4a3a50, 1.7)); const k = new T.DirectionalLight(0xffd0a0, 3); k.position.set(-5, 9, 7); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); Object.assign(k.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); k.shadow.normalBias = .04; const b = new T.DirectionalLight(0x8fa8ff, 2); b.position.set(6, 5, -7); R.s.add(k, b);
  const s = new T.Mesh(new T.CircleGeometry(14, 48), new T.MeshStandardMaterial({ color: 0x4c4a63, roughness: 1 })); s.rotation.x = -Math.PI / 2; s.receiveShadow = true; R.s.add(s);
  const e = n('ecart', 3); L.forEach((id, i) => { const g = new T.Group, o = new T.Group; g.add(o); m.CREER[id](o, { stade: n('stade', 1) }); contour(o); g.position.x = (i - (L.length - 1) / 2) * e; g.rotation.y = n('angle', .35); R.s.add(g); m.animer(o, n('t', 1.2), n('te', .4), q.get('etat') || 'repos', id); });
  const y = n('y', 1.3), d = n('d', 7); R.cam.position.set(0, y + d * .12, d); R.cam.lookAt(0, y, 0);
} else {
  const m = await import(`./regions/${q.get('region')}.js`), r = m.creer(R.s, { dense: n('dense', 1) }); r.heure(n('heure', 19)); r.etat(n('vie', 1), n('rayon', 90), 0, 0); r.maj(.016, n('t', 1.2));
  const c = v3('cam', [0, 4.6, r.lieux.depart[1] + 8]); R.cam.position.set(c[0], c[1] + (q.has('cam') ? 0 : r.sol(c[0], c[2])), c[2]); R.cam.lookAt(...v3('vise', [0, 2.6, r.lieux.depart[1] - 8]));
}
R.r.info.autoReset = false; R.comp.render(); if (n('detail', 0)) R.s.traverse(o => { if (o.isMesh) { const k = (o.geometry.index ?? o.geometry.attributes.position).count / 3 * (o.count ?? 1); if (k > 3e4) console.log(Math.round(k), o.castShadow, o.material.type); } });
console.log('triangles', R.r.info.render.triangles, 'appels', R.r.info.render.calls); window.__pret = true;
