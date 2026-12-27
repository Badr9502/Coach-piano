import * as T from 'three';
import { Monde } from './monde.js'; import { Son } from './son.js'; import { Entrees } from './entrees.js'; import { Piano } from './piano.js';
import { creerActeur, precharger } from './modeles.js'; import { SALLES, DIALOGUES, ECHOS, BERCEUSE } from './histoire.js'; import { lire, ecrire, neuf, depart } from './sauvegarde.js';
import * as R from './regles.js'; import * as Lec from './lecture.js'; import * as Ent from './entrainement.js';
const $ = id => document.getElementById(id), D = document.body.dataset;
const sauv = lire(), reg = sauv.reglages; let partie = neuf();
const monde = new Monde($('scene')), son = new Son; let lior, fam, famVisible = false, foes = [], objets = [], salle = SALLES[0], combat = null, enPause = false, session = 0;
let suite = [], echecs = 0, ratees = 0, concert = null, lecon = null, mvt = 0, ouverte = false, attentes = [], dial = null, tour = null, parade = null, derniereAnim = 0;
const pos = new T.Vector3; let cap = Math.PI;
const attendre = s => new Promise(ok => attentes.push({ s, ok }));
const garder = () => ecrire({ reglages: reg, partie: sauv.partie, lecture: sauv.lecture, tacet: sauv.tacet, fermata: sauv.fermata, records: sauv.records, lectureFa: sauv.lectureFa, recordsFa: sauv.recordsFa, recordsDeux: sauv.recordsDeux });
const lire1 = (notes, tenu) => Lec.svgLecture(notes, sauv.lecture, reg.noms, R.COULEURS, tenu), lu = (notes, juste = true) => { notes.forEach(n => Lec.apprendre(sauv.lecture, n, juste)); garder(); };
const etat = e => { D.etat = e; };
let ta; function annoncer(t, d = 1.6) { $('annonce').textContent = t; $('annonce').classList.add('on'); clearTimeout(ta); ta = setTimeout(() => $('annonce').classList.remove('on'), d * 1000); }
function flotter(p, t, c = '#fff') { const [x, y] = monde.ecran(p), e = document.createElement('div'); e.className = 'flot'; e.textContent = t; e.style.cssText = `left:${Math.max(50, Math.min(innerWidth - 50, x))}px;top:${y}px;color:${c}`; $('flottants').append(e); setTimeout(() => e.remove(), 1600); }
async function fondu(f) { $('voile').classList.add('on'); await attendre(.38); await f(); $('voile').classList.remove('on'); }
// ---------------------------------------------------------------- dialogue
async function parler(lignes) {
  const s = session, avant = D.etat === 'combat' ? 'combat' : 'explore'; lior?.jouer('repos'); etat('dialogue');
  for (const [qui, texte, notes] of lignes) { $('annonce').classList.remove('on'); $('dialogue').children[0].textContent = qui; if (qui === 'Vibrisse') son.grelot(); $('dialogue').children[1].textContent = texte; $('dportee').innerHTML = notes ? Lec.svgLecture(notes, sauv.lecture, 'toujours', R.COULEURS) : ''; await new Promise(ok => { const t = performance.now(); dial = () => { if (performance.now() - t < 180) return; dial = null; ok(); }; }); if (s !== session) return; }
  etat(avant);
}
// ---------------------------------------------------------------- notes à l'écran
const listeNotes = () => lecon ? lecon.l.notes : combat ? combat.notes : partie.notes;
function dessinerNotes() {
  const liste = listeNotes(); $('portee').style.setProperty('--nb', liste.length); $('portee').innerHTML = Lec.svgCle(); $('portee').style.visibility = liste.length ? '' : 'hidden';
  for (const [k, n] of liste.entries()) { const b = document.createElement('button'); b.className = 'note'; b.dataset.jeu = 1; b.dataset.note = n; b.style.setProperty('--c', R.COULEURS[n]); b.innerHTML = `${Lec.svgTouche(n, R.COULEURS[n])}${n}<small>${R.SORTS[n]}</small><kbd>${k + 1}</kbd>`; b.setAttribute('aria-label', `${n}, ${R.SORTS[n]}`); b.addEventListener('pointerdown', e => { e.preventDefault(); noter(n); }); $('portee').append(b); }
  const alter = !!lecon?.l.alter; $('portee').classList.toggle('noires', alter); $('lecon').classList.toggle('alter', alter); if (alter) for (const n of Lec.DIESES) { const b = document.createElement('button'), i = R.NOTES.indexOf(Lec.nat(n)); b.className = 'note noire'; b.dataset.jeu = 1; b.dataset.note = n; b.style.setProperty('--i', i + 1); b.style.setProperty('--c', R.COULEURS[Lec.nat(n)]); b.innerHTML = `<span>${n}</span><span>${Lec.autreNom(n)}</span>`; b.setAttribute('aria-label', `${Lec.dire(n)} ou ${Lec.dire(Lec.autreNom(n))}`); b.addEventListener('pointerdown', e => { e.preventDefault(); noter(n); }); $('portee').append(b); }
}
// Majuscule, ou le bouton haut gauche de la manette, donne le dièse pendant l'entraînement
const hausser = (n, haut) => haut && lecon?.l.alter && Lec.DIESES.includes(n + '♯') ? n + '♯' : n;
function noter(n, quand, micro) {
  if (enPause) return; const t = quand ?? son.temps();
  const b = $('portee').querySelector(`[data-note=${n}]`);
  if (parade?.silence) { if (!parade.rate) { parade.rate = true; micro || son.note(n); son.effet('refus'); } return; }
  if (parade) { if (parade.lu == null) lu([parade.note], parade.lu = n === parade.note); if (n === parade.note && !parade.ok && (!reg.rythme || Math.abs(t - parade.t) <= tolerance())) { parade.ok = true; micro || son.note(n); son.effet('parade'); $('anneau').classList.remove('on'); } return; }
  if (lecon) { repondreLecon(n, t, micro); }
  else if (D.etat === 'combat') { if (!tour) return; if (!R.peutJouer(combat, n, tour.coups.length)) { son.effet('refus'); return; } const j = R.jugement(son.ecart(t), reg.rythme); tour.coups.push({ note: n, mult: j.mult }); if (j.nom) flotter(pos.clone().setY(3.4), j.nom, j.nom === 'Parfait' ? '#ffe08a' : '#cfe4ff'); micro || son.note(n); majCombat(); if (tour.coups.length === 3) lancer(); }
  else if (D.etat === 'concert' && concert) { micro || son.note(n); if (n === BERCEUSE[concert.k]) { lu([n]); concert.k++; monde.onde(pos, R.COULEURS[n], 10); monde.eclats(pos.clone().setY(2.6), R.COULEURS[n], 30); montrerConcert(); if (concert.k === BERCEUSE.length) { const o = concert.ok; concert = null; o(); } } }
  else if (D.etat === 'explore' && partie.notes.includes(n)) { micro || son.note(n); monde.onde(pos, R.COULEURS[n]); const m = son.temps(); suite = [...suite.filter(x => m - x.t < Math.max(6, salle.porte.notes.length * 3)), { n, t: m }].slice(-Math.max(3, salle.porte.notes.length)); essayerPorte(); }
  if (b) { b.classList.add('joue'); setTimeout(() => b.classList.remove('joue'), 160); }
}
// ---------------------------------------------------------------- salles
const pretPorte = () => !ouverte && !foes.some(f => !f.libre) && !objets.some(o => o.type !== 'echo') && salle.porte.notes.every(n => partie.notes.includes(n));
function objectif() {
  $('lieu').textContent = salle.nom; let t;
  if (ouverte) t = salle.porte.violon ? '' : 'Franchis la porte'; else if (foes.some(f => !f.libre)) t = foes.some(f => f.type === 'anche') || mvt === 2 ? 'Approche-toi des silhouettes' : 'Approche-toi des Sourdines'; else { const o = objets.find(o => o.type !== 'echo'); t = o ? { diapason: 'Approche-toi de la lueur', orbe: 'Prends la note retrouvée', boite: 'Écoute la boîte à musique', page: 'Approche-toi de la partition', miroir: 'Regarde dans le miroir' }[o.type] : salle.porte.violon && echecs > 1 ? `Près ${salle.porte.orgue ? 'de l’orgue' : salle.porte.neant ? 'du cercle' : 'du violon'}, joue cette mélodie` : salle.porte.indice; }
  $('objectif').textContent = t; const v = salle.porte, montre = pretPorte() && (!v.violon || echecs > 1); $('consigne').innerHTML = montre ? lire1(v.notes) : '';
}
async function entrer(i, net) {
  const s = session; partie.salle = i; mvt = Math.floor(i / 4); sauv.partie = { ...partie, notes: [...partie.notes], echos: [...partie.echos] }; garder(); salle = SALLES[i]; suite = []; echecs = ratees = 0; ouverte = false; foes.forEach(f => monde.s.remove(f.a.groupe)); foes = []; objets = [];
  monde.construire(salle, i); monde.rayon = 3.1; monde.eclat = 0; pos.set(0, 0, salle.p / 2 - 2); cap = Math.PI; monde.s.add(lior.groupe); poser(); famVisible = partie.notes.length > 0; monde.s.add(fam.groupe); placerFam(0, true); son.couches = i % 4; son.theme = mvt; son.mode = 'calme'; son.changerTempo(80);
  if (salle.objet) ajouterObjet(salle.objet); if (!partie.echos.includes(i)) ajouterObjet({ type: 'echo', x: salle.echo[0], z: salle.echo[1] });
  for (const [k, type] of salle.ennemis.entries()) { const a = await creerActeur(type); if (s !== session) return; const x = salle.ennemis.length > 1 ? k * 4 - 2 : 0; a.groupe.position.set(x, 0, -2); monde.s.add(a.groupe); foes.push({ a, type, x0: x, z0: -2 }); }
  monde.viser('explore', pos, true); dessinerNotes(); objectif(); etat('explore'); annoncer(salle.nom, 2.4);
  const d = i === 8 ? ['ferme', partie.tacet ? 'aideTacet' : 'sansTacet', partie.fermata ? 'aideFermata' : 'sansFermata'].flatMap(x => DIALOGUES[x]) : DIALOGUES[['debut', 'galerie', 'atelier', 'grande', partie.tacet === false ? 'ventsVaincu' : 'ventsCalme', 'voliere', 'chambre', 'orgue', '', 'absents', 'miroirs', 'coeur'][i]]; await attendre(net ? .6 : .9); if (s === session && D.etat === 'explore') await parler(d);
}
function ajouterObjet(o) { const v = monde.objet(o); if (o.type === 'echo') v.visible = false; objets.push({ ...o, v }); }
const poser = () => { lior.groupe.position.copy(pos); lior.groupe.rotation.y = cap; };
// Vibrisse vole près de Lior et s'écarte vers les échos cachés
function placerFam(dt, net) {
  const g = fam.groupe, e = D.etat, c = !!combat, V = innerWidth < innerHeight, o = !c && e === 'explore' && objets.find(o => o.type === 'echo' && Math.hypot(o.x - pos.x, o.z - pos.z) < 8.5); g.visible = famVisible; let but, face;
  if (c) { but = V ? [pos.x + .1, 3.3, pos.z - 1.9] : [pos.x - 1.5, 2.5, pos.z - 1.3]; face = 1.15; if (fam.bond > 0) { fam.bond -= dt; but = [pos.x + 1.5, 1.6, pos.z]; } }
  else if (e === 'titre') { but = [pos.x - 2.1, 1.9, pos.z - .3]; face = .5; }
  else { const d = o ? Math.hypot(o.x - pos.x, o.z - pos.z) : 0, k = o ? Math.min(2.6, d) / d : 0; but = o ? [pos.x + (o.x - pos.x) * k, 1.6, pos.z + (o.z - pos.z) * k] : [pos.x - Math.sin(cap) * .5 + Math.cos(cap) * 1.5, 1.75, pos.z - Math.cos(cap) * .5 - Math.sin(cap) * 1.5]; face = o ? Math.atan2(o.x - pos.x, o.z - pos.z) : e === 'dialogue' ? .5 : cap; }
  const t = monde.t, p = g.position, q = net ? 1 : Math.min(1, dt * (fam.bond > 0 ? 9 : 3)), dx = but[0] - p.x, dz = but[2] - p.z; p.x += dx * q; p.y += (but[1] + Math.sin(t * 1.7) * .13 - p.y) * q; p.z += dz * q; const v = Math.hypot(dx, dz) > .9 && e === 'explore'; if (v && !o) face = Math.atan2(dx, dz); g.rotation.y += Math.atan2(Math.sin(face - g.rotation.y), Math.cos(face - g.rotation.y)) * (net ? 1 : Math.min(1, dt * 5)); if (fam.etat !== 'attaque') fam.jouer(v ? 'marche' : 'repos');
}
const echosIci = () => partie.echos.filter(i => Math.floor(i / 4) === mvt).length, DIT = { Sol: 'sol', Ré: 're', Si: 'si', Fa: 'fa' };
async function ramasser(o) {
  objets.splice(objets.indexOf(o), 1);
  if (o.type === 'echo') { partie.echos.push(partie.salle); o.v.userData.oter(); son.effet('orbe'); monde.eclats(pos.clone().setY(1.4), 0x9b7bff); await parler([[`Écho retrouvé, ${echosIci()} sur 4`, ECHOS[partie.salle]]]); return; }
  son.effet('orbe'); monde.eclats(new T.Vector3(o.x, 1.8, o.z), 0xffd07a); monde.eclat = 3;
  if (o.type === 'diapason') { o.v.userData.oter(); await parler(DIALOGUES.diapason); famVisible = true; const s = session; fam.groupe.position.set(o.x, 1.9, o.z); fam.groupe.scale.setScalar(.01); monde.anim(.9, q => fam.groupe.scale.setScalar(Math.max(.01, 1 - (1 - q) ** 3))); monde.eclats(new T.Vector3(o.x, 1.9, o.z), 0x4fe8f0, 70); son.effet('calme'); etat('scene'); await attendre(1.3); if (s !== session) return; await parler(DIALOGUES.familier); partie.notes = ['Do', 'Mi']; }
  if (o.type === 'orbe') { o.v.userData.oter(); partie.notes = R.NOTES.filter(n => n === o.note || partie.notes.includes(n)); if (o.note === 'Fa') fam.jouer('attaque'); await parler(DIALOGUES[DIT[o.note]]); }
  if (o.type === 'page') { o.v.userData.oter(); await parler(DIALOGUES.page); }
  if (o.type === 'miroir') { son.motif(['Si', 'La', 'Sol'], .7); await attendre(1.2); await parler(DIALOGUES.miroir); }
  if (o.type === 'boite') { son.motif(['La', 'Do', 'Mi'], .7); await attendre(1.2); await parler(DIALOGUES.boite); partie.notes = ['Do', 'Mi', 'Sol', 'La']; }
  dessinerNotes(); objectif();
}
async function essayerPorte() {
  if (!pretPorte()) return; const v = salle.porte, j = suite.map(x => x.n), loin = pos.distanceTo(monde.portePos) > 7; if (loin) { if (suite.length >= v.notes.length) $('objectif').textContent = 'Approche-toi de la porte pour qu’elle t’entende'; return; }
  const der = j.slice(-v.notes.length), ok = v.libre ? R.meme(der, v.notes) : der.join() === v.notes.join();
  if (!ok) { // combien de notes de la mélodie sont déjà justes, en oubliant les fausses notes d'avant
    const k = R.debutJuste(j, v.notes); if (v.notes.length > 3) $('objectif').textContent = k ? `${k} sur ${v.notes.length}, continue` : v.indice;
    if (v.violon && ++ratees >= (k ? 6 : 3)) { ratees = 0; echecs++; objectif(); if (echecs === 1) { son.motif(v.notes, .6); annoncer(v.neant ? 'Le cercle murmure la berceuse' : v.orgue ? 'L’orgue murmure la berceuse' : 'Le violon répète sa mélodie'); } } return;
  }
  const s = session; ouverte = true; suite = []; lu(v.notes); son.effet('porte'); monde.ouvrirPorte(); monde.secouer(.3); monde.eclat = 3; objectif();
  if (partie.salle === 0) { await attendre(1.4); if (s === session) await parler(DIALOGUES.porteHall); }
  if (v.violon) { etat('scene'); await attendre(1.7); if (s === session) await gardien(salle.boss); }
}
const BOSS = { tacet: { debut: 'tacet', phase: 'phase', calme: 'finCalme', vaincu: 'finVaincu', apres: 'registre' }, fermata: { debut: 'fermata', phase: 'phaseFermata', calme: 'finCalmeFermata', vaincu: 'finVaincuFermata', apres: 'revelation' }, silence: { debut: 'silence', phase: 'phaseSilence', calme: 'finCalmeSilence', vaincu: 'finVaincuSilence' } };
async function gardien(role) {
  const s = session, a = await creerActeur(role); if (s !== session) return; a.groupe.position.set(0, 0, monde.portePos.z + .5); a.groupe.scale.setScalar(.01); monde.s.add(a.groupe); foes = [{ a, type: role, x0: 0, z0: -2 }]; son.effet('alerte'); monde.secouer(.5);
  monde.anim(1.2, q => a.groupe.scale.setScalar(Math.max(.01, q))); await attendre(1.5); if (s !== session) return; await parler(DIALOGUES[BOSS[role].debut]); if (s === session) combattre();
}
// ---------------------------------------------------------------- combat
const tete = i => { const p = foes[i].a.groupe.position; return new T.Vector3(p.x, p.y + foes[i].a.hauteur * .62, p.z); }, coeur = () => pos.clone().add(new T.Vector3(.7, 2.1, .3));
const tolerance = () => piano.actif ? Math.max(.25, combat.fenetre) : combat.fenetre; // le micro est moins précis
async function combattre(defaites = 0) {
  const s = session, retour = pos.clone(), types = foes.map(f => f.type), boss = !!R.ENNEMIS[types[0]].boss; etat('scene'); son.effet('alerte'); son.mode = boss ? 'boss' : 'combat';
  await fondu(() => { combat = R.creerCombat(types, partie.notes, Math.random, true, reg.niveau, defaites); combat.cible = 0; const V = innerWidth < innerHeight; pos.set(V ? -1.3 : -3.5, 0, V ? 2.6 : 1); cap = .75; lior.jouer('repos'); poser(); foes.forEach((f, i) => { f.a.groupe.position.set(V ? (types.length > 1 ? .6 + i * 2 : 1.5) : types.length > 1 ? 2.3 + i * 2.1 : 3.3, 0, V ? -1.4 - i * .4 : types.length > 1 ? -.9 + i * 1.6 : .3); f.a.groupe.rotation.y = -.75; if (boss) f.a.groupe.scale.setScalar(.86); placerFam(0, true); f.a.jouer('repos'); }); monde.rayon = 5.6; monde.viser('combat', new T.Vector3(0, 0, .8), true); dessinerNotes(); majCombat(); });
  if (s !== session) return; etat('combat'); let premier = types[0] === 'feutre' && !partie.vu;
  if (types[0] === 'silence' && partie.tacet) { await parler(DIALOGUES.tacetAgit); if (s !== session) return; R.aider(combat, 'tacet'); son.effet('accord'); majCombat(); }
  for (; ;) {
    tour = { coups: [] }; const attente = new Promise(ok => tour.ok = ok); majCombat(); annoncer(combat.tour ? 'À toi de jouer' : premier ? 'Joue jusqu’à trois notes, sur le temps' : 'À toi de jouer', combat.tour ? 1 : 2.6); await attente; if (s !== session) return;
    const coups = tour.coups, cible = combat.cible; tour = null; majCombat(); if (coups.length) await montrer(R.resoudreTour(combat, coups, cible), coups, cible); else { R.resoudreTour(combat, [], 0); annoncer('Lior reprend son souffle', 1); await attendre(.7); }
    if (s !== session) return; if (R.issue(combat)) break;
    for (let i = 0; i < foes.length; i++) for (let k = 0; k < combat.ennemis[i].coups; k++) if (R.actif(combat.ennemis[i]) && combat.pv > 0) { await subir(i, k); if (s !== session) return; }
    if (R.issue(combat)) break; for (const e of R.finTour(combat)) if (e.type === 'faiblesse') { annoncer(`${combat.ennemis[e.i].nom} craint maintenant le ${e.note}`, 1.8); await attendre(1.1); } if (s !== session) return;
  }
  if (R.issue(combat) === 'defaite') { lior.jouer('vaincu'); son.effet('chute'); annoncer('Ta voix s’éteint…', 2.4); await attendre(2.4); if (s !== session) return; combat = null; pos.copy(retour); annoncer(defaites === 2 && reg.niveau !== 'douce' ? 'Un combat trop dur ? La difficulté se change dans les réglages.' : defaites < 2 && R.NIVEAUX[reg.niveau]?.aide ? 'Vibrisse t’encourage : l’ennemi frappera moins fort.' : 'Reprends ton souffle. Recommençons.', 2.6); lior.jouer('repos'); return combattre(defaites + 1); }
  await attendre(.8); const calmes = combat.ennemis.filter(e => e.apaise).length; partie.apaises += calmes; partie.vaincus += combat.ennemis.length - calmes; son.mode = 'calme'; son.changerTempo(80); etat('scene');
  await fondu(() => { combat = null; pos.copy(retour); if (boss) pos.set(0, 0, 2); cap = Math.PI; poser(); foes.forEach((f, i) => { const e = f; if (e.calme) { e.libre = true; e.a.groupe.position.set(i ? 6 : -5, 0, 3); e.a.groupe.scale.setScalar(boss ? .8 : .62); e.a.groupe.rotation.y = i ? -.5 : .5; } else monde.s.remove(e.a.groupe); }); foes = foes.filter(f => f.calme); monde.rayon = 30; monde.allumer(true); son.couches = Math.min(3, partie.salle % 4 + 1); monde.viser('explore', pos, true); dessinerNotes(); objectif(); });
  if (s !== session) return; annoncer('Le Silence recule', 2.2); await attendre(1.4); if (s !== session) return;
  if (boss) return finir(calmes > 0); if (salle.apres) { ajouterObjet({ ...salle.apres, x: 0, z: -3 }); } objectif(); etat('explore'); const d = { 1: 'feutre', 5: 'anche', 9: 'soupir' }[partie.salle]; if (d) await parler(DIALOGUES[d + (calmes ? 'Calme' : 'Vaincu')]);
}
function lancer() { if (!tour) return; const o = tour.ok; tour.fini = true; setTimeout(o, tour.coups.length ? 260 : 0); const c = tour.coups; tour = { coups: c, ok() { }, fini: true }; }
async function montrer(ev, coups, cible) {
  lior.jouer('attaque'); fam.jouer('attaque'); const offensif = ev.some(e => ['degats', 'absorbe', 'apaise'].includes(e.type)), but = ev.find(e => e.i != null)?.i ?? cible; await attendre(.38);
  if (offensif) { const cs = ev.some(e => e.type === 'accord' || e.type === 'apaise') ? coups.map(c => R.COULEURS[c.note]) : [...new Set(coups.filter(c => c.note !== 'La').map(c => R.COULEURS[c.note]))]; monde.trait(coeur(), tete(but), cs, .45); if (ev.some(e => e.type === 'accord')) { son.effet('accord'); annoncer(`Accord de ${ev.find(e => e.type === 'accord').titre} !`, 1.3); } await attendre(.42); }
  for (const e of ev) {
    if (e.type === 'degats') { flotter(tete(e.i), `${e.valeur}${e.faible ? ' !' : ''}${e.repetee ? ' répétée' : ''}`, R.COULEURS[e.note]); monde.eclats(tete(e.i), R.COULEURS[e.note], e.faible ? 44 : 22); son.effet('choc'); monde.secouer(e.faible ? .45 : .25); foes[e.i].a.jouer('touche'); majCombat(); await attendre(.28); }
    if (e.type === 'absorbe') { flotter(tete(e.i), 'Absorbé', '#b9c0cc'); son.effet('absorbe'); await attendre(.5); }
    if (e.type === 'soin') { flotter(coeur(), `+${e.valeur}`, R.COULEURS.La); monde.eclats(coeur(), R.COULEURS.La, 20); majCombat(); await attendre(.3); }
    if (e.type === 'garde') { son.effet('accord'); annoncer(`${ev.find(e => e.type === 'accord').titre} : soin et protection`, 1.5); await attendre(.7); }
    if (e.type === 'vaincu') { foes[e.i].a.jouer('vaincu'); const g = foes[e.i].a.groupe; monde.anim(1.2, q => { if (q > .45) g.scale.setScalar(Math.max(.01, 1 - (q - .45) / .55)); }); monde.eclats(tete(e.i), 0xffffff, 60); await attendre(.7); }
    if (e.type === 'apaise') { foes[e.i].calme = true; lu(combat.ennemis[e.i].motif); son.effet('calme'); monde.eclats(tete(e.i), 0xffe08a, 70); annoncer('Sa voix est libre', 2); await attendre(1.6); }
    if (e.type === 'vacille' && R.actif(combat.ennemis[e.i])) { majCombat(); await attendre(.35); if (!partie.vu) { partie.vu = true; await parler(DIALOGUES.vacille); } son.motif(combat.ennemis[e.i].motif); await attendre(1.4); }
    if (e.type === 'phase' && R.actif(combat.ennemis[e.i])) { son.changerTempo(100); monde.secouer(.6); await parler(DIALOGUES[BOSS[foes[e.i].type].phase]); annoncer('Le tempo accélère', 1.6); await attendre(.8); if (foes[e.i]?.type === 'silence' && partie.fermata) { await parler(DIALOGUES.fermataAgit); R.aider(combat, 'fermata'); son.effet('calme'); monde.eclats(coeur(), 0x5fe6cf, 60); majCombat(); } }
  }
  majCombat(); await attendre(.35);
}
async function subir(i, k = 0) {
  const s = session, e = combat.ennemis[i], moins = combat.notes.filter(x => sauv.lecture[x] < Lec.SANS_NOM), choix = moins.length && Math.random() < .5 ? moins : combat.notes, n = choix[Math.floor(Math.random() * choix.length)], muet = R.muette(e, combat.tour, i, k), tenu = !!e.tient && combat.tour % 2 === 1, t0 = son.temps(), t1 = son.tempsApres(t0 + 1.25), t = t1 + (tenu ? son.temps1 : 0), a = $('anneau'); foes[i].a.jouer('repos'); parade = { note: n, t, t1, ok: false, silence: muet }; if (muet) annoncer('Un soupir : ne joue rien', 1.5); else if (tenu) annoncer('Point d’orgue : attends un temps de plus', 1.8); else if (combat.tour < 2) annoncer('Lis la note et joue-la quand l’anneau se ferme', 1.5);
  a.style.setProperty('--c', !muet && Lec.montreCouleur(sauv.lecture, n, reg.noms) ? R.COULEURS[n] : '#fbf1dc'); a.lastElementChild.innerHTML = lire1([muet ? 'Soupir' : n], tenu); const [x, y] = monde.ecran(coeur().add(new T.Vector3(1.4, .5, 0))); a.style.left = Math.max(70, Math.min(innerWidth - 70, x)) + 'px'; a.style.top = y + 'px'; a.classList.add('on'); parade.t0 = t0;
  let anime = false; const limite = t + (muet ? .05 : tolerance() + .01) + (piano.actif ? piano.retard + .1 : 0); while (son.temps() < limite && !parade.ok && !parade.rate) { if (!anime && son.temps() > t - .5) { anime = true; foes[i].a.jouer('attaque'); } await attendre(.016); if (s !== session) return; }
  const ok = muet ? !parade.rate : parade.ok; if (muet && ok) son.effet('parade'); parade = null; a.classList.remove('on'); if (!anime) foes[i].a.jouer('attaque'); if (ok) await attendre(Math.max(0, t - son.temps()));
  for (const v of R.attaquer(combat, i, ok)) { if (v.type === 'familier') { fam.jouer('attaque'); fam.bond = 1; annoncer('Vibrisse te protège !', 1.6); son.effet('calme'); monde.eclats(coeur(), 0x4fe8f0, 60); await attendre(.5); } if (v.type === 'bloque') { flotter(coeur(), 'Protection', '#7be08a'); son.effet('parade'); } if (v.type === 'touche' && v.valeur) { flotter(coeur(), `−${v.valeur}${ok ? '  Paré' : ''}`, ok ? '#cfe4ff' : '#ff8d7a'); if (!ok) { son.effet('choc'); monde.secouer(.4); lior.jouer('touche'); } } if (v.type === 'aspire') { flotter(coeur().setY(2.9), '−1 souffle', '#5fe6cf'); son.effet('absorbe'); } if (v.type === 'baillon') { annoncer(`${v.note} est bâillonné pour un tour`, 1.6); son.effet('absorbe'); } }
  majCombat(); await attendre(.65);
}
function majCombat() {
  if (!combat) return; $('pv').style.width = combat.pv / R.PV_MAX * 100 + '%'; $('pvt').textContent = `${combat.pv} / ${R.PV_MAX}${combat.garde ? ' · protégé' : ''}`; const n = combat.souffle - (tour ? tour.coups.length : 0); $('souffle').innerHTML = 'Souffle ' + [0, 1, 2, 3].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
  if (!R.actif(combat.ennemis[combat.cible])) combat.cible = Math.max(0, combat.ennemis.findIndex(R.actif));
  $('ennemis').innerHTML = ''; combat.ennemis.forEach((e, i) => { const b = document.createElement('button'); b.dataset.jeu = 1; b.className = `ennemi${i === combat.cible && combat.ennemis.length > 1 ? ' cible' : ''}${R.actif(e) ? '' : ' hors'}`; b.innerHTML = `<b>${e.nom}</b><div class="barre"><i style="width:${e.pv / e.pvMax * 100}%"></i></div><span>${e.apaise ? 'Voix libre' : e.vaincu ? 'Hors combat' : R.vacille(e) ? `<span class="fredonne">Fredonne ${lire1(e.motif)}</span>` : `Craint le <em style="color:${R.COULEURS[e.faible]}">${e.faible}</em>`}</span>`; b.onclick = () => { if (R.actif(e)) { combat.cible = i; majCombat(); } }; $('ennemis').append(b); });
  const joues = tour?.coups || []; $('suite').innerHTML = [0, 1, 2].map(i => joues[i] ? `<i class="on" style="--c:${R.COULEURS[joues[i].note]}">${joues[i].note}</i>` : '<i></i>').join('');
  $('portee').querySelectorAll('.note').forEach(b => b.disabled = !parade && !!tour && !R.peutJouer(combat, b.dataset.note, joues.length)); const a = $('agir'); a.classList.toggle('on', !!tour && !tour.fini); a.textContent = joues.length ? 'Lancer' : 'Respirer';
}
async function finir(calme) {
  const s = session, B = BOSS[salle.boss], dernier = mvt === 2, nom = R.ENNEMIS[salle.boss].nom; await parler(DIALOGUES[calme ? B.calme : B.vaincu]); if (s !== session) return; monde.eclat = 3;
  if (dernier) { if (calme) await jouerConcert(); if (s !== session) return; await parler(DIALOGUES[calme ? 'epilogueCalme' : 'epilogueVaincu']); }
  else { son.motif(salle.porte.notes, .8); await attendre(1.5); if (s !== session) return; await parler(DIALOGUES[B.apres]); } if (s !== session) return;
  const m = Math.max(1, Math.round(partie.duree / 60)); $('bilan').innerHTML = `Voix libérées : ${partie.apaises}<br>Adversaires vaincus : ${partie.vaincus}<br>Échos retrouvés : ${echosIci()} sur 4<br>Temps : ${m} min<br>Notes que tu sais lire : ${Lec.sues(sauv.lecture).join(', ') || 'encore aucune'}<br><br>${dernier ? (calme ? 'Aria a retrouvé sa voix, et sa berceuse a une fin.' : 'Les voix sont revenues. Une seule manque encore.') + ` Il existe une autre fin.<br><br><small>Lior et Vibrisse : créations de l’auteur du projet. Merci d’avoir écouté.</small>` : (calme ? `Tu as choisi d’écouter ${nom}.` : `${nom} s’est ${mvt ? 'tue' : 'tu'}.`) + ' La suite s’en souviendra.'}`; $('fintitre').textContent = dernier ? 'Fin' : `Fin du ${mvt ? 'deuxième' : 'premier'} mouvement`; $('suivant').hidden = dernier; $('suivant').textContent = mvt ? 'Troisième mouvement' : 'Deuxième mouvement'; if (!dernier) sauv[salle.boss] = calme; sauv.partie = dernier ? null : depart(mvt + 1, sauv); garder(); etat('fin');
}
// la berceuse entière, à son propre rythme, devant ceux que Lior a écoutés
const montrerConcert = () => { $('lieu').textContent = 'La berceuse d’Aria'; $('objectif').textContent = 'Joue-la à ton rythme'; $('consigne').innerHTML = Lec.svgLecture(BERCEUSE, sauv.lecture, reg.noms, R.COULEURS, false, concert.k); };
async function jouerConcert() {
  const s = session, venus = [['aria', 1.5, .2, -.5], ...(partie.tacet ? [['tacet', -4.4, -3.2, .4]] : []), ...(partie.fermata ? [['fermata', 4.6, -3.6, -.4]] : [])]; etat('scene'); const A = await Promise.all(venus.map(v => creerActeur(v[0]))); if (s !== session) return;
  await fondu(() => { foes.forEach(f => monde.s.remove(f.a.groupe)); foes = A.map((a, i) => { const [type, x, z, r] = venus[i]; a.groupe.position.set(x, 0, z); a.groupe.rotation.y = r; monde.s.add(a.groupe); return { a, type, x0: x, z0: z, libre: true, calme: true, fixe: true }; }); pos.set(-1.3, 0, .4); cap = .5; poser(); placerFam(0, true); monde.viser('concert', pos, true); }); if (s !== session) return;
  monde.eclats(new T.Vector3(1.5, 1.6, .2), 0xff8fc7, 70); await parler(DIALOGUES.aria); if (s !== session) return; son.baisser(true); dessinerNotes(); const fin = new Promise(ok => concert = { k: 0, ok }); montrerConcert(); etat('concert'); await fin; if (s !== session) return;
  etat('scene'); $('consigne').innerHTML = ''; await attendre(.9); if (s !== session) return; son.baisser(piano.actif); son.theme = 3; son.couches = 3; son.effet('calme'); monde.eclat = 3; for (const c of Object.values(R.COULEURS)) monde.eclats(pos.clone().add(new T.Vector3(1.3, 2.4, 0)), c, 26); await attendre(2.4);
}
// ---------------------------------------------------------------- entraînement
const bouton = (texte, f) => { const b = document.createElement('button'); b.textContent = texte; b.onclick = f; return b; };
// chaque clé a ses propres progrès ; ceux de la clé de sol servent aussi dans l'aventure
const lectures = { sol: sauv.lecture, fa: sauv.lectureFa }, recordsDe = clef => ({ fa: sauv.recordsFa, deux: sauv.recordsDeux })[clef] || sauv.records;
let voirNoires = false;
function choisirPalier() {
  session++; attentes = []; lecon = null; son.demarrer(); son.volume(reg.volume); son.baisser(piano.actif); const clef = Ent.CLEFS.includes(reg.clef) ? reg.clef : 'sol', records = recordsDe(clef), sues = Lec.sues(lectures[clef] || {});
  $('ptitre').textContent = 'Lire les notes'; $('ptexte').textContent = `${voirNoires ? 'Le dièse ♯ monte la note jusqu’à la touche suivante, le bémol ♭ la descend.' : clef === 'deux' ? 'Les deux portées ensemble, comme sur une partition de piano. Regarde d’abord la clé.' : sues.length === R.NOTES.length ? `Tu sais lire toute la gamme en clé de ${clef}.` : sues.length ? `En clé de ${clef}, tu sais déjà lire : ${sues.join(', ')}.` : 'Une note apparaît sur la portée, tu la joues.'} Pas de chronomètre : prends ton temps.`;
  $('clefs').hidden = false; $('clefs').replaceChildren(...[['sol', 'Clé de sol', 'main droite'], ['fa', 'Clé de fa', 'main gauche'], ['deux', 'Deux clés', 'deux mains']].map(([k, nom, main]) => { const b = bouton('', () => { reg.clef = k; garder(); choisirPalier(); $('clefs').querySelector('[aria-pressed=true]').focus(); }); b.innerHTML = `${k === 'deux' ? Lec.svgDeuxCles() : Lec.svgCle(k)}<b>${nom}</b><small>${main}</small>`; b.setAttribute('aria-pressed', k === clef); return b; }));
  $('paliers').replaceChildren(...Object.entries(Ent.paliers(clef)).filter(([, P]) => !!P.alter === voirNoires).map(([c, P]) => { const b = bouton('', () => commencerLecon(c, clef)), r = records[c]; b.innerHTML = `<b>${P.nom}</b><span>${P.detail}</span><small>${r == null ? 'À découvrir' : `Meilleur résultat : ${r} %`}</small>`; return b; })); $('paliers').hidden = false; $('pchoix').replaceChildren(bouton(voirNoires ? 'Touches blanches' : '♯ ♭ Dièses et bémols', () => { voirNoires = !voirNoires; choisirPalier(); }), bouton('Écran titre', titre)); etat('palier');
}
function commencerLecon(c, clef) { son.demarrer(); son.baisser(true); lecon = { l: Ent.creer(c, lectures, Math.random, clef), t: son.temps() }; piano.noires = voirNoires = !!lecon.l.alter; $('lnom').textContent = `${Ent.paliers(clef)[c].nom}, ${clef === 'deux' ? 'deux clés' : `clé de ${clef}`}`; $('lecon').classList.toggle('deux', clef === 'deux'); etat('lecon'); dessinerNotes(); montrerLecon(lecon.l.presente ? '' : lecon.l.long > 1 ? 'Joue les notes l’une après l’autre' : piano.actif ? 'Joue la note sur ton piano' : 'Quelle est cette note ?'); }
// la question reste ivoire et sans nom : la couleur des touches donnerait la réponse
const ou = (l, n, clef) => `${Lec.dire(n)}${l.clef === 'deux' ? ` en clé de ${clef}` : ''}, ${Lec.situer(n, clef)}`;
function montrerLecon(dit, ton = '') {
  const l = lecon.l, n = Ent.attendue(l), ici = l.clefs[l.k], vue = l.presente || l.faute, montree = vue ? l.k : -1; $('lcompte').textContent = `${Math.min(l.fait + 1, l.questions)} / ${l.questions}`; $('lbarre').style.width = l.fait / l.questions * 100 + '%';
  $('lportee').innerHTML = l.clef === 'deux' ? Lec.svgGrande(l.question, l.clefs, R.COULEURS, montree, l.k) : Lec.svgLecture(l.question, {}, 'toujours', R.COULEURS, false, l.k, l.clef, montree); $('ldit').className = ton; $('ldit').textContent = l.presente && !l.faute ? `${dit ? dit + ' ' : ''}Nouvelle note : ${ou(l, n, ici)}${Lec.signe(n) ? `, comme ${Lec.dire(Lec.autreNom(n))}` : ''}. Joue‑la.` : dit; $('portee').querySelectorAll('.note').forEach(b => { const la = b.dataset.note === Lec.touche(n); b.classList.toggle('montree', vue && la); b.style.setProperty('--c', R.COULEURS[Lec.nat(la ? n : b.dataset.note)]); });
}
function repondreLecon(n, t, micro) {
  const l = lecon.l, r = Ent.repondre(l, n, t - lecon.t); if (!r) return; if (r.compte) { Lec.apprendre(lectures[r.clef], r.note, r.juste); garder(); }
  if (!r.juste) { son.effet('refus'); return montrerLecon(`C’est un ${ou(l, r.note, r.clef)}. Joue‑le.`, 'faux'); }
  micro || son.note(n, 0, .34, r.clef === 'fa' ? .5 : 1); monde.onde(pos, R.COULEURS[Lec.nat(n)], 10); if (r.compte) monde.eclats(pos.clone().setY(2.6), R.COULEURS[Lec.nat(n)], 24); lecon.t = t; if (l.fini) return finirLecon(); montrerLecon(`${r.compte ? 'Oui' : 'Voilà'}, ${Lec.dire(r.note)}.`, 'juste');
}
function finirLecon() {
  const { l } = lecon, b = Ent.bilan(l), records = recordsDe(l.clef), avant = records[l.cle]; lecon = null; son.baisser(piano.actif); son.effet('accord'); if (avant == null || b.taux > avant) records[l.cle] = b.taux; garder();
  $('ptitre').textContent = b.taux === 100 ? 'Sans une faute' : b.taux >= 85 ? 'Très belle lecture' : b.taux >= 60 ? 'Ça vient' : 'Continue, ça se construit'; $('paliers').hidden = $('clefs').hidden = true;
  $('ptexte').innerHTML = `${b.lues ? `Bien lues du premier coup : ${b.justes} sur ${b.lues}` : 'Tu as découvert de nouvelles notes'}${b.justes ? `<br>Temps moyen : ${b.secondes.toFixed(1).replace('.', ',')} s par note` : ''}${b.revoir.length ? `<br><br>À revoir : ${b.revoir.slice(0, 3).map(r => ou(l, r.note, r.clef)).join(' ; ')}` : ''}<br><br><small>${l.alter ? 'L’aventure, elle, se joue seulement sur les touches blanches.' : l.clef === 'fa' ? 'La clé de fa a ses propres progrès. L’aventure, elle, se lit en clé de sol.' : l.clef === 'deux' ? 'Chaque note bien lue compte aussi dans les progrès de sa clé.' : 'Tes progrès comptent aussi dans l’aventure : les noms des notes que tu connais n’y sont plus affichés.'}</small>`;
  $('pchoix').replaceChildren(...(b.conseil ? [bouton(`Essayer « ${Ent.paliers(l.clef)[b.conseil].nom} »`, () => commencerLecon(b.conseil, l.clef))] : []), bouton('Recommencer', () => commencerLecon(l.cle, l.clef)), bouton('Autres exercices', choisirPalier), bouton('Écran titre', titre)); etat('palier');
}
$('bentr').onclick = () => choisirPalier();
// ---------------------------------------------------------------- commandes
function agir() { if (enPause) return; if (dial) return dial(); if (D.etat === 'combat' && tour && !tour.fini) return lancer(); }
function cibler() { if (D.etat !== 'combat' || !combat) return false; const n = combat.ennemis.length; for (let k = 1; k <= n; k++) { const i = (combat.cible + k) % n; if (R.actif(combat.ennemis[i])) { combat.cible = i; break; } } majCombat(); return true; }
function pause(oui = !enPause) { if (D.etat === 'palier') return titre(); if (['charge', 'fin'].includes(D.etat)) return; enPause = oui; document.body.classList.toggle('enpause', oui); $('quitter').hidden = D.etat === 'titre'; $('reprendre').textContent = D.etat === 'titre' ? 'Fermer' : 'Reprendre'; if (oui) { D.etat !== 'titre' && son.pause(); $('reprendre').focus(); } else son.reprendre(); }
const entrees = new Entrees({ note: (n, haut) => noter(hausser(n, haut)), touche: (k, haut) => { const n = listeNotes()[k]; if (n) noter(hausser(n, haut)); }, action: agir, cible: cibler, pause: () => pause() }), piano = new Piano(son, (n, t) => noter(n, t, true));
$('agir').onclick = agir; $('dialogue').onclick = agir; $('bpause').onclick = () => pause(true); $('reprendre').onclick = () => pause(false); $('ouvrirreg').onclick = () => pause(true);
async function commencer(p) { son.demarrer(); son.volume(reg.volume); session++; attentes = []; partie = p; combat = tour = parade = concert = lecon = null; dial = null; son.baisser(piano.actif); etat('scene'); await fondu(() => { }); $('voile').classList.add('on'); entrer(p.salle, true); await attendre(.1); $('voile').classList.remove('on'); }
$('nouveau').onclick = () => commencer(neuf()); $('mouvement2').onclick = () => commencer(depart(1, sauv)); $('mouvement3').onclick = () => commencer(depart(2, sauv)); $('suivant').onclick = () => commencer(structuredClone(sauv.partie)); $('continuer').onclick = () => commencer(structuredClone(sauv.partie));
function titre() { session++; attentes = []; combat = tour = parade = dial = concert = lecon = null; son.baisser(piano.actif); $('anneau').classList.remove('on'); $('voile').classList.remove('on'); foes.forEach(f => monde.s.remove(f.a.groupe)); foes = []; objets = []; salle = SALLES[3]; monde.construire(salle, 3); monde.rayon = 5; pos.set(innerWidth < innerHeight ? .7 : 2.5, 0, 2.6); cap = -.35; monde.s.add(lior.groupe, fam.groupe); famVisible = true; lior.jouer('repos'); poser(); placerFam(0, true); monde.allumer(false); monde.viser('titre', pos, true); son.mode = 'calme'; son.couches = 2; son.theme = 0; $('continuer').hidden = !sauv.partie; etat('titre'); }
$('quitter').onclick = () => { pause(false); titre(); }; $('rejouer').onclick = titre;
function appliquer() { son.volume(reg.volume); monde.luminosite = reg.luminosite; monde.avecSecousses = reg.secousses; const b = reg.qualite === 'basse'; if (reg.qualite !== 'auto' && b !== monde.basse) monde.qualite(b); $('rvol').value = reg.volume; $('rlum').value = reg.luminosite; $('rqual').value = reg.qualite; $('rsec').checked = reg.secousses; $('rryt').checked = reg.rythme; $('rnom').value = reg.noms; $('rniv').value = reg.niveau; $('tniv').textContent = { douce: 'Des combats tranquilles pour suivre l’histoire et lire les notes.', virtuose: 'Des ennemis solides et une parade très précise.' }[reg.niveau] || 'Les gardiens résistent. Chaque défaite rend l’essai suivant plus facile.'; garder(); }
$('rvol').oninput = e => { reg.volume = +e.target.value; appliquer(); }; $('rlum').oninput = e => { reg.luminosite = +e.target.value; appliquer(); }; $('rqual').onchange = e => { reg.qualite = e.target.value; appliquer(); }; $('rsec').onchange = e => { reg.secousses = e.target.checked; appliquer(); }; $('rnom').onchange = e => { reg.noms = e.target.value; appliquer(); objectif(); if (combat) majCombat(); }; $('rniv').onchange = e => { reg.niveau = e.target.value; appliquer(); }; $('rryt').onchange = e => { reg.rythme = e.target.checked; appliquer(); };
$('bpiano').onclick = async () => { if (piano.actif) { piano.arreter(); $('bpiano').textContent = 'Jouer avec mon piano'; $('bregler').hidden = true; $('tpiano').textContent = 'Micro coupé.'; return; } try { son.demarrer(); await piano.activer(); if (enPause && D.etat !== 'titre') son.pause(); $('bpiano').textContent = 'Arrêter l’écoute du piano'; $('bregler').hidden = false; $('tpiano').textContent = 'Le micro écoute. Mesure le retard une fois pour que le rythme soit juste.'; } catch { $('tpiano').textContent = 'Le micro n’est pas accessible. Autorise-le, ou ouvre le jeu depuis son adresse https. Les notes à l’écran marchent toujours.'; } };
$('bregler').onclick = async () => { $('tpiano').textContent = 'Écoute en cours : cinq notes vont sonner, ne joue pas.'; son.reprendre(); const r = await piano.regler(); if (enPause && D.etat !== 'titre') son.pause(); $('tpiano').textContent = r ? `Retard mesuré : ${Math.round(r * 1000)} ms.` : 'Le micro n’a pas entendu les repères. Monte le volume et réessaie sans casque.'; };
document.addEventListener('visibilitychange', () => { if (document.hidden && !['titre', 'charge', 'fin', 'palier'].includes(D.etat)) pause(true); });
// ---------------------------------------------------------------- boucle
let avant = 0, lent = 0;
function boucle(m) {
  requestAnimationFrame(boucle); const brut = (m - avant) / 1000; avant = m; if (document.hidden) return; const dt = Math.min(.05, brut); if (enPause) return;
  if (reg.qualite === 'auto' && !monde.basse && D.etat !== 'charge') { lent = Math.max(0, lent + (brut > .036 && brut < .5 ? brut : -brut)); if (lent > 4) monde.qualite(true); }
  const reel = Math.min(.25, brut); for (const a of [...attentes]) if ((a.s -= reel) <= 0) { const i = attentes.indexOf(a); if (i >= 0) { attentes.splice(i, 1); a.ok(); } }
  const [ax, az] = entrees.axe(), e = D.etat;
  if (e === 'explore') {
    partie.duree += reel; const v = Math.hypot(ax, az);
    if (v > .1) { const [x, z] = monde.bouger(pos.x + ax * 5 * dt, pos.z + az * 5 * dt); pos.x = x; pos.z = z; const c = Math.atan2(ax, az); cap += Math.atan2(Math.sin(c - cap), Math.cos(c - cap)) * Math.min(1, dt * 11); lior.jouer('marche'); } else if (lior.etat === 'marche') lior.jouer('repos'); poser();
    const o = objets.find(o => (o.type !== 'echo' || o.v.visible) && Math.hypot(o.x - pos.x, o.z - pos.z) < (o.type === 'diapason' ? 2 : o.type === 'boite' ? 1.7 : 1.25)); if (o) ramasser(o);
    else if (!salle.boss && foes.some(f => !f.libre && f.a.groupe.position.distanceTo(pos) < 2.7)) combattre(); else if (ouverte && !salle.porte.violon && Math.abs(pos.x) < 1.5 && pos.z < -salle.p / 2 + 1.5) { const s = session; etat('scene'); fondu(() => { if (s === session) entrer(partie.salle + 1); }); }
    foes.forEach((f, i) => { if (!f.libre) { const g = f.a.groupe, a = monde.t * .5 + i * 3; g.position.set(f.x0 + Math.sin(a) * .9, 0, f.z0 + Math.cos(a * .7) * .5); const c = Math.atan2(pos.x - g.position.x, pos.z - g.position.z); g.rotation.y += Math.sin(c - g.rotation.y) * dt * 2; } });
    if (D.etat === 'explore') monde.viser('explore', pos);
  } else if (e === 'titre' || e === 'palier' || e === 'lecon') monde.viser('titre', pos);
  for (const o of objets) if (o.type === 'echo') o.v.visible = monde.eclat > 0 && Math.hypot(o.x - pos.x, o.z - pos.z) < 7.5;
  if (e !== 'combat' && !(e === 'dialogue' && combat)) $('agir').classList.remove('on');
  if (parade) { const p = R.anneau(son.temps() - parade.t0, parade.t1 - parade.t0, parade.t - parade.t1); $('anneau').firstElementChild.style.transform = `scale(${2.3 - 1.3 * p})`; }
  const ph = son.phase() || 0; if (e === 'combat') $('portee').style.setProperty('--p', ph.toFixed(3)); if (!lior) return; lior.maj(dt); placerFam(dt); fam.maj(dt); foes.forEach(f => f.a.maj(dt)); monde.maj(dt, pos, ph, son.couches); monde.rendre();
}
appliquer(); await precharger(); lior = await creerActeur('lior'); fam = await creerActeur('familier'); titre(); requestAnimationFrame(m => { avant = m; boucle(m); });
window.__jeu = { get etat() { return D.etat; }, get partie() { return partie; }, get salle() { return salle; }, get notes() { return listeNotes(); }, get combat() { return combat; }, get tour() { return tour && !tour.fini; }, get parade() { return parade; }, get foes() { return foes.map(f => [f.a.groupe.position.x, f.a.groupe.position.z, !!f.libre]); }, get objets() { return objets.map(o => [o.type, o.x, o.z]); }, get concert() { return concert && BERCEUSE[concert.k]; }, get lecon() { return lecon && { ...lecon.l, attendue: Ent.attendue(lecon.l) }; }, get ouverte() { return ouverte; }, get enPause() { return enPause; }, pos, son, monde, entrer, noter, agir, piano };
