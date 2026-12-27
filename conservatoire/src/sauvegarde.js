import { neuve, valider } from './lecture.js';
const CLE = 'conservatoire-echos-1';
export const neuf = () => ({ salle: 0, notes: [], echos: [], apaises: 0, vaincus: 0, duree: 0, tacet: null });
export const deuxieme = tacet => ({ ...neuf(), salle: 4, notes: ['Do', 'Mi', 'Sol', 'La'], tacet, vu: true });
const base = { reglages: { volume: .8, luminosite: 1, qualite: 'auto', secousses: true, rythme: true, noms: 'progres' }, partie: null, lecture: neuve(), tacet: null };
export function lire() { try { const d = JSON.parse(localStorage.getItem(CLE)) || {}; return { reglages: { ...base.reglages, ...d.reglages }, partie: d.partie && Number.isInteger(d.partie.salle) && d.partie.salle >= 0 && d.partie.salle < 8 ? { ...neuf(), ...d.partie } : null, lecture: valider(d.lecture), tacet: typeof d.tacet === 'boolean' ? d.tacet : null }; } catch { return structuredClone(base); } }
export function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage refusé : on joue sans sauvegarde */ } }
