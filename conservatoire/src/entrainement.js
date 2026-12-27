// Entraînement à la lecture : quelles notes demander, dans quel ordre, et le bilan. Aucune dépendance à l'affichage.
// Une carte est une note dans une clé, par exemple « fa:Do ».
import { NOTES } from './regles.js'; import { DIESES, BEMOLS, demi, nat, signe } from './lecture.js';
export const PALIERS = {
  trois: { nom: 'Trois repères', detail: 'Do, Mi, Sol', notes: ['Do', 'Mi', 'Sol'], questions: 12, long: 1 },
  cinq: { nom: 'Cinq notes', detail: 'de Do à Sol', notes: NOTES.slice(0, 5), questions: 15, long: 1 },
  gamme: { nom: 'Toute la gamme', detail: 'de Do à Si', notes: NOTES, questions: 20, long: 1 },
  phrases: { nom: 'Petites phrases', detail: 'quatre notes à la suite', notes: NOTES, questions: 6, long: 4 },
};
// les notes voisines sans altération restent dans le jeu : il faut vraiment regarder le signe
const ordre = l => [...l].sort((a, b) => NOTES.indexOf(nat(a)) - NOTES.indexOf(nat(b)) || signe(a).length - signe(b).length);
export const ALTERES = {
  dieses: { nom: 'Les dièses', detail: 'Do♯ Ré♯ Fa♯ Sol♯ La♯', notes: ordre([...DIESES, 'Do', 'Ré', 'Fa', 'Sol', 'La']), questions: 18, long: 1, alter: true },
  bemols: { nom: 'Les bémols', detail: 'Ré♭ Mi♭ Sol♭ La♭ Si♭', notes: ordre([...BEMOLS, 'Ré', 'Mi', 'Sol', 'La', 'Si']), questions: 18, long: 1, alter: true },
  noires: { nom: 'Dièses et bémols', detail: 'tout mélangé', notes: ordre([...NOTES, ...DIESES, ...BEMOLS]), questions: 26, long: 1, alter: true },
  phrasesnoires: { nom: 'Phrases en couleurs', detail: 'quatre notes à la suite', notes: ordre([...NOTES, ...DIESES, ...BEMOLS]), questions: 6, long: 4, alter: true },
};
export const CLEFS = ['sol', 'fa', 'deux'];
// en clé de fa, les repères sont le Fa que montre la clé, et ses voisins d'accord
const FA = { ...PALIERS, trois: { ...PALIERS.trois, detail: 'Do, Fa, La', notes: ['Do', 'Fa', 'La'] } };
const DEUX = {
  trois: { ...PALIERS.trois, nom: 'Six repères', detail: 'trois dans chaque clé', questions: 16 }, cinq: { ...PALIERS.cinq, detail: 'de Do à Sol, dans chaque clé', questions: 20 },
  gamme: { ...PALIERS.gamme, detail: 'de Do à Si, dans chaque clé', questions: 28 }, phrases: { ...PALIERS.phrases, detail: 'quatre notes, d’une main à l’autre' } };
export const paliers = (clef = 'sol') => ({ ...(({ fa: FA, deux: DEUX })[clef] || PALIERS), ...ALTERES });
export const suivant = cle => { const l = Object.keys(paliers()); return l[l.indexOf(cle) + 1] ?? null; };
const lire = id => { const [clef, note] = id.split(':'); return { clef, note }; }, niveau = (l, id) => { const { clef, note } = lire(id); return l.lectures[clef][note]; };
// une carte peu connue ou ratée revient plus souvent ; jamais deux fois la même de suite
function tirer(l, avant, q) {
  let choix = l.cartes.filter(c => c !== avant); const connues = choix.filter(c => l.vues.has(c) || niveau(l, c) > 0); if (l.long === 1 && connues.length > 1) choix = connues;
  // dans une phrase altérée, une même place ne sert qu'une fois : sinon il faudrait un bécarre
  if (l.alter && l.long > 1) choix = choix.filter(c => !q.some(d => nat(d) === nat(c)));
  const poids = choix.map(c => (1 + (8 - niveau(l, c)) / 4 + 2 * (l.ratees[c] || 0)) * (signe(lire(c).note) ? 2 : 1)); let x = l.hasard() * poids.reduce((a, b) => a + b, 0);
  return choix[Math.max(0, poids.findIndex(p => (x -= p) < 0))];
}
function poser(l) {
  const avant = l.suite?.at(-1), q = []; l.k = 0; l.faute = false; const inconnue = c => l.long === 1 && !l.vues.has(c) && niveau(l, c) === 0;
  const neuve = l.vues.size < l.questions * .6 && l.cartes.find(c => c !== avant && inconnue(c)), retour = l.arevoir.findIndex(r => r.des <= l.fait && r.carte !== avant);
  if (retour >= 0) q.push(l.arevoir.splice(retour, 1)[0].carte); else if (neuve) q.push(neuve);
  while (q.length < l.long) q.push(tirer(l, q.at(-1) ?? avant, q));
  l.presente = inconnue(q[0]); l.suite = q; l.question = q.map(c => lire(c).note); l.clefs = q.map(c => lire(c).clef); q.forEach(c => l.vues.add(c));
}
export function creer(cle, lectures, hasard = Math.random, clef = 'sol') { // lectures : { sol, fa }, les progrès de chaque clé
  const P = paliers(clef)[cle], de = c => paliers(c)[cle].notes.map(n => `${c}:${n}`), cartes = clef === 'deux' ? de('sol').flatMap((c, i) => [c, de('fa')[i]]) : de(clef); // une main puis l'autre, pour découvrir les deux clés ensemble
  const l = { cle, clef, ...P, cartes, notes: NOTES.filter(n => P.alter || cartes.some(c => lire(c).note === n)), lectures, hasard, suite: null, k: 0, fait: 0, faute: false, presente: false, vues: new Set, arevoir: [], ratees: {}, lues: 0, justes: 0, temps: 0, fini: false }; poser(l); return l;
}
export const attendue = l => l.question[l.k];
// Renvoie { juste, note, clef, compte } ; « compte » : vrai seulement au premier essai d'une note que l'on n'a pas montrée
export function repondre(l, note, secondes = 0) {
  if (l.fini) return null; const n = attendue(l), carte = l.suite[l.k], clef = l.clefs[l.k], juste = demi(note) === demi(n), compte = !l.presente && !l.faute;
  if (compte) { l.lues++; if (juste) { l.justes++; l.temps += Math.min(secondes, 15); } else { l.ratees[carte] = (l.ratees[carte] || 0) + 1; if (l.long === 1) l.arevoir.push({ carte, des: l.fait + 3 }); } }
  if (!juste) { l.faute = true; return { juste, note: n, clef, compte }; }
  l.faute = false; if (++l.k === l.question.length) { l.fait++; if (l.fait >= l.questions) l.fini = true; else poser(l); }
  return { juste, note: n, clef, compte };
}
export function bilan(l) {
  const taux = l.lues ? Math.round(l.justes / l.lues * 100) : 100;
  return { lues: l.lues, justes: l.justes, taux, secondes: l.justes ? l.temps / l.justes : 0, revoir: l.cartes.filter(c => l.ratees[c]).sort((a, b) => l.ratees[b] - l.ratees[a]).map(lire), conseil: taux >= 85 ? suivant(l.cle) : null };
}
export const validerRecords = r => Object.fromEntries(Object.keys(paliers()).map(c => [c, Number.isFinite(r?.[c]) ? Math.max(0, Math.min(100, Math.round(r[c]))) : null]));
