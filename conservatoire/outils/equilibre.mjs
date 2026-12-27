// Simule des joueurs sur chaque combat, avec les vraies règles. node outils/equilibre.mjs [parties]
import * as R from '../src/regles.js';
export const COMBATS = [
  ['Galerie : Sourdine', ['feutre'], 2], ['Atelier : 2 Cloches', ['cloche', 'cloche'], 3], ['Tacet', ['tacet'], 4],
  ['Volière : 2 Anches', ['anche', 'anche'], 5], ['Chambre : Sourdine, Anche', ['feutre', 'anche'], 6], ['Fermata', ['fermata'], 7],
  ['Absents : 2 Soupirs', ['soupir', 'soupir'], 7], ['Miroirs : Cloche, Soupir', ['cloche', 'soupir'], 7], ['Le Silence, avec aides', ['silence'], 7, true], ['Le Silence, sans aide', ['silence'], 7, false],
].map(([nom, types, n, amis]) => ({ nom, types, amis, notes: ['Do', 'Mi', 'Sol', 'La', 'Ré', 'Si', 'Fa'].slice(0, n) }));
// ecart : imprécision en ms ; lit : bonne note reconnue ; tait : respecte le soupir ; ruse : joue la faiblesse, l'accord ou le soin quand il faut
export const JOUEURS = {
  debutant: { ecart: 260, lit: .6, tait: .65, ruse: .35, accords: 0, motif: .5 },
  moyen: { ecart: 130, lit: .88, tait: .85, ruse: .75, accords: .3, motif: .8 },
  bon: { ecart: 65, lit: .98, tait: .96, ruse: .95, accords: .6, motif: .95 },
};
export function graine(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const MAJEURS = [['Do', 'Mi', 'Sol'], ['Fa', 'La', 'Do'], ['Sol', 'Si', 'Ré']], MINEURS = [['La', 'Do', 'Mi'], ['Ré', 'Fa', 'La'], ['Mi', 'Sol', 'Si']];
function choisir(c, J, r) {
  const e = c.ennemis[c.cible], sait = l => l.find(x => x.every(n => c.notes.includes(n) && c.bloquee !== n)), possible = c.notes.filter(n => n !== c.bloquee), plein = c.souffle >= 3;
  if (R.vacille(e) && r() < J.motif) { if (!plein) return []; if (sait([e.motif])) return e.motif; }
  if (c.pv <= 13 && r() < J.ruse) { if (plein && r() < J.accords && sait(MINEURS)) return sait(MINEURS); if (possible.includes('La')) return Array(Math.min(2, c.souffle)).fill('La'); }
  if (plein && r() < J.accords && !e.absorbe) { const a = MAJEURS.filter(x => sait([x])); if (a.length) return a.find(x => x.includes(e.faible)) || a[0]; }
  return Array.from({ length: Math.min(3, c.souffle) }, () => r() < J.ruse && possible.includes(e.faible) ? e.faible : possible[Math.floor(r() * possible.length)]);
}
export function partie(combat, J, r, niveau, defaites = 0) {
  const c = R.creerCombat(combat.types, combat.notes, r, true, niveau, defaites), ecart = () => J.ecart * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), fenetre = (R.NIVEAUX?.[niveau]?.fenetre ?? .25) * 1000;
  if (combat.amis) R.aider(c, 'tacet');
  while (c.tour < 60) {
    c.cible = c.ennemis.findIndex(R.actif); const coups = choisir(c, J, r).map(note => ({ note, mult: R.jugement(ecart()).mult }));
    for (const e of R.resoudreTour(c, coups, c.cible)) if (e.type === 'phase' && combat.amis && R.actif(c.ennemis[e.i])) R.aider(c, 'fermata');
    if (R.issue(c)) break;
    c.ennemis.forEach((e, i) => { for (let k = 0; k < e.coups; k++) if (R.actif(e) && c.pv > 0) R.attaquer(c, i, R.muette(e, c.tour, i, k) ? r() < J.tait : r() < J.lit && Math.abs(ecart()) <= fenetre); });
    if (R.issue(c)) break; R.finTour(c);
  }
  return { gagne: R.issue(c) === 'victoire', tours: c.tour + 1, pv: c.pv };
}
export function mesurer(combat, J, n, niveau, defaites = 0) { const r = graine(7), l = Array.from({ length: n }, () => partie(combat, J, r, niveau, defaites)), g = l.filter(x => x.gagne), moy = (a, k) => a.reduce((s, x) => s + x[k], 0) / (a.length || 1); return { gagne: Math.round(g.length / n * 100), tours: +moy(l, 'tours').toFixed(1), pv: Math.round(moy(g, 'pv')) }; }
if (import.meta.url === `file://${process.argv[1]}`) for (const niveau of Object.keys(R.NIVEAUX || { actuel: 0 })) {
  console.log(`\n${niveau.toUpperCase()}   victoires / tours / PV restants\n${''.padEnd(28)}${Object.keys(JOUEURS).map(x => x.padEnd(18)).join('')}`);
  for (const c of COMBATS) console.log(c.nom.padEnd(28) + Object.values(JOUEURS).map(J => { const m = mesurer(c, J, +process.argv[2] || 2000, niveau); return `${m.gagne} % / ${m.tours} / ${m.pv}`.padEnd(18); }).join(''));
}
