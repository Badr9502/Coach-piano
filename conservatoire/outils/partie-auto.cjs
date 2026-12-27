// Joue une partie complète dans un navigateur. node outils/partie-auto.cjs URL DOSSIER [telephone] [frapper] [suite] [final]
const { chromium } = require('playwright'); const [, , url, sortie, ...opt] = process.argv, tel = opt.includes('telephone'), frapper = opt.includes('frapper');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(tel ? { viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true } : { viewport: { width: 800, height: 450 } }); const err = [];
  p.on('pageerror', e => err.push(e.message)); p.on('console', m => (m.type() === 'error' || m.text().includes('illisible')) && err.push(m.text())); p.on('requestfailed', r => err.push('échec ' + r.url()));
  await p.addInitScript(() => { if (!localStorage.getItem('conservatoire-echos-1')) localStorage.setItem('conservatoire-echos-1', JSON.stringify({ reglages: { qualite: 'basse' } })); }); await p.goto(url); await p.waitForFunction('window.__jeu?.etat=="titre"', null, { timeout: 60000 }); const photo = n => p.screenshot({ path: `${sortie}/${tel ? 'tel-' : ''}${n}.png` }); await photo('titre'); await p.click(opt.includes('final') ? '#mouvement3' : opt.includes('suite') ? '#mouvement2' : '#nouveau');
  await p.evaluate(frapper => { // le robot utilise les mêmes entrées qu'un joueur
    const J = window.__jeu, T = { h: 'ArrowUp', b: 'ArrowDown', g: 'ArrowLeft', d: 'ArrowRight' }, k = (c, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })), note = n => k('Digit' + (J.notes.indexOf(n) + 1), true); let q = 0, cote = 0, vieux = [0, 0], bloque = 0; window.__log = [];
    const aller = (x, z) => { const dx = x - J.pos.x, dz = z - J.pos.z; if (Math.hypot(J.pos.x - vieux[0], J.pos.z - vieux[1]) < .03) { if (++bloque > 3) cote = 9; } else bloque = 0; vieux = [J.pos.x, J.pos.z]; if (cote > 0) { cote--; k(T.d, true); k(T.g, false); k(T.h, false); k(T.b, false); return; } k(T.d, dx > .35); k(T.g, dx < -.35); k(T.b, dz > .35); k(T.h, dz < -.35); }, stop = () => Object.values(T).forEach(c => k(c, false));
    setInterval(() => {
      const e = J.etat; if (e !== 'explore') stop(); if (e === 'dialogue') return J.agir();
      if (e === 'combat') { if (J.parade) { if (!J.parade.silence && Math.abs(J.son.temps() - J.parade.t) < .16) note(J.parade.note); return; } if (!J.tour) return; const c = J.combat, f = c.ennemis[c.cible]; if (c.souffle < 3) return J.agir(); const calme = !frapper && f.pv <= f.pvMax * .25, m = (calme ? f.motif : c.pv < 12 && c.notes.includes('La') ? ['La', 'Do', 'Mi'] : c.notes.includes('Sol') ? ['Do', 'Mi', 'Sol'] : ['Mi', 'Mi', 'Mi']); if (m.includes(c.bloquee)) return J.agir(); return m.forEach(note); }
      if (e === 'concert' && J.concert) return note(J.concert); if (e !== 'explore' || q-- > 0) return; const o = J.objets.find(o => o[0] !== 'echo'), f = J.foes.find(f => !f[2]), S = J.salle.porte.notes, dem = J.salle.p / 2, boss = J.salle.boss;
      if (o) return aller(o[1], o[2]); if (f) return aller(f[0], f[1]); if (J.ouverte) return aller(0, -dem); if (J.pos.z > -dem + (boss ? 7 : 4)) return aller(0, -dem + (boss ? 6.6 : 3)); stop(); S.forEach(note); q = 8;
    }, 100);
  }, frapper);
  const vus = new Set; const t0 = Date.now(); let fini = false;
  while (Date.now() - t0 < 400000) { const s = await p.evaluate('({e:__jeu.etat,s:__jeu.partie.salle,pv:__jeu.combat?.pv,x:__jeu.pos.x.toFixed(1),z:__jeu.pos.z.toFixed(1)})'), c = s.e + s.s; if (!vus.has(c) && ['explore', 'combat', 'dialogue', 'concert', 'fin'].includes(s.e)) { vus.add(c); await p.waitForTimeout(s.e === 'combat' ? 900 : 300); await photo(c); console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', JSON.stringify(s)); } if (s.e === 'fin') { fini = true; break; } await p.waitForTimeout(250); }
  console.log(fini ? 'FIN ATTEINTE' : 'BLOQUÉ ' + await p.evaluate('JSON.stringify([__jeu.etat,__jeu.partie,__jeu.combat,__jeu.pos,__jeu.objets,__jeu.foes])'), await p.evaluate('document.getElementById("bilan").innerText')); console.log('erreurs', err); await b.close();
})();
