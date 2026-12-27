const CLE = 'conservatoire-echos-1';
export const neuf = () => ({ salle: 0, notes: [], echos: [], apaises: 0, vaincus: 0, duree: 0, tacet: null });
const base = { reglages: { volume: .8, luminosite: 1, qualite: 'auto', secousses: true, rythme: true }, partie: null };
export function lire() { try { const d = JSON.parse(localStorage.getItem(CLE)) || {}; return { reglages: { ...base.reglages, ...d.reglages }, partie: d.partie && Number.isInteger(d.partie.salle) && d.partie.salle >= 0 && d.partie.salle < 4 ? { ...neuf(), ...d.partie } : null }; } catch { return structuredClone(base); } }
export function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch { /* stockage refusé : on joue sans sauvegarde */ } }
