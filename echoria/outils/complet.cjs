// Joue tout le jeu en accéléré, de l'introduction aux deux fins, et s'arrête à la première erreur (code de sortie 1) :
//   node outils/complet.cjs [SECONDES par tronçon] [tronçons]        PORT=8131 par défaut ; compter une à deux minutes en tout
// Chaque tronçon ferme le navigateur et reprend la sauvegarde : la reprise est vérifiée au passage.
const { chromium } = require('playwright'), [, , sec = 45, max = 6] = process.argv, PORT = process.env.PORT ?? 8131;
const jouer = async ({ duree, faites }) => {
  const I = await import('./src/interface.js'), H = await import('./src/histoire.js'), S = window.__S, J = window.__jeu, L = [], t0 = performance.now(), att = ms => new Promise(r => setTimeout(r, ms)); let avant = '', attente = 0;
  I.reglage.robot = q => /efface/.test(q) ? 1 : q === H.FINAL.boss.choix.question ? faites.length : 0; I.reglage.auto = k => k === 'duel' ? Math.random() < .85 : 'parfait';
  // comme à l'écran : la note réduite au silence n'est pas proposée
  I.reglage.sort = c => { const N = J.s.notes.filter(n => n !== c.c.muette), un = () => N[Math.floor(Math.random() * N.length)]; return { notes: [un(), un(), un()], lecture: null }; };
  while (!window.__erreur && performance.now() - t0 < duree && faites.length < 2) {
    await att(2); for (let i = 0; i < 6; i++) J.maj(.05);
    if (J.occupe || !J.exp.actif) { if (++attente > 4000) { L.push('BLOQUÉ ' + document.getElementById('ui').innerText.slice(0, 200).replace(/\n/g, ' · ')); break; } continue; } attente = 0;
    const s = J.s, cle = `${s.lieu} ${s.region} ${s.lieu === 'region' ? S.etape(s) ?? 'terminée' : ''}`; if (cle !== avant) { avant = cle; L.push(cle); }
    if (s.fins.length && window.__final) { window.__final = 0; faites.push(s.fins.at(-1)); L.push('FIN ' + s.fins.at(-1)); if (faites.length > 1) break; }
    if (s.lieu === 'region' && !S.etape(s)) { const r = S.finalOuvert(s) ? { lieu: 'final' } : { lieu: 'region', region: S.regionConseillee(s) }; await J.pause(async () => r); continue; }
    const P = J.exp.points.find(q => q.auto) ?? J.exp.points.find(q => q.marque === true); if (!P) { L.push('BLOQUÉ : rien à faire'); break; } if (s.lieu === 'final') window.__final = 1;
    J.exp.p.set(P.x, J.decor.sol(P.x, P.z), P.z); J.maj(.01); if (J.exp.sous === P && !P.auto) J.exp.agir();
  }
  return { L, faites, erreur: window.__erreur, partie: localStorage.getItem('echoria-1') };
};
(async () => {
  let partie = null, faites = [], mal = 0;
  for (let k = 0; k < +max && faites.length < 2 && !mal; k++) {
    const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext({ viewport: { width: 412, height: 860 }, hasTouch: true, isMobile: true });
    if (partie) await c.addInitScript(v => localStorage.setItem('echoria-1', v), partie); const p = await c.newPage(); p.on('console', m => { if (m.type() === 'error') { console.log('CONSOLE', m.text().slice(0, 500)); mal = 1; } }); p.on('pageerror', e => { console.log('ERREUR', e.stack.slice(0, 500)); mal = 1; });
    await p.goto(`http://localhost:${PORT}/index.html?robot=1&noir=1${partie ? '' : '&neuf=1'}`); await p.waitForFunction('window.__pret||window.__erreur', null, { timeout: 60000 });
    const r = await p.evaluate(jouer, { duree: sec * 1000, faites }); console.log(r.L.join('\n')); if (r.erreur) { console.log('ERREUR JEU', r.erreur); mal = 1; } if (r.L.some(x => /BLOQUÉ/.test(x))) mal = 1; ({ partie, faites } = r); await b.close();
  }
  console.log(mal ? 'ÉCHEC' : faites.length === 2 ? 'TOUT EST JOUABLE' : 'PAS FINI : augmente les tronçons'); process.exit(mal || faites.length < 2 ? 1 : 0);
})();
