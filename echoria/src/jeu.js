// Le chef d'orchestre : rendu, boucle, lieux, menus. Le récit est dans recit.js, les règles dans combat.js.
import { T } from './formes.js';
import { creerRendu } from './scene.js';
import { U } from './decor.js';
import { Effets } from './effets.js';
import { Son } from './son.js';
import { Exploration, Meteo, TEMPS } from './exploration.js';
import { acteurLior, creerActeur } from './acteurs.js';
import { apprendre } from './lecture.js';
import { el, poser, ui, icone, reglage, lier, toast, net, attendre, choisir, annoncer } from './interface.js';
import { REGIONS, CONSERVATOIRE, FINAL, ETAPES } from './histoire.js';
import { carte, sac, recevoir } from './ecrans.js';
import { Recit } from './recit.js';
import * as S from './sauvegarde.js';
const { min, max, exp, abs } = Math, canvas = document.getElementById('scene'), rideau = document.getElementById('voile'), Q = new URLSearchParams(location.search);
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 700, erreur = e => { console.error(e); rideau.firstElementChild.textContent = 'La musique s’est arrêtée. Recharge la page : ta partie est gardée.'; rideau.classList.add('la'); window.__erreur = String(e?.stack ?? e); };
const QUALITES = { basse: [1, .3, 1024, false], moyenne: [1.25, .55, 1024, true], haute: [2, 1, 2048, true] };

class Jeu {
  constructor() {
    this.rendu = creerRendu(canvas, { garder: Q.has('garder') }); this.scene = this.rendu.s; this.cam = this.rendu.cam; this.cam.far = 320; this.son = new Son; this.effets = new Effets(this.scene); this.echos = []; this.s = S.lire(); this.meteo = new Meteo(this.scene); this.exp = new Exploration(this, canvas); this.recit = new Recit(this);
    this.jour = 0; this.prochaineMeteo = 2.5; this.ralenti = 0; this.vie = 1; this.rayon = 90; this.t = 0; this.horloge = new T.Clock; this.lent = 0; this.mesures = []; this.auto = mobile ? 'moyenne' : 'haute'; try { this.rendu.secours = +localStorage.getItem('echoria-rendu') || 0; } catch { /* rien à relire */ } this.appliquer(); this.nuitEclair = 0;
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.son.pause(); if (this.s.commencee) S.ecrire(this.s); } else { this.son.reprendre(); this.horloge.getDelta(); } });
  }
  get qualite() { const q = this.s.reglages.qualite; return QUALITES[q === 'auto' ? this.auto : q]; }
  apprendre(n, juste) { apprendre(this.s.lecture, n, juste); }
  appliquer() { const r = this.s.reglages, [d, , , b] = this.qualite; lier(this.s.lecture, r.noms); this.son.volume(r.volume); this.rendu.r.toneMappingExposure = 1.05 * r.luminosite; this.rendu.nettete(d); this.rendu.bloom.enabled = b && !this.rendu.secours; }
  // ---- lieux
  async voile(la) { rideau.classList.toggle('la', la); await attendre(la ? 480 : 260); }
  async charger(nom) {
    if (this.decor && this.lieuCharge === nom) return; this.decor?.dispose(); this.decor = null; const m = await import(`./regions/${nom}.js`); await new Promise(r => setTimeout(r, 30)); const D = this.decor = m.creer(this.scene, { dense: this.qualite[1] }); this.lieuCharge = nom; const s = D.soleil; if (s?.shadow) { s.shadow.mapSize.set(this.qualite[2], this.qualite[2]); s.shadow.map?.dispose(); s.shadow.map = null; } this.hVu = null;
  }
  async majEquipe(force) {
    const s = this.s, veut = s.equipe.filter(id => s.echos[id]); const garde = new Map(this.echos.map(a => [a.id, a])); const L = []; for (const id of veut) { const a = garde.get(id); if (a && a.stade === s.echos[id].stade) { L.push(a); garde.delete(id); } else { const n = await creerActeur(id, { stade: s.echos[id].stade }); if (a) n.g.position.copy(a.g.position); else n.g.position.copy(this.exp.p); this.scene.add(n.g); L.push(n); this.recit.partir(id); } } for (const a of garde.values()) a.liberer(); this.echos = L; this.majSon();
  }
  modeCalme() { return this.s.lieu === 'conservatoire' ? 'conservatoire' : 'explore'; }
  majSon() { const s = this.s; this.son.echos(s.equipe); if (s.lieu === 'region') { this.son.region(s.region); this.son.couches(S.terminee(s, s.region) ? 4 : ['zone0', 'zone1', 'zone2'].filter(z => s.regions[s.region].faits.includes(z)).length); } else if (s.lieu === 'conservatoire') { this.son.region('sylvaria'); this.son.couches(4); } else { this.son.region('final'); this.son.couches(1); } }
  vieDe() { return this.s.lieu === 'conservatoire' ? 1 : this.s.lieu === 'final' ? 0 : S.vie(this.s); }
  // la couleur revient en une onde autour de Lior
  async eveiller(v = this.vieDe()) { this.but_vie = v; this.effets.onde(this.exp.p.clone().add(new T.Vector3(0, .3, 0)), '#ffe9a0', v >= 1 ? 40 : 12, v >= 1 ? 2.6 : 1.3); this.majSon(); await attendre(v >= 1 ? 2400 : 1100); if (!reglage.pas) { this.vie = v; this.rayon = v >= 1 ? 90 : 5 + v * 14; } }
  async entrer() {
    const s = this.s, r = this.recit; await this.voile(true); this.exp.fermer(); this.but(null); const nom = s.lieu === 'conservatoire' ? 'conservatoire' : s.lieu === 'final' ? 'premier_accord' : s.region; r.vider(); await this.charger(nom); this.vie = this.but_vie = this.vieDe(); this.rayon = this.vie >= 1 ? 90 : 5 + this.vie * 14; const L = this.decor.lieux; this.scene.add(this.lior.g); let d = L.depart;
    if (s.lieu === 'region' && s.commencee && !S.terminee(s, s.region)) { const e = S.etape(s), k = { echo: 0, zone1: 0, enigme: 1, zone2: 1, instrument: 2, boss: 2 }[e]; if (k !== undefined) d = [L.zones[k][0], L.zones[k][1] - 1]; if (e === 'reveil') d = [L.boss[0], L.boss[1] + 5]; }
    this.exp.placer(d[0], d[1] - (d === L.depart ? 1.5 : 0)); await this.majEquipe(); this.exp.recaler(true); if (s.lieu === 'region') await r.entrerRegion(); else if (s.lieu === 'conservatoire') await r.entrerConservatoire(); else await r.entrerFinal();
    this.son.mode(this.modeCalme()); this.majSon(); this.hud(true); this.maj(0); if (!Q.has('noir')) this.rendu.rendre(); await this.voile(false); const n = s.lieu === 'region' ? REGIONS[s.region] : s.lieu === 'final' ? FINAL : CONSERVATOIRE; annoncer(n.nom, n.univers ?? ''); S.ecrire(s);
    if (s.lieu === 'region' && S.etape(s) === 'arrivee') await this.scenario(() => r.arrivee()); else if (s.lieu === 'conservatoire' && !s.decorations.visite) { s.decorations.visite = true; if (!s.concerts.donnes && !s.decorations.achetees.length) await this.scenario(() => r.parler(CONSERVATOIRE.accueil)); else this.explorer(); } else if (s.lieu === 'final' && !this.dejaFinal) { this.dejaFinal = true; await this.scenario(() => r.parler(FINAL.arrivee)); } else this.explorer();
  }
  // une scène : le joueur n'a plus la main, puis la retrouve
  async scenario(f) { try { this.occupe = true; this.exp.fermer(); this.hud(false); await f(); if (this.aller) { const v = this.aller; this.aller = null; Object.assign(this.s, v); this.occupe = false; return this.entrer(); } if (this.s.lieu === 'region') await this.recit.preparer(); this.occupe = false; S.ecrire(this.s); if (this.s.lieu === 'region' && S.etape(this.s) === 'reveil') return this.scenario(() => this.recit.reveil()); this.explorer(); } catch (e) { erreur(e); } }
  explorer() { this.conseilCamera(); const s = this.s, r = this.recit; this.occupe = false; this.exp.libre(); this.hud(true); this.but(s.lieu === 'region' ? r.but() : s.lieu === 'conservatoire' ? [CONSERVATOIRE.nom, `${s.or} échos d’or`] : [FINAL.nom, 'Va jusqu’au dernier pupitre.']); this.exp.ouvrir(s.lieu === 'region' ? r.points() : s.lieu === 'conservatoire' ? r.pointsConservatoire() : r.pointsFinal()); }
  cameraVue() { try { localStorage.setItem('echoria-camera', '1'); } catch {} }
  conseilCamera() { if (!mobile || this.conseille || this.exp.aTourne) return; this.conseille = true; try { if (localStorage.getItem('echoria-camera')) return; } catch {} setTimeout(() => { if (this.exp.actif) toast('<b>Pouce à gauche</b> : cours. Plus loin : sprinte.<br><b>Ailleurs</b> : la vue. Deux appuis : recentre.'); }, 900); }
  but(b) { this.nBut?.remove(); this.nBut = b ? poser(el('div.but.passe', {}, el('b', {}, b[0]), b[1], this.nH = el('small', { style: { display: 'block', opacity: .85, 'margin-top': '4px' } }, this.texteHeure()))) : null; }
  texteHeure() { const h = Math.floor(this.s.heure), m = Math.floor(this.s.heure * 6 % 6) * 10; return `${h} h ${String(m).padStart(2, '0')}${this.s.lieu === 'final' ? '' : ` · ${TEMPS[this.meteo.nom]}`}`; }
  hud(la) { if (la && !this.nCoin) { const b = (ic, nom, f) => el('button.b.rond', { 'aria-label': nom, title: nom, onclick: f }, { html: icone(ic) }); this.nCoin = poser(el('div.coin', {}, b('ombre', 'Attendre', () => this.patienter()), b('carte', 'Carte du monde', () => this.ouvrirCarte()), b('menu', 'Sac de voyage', () => this.ouvrirSac()))); } if (!la) { this.nCoin?.remove(); this.nCoin = null; } }
  async pause(f) { if (this.occupe) return; this.occupe = true; this.exp.fermer(); this.hud(false); const r = await f(); this.occupe = false; if (r?.lieu) { this.s.lieu = r.lieu; if (r.region) this.s.region = r.region; return this.entrer(); } this.explorer(); }
  ouvrirCarte() { return this.pause(() => carte(this)).catch(erreur); }
  ouvrirSac() { return this.pause(async () => { await sac(this); }).catch(erreur); }
  patienter() { return this.pause(async () => { const s = this.s, M = [['l’aube', 6], ['midi', 12], ['le crépuscule', 19], ['la nuit', 23], ['l’heure la plus noire', 3]], q = this.recit.R.echo.rare, indice = s.lieu === 'region' && s.echos[this.recit.R.echo.id] && !s.regions[s.region].rare, i = await choisir('Attendre jusqu’à…', [...M.map(m => m[0][0].toUpperCase() + m[0].slice(1)), 'Que le temps change', 'Revenir'], { son: this.son }); if (i > 5) return; await this.voile(true); if (i < 5) { if (M[i][1] <= s.heure) this.jour++; s.heure = M[i][1]; } if (i === 5) this.tirerMeteo(true); await this.voile(false); if (indice) toast(`On raconte qu’ici, ${{ pluie: 'sous la pluie', brume: 'dans la brume', orage: 'pendant l’orage', vent: 'par grand vent' }[q.temps]}, entre ${q.heure[0]} h et ${q.heure[1]} h, quelqu’un joue pour les étoiles.`); }).catch(erreur); }
  tirerMeteo(change) { const L = ['clair', 'clair', 'clair', 'pluie', 'brume', 'vent', 'orage'], q = this.s.lieu === 'region' && this.recit.R.echo.rare.temps; if (q) L.push(q, q); let n; do n = L[Math.floor(Math.random() * L.length)]; while (change && n === this.meteo.nom); this.meteo.choisir(n); this.prochaineMeteo = 2 + Math.random() * 3; }
  // ---- chaque image
  maj(dt) {
    const s = this.s, D = this.decor; if (!D) return; if (this.ralenti > 0) { this.ralenti -= dt; dt *= .35; } this.t += dt; const t = this.t;
    if (!this.occupe && !this.combat && s.commencee) { s.heure += dt / 32; s.duree += dt; if (s.heure >= 24) { s.heure -= 24; this.jour++; } if ((this.prochaineMeteo -= dt / 32) < 0) this.tirerMeteo(); const v = s.lieu === 'region' && this.recit.rareVisible(); if (v !== this.rareVu) { this.rareVu = v; if (this.exp.actif) { const m = this.exp.sous; this.exp.fermer(); this.explorer(); if (v) toast('Quelqu’un joue, tout près. Une étoile violette marque l’endroit.'); } } }
    const h = this.titre ? 18.3 : s.lieu === 'final' ? 7 : s.heure; if (this.hVu === null || abs(h - this.hVu) > .03) { this.hVu = h; D.heure(h); this.son.heure(h); if (this.nH) this.nH.textContent = this.texteHeure(); }
    const k = 1 - exp(-dt * 1.5), bv = this.but_vie ?? 1, br = bv >= 1 ? 90 : 5 + bv * 14; this.vie += (bv - this.vie) * k; if (abs(bv - this.vie) < .004) this.vie = bv; this.rayon += (br - this.rayon) * (bv >= 1 ? 1 - exp(-dt * .9) : k); const p = this.combat ? { x: this.combat.cx, z: this.combat.cz } : this.exp.p, cle = `${this.vie.toFixed(3)}|${this.rayon.toFixed(1)}`; if (cle !== this.cleVie) { this.cleVie = cle; D.etat(this.vie, this.rayon, p.x, p.z); } this.rendu.vie.value = this.vie; U.uC.value.set(p.x, 0, p.z); U.uR.value = this.combat ? max(this.rayon, 11) : this.rayon;
    if (D.ciel?.suivre) D.ciel.suivre(p.x, p.z); else if (D.soleil?.target) D.soleil.target.position.set(p.x, 0, p.z - 3); D.maj(dt, t); const e = this.meteo.maj(dt, t, this.cam, { secousses: s.reglages.secousses, son: this.son, abri: this.titre || s.lieu === 'final' || (this.lieuCharge === 'nereide' && this.meteo.nom !== 'brume') }); this.rendu.r.toneMappingExposure = 1.05 * s.reglages.luminosite * (1 + e * .8);
    this.lior.maj(dt, t); for (const a of this.echos) a.maj(dt, t); this.recit.maj(dt, t); this.effets.maj(dt); if (this.combat) this.combat.maj(dt, t); else if (this.titre) this.vueTitre(t); else if (this.figer) { this.exp.maj(0, t); const c = this.exp.plan; if (c) { this.cam.position.lerp(c.p, 1 - exp(-dt * c.k)); this.exp.regard.lerp(c.v, 1 - exp(-dt * c.k)); this.cam.lookAt(this.exp.regard); } } else this.exp.maj(dt, t);
  }
  vueTitre(t) { const a = Math.sin(t * .05) * .5; this.cam.position.set(4.6 + a * 2.4, 3.1 + Math.sin(t * .11) * .15, 5.4 + a); this.cam.lookAt(-2.4 + a, 2.2, -8); }
  boucle() { const dt = min(.05, this.horloge.getDelta()); try { this.maj(dt); if (!Q.has('noir')) this.rendu.rendre(); } catch (e) { erreur(e); return; } this.#veiller(dt); this.#mesurer(dt); Q.has('noir') ? setTimeout(() => this.boucle(), 15) : requestAnimationFrame(() => this.boucle()); }
  // trop lent : on allège l'image pas à pas
  // image noire deux secondes de suite : la puce graphique ne suit pas, on simplifie le rendu et on s'en souvient sur cet appareil
  #veiller(dt) {
    const R = this.rendu; if (Q.has('noir') || document.hidden || R.secours > 1 || !this.lieuCharge) return; if ((this.garde = (this.garde ?? 0) + dt) < .7) return; this.garde = 0;
    this.noires = R.eteinte() > .5 ? (this.noires ?? 0) + 1 : 0; if (this.noires < 3) return; this.noires = 0; R.secours++; try { localStorage.setItem('echoria-rendu', R.secours); } catch { /* sans mémoire, on recommencera */ }
  }
  #mesurer(dt) { if (Q.has('robot') || this.s.reglages.qualite !== 'auto' || document.hidden) return; this.mesures.push(dt); if (this.mesures.length < 90) return; const m = this.mesures.sort((a, b) => a - b)[45]; this.mesures = []; if (m > .03 && this.lent < 4) { this.lent++; const r = this.rendu; if (this.lent === 1) r.nettete(max(1, this.qualite[0] * .7)); if (this.lent === 2) r.nettete(1); if (this.lent === 3) r.bloom.enabled = false; if (this.lent === 4) { r.nettete(.75); r.r.shadowMap.autoUpdate = false; } } }
  // ---- titre
  async demarrer() {
    this.lior = await acteurLior(); const s = this.s; this.titre = true; await this.charger('sylvaria'); this.but_vie = this.vie = 1; this.rayon = 90; this.scene.add(this.lior.g); const y = (x, z) => this.decor.sol(x, z), l = await creerActeur('lyrea', { stade: 2 }); this.scene.add(l.g); l.g.position.set(-.1, y(-.1, 0), 0); l.g.rotation.y = .75; this.lior.g.position.set(1.9, y(1.9, .6), .6); this.lior.g.rotation.y = .35; this.recit.presents.set('titre', l); this.lior.mine('joie', 9); this.boucle(); await this.voile(false);
    const reprise = s.commencee, choix = await new Promise(fin => { const n = poser(el('div.titre', {}, el('h1', {}, 'Echoria'), el('p', {}, 'La Symphonie oubliée'), el('nav', {}, reprise && el('button.b.fort', { onclick: () => fin('suite') }, 'Continuer'), el('button.b' + (reprise ? '' : '.fort'), { onclick: async () => { if (reprise) { n.style.display = 'none'; const k = await choisir('Commencer une nouvelle partie efface l’ancienne.', ['Garder ma partie', 'Tout recommencer']); if (k !== 1) { n.style.display = ''; return; } } fin('neuve'); } }, reprise ? 'Nouvelle partie' : 'Commencer')))); this.nTitre = n; if (reglage.robot) setTimeout(() => fin(reprise && !Q.has('neuf') ? 'suite' : 'neuve'), 50); });
    this.nTitre.remove(); await this.son.demarrer(); this.appliquer(); this.son.region('sylvaria'); if (choix === 'neuve') { const r = s.reglages; this.s = S.neuve(); this.s.reglages = r; this.appliquer(); } await this.voile(true); this.recit.vider(); this.titre = false; this.lior.g.rotation.set(0, 0, 0);
    if (!this.s.commencee) { this.son.mode('titre'); this.exp.placer(0, 14); this.exp.cap = 0; this.hVu = null; this.but_vie = this.vie = 1; await this.voile(false); this.occupe = true; await this.recit.intro(); } const m = /#m=(.+)$/.exec(location.hash); await this.entrer(); if (m) { recevoir(this, m[1]); history.replaceState(null, '', location.pathname + location.search); }
  }
}
// robot de vérification : ?robot=1 joue tout seul et raconte ce qu'il fait
if (Q.has('robot')) { reglage.pas = 0; reglage.lent = 0; reglage.robot = q => /efface/.test(q) ? 1 : 0; reglage.auto = k => k === 'duel' ? Math.random() < .85 : Math.random() < .5 ? 'parfait' : 'bien'; reglage.sort = c => { const L = c.c.grimoire.map(k => k.split(' ')).filter(n => n.every(x => c.j.s.notes.includes(x))); return { notes: L.length ? L[Math.floor(Math.random() * L.length)] : [0, 1, 2].map(() => c.j.s.notes[Math.floor(Math.random() * c.j.s.notes.length)]), lecture: null }; }; reglage.ia = (titre, B, c) => { const ok = B.filter(b => b[3]).map(b => b[0]); if (ok.includes('ultime')) return 'ultime'; if (ok.includes('pouvoir')) return 'pouvoir'; if (ok.includes('sort') && c.c.souffle >= 3) return 'sort'; return 'attaque'; }; }
// ?depuis=volkaris[:etape] : partie avancée, pour les vérifications (jamais enregistrée par-dessus une vraie partie : robot seulement)
if (Q.has('robot') && Q.has('depuis')) { const [r, e] = Q.get('depuis').split(':'), s = S.neuve(), O = Object.keys(REGIONS), k = O.indexOf(r), n = k < 0 ? 7 : k; s.commencee = true; O.slice(0, n).forEach(id => { ETAPES.forEach(f => S.avancer(s, id, f)); S.choisir(s, id, REGIONS[id].boss.choix.options[0].id); }); for (const id in s.echos) { s.echos[id].lien = min(100, 12 * n); s.echos[id].stade = n > 5 ? 3 : n > 2 ? 2 : 1; } s.region = O[min(n, 6)]; s.lieu = k < 0 ? r : 'region'; if (e) for (const f of ETAPES) { if (f === e) break; S.avancer(s, r, f); } ['Do Ré La', 'Mi Fa Mi', 'Ré Sol Sol'].forEach(q => S.decouvrir(s, q)); s.or = 300; S.ecrire(s); }
const jeu = window.__jeu = new Jeu; window.__S = S; addEventListener('unhandledrejection', e => erreur(e.reason)); jeu.demarrer().then(() => { window.__pret = 1; }).catch(erreur);
