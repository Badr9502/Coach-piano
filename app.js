// =====================================================================
//  Affichage : accueil, partition (VexFlow), métronome et validation
// =====================================================================
(function () {
'use strict';
const E = window.Exercices, VF = window.Vex.Flow;
const $ = id => document.getElementById(id);
const NOMS_FR = { C: 'Do', D: 'Ré', E: 'Mi', F: 'Fa', G: 'Sol', A: 'La', B: 'Si' };
const COULEUR_AIDE = '#1d4a3f';
const ARMURE = { C: 0, G: 1, D: 2, A: 3, E: 4, F: 1, Bb: 2, Eb: 3, Ab: 4 }; // nombre d'altérations à la clé

// ---------- Enregistrement sur l'appareil ----------
function charger(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }
function garder(cle, valeur) { try { localStorage.setItem(cle, valeur); } catch (e) { /* navigation privée */ } }

let prog = E.lireProgression(charger('coach-exercices'));
const options = { clic: true, doigts: true, noms: false, main: 'deux', groupe: 'debutant', type: 'echauffement' };
try { Object.assign(options, JSON.parse(charger('coach-options')) || {}); } catch (e) { /* valeurs par défaut */ }
if (!['deux', 'droite', 'gauche'].includes(options.main)) options.main = 'deux';
if (!E.GROUPES.some(g => g.id === options.groupe)) options.groupe = 'debutant';
if (!['lecture', 'hanon'].includes(options.type)) options.type = 'echauffement';
function garderProg() { garder('coach-exercices', JSON.stringify(prog)); }
function garderOptions() { garder('coach-options', JSON.stringify({ ...options, noms: false })); } // les noms restent cachés par défaut

// =====================================================================
//  Accueil
// =====================================================================
function creer(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte != null) el.textContent = texte;
  return el;
}

const TYPES = [['echauffement', 'Échauffement', 'Des formules courtes pour délier les doigts, une main ou les deux.'],
  ['lecture', 'Lecture', 'Deux ou trois mesures à déchiffrer, sans le nom des notes.'],
  ['hanon', 'Hanon', 'Les 20 premiers exercices du « Pianiste virtuose », abrégés à une octave, à travailler dans l’ordre.']];

function choix(zone, valeurs, actuel, action) {
  zone.replaceChildren(...valeurs.map(([v, nom]) => {
    const b = creer('button', '', nom); b.setAttribute('aria-pressed', v === actuel);
    b.onclick = () => { action(v); garderOptions(); zone.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); };
    return b;
  }));
}

function afficherAccueil() {
  const groupe = E.GROUPES.find(g => g.id === options.groupe);
  const hanon = options.type === 'hanon'; // série à part, sans choix de niveau
  const duGroupe = hanon ? E.HANON : [...E.liste('echauffement', groupe.id), ...E.liste('lecture', groupe.id)];
  const compte = l => l.filter(e => E.termine(prog, e.id)).length;
  const finis = compte(duGroupe), commence = duGroupe.some(e => E.reussis(prog, e.id));
  $('bilan').textContent = compte(E.TOUS) === 0
    ? 'Joue chaque exercice à 50 %, puis 75 %, puis 100 % du tempo. Une fois réussi, tu passes au suivant.'
    : `${hanon ? 'Hanon' : 'Niveau ' + groupe.nom.toLowerCase()} : ${finis} exercice${finis > 1 ? 's' : ''} réussi${finis > 1 ? 's' : ''} sur ${duGroupe.length}.`;

  choix($('choix-groupe'), E.GROUPES.map(g => [g.id, g.nom]), groupe.id, v => { options.groupe = v; afficherAccueil(); });
  $('choix-groupe').hidden = hanon;
  choix($('choix-type'), TYPES, options.type, v => { options.type = v; afficherAccueil(); });

  const liste = E.liste(options.type, groupe.id);
  const prochain = E.aFaire(prog, liste) || E.aFaire(prog, duGroupe) || liste[0];
  $('continuer').textContent = `${commence ? 'Continuer' : 'Commencer'} : ${prochain.titre}`;
  $('continuer').onclick = () => { location.hash = prochain.id; };

  const clavier = $('clavier'); clavier.textContent = '';
  clavier.setAttribute('aria-label', `${finis} exercices réussis sur ${duGroupe.length}`);
  duGroupe.forEach((e, i) => {
    const rang = i % 7; // Do Ré Mi Fa Sol La Si : pas de touche noire avant Do ni avant Fa
    const t = creer('div', 'touche' + (rang !== 0 && rang !== 3 ? ' noire' : ''));
    t.style.setProperty('--plein', `${E.reussis(prog, e.id) / E.PALIERS.length * 100}%`);
    clavier.append(t);
  });

  $('intro-type').textContent = TYPES.find(t => t[0] === options.type)[2];
  $('liste').replaceChildren(...[...new Set(liste.map(e => e.niveau))].flatMap(niveau => {
    const ici = liste.filter(e => e.niveau === niveau), ol = creer('ol', 'liste');
    ici.forEach(e => {
      const ouvert = E.estOuvert(prog, e), n = E.reussis(prog, e.id);
      const ligne = creer(ouvert ? 'a' : 'div', ouvert ? '' : 'ferme');
      if (ouvert) ligne.href = '#' + e.id;
      const nom = creer('span', 'nom', e.titre);
      if (e.source) nom.append(creer('small', '', e.source));
      const etat = E.termine(prog, e.id) ? ['fini', 'Réussi'] : !ouvert ? ['', 'Verrouillé']
        : n > 0 ? ['encours', `${E.PALIERS[n]} % à faire`] : ['encours', 'À commencer'];
      ligne.append(creer('span', 'num', liste.indexOf(e) + 1), nom, creer('span', 'etat ' + etat[0], etat[1]));
      const li = creer('li'); li.id = 'ligne-' + e.id; li.append(ligne); ol.append(li);
    });
    return [creer('h2', '', `Niveau ${niveau}`), ol];
  }));
  $('tout-ouvrir').checked = prog.toutOuvert;
}

$('tout-ouvrir').onchange = ev => { prog = { ...prog, toutOuvert: ev.target.checked }; garderProg(); afficherAccueil(); };
$('effacer').onclick = () => {
  if (!confirm('Effacer tous les paliers réussis et repartir du premier exercice ?')) return;
  prog = E.progressionVide(); garderProg(); afficherAccueil(); scrollTo(0, 0);
};

// =====================================================================
//  Partition
// =====================================================================
let ex = null, palier = 0;
let reperes = []; // { t (en noires), x, y, h, ligne } triés : trajet de la tête de lecture

function mainsJouees() {
  if (!ex.droite) return ['gauche'];
  if (!ex.gauche) return ['droite'];
  return options.main === 'deux' ? ['droite', 'gauche'] : [options.main];
}
function clef(main) { return main === 'gauche' ? 'bass' : 'treble'; }

// Doigté et nom : au-dessus à droite, au-dessous à gauche, hors de la hampe et de la ligature
function ecrireAides(c, note, n, main) {
  const textes = [];
  // accord : un doigt par ligne, dans l'ordre des notes sur la portée
  if (options.doigts) (main === 'gauche' ? [...n.doigts].reverse() : n.doigts).forEach(d => textes.push([String(d), 16, 700]));
  if (options.noms) textes.push([n.noms.map(x => NOMS_FR[x[0]] + x.slice(1, -1).replace('#', '♯').replace('b', '♭')).join(' '), 13, 600]);
  if (!n.noms.length || !textes.length) return;
  const ys = [...note.getYs()], bas = main === 'gauche', portee = note.getStave();
  if (note.hasStem()) { const e = note.getStemExtents(); ys.push(e.topY, e.baseY); }
  let y = bas ? Math.max(...ys, portee.getYForLine(4)) + 18 : Math.min(...ys, portee.getYForLine(0)) - 9;
  c.save(); c.setFillStyle(COULEUR_AIDE);
  for (const [texte, taille, graisse] of textes) {
    c.setFont('Figtree', taille + 'px', graisse);
    c.fillText(texte, note.getAbsoluteX() + 6 - c.measureText(texte).width / 2, y);
    y += bas ? 15 : -17;
  }
  c.restore();
}

// Relie les croches et doubles qui se suivent dans un même groupe de temps
function ligaturer(notes, donnees) {
  const doubles = donnees.some(n => n.noms.length && n.long < 0.5); // avec des doubles croches : un groupe par temps
  const taille = /\/8$/.test(ex.mesure) ? 1.5 : doubles ? 1 : { '2/4': 2, '3/4': 3, '4/4': 2 }[ex.mesure], paquets = [];
  let courant = null, groupe = -1;
  donnees.forEach((n, i) => {
    if (!n.noms.length || n.long >= 1) { courant = null; return; }
    const g = Math.floor((n.debut - donnees[0].debut) / taille + 1e-9);
    if (!courant || g !== groupe) { courant = []; paquets.push(courant); groupe = g; }
    courant.push(notes[i]);
  });
  return paquets.filter(p => p.length > 1).map(p => new VF.Beam(p, true));
}

function noteVF(n, main, seule) {
  if (seule && !n.noms.length) // mesure entière de silence : pause centrée, quel que soit le chiffrage
    return new VF.StaveNote({ clef: clef(main), keys: [main === 'gauche' ? 'f/3' : 'd/5'], duration: 'wr', align_center: true,
      duration_override: new VF.Fraction(n.long * 2, 8) });
  const base = { '1': 'w', '2': 'h', '4': 'q' }[n.duree.replace('.', '')] || n.duree.replace('.', '');
  const silence = !n.noms.length, points = n.duree.endsWith('.') ? 1 : 0;
  const note = new VF.StaveNote({
    clef: clef(main), duration: base + (silence ? 'r' : ''), dots: points, auto_stem: !silence,
    keys: silence ? [main === 'gauche' ? 'd/3' : 'b/4'] : n.noms.map(x => x.slice(0, -1).toLowerCase() + '/' + x.slice(-1)),
  });
  if (points) VF.Dot.buildAndAttach([note], { all: true });
  return note;
}

function dessiner() {
  const zone = $('partition'); zone.textContent = ''; reperes = [];
  const mains = mainsJouees(), parties = mains.map(m => E.lire(ex[m])), info = E.infosMesure(ex);
  const nb = parties[0].length, marge = mains.length > 1 ? 26 : 12, debutLigne = 50 + ARMURE[ex.armure] * 12;

  // Largeur minimale de chaque mesure (départs des deux mains réunis), puis répartition en lignes
  const mini = Array.from({ length: nb }, (_, i) => {
    const departs = [...new Set(parties.flatMap(p => p[i].map(n => n.debut)))].sort((a, b) => a - b).concat((i + 1) * info.long);
    return 26 + departs.slice(1).reduce((s, t, k) => s + Math.max(options.noms ? 30 : 21, 17 + 11 * (t - departs[k])), 0);
  });
  const pixels = zone.clientWidth, besoin = marge + 12 + debutLigne + Math.max(mini[0] + 28, ...mini);
  const echelle = Math.min(pixels < 560 ? 0.88 : 1.1, Math.max(0.62, pixels / besoin)), largeur = pixels / echelle;
  const utile = largeur - marge - 12;
  const lignes = [];
  mini.forEach((w, i) => {
    const l = lignes[lignes.length - 1], tete = debutLigne + (i === 0 ? 28 : 0);
    if (l && l.w + w <= utile) { l.w += w; l.m.push(i); } else lignes.push({ w: tete + w, m: [i], tete });
  });

  const aides = (options.doigts ? Math.max(...parties.flat(2).map(n => n.doigts.length)) : 0) + (options.noms ? 1 : 0);
  // Place pour les lignes supplémentaires : environ 3 px par demi-ton hors de la portée
  const hauteurs = k => parties[k].flat().flatMap(n => n.midis), bas = mains[mains.length - 1];
  const dessus = Math.max(0, Math.max(...hauteurs(0)) - (mains[0] === 'droite' ? 76 : 57)) * 3;
  const dessous = Math.max(0, (bas === 'gauche' ? 43 : 62) - Math.min(...hauteurs(mains.length - 1))) * 3;
  const haut = 26 + aides * 16 + dessus;
  const ecart = 104 + (mains.length > 1 ? Math.max(0, Math.max(...hauteurs(1)) - 62) * 6 : 0); // main gauche aiguë : portées écartées
  const hLigne = haut + (mains.length > 1 ? ecart : 0) + 100 + dessous + (bas === 'gauche' ? aides * 16 : 0);
  const rendu = new VF.Renderer(zone, VF.Renderer.Backends.SVG);
  rendu.resize(pixels, (hLigne * lignes.length) * echelle);
  const c = rendu.getContext(); c.scale(echelle, echelle);
  const svg = zone.querySelector('svg');
  svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Partition : ' + ex.titre);

  lignes.forEach((l, li) => {
    let x = marge; const y0 = li * hLigne + haut - 20;
    // une dernière ligne courte n'est pas étirée sur toute la largeur
    const total = li === lignes.length - 1 && li > 0 ? Math.min(utile, l.w * 1.35) : utile;
    const extra = (total - l.w) / l.m.length;
    l.m.forEach((mi, k) => {
      const w = mini[mi] + extra + (k === 0 ? l.tete : 0);
      const portees = mains.map((main, j) => {
        const s = new VF.Stave(x, y0 + j * ecart, w);
        if (k === 0) { s.addClef(clef(main)).addKeySignature(ex.armure); if (li === 0) s.addTimeSignature(ex.mesure); }
        if (mi === nb - 1) s.setEndBarType(VF.Barline.type.END);
        return s;
      });
      const depart = Math.max(...portees.map(s => s.getNoteStartX()));
      portees.forEach(s => { s.setNoteStartX(depart); s.setContext(c).draw(); });
      if (portees.length > 1) {
        const relier = type => new VF.StaveConnector(portees[0], portees[1]).setType(type).setContext(c).draw();
        if (k === 0) { relier(VF.StaveConnector.type.BRACE); relier(VF.StaveConnector.type.SINGLE_LEFT); }
        relier(mi === nb - 1 ? VF.StaveConnector.type.BOLD_DOUBLE_RIGHT : VF.StaveConnector.type.SINGLE_RIGHT);
      }
      const [num, den] = ex.mesure.split('/').map(Number);
      const voix = mains.map((main, j) => new VF.Voice({ num_beats: num, beat_value: den }).addTickables(parties[j][mi].map((n, _, m) => noteVF(n, main, m.length === 1))));
      const ligatures = voix.map((v, j) => ligaturer(v.getTickables(), parties[j][mi]));
      const formateur = new VF.Formatter();
      voix.forEach(v => { VF.Accidental.applyAccidentals([v], ex.armure); formateur.joinVoices([v]); });
      formateur.format(voix, portees[0].getNoteEndX() - depart - 14);
      voix.forEach((v, j) => v.draw(c, portees[j]));
      ligatures.flat().forEach(b => b.setContext(c).draw());
      voix.forEach((v, j) => v.getTickables().forEach((n, i) => ecrireAides(c, n, parties[j][mi][i], mains[j])));

      const ys = portees[0].getYForLine(0) - 16, ye = portees[portees.length - 1].getYForLine(4) + 16;
      const point = (t, px) => reperes.push({ t, x: px * echelle, y: ys * echelle, h: (ye - ys) * echelle, ligne: li });
      const vus = new Map();
      voix.forEach((v, j) => v.getTickables().forEach((n, i) => {
        const p = parties[j][mi][i]; if (!vus.has(p.debut)) vus.set(p.debut, n.getAbsoluteX() + 6);
      }));
      [...vus].sort((a, b) => a[0] - b[0]).forEach(([t, px]) => point(t, px));
      if (k === l.m.length - 1) point((mi + 1) * info.long, x + w - 4); // la tête finit la ligne avant de passer à la suivante
      x += w;
    });
  });
  placerTete(0);
}


let ligneVue = 0;
function placerTete(t, suivre) {
  let i = 0;
  while (i < reperes.length - 1 && reperes[i + 1].t <= t + 1e-9) i++;
  const a = reperes[i], b = reperes[i + 1];
  const k = b && b.ligne === a.ligne && b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
  const tete = $('tete'), sommet = a.y + 10; // 10 = marge haute de la feuille
  tete.style.height = a.h + 'px';
  tete.style.transform = `translate(${k ? a.x + (b.x - a.x) * k : a.x}px, ${sommet}px)`;
  if (suivre && a.ligne !== ligneVue) {
    ligneVue = a.ligne;
    const r = tete.getBoundingClientRect(), bas = innerHeight - document.querySelector('.barre').offsetHeight - 20;
    if (r.bottom > bas || r.top < 20)
      scrollBy({ top: r.top - 60, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
}

// =====================================================================
//  Son
// =====================================================================
let ctx = null, sortie = null, jeu = null, veille = null;

function clic(t, accent) {
  const o = new OscillatorNode(ctx, { frequency: accent ? 1760 : 1175 }), g = new GainNode(ctx, { gain: 0 });
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(accent ? 0.55 : 0.32, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(g).connect(sortie); o.start(t); o.stop(t + 0.08);
}
function son(t, m, duree) {
  const f = 440 * 2 ** ((m - 69) / 12), g = new GainNode(ctx, { gain: 0 }), fin = t + Math.max(0.25, duree);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.05, fin); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.15);
  [[1, 1], [2, 0.35], [3, 0.12]].forEach(([h, a]) => {
    const o = new OscillatorNode(ctx, { type: 'triangle', frequency: f * h });
    o.connect(new GainNode(ctx, { gain: a })).connect(g); o.start(t); o.stop(fin + 0.2);
  });
  g.connect(sortie);
}

async function lancer(mode) { // 'jouer' : décompte + métronome ; 'ecouter' : le modèle est joué
  arreter();
  const moi = jeu = { mode };
  ctx = ctx || new AudioContext();
  await ctx.resume();
  if (jeu !== moi) return; // arrêté ou relancé entre-temps
  sortie = new GainNode(ctx, { gain: 1 }); sortie.connect(ctx.destination);
  if (navigator.wakeLock) navigator.wakeLock.request('screen').then(v => { if (jeu === moi) veille = v; else v.release(); }).catch(() => {});

  const info = E.infosMesure(ex), sNoire = 60 / E.bpmPalier(ex, palier) / info.temps;
  const mesures = E.lire(ex[mainsJouees()[0]]).length, total = mesures * info.long;
  const decompte = mode === 'jouer' ? info.long : 0, t0 = ctx.currentTime + 0.15, depart = t0 + decompte * sNoire;
  const nbClics = Math.round((decompte + total) / info.temps);
  for (let i = 0; i < nbClics; i++) {
    const enDecompte = i * info.temps < decompte; // le décompte s'entend toujours
    if (enDecompte || options.clic) clic(t0 + i * info.temps * sNoire, i % info.clics === 0);
  }
  if (mode === 'ecouter') for (const main of mainsJouees()) for (const n of E.lire(ex[main]).flat())
    n.midis.forEach(m => son(depart + n.debut * sNoire, m, n.long * sNoire));

  ligneVue = 0; $('tete').hidden = false; placerTete(0);
  majCommandes();
  scrollBy({ top: document.querySelector('.feuille').getBoundingClientRect().top - 12, behavior: 'instant' });
  const image = () => {
    if (jeu !== moi) return;
    const t = (ctx.currentTime - (ctx.outputLatency || 0) - depart) / sNoire;
    if (t < 0) {
      const reste = Math.min(info.clics, Math.ceil(-t / info.temps - 1e-6));
      dire(mode === 'jouer' ? `Prépare-toi : ${info.clics - reste + 1}` : 'Écoute bien');
    } else { dire(mode === 'jouer' ? 'Joue' : 'Écoute bien'); placerTete(t, true); }
    if (t >= total) { arreter(); if (mode === 'jouer') demander(); return; }
    requestAnimationFrame(image);
  };
  requestAnimationFrame(image);
}

function arreter() {
  jeu = null;
  if (sortie) { sortie.disconnect(); sortie = null; } // coupe aussi tout ce qui est déjà programmé
  if (veille) { veille.release().catch(() => {}); veille = null; }
  $('tete').hidden = true;
}

// =====================================================================
//  Exercice : paliers et validation
// =====================================================================
function dire(texte) { if ($('message').textContent !== texte) $('message').textContent = texte; }
function bouton(texte, classe, action) { const b = creer('button', 'bouton ' + classe, texte); b.onclick = action; return b; }
function commandes(...boutons) { $('commandes').replaceChildren(...boutons); }

function majCommandes() {
  if (jeu) { commandes(bouton('Arrêter', 'second', () => { arreter(); majCommandes(); })); return; }
  const n = E.reussis(prog, ex.id), suite = E.suivant(ex);
  dire(E.termine(prog, ex.id) ? 'Exercice réussi. Tu peux le rejouer à tout moment.'
    : palier < n ? `Palier ${E.PALIERS[palier]} % déjà réussi` : `Objectif : ${E.PALIERS[palier]} % du tempo`);
  commandes(bouton('Écouter', 'second', () => lancer('ecouter')), bouton('Jouer', 'large', () => lancer('jouer')));
  if (E.termine(prog, ex.id) && suite) $('commandes').append(bouton('Suivant', 'second', () => { location.hash = suite.id; }));
}

function demander() { // pas de micro : c'est le pianiste qui juge
  dire('Sans faute et en rythme ?');
  const reussi = bouton('Réussi', 'large', () => {
    const avant = prog; prog = E.valider(prog, ex.id, palier); garderProg();
    if (prog !== avant && E.termine(prog, ex.id)) { majPaliers(); feliciter(); return; }
    if (palier < E.PALIERS.length - 1) palier++;
    majPaliers(); majCommandes();
  });
  commandes(bouton('À refaire', 'second', () => lancer('jouer')), reussi);
  reussi.focus({ preventScroll: true });
}

function feliciter() {
  const suite = E.suivant(ex), autre = ex.type === 'lecture' ? 'echauffement' : 'lecture';
  const apres = E.GROUPES[E.GROUPES.findIndex(g => g.id === ex.groupe) + 1]; // série finie : l'autre série du groupe, sinon le groupe suivant
  const cible = suite || (ex.type !== 'hanon' && E.aFaire(prog, E.liste(autre, ex.groupe))) || (ex.type !== 'hanon' && apres && E.aFaire(prog, E.liste(ex.type, apres.id)));
  dire(suite ? 'Réussi à 100 %. Exercice suivant débloqué.' : 'Réussi à 100 %. Tu as fini cette série.');
  const rester = bouton('Rejouer', 'second', () => lancer('jouer'));
  const aller = cible ? bouton(suite ? 'Exercice suivant' : cible.titre, 'large', () => { location.hash = cible.id; })
    : bouton('Tous les exercices', 'large', () => { location.hash = ''; });
  commandes(rester, aller); aller.focus({ preventScroll: true });
}

function majPaliers() {
  const n = E.reussis(prog, ex.id), unite = E.infosMesure(ex).temps === 0.5 ? 'croches' : 'noires';
  $('paliers').replaceChildren(...E.PALIERS.map((p, i) => {
    const b = creer('button'); b.append(creer('b', '', p + ' %'), creer('small', '', i < n ? 'Réussi' : `${E.bpmPalier(ex, i)} ${unite}/min`));
    b.disabled = i > n; b.setAttribute('aria-pressed', i === palier);
    b.onclick = () => { arreter(); palier = i; majPaliers(); majCommandes(); };
    return b;
  }));
}

function majMains() {
  const deux = ex.droite && ex.gauche;
  $('mains').replaceChildren(...(deux ? [['gauche', 'Gauche'], ['deux', 'Deux mains'], ['droite', 'Droite']] : []).map(([v, nom]) => {
    const b = creer('button', '', nom); b.setAttribute('aria-pressed', options.main === v);
    b.onclick = () => { options.main = v; garderOptions(); majMains(); redessiner(); };
    return b;
  }));
}
function redessiner() { arreter(); dessiner(); majCommandes(); }

for (const [id, cle] of [['opt-clic', 'clic'], ['opt-doigts', 'doigts'], ['opt-noms', 'noms']])
  $(id).onchange = ev => { options[cle] = ev.target.checked; garderOptions(); redessiner(); };

function ouvrir(e) {
  if (e.type !== 'hanon') options.groupe = e.groupe;
  options.type = e.type; garderOptions(); // au retour, la liste se rouvre au même endroit
  ex = e; palier = Math.min(E.reussis(prog, e.id), E.PALIERS.length - 1); options.noms = false;
  $('accueil').hidden = true; $('exercice').hidden = false;
  $('titre').textContent = e.titre;
  $('source').textContent = `Niveau ${e.niveau}` + (e.source ? `, ${e.source}` : '');
  $('consigne').textContent = e.but || e.depart;
  $('ligne-doigts').hidden = e.type === 'lecture';
  $('opt-clic').checked = options.clic; $('opt-doigts').checked = options.doigts; $('opt-noms').checked = false;
  document.title = e.titre + ' – Coach Piano';
  majPaliers(); majMains(); redessiner(); scrollTo(0, 0);
  $('titre').focus({ preventScroll: true });
}

function naviguer() {
  arreter();
  const e = E.TOUS.find(x => x.id === location.hash.slice(1));
  if (e && E.estOuvert(prog, e)) return ouvrir(e);
  const quitte = ex; ex = null; $('exercice').hidden = true; $('accueil').hidden = false; document.title = 'Coach Piano';
  afficherAccueil(); scrollTo(0, 0);
  if (quitte) $('ligne-' + quitte.id).scrollIntoView({ block: 'center' });
}
addEventListener('hashchange', naviguer);

let largeurVue = innerWidth;
addEventListener('resize', () => { if (ex && innerWidth !== largeurVue) redessiner(); largeurVue = innerWidth; });
document.addEventListener('visibilitychange', () => { if (document.hidden && jeu) { arreter(); majCommandes(); } });

naviguer();
document.fonts.load('700 12px Figtree').then(() => { if (ex && !jeu) dessiner(); }).catch(() => {});
})();
