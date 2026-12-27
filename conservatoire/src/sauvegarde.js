import { neuve, valider } from './lecture.js'; import { validerRecords } from './entrainement.js';
const CLE = 'conservatoire-echos-1';
export const neuf = () => ({ salle: 0, notes: [], echos: [], apaises: 0, vaincus: 0, duree: 0, tacet: null });
// départ du deuxième (1) ou du troisième (2) mouvement ; un choix inconnu compte comme une écoute
export const depart = (m, d) => ({ ...neuf(), salle: m * 4, notes: m === 1 ? ['Do', 'Mi', 'Sol', 'La'] : ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], tacet: d.tacet ?? true, fermata: d.fermata ?? true, vu: true });
const base = { reglages: { volume: .8, luminosite: 1, qualite: 'auto', secousses: true, rythme: true, noms: 'progres', niveau: 'normale', clef: 'sol' }, partie: null, lecture: neuve(), tacet: null, fermata: null, records: validerRecords(), lectureFa: neuve(), recordsFa: validerRecords() };
export function lire() { try { const d = JSON.parse(localStorage.getItem(CLE)) || {}; return { reglages: { ...base.reglages, ...d.reglages }, partie: d.partie && Number.isInteger(d.partie.salle) && d.partie.salle >= 0 && d.partie.salle < 12 ? { ...neuf(), ...d.partie } : null, lecture: valider(d.lecture), records: validerRecords(d.records), lectureFa: valider(d.lectureFa), recordsFa: validerRecords(d.recordsFa), ...Object.fromEntries(['tacet', 'fermata'].map(k => [k, typeof d[k] === 'boolean' ? d[k] : null])) }; } catch { return structuredClone(base); } }
export function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage refusé : on joue sans sauvegarde */ } }
