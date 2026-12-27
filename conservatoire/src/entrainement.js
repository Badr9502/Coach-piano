// Entraînement à la lecture : quelles notes demander, dans quel ordre, et le bilan. Aucune dépendance à l'affichage.
import { NOTES } from './regles.js';
export const PALIERS = {
  trois: { nom: 'Trois repères', detail: 'Do, Mi, Sol', notes: ['Do', 'Mi', 'Sol'], questions: 12, long: 1 },
  cinq: { nom: 'Cinq notes', detail: 'de Do à Sol', notes: NOTES.slice(0, 5), questions: 15, long: 1 },
  gamme: { nom: 'Toute la gamme', detail: 'de Do à Si', notes: NOTES, questions: 20, long: 1 },
  phrases: { nom: 'Petites phrases', detail: 'quatre notes à la suite', notes: NOTES, questions: 6, long: 4 },
};
// en clé de fa, les repères sont le Fa que montre la clé, et ses voisins d'accord
export const paliers = (clef = 'sol') => clef === 'fa' ? { ...PALIERS, trois: { ...PALIERS.trois, detail: 'Do, Fa, La', notes: ['Do', 'Fa', 'La'] } } : PALIERS;
export const suivant = cle => { const l = Object.keys(PALIERS); return l[l.indexOf(cle) + 1] ?? null; };
// une note peu connue ou ratée revient plus souvent ; jamais deux fois la même de suite
function tirer(l, avant) {
  const choix = l.notes.filter(n => n !== avant), poids = choix.map(n => 1 + (8 - l.lecture[n]) / 4 + 2 * (l.ratees[n] || 0)); let x = l.hasard() * poids.reduce((a, b) => a + b, 0);
  return choix[Math.max(0, poids.findIndex(p => (x -= p) < 0))];
}
function poser(l) {
  const avant = l.question?.at(-1), q = []; l.k = 0; l.faute = false;
  const neuve = l.long === 1 && l.notes.find(n => !l.vues.has(n) && l.lecture[n] === 0), retour = l.arevoir.findIndex(r => r.des <= l.fait && r.note !== avant);
  if (retour >= 0) q.push(l.arevoir.splice(retour, 1)[0].note); else if (neuve && neuve !== avant) q.push(neuve);
  while (q.length < l.long) q.push(tirer(l, q.at(-1) ?? avant));
  l.presente = l.long === 1 && !l.vues.has(q[0]) && l.lecture[q[0]] === 0; l.question = q; q.forEach(n => l.vues.add(n));
}
export function creer(cle, lecture, hasard = Math.random, clef = 'sol') {
  const P = paliers(clef)[cle], l = { cle, clef, ...P, lecture, hasard, question: null, k: 0, fait: 0, faute: false, presente: false, vues: new Set, arevoir: [], ratees: {}, lues: 0, justes: 0, temps: 0, fini: false }; poser(l); return l;
}
export const attendue = l => l.question[l.k];
// Renvoie { juste, note, compte } ; « compte » : vrai seulement au premier essai d'une note que l'on n'a pas montrée
export function repondre(l, note, secondes = 0) {
  if (l.fini) return null; const n = attendue(l), juste = note === n, compte = !l.presente && !l.faute;
  if (compte) { l.lues++; if (juste) { l.justes++; l.temps += Math.min(secondes, 15); } else { l.ratees[n] = (l.ratees[n] || 0) + 1; if (l.long === 1) l.arevoir.push({ note: n, des: l.fait + 3 }); } }
  if (!juste) { l.faute = true; return { juste, note: n, compte }; }
  l.faute = false; if (++l.k === l.question.length) { l.fait++; if (l.fait >= l.questions) l.fini = true; else poser(l); }
  return { juste, note: n, compte };
}
export function bilan(l) {
  const taux = l.lues ? Math.round(l.justes / l.lues * 100) : 100;
  return { lues: l.lues, justes: l.justes, taux, secondes: l.justes ? l.temps / l.justes : 0, revoir: l.notes.filter(n => l.ratees[n]).sort((a, b) => l.ratees[b] - l.ratees[a]), conseil: taux >= 85 ? suivant(l.cle) : null };
}
export const validerRecords = r => Object.fromEntries(Object.keys(PALIERS).map(c => [c, Number.isFinite(r?.[c]) ? Math.max(0, Math.min(100, Math.round(r[c]))) : null]));
