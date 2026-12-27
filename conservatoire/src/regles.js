// Règles du combat : aucune dépendance à l'affichage.
export const NOTES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
export const SORTS = { Do: 'Braise', Ré: 'Brise', Mi: 'Givre', Fa: 'Écho', Sol: 'Éclair', La: 'Soin', Si: 'Trille' };
export const COULEURS = { Do: '#ff7a4d', Ré: '#5fe6cf', Mi: '#6fb8ff', Fa: '#ff8fc7', Sol: '#ffd24a', La: '#8fe06a', Si: '#c39bff' };
export const PV_MAX = 30, SOUFFLE_MAX = 4;
export const ENNEMIS = {
  feutre: { nom: 'Sourdine de feutre', pv: 16, attaque: 4, faible: 'Mi', motif: ['Mi', 'Do', 'Mi'], absorbe: true },
  cloche: { nom: 'Cloche bâillonnée', pv: 10, attaque: 3, faible: 'Sol', motif: ['Sol', 'Mi', 'Sol'], baillonne: true },
  tacet: { nom: 'Tacet', pv: 48, attaque: 5, faible: 'Sol', motif: ['La', 'Mi', 'Do'], boss: true, change: ['Do', 'Mi', 'Sol'] },
  anche: { nom: 'Anche siffleuse', pv: 12, attaque: 3, faible: 'Ré', motif: ['Mi', 'Ré', 'Mi'], aspire: true },
  fermata: { nom: 'Fermata', pv: 54, attaque: 5, faible: 'Ré', motif: ['Mi', 'Fa', 'La'], boss: true, change: ['Ré', 'Fa', 'Si'], tient: true },
  soupir: { nom: 'Soupir', pv: 14, attaque: 4, faible: 'Fa', motif: ['La', 'Sol', 'La'], soupire: true },
  silence: { nom: 'Le Silence', pv: 60, attaque: 5, faible: 'Fa', motif: ['Fa', 'Ré', 'Do'], boss: true, change: ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'Si'], soupire: true, absorbe: true },
};
// pv, pvBoss : facteurs de résistance ; att : attaque en plus ; fenetre : tolérance de la parade en secondes ; aide : attaque en moins par défaite, deux fois au plus
export const NIVEAUX = {
  douce: { pv: .9, pvBoss: 1.1, att: 0, fenetre: .35, aide: 1 },
  normale: { pv: 1.1, pvBoss: 1.4, att: 1, fenetre: .25, aide: 1 },
  virtuose: { pv: 1.4, pvBoss: 1.8, att: 2, fenetre: .16, aide: 0 },
};
// une même note répétée dans la suite s'étouffe
export const REPETEE = [1, .7, .5];
export function jugement(ecartMs, actif = true) {
  const e = Math.abs(ecartMs);
  if (actif && e <= 120) return { nom: 'Parfait', mult: 1.5 };
  if (actif && e <= 250) return { nom: 'Bien', mult: 1.2 };
  return { nom: '', mult: 1 };
}
export function creerCombat(types, notes, hasard = Math.random, familier = false, niveau = 'normale', defaites = 0) {
  const N = niveau.pv ? niveau : NIVEAUX[niveau] || NIVEAUX.normale, aide = N.aide * Math.min(2, defaites);
  return {
    pv: PV_MAX, souffle: SOUFFLE_MAX, tour: 0, garde: false, bloquee: null, notes: [...notes], hasard, familier, fenetre: N.fenetre, aide,
    ennemis: types.map(type => { const E = ENNEMIS[type], pv = Math.round(E.pv * (E.boss ? N.pvBoss : N.pv)); return { type, ...E, pv, pvMax: pv, attaque: Math.max(2, E.attaque + N.att - aide), coups: 1, ralenti: 0, vaincu: false, apaise: false }; }),
  };
}
export const actif = e => !e.vaincu && !e.apaise;
export const vacille = e => actif(e) && e.pv <= e.pvMax * .25;
export const peutJouer = (c, note, dejaJouees) => dejaJouees < 3 && c.souffle > dejaJouees && c.notes.includes(note) && c.bloquee !== note;
export const meme = (a, b) => [...a].sort().join() === [...b].sort().join();
export function debutJuste(jouees, melodie) { let k = Math.min(jouees.length, melodie.length); while (k && jouees.slice(-k).join() !== melodie.slice(0, k).join()) k--; return k; }
const ACCORDS = [['Do', 'majeur', 'Do Mi Sol'], ['Fa', 'majeur', 'Fa La Do'], ['Sol', 'majeur', 'Sol Si Ré'], ['La', 'mineur', 'La Do Mi'], ['Ré', 'mineur', 'Ré Fa La'], ['Mi', 'mineur', 'Mi Sol Si']];
const trouver = notes => ACCORDS.find(a => meme(a[2].split(' '), notes));
export const accord = notes => trouver(notes)?.[1] ?? null;
export const nomAccord = notes => { const a = trouver(notes); return a ? `${a[0]} ${a[1]}` : ''; };
export function resoudreTour(c, coups, cible = 0) {
  const ev = [], proteges = new Set(), viser = () => {
    if (!c.ennemis[cible] || !actif(c.ennemis[cible])) cible = c.ennemis.findIndex(actif);
    return cible;
  };
  const blesser = (i, val, note, repetee = false) => {
    const e = c.ennemis[i]; if (!e || !actif(e)) return;
    if (e.absorbe) { e.absorbe = false; ev.push({ type: 'absorbe', i, note }); return; }
    const v = Math.max(1, Math.round(val)), seuil = e.pvMax * .25, avant = e.pv;
    if (avant > seuil) proteges.add(i);
    e.pv = Math.max(proteges.has(i) ? 1 : 0, avant - v);
    ev.push({ type: 'degats', i, valeur: v, note, faible: note === e.faible, repetee });
    if (!e.pv) { e.vaincu = true; ev.push({ type: 'vaincu', i }); return; }
    if (avant > seuil && e.pv <= seuil) ev.push({ type: 'vacille', i });
    if (e.boss && e.coups === 1 && e.pv <= e.pvMax / 2) { e.coups = 2; ev.push({ type: 'phase', i }); }
  };
  const soigner = v => { const a = c.pv; c.pv = Math.min(PV_MAX, c.pv + Math.round(v)); ev.push({ type: 'soin', valeur: c.pv - a }); };
  let echo = false; const deja = {}; c.souffle -= coups.length;
  const notes = coups.map(x => x.note), nom = coups.length === 3 && accord(notes);
  const calme = coups.length === 3 && viser() >= 0 && vacille(c.ennemis[cible]) && c.ennemis[cible].motif.join() === notes.join();
  const moyenne = coups.reduce((s, x) => s + x.mult, 0) / (coups.length || 1);
  if (calme) { c.ennemis[cible].apaise = true; ev.push({ type: 'apaise', i: cible }); }
  else if (nom === 'majeur') {
    const e = c.ennemis[viser()], bonus = notes.includes(e.faible);
    ev.push({ type: 'accord', nom, titre: nomAccord(notes) });
    blesser(cible, (16 + (bonus ? 6 : 0)) * moyenne, bonus ? e.faible : 'Sol');
  } else if (nom === 'mineur') { ev.push({ type: 'accord', nom, titre: nomAccord(notes) }); soigner(10 * moyenne); c.garde = true; ev.push({ type: 'garde' }); }
  else for (const coup of coups) {
    const { note } = coup, fois = deja[note] = (deja[note] ?? -1) + 1, mult = coup.mult * REPETEE[Math.min(2, fois)] * (echo ? 2 : 1); echo = note === 'Fa'; // Écho double la note suivante
    if (note === 'Ré') c.souffle = Math.min(SOUFFLE_MAX, c.souffle + 1);
    if (note === 'La') { soigner(4 * mult); continue; }
    const i = viser(); if (i < 0) break;
    const e = c.ennemis[i], f = x => x.faible === note ? 2 : 1;
    blesser(i, { Do: 4, Ré: 3, Mi: 3, Fa: 2, Sol: 3, Si: 2 }[note] * f(e) * mult, note, fois > 0);
    if (note === 'Si' && viser() >= 0) blesser(cible, 2 * f(c.ennemis[cible]) * mult, note);
    if (note === 'Mi') e.ralenti = 1;
    if (note === 'Sol') c.ennemis.forEach((x, j) => j !== i && blesser(j, f(x) * mult, note));
  }
  c.bloquee = null;
  return ev;
}
export function attaquer(c, i, paree) {
  const e = c.ennemis[i], ev = []; if (!actif(e)) return ev;
  let v = Math.max(0, e.attaque - e.ralenti); e.ralenti = 0;
  if (paree) v = Math.floor(v / 2);
  if (c.garde) { c.garde = false; v = 0; ev.push({ type: 'bloque' }); }
  if (c.familier && v && c.pv - v <= 8) { c.familier = false; v = 0; ev.push({ type: 'familier' }); }
  c.pv = Math.max(0, c.pv - v); ev.push({ type: 'touche', i, valeur: v, paree });
  if (e.aspire && !paree && v && c.souffle > 0) { c.souffle--; ev.push({ type: 'aspire' }); }
  if (e.baillonne && !paree && !c.bloquee && c.tour % 2 === 1 && c.notes.length > 2) {
    c.bloquee = c.notes[Math.floor(c.hasard() * c.notes.length)]; ev.push({ type: 'baillon', note: c.bloquee });
  }
  return ev;
}
export function finTour(c) {
  c.tour++; c.souffle = Math.min(SOUFFLE_MAX, c.souffle + 2); const ev = [];
  for (const [i, e] of c.ennemis.entries()) if (e.boss && actif(e) && c.tour % 2 === 0) {
    const autres = e.change.filter(n => n !== e.faible); e.faible = autres[Math.floor(c.hasard() * autres.length)];
    ev.push({ type: 'faiblesse', i, note: e.faible });
  }
  return ev;
}
// un tour sur deux, l'ennemi attaque avec un soupir : il faut alors ne rien jouer
export const muette = (e, tour, i, k = 0) => !!e.soupire && (tour + i + k) % 2 === 0;
// aide de ceux que Lior a écoutés
export function aider(c, qui) { if (qui === 'tacet') c.garde = true; else { c.souffle = SOUFFLE_MAX; c.pv = Math.min(PV_MAX, c.pv + 10); } }
// fermeture de l'anneau de parade, de 0 à 1 ; un point d'orgue l'arrête pendant « tenue » secondes
export function anneau(ecoule, duree, tenue = 0) { const g = duree * .55; return Math.max(0, Math.min(1, (ecoule < g ? ecoule : ecoule < g + tenue ? g : ecoule - tenue) / duree)); }
export const issue = c => c.pv <= 0 ? 'defaite' : c.ennemis.every(e => !actif(e)) ? 'victoire' : null;
