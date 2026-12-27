// La partie : une valeur simple, sans affichage ni son. Tout contenu abîmé est réparé, jamais refusé.
import { neuve as lectureNeuve, valider as validerLecture } from './lecture.js';
import { NOTES, ORDRE, ETAPES, REGIONS, ECHOS, FINAL, CONSERVATOIRE, EFFETS_CHOIX, SEUILS_LIEN, SEUILS_STADE } from './histoire.js';

export const CLE = 'echoria-1';
export const VERSION = 1;
const MAX_OR = 999999, MAX_FAVORIS = 7, MAX_PARTITIONS = 30, MAX_NOTES = 32;

const INSTRUMENTS = ORDRE.map(id => REGIONS[id].instrument.id);
const DECORATIONS = CONSERVATOIRE.decorations.map(d => d.id);
const ADVERSAIRES = CONSERVATOIRE.tournoi.adversaires.map(a => a.id);
const FINS = Object.keys(FINAL.fins);
const REGLAGES = {
  volume: 0.8, luminosite: 1, qualite: 'auto', secousses: true, rythme: true, noms: 'progres', niveau: 'normale'
};
const VALEURS = { qualite: ['auto', 'basse', 'moyenne', 'haute'], noms: ['progres', 'toujours', 'jamais'], niveau: ['douce', 'normale', 'virtuose'] };
const BORNES = { volume: [0, 1], luminosite: [0.5, 1.5] };

export function neuve() {
  return {
    version: VERSION,
    commencee: false,          // l'introduction a été vue
    region: 'sylvaria',        // région en cours ; le conservatoire est un lieu à part
    lieu: 'region',            // 'region' | 'conservatoire' | 'final'
    heure: 9,                  // heure du monde, 0 à 24
    regions: Object.fromEntries(ORDRE.map(id => [id, { faits: [], pnj: [false, false], rare: false }])), // faits : étapes d'ETAPES accomplies
    notes: [],                 // notes connues, dans l'ordre de la gamme
    echos: {},                 // { lyrea: { stade: 1..3, lien: 0..100, scenes: nombre de scènes de lien vues } }
    equipe: [],                // trois Échos au plus
    instruments: [],
    choix: {},                 // { sylvaria: 'chaises', … }
    melodies: [],              // régions dont la mélodie est recueillie
    grimoire: { decouverts: [], favoris: [] }, // clés « Mi Fa Mi »
    or: 0,
    decorations: { achetees: [], posees: [] }, // posees : { id, x, z, angle }
    reglages: { ...REGLAGES },
    lecture: lectureNeuve(),   // progrès de lecture, note par note
    concerts: { donnes: 0, record: 0 },
    tournoi: { battus: [], gagne: false },
    partitions: [],            // mélodies composées ou reçues : { nom, notes }
    defaites: 0,               // de suite, sur le combat en cours : sert à aider
    fins: [],                  // fins vues
    duree: 0                   // secondes de jeu
  };
}

// ───────────── Réparation ─────────────
const objet = o => o !== null && typeof o === 'object' && !Array.isArray(o) ? o : {};
const liste = l => Array.isArray(l) ? l : [];
const nombre = (v, min, max, sinon) => typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : sinon;
const entier = (v, min, max, sinon) => Math.round(nombre(v, min, max, sinon));
const parmi = (l, permis) => permis.filter(x => liste(l).includes(x)); // sans doublon, dans l'ordre de référence
const estSort = c => typeof c === 'string' && c.split(' ').length === 3 && c.split(' ').every(n => NOTES.includes(n));
const sorts = l => [...new Set(liste(l).filter(estSort))];
const texteCourt = (t, sinon) => typeof t === 'string' && t.trim() ? [...t.replace(/[\u0000-\u001f<>]/g, '').trim()].slice(0, 30).join('') || sinon : sinon;
const optionConnue = (id, choix) => REGIONS[id].boss.choix.options.some(o => o.id === choix);

function validerPartition(p) {
  const notes = liste(objet(p).notes).filter(n => NOTES.includes(n)).slice(0, MAX_NOTES);
  return notes.length ? { nom: texteCourt(p.nom, 'Sans titre'), notes } : null;
}

export function validerReglages(r) {
  const o = objet(r), s = { ...REGLAGES };
  for (const [k, defaut] of Object.entries(REGLAGES)) {
    if (VALEURS[k]) s[k] = VALEURS[k].includes(o[k]) ? o[k] : defaut;
    else if (BORNES[k]) s[k] = nombre(o[k], ...BORNES[k], defaut);
    else s[k] = typeof o[k] === 'boolean' ? o[k] : defaut;
  }
  return s;
}

export function valider(brut) {
  const o = objet(brut), s = neuve();
  s.commencee = o.commencee === true;
  s.heure = nombre(o.heure, 0, 24, s.heure) % 24;
  for (const id of ORDRE) {
    const r = objet(objet(o.regions)[id]), p = liste(r.pnj);
    s.regions[id] = { faits: parmi(r.faits, ETAPES), pnj: [p[0] === true, p[1] === true], rare: r.rare === true };
  }
  s.notes = parmi(o.notes, NOTES);
  for (const id of Object.keys(ECHOS)) {
    const e = objet(o.echos)[id];
    if (e === null || typeof e !== 'object' || Array.isArray(e)) continue;
    s.echos[id] = { stade: entier(e.stade, 1, 3, 1), lien: entier(e.lien, 0, 100, 0), scenes: entier(e.scenes, 0, SEUILS_LIEN.length, 0) };
  }
  s.instruments = parmi(o.instruments, INSTRUMENTS);
  s.melodies = parmi(o.melodies, ORDRE);
  for (const id of ORDRE) if (optionConnue(id, objet(o.choix)[id])) s.choix[id] = o.choix[id];
  // Ce qu'une étape accomplie a donné revient toujours, même si la liste correspondante s'est abîmée.
  for (const id of ORDRE) for (const fait of s.regions[id].faits) recompenser(s, id, fait);
  // L'ordre de l'équipe est un choix du joueur : on le garde.
  s.equipe = [...new Set(liste(o.equipe))].filter(id => typeof id === 'string' && Object.hasOwn(s.echos, id)).slice(0, 3);
  if (!s.equipe.length) s.equipe = Object.keys(s.echos).slice(0, 3);
  const g = objet(o.grimoire);
  s.grimoire.decouverts = sorts(g.decouverts);
  s.grimoire.favoris = sorts(g.favoris).filter(c => s.grimoire.decouverts.includes(c)).slice(0, MAX_FAVORIS);
  s.or = entier(o.or, 0, MAX_OR, 0);
  const d = objet(o.decorations);
  s.decorations.achetees = parmi(d.achetees, DECORATIONS);
  for (const p of liste(d.posees)) {
    if (!s.decorations.achetees.includes(objet(p).id) || s.decorations.posees.some(q => q.id === p.id)) continue;
    s.decorations.posees.push({ id: p.id, x: nombre(p.x, -100, 100, 0), z: nombre(p.z, -100, 100, 0), angle: nombre(p.angle, -7, 7, 0) });
  }
  s.reglages = validerReglages(o.reglages);
  s.lecture = validerLecture(objet(o.lecture));
  s.concerts = { donnes: entier(objet(o.concerts).donnes, 0, 1e6, 0), record: entier(objet(o.concerts).record, 0, 100, 0) };
  // Le tournoi se gagne dans l'ordre : on s'arrête au premier adversaire qui manque.
  const battus = parmi(objet(o.tournoi).battus, ADVERSAIRES), trou = ADVERSAIRES.findIndex(a => !battus.includes(a));
  s.tournoi = { battus: trou < 0 ? battus : ADVERSAIRES.slice(0, trou), gagne: trou < 0 };
  s.partitions = liste(o.partitions).map(validerPartition).filter(Boolean).slice(0, MAX_PARTITIONS);
  s.defaites = entier(o.defaites, 0, 99, 0);
  s.fins = parmi(o.fins, FINS);
  s.duree = nombre(o.duree, 0, 1e8, 0);
  // Le lieu doit être atteignable.
  s.region = ORDRE.includes(o.region) && ouverte(s, o.region) ? o.region : regionConseillee(s);
  const permis = { region: true, conservatoire: terminee(s, 'sylvaria'), final: finalOuvert(s) };
  s.lieu = typeof o.lieu === 'string' && Object.hasOwn(permis, o.lieu) && permis[o.lieu] ? o.lieu : 'region';
  return s;
}

// ───────────── Stockage ─────────────
// Lire « localStorage » peut déjà lever une erreur (navigation privée, cadre isolé) : tout passe par try.
export function lire() {
  try { return valider(JSON.parse(localStorage.getItem(CLE))); } catch { return neuve(); }
}
export function ecrire(s) { // vrai si la partie est bien enregistrée
  try { localStorage.setItem(CLE, JSON.stringify(s)); return true; } catch { return false; }
}
export function effacer() {
  try { localStorage.removeItem(CLE); return true; } catch { return false; }
}

// ───────────── Progression ─────────────
export const terminee = (s, id) => s.regions[id].faits.includes('reveil');
export const ouverte = (s, id) => { const k = ORDRE.indexOf(id); return k === 0 || (k > 0 && terminee(s, ORDRE[k - 1])); };
export const finalOuvert = s => ORDRE.every(id => terminee(s, id));
export const regionConseillee = s => ORDRE.find(id => !terminee(s, id)) ?? ORDRE.at(-1);
export const etape = (s, id = s.region) => ETAPES.find(e => !s.regions[id].faits.includes(e)) ?? null; // prochaine étape, null si tout est fait
export const vie = (s, id = s.region) => terminee(s, id) ? 1 : ['zone0', 'zone1', 'zone2'].filter(z => s.regions[id].faits.includes(z)).length / 4;
export const rang = id => id === 'maestro' ? 8 : ORDRE.indexOf(id) + 1; // difficulté pour creerCombat

// Donne ce que l'étape rapporte. Peut être rappelée sans rien donner deux fois. Renvoie les nouveautés.
function recompenser(s, id, fait) {
  const R = REGIONS[id], gains = [];
  const apprendre = notes => {
    const neuves = notes.filter(n => !s.notes.includes(n));
    if (!neuves.length) return;
    s.notes = NOTES.filter(n => s.notes.includes(n) || neuves.includes(n));
    gains.push({ type: 'notes', notes: neuves });
  };
  if (fait.startsWith('zone')) apprendre(R.zones[+fait.slice(4)].notes);
  if (fait === 'echo' && !Object.hasOwn(s.echos, R.echo.id)) {
    s.echos[R.echo.id] = { stade: 1, lien: 0, scenes: 0 };
    if (s.equipe.length < 3) s.equipe.push(R.echo.id);
    gains.push({ type: 'echo', id: R.echo.id });
  }
  if (fait === 'instrument' && !s.instruments.includes(R.instrument.id)) {
    s.instruments = INSTRUMENTS.filter(i => s.instruments.includes(i) || i === R.instrument.id);
    gains.push({ type: 'instrument', id: R.instrument.id });
  }
  if (fait === 'boss') {
    apprendre(R.boss.notes);
    if (!s.melodies.includes(id)) {
      s.melodies = ORDRE.filter(r => s.melodies.includes(r) || r === id);
      gains.push({ type: 'melodie', id, notes: R.boss.melodie });
    }
  }
  return gains;
}

// Marque une étape comme accomplie et donne ses récompenses.
export function avancer(s, id, fait) {
  if (!Object.hasOwn(REGIONS, id) || !ETAPES.includes(fait)) return [];
  const r = s.regions[id];
  if (!r.faits.includes(fait)) r.faits = ETAPES.filter(e => r.faits.includes(e) || e === fait);
  return recompenser(s, id, fait);
}

// Choix fait après un boss. Un seul par région, définitif. Renvoie l'option, ou null.
export function choisir(s, id, choix) {
  if (!Object.hasOwn(REGIONS, id) || s.choix[id] || !optionConnue(id, choix)) return null;
  const option = REGIONS[id].boss.choix.options.find(o => o.id === choix);
  s.choix[id] = choix;
  if (option.effet === 'or') gagnerOr(s, EFFETS_CHOIX.or.valeur);
  if (option.effet === 'lien') for (const e of Object.keys(s.echos)) gagnerLien(s, e, EFFETS_CHOIX.lien.valeur);
  return option;
}
// Avantages permanents venus des choix, à ajouter au début de chaque combat.
export function bonus(s) {
  const total = { pv: 0, harmonie: 0 };
  for (const id of ORDRE) {
    const effet = REGIONS[id].boss.choix.options.find(o => o.id === s.choix[id])?.effet;
    if (effet in total) total[effet] += EFFETS_CHOIX[effet].valeur;
  }
  return total;
}

// Fait grandir le lien. Renvoie { stade } si l'Écho évolue (le jeu montre alors ECHOS[id].evolutions[stade - 2]).
export function gagnerLien(s, id, points) {
  if (!Object.hasOwn(s.echos, id)) return {};
  const e = s.echos[id];
  e.lien = entier(e.lien + points, 0, 100, e.lien);
  const stade = SEUILS_STADE.filter(x => e.lien >= x).length;
  if (stade <= e.stade) return {};
  e.stade = stade;
  return { stade };
}
// Prochaine scène de lien à raconter (rang dans ECHOS[id].liens), ou -1. Après l'avoir montrée : s.echos[id].scenes += 1.
export const sceneDeLien = (s, id) => {
  const e = Object.hasOwn(s.echos, id) ? s.echos[id] : null;
  return e && e.scenes < SEUILS_LIEN.length && e.lien >= SEUILS_LIEN[e.scenes] ? e.scenes : -1;
};

export function decouvrir(s, sort) { // sort : ['Mi', 'Fa', 'Mi'] ou « Mi Fa Mi » ; vrai si c'est nouveau
  const c = Array.isArray(sort) ? sort.join(' ') : sort;
  if (!estSort(c) || s.grimoire.decouverts.includes(c)) return false;
  s.grimoire.decouverts.push(c);
  return true;
}
export function basculerFavori(s, sort) { // renvoie vrai si le sort est désormais favori
  const c = Array.isArray(sort) ? sort.join(' ') : sort, f = s.grimoire.favoris, i = f.indexOf(c);
  if (i >= 0) { f.splice(i, 1); return false; }
  if (!s.grimoire.decouverts.includes(c) || f.length >= MAX_FAVORIS) return false;
  f.push(c);
  return true;
}

export function gagnerOr(s, n) { s.or = entier(s.or + n, 0, MAX_OR, s.or); return s.or; }
export function acheter(s, id) { // 'achete' | 'pauvre' | 'deja' | 'inconnu'
  const d = CONSERVATOIRE.decorations.find(x => x.id === id);
  if (!d) return 'inconnu';
  if (s.decorations.achetees.includes(id)) return 'deja';
  if (s.or < d.prix) return 'pauvre';
  s.or -= d.prix;
  s.decorations.achetees.push(id);
  return 'achete';
}
export const prochainAdversaire = s => CONSERVATOIRE.tournoi.adversaires.find(a => !s.tournoi.battus.includes(a.id)) ?? null;
export function battre(s, id) { // renvoie l'or gagné ; une revanche ne paie pas deux fois
  const a = CONSERVATOIRE.tournoi.adversaires.find(x => x.id === id);
  if (!a || s.tournoi.battus.includes(id)) return 0;
  s.tournoi.battus.push(id);
  s.tournoi.gagne = ADVERSAIRES.every(x => s.tournoi.battus.includes(x));
  gagnerOr(s, a.or);
  return a.or;
}

// ───────────── Partager une mélodie : un petit code à copier, sans serveur ─────────────
// « ECHO-1351-Titre-k » : chiffres 1 à 7 pour Do à Si, titre encodé, puis une lettre de contrôle.
const LETTRES = 'abcdefghjkmnpqrstuvwxyz';
const controle = t => LETTRES[[...t].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 9973, 7) % LETTRES.length];
export function coder({ nom, notes }) {
  const p = validerPartition({ nom, notes });
  if (!p) return null;
  const corps = `${p.notes.map(x => NOTES.indexOf(x) + 1).join('')}-${encodeURIComponent(p.nom).replace(/-/g, '%2D')}`;
  return `ECHO-${corps}-${controle(corps)}`;
}
export function decoder(code) { // renvoie { nom, notes }, ou null si le code est abîmé
  try {
    const m = /^ECHO-([1-7]{1,32})-([^-\s]+)-([a-z])$/.exec(String(code).trim());
    if (!m || controle(`${m[1]}-${m[2]}`) !== m[3]) return null;
    return validerPartition({ nom: decodeURIComponent(m[2]), notes: [...m[1]].map(c => NOTES[c - 1]) });
  } catch { return null; }
}
