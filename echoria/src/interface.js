// Petits outils d'interface : éléments, dialogues, choix, annonces, icônes.
import { svgLecture, neuve, PORTEE } from './lecture.js';
export const ui = document.getElementById('ui');
export const COULEURS = { Do: '#c98a52', Ré: '#58b8f0', Mi: '#ff7a4d', Fa: '#7fd6a8', Sol: '#ffd24a', La: '#fff0b8', Si: '#a98be8' };
export const ELEMENT = { terre: ['Terre', '#c98a52'], eau: ['Eau', '#58b8f0'], feu: ['Feu', '#ff7a4d'], vent: ['Vent', '#7fd6a8'], foudre: ['Foudre', '#ffd24a'], lumiere: ['Lumière', '#fff0b8'], ombre: ['Ombre', '#a98be8'] };
const D = {
  terre: '<path d="M3 20L9 7l4 7 3-4 5 10z"/>', eau: '<path d="M12 3c4 6 7 9 7 12a7 7 0 0 1-14 0c0-3 3-6 7-12z"/>', feu: '<path d="M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 2-6 1-10z"/>',
  vent: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h8" fill="none" stroke-width="2.4"/>', foudre: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>', lumiere: '<path d="M12 2l2.4 7.2L22 12l-7.6 2.6L12 22l-2.4-7.4L2 12l7.6-2.8z"/>', ombre: '<path d="M15 3a9 9 0 1 0 6 14A8 8 0 0 1 15 3z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke-width="2.8"/>', carte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke-width="2"/>', croix: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke-width="3"/>', parade: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5z"/>',
  esquive: '<path d="M4 12h9M8 6l6 6-6 6M14 5l6 7-6 7" fill="none" stroke-width="2.8"/>', note: '<path d="M9 18V5l10-2v13"  fill="none" stroke-width="2.4"/><ellipse cx="6.5" cy="18" rx="3.2" ry="2.5"/><ellipse cx="16.5" cy="16" rx="3.2" ry="2.5"/>', maison: '<path d="M3 12l9-9 9 9h-3v8h-5v-5h-2v5H6v-8z"/>', etoile: '<path d="M12 2l3 7 7 .6-5.4 4.8L18.4 22 12 18l-6.4 4 1.8-7.6L2 9.6 9 9z"/>', pointe: '<path d="M12 40L2 22a12 12 0 1 1 20 0z"/>' };
export const icone = (n, c) => `<svg viewBox="0 0 24 ${n === 'pointe' ? 42 : 24}" aria-hidden="true" fill="${c ?? 'currentColor'}" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">${D[n] ?? ''}</svg>`;
export const icElement = e => icone(e, ELEMENT[e]?.[1]);
// el('button.b.fort', { onclick, disabled }, enfants…) : une chaîne est du texte, { html } du balisage écrit par le jeu
export function el(sel, props = {}, ...enfants) {
  const [t, ...cl] = sel.split('.'), n = document.createElement(t || 'div'); if (cl.length) n.className = cl.join(' '); if (t === 'button') n.type = 'button';
  for (const [k, v] of Object.entries(props)) { if (v === undefined || v === null) continue; if (k === 'style') for (const [a, b] of Object.entries(v)) n.style.setProperty(a, b); else if (k in n && !k.startsWith('aria')) n[k] = v; else n.setAttribute(k, v); }
  for (const e of enfants.flat()) if (e || e === 0) n.append(e.html !== undefined ? document.createRange().createContextualFragment(e.html) : e); return n;
}
export const poser = (n, ou = ui) => { ou.append(n); return n; };
export const attendre = ms => new Promise(r => setTimeout(r, ms * reglage.pas));
export const reglage = { pas: 1, lent: 26 }; // pas : 0 pour les robots de test
let progres = neuve(), noms = 'progres'; export const lier = (l, n = 'progres') => { progres = l; noms = n; };
export const portee = (notes, o = {}) => ({ html: svgLecture(notes, o.noms ? Object.fromEntries(Object.keys(PORTEE).map(n => [n, 0])) : progres, o.noms ? 'toujours' : noms, COULEURS, false, o.faites ?? 0) });

// touches du clavier, au sommet de la pile seulement
const pile = []; export const ecouter = f => { pile.push(f); return () => { const i = pile.indexOf(f); if (i >= 0) pile.splice(i, 1); }; };
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return; const f = pile.at(-1); if (f && f(e) === true) e.preventDefault(); });

// ---- dialogue : une ligne à la fois ; appuyer termine la phrase, puis passe à la suivante
export async function dire(lignes, { surLigne, son } = {}) {
  for (const [qui, texte, plus] of lignes ?? []) {
    surLigne?.(qui, texte, plus); if (plus?.notes) son?.motif?.(plus.notes, .34);
    await new Promise(fin => {
      const p = el('p'), s = el('i.suite'), b = el('button.dial' + (qui ? '' : '.recit'), { 'aria-label': `${qui ? qui + ' : ' : ''}${texte}` }, qui && el('span.qui', {}, qui), plus?.notes && el('div.notes', {}, portee(plus.notes)), p); poser(b);
      const mots = [...texte]; let i = 0, h; const pas = () => { i += 1; p.textContent = mots.slice(0, i).join(''); if (i >= mots.length) { fini(); return; } h = setTimeout(pas, /[.!?…]/.test(mots[i - 1]) ? 190 : reglage.lent); }; let pret = false;
      const fini = () => { clearTimeout(h); p.textContent = texte; pret = true; b.append(s); }, suite = () => { if (!pret) return fini(); lache(); b.remove(); son?.effet?.('menu'); fin(); }, lache = ecouter(e => { if ([' ', 'Enter', 'e', 'E'].includes(e.key)) { if (!e.repeat) suite(); return true; } if (e.key === 'Escape') { fini(); suite(); return true; } });
      b.onclick = suite; if (reglage.pas && reglage.lent) pas(); else fini(); if (!reglage.pas) setTimeout(suite, 0);
    });
  }
}
// ---- choix : renvoie le rang de l'option
export function choisir(question, options, { son } = {}) {
  return new Promise(fin => { const lache = ecouter(e => { const i = +e.key - 1; if (options[i]) { prendre(i); return true; } }), prendre = i => { lache(); d.remove(); son?.effet?.('valider'); fin(i); };
    const d = poser(el('div.choix', { role: 'dialog', 'aria-label': question }, el('h2', {}, question), options.map((o, i) => el('button.b', { onclick: () => prendre(i) }, o)))); d.querySelector('button').focus({ preventScroll: true }); if (reglage.robot) setTimeout(() => prendre(reglage.robot(question, options) ?? 0), 0); });
}
export function annoncer(titre, sous) { const n = poser(el('div.annonce.passe', {}, el('h2', {}, titre), sous && el('p', {}, sous))); setTimeout(() => n.remove(), 3200); }
let tas; export function toast(html) { tas ??= el('div.toasts.passe', { 'aria-live': 'polite' }); ui.append(tas); const n = el('div.toast', {}, { html }); tas.append(n); setTimeout(() => n.remove(), 4200); }
export const net = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// ---- feuille : un menu plein écran. dessine(corps, fermer, refaire)
export function feuille(titre, dessine, { onglets, pied, large } = {}) {
  return new Promise(fin => { let o = onglets?.[0]?.[0]; const corps = el('div.corps'), barre = onglets && el('div.onglets', { role: 'tablist' }), bas = el('footer');
    const lache = ecouter(e => { if (e.key === 'Escape') { fermer(); return true; } }), fermer = v => { lache(); f.remove(); fin(v); }, refaire = () => { const y = corps.scrollTop; corps.replaceChildren(); barre?.replaceChildren(...onglets.map(([k, n]) => el('button', { role: 'tab', 'aria-selected': k === o, onclick: () => { o = k; refaire(); corps.scrollTop = 0; } }, n))); dessine(corps, fermer, refaire, o); if (pied) bas.replaceChildren(...pied(fermer, refaire).filter(Boolean)); corps.scrollTop = y; };
    const f = el('div.feuille', { role: 'dialog', 'aria-label': titre }, el('section.page', large ? { style: { width: 'min(1060px,100%)' } } : {}, el('header', {}, el('h2', {}, titre), el('button.b.rond', { 'aria-label': 'Fermer', onclick: () => fermer() }, { html: icone('croix') })), barre, corps, pied && bas)); poser(f); refaire(); });
}
// ---- clavier de sept notes. surNote(note) ; renvoie { n, allumer, activer }
export const TOUCHES = { q: 'Do', s: 'Ré', d: 'Mi', f: 'Fa', g: 'Sol', h: 'La', j: 'Si', a: 'Do', 1: 'Do', 2: 'Ré', 3: 'Mi', 4: 'Fa', 5: 'Sol', 6: 'La', 7: 'Si' };
const ELN = { Do: 'terre', Ré: 'eau', Mi: 'feu', Fa: 'vent', Sol: 'foudre', La: 'lumiere', Si: 'ombre' };
export function clavier(dispo, surNote) {
  const T = {}, n = el('div.clavier'); for (const x of Object.keys(COULEURS)) n.append(T[x] = el('button.touche', { disabled: !dispo.includes(x), 'aria-label': `${x}, ${ELEMENT[ELN[x]][0]}`, style: { '--c': COULEURS[x] }, onpointerdown: e => { e.preventDefault(); if (!T[x].disabled) frapper(x); }, onclick: e => { if (!e.detail) frapper(x); } }, { html: icone(ELN[x], 'rgba(28,20,48,.75)') }, x));
  const frapper = x => { T[x].classList.add('enfonce'); setTimeout(() => T[x].classList.remove('enfonce'), 130); surNote(x); };
  return { n, touche: e => { const x = TOUCHES[e.key.toLowerCase()]; if (!x || e.repeat || T[x].disabled) return false; frapper(x); return true; }, activer: d => { for (const x in T) T[x].disabled = !d.includes(x); } };
}
