// Le récit : chaque étape d'une région, le conservatoire, le final. Tout s'écrit comme une suite d'attentes.
import { T } from './formes.js';
import { el, poser, dire, choisir, annoncer, toast, net, attendre, ecouter, portee, COULEURS, ELEMENT, reglage } from './interface.js';
import { ORDRE, REGIONS, ECHOS, FINAL, CONSERVATOIRE, ELEMENTS, INTRO, EFFETS_CHOIX, PORTRAITS, NOTES, MELODIE_ORIANE, COMPOSITEURS, symphonie, composerFin, grandeSymphonie, concert } from './histoire.js';
import { INSTRUMENTS } from './combat.js';
import { PORTEE } from './lecture.js';
import { creerActeur } from './acteurs.js';
import { SceneCombat } from './scene_combat.js';
import { phrase, choisirEchos, boutique } from './ecrans.js';
import * as S from './sauvegarde.js';
const V = (x, y, z) => new T.Vector3(x, y, z), { sin, cos, PI, hypot, min, max } = Math, un = L => L[Math.floor(Math.random() * L.length)];
const HABITANT = { 'Madame Bécarre': 'becarre' }; ORDRE.forEach(id => REGIONS[id].pnj.forEach((p, i) => { HABITANT[p.nom] = `${id}${i}`; })); CONSERVATOIRE.tournoi.adversaires.forEach((a, i) => { HABITANT[a.nom] = `sorcier${i}`; });

const ANSELME = [2, 8];

const de = nom => /^[AEÉIOUY]/.test(nom) ? `d’${nom}` : `de ${nom}`;
export class Recit {
  constructor(j) { this.j = j; this.presents = new Map; this.surprises = new Set; this.visites = 0; }
  get s() { return this.j.s; } get R() { return REGIONS[this.s.region]; }
  // ---- acteurs du lieu
  async faireVenir(id, x, z, { vers, stade = 1, echelle } = {}) { const j = this.j, a = await creerActeur(id, { stade }), v = vers ?? [j.exp.p.x, j.exp.p.z]; a.g.position.set(x, j.decor.sol(x, z), z); a.g.rotation.y = Math.atan2(v[0] - x, v[1] - z); if (echelle) { a.g.scale.setScalar(echelle); a.haut *= echelle; } j.scene.add(a.g); this.presents.set(id, a); return a; }
  partir(id) { const a = this.presents.get(id); if (a) { a.liberer(); this.presents.delete(id); } }
  vider() { for (const id of [...this.presents.keys()]) this.partir(id); if (this.objet) { this.objet.removeFromParent(); this.objet = null; } }
  maj(dt, t) { for (const a of this.presents.values()) a.maj(dt, t); if (this.objet) { this.objet.rotation.y = t * .8; this.objet.position.y = this.objet.userData.y + sin(t * 1.6) * .12; } }
  acteurDe(nom) { const j = this.j; if (nom === 'Lior') return j.lior; const id = PORTRAITS[nom] ?? HABITANT[nom]; return j.echos.find(a => a.id === id) ?? this.presents.get(id); }
  // ---- parler, caméra comprise
  async parler(lignes, { fige = false, surLigne, vue, avec } = {}) {
    if (!lignes?.length) return; const j = this.j, e = j.exp; let dernier;
    await dire(lignes, { son: j.son, surLigne: (qui, texte, plus) => {
      const a = this.acteurDe(qui); surLigne?.(plus ?? {}, a); if (fige) return; if (vue?.(plus?.lior ? j.lior : a)) return; if (plus?.lior) { e.cadrer(j.lior, e.p.clone().add(V(sin(e.cap), 0, cos(e.cap)))); return this.serrer(.3); } if (!a) { if (!dernier) { const c = [...this.presents.entries()].filter(([k, q]) => !/^(sylvaria|jazzara|volkaris|nereide|solmara|neonys|noctaria)\d$/.test(k) && q.g.position.distanceTo(e.p) < 12).sort((p, q) => p[1].g.position.distanceTo(e.p) - q[1].g.position.distanceTo(e.p))[0]?.[1]; if (c) { e.capVers = c.g.position; e.cadrer(c, e.p); } else e.libre(); } return; }
      if (a === j.lior) { const suivant = lignes.map(l => this.acteurDe(l[0])).find(q => q && q !== a), c = dernier && dernier !== a ? dernier : avec ?? suivant ?? [...this.presents.values()].sort((p, q) => p.g.position.distanceTo(e.p) - q.g.position.distanceTo(e.p))[0] ?? j.echos[0]; if (c && c.g.position.distanceTo(e.p) < 12) { e.capVers = c.g.position; e.cadrer(a, c.g.position); } else e.cadrer(a, e.p.clone().add(V(sin(e.cap), 0, cos(e.cap)))); j.lior.mine(plus?.mine ?? (plus?.notes ? 'chant' : /\?/.test(texte) ? 'surprise' : /!/.test(texte) ? 'joie' : 'calme'), 2.8); this.serrer(.2); }
      else { e.capVers = a.g.position; if (j.echos.includes(a) && e.tenu?.a !== a) e.tenir(a); e.cadrer(a, e.p); dernier = a; this.serrer(plus?.pres ? .4 : a.haut < 3.6 ? .2 : 0); if (plus?.notes && ECHOS[a.id]) a.jouer('attaque'); }
    } });
    e.capVers = null; e.libre();
  }
  // resserre le cadre autour du visage, sans le déplacer à l'image
  serrer(k) {
    const e = this.j.exp, P = e.plan, a = P?.sujet; if (!a) return; const H = (e.tenu?.a === a ? e.tenu.p : a.g.position).clone().add(V(0, a.haut * .8, 0)); if (k) { P.p.lerp(H, k); P.v.lerp(H, k); }
    // une maison entre la caméra et le visage ? on filme de l'autre côté, sinon de plus près
    const libre = p => { let u = 0; for (let i = 1; i <= 8; i++) { if (this.mur(H.x + (p.x - H.x) * i / 8, H.z + (p.z - H.z) * i / 8)) break; u = i / 8; } return u; }, u = libre(P.p); if (u === 1) return;
    const vers = a === this.j.lior ? e.capVers : e.p, d = vers ? V(vers.x - H.x, 0, vers.z - H.z).normalize() : V(sin(a.g.rotation.y), 0, cos(a.g.rotation.y)), q = P.p.clone().sub(H), l = q.x * d.x + q.z * d.z, autre = V(H.x + 2 * l * d.x - q.x, P.p.y, H.z + 2 * l * d.z - q.z), w = libre(autre);
    if (w > u) P.p.copy(autre); const r = max(u, w); if (r < 1) { const m = 1 - max(.4, r - .06); P.p.lerp(H, m); P.v.lerp(H, m); }
  }
  // portrait pris depuis l'entrée du lieu : ce qui pend au-dessus du chemin reste derrière
  portrait(a, vers) {
    const e = this.j.exp, p = a.g.position, debout = innerWidth < innerHeight, r = debout ? 6.6 : 5.2, h = a.haut; if (a === this.j.lior) { e.capVers = vers ? vers.g.position.clone().lerp(V(p.x, 0, p.z + 6), .4) : V(p.x + 1, 0, p.z + 6); a.mine(vers ? 'surprise' : 'calme', 2.6); }
    e.montrer([p.x + (vers ? -1.6 : 1.2), p.y + h * .8, p.z + r], [p.x, p.y + h * (debout ? .42 : .5), p.z], 3.4); e.plan.sujet = a; return true;
  }
  // même mesure que la caméra d'exploration : un vrai obstacle, pas une rive ni le bord du monde
  mur(x, z) { if (Math.abs(x) > 12.8 || z > 16.8 || z < -56) return false; const D = this.j.decor, e = r => { const [a, b] = D.bouger(x, z, r); return hypot(a - x, b - z); }, d = e(.8); return d > .9 && d - e(-.2) > .85; }
  // ---- récompenses
  async gains(G) {
    const j = this.j;
    for (const g of G) {
      if (g.type === 'notes') { j.son.effet('note_gagnee'); annoncer(g.notes.length > 1 ? 'Nouvelles notes' : 'Nouvelle note', g.notes.join(', ')); await attendre(1500); for (const n of g.notes) await phrase(j, [n], { titre: `${n}, ${ELEMENT[ELEMENTS[n]][0].toLowerCase()}`, texte: `Cette note s’écrit ${PORTEE[n].ou}. Joue-la pour la garder.`, quitter: false }); }
      else if (g.type === 'instrument') { j.son.effet('tresor'); const q = INSTRUMENTS[g.id]; annoncer(q.nom, 'Instrument légendaire'); toast(net(q.effet)); await attendre(1800); }
      else if (g.type === 'melodie') { annoncer('Mélodie recueillie', this.R.nom); j.son.motif(g.notes, .4); await attendre(2400); }
      else if (g.type === 'echo') { j.son.effet('lien'); annoncer(ECHOS[g.id].nom, `${ECHOS[g.id].instrument} · ${ECHOS[g.id].pouvoir}`); await attendre(1800); }
    }
  }
  async lien(id, n) { const j = this.j, r = S.gagnerLien(this.s, id, n); if (!r.stade) return; await j.majEquipe(true); const a = j.echos.find(x => x.id === id); if (a) { j.effets.onde(a.g.position.clone().add(V(0, .1, 0)), '#ffe07a', 4, 1); j.effets.grains(a.g.position.clone().add(V(0, 1, 0)), 70, '#ffe9a0', { v: 4, haut: 2, g: 0, d: 1.4 }); } j.son.effet('lien'); annoncer(`${ECHOS[id].nom} évolue`, `Stade ${r.stade}`); await attendre(1300); await this.parler(ECHOS[id].evolutions[r.stade - 2]); }
  tendresse(id) { const j = this.j, a = this.acteurDe(ECHOS[id].nom); if (a) { a.jouer('attaque'); j.effets.grains(a.g.position.clone().add(V(0, 1.4, 0)), 26, '#ffb0c8', { v: 1.4, haut: 1.6, g: 0, d: 1.2 }); } j.lior.mine('rire', 2); j.son.effet('soin'); }
  // ---- combattre. Renvoie vrai si c'est gagné
  async combat(o) {
    const j = this.j, s = this.s; j.exp.fermer(); j.but(null); await j.majEquipe(); const c = new SceneCombat(j, { bonus: S.bonus(s), rang: S.rang(s.region), surSort: n => S.decouvrir(s, n), ...o }); j.combat = c; let r;
    try { r = await c.jouer(); } finally { await j.voile(true); c.liberer(); j.combat = null; }
    if (r === 'victoire') s.defaites = 0; else s.defaites++; j.son.mode(j.modeCalme()); const ou = (r === 'victoire' && o.gagne) || o.retour; j.exp.placer(ou?.[0] ?? o.centre[0], ou?.[1] ?? o.centre[1] + 3.6); S.ecrire(s); if (r === 'victoire') await o.apres?.(); await j.voile(false);
    if (r === 'victoire') { const or = (o.boss ? 60 : 12) + 6 * (o.rang ?? S.rang(s.region)); if (!o.sansOr) { S.gagnerOr(s, or); j.son.effet('or'); toast(`+${or} échos d’or`); } for (const id of [...s.equipe]) await this.lien(id, o.boss ? 10 : 4); return true; }
    toast(s.defaites > 1 ? 'Tes Échos te soutiennent : tu seras plus fort au prochain essai.' : 'Personne n’abandonne une chanson à la première fausse note.'); return false;
  }
  // ---- une région
  async entrerRegion() {
    const s = this.s, j = this.j, id = s.region, R = this.R, L = j.decor.lieux; this.vider(); await Promise.all(R.pnj.map((p, i) => this.faireVenir(`${id}${i}`, ...L.pnj[i], { vers: [0, L.pnj[i][1] + 3] }))); if (this.anselme()) await this.faireVenir('maestro', ...ANSELME, { vers: [0, ANSELME[1] + 4], echelle: .5 }).then(a => a.phase(3)); await this.preparer();
  }
  // après la fin partagée, Anselme vit à Pré-aux-Cordes
  anselme() { const s = this.s; return s.region === 'sylvaria' && S.terminee(s, 'sylvaria') && s.fins.includes('terminer'); }
  // met en place ce que la prochaine étape demande
  async preparer() {
    const s = this.s, id = s.region, R = this.R, L = this.j.decor.lieux, e = S.etape(s, id), garder = new Set([`${id}0`, `${id}1`, this.anselme() && 'maestro']); let vus = [];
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
    R.pnj.forEach((p, i) => P.push({ x: L.pnj[i][0], z: L.pnj[i][1], r: 2.8, texte: `Parler à ${p.nom}`, marque: !s.regions[id].pnj[i] && '#fff6e0', haut: 3.1, quand: va(async () => { await this.parler(S.terminee(s, id) ? [...p.apres, ...(p.selon?.[s.choix[id]] ?? [])] : p.lignes); if (!s.regions[id].pnj[i]) { s.regions[id].pnj[i] = true; S.gagnerOr(s, 10); toast('+10 échos d’or'); } }) }));
    if (this.anselme()) P.push({ x: ANSELME[0], z: ANSELME[1], r: 3.2, texte: 'Parler à Anselme', marque: '#fff6e0', haut: 3.8, quand: va(() => this.parler(FINAL.anselme[this.visites++ % FINAL.anselme.length])) });
    if (e?.startsWith('zone')) { const k = +e.slice(4), [x, z] = L.zones[k]; P.push({ x, z: z - 1, r: 5.2, auto: true, marque: true, haut: 3.6, quand: va(() => this.zone(k)) }); }
    if (e === 'echo') P.push({ x: L.echo[0], z: L.echo[1], r: 3.4, texte: 'Approcher sans bruit', marque: true, haut: 3, quand: va(() => this.echo()) });
    if (e === 'enigme') P.push({ x: L.enigme[0], z: L.enigme[1], r: 3.4, texte: R.enigme.titre, marque: true, haut: 3, quand: va(() => this.enigme()) });
    if (e === 'instrument') P.push({ x: L.instrument[0], z: L.instrument[1], r: 3.4, texte: 'Prendre l’instrument', marque: true, haut: 4, quand: va(() => this.instrument()) });
    if (e === 'boss') P.push({ x: L.boss[0], z: L.boss[1] + .5, r: 6, auto: true, marque: '#ff8a6a', haut: 8.4, quand: va(() => this.boss()) });
    if (e === 'reveil') P.push({ x: j.exp.p.x, z: j.exp.p.z, r: 9, auto: true, quand: va(() => this.reveil()) });
    if (!e) { L.zones.forEach(([x, z], k) => P.push({ x, z: z - 1.5, r: 2.4, texte: 'Jouer un duel amical', marque: '#bfe4ff', haut: 2.4, quand: va(() => this.duelAmical(k)) })); P.push({ x: L.depart[0], z: L.depart[1], r: 2, texte: 'Ouvrir la carte du monde', marque: '#ffd24a', haut: 2.4, quand: () => j.ouvrirCarte() }); }
    if (this.rareVisible()) P.push({ x: L.echo[0], z: L.echo[1], r: 3.4, texte: `Rejoindre ${ECHOS[R.echo.id].nom}`, marque: '#d8b8ff', haut: 3, quand: va(() => this.rare()) });
    const parle = s.equipe.find(x => S.sceneDeLien(s, x) >= 0); if (parle) P.push({ get x() { return j.exp.p.x; }, get z() { return j.exp.p.z; }, r: 1, rang: 20, texte: `Écouter ${ECHOS[parle].nom}`, quand: va(async () => { const k = S.sceneDeLien(s, parle); if (k < 0) return; await this.parler(ECHOS[parle].liens[k]); s.echos[parle].scenes++; this.tendresse(parle); }) });
    return P;
  }
  rareVisible() { const s = this.s, id = s.region, q = this.R.echo.rare, [a, b] = q.heure, h = s.heure; return s.lieu === 'region' && s.echos[this.R.echo.id] && !s.regions[id].rare && this.j.meteo.nom === q.temps && (a < b ? h >= a && h < b : h >= a || h < b); }
  but() {
    const s = this.s, id = s.region, R = this.R, e = S.etape(s, id); if (!e) { const n = S.regionConseillee(s); return s.fins.length ? [`${R.nom} chante`, 'Le monde est à toi. Flâne, joue, écoute.'] : S.finalOuvert(s) ? ['La Salle du Premier Accord', 'Ouvre la carte : tout le monde t’attend.'] : [`${R.nom} chante`, `Ouvre la carte et rejoins ${REGIONS[n].nom}.`]; }
    return { arrivee: [R.nom, 'Avance sur le chemin.'], zone0: [R.nom, 'Suis le chemin.'], echo: ['Quelqu’un se cache', 'Trouve l’Écho, à l’écart du chemin.'], zone1: [R.nom, 'Continue vers le fond.'], enigme: [R.enigme.titre, 'Résous l’énigme musicale.'], zone2: [R.nom, 'Franchis le dernier passage.'], instrument: ['Instrument légendaire', 'Quelque chose brille à l’écart.'], boss: ['Le gardien de la mélodie', 'Avance jusqu’au fond.'], reveil: [R.nom, ''] }[e];
  }
  fait(f) { const G = S.avancer(this.s, this.s.region, f); S.ecrire(this.s); return G; }
  async arrivee() { await this.parler([...this.R.arrivee, ...Object.values(this.s.choix).flatMap(c => this.R.souvenirs?.[c] ?? [])], { vue: a => { if (this.s.region !== 'sylvaria') return false; const e = this.j.exp; if (a === this.j.lior) return this.portrait(a); e.capVers = V(e.p.x, 0, e.p.z - 6); return false; } }); this.fait('arrivee'); }
  async zone(k) {
    const R = this.R, Z = R.zones[k], c = this.j.decor.lieux.zones[k]; await this.parler(Z.avant); const vus = [...this.presents.keys()].filter(x => x.includes('#')); if (!await this.combat({ centre: c, ennemis: Z.ennemis, retour: [c[0], c[1] + 7.6], avant: () => vus.forEach(x => this.partir(x)) })) return;
    vus.forEach(x => this.partir(x)); await this.parler(Z.apres); await this.gains(this.fait(`zone${k}`)); await this.j.eveiller();
  }
  async echo() {
    const R = this.R, j = this.j, a = this.presents.get(R.echo.id); await this.parler(R.echo.rencontre);
    const n = await phrase(j, R.echo.melodie, { titre: `La mélodie ${de(ECHOS[R.echo.id].nom)}`, texte: 'Rejoue-la telle quelle, sans te presser.', dispo: NOTES.filter(x => this.s.notes.includes(x) || R.echo.melodie.includes(x)) }); if (n === null) return;
    a.jouer('attaque'); j.lior.jouer('attaque'); for (const x of R.echo.melodie) j.effets.note(j.lior.g.position.clone().add(V(0, 1.7, 0)), a.g.position.clone().add(V(0, 1.2, 0)), COULEURS[x], .8); await attendre(900); const p = a.g.position.clone(); const G = this.fait('echo'); this.partir(R.echo.id); await j.majEquipe(); const b = j.echos.find(x => x.id === R.echo.id); if (b) b.g.position.copy(p); await this.gains(G); await this.parler(R.echo.rejoint); if (!b) toast(`${ECHOS[R.echo.id].nom} t’attend dans ton sac de voyage, onglet Équipe.`);
  }
  async enigme() { const q = this.R.enigme, r = await phrase(this.j, q.solution, { titre: q.titre, texte: q.texte, cachee: true, indices: q.indices, dispo: NOTES.filter(x => this.s.notes.includes(x) || q.solution.includes(x)) }); if (r === null) return; this.j.son.effet('porte'); const [x, z] = this.j.decor.lieux.enigme, p = V(x, this.j.decor.sol(x, z) + .3, z); this.j.effets.onde(p, '#ffe07a', 6, 1.2); this.j.effets.grains(p, 90, '#ffe9a0', { v: 3, haut: 3, g: 0, d: 1.8 }); await attendre(900); await this.parler(q.reussite); this.fait('enigme'); S.gagnerOr(this.s, 40); toast('+40 échos d’or'); for (const id of [...this.s.equipe]) await this.lien(id, 4); }
  async instrument() { const o = this.objet; if (o) { this.j.effets.grains(o.position.clone(), 80, '#ffe07a', { v: 3, g: 0, d: 1.4 }); o.removeFromParent(); this.objet = null; } this.j.lior.mine('joie', 3); await this.parler(this.R.instrument.lignes); await this.gains(this.fait('instrument')); }
  async boss() {
    const s = this.s, j = this.j, B = this.R.boss, c = j.decor.lieux.boss; await this.parler(B.avant);
    const ok = await this.combat({ centre: c, ennemis: [B.id], boss: true, duel: B.duel, retour: [c[0], c[1] + 10], gagne: [c[0], c[1] + 4.5], surPhase: (n, a) => this.phaseBoss(B, n, a), avant: () => this.partir(B.id), apres: async () => (await this.faireVenir(B.id, c[0], c[1] - 4.4)).phase(1) });
    if (!ok) return; await this.parler(B.apres); const i = await choisir(B.choix.question, B.choix.options.map(o => o.texte), { son: j.son }), o = S.choisir(s, s.region, B.choix.options[i].id) ?? B.choix.options[i]; toast(EFFETS_CHOIX[o.effet].texte); await this.parler(o.lignes); await this.gains(this.fait('boss'));
  }
  async phaseBoss(B, n, a) { const L = B.phases[n - 2]; if (!L?.length) return; await dire(L, { son: this.j.son }); }
  async reveil() {
    const j = this.j, R = this.R, id = this.s.region; await this.parler(R.reveil); const p = j.exp.p; j.but(null); j.exp.montrer([p.x + 3, p.y + 8, p.z + 13], [0, p.y + 5, p.z - 22], .9); j.son.effet('eveil'); await j.eveiller(1); j.lior.mine('chant', 4); annoncer(R.nom, 'La musique est revenue'); j.son.motif(R.boss.melodie, .42); await attendre(3600); this.fait('reveil'); j.exp.libre();
    if (id === 'sylvaria') { toast('Le conservatoire de Pré-aux-Cordes ouvre ses portes : regarde la carte.'); } const n = S.regionConseillee(this.s); if (S.finalOuvert(this.s)) toast('Au-dessus des nuages, une salle blanche vient d’apparaître sur la carte.'); else toast(`Un nouveau chemin mène à <b>${REGIONS[n].nom}</b>.`);
  }
  async duelAmical(k) { const Z = this.R.zones[k], c = this.j.decor.lieux.zones[k]; await this.combat({ centre: c, ennemis: Z.ennemis, retour: [c[0], c[1] + 4] }); }
  async rare() { const R = this.R, s = this.s, L = this.j.decor.lieux.echo; const deja = this.j.echos.some(a => a.id === R.echo.id); if (!deja) await this.faireVenir(R.echo.id, ...L, { stade: s.echos[R.echo.id].stade }); await this.parler(R.echo.rare.lignes); if (!deja) this.partir(R.echo.id); s.regions[s.region].rare = true; await this.lien(R.echo.id, 25); toast(`Le lien avec ${ECHOS[R.echo.id].nom} grandit.`); S.ecrire(s); }
  // ---- introduction
  async intro() {
    const j = this.j, e = j.exp; let n = 0, fini = false;
    e.placer(1, 17.5, 0); // devant la guirlande du village : elle reste derrière tout le monde
    const P = [[[9, 7, 9], [-3, 4, -18]], [[-6, 4, 2], [2, 4, -30]], [[3, 3.2, 20], [0, 2, 12]], [[5, 5, 21], [0, 2.4, 6]]];
    const passer = poser(el('button.b', { style: { position: 'absolute', right: 'calc(14px + var(--hd))', top: 'calc(14px + var(--hh))', 'z-index': 3 }, onclick: () => { fini = true; const d = document.querySelector('.dial'); d?.click(); d?.click(); } }, 'Passer'));
    e.montrer([4, 5.5, 15], [0, 3.4, -10], .5);
    const venir = (id, x, z, o) => this.faireVenir(id, x, z, o).then(a => { if (fini) this.partir(id); return a; }), monde = Promise.all([venir('sylvaria0', -1.1, 16, { vers: [1.4, 20] }), venir('sylvaria1', 2.7, 15.9, { vers: [2.2, 23] })]);
    const ombre = monde.then(() => fini || venir('maestro', -.4, 9, { vers: [.6, 20], echelle: 1.1 })).then(a => { if (a.g) { a.g.visible = false; } return a; });
    for (const l of INTRO) {
      if (fini) break; const [qui, , plus] = l; if (qui === 'Mamie Bourdon' && n < 5) await monde; if (/ombre/.test(l[1])) await ombre;
      const m = this.presents.get('maestro'); await this.parler([l], { surLigne: () => {
        if (plus?.silence) { j.son.mode('silence'); j.but_vie = 0; j.lior.mine('surprise', 4); }
        if (m) m.g.visible = /ombre/.test(l[1]) || qui === 'Le Maestro';
      }, avec: this.presents.get('sylvaria0'), vue: a => { if (a && a !== m) this.portrait(a, qui === 'Lior' && this.presents.get('sylvaria0')); else if (a || /ombre/.test(l[1])) { e.capVers = m?.g.position; e.montrer([2.4, 2.9, 23.6], [.2, 3.5, 12], a ? 6 : 3); } else { const [p, v] = P[n++ % P.length]; e.montrer(p, v, .6); } return true; } });
    }
    fini = true; passer.remove(); await Promise.all([monde, ombre]); e.libre(); this.vider(); this.s.commencee = true; S.ecrire(this.s);
  }

  // ---- le conservatoire
  async entrerConservatoire() {
    const s = this.s, j = this.j, L = j.decor.lieux; this.vider(); j.decor.poser?.(s.decorations.posees.map(d => d.id)); await this.faireVenir('becarre', ...L.directrice, { vers: L.depart }); const R = Object.keys(s.echos).filter(id => !s.equipe.includes(id)); await Promise.all(R.map((id, i) => L.echos[i] && this.faireVenir(id, ...L.echos[i], { stade: s.echos[id].stade, vers: L.depart })));
  }
  pointsConservatoire() {
    const s = this.s, j = this.j, L = j.decor.lieux, va = f => () => j.scenario(f), P = [], C = CONSERVATOIRE;
    P.push({ x: L.directrice[0], z: L.directrice[1], r: 3, texte: 'Parler à Madame Bécarre', marque: '#fff6e0', haut: 3, quand: va(async () => { const i = await choisir('Que veux-tu faire ?', ['Voir le catalogue', 'Bavarder', 'À plus tard'], { son: j.son }); if (i === 0) { await this.parler(s.decorations.achetees.length >= C.decorations.length ? [C.boutique.complet] : [C.boutique.ouvrir]); await boutique(j, () => j.decor.poser?.(s.decorations.posees.map(d => d.id))); } if (i === 1) await this.bavarder(); }) });
    P.push({ x: L.scene[0], z: L.scene[1], r: 3.6, texte: 'Donner un concert', marque: '#ffd24a', haut: 3, quand: va(() => this.concert()) }); P.push({ x: L.duel[0], z: L.duel[1], r: 3.4, texte: s.tournoi.gagne ? 'Rejouer le tournoi' : 'Entrer dans le tournoi', marque: '#ff8a6a', haut: 3, quand: va(() => this.tournoi()) }); P.push({ x: L.sortie[0], z: L.sortie[1], r: 2.6, texte: 'Repartir sur les routes', marque: '#bfe4ff', haut: 2.6, quand: () => j.ouvrirCarte() });
    for (const id of Object.keys(s.echos)) { const a = this.presents.get(id); if (a) P.push({ x: a.g.position.x, z: a.g.position.z, r: 2.2, texte: `S’occuper ${de(ECHOS[id].nom)}`, haut: 2, quand: va(() => this.soigner(id)) }); }
    if (j.echos[0]) P.push({ get x() { return j.exp.p.x; }, get z() { return j.exp.p.z; }, r: 1, rang: 20, texte: 'S’occuper de tes Échos', quand: va(async () => { const i = await choisir('Avec qui veux-tu passer un moment ?', j.echos.map(a => ECHOS[a.id].nom), { son: j.son }); await this.soigner(j.echos[i].id); }) }); return P;
  }
  // bavarder : d'abord une scène entre deux Échos qu'on n'a pas encore surprise, sinon une ligne de Madame Bécarre
  async bavarder() {
    const s = this.s, C = CONSERVATOIRE, q = C.scenes.find(x => !this.surprises.has(x) && x.echos.every(id => s.echos[id] && this.acteurDe(ECHOS[id].nom)));
    if (!q) return this.parler([un([...C.retours, ...s.fins.map(f => C.apresFin[f])])]);
    this.surprises.add(q); await this.parler(q.lignes); this.j.lior.mine('rire', 3); this.j.son.effet('soin'); toast(`${q.echos.map(id => ECHOS[id].nom).join(' et ')} s’entendent de mieux en mieux.`); for (const id of q.echos) await this.lien(id, 3); S.ecrire(s);
  }
  // élever un Écho : une petite phrase à lire ensemble. Une fois par matinée, après-midi et soirée.
  async soigner(id) {
    const j = this.j, s = this.s, k = `${s.concerts.donnes}|${Math.floor(j.jour * 3 + s.heure / 8)}`; this.soins ??= {}; const a = this.acteurDe(ECHOS[id].nom), e = S.sceneDeLien(s, id); if (e >= 0) { await this.parler(ECHOS[id].liens[e]); s.echos[id].scenes++; this.tendresse(id); S.ecrire(s); return; }
    if (this.soins[id] === k) { a?.jouer('attaque'); toast(`${ECHOS[id].nom} a déjà bien répété. Reviens dans quelques heures, ou après un concert.`); return; }
    const N = Array.from({ length: 5 }, () => un(s.notes)), r = await phrase(j, N, { titre: `Répéter avec ${ECHOS[id].nom}`, texte: 'Lis la phrase sur la portée. Moins tu te trompes, plus le lien grandit.' }); if (r === null) return; this.soins[id] = k; a?.jouer('attaque'); if (a) j.effets.grains(a.g.position.clone().add(V(0, 1.4, 0)), 26, '#ffb0c8', { v: 1.4, haut: 1.6, g: 0, d: 1.2 }); j.son.effet('soin'); const p = r === 0 ? 8 : r < 3 ? 5 : 3; toast(`Lien avec ${ECHOS[id].nom} : +${p}`); await this.lien(id, p); S.ecrire(s);
  }
  async concert() {
    const s = this.s, j = this.j, C = CONSERVATOIRE.concerts, L = j.decor.lieux; if (!s.concerts.donnes) await this.parler(C.intro); const E = await choisirEchos(j); if (!E?.length) return;
    const ecart = [-2.4, 2.4, 0], [x, z] = L.scene, A = E.map(id => j.echos.find(a => a.id === id) ?? this.presents.get(id)), avant = A.map(a => a?.g.position.clone()); await j.voile(true); this.enScene = true; j.exp.placer(x, z + .6, 0); A.forEach((a, i) => { if (!a) return; const X = x + ecart[i], Z = z - (i === 2 ? 2 : .4); a.g.position.set(X, j.decor.sol(X, Z), Z); a.g.rotation.y = 0; }); j.figer = true; j.son.echos(E); j.son.mode('conservatoire'); j.son.couches(4); j.exp.montrer([x + 2.4, j.decor.sol(x, z) + 3.4, z + 10], [x, j.decor.sol(x, z) - .5, z], 1.2); await j.voile(false);
    const M = s.melodies.length ? REGIONS[un(s.melodies)].boss.melodie : REGIONS.sylvaria.echo.melodie; A.forEach(a => a?.jouer('attaque')); const r = await phrase(j, M, { titre: 'Ton solo', texte: 'Le public se tait. Joue cette mélodie avec tes Échos.', quitter: false }); j.lior.mine('chant', 4); for (let i = 0; i < 8; i++) { const a = [j.lior, ...A.filter(Boolean)][i % (1 + A.filter(Boolean).length)]; if (a !== j.lior) a.jouer('attaque'); j.effets.grains(a.g.position.clone().add(V(0, 1.6, 0)), 16, Object.values(COULEURS)[i % 7], { v: 2, haut: 2.6, g: -.6, d: 1.6 }); await attendre(330); }
    const q = concert(E.map(id => ({ id, ...s.echos[id] })), s.decorations.posees.length), or = Math.max(5, q.or - r * 3), score = Math.max(1, q.applaudissements - r * 4); s.concerts.donnes++; const rec = score > s.concerts.record; s.concerts.record = Math.max(s.concerts.record, score); S.gagnerOr(s, or); j.son.effet('victoire'); annoncer(q.titre, `${score} applaudissements${rec ? ', nouveau record' : ''}`); await attendre(1800); await dire(q.lignes, { son: j.son }); toast(`+${or} échos d’or`);
    await j.voile(true); j.figer = false; A.forEach((a, i) => a && a.g.position.copy(avant[i])); this.enScene = false; j.exp.placer(x, z + 4.5); j.majSon(); await j.voile(false); for (const id of E) await this.lien(id, 6); S.ecrire(s);
  }
  async tournoi() {
    const s = this.s, j = this.j, Q = CONSERVATOIRE.tournoi, c = j.decor.lieux.duel; if (!s.tournoi.battus.length) await this.parler(Q.accueil); let a = S.prochainAdversaire(s); if (!a) { const i = await choisir('Contre qui rejouer ?', [...Q.adversaires.map(x => x.nom), 'Personne'], { son: j.son }); a = Q.adversaires[i]; if (!a) return; }
    const k = Q.adversaires.indexOf(a), id = `sorcier${k}`; await this.faireVenir(id, c[0], c[1] - 3); j.exp.placer(c[0], c[1] + 2.4); await this.parler(a.avant); this.partir(id); const r = await this.combat({ centre: c, ennemis: a.equipe, rang: a.rang, rival: id, sansOr: true, retour: [c[0], c[1] + 2.4] }); await this.faireVenir(id, c[0], c[1] - 1.6); j.lior.mine(r ? 'rire' : 'peine', 3); await this.parler(r ? a.victoire : a.defaite); if (r) { const etait = s.tournoi.gagne, or = S.battre(s, a.id); if (or) { j.son.effet('tresor'); toast(`${net(a.nom)} s’incline. +${or} échos d’or`); } if (s.tournoi.gagne && !etait) { annoncer(Q.nom, 'Tu remportes le tournoi'); await attendre(1500); await this.parler(Q.fin); } } this.partir(id); S.ecrire(s);
  }

  // ---- le final
  async entrerFinal() { const L = this.j.decor.lieux; this.vider(); this.j.decor.symphonie?.(0); await this.faireVenir('maestro', L.boss[0], L.boss[1] - 4.4); }
  pointsFinal() { const L = this.j.decor.lieux; return [{ x: L.boss[0], z: L.boss[1] + 1, r: 6.4, auto: true, marque: '#ffffff', haut: 8.6, quand: () => this.j.scenario(() => this.final()) }, { x: L.depart[0], z: L.depart[1] + 1, r: 1.8, texte: 'Redescendre', marque: '#bfe4ff', haut: 2.4, quand: () => this.j.ouvrirCarte() }]; }
  async final() {
    const s = this.s, j = this.j, e = j.exp, B = FINAL.boss, c = j.decor.lieux.boss; let m;
    await this.parler(B.avant);
    const ok = await this.combat({ centre: c, ennemis: ['maestro'], boss: true, rang: 8, duel: B.duel, retour: [c[0], c[1] + 12], gagne: [c[0], c[1] + 3.6], avant: () => this.partir('maestro'),
      surPhase: async (n, a) => { await dire(B.phases[n - 2], { son: j.son }); if (n === 3) await this.symphonie(); },
      apres: async () => { m = await this.faireVenir('maestro', c[0], c[1] - 2.4); m.phase(3); m.jouer('vaincu'); m.haut *= .74; } }); // à visage découvert, assis
    if (!ok) { await this.entrerFinal(); return; }
    await this.parler(B.apres); const i = await choisir(B.choix.question, B.choix.options.map(o => o.texte), { son: j.son }), o = B.choix.options[i], partage = o.id === 'terminer'; await this.parler(o.lignes); let note = 'Do';
    j.son.motif(grandeSymphonie(), .3); e.montrer([4, j.decor.sol(0, 0) + 7, 8], [0, 4, -30], .6); j.decor.symphonie?.(7); await j.eveiller(1); await attendre(3600);
    if (partage) { m.jouer('repos'); j.lior.jouer('charge'); await this.parler(FINAL.derniereNote.invite); note = await this.derniereNote(); }
    const F = composerFin(o.id, note), tete = a => a.g.position.clone().add(V(0, a.haut * .8, 0));
    await this.parler(F.lignes, { surLigne: p => {
      if (p.coup) { j.lior.jouer('attaque'); j.lior.mine('chant', 3); j.son.motif(partage ? [...MELODIE_ORIANE, note] : [], .36); j.effets.onde(j.lior.g.position.clone().add(V(0, .2, 0)), partage ? COULEURS[note] : '#ffffff', 14, 2); j.effets.grains(tete(j.lior), 90, partage ? COULEURS[note] : '#ffffff', { v: 3, haut: 2, g: 0, d: 2 }); }
      if (p.silence) j.son.mode('silence');
      if (p.efface) { j.effets.grains(tete(m), 140, '#fff6e0', { v: 1.6, haut: 3, g: -.4, d: 2.6, r: 1.4 }); setTimeout(() => { if (this.presents.get('maestro') === m) this.partir('maestro'); }, 500 * reglage.pas); }
      if (p.pupitre) { const [x, z] = j.decor.lieux.pupitres[7]; setTimeout(() => e.montrer([x * .55, 3.4, z + 6], [x, 1.2, z], 4), 0); j.effets.grains(V(x, 2.6, z), 70, '#ffe07a', { v: 1.6, haut: 2, g: 0, d: 2 }); j.son.effet('eveil'); }
    } });
    s.fins = [o.id]; /* la dernière fin jouée fait foi : Anselme est au village, ou n’y est plus */ s.lieu = 'region'; s.region = 'sylvaria'; s.heure = 17.5; S.ecrire(s);
    await this.village(partage); await this.parler(F.village); annoncer(F.titre, 'Fin'); await attendre(3000); await this.generique(F.titre); j.aller = { lieu: 'region', region: 'sylvaria' };
  }
  // l'épilogue se joue pour de vrai, au village
  async village(partage) {
    const j = this.j; await j.voile(true); this.vider(); await j.charger('sylvaria'); j.but_vie = j.vie = 1; j.rayon = 90; j.meteo.choisir('clair', true); const [x, z] = j.decor.lieux.pnj[0]; j.exp.placer(x + 3.4, z - .4); await j.majEquipe(); await this.entrerRegion();
    if (!partage) this.partir('maestro'); j.exp.recaler(true); j.exp.montrer([.6, 4, 22.5], [-1.8, 1.2, 8], 60); j.son.mode('explore'); j.majSon(); await j.voile(false);
  }
  // les régions rejoignent l'orchestre, une par une : la mélodie et la vision d'abord, puis la voix que tes choix ont laissée là-bas
  async symphonie() {
    const s = this.s, j = this.j, C = j.combat; let k = 0;
    for (const l of symphonie({ choix: s.choix, echos: s.equipe, instruments: s.instruments })) {
      const [qui, texte, plus] = l, ouvre = ORDRE.some(id => FINAL.symphonie[id].ouverture === l), echo = Object.values(FINAL.echos).includes(l);
      if (ouvre) { j.decor.symphonie?.(++k); j.son.motif(plus.notes, .24); j.eveiller(k / 7 * .9); const v = j.decor.vis?.[k - 1]?.o.position; if (v && C) { const y = C.sol(C.cx, C.cz); C.cam.k = 2.4; C.cam.p.set(C.cx - Math.sign(v.x) * 2.5, y + 6.4, C.cz + 5); C.cam.v.set(v.x * .8, y + 6, v.z * .8); } }
      if (echo) { C?.vue('equipe'); this.acteurDe(qui)?.jouer('attaque'); } else if (qui === 'Le Maestro') C?.vue('ennemis');
      if (qui) await dire([l], { son: j.son }); else { toast(net(texte)); await attendre(ouvre ? 1300 : 900); }
    }
    if (C) { C.cam.k = 3; C.vue('large'); }
  }
  // la chanson d'Oriane, et la place vide au bout
  derniereNote() {
    if (reglage.auto) return Promise.resolve('Do'); const j = this.j; j.son.motif(MELODIE_ORIANE, .42);
    const vide = { html: portee([...MELODIE_ORIANE, 'Soupir'], { noms: true }).html.replace(/<text[^>]*>chut<\/text>/, '') };
    return new Promise(fin => {
      let pris = false; const por = el('div.por', { style: { 'align-self': 'center' } }, vide), choix = x => { if (pris) return; pris = true; j.son.note(x, { volume: .9, instrument: 'harpe' }); por.replaceChildren(document.createRange().createContextualFragment(portee([...MELODIE_ORIANE, x], { noms: true, faites: 7 }).html)); setTimeout(() => { n.remove(); fin(x); }, 1300); };
      const n = poser(el('div.atelier', { role: 'dialog', 'aria-label': 'La huitième note' }, el('div.haut', {}, por, el('div.desc', {}, el('h3', {}, 'La huitième note'), el('p', {}, 'Personne ne l’a jamais jouée. Aucune n’est fausse.'))), el('div.clavier', {}, NOTES.map(x => el('button.touche', { style: { '--c': COULEURS[x] }, onclick: () => choix(x) }, x))), el('div', { style: { 'text-align': 'center' } }, el('button.b', { onclick: () => j.son.motif(MELODIE_ORIANE, .42) }, 'Écouter'))));
    });
  }
  // ---- générique : il défile seul, le doigt peut le retenir
  generique(titre) {
    const j = this.j, s = this.s; if (!reglage.pas) return Promise.resolve();
    return new Promise(fin => {
      const T1 = { font: '700 30px var(--titre)', color: 'var(--or2)', margin: '0' }, T2 = { font: '600 15px var(--titre)', color: 'var(--or2)', margin: '30px 0 4px', 'letter-spacing': '.06em' }, P = { margin: '0 auto', 'max-width': '30em', 'line-height': '1.5', 'font-size': '18px', 'text-wrap': 'balance' };
      const vide = () => el('div', { style: { height: '70vh' } }), h = (x, S_ = T2) => el('h2', { style: S_ }, x), p = x => el('p', { style: P }, x), suites = ORDRE.filter(id => FINAL.epilogue[id][s.choix[id]]);
      const corps = el('div', { style: { position: 'absolute', inset: 0, overflow: 'auto', padding: '0 26px', 'text-align': 'center', color: 'var(--papier)', background: 'linear-gradient(rgba(23,25,54,.72),rgba(23,25,54,.9))', 'scrollbar-width': 'none' } }, vide(),
        h('Echoria', { ...T1, 'font-size': '52px' }), p('La Symphonie oubliée'), p(titre), h('Ce que tes choix ont laissé', { ...T1, margin: '90px 0 0' }), suites.map(id => [h(REGIONS[id].nom), p(FINAL.epilogue[id][s.choix[id]])]).flat(),
        h('Les Échos', { ...T1, margin: '90px 0 0' }), Object.keys(s.echos).map(id => [h(ECHOS[id].nom), p(ECHOS[id].instrument)]).flat(), h('Les huit compositeurs', { ...T1, margin: '90px 0 0' }), COMPOSITEURS.map(c => [h(c.nom), p(c.trait)]).flat(),
        h('Et Oriane, à la fenêtre', { ...T1, margin: '60px 0 80px' }), FINAL.generique.map(l => el('p', { style: { ...P, margin: '0 auto 34px' } }, l[1])), el('div', { style: { height: '34vh' } }));
      const bouton = el('button.b', { style: { position: 'absolute', right: 'calc(14px + var(--hd))', bottom: 'calc(16px + var(--hb))' }, onclick: () => clore() }, 'Passer'), n = poser(el('div', { role: 'dialog', 'aria-label': 'Générique', style: { position: 'absolute', inset: 0 } }, corps, bouton));
      let y = 0, avant = performance.now(), retenu = 0, clos = false; const tenir = () => { retenu = performance.now() + 1500; }; corps.onpointerdown = tenir; corps.onwheel = tenir; corps.ontouchmove = tenir;
      const lache = ecouter(e => { if (['Escape', 'Enter', ' '].includes(e.key)) { if (!e.repeat) clore(); return true; } }), clore = () => { if (clos) return; clos = true; lache(); n.remove(); fin(); };
      const ou = j.exp.p; j.exp.montrer([ou.x + 3, ou.y + 7, ou.z + 11], [ou.x, ou.y + 9, ou.z - 40], .25); const air = grandeSymphonie(); let joues = 0, debut; // note à note, pour que « Passer » fasse aussi taire la musique
      const pas = t => { if (clos) return; debut ??= t; if (joues < air.length && t - debut >= joues * 420) j.son.note(air[joues++]); const dt = Math.min(.1, (t - avant) / 1000); avant = t; if (t < retenu) y = corps.scrollTop; else { y += dt * 62; corps.scrollTop = y; } if (corps.scrollTop + corps.clientHeight >= corps.scrollHeight - 2) { bouton.textContent = 'Continuer'; bouton.classList.add('fort'); } requestAnimationFrame(pas); }; requestAnimationFrame(pas);
    });
  }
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
