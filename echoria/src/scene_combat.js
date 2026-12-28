// Le combat vu et joué : caméra, gestes sur le tempo, commandes. Les règles sont dans combat.js.
import { T, lisse } from './formes.js';
import { U } from './decor.js';
import { creerCombat, agirLior, agirEcho, actionsPossibles, preparerEnnemis, subir, finTour, issue, ECHOS as REGLES, ETATS } from './combat.js';
import { sort, RECETTES, ELEMENTS } from './grimoire.js';
import { PORTEE } from './lecture.js';
import { el, poser, ui, icone, icElement, ELEMENT, COULEURS, clavier, portee, ecouter, attendre, reglage, dire, toast, net } from './interface.js';
import { creerActeur } from './acteurs.js';
const { sin, cos, PI, max, min, abs, exp, tan } = Math, V = (x, y, z) => new T.Vector3(x, y, z), MAL = ['brulure', 'etourdi', 'ralenti', 'aveugle', 'affaibli'];
const pastilles = notes => `<span class="past">${notes.map(n => `<i style="--c:${COULEURS[n]}"></i>`).join('')}</span>`;

// jeu : { rendu, effets, son, s (partie), lior, echos:[acteurs], decor }   o : { centre, ennemis, rang, boss, duel, phases, surPhase, rival, bonus }
export class SceneCombat {
  constructor(jeu, o) { Object.assign(this, { j: jeu, o, fini: false }); this.cam = { p: V(0, 0, 0), v: V(0, 0, 0), k: 3 }; this.sec = 0; this.E = []; this.lachers = []; }
  get cx() { return this.o.centre[0]; } get cz() { return this.o.centre[1]; }
  sol(x, z) { return this.j.decor.sol(x, z); }
  pose(a, x, z, vers) { a.base = V(x, this.sol(x, z), z); a.g.position.copy(a.base); a.cap = Math.atan2(vers[0] - x, vers[1] - z); a.g.rotation.y = a.cap; }
  async jouer() {
    const { j, o } = this, s = j.s, grand = o.boss;
    this.c = creerCombat({ equipe: s.equipe.filter(i => s.echos[i]).map(id => ({ id, stade: s.echos[id].stade, lien: s.echos[id].lien })), ennemis: o.ennemis, notes: s.notes.length ? s.notes : undefined, niveau: s.reglages.niveau, rang: o.rang, defaites: s.defaites, instruments: s.instruments, duel: o.duel, harmonie: o.bonus?.harmonie ?? 0, grimoire: s.grimoire.decouverts, hasard: o.hasard });
    if (o.bonus?.pv) { this.c.lior.pvMax += o.bonus.pv; this.c.lior.pv += o.bonus.pv; }
    this.sansSort = !s.notes.length; const debout = this.debout = innerWidth < innerHeight;
    this.A = await Promise.all(o.ennemis.map(id => creerActeur(id))); const n = this.A.length, ec = grand ? 0 : debout ? 2.75 : 3.1;
    o.avant?.(); this.A.forEach((a, i) => { this.pose(a, this.cx + (i - (n - 1) / 2) * ec, this.cz - (grand ? 4.4 : 2.7) - (n === 3 && i === 1 ? .9 : 0), [this.cx, this.cz + 3]); j.scene.add(a.g); a.large = this.#largeur(a); });
    if (o.rival) { this.rival = await creerActeur(o.rival); this.pose(this.rival, this.cx + 5, this.cz - 4.6, [this.cx, this.cz + 3]); j.scene.add(this.rival.g); }
    // téléphone tenu debout : l'équipe se resserre, et Lior se décale quand l'ennemi est seul
    const xl = debout ? (n === 1 ? -.85 : 0) : -.1; this.pose(j.lior, this.cx + xl, this.cz + 3, [this.cx + (debout ? xl : 0), this.cz - 3]); this.F = j.echos;
    const P = !debout ? [[-2.5, 3.3], [-4.6, 2.5], [-3.4, .8]] : n === 1 ? [[1.1, 3.7], [-2.1, 4.6], [1.9, 1.7]] : [[-1.7, 3.9], [1.7, 3.9], [-1.9, 1.6]]; this.F.forEach((a, k) => { this.pose(a, this.cx + P[k][0], this.cz + P[k][1], [this.cx, this.cz - 3]); a.g.visible = true; a.jouer('repos'); a.large = this.#largeur(a); }); if (debout) this.#angle(); j.lior.jouer('repos');
    this.vue('large', true); this.#hud(); j.son.mode(grand ? 'boss' : 'combat'); j.son.effet('eveil');
    await attendre(500); let i; let tuto = !s.regions.sylvaria.faits.includes('zone0');
    if (tuto) await dire([['', 'Lior agit d’abord, puis tes Échos, puis les ennemis. Un cercle se resserre au rythme de la musique : appuie quand il touche l’anneau doré.']], { son: j.son });
    while (!(i = issue(this.c))) {
      await this.#tourEquipe(); if ((i = issue(this.c))) break;
      await this.#tourEnnemis(tuto); tuto = false; if ((i = issue(this.c))) break;
      await this.#montrer(finTour(this.c)); this.#rafraichir();
    }
    return this.#fin(i);
  }
  // ---- caméra
  vue(n, sec) {
    this.nomVue = n; if (this.debout && innerWidth < innerHeight && ['large', 'equipe', 'atelier', 'garde'].includes(n)) return this.#cadre(n, sec);
    const { cx, cz } = this, b = this.o.boss, y = this.sol(cx, cz), large = innerWidth / innerHeight, r = large < 1 ? 1.7 : large < 1.4 ? 1.15 : 1, V_ = { large: [[b ? 4.8 : 3.4, b ? 3.4 : 3.1, b ? 12.4 : 9.2], [-.4, b ? 3.1 : 1.3, -2.6]], equipe: b ? [[5.6, 3, 12.6], [-.2, 3.1, -1]] : [[5.2, 3.1, 8.6], [-.7, 1.35, 0]], atelier: b ? [[4.6, 3.6, 15], [0, -.2, -1]] : [[4.4, 3.6, 11.4], [-.3, -.9, 0]], lior: [[2.2, 1.9, 6.6], [-.3, 1.75, 1.8]], face: [[-1.7, 2, -.4], [-.2, 1.7, 3]], ennemis: [[b ? 1.5 : 1, b ? 2.6 : 2.4, b ? 5 : 3.6], [0, b ? 3 : 1.35, -3.6]], garde: b ? [[3.6, 2.8, 12.4], [-.6, 2.9, -2]] : [[3, 2.7, 9], [-.6, 1.4, -1.4]] }[n];
    this.cam.p.set(cx + V_[0][0] * (large < 1 ? .45 : r), y + V_[0][1] * (r > 1 ? 1.12 : 1), cz + V_[0][2] * r); this.cam.v.set(cx + V_[1][0], y + V_[1][1], cz + V_[1][2]); this.cam.fov = 42; if (sec) this.#poserVue();
  }
  #poserVue() { this.oeil = this.cam.p.clone(); this.regard = this.cam.v.clone(); this.j.cam.fov = this.cam.fov; this.j.cam.updateProjectionMatrix(); }
  #largeur(a) { const b = new T.Box3().setFromObject(a.g); return min(a.haut * .5, max(.5, (b.max.x - b.min.x) / 2)); }
  // écran debout : on recule juste assez pour voir tout le monde entre les jauges et les commandes, d'assez haut pour que Lior ne cache personne
  #cadre(n, sec) {
    const c = this.essai ??= new T.PerspectiveCamera, W = innerWidth, H = innerHeight, b = this.o.boss, P = [], haut = min(66 + 57.5 * (1 + this.F.length) + (b ? 12 : 0), H * .38), bas = n === 'atelier' ? min(430, H * .52) : min(236, H * .32);
    const boite = (a, l, h) => { const { x, y, z } = a.base; for (const s of [-1, 1]) P.push(V(x + s * l, y, z), V(x + s * l, y + h, z)); };
    this.A.forEach((a, i) => { if (!this.c.ennemis[i].vaincu) boite(a, a.large, a.haut); }); boite(this.j.lior, .55, 2.75); this.F.forEach(a => boite(a, min(.95, a.large), a.haut * .8));
    const { el, la } = this.vuDe, D = V(sin(la) * cos(el), sin(el), cos(la) * cos(el)), v = V(this.cx, this.sol(this.cx, this.cz) + 1.4, this.cz), q = V(0, 0, 0), droite = V(0, 0, 0), dessus = V(0, 0, 0); let d = 14;
    c.fov = 50; c.aspect = W / H; c.near = .1; c.updateProjectionMatrix(); const t = tan(c.fov * PI / 360), X = 1 - 20 / W, y0 = 2 * bas / H - 1, y1 = 1 - 2 * haut / H;
    for (let k = 0; k < 14; k++) {
      c.position.copy(v).addScaledVector(D, d); c.lookAt(v); c.updateMatrixWorld(); let a = 9, e = -9, f = 9, g = -9; for (const p of P) { q.copy(p).project(c); a = min(a, q.x); e = max(e, q.x); f = min(f, q.y); g = max(g, q.y); }
      c.matrixWorld.extractBasis(droite, dessus, q); v.addScaledVector(droite, (a + e) / 2 * d * t * c.aspect).addScaledVector(dessus, ((f + g) / 2 - (y0 + y1) / 2) * d * t); d = max(7, min(30, d * (1 + .8 * (max((e - a) / (2 * X), (g - f) / (y1 - y0)) - 1))));
    }
    this.cam.v.copy(v); this.cam.p.copy(v).addScaledVector(D, d); this.cam.fov = c.fov; if (sec) this.#poserVue();
  }
  // Le décor est fait de grands blocs fusionnés : on relève une fois ses points hauts autour du combat, puis on essaie quelques angles et on garde le plus dégagé
  #relever() {
    const L = [], vus = new Set, { cx, cz } = this, m = new T.Matrix4, p = V(0, 0, 0), q = V(0, 0, 0), u = V(0, 0, 0), garder = v => {
        if (abs(v.x - cx) > 17 || v.z < cz - 1 || v.z > cz + 27 || v.y > 40) return; const c = ((v.x - cx + 20) * 2 | 0) + 100 * ((v.z - cz + 4) * 2 | 0) + 10000 * ((v.y + 20) * 2 | 0); if (vus.has(c)) return; vus.add(c); if (v.y > this.sol(v.x, v.z) + 1.1) L.push(v.x, v.y, v.z); };
    this.j.decor.g?.traverse(o => {
      if (!o.isMesh || !o.visible || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, I = o.geometry.index, n = (I ?? P).count, B = o.geometry.boundingBox ?? (o.geometry.computeBoundingBox(), o.geometry.boundingBox);
      if (B.max.y - B.min.y > 60) return; // voûte du ciel, lointains
      if (o.isInstancedMesh) { const h = B.max.y - B.min.y, pas = Math.ceil(P.count / 30); if (o.count * min(30, P.count) > 60000) return;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); const e = m.elements; if (abs(e[12] - cx) > 20 || e[14] < cz - 4 || e[14] > cz + 30 || h * Math.hypot(e[4], e[5], e[6]) + e[13] - this.sol(e[12], e[14]) < 1.2) continue; for (let k = 0; k < P.count; k += pas) garder(p.fromBufferAttribute(P, k).applyMatrix4(m)); } return; }
      for (let i = 0; i + 2 < n; i += 3) { const v = k => u.fromBufferAttribute(P, I ? I.getX(i + k) : i + k).applyMatrix4(o.matrixWorld); p.copy(v(0)); if (abs(p.x - cx) > 24 || p.z < cz - 8 || p.z > cz + 34) continue; q.copy(v(1)); v(2); garder(p); const l = max(p.distanceTo(q), p.distanceTo(u), q.distanceTo(u)), N = min(8, Math.ceil(l / .7));
        if (N > 1) for (let a = 0; a <= N; a++) for (let b = a ? 0 : 1; a + b <= N; b++) { const x = a / N, y = b / N; garder(this.pt.copy(p).multiplyScalar(1 - x - y).addScaledVector(q, x).addScaledVector(u, y)); } }
    }); return L;
  }
  #angle() {
    this.pt = V(0, 0, 0); const L = this.#relever(), c = new T.PerspectiveCamera, q = this.pt, b = this.o.boss, G = new Uint8Array(12 * 24); let mieux = 1e9;
    for (const el of b ? [.3, .42, .54, .22, .7, .86] : [.5, .62, .4, .74]) for (const la of [.08, -.12, .26, -.3, .44, -.48, .62, -.66]) {
      this.vuDe = { el, la }; this.#cadre('large'); c.fov = this.cam.fov; c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); c.position.copy(this.cam.p); c.lookAt(this.cam.v); c.updateMatrixWorld(); G.fill(0); const f = this.cam.v.clone().sub(this.cam.p).normalize(), l = this.j.lior.base, prof = (l.x - this.cam.p.x) * f.x + (l.y + 1 - this.cam.p.y) * f.y + (l.z - this.cam.p.z) * f.z - .8;
      for (let i = 0; i < L.length; i += 3) { const d = (L[i] - this.cam.p.x) * f.x + (L[i + 1] - this.cam.p.y) * f.y + (L[i + 2] - this.cam.p.z) * f.z; if (d < .05 || d > prof) continue; q.set(L[i], L[i + 1], L[i + 2]).project(c); if (abs(q.x) < 1 && abs(q.y) < 1) G[((q.y + 1) * 12 | 0) * 12 + ((q.x + 1) * 6 | 0)] = 1; }
      let cout = abs(la) * 14 + abs(el - (b ? .3 : .5)) * 22; for (let i = 0; i < G.length; i++) if (G[i]) { const x = i % 12, y = i / 12 | 0; cout += y < 7 ? 1.6 : y > 18 ? 1 : x > 1 && x < 10 ? 4 : 2; }
      const R = (a, l, h) => { let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const s of [-l, l]) for (const y of [0, h]) { q.set(a.base.x + s, a.base.y + y, a.base.z).project(c); x0 = min(x0, q.x); x1 = max(x1, q.x); y0 = min(y0, q.y); y1 = max(y1, q.y); } return [x0, x1, y0, y1]; }, A = R(this.j.lior, .45, 2.7);
      // rien devant Lior ni devant les Échos
      for (const [x0, x1, y0, y1] of [A, ...this.A.map(e => R(e, e.large, e.haut))]) for (let y = max(0, (y0 + 1) * 12 | 0); y <= min(23, (y1 + 1) * 12 | 0); y++) for (let x = max(0, (x0 + 1) * 6 | 0); x <= min(11, (x1 + 1) * 6 | 0); x++) cout += G[y * 12 + x] * 8;
      for (const e of this.A) { const E = R(e, e.large * .8, e.haut); cout += 60 * max(0, min(A[1], E[1]) - max(A[0], E[0])) * max(0, min(A[3], E[3]) - max(A[2], E[2])) * (b ? .5 : 3); }
      if (cout < mieux) { mieux = cout; this.bonne = { el, la }; } if (mieux < 4) break;
    }
    this.vuDe = this.bonne; this.gene = mieux;
  }
  // l'instant de l'impact : la caméra pousse un peu et, sur un coup fort, l'action retient son souffle
  frappe(fort) { if (!this.j.s.reglages.secousses) return; this.pousse = fort ? 1 : .6; if (fort) this.j.ralenti = max(this.j.ralenti, .1); }
  secouer(f) { if (this.j.s.reglages.secousses) this.sec = max(this.sec, f); }
  maj(dt, t) {
    // téléphone tourné en plein combat : on recadre tout de suite
    const forme = `${innerWidth}x${innerHeight}`; if (this.forme !== forme) { if (this.forme && this.N) { this.debout = innerWidth < innerHeight; if (this.debout && !this.vuDe) this.#angle(); this.#barres(); this.vue(this.nomVue ?? 'large', true); } this.forme = forme; }
    const k = 1 - Math.exp(-dt * this.cam.k), c = this.j.cam; (this.oeil ??= c.position.clone()).lerp(this.cam.p, k); (this.regard ??= this.cam.v.clone()).lerp(this.cam.v, k); if (abs(c.fov - (this.cam.fov ?? 42)) > .01) { c.fov += ((this.cam.fov ?? 42) - c.fov) * k; c.updateProjectionMatrix(); }
    // au moment du coup, la caméra avance d'un souffle vers l'action puis revient
    this.pousse = max(0, (this.pousse ?? 0) - dt * 2.6); c.position.copy(this.oeil).lerp(this.regard, .07 * sin(min(1, this.pousse) * PI * .5) ** 2); this.sec = max(0, this.sec - dt * 1.6); const e = this.sec * .22; c.lookAt(this.regard.x + sin(t * 61) * e, this.regard.y + sin(t * 73) * e + sin(t * .7) * .03, this.regard.z);
    for (const a of [...(this.A ?? []), ...(this.rival ? [this.rival] : [])]) { a.maj(dt, t); this.#bouge(a, dt); } for (const a of [this.j.lior, ...(this.F ?? [])]) if (a.base) this.#bouge(a, dt); this.#places();
  }
  // bond : un pas de recul pour prendre appui, un saut franc jusqu'à l'impact (à mi-parcours, 0,45 s), un temps d'arrêt, puis le retour
  #bouge(a, dt) {
    if (!a.elan) return; const E = a.elan; E.t += dt; const k = E.t / E.d, l = lisse; if (k >= 1) { a.g.position.copy(a.base); if (E.cap !== undefined) a.g.rotation.y = a.cap; a.elan = null; return; }
    const e = E.saut ? k < .2 ? -.1 * l(0, .2, k) : k < .5 ? -.1 + 1.1 * l(.16, .5, k) : 1 - l(.62, 1, k) : sin(k * PI); a.g.position.lerpVectors(a.base, E.vers, e * E.f);
    a.g.position.y = a.base.y + (this.sol(a.g.position.x, a.g.position.z) - this.sol(a.base.x, a.base.z)) + E.h * (E.saut ? sin(l(.2, .5, k) * PI) + .35 * sin(l(.62, .98, k) * PI) : sin(min(1, k * 2) * PI) * (k < .5 ? 1 : 0));
    if (E.cap !== undefined) a.g.rotation.y = a.cap + E.cap * l(0, .3, k) * (1 - l(.65, 1, k));
  }
  bond(a, vers, f = .6, h = .5, d = .9) { const x = Math.atan2(vers.x - a.base.x, vers.z - a.base.z) - a.cap; a.elan = { vers, f, h, d, t: 0, saut: true, cap: Math.atan2(sin(x), cos(x)) }; a.jouer('attaque'); }
  // qui reçoit un coup recule d'un pas, plus ou moins selon son poids
  recule(a, k = 1) { if (a.elan || !a.base) return; const z = a === this.j.lior || this.F.includes(a) ? 1 : -1; a.elan = { vers: a.base.clone().add(V(0, 0, z * .5 * k * min(1, 2 / a.haut))), f: 1, h: 0, d: .5, t: 0 }; }
  ecran(p) { const q = p.clone().project(this.j.cam); return [(q.x + 1) / 2 * innerWidth, (1 - q.y) / 2 * innerHeight, q.z < 1]; }
  tete(a, k = .62) { return a.g.position.clone().add(V(0, a.haut * k, 0)); }
  qui(sur, i) { return sur === 'e' ? this.A[i] : sur === 'l' ? this.j.lior : this.F[i]; }
  // ---- affichage
  #hud() {
    const c = this.c; this.h = { eq: poser(el('div.equipe.passe')), fo: poser(el('div.forces.passe')) }; const barre = () => el('i');
    this.M = [c.lior, ...c.echos].map((q, i) => { const b = barre(), n = el('span'), et = el('div.etats'), d = el('div.membre', {}, el('div', {}, el('span', {}, i ? q.nom : 'Lior'), n), el('div.jauge', {}, b), et); this.h.eq.append(d); return { d, b, n, et, q }; });
    this.S = [0, 1, 2].map(() => el('i')); this.harm = el('i'); this.harmB = el('div.jauge', {}, this.harm); this.h.fo.append(el('span', {}, 'Souffle'), el('div.souffle', {}, this.S), el('span', {}, 'Harmonie'), this.harmB);
    this.N = c.ennemis.map(q => { const b = barre(), et = el('div.etats'), d = poser(el('div.ennemi.passe' + (q.boss ? '.boss' : ''), {}, el('span', {}, q.nom), el('div.jauge', {}, b), et)); return { d, b, et, q }; });
    this.#barres();
    this.#rafraichir();
  }
  #barres() {
    const etroit = this.debout || innerHeight < 520; this.lb = null; for (const { d, q } of this.N) { d.style.width = d.style.marginLeft = d.style.fontSize = d.style.top = ''; if (q.boss) { if (this.debout && this.c.echos.length > 2) d.style.top = `${20 + 57.5 * (1 + this.c.echos.length)}px`; }
      else if (etroit) { this.lb = this.debout ? min(118, (innerWidth - 24) / this.N.length - 12) : 104; Object.assign(d.style, { width: `${this.lb}px`, marginLeft: `${-this.lb / 2}px`, fontSize: this.lb < 112 ? '13.5px' : '' }); } }
  }
  #rafraichir() {
    const c = this.c, et = q => Object.keys(q.etats).map(k => el('span' + (MAL.includes(k) ? '.mal' : ''), {}, ETATS[k] ?? k));
    for (const m of this.M) { const k = m.q.pv / m.q.pvMax; m.b.style.width = `${k * 100}%`; m.b.classList.toggle('bas', k < .3); m.n.textContent = `${max(0, m.q.pv)}`; m.d.classList.toggle('ko', m.q.ko || m.q.pv <= 0); m.et.replaceChildren(...et(m.q), ...(m.q.charge ? [el('span', {}, 'Résonance')] : []), ...(m.q.garde ? [el('span', {}, 'Garde')] : [])); }
    this.S.forEach((n, i) => n.classList.toggle('plein', i < c.souffle)); this.harm.style.width = `${c.harmonie}%`; this.harmB.classList.toggle('pleine', c.harmonie >= 100);
    for (const n of this.N) { n.b.style.width = `${n.q.pv / n.q.pvMax * 100}%`; n.d.style.display = n.q.vaincu ? 'none' : ''; n.et.replaceChildren(...et(n.q), ...(n.q.menace ? [el('span.mal', {}, 'Gros coup !')] : [])); }
  }
  // les noms suivent les ennemis sans se chevaucher ni recouvrir les jauges d'en haut
  #places() {
    const lb = this.lb ?? 148, l = lb / 2 + 4, L = (this.N ?? []).map((n, i) => ({ n, a: this.A[i] })).filter(q => q.a && !q.n.q.boss && !q.n.q.vaincu).map(q => { const [x, y] = this.ecran(q.a.g.position.clone().add(V(0, q.a.haut + .35, 0))); return { ...q, x, y: max(4, y - 44) }; }).sort((a, b) => b.x - a.x);
    const couche = innerWidth > innerHeight, larg = min(170, innerWidth * .3) + 22; let borne = innerWidth; for (const q of L) { borne = min(borne, couche && q.y < 108 ? innerWidth - larg : innerWidth); q.x = max(l, min(borne - l, q.x)); borne = q.x - l; q.n.d.style.transform = `translate(${q.x}px,${q.y}px)`; }
    this.V?.forEach(([n, a]) => { const [x, y] = this.ecran(this.tete(a, .5)); n.style.transform = `translate(${x}px,${y}px)`; }); if (this.rond) { const [x, y] = this.ecran(this.tete(this.rond.a, .55)); this.rond.n.style.transform = `translate(${x}px,${y}px)`; } }
  chiffre(a, t, cl = '') { const [x, y] = this.ecran(this.tete(a, .85)), n = poser(el('div.chiffre.passe', {}, el('span' , {}, t))); if (cl) n.className += ' ' + cl; n.style.left = `${min(innerWidth - 40, max(40, x + (Math.random() - .5) * 46))}px`; n.style.top = `${max(50, y)}px`; setTimeout(() => n.remove(), 1200); }
  bandeau(t) { document.querySelector('.bandeau')?.remove(); const n = poser(el('div.bandeau.passe', {}, t)); setTimeout(() => n.remove(), 1700); }
  eclat(c) { if (!this.j.s.reglages.secousses) return; const n = poser(el('div.eclat', { style: { '--c': c } })); setTimeout(() => n.remove(), 500); }
  tour(i) { this.M.forEach((m, k) => m.d.classList.toggle('tour', k === i)); }
  // ---- évènements → images
  async #montrer(ev) {
    const fx = this.j.effets, son = this.j.son; let mort = 0;
    for (const e of ev) {
      const a = e.sur && this.qui(e.sur, e.i);
      if (e.type === 'degats') { if (!a) continue; const p = this.tete(a, .5); this.chiffre(a, `${e.valeur}`, e.sur !== 'e' ? 'mal' : e.faible || e.parfait ? 'fort' : ''); if (e.faible) this.chiffre(a, 'Point faible !', 'petit'); if (e.resiste) this.chiffre(a, 'Résiste', 'petit'); fx.choc(p, e.element ? ELEMENT[e.element][1] : '#fff0c0', e.parfait || e.faible ? 1.6 : 1.1, this.j.cam); a.jouer('touche'); this.recule(a, e.parfait || e.faible ? 1.4 : 1); this.secouer(e.sur === 'e' ? .25 : .5); this.frappe(e.parfait || e.faible); if (e.sur !== 'e') son.effet('touche'); await attendre(ev.length > 6 ? 40 : 90); }
      else if (e.type === 'soin' && a) { this.chiffre(a, `+${e.valeur}`, 'soin'); fx.grains(this.tete(a, .3), 14, '#a8f0a0', { v: .8, haut: 1.6, g: 0, d: 1, r: .5 }); son.effet('soin'); }
      else if (e.type === 'etat' && a) { if (e.libelle || ETATS[e.nom]) this.chiffre(a, e.libelle ?? ETATS[e.nom], 'petit'); if (e.nom === 'bouclier') fx.onde(a.g.position.clone().add(V(0, .1, 0)), '#ffe9a0', 1.3); }
      else if (e.type === 'renvoi' && a) { this.bandeau('Vibrations renvoyées !'); await fx.note(this.tete(this.j.lior), this.tete(a), '#ffe07a', .3); }
      else if (e.type === 'vaincu') { if (a && e.sur === 'e') { a.jouer('vaincu'); mort++; son.effet('vaincu'); fx.grains(this.tete(a, .4), 40, '#fff0c0', { v: 2, haut: 2.5, g: 0, d: 1.5 }); const x = a; setTimeout(() => { fx.objet(x.g, .9, (o, k) => { o.scale.setScalar(1 - k * .98); }); }, 1300 * reglage.pas); } else a?.jouer('vaincu'); }
      else if (e.type === 'rappel' || e.type === 'ranime') a?.jouer('repos');
      else if (e.type === 'phase') await this.#phase(e);
      else if (e.type === 'decouverte') { son.effet('note_gagnee'); toast(`Nouveau sort : <b>${net(e.nom)}</b> ${pastilles(e.notes)}`); this.o.surSort?.(e.notes); }
      else if (e.type === 'duel') { this.bandeau(e.reussi ? 'Réponse juste !' : 'Presque ! La phrase reviendra.'); son.effet(e.reussi ? 'attaque_parfaite' : 'refus'); if (e.reussi) this.eclat('#ffe9a0'); }
      else if (e.type === 'rate') this.chiffre(this.A[e.de], 'Raté !', 'petit');
      else if (e.type === 'texte' && e.texte && !e.refus) { if (!/rejoint ton grimoire/.test(e.texte)) this.bandeau(e.texte); await attendre(350); }
      this.#rafraichir();
    }
    this.F.forEach((a, k) => { if (!this.c.echos[k].ko && a.etat === 'vaincu') { a.etat = 'repos'; a.te = 0; } });
    if (mort) await attendre(this.c.ennemis.every(e => e.vaincu) ? 2250 : 850); // le dernier : on le regarde s'effacer
  }
  async #phase(e) { const a = this.A[e.i], j = this.j; j.son.phase(e.phase); this.vue('ennemis'); this.eclat('#fff'); this.secouer(1); a.phase(e.phase); a.jouer('charge'); j.son.effet('charge'); j.effets.onde(a.g.position.clone().add(V(0, .2, 0)), '#ff8a5a', 8, 1); await attendre(700); this.#cacher(true); await this.o.surPhase?.(e.phase, a); this.#cacher(false); this.bandeau(e.phase === 2 ? 'Phase Orchestre' : 'Phase Duel'); a.jouer('repos'); await attendre(900); this.vue('large'); }
  #cacher(v) { for (const n of [this.h.eq, this.h.fo, ...this.N.map(x => x.d)]) n.style.visibility = v ? 'hidden' : ''; }
  // ---- gestes sur le tempo. Renvoie 'parfait' | 'bien' | null. boutons : [[id, texte, icône, touches]], juste : bouton attendu
  geste(a, boutons, juste, { min: mini = .85, aide = false, elan } = {}) {
    return new Promise(fin => {
      const son = this.j.son, d = son.duree1, t0 = son.temps(), doux = this.j.s.reglages.niveau === 'douce', large = (this.j.s.reglages.rythme === false ? 2.4 : 1) * (doux ? 1.35 : 1), PARF = .085 * large, BIEN = .19 * large; let but = son.prochain(t0 + mini); if (but < t0 + mini) but += d; const duree = but - t0; let clos = false;
      const n = poser(el('div.anneau.passe', {}, { html: '<svg viewBox="-75 -75 150 150"><circle r="34" fill="rgba(255,215,122,.16)" stroke="#ffd77a" stroke-width="7"/><circle class="m" r="34" fill="none" stroke="#fff" stroke-width="5"/></svg>' })), m = n.querySelector('.m'); this.rond = { n, a };
      const barre = poser(el('div.reflexe', {}, boutons.map(([id, t, ic]) => el('button.b' + (aide && id === juste ? '.bon' : ''), { onpointerdown: e => { e.preventDefault(); taper(id); }, onclick: e => { if (!e.detail) taper(id); } }, { html: icone(ic) }, t))));
      const taper = id => { if (clos) return; const e = abs(son.temps() - (son.latence ?? 0) - but); if (son.temps() < but - max(.42, BIEN * 1.6)) return; finir(id !== juste ? null : e <= PARF ? 'parfait' : e <= BIEN ? 'bien' : null, true); }, lache = ecouter(e => { if (e.repeat) return true; const b = boutons.find(x => x[3].includes(e.key.toLowerCase())); if (b) { taper(b[0]); return true; } });
      const finir = (g, tape) => { clos = true; lache(); barre.remove(); m.setAttribute('stroke', g === 'parfait' ? '#ffd77a' : g ? '#a8f0a0' : '#ff9a86'); if (tape || g) this.chiffre(a, g === 'parfait' ? 'Parfait !' : g ? 'Bien' : 'À côté', g === 'parfait' ? 'fort' : 'petit'); setTimeout(() => { n.remove(); if (this.rond?.n === n) this.rond = null; }, 160); fin(g); };
      const pas = () => { if (clos) return; const x = (but - son.temps() + (son.latence ?? 0)) / duree; if (elan && x * duree < .25) { elan(); elan = null; } if (reglage.auto && x <= .02) return finir(reglage.auto(juste), true); m.setAttribute('r', 34 + max(-10, x * 78)); m.setAttribute('stroke', abs(x * duree) < BIEN ? '#ffd77a' : '#fff'); if (x * duree < -BIEN - .04) return finir(null, false); requestAnimationFrame(pas); }; if (!reglage.pas) return finir(reglage.auto?.(juste) ?? null, true); pas();
    });
  }
  // ---- choisir une cible
  cible() { const L = actionsPossibles(this.c).cibles; if (L.length < 2 || reglage.auto) return Promise.resolve(L[0]); return new Promise(fin => { const clore = i => { lache(); this.V.forEach(v => v[0].remove()); b.remove(); this.V = null; fin(i); }; this.V = L.map(i => { const n = poser(el('button.vise', { 'aria-label': `Viser ${this.c.ennemis[i].nom}`, onclick: () => clore(i) })); return [n, this.A[i]]; }); const b = poser(el('div.commandes', {}, el('h3', {}, 'Qui viser ?'), L.map(i => el('button.b', { onclick: () => clore(i) }, this.c.ennemis[i].nom)), el('button.b', { onclick: () => clore(null) }, 'Retour'))); const lache = ecouter(e => { const k = +e.key - 1; if (L[k] !== undefined) { clore(L[k]); return true; } if (e.key === 'Escape') { clore(null); return true; } }); }); }
  // ---- commandes : [[id, titre, sous-titre, actif, icône, fort]]
  menu(titre, B) { return new Promise(fin => { if (reglage.auto) return fin(reglage.ia(titre, B, this)); const clore = id => { lache(); n.remove(); this.j.son.effet('menu'); fin(id); }, ok = B.filter(b => b[3]), lache = ecouter(e => { const k = ok[+e.key - 1]; if (k) { clore(k[0]); return true; } }), n = poser(el('div.commandes', {}, el('h3', {}, titre), B.map(([id, t, sous, on, ic, fort]) => el('button.b' + (fort ? '.fort' : ''), { disabled: !on, onclick: () => clore(id) }, el('span', { style: { display: 'flex', gap: '7px', 'align-items': 'center' } }, ic && { html: ic }, t), sous && el('small', {}, sous))))); n.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); }); }
  async #tourEquipe() {
    const c = this.c, j = this.j;
    while (!issue(c)) {
      const P = actionsPossibles(c); if (!P.actions) break; this.tour(0); this.vue('equipe'); const cout = 'Trois notes';
      const id = await this.menu(P.actions > 1 ? `Lior joue ${P.actions} fois` : 'À Lior de jouer', [['attaque', c.lior.charge ? 'Onde de choc' : 'Attaquer', c.lior.charge ? 'Touche tous les ennemis' : 'Sur le tempo : +50 %', P.lior.attaque, icone('etoile'), true], !this.sansSort && ['sort', 'Jouer un sort', P.lior.sort ? cout : 'Plus de souffle', P.lior.sort, icone('note')], ['charge', 'Résonner', 'Frappe bien plus fort ensuite', P.lior.charge, icone('foudre')], ['garde', 'Se protéger', '+1 souffle', P.lior.garde, icone('parade')], P.lior.ultime && ['ultime', 'Symphonie', 'Tous ensemble !', true, icone('lumiere'), true]].filter(Boolean));
      if (id === 'attaque') { const i = await this.cible(); if (i === null || i === undefined) continue; this.vue('large'); const g = await this.geste(this.A[i], [['x', 'Frapper !', 'etoile', [' ', 'enter']]], 'x'); const charge = c.lior.charge; this.bond(j.lior, this.A[i].base, .55, .5); await attendre(430); j.son.effet(g === 'parfait' ? 'attaque_parfaite' : 'attaque'); if (charge) { for (let k = 0; k < 3; k++) j.effets.onde(j.lior.base.clone().add(V(0, .3 + k * .5, 0)), '#ffe07a', 7 + k, .6 + k * .12); this.secouer(1); } await this.#montrer(agirLior(c, { type: 'attaque', cible: i }, g)); await attendre(330); }
      else if (id === 'sort') { const r = await this.#atelier(); if (!r) { this.vue('equipe'); continue; } const s = sort(r.notes); let i = actionsPossibles(c).cibles[0]; if (s.cible === 'un') { i = await this.cible(); if (i === null || i === undefined) continue; } await this.#lancer(r, s, i); }
      else if (id === 'charge') { this.vue('lior'); j.lior.jouer('charge'); j.son.effet('charge'); j.effets.grains(this.tete(j.lior), 40, '#ffe07a', { v: 2, g: 0, haut: 1, d: 1.1, r: 1 }); j.effets.onde(j.lior.base.clone().add(V(0, .1, 0)), '#ffe07a', 2.4, .9); await this.#montrer(agirLior(c, { type: 'charge' })); await attendre(650); }
      else if (id === 'garde') { j.son.effet('parade'); j.effets.onde(j.lior.base.clone().add(V(0, .1, 0)), '#8fd0ff', 1.8, .8); await this.#montrer(agirLior(c, { type: 'garde' })); await attendre(450); }
      else if (id === 'ultime') await this.#ultime();
    }
    for (let k = 0; k < c.echos.length && !issue(c); k++) {
      const q = c.echos[k]; if (q.ko || q.joue) continue; const a = this.F[k], R = REGLES[q.id]; this.tour(k + 1); this.vue('equipe');
      for (;;) {
        const P = actionsPossibles(c).echos[k], id = await this.menu(`À ${q.nom}`, [['pouvoir', P.nomPouvoir, P.pouvoir ? P.effet : `Revient dans ${P.attente} tour${P.attente > 1 ? 's' : ''}`, P.pouvoir, icElement(R.element), true], ['attaque', P.nomAttaque, 'Attaque simple', P.attaque, icone('etoile')]]);
        let i = actionsPossibles(c).cibles[0]; if (id === 'attaque' || !P.soutien) { i = await this.cible(); if (i === null || i === undefined) continue; }
        await this.#echo(k, a, q, R, id, i); break;
      }
    }
    this.tour(-1);
  }
  async #echo(k, a, q, R, id, i) {
    const j = this.j, co = ELEMENT[R.element][1], ev = agirEcho(this.c, k, { type: id, cible: i }); this.vue('large'); a.jouer('attaque'); j.son.note(['Do', 'Mi', 'Sol'][k % 3], { instrument: q.id, volume: .5 });
    if (id === 'attaque') { a.elan = { vers: this.A[i].base, f: .14, h: .45, d: .9, t: 0, saut: true }; await attendre(380); await j.effets.note(this.tete(a), this.tete(this.A[i]), co); j.son.effet('attaque'); await this.#montrer(ev); }
    else { this.bandeau(R.pouvoir); j.son.effet(`sort_${R.element}`); await attendre(420); const pts = this.#cibles(ev, i), V_ = { lyrea: 'soin', sylpheo: 'vent', drakhor: 'eclairs', astreon: 'vague', tambora: 'seisme', gravorn: 'ombre', violyn: 'ombre' }[q.id]; let mont; await j.effets.sort(V_, R.element, pts, this.#equipe(), (x, z) => this.sol(x, z), { coup: () => { mont = this.#montrer(ev); } }); await mont; }
    await attendre(260);
  }
  #cibles(ev, i) { const L = [...new Set(ev.filter(e => e.sur === 'e' && ['degats', 'etat'].includes(e.type)).map(e => e.i))]; return (L.length ? L : [i ?? 0]).map(k => this.A[k].base.clone()); }
  #equipe() { return [this.j.lior, ...this.F].map(a => a.base.clone()); }
  // ---- composer un sort : les trois notes se jouent, une à une. Lire un sort du grimoire sans se tromper le rend plus fort.
  #atelier() {
    const c = this.c, j = this.j, P = actionsPossibles(c); if (reglage.auto) return Promise.resolve(reglage.sort(this)); this.vue('atelier');
    return new Promise(fin => {
      let lu = null, joue = [], faute = false; const por = el('div.por'), h = el('h3'), p = el('p'), rec = el('div.recettes', { 'aria-label': 'Sorts de ton grimoire' }), K = clavier(P.notes, x => jouer(x)), go = el('button.b.fort', { disabled: true, onclick: () => clore({ notes: joue, lecture: lu && !faute ? 'parfaite' : null }) }, 'Lancer');
      const connus = [...new Set([...j.s.grimoire.favoris, ...c.grimoire])].map(k => sort(k.split(' '))).filter(s => s && s.notes.every(n => P.notes.includes(n)));
      const maj = () => { const s = joue.length === 3 ? sort(joue) : lu && sort(lu), v = lu ?? joue; por.replaceChildren(document.createRange().createContextualFragment(v.length ? portee(v, { faites: lu ? joue.length : 0 }).html : portee(['Soupir', 'Soupir', 'Soupir']).html)); por.querySelectorAll('text').forEach(t => { if (t.textContent === 'chut') t.remove(); }); h.textContent = s ? s.nom : lu ? '' : 'Compose trois notes'; p.innerHTML = s ? `${net(s.effet)} <b>${s.cout} souffle${s.cout > 1 ? 's' : ''}</b>${lu && !faute ? ' · lu sans erreur : +25 %' : ''}` : 'Chaque note est un élément. Essaie des mélanges, ou choisis un sort et lis-le sur la portée.'; go.disabled = joue.length < 3 || !s || s.cout > c.souffle; go.textContent = s && s.cout > c.souffle ? 'Pas assez de souffle' : 'Lancer'; rec.replaceChildren(...connus.map(s => el('button', { 'aria-pressed': lu === s.notes, onclick: () => { lu = lu === s.notes ? null : s.notes; joue = []; faute = false; maj(); } }, { html: icElement(s.element).replace('<svg', '<svg width="20" height="20"') }, s.nom))); rec.style.display = connus.length ? '' : 'none'; };
      const jouer = x => { j.son.note(x); if (joue.length >= 3) { joue = []; faute = false; } if (lu) { const attendu = lu[joue.length], juste = x === attendu; j.apprendre(attendu, juste); if (!juste) { faute = true; j.son.effet('refus'); p.innerHTML = `C’est un <b>${attendu}</b>, ${PORTEE[attendu].ou}.`; return; } } joue = [...joue, x]; maj(); };
      const clore = r => { lache(); n.remove(); fin(r); }, lache = ecouter(e => { if (K.touche(e)) return true; if (e.key === 'Enter' && !go.disabled) { go.click(); return true; } if (e.key === 'Backspace') { joue = joue.slice(0, -1); maj(); return true; } if (e.key === 'Escape') { clore(null); return true; } });
      const n = poser(el('div.atelier', { role: 'dialog', 'aria-label': 'Composer un sort' }, el('div.haut', {}, por, el('div.desc', {}, h, p)), rec, K.n, el('div', { style: { display: 'flex', gap: '12px', 'justify-content': 'center', 'flex-wrap': 'wrap' } }, el('button.b', { onclick: () => clore(null) }, 'Retour'), el('button.b', { onclick: () => { joue = []; faute = false; lu = null; maj(); } }, 'Effacer'), go))); maj();
    });
  }
  async #lancer(r, s, i) {
    const j = this.j, c = this.c, ev = agirLior(c, { type: 'sort', notes: r.notes, cible: i, lecture: r.lecture }), pts = this.#cibles(ev, i), a = this.tete(j.lior), m = s.cible === 'equipe' ? a.clone().add(V(0, 1.5, -1.5)) : pts[0].clone().add(V(0, 1.6, 0));
    this.vue('lior'); j.lior.jouer('attaque'); this.bandeau(s.nom); j.son.motif(r.notes, .17); this.F.find((_, k) => this.c.echos[k].id === 'lyrea')?.jouer('attaque'); j.effets.portee(a.clone().add(V(.3, .3, -.4)), m, r.notes.map((n, k) => [.3 + k * .2, PORTEE[n].h, COULEURS[n]])); await attendre(620); this.vue('large'); j.son.effet(`sort_${s.element}`); await attendre(180);
    let mont; await j.effets.sort(s.visuel, s.element, pts, this.#equipe(), (x, z) => this.sol(x, z), { coup: () => { this.secouer(.8); mont = this.#montrer(ev); } }); await mont; await attendre(200);
  }
  async #ultime() {
    const j = this.j; this.#cacher(true); const b = poser(el('div.bandes')); this.vue('face'); j.lior.mine('chant', 2.4); j.lior.jouer('charge'); j.son.effet('ultime'); this.bandeau('Symphonie !'); j.effets.grains(this.tete(j.lior, .3), 90, '#ffe07a', { v: 3, g: 0, haut: 2.4, d: 1.6, r: 1.6, t: .3 }); await attendre(1150);
    for (const [k, a] of this.F.entries()) if (!this.c.echos[k].ko) { a.jouer('attaque'); j.effets.onde(a.base.clone().add(V(0, .1, 0)), ELEMENT[REGLES[a.id].element][1], 3, .8); await attendre(230); } this.vue('large'); const ev = agirLior(this.c, { type: 'ultime' }), C = this.#cibles(ev, 0);
    for (let k = 0; k < 14; k++) { const s = [j.lior, ...this.F][k % (1 + this.F.length)], d = C[k % C.length].clone().add(V(0, 1.2, 0)); j.effets.note(this.tete(s), d, Object.values(COULEURS)[k % 7], .55); await attendre(65); } await attendre(330); this.eclat('#fff6d8'); this.secouer(1.4); C.forEach(p => { j.effets.onde(p.clone().add(V(0, .2, 0)), '#ffe07a', 6, .9); j.effets.grains(p.clone().add(V(0, 1.2, 0)), 80, '#ffe9a0', { v: 7, t: .4, d: 1.1 }); }); b.remove(); this.#cacher(false); await this.#montrer(ev); await attendre(500);
  }
  // ---- les ennemis
  async #tourEnnemis(tuto) {
    const c = this.c, j = this.j; this.vue('garde'); await attendre(350);
    for (const at of preparerEnnemis(c)) {
      if (issue(c)) break; const a = this.A[at.de]; if (c.ennemis[at.de].vaincu) continue; if (at.notes) { await this.#duel(at, a); continue; }
      const L = at.cible === 'lior' || c.echos[at.cible].ko ? j.lior : this.F[at.cible]; this.bandeau(`${c.ennemis[at.de].nom} : ${at.nom}`); a.jouer('charge'); if (at.grand) { j.son.effet('charge'); j.effets.onde(a.base.clone().add(V(0, .1, 0)), '#ff7a5a', 4, 1); } await attendre(at.grand ? 700 : 420);
      if (tuto) { await dire([['', at.geste === 'parade' ? 'Ce coup se pare : appuie sur « Parer » quand le cercle touche l’anneau. Pile au bon moment, tu renvoies les vibrations !' : 'Ce coup s’esquive : appuie sur « Esquiver » quand le cercle touche l’anneau. Pile au bon moment, tu gagnes une action de plus.']], { son: j.son }); tuto = false; }
      let parti = 0; const partir = () => { if (!parti) { parti = performance.now(); this.bond(a, L.base, this.o.boss ? .4 : .7, .6); } };
      const g = await this.geste(L, [['parade', 'Parer', 'parade', [' ', 'enter', 'p', 'arrowleft']], ['esquive', 'Esquiver', 'esquive', ['shift', 'e', 'arrowright']]], at.geste, { aide: true, min: at.grand ? 1.15 : .9, elan: () => partir() });
      // l'ennemi s'élance juste avant le tempo : son coup arrive un instant après le geste, jamais avant
      partir(); await attendre(max(0, 450 - (performance.now() - parti))); if (g === 'parfait') { j.son.effet(at.geste); j.effets.choc(this.tete(L), at.geste === 'parade' ? '#8fd0ff' : '#c8ffe0', 1.5, j.cam); this.eclat(at.geste === 'parade' ? '#bfe4ff' : '#d8ffe8'); if (L === j.lior) L.mine('joie', 1); if (at.geste === 'esquive') { L.elan = { vers: L.base.clone().add(V(1.5, 0, .7)), f: 1, h: .4, d: .55, t: 0 }; this.j.ralenti = .45; } } else if (g === 'bien') j.son.effet(at.geste);
      await this.#montrer(subir(c, at, g)); await attendre(420);
    }
    j.lior.jouer(c.lior.pv > 0 ? 'repos' : 'vaincu'); this.vue('large');
  }
  // ---- duel : la phrase s'écrit et s'entend, le joueur la rejoue
  async #duel(at, a) {
    const j = this.j; this.vue('ennemis'); a.jouer('attaque'); this.bandeau('Réponds à sa mélodie'); await attendre(500);
    at.notes.forEach((n, k) => setTimeout(() => { j.son.note(n, { volume: .7 }); j.effets.note(this.tete(a, .75), this.tete(j.lior), COULEURS[n], .9); }, k * 480 * reglage.pas)); await attendre(1500); this.vue('garde');
    const rep = reglage.auto ? (reglage.auto('duel') ? at.notes : ['Do', 'Do', 'Do']) : await new Promise(fin => { let L = []; const por = el('div.por', {}, portee(at.notes)), K = clavier(this.j.s.notes, x => { if (L.length > 2) return; j.son.note(x); j.apprendre(at.notes[L.length], x === at.notes[L.length]); L.push(x); por.replaceChildren(document.createRange().createContextualFragment(portee(at.notes, { faites: L.length }).html)); if (L.length === 3) { lache(); setTimeout(() => { n.remove(); fin(L); }, 260); } }), re = el('button.b', { onclick: () => j.son.motif(at.notes, .42) }, { html: icone('note') }, 'Réécouter'), lache = ecouter(e => K.touche(e)), n = poser(el('div.atelier', { role: 'dialog', 'aria-label': 'Duel musical' }, el('div.haut', {}, por, el('div.desc', {}, el('h3', {}, 'Duel'), el('p', {}, 'Rejoue ces trois notes, dans l’ordre. Prends ton temps.')), re), K.n)); });
    const ev = subir(this.c, at, rep); if (ev.some(e => e.type === 'duel' && e.reussi)) { j.lior.jouer('attaque'); for (const n of rep) j.effets.note(this.tete(j.lior), this.tete(a), COULEURS[n], .5); await attendre(480); } await this.#montrer(ev); await attendre(400);
  }
  async #fin(i) {
    const j = this.j; this.tour(-1);
    if (i === 'victoire') { this.vue('face'); j.lior.mine('rire', 3); j.son.effet('victoire'); this.F.forEach((a, k) => { if (!this.c.echos[k].ko) a.jouer('attaque'); }); for (let k = 0; k < 3; k++) j.effets.grains(this.tete(j.lior, .8), 34, Object.values(COULEURS)[k * 2], { v: 3, haut: 3, g: -2.5, d: 1.8, r: 1.2 }); this.bandeau(this.o.boss ? 'La mélodie est libre' : 'Victoire'); await attendre(1900); }
    else { j.lior.jouer('vaincu'); j.son.effet('defaite'); this.bandeau('Le silence retombe…'); await attendre(2200); }
    return i;
  }
  liberer() { for (const n of [this.h?.eq, this.h?.fo, ...(this.N ?? []).map(x => x.d), ...(this.V ?? []).map(v => v[0])]) n?.remove(); document.querySelectorAll('.bandeau,.anneau,.reflexe,.atelier,.commandes,.bandes').forEach(n => n.remove()); this.A?.forEach(a => a.liberer()); this.rival?.liberer(); for (const a of [this.j.lior, ...(this.F ?? [])]) { a.base = a.elan = null; a.etat = 'x'; a.jouer('repos'); a.g.scale.setScalar(1); } }
}
