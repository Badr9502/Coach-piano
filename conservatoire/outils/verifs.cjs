// Cas hors parcours principal. node outils/verifs.cjs URL DOSSIER
const { chromium } = require('playwright'); const [, , url, sortie] = process.argv; const L = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'];
(async () => {
  const b = await chromium.launch({ args: L }), dit = (n, ok, x = '') => console.log(ok ? 'OK  ' : 'KO  ', n, x);
  const ouvrir = async (o = {}, f) => { const c = await b.newContext({ viewport: { width: 800, height: 450 }, ...o }), p = await c.newPage(); p.err = []; p.on('pageerror', e => p.err.push(e.message)); await f?.(p); await p.goto(url); await p.waitForFunction('window.__jeu?.etat=="titre"', null, { timeout: 40000 }); return p; };
  const basse = p => p.addInitScript(() => { if (!localStorage.getItem('conservatoire-echos-1')) localStorage.setItem('conservatoire-echos-1', JSON.stringify({ reglages: { qualite: 'basse' }, partie: { salle: 1, notes: ['Do', 'Mi'], echos: [] } })); });
  const passer = async p => { for (let i = 0; i < 40; i++) { if (await p.evaluate('__jeu.etat') === 'explore' && i > 8) break; await p.evaluate('__jeu.agir()'); await p.waitForTimeout(250); } };
  await Promise.all([
    (async () => { // reprise, écho, pause, défaite
      const p = await ouvrir({}, basse); dit('Continuer proposé', await p.isVisible('#continuer')); await p.click('#continuer'); await p.waitForTimeout(1200); dit('reprise en salle 1', await p.evaluate('__jeu.partie.salle===1&&__jeu.partie.notes.length===2')); await passer(p);
      await p.evaluate('__jeu.pos.set(-6.6,0,5);__jeu.noter("Mi")'); await p.waitForTimeout(700); await p.screenshot({ path: sortie + '/echo.png' }); await p.evaluate('__jeu.pos.set(-7.4,0,5);__jeu.noter("Mi")'); await p.waitForTimeout(900); dit('écho ramassé', await p.evaluate('__jeu.partie.echos.includes(1)')); await passer(p);
      await p.keyboard.press('Escape'); dit('pause', await p.isVisible('#pause')); await p.screenshot({ path: sortie + '/pause.png' }); await p.click('#reprendre'); dit('reprise', !(await p.evaluate('__jeu.enPause')));
      await p.evaluate('__jeu.pos.set(0,0,0)'); await p.waitForFunction('__jeu.combat&&__jeu.tour', null, { timeout: 15000 }); await p.evaluate('__jeu.combat.pv=3;__jeu.combat.familier=false;__jeu.agir()'); await p.waitForFunction('__jeu.combat?.pv===0', null, { timeout: 15000 }); await p.waitForFunction('__jeu.tour&&__jeu.combat.pv===30', null, { timeout: 20000 }); dit('défaite puis nouvel essai', true);
      await p.evaluate('__jeu.combat.pv=12;__jeu.agir()'); await p.waitForFunction('__jeu.combat.familier===false', null, { timeout: 15000 }); await p.waitForTimeout(250); await p.screenshot({ path: sortie + '/protege.png' }); dit('Vibrisse protège', await p.evaluate('__jeu.combat.pv===12')); dit('aucune erreur', !p.err.length, p.err.join());
    })(),
    (async () => { const p = await ouvrir({}, async p => { await basse(p); await p.route('**/lior.glb', r => r.abort()); }); dit('modèle absent : le jeu démarre', true); await p.context().close(); })(),
    (async () => { const p = await ouvrir({}, p => p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('refusé'); } }))); await p.click('#nouveau'); await p.waitForTimeout(1500); dit('stockage refusé : le jeu démarre', await p.evaluate('__jeu.etat!=="titre"') && !p.err.length, p.err.join()); await p.context().close(); })(),
    (async () => { const p = await ouvrir({ viewport: { width: 390, height: 780 }, isMobile: true, hasTouch: true }, basse); await p.screenshot({ path: sortie + '/titre-tel.png' }); await p.click('#ouvrirreg'); await p.click('#bpiano'); await p.waitForTimeout(500); dit('micro refusé : message clair', (await p.textContent('#tpiano')).includes('n’est pas accessible')); await p.context().close(); })(),
  ]); await b.close();
})().catch(e => { console.log('KO', e.message); process.exit(1); });
