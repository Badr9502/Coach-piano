// Règles du combat : aucune dépendance à l'affichage.
export const NOTES = ['Do', 'Mi', 'Sol', 'La'];
export const SORTS = { Do: 'Braise', Mi: 'Givre', Sol: 'Éclair', La: 'Soin' };
export const COULEURS = { Do: '#ff7a4d', Mi: '#6fd3ff', Sol: '#ffd24a', La: '#7be08a' };
export const PV_MAX = 30, SOUFFLE_MAX = 4;
export const ENNEMIS = {
  feutre: { nom: 'Sourdine de feutre', pv: 16, attaque: 4, faible: 'Mi', motif: ['Mi', 'Do', 'Mi'], absorbe: true },
  cloche: { nom: 'Cloche bâillonnée', pv: 10, attaque: 3, faible: 'Sol', motif: ['Sol', 'Mi', 'Sol'], baillonne: true },
  tacet: { nom: 'Tacet', pv: 48, attaque: 5, faible: 'Sol', motif: ['La', 'Mi', 'Do'], boss: true },
};
export function jugement(ecartMs, actif = true) {
  const e = Math.abs(ecartMs);
  if (actif && e <= 120) return { nom: 'Parfait', mult: 1.5 };
  if (actif && e <= 250) return { nom: 'Bien', mult: 1.2 };
  return { nom: '', mult: 1 };
}
export function creerCombat(types, notes, hasard = Math.random, familier = false) {
  return {
    pv: PV_MAX, souffle: SOUFFLE_MAX, tour: 0, garde: false, bloquee: null, notes: [...notes], hasard, familier,
    ennemis: types.map(type => ({ type, ...ENNEMIS[type], pvMax: ENNEMIS[type].pv, coups: 1, ralenti: 0, vaincu: false, apaise: false })),
  };
}
export const actif = e => !e.vaincu && !e.apaise;
export const vacille = e => actif(e) && e.pv <= e.pvMax * .25;
export const peutJouer = (c, note, dejaJouees) => dejaJouees < 3 && c.souffle > dejaJouees && c.notes.includes(note) && c.bloquee !== note;
export function accord(notes) {
  const s = [...notes].sort().join();
  return s === 'Do,Mi,Sol' ? 'majeur' : s === 'Do,La,Mi' ? 'mineur' : null;
}
export function resoudreTour(c, coups, cible = 0) {
  const ev = [], proteges = new Set(), viser = () => {
    if (!c.ennemis[cible] || !actif(c.ennemis[cible])) cible = c.ennemis.findIndex(actif);
    return cible;
  };
  const blesser = (i, val, note) => {
    const e = c.ennemis[i]; if (!e || !actif(e)) return;
    if (e.absorbe) { e.absorbe = false; ev.push({ type: 'absorbe', i, note }); return; }
    const v = Math.max(1, Math.round(val)), seuil = e.pvMax * .25, avant = e.pv;
    if (avant > seuil) proteges.add(i);
    e.pv = Math.max(proteges.has(i) ? 1 : 0, avant - v);
    ev.push({ type: 'degats', i, valeur: v, note, faible: note === e.faible });
    if (!e.pv) { e.vaincu = true; ev.push({ type: 'vaincu', i }); return; }
    if (avant > seuil && e.pv <= seuil) ev.push({ type: 'vacille', i });
    if (e.boss && e.coups === 1 && e.pv <= e.pvMax / 2) { e.coups = 2; ev.push({ type: 'phase', i }); }
  };
  const soigner = v => { const a = c.pv; c.pv = Math.min(PV_MAX, c.pv + Math.round(v)); ev.push({ type: 'soin', valeur: c.pv - a }); };
  c.souffle -= coups.length;
  const notes = coups.map(x => x.note), nom = coups.length === 3 && accord(notes);
  const calme = coups.length === 3 && viser() >= 0 && vacille(c.ennemis[cible]) && c.ennemis[cible].motif.join() === notes.join();
  const moyenne = coups.reduce((s, x) => s + x.mult, 0) / (coups.length || 1);
  if (calme) { c.ennemis[cible].apaise = true; ev.push({ type: 'apaise', i: cible }); }
  else if (nom === 'majeur') {
    const e = c.ennemis[viser()], bonus = notes.includes(e.faible);
    ev.push({ type: 'accord', nom });
    blesser(cible, (14 + (bonus ? 4 : 0)) * moyenne, bonus ? e.faible : 'Sol');
  } else if (nom === 'mineur') { ev.push({ type: 'accord', nom }); soigner(10 * moyenne); c.garde = true; ev.push({ type: 'garde' }); }
  else for (const { note, mult } of coups) {
    if (note === 'La') { soigner(4 * mult); continue; }
    const i = viser(); if (i < 0) break;
    const e = c.ennemis[i], f = x => x.faible === note ? 2 : 1;
    blesser(i, (note === 'Do' ? 4 : 3) * f(e) * mult, note);
    if (note === 'Mi') e.ralenti = 1;
    if (note === 'Sol') c.ennemis.forEach((x, j) => j !== i && blesser(j, f(x) * mult, note));
  }
  c.bloquee = null;
  return ev;
}
export function attaquer(c, i, paree) {
  const e = c.ennemis[i], ev = []; if (!actif(e)) return ev;
  let v = Math.max(0, e.attaque - e.ralenti); e.ralenti = 0;
  if (paree) v = Math.ceil(v / 2);
  if (c.garde) { c.garde = false; v = 0; ev.push({ type: 'bloque' }); }
  if (c.familier && v && c.pv - v <= 8) { c.familier = false; v = 0; ev.push({ type: 'familier' }); }
  c.pv = Math.max(0, c.pv - v); ev.push({ type: 'touche', i, valeur: v, paree });
  if (e.baillonne && !paree && !c.bloquee && c.tour % 2 === 1 && c.notes.length > 2) {
    c.bloquee = c.notes[Math.floor(c.hasard() * c.notes.length)]; ev.push({ type: 'baillon', note: c.bloquee });
  }
  return ev;
}
export function finTour(c) {
  c.tour++; c.souffle = Math.min(SOUFFLE_MAX, c.souffle + 2); const ev = [];
  for (const [i, e] of c.ennemis.entries()) if (e.boss && actif(e) && c.tour % 2 === 0) {
    const autres = NOTES.slice(0, 3).filter(n => n !== e.faible); e.faible = autres[Math.floor(c.hasard() * autres.length)];
    ev.push({ type: 'faiblesse', i, note: e.faible });
  }
  return ev;
}
export const issue = c => c.pv <= 0 ? 'defaite' : c.ennemis.every(e => !actif(e)) ? 'victoire' : null;
