import { T, contour } from './formes.js';
import { creerRendu, chargerLior } from './scene.js';
import { Foret, sol } from './foret.js';
import { U } from './decor.js';
import { porteeVolante, tornade, cercles } from './magie.js';
import { CREER as ENNEMIS } from './perso/sylvaria.js';
import { construireLyrea, animerLyrea } from './lyrea.js';
const q = new URLSearchParams(location.search), vue = q.get('vue') || 'reveil', R = creerRendu(document.getElementById('c'));
const foret = new Foret(R.s, { dense: +(q.get('dense') || 1) }), lior = await chargerLior(), ly = new T.Group; construireLyrea(ly); contour(ly); contour(lior.o); R.s.add(lior.o, ly);
const pose = (o, x, z, ry, dy = 0) => { o.position.set(x, sol(x, z) + dy, z); o.rotation.y = ry; }, lampe = new T.PointLight(0xffc98a, 14, 9, 1.5); R.s.add(lampe);
const cam = (p, v) => { R.cam.position.set(...p); R.cam.lookAt(...v); };
U.uT.value = 12.4;
const foe = (n, x, z, ry) => { const g = new T.Group; ENNEMIS[n](g); contour(g); R.s.add(g); pose(g, x, z, ry); return g; };
const E = {}; function combat() {
  pose(lior.o, -1.7, 4.0, Math.PI - .75); pose(ly, -3.25, 3.0, Math.PI - .85, 1.15); E.r = foe('ronce', 1.9, .5, -.75); E.r.rotation.x = -.12; E.p = foe('pupitre', 4.5, -2.4, -.75); E.p.position.y += .25; E.m = foe('metronome', .2, -4.6, -.2);
  lampe.position.set(-2.6, 3, 5.6); lampe.intensity = 16; cam([-4.6, 3.0, 9.4], [1.0, 1.75, -1]);
}
const VUES = {
  grimoire() { foret.etat(1, 60, 0, 0); combat(); lior.poser('attaque', .42); foret.soleil.intensity = 1.5; foret.hemi.intensity = 1.05; R.r.toneMappingExposure = .86; R.s.add(porteeVolante([[-1.35, 2.5, 3.1], [-.9, 3.5, 1.6], [.6, 3.9, .3], [2.3, 3.5, -.3], [3.9, 3.0, -1.2]], [[.34, 2, 0xff8a4a], [.52, 3, 0xff8fc7], [.7, 2, 0xff8a4a]]), cercles(-1.7, 4.0, 1.15, 0xffd07a, sol)); },
  tornade() { foret.etat(1, 60, 0, 0); combat(); lior.poser('attaque', .5); foret.hemi.intensity = 1.3; foret.soleil.intensity = 2.1; R.s.add(tornade(1.75, .3, 4.6, sol), porteeVolante([[-1.35, 2.5, 3.1], [-.8, 1.9, 1.9], [.3, 1.4, .8], [1.4, 1.2, 1.3], [2.6, 1.7, .6]], [[.2, 2, 0xff8a4a], [.42, 3, 0xff8fc7], [.62, 2, 0xff8a4a]], .75), cercles(-1.7, 4.0, 1.15, 0xffd07a, sol)); U.uO.value.set(1.75, .3, 3.1, 1); const l = new T.PointLight(0xff7a2a, 95, 15, 1.4); l.position.set(1.4, 2, 1.6); R.s.add(l); },
  visage() { foret.etat(1, 60, 0, 0); pose(lior.o, 0, 4, 0); lior.poser('repos', .6); ly.visible = false; lampe.position.set(1.2, 2.8, 6.4); lampe.intensity = 6; cam([.25, 2.35, 6.1], [0, 2.25, 4]); },
  corps() { foret.etat(1, 60, 0, 0); pose(lior.o, 0, 4, -.2); lior.poser('repos', .6); ly.visible = false; lampe.position.set(1.2, 2.8, 7.4); cam([.4, 1.7, 9.2], [0, 1.4, 4]); },
  ennemis() { foret.etat(1, 60, 0, 0); lior.o.visible = ly.visible = false; foe('ronce', -3.1, 1.5, .45); foe('pupitre', .1, 1.2, .1); foe('metronome', 3.2, 1.4, -.35); lampe.position.set(0, 4, 6); lampe.intensity = 30; cam([0, 2.6, 9.3], [0, 1.35, 0]); },
  muette() { foret.etat(0, 3.6, .2, 3.6); pose(lior.o, .9, 3.4, Math.PI + .35); lior.poser('repos', .6); pose(ly, 2.75, 3.1, Math.PI + .75, .95); lampe.position.set(1, 2.6, 5.4); cam([-1.1, 3.0, 11.2], [-.25, 3.15, -4]); },
  reveil() { foret.etat(1, 60, .2, 3.6); pose(lior.o, .9, 3.4, Math.PI + .35); lior.poser('repos', .6); pose(ly, 2.75, 3.1, Math.PI + .75, .95); lampe.position.set(1, 2.6, 5.4); cam([-1.1, 3.0, 11.2], [-.25, 3.15, -4]); },
};
VUES[vue](); animerLyrea(ly, 2.2, 0, 'repos'); foret.soleil.target.position.set(0, 0, -1);
R.r.info.autoReset = false; R.comp.render(); console.log('triangles', R.r.info.render.triangles, 'appels', R.r.info.render.calls); window.__pret = true;
