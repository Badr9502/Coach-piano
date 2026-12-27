// Images de contrôle. node outils/photo.cjs SORTIE.png LARGEUR HAUTEUR "voir.html?…"   (serveur local sur le port 8131)
// Trois navigateurs au plus tournent en même temps sur la machine.
const { chromium } = require('playwright'), fs = require('fs'); const [, , sortie, W, H, page] = process.argv;
(async () => {
  let place; for (let i = 0; place === undefined; i++) { for (let k = 0; k < 3; k++) { const f = `/tmp/echoria-place-${k}`; try { fs.mkdirSync(f); place = f; break; } catch { try { if (Date.now() - fs.statSync(f).mtimeMs > 120000) fs.rmdirSync(f); } catch {} } } if (place === undefined) await new Promise(r => setTimeout(r, 700)); }
  try {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: +W, height: +H } });
    p.on('console', m => /Driver Message/.test(m.text()) || console.log(m.text().slice(0, 700))); let ko = 0; p.on('pageerror', e => { ko = 1; console.log('ERREUR', e.stack.slice(0, 700)); p.evaluate('window.__pret = 1').catch(() => {}); });
    await p.goto('http://localhost:8131/' + page); await p.waitForFunction('window.__pret', null, { timeout: 80000 }).catch(() => console.log('DÉLAI DÉPASSÉ')); await p.screenshot({ path: sortie, timeout: 60000 }); await b.close();
  } finally { fs.rmdirSync(place); }
})();
