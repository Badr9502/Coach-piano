// Le récit : chaque étape d'une région, le conservatoire, le final. Tout s'écrit comme une suite d'attentes.
import { T } from './formes.js';
import { el, poser, dire, choisir, annoncer, toast, net, attendre, COULEURS, ELEMENT, reglage } from './interface.js';
import { ORDRE, REGIONS, ECHOS, FINAL, CONSERVATOIRE, ELEMENTS, INTRO, EFFETS_CHOIX, PORTRAITS, NOTES, symphonie, composerFin, grandeSymphonie, concert } from './histoire.js';
import { INSTRUMENTS } from './combat.js';
import { PORTEE } from './lecture.js';
import { creerActeur } from './acteurs.js';
import { SceneCombat } from './scene_combat.js';
import { phrase, choisirEchos, boutique } from './ecrans.js';
import * as S from './sauvegarde.js';
const V = (x, y, z) => new T.Vector3(x, y, z), { sin, cos, PI, hypot, min, max } = Math, un = L => L[Math.floor(Math.random() * L.length)];
const HABITANT = { 'Madame Bécarre': 'becarre' }; ORDRE.forEach(id => REGIONS[id].pnj.forEach((p, i) => { HABITANT[p.nom] = `${id}${i}`; })); CONSERVATOIRE.tournoi.adversaires.forEach((a, i) => { HABITANT[a.nom] = `sorcier${i}`; });

export class Recit {
  constructor(j) { this.j = j; this.presents = new Map; }
  get s() { return this.j.s; } get R() { return REGIONS[this.s.region]; }
  // ---- acteurs du lieu
  async faireVenir(id, x, z, { vers, stade = 1, echelle } = {}) { const j = this.j, a = await creerActeur(id, { stade }), v = vers ?? [j.exp.p.x, j.exp.p.z]; a.g.position.set(x, j.decor.sol(x, z), z); a.g.rotation.y = Math.atan2(v[0] - x, v[1] - z); if (echelle) a.g.scale.setScalar(echelle); j.scene.add(a.g); this.presents.set(id, a); return a; }
  partir(id) { const a = this.presents.get(id); if (a) { a.liberer(); this.presents.delete(id); } }
  vider() { for (const id of [...this.presents.keys()]) this.partir(id); if (this.objet) { this.objet.removeFromParent(); this.objet = null; } }
  maj(dt, t) { for (const a of this.presents.values()) a.maj(dt, t); if (this.objet) { this.objet.rotation.y = t * .8; this.objet.position.y = this.objet.userData.y + sin(t * 1.6) * .12; } }
  acteurDe(nom) { const j = this.j; if (nom === 'Lior') return j.lior; const id = PORTRAITS[nom] ?? HABITANT[nom]; return j.echos.find(a => a.id === id) ?? this.presents.get(id); }
  // ---- parler, caméra comprise
  async parler(lignes, { fige = false } = {}) {
    if (!lignes?.length) return; const j = this.j, e = j.exp; let dernier;
    await dire(lignes, { son: j.son, surLigne: (qui, texte) => {
      const a = this.acteurDe(qui); if (fige) return; if (!a) { if (!dernier) { const c = [...this.presents.entries()].filter(([k, q]) => !/^(sylvaria|jazzara|volkaris|nereide|solmara|neonys|noctaria)\d$/.test(k) && q.g.position.distanceTo(e.p) < 12).sort((p, q) => p[1].g.position.distanceTo(e.p) - q[1].g.position.distanceTo(e.p))[0]?.[1]; if (c) { e.capVers = c.g.position; e.cadrer(c, e.p); } else e.libre(); } return; }
      if (a === j.lior) { const c = dernier && dernier !== a ? dernier : [...this.presents.values()].sort((p, q) => p.g.position.distanceTo(e.p) - q.g.position.distanceTo(e.p))[0] ?? j.echos[0]; if (c && c.g.position.distanceTo(e.p) < 12) { e.capVers = c.g.position; e.cadrer(a, c.g.position); } else e.cadrer(a, e.p.clone().add(V(sin(e.cap), 0, cos(e.cap)))); j.lior.mine(/\?/.test(texte) ? 'surprise' : /!/.test(texte) ? 'joie' : 'calme', 2.4); }
      else { e.capVers = a.g.position; if (j.echos.includes(a) && e.tenu?.a !== a) e.tenir(a); e.cadrer(a, e.p); dernier = a; }
    } });
    e.capVers = null; e.libre();
  }
  // ---- récompenses
  async gains(G) {
    const j = this.j;
    for (const g of G) {
      if (g.type === 'notes') { j.son.effet('note_gagnee'); annoncer(g.notes.length > 1 ? 'Nouvelles notes' : 'Nouvelle note', g.notes.join(', ')); await attendre(1500); for (const n of g.notes) await phrase(j, [n], { titre: `${n}, ${ELEMENT[ELEMENTS[n]][0].toLowerCase()}`, texte: `Cette note s’écrit ${PORTEE[n].ou}. Joue-la pour la garder.`, quitter: false }); }
      else if (g.type === 'instrument') { j.son.effet('tresor'); const q = INSTRUMENTS[g.id]; annoncer(q.nom, 'Instrument légendaire'); toast(net(q.effet)); await attendre(1800); }
      else if (g.type === 'melodie') { annoncer('Mélodie recueillie', this.R.nom); j.son.motif(g.notes, .4); await attendre(2400); }
      else if (g.type === 'echo') { j.son.effet('eveil'); annoncer(ECHOS[g.id].nom, `${ECHOS[g.id].instrument} · ${ECHOS[g.id].pouvoir}`); await attendre(1800); }
    }
  }
  async lien(id, n) { const j = this.j, r = S.gagnerLien(this.s, id, n); if (!r.stade) return; await j.majEquipe(true); const a = j.echos.find(x => x.id === id); if (a) { j.effets.onde(a.g.position.clone().add(V(0, .1, 0)), '#ffe07a', 4, 1); j.effets.grains(a.g.position.clone().add(V(0, 1, 0)), 70, '#ffe9a0', { v: 4, haut: 2, g: 0, d: 1.4 }); } j.son.effet('eveil'); annoncer(`${ECHOS[id].nom} évolue`, `Stade ${r.stade}`); await attendre(1300); await this.parler(ECHOS[id].evolutions[r.stade - 2]); }
  // ---- combattre. Renvoie vrai si c'est gagné
  async combat(o) {
    const j = this.j, s = this.s; j.exp.fermer(); j.but(null); await j.majEquipe(); const c = new SceneCombat(j, { bonus: S.bonus(s), rang: S.rang(s.region), surSort: n => S.decouvrir(s, n), ...o }); j.combat = c; let r;
    try { r = await c.jouer(); } finally { await j.voile(true); c.liberer(); j.combat = null; }
    if (r === 'victoire') s.defaites = 0; else s.defaites++; j.son.mode(j.modeCalme()); j.exp.placer(o.retour?.[0] ?? o.centre[0], o.retour?.[1] ?? o.centre[1] + 3.6); S.ecrire(s); await j.voile(false);
    if (r === 'victoire') { const or = (o.boss ? 60 : 12) + 6 * (o.rang ?? S.rang(s.region)); if (!o.sansOr) { S.gagnerOr(s, or); j.son.effet('or'); toast(`+${or} échos d’or`); } for (const id of [...s.equipe]) await this.lien(id, o.boss ? 10 : 4); return true; }
    toast(s.defaites > 1 ? 'Tes Échos te soutiennent : tu seras plus fort au prochain essai.' : 'Personne n’abandonne une chanson à la première fausse note.'); return false;
  }
  // ---- une région
  async entrerRegion() {
    const s = this.s, j = this.j, id = s.region, R = this.R, L = j.decor.lieux; this.vider(); await Promise.all(R.pnj.map((p, i) => this.faireVenir(`${id}${i}`, ...L.pnj[i], { vers: [0, L.pnj[i][1] + 3] }))); await this.preparer();
  }
  // met en place ce que la prochaine étape demande
  async preparer() {
    const s = this.s, id = s.region, R = this.R, L = this.j.decor.lieux, e = S.etape(s, id), garder = new Set([0, 1].map(i => `${id}${i}`)); let vus = [];
    if (e?.startsWith('zone')) { const k = +e.slice(4), [x, z] = L.zones[k], E = R.zones[k].ennemis; vus = E.map((n, i) => [`${n}#${i}`, n, x + (i - (E.length - 1) / 2) * 3.1, z - 2.7]); }
    if (e === 'echo') vus = [[R.echo.id, R.echo.id, ...L.echo]]; if (e === 'boss') vus = [[R.boss.id, R.boss.id, L.boss[0], L.boss[1] - 4.4]];
    for (const k of [...this.presents.keys()]) if (!garder.has(k) && !vus.some(v => v[0] === k)) this.partir(k);
    for (const [cle, n, x, z] of vus) if (!this.presents.has(cle)) { const a = await this.faireVenir(n, x, z); this.presents.delete(n); this.presents.set(cle, a); }
    if (this.objet) { this.objet.removeFromParent(); this.objet = null; }
    if (e === 'instrument') { const [x, z] = L.instrument; this.objet = relique(R.instrument.id); this.objet.userData.y = this.j.decor.sol(x, z) + 2; this.objet.position.set(x, this.objet.userData.y, z); this.j.scene.add(this.objet); }
  }
  // points où agir, selon l'avancement
  points() {
    const s = this.s, j = this.j, id = s.region, R = this.R, L = j.decor.lieux, e = S.etape(s, id), P = [], va = f => () => j.scenario(f);
    R.pnj.forEach((p, i) => P.push({ x: L.pnj[i][0], z: L.pnj[i][1], r: 2.8, texte: `Parler à ${p.nom}`, marque: !s.regions[id].pnj[i] && '#fff6e0', haut: 3.1, quand: va(async () => { await this.parler(S.terminee(s, id) ? p.apres : p.lignes); if (!s.regions[id].pnj[i]) { s.regions[id].pnj[i] = true; S.gagnerOr(s, 10); toast('+10 échos d’or'); } }) }));
    if (e?.startsWith('zone')) { const k = +e.slice(4), [x, z] = L.zones[k]; P.push({ x, z: z - 1, r: 5.2, auto: true, marque: true, haut: 3.6, quand: va(() => this.zone(k)) }); }
    if (e === 'echo') P.push({ x: L.echo[0], z: L.echo[1], r: 3.4, texte: 'Approcher sans bruit', marque: true, haut: 3, quand: va(() => this.echo()) });
    if (e === 'enigme') P.push({ x: L.enigme[0], z: L.enigme[1], r: 3.4, texte: R.enigme.titre, marque: true, haut: 3, quand: va(() => this.enigme()) });
    if (e === 'instrument') P.push({ x: L.instrument[0], z: L.instrument[1], r: 3.4, texte: 'Prendre l’instrument', marque: true, haut: 4, quand: va(() => this.instrument()) });
    if (e === 'boss') P.push({ x: L.boss[0], z: L.boss[1] + .5, r: 6, auto: true, marque: '#ff8a6a', haut: 8.4, quand: va(() => this.boss()) });
    if (e === 'reveil') P.push({ x: j.exp.p.x, z: j.exp.p.z, r: 9, auto: true, quand: va(() => this.reveil()) });
    if (!e) { L.zones.forEach(([x, z], k) => P.push({ x, z: z - 1.5, r: 2.4, texte: 'Jouer un duel amical', marque: '#bfe4ff', haut: 2.4, quand: va(() => this.duelAmical(k)) })); P.push({ x: L.depart[0], z: L.depart[1], r: 2, texte: 'Ouvrir la carte du monde', marque: '#ffd24a', haut: 2.4, quand: () => j.ouvrirCarte() }); }
    if (this.rareVisible()) P.push({ x: L.echo[0], z: L.echo[1], r: 3.4, texte: `Rejoindre ${ECHOS[R.echo.id].nom}`, marque: '#d8b8ff', haut: 3, quand: va(() => this.rare()) });
    const parle = s.equipe.find(x => S.sceneDeLien(s, x) >= 0); if (parle) P.push({ get x() { return j.exp.p.x; }, get z() { return j.exp.p.z; }, r: 1, rang: 20, texte: `Écouter ${ECHOS[parle].nom}`, quand: va(async () => { const k = S.sceneDeLien(s, parle); if (k < 0) return; await this.parler(ECHOS[parle].liens[k]); s.echos[parle].scenes++; }) });
    return P;
  }
  rareVisible() { const s = this.s, id = s.region, q = this.R.echo.rare, [a, b] = q.heure, h = s.heure; return s.lieu === 'region' && s.echos[this.R.echo.id] && !s.regions[id].rare && this.j.meteo.nom === q.temps && (a < b ? h >= a && h < b : h >= a || h < b); }
  but() {
    const s = this.s, id = s.region, R = this.R, e = S.etape(s, id); if (!e) { const n = S.regionConseillee(s); return S.finalOuvert(s) ? ['La Salle du Premier Accord', 'Ouvre la carte : tout le monde t’attend.'] : [`${R.nom} chante`, `Ouvre la carte et rejoins ${REGIONS[n].nom}.`]; }
    return { arrivee: [R.nom, 'Avance sur le chemin.'], zone0: [R.nom, 'Suis le chemin.'], echo: ['Quelqu’un se cache', 'Trouve l’Écho, à l’écart du chemin.'], zone1: [R.nom, 'Continue vers le fond.'], enigme: [R.enigme.titre, 'Résous l’énigme musicale.'], zone2: [R.nom, 'Franchis le dernier passage.'], instrument: ['Instrument légendaire', 'Quelque chose brille à l’écart.'], boss: ['Le gardien de la mélodie', 'Avance jusqu’au fond.'], reveil: [R.nom, ''] }[e];
  }
  fait(f) { const G = S.avancer(this.s, this.s.region, f); S.ecrire(this.s); return G; }
  async arrivee() { await this.parler(this.R.arrivee); this.fait('arrivee'); }
  async zone(k) {
    const R = this.R, Z = R.zones[k], c = this.j.decor.lieux.zones[k]; await this.parler(Z.avant); const vus = [...this.presents.keys()].filter(x => x.includes('#')); if (!await this.combat({ centre: c, ennemis: Z.ennemis, retour: [c[0], c[1] + 7.6], avant: () => vus.forEach(x => this.partir(x)) })) return;
    vus.forEach(x => this.partir(x)); await this.parler(Z.apres); await this.gains(this.fait(`zone${k}`)); await this.j.eveiller();
  }
  async echo() {
    const R = this.R, j = this.j, a = this.presents.get(R.echo.id); await this.parler(R.echo.rencontre);
    const n = await phrase(j, R.echo.melodie, { titre: `La mélodie de ${ECHOS[R.echo.id].nom}`, texte: 'Rejoue-la telle quelle, sans te presser.', dispo: NOTES.filter(x => this.s.notes.includes(x) || R.echo.melodie.includes(x)) }); if (n === null) return;
    a.jouer('attaque'); j.lior.jouer('attaque'); for (const x of R.echo.melodie) j.effets.note(j.lior.g.position.clone().add(V(0, 1.7, 0)), a.g.position.clone().add(V(0, 1.2, 0)), COULEURS[x], .8); await attendre(900); const p = a.g.position.clone(); const G = this.fait('echo'); this.partir(R.echo.id); await j.majEquipe(); const b = j.echos.find(x => x.id === R.echo.id); if (b) b.g.position.copy(p); await this.gains(G); await this.parler(R.echo.rejoint); if (!b) toast(`${ECHOS[R.echo.id].nom} t’attend dans ton sac de voyage, onglet Équipe.`);
  }
  async enigme() { const q = this.R.enigme, r = await phrase(this.j, q.solution, { titre: q.titre, texte: q.texte, cachee: true, indices: q.indices, dispo: NOTES.filter(x => this.s.notes.includes(x) || q.solution.includes(x)) }); if (r === null) return; this.j.son.effet('porte'); const [x, z] = this.j.decor.lieux.enigme, p = V(x, this.j.decor.sol(x, z) + .3, z); this.j.effets.onde(p, '#ffe07a', 6, 1.2); this.j.effets.grains(p, 90, '#ffe9a0', { v: 3, haut: 3, g: 0, d: 1.8 }); await attendre(900); await this.parler(q.reussite); this.fait('enigme'); S.gagnerOr(this.s, 40); toast('+40 échos d’or'); for (const id of [...this.s.equipe]) await this.lien(id, 4); }
  async instrument() { const o = this.objet; if (o) { this.j.effets.grains(o.position.clone(), 80, '#ffe07a', { v: 3, g: 0, d: 1.4 }); o.removeFromParent(); this.objet = null; } this.j.lior.mine('joie', 3); await this.parler(this.R.instrument.lignes); await this.gains(this.fait('instrument')); }
  async boss() {
    const s = this.s, j = this.j, B = this.R.boss, c = j.decor.lieux.boss; await this.parler(B.avant);
    const ok = await this.combat({ centre: c, ennemis: [B.id], boss: true, duel: B.duel, retour: [c[0], c[1] + 10], surPhase: (n, a) => this.phaseBoss(B, n, a), avant: () => this.partir(B.id) });
    if (!ok) return; const a = await this.faireVenir(B.id, c[0], c[1] - 4.4); a.phase(1); await this.parler(B.apres); const i = await choisir(B.choix.question, B.choix.options.map(o => o.texte), { son: j.son }), o = S.choisir(s, s.region, B.choix.options[i].id) ?? B.choix.options[i]; toast(EFFETS_CHOIX[o.effet].texte); await this.parler(o.lignes); await this.gains(this.fait('boss'));
  }
  async phaseBoss(B, n, a) { const L = B.phases[n - 2]; if (!L?.length) return; await dire(L, { son: this.j.son }); }
  async reveil() {
    const j = this.j, R = this.R, id = this.s.region; await this.parler(R.reveil); const p = j.exp.p; j.but(null); j.exp.montrer([p.x + 3, p.y + 8, p.z + 13], [0, p.y + 5, p.z - 22], .9); j.son.effet('eveil'); await j.eveiller(1); j.lior.mine('chant', 4); annoncer(R.nom, 'La musique est revenue'); j.son.motif(R.boss.melodie, .42); await attendre(3600); this.fait('reveil'); j.exp.libre();
    if (id === 'sylvaria') { toast('Le conservatoire de Pré-aux-Cordes ouvre ses portes : regarde la carte.'); } const n = S.regionConseillee(this.s); if (S.finalOuvert(this.s)) toast('Au-dessus des nuages, une salle blanche vient d’apparaître sur la carte.'); else toast(`Un nouveau chemin mène à <b>${REGIONS[n].nom}</b>.`);
  }
  async duelAmical(k) { const Z = this.R.zones[k], c = this.j.decor.lieux.zones[k]; await this.combat({ centre: c, ennemis: Z.ennemis, retour: [c[0], c[1] + 4] }); }
  async rare() { const R = this.R, s = this.s, L = this.j.decor.lieux.echo; const deja = this.j.echos.some(a => a.id === R.echo.id); if (!deja) await this.faireVenir(R.echo.id, ...L, { stade: s.echos[R.echo.id].stade }); await this.parler(R.echo.rare.lignes); if (!deja) this.partir(R.echo.id); s.regions[s.region].rare = true; await this.lien(R.echo.id, 25); toast(`Le lien avec ${ECHOS[R.echo.id].nom} grandit.`); S.ecrire(s); }
  // ---- introduction
  async intro() { const j = this.j; j.exp.montrer([4, 5.5, 15], [0, 3.4, -10], .5); let n = 0; const P = [[[9, 7, 9], [-3, 4, -18]], [[-6, 4, 2], [2, 4, -30]], [[0, 9, -20], [0, 6, -58]], [[3, 3.2, 20], [0, 2, 12]]]; await dire(INTRO, { son: j.son, surLigne: qui => { const a = this.acteurDe(qui); if (a) j.exp.cadrer(a, j.exp.p.clone().add(V(.8, 0, 3))); else if (n % 3 === 0) { const [p, v] = P[(n / 3 | 0) % P.length]; j.exp.montrer(p, v, .45); } n++; } }); j.exp.libre(); this.s.commencee = true; S.ecrire(this.s); }

  // ---- le conservatoire
  async entrerConservatoire() {
    const s = this.s, j = this.j, L = j.decor.lieux; this.vider(); j.decor.poser?.(s.decorations.posees.map(d => d.id)); await this.faireVenir('becarre', ...L.directrice, { vers: L.depart }); const R = Object.keys(s.echos).filter(id => !s.equipe.includes(id)); await Promise.all(R.map((id, i) => L.echos[i] && this.faireVenir(id, ...L.echos[i], { stade: s.echos[id].stade, vers: L.depart })));
  }
  pointsConservatoire() {
    const s = this.s, j = this.j, L = j.decor.lieux, va = f => () => j.scenario(f), P = [], C = CONSERVATOIRE;
    P.push({ x: L.directrice[0], z: L.directrice[1], r: 3, texte: 'Parler à Madame Bécarre', marque: '#fff6e0', haut: 3, quand: va(async () => { const i = await choisir('Que veux-tu faire ?', ['Voir le catalogue', 'Bavarder', 'À plus tard'], { son: j.son }); if (i === 0) { await this.parler(s.decorations.achetees.length >= C.decorations.length ? [C.boutique.complet] : [C.boutique.ouvrir]); await boutique(j, () => j.decor.poser?.(s.decorations.posees.map(d => d.id))); } if (i === 1) await this.parler([un(C.retours)]); }) });
    P.push({ x: L.scene[0], z: L.scene[1], r: 3.6, texte: 'Donner un concert', marque: '#ffd24a', haut: 3, quand: va(() => this.concert()) }); P.push({ x: L.duel[0], z: L.duel[1], r: 3.4, texte: s.tournoi.gagne ? 'Rejouer le tournoi' : 'Entrer dans le tournoi', marque: '#ff8a6a', haut: 3, quand: va(() => this.tournoi()) }); P.push({ x: L.sortie[0], z: L.sortie[1], r: 2.6, texte: 'Repartir sur les routes', marque: '#bfe4ff', haut: 2.6, quand: () => j.ouvrirCarte() });
    for (const id of Object.keys(s.echos)) { const a = this.presents.get(id); if (a) P.push({ x: a.g.position.x, z: a.g.position.z, r: 2.2, texte: `S’occuper de ${ECHOS[id].nom}`, haut: 2, quand: va(() => this.soigner(id)) }); }
    if (j.echos[0]) P.push({ get x() { return j.exp.p.x; }, get z() { return j.exp.p.z; }, r: 1, rang: 20, texte: 'S’occuper de tes Échos', quand: va(async () => { const i = await choisir('Avec qui veux-tu passer un moment ?', j.echos.map(a => ECHOS[a.id].nom), { son: j.son }); await this.soigner(j.echos[i].id); }) }); return P;
  }
  // élever un Écho : une petite phrase à lire ensemble. Une fois par matinée, après-midi et soirée.
  async soigner(id) {
    const j = this.j, s = this.s, k = `${s.concerts.donnes}|${Math.floor(j.jour * 3 + s.heure / 8)}`; this.soins ??= {}; const a = this.acteurDe(ECHOS[id].nom), e = S.sceneDeLien(s, id); if (e >= 0) { await this.parler(ECHOS[id].liens[e]); s.echos[id].scenes++; S.ecrire(s); return; }
    if (this.soins[id] === k) { a?.jouer('attaque'); toast(`${ECHOS[id].nom} a déjà bien répété. Reviens dans quelques heures, ou après un concert.`); return; }
    const N = Array.from({ length: 5 }, () => un(s.notes)), r = await phrase(j, N, { titre: `Répéter avec ${ECHOS[id].nom}`, texte: 'Lis la phrase sur la portée. Moins tu te trompes, plus le lien grandit.' }); if (r === null) return; this.soins[id] = k; a?.jouer('attaque'); if (a) j.effets.grains(a.g.position.clone().add(V(0, 1.4, 0)), 26, '#ffb0c8', { v: 1.4, haut: 1.6, g: 0, d: 1.2 }); j.son.effet('soin'); const p = r === 0 ? 8 : r < 3 ? 5 : 3; toast(`Lien avec ${ECHOS[id].nom} : +${p}`); await this.lien(id, p); S.ecrire(s);
  }
  async concert() {
    const s = this.s, j = this.j, C = CONSERVATOIRE.concerts, L = j.decor.lieux; if (!s.concerts.donnes) await this.parler(C.intro); const E = await choisirEchos(j); if (!E?.length) return;
    const ecart = [-2.4, 2.4, 0], [x, z] = L.scene, A = E.map(id => j.echos.find(a => a.id === id) ?? this.presents.get(id)), avant = A.map(a => a?.g.position.clone()); await j.voile(true); this.enScene = true; j.exp.placer(x, z + .6, 0); A.forEach((a, i) => { if (!a) return; const X = x + ecart[i], Z = z - (i === 2 ? 2 : .4); a.g.position.set(X, j.decor.sol(X, Z), Z); a.g.rotation.y = 0; }); j.figer = true; j.son.echos(E); j.son.mode('conservatoire'); j.son.couches(4); j.exp.montrer([x + 2.4, j.decor.sol(x, z) + 3.4, z + 10], [x, j.decor.sol(x, z) + 1.6, z], 1.2); await j.voile(false);
    const M = s.melodies.length ? REGIONS[un(s.melodies)].boss.melodie : REGIONS.sylvaria.echo.melodie; A.forEach(a => a?.jouer('attaque')); const r = await phrase(j, M, { titre: 'Ton solo', texte: 'Le public se tait. Joue cette mélodie avec tes Échos.', quitter: false }); j.lior.mine('chant', 4); for (let i = 0; i < 8; i++) { const a = [j.lior, ...A.filter(Boolean)][i % (1 + A.filter(Boolean).length)]; if (a !== j.lior) a.jouer('attaque'); j.effets.grains(a.g.position.clone().add(V(0, 1.6, 0)), 16, Object.values(COULEURS)[i % 7], { v: 2, haut: 2.6, g: -.6, d: 1.6 }); await attendre(330); }
    const q = concert(E.map(id => ({ id, ...s.echos[id] })), s.decorations.posees.length), or = Math.max(5, q.or - r * 3), score = Math.max(1, q.applaudissements - r * 4); s.concerts.donnes++; const rec = score > s.concerts.record; s.concerts.record = Math.max(s.concerts.record, score); S.gagnerOr(s, or); j.son.effet('victoire'); annoncer(q.titre, `${score} applaudissements${rec ? ', nouveau record' : ''}`); await attendre(1800); await dire(q.lignes, { son: j.son }); toast(`+${or} échos d’or`);
    await j.voile(true); j.figer = false; A.forEach((a, i) => a && a.g.position.copy(avant[i])); this.enScene = false; j.exp.placer(x, z + 4.5); j.majSon(); await j.voile(false); for (const id of E) await this.lien(id, 6); S.ecrire(s);
  }
  async tournoi() {
    const s = this.s, j = this.j, Q = CONSERVATOIRE.tournoi, c = j.decor.lieux.duel; if (!s.tournoi.battus.length) await this.parler(Q.accueil); let a = S.prochainAdversaire(s); if (!a) { const i = await choisir('Contre qui rejouer ?', [...Q.adversaires.map(x => x.nom), 'Personne'], { son: j.son }); a = Q.adversaires[i]; if (!a) return; }
    const k = Q.adversaires.indexOf(a), id = `sorcier${k}`; await this.faireVenir(id, c[0], c[1] - 3); j.exp.placer(c[0], c[1] + 2.4); await this.parler(a.avant); this.partir(id); const r = await this.combat({ centre: c, ennemis: a.equipe, rang: a.rang, rival: id, sansOr: true, retour: [c[0], c[1] + 2.4] }); await this.faireVenir(id, c[0], c[1] - 1.6); await this.parler(r ? a.victoire : a.defaite); if (r) { const etait = s.tournoi.gagne, or = S.battre(s, a.id); if (or) { j.son.effet('tresor'); toast(`${net(a.nom)} s’incline. +${or} échos d’or`); } if (s.tournoi.gagne && !etait) { annoncer(Q.nom, 'Tu remportes le tournoi'); await attendre(1500); await this.parler(Q.fin); } } this.partir(id); S.ecrire(s);
  }

  // ---- le final
  async entrerFinal() { const L = this.j.decor.lieux; this.vider(); this.j.decor.symphonie?.(0); await this.faireVenir('maestro', L.boss[0], L.boss[1] - 4.4); }
  pointsFinal() { const L = this.j.decor.lieux; return [{ x: L.boss[0], z: L.boss[1] + 1, r: 6.4, auto: true, marque: '#ffffff', haut: 8.6, quand: () => this.j.scenario(() => this.final()) }, { x: L.depart[0], z: L.depart[1] + 1, r: 1.8, texte: 'Redescendre', marque: '#bfe4ff', haut: 2.4, quand: () => this.j.ouvrirCarte() }]; }
  async final() {
    const s = this.s, j = this.j, B = FINAL.boss, c = j.decor.lieux.boss; await this.parler(B.avant); const ok = await this.combat({ centre: c, ennemis: ['maestro'], boss: true, rang: 8, duel: B.duel, retour: [c[0], c[1] + 12], avant: () => this.partir('maestro'), surPhase: async (n, a) => { await dire(B.phases[n - 2], { son: j.son }); if (n === 3) await this.symphonie(); } }); if (!ok) { await this.entrerFinal(); return; }
    await this.faireVenir('maestro', c[0], c[1] - 4.4); await this.parler(B.apres); const i = await choisir(B.choix.question, B.choix.options.map(o => o.texte), { son: j.son }), o = B.choix.options[i]; await this.parler(o.lignes); let note = 'Do';
    j.son.motif(grandeSymphonie(), .3); j.exp.montrer([4, j.decor.sol(0, 0) + 7, 14], [0, 3, -30], .5); j.decor.symphonie?.(7); await j.eveiller(1); await attendre(6000);
    if (o.id !== 'taire') { await this.parler(FINAL.derniereNote.invite); note = await this.derniereNote(); }
    const F = composerFin(o.id, note); if (!s.fins.includes(o.id)) s.fins.push(o.id); S.ecrire(s); await j.voile(true); await this.revoir(); await j.voile(false); annoncer(F.titre, 'Fin'); await attendre(2600); await this.parler(F.lignes); await this.generique(); s.lieu = 'region'; s.region = 'sylvaria'; S.ecrire(s); j.aller = { lieu: 'region', region: 'sylvaria' };
  }
  async revoir() { this.vider(); const m = await this.faireVenir('maestro', 0, this.j.decor.lieux.boss[1] - 2); m.jouer('repos'); this.j.exp.placer(0, this.j.decor.lieux.boss[1] + 4); }
  // les régions rejoignent l'orchestre : mélodies, choix, compagnons et instruments façonnent ce moment
  async symphonie() { const s = this.s, j = this.j; for (const [k, id] of ORDRE.entries()) { j.decor.symphonie?.(k + 1); j.son.motif(REGIONS[id].boss.melodie, .2); j.eveiller((k + 1) / 7 * .9); await attendre(420); } await dire(symphonie({ choix: s.choix, echos: s.equipe, instruments: s.instruments }), { son: j.son }); }
  derniereNote() { if (reglage.auto) return Promise.resolve('Do'); return new Promise(fin => { const n = poser(el('div.atelier', { role: 'dialog', 'aria-label': 'La huitième note' }, el('div.desc', {}, el('h3', {}, 'La huitième note')), el('div.clavier', {}, NOTES.map(x => el('button.touche', { style: { '--c': COULEURS[x] }, onclick: () => { this.j.son.note(x, { volume: .9, instrument: 'harpe' }); n.remove(); setTimeout(() => fin(x), 900); } }, x))))); }); }
  async generique() { this.j.exp.montrer([0, this.j.exp.p.y + 9, this.j.exp.p.z + 12], [0, this.j.exp.p.y + 9, this.j.exp.p.z - 40], .4); await dire(FINAL.generique, { son: this.j.son }); }
}
// les sept instruments légendaires, dorés, posés sur leur lumière
function relique(id) {
  const g = new T.Group, or = new T.MeshStandardMaterial({ color: 0xffcf5a, emissive: 0xff9a20, emissiveIntensity: .5, metalness: .5, roughness: .35 }), c = new T.MeshStandardMaterial({ color: { harpe_aube: 0xffe9c0, saxo_lune: 0xbfd4ff, medaillon_volcan: 0xff6a3a, orgue_corail: 0xff9ab0, oud_sables: 0xc97a40, theremin_neon: 0x6affe0, rosace_ombre: 0xa98be8 }[id], emissive: 0x402010, emissiveIntensity: .4 }), m = (geo, p = [0, 0, 0], r = [0, 0, 0], q = or) => { const o = new T.Mesh(geo, q); o.position.set(...p); o.rotation.set(...r); o.castShadow = true; g.add(o); return o; }, tub = (P, r) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => V(...p))), 36, r, 10);
  if (id === 'harpe_aube') { m(tub([[-.5, -.7, 0], [-.6, .3, 0], [-.2, .8, 0], [.3, .55, 0], [.6, .75, 0]], .07)); m(tub([[-.5, -.7, 0], [.1, -.2, 0], [.6, .75, 0]], .1), undefined, undefined, c); for (let i = 0; i < 7; i++) { const x = -.42 + i * .14; m(new T.CylinderGeometry(.008, .008, 1.1 - i * .13, 5), [x, .12 + i * .045, 0]); } }
  else if (id === 'saxo_lune') { m(tub([[.3, .9, 0], [0, .85, 0], [-.1, .4, 0], [-.1, -.4, 0], [.15, -.75, 0], [.45, -.5, 0], [.5, 0, 0]], .1)); m(new T.ConeGeometry(.3, .5, 24, 1, true), [.52, .15, 0], [PI, 0, 0], c); for (let i = 0; i < 5; i++) m(new T.CylinderGeometry(.06, .06, .05, 12), [-.1, .45 - i * .2, .11], [PI / 2, 0, 0], c); }
  else if (id === 'medaillon_volcan') { m(new T.TorusGeometry(.62, .09, 12, 40)); m(new T.CylinderGeometry(.56, .56, .08, 40), undefined, [PI / 2, 0, 0], c); m(new T.ConeGeometry(.3, .5, 5), [0, 0, .1], undefined); }
  else if (id === 'orgue_corail') for (let i = 0; i < 7; i++) { const h = .8 + .5 * sin(i / 6 * PI); m(new T.CylinderGeometry(.075, .06, h, 14), [-.54 + i * .18, h / 2 - .6, 0], undefined, i % 2 ? c : or); }
  else if (id === 'oud_sables') { const b = m(new T.SphereGeometry(.5, 24, 16), [0, -.3, 0], undefined, c); b.scale.set(1, 1.2, .55); m(new T.BoxGeometry(.14, .9, .08), [0, .55, 0]); m(new T.BoxGeometry(.13, .4, .07), [0, 1.05, -.14], [-1, 0, 0]); m(new T.TorusGeometry(.15, .03, 8, 24), [0, -.2, .28]); }
  else if (id === 'theremin_neon') { m(new T.BoxGeometry(1, .3, .4), [0, -.4, 0], undefined, c); m(new T.CylinderGeometry(.03, .03, 1.2, 8), [.38, .35, 0]); m(new T.TorusGeometry(.25, .03, 8, 24), [-.75, -.4, 0]); }
  else { m(new T.TorusGeometry(.6, .07, 10, 40)); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI; m(new T.TorusGeometry(.17, .03, 8, 20), [cos(a) * .36, sin(a) * .36, 0], undefined, i % 2 ? c : or); } m(new T.OctahedronGeometry(.13), undefined, undefined, c); }
  g.scale.setScalar(1.1); return g;
}
