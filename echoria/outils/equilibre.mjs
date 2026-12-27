// Simule des combats entiers pour régler les valeurs de src/combat.js.
// Usage : node outils/equilibre.mjs [combats par case, 250 par défaut]
import { creerCombat, actionsPossibles, agirLior, agirEcho, preparerEnnemis, subir, finTour, issue, ENNEMIS } from '../src/combat.js';
import { RECETTES, NOTES } from '../src/grimoire.js';

// Générateur déterministe : le tableau est le même à chaque lancement.
export function graine(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const REGIONS = [
  { nom: 'sylvaria', ennemis: ['ronce', 'pupitre', 'metronome'], boss: 'violoniste' },
  { nom: 'jazzara', ennemis: ['trompeur', 'contretemps'], boss: 'baron' },
  { nom: 'volkaris', ennemis: ['ampliroc', 'cymbalier'], boss: 'forgeron' },
  { nom: 'nereide', ennemis: ['meduson', 'conquin'], boss: 'abyssine' },
  { nom: 'solmara', ennemis: ['oudin', 'sablier'], boss: 'mirage' },
  { nom: 'neonys', ennemis: ['glitchon', 'basseur'], boss: 'algorythme' },
  { nom: 'noctaria', ennemis: ['choriste', 'gargorgue'], boss: 'cantor' },
  { nom: 'final', ennemis: null, boss: 'maestro' },
];
const ECHOS = ['lyrea', 'sylpheo', 'drakhor', 'astreon', 'tambora', 'gravorn', 'violyn'];
const INSTRUMENTS = ['harpe_aube', 'saxo_lune', 'medaillon_volcan', 'orgue_corail', 'oud_sables', 'theremin_neon', 'rosace_ombre'];

// parfait, bien : réussite des gestes ; tete : part de décisions réfléchies ; duel : réponses justes.
export const PROFILS = {
  débutant: { parfait: 0.08, bien: 0.35, tete: 0.25, duel: 0.45 },
  moyen: { parfait: 0.28, bien: 0.45, tete: 0.65, duel: 0.75 },
  expert: { parfait: 0.65, bien: 0.28, tete: 1, duel: 0.95 },
};

// L'équipe plausible à ce moment de l'aventure : Lyréa d'abord, puis un Écho par région.
function depart(rang, boss, h) {
  const connus = ECHOS.slice(0, Math.min(7, boss ? rang : Math.max(1, rang - 1)));
  const autres = connus.slice(1).sort(() => h() - 0.5).slice(0, 2);
  const stade = rang >= 6 ? 3 : rang >= 3 ? 2 : 1;
  const equipe = rang === 1 && !boss && h() < 0.4 ? [] : ['lyrea', ...autres].map(id => ({ id, stade, lien: Math.min(100, rang * 10) }));
  return { equipe, notes: rang === 1 ? ['Do', 'Ré', 'Mi', 'Fa', 'Sol'] : NOTES, instruments: INSTRUMENTS.slice(0, rang - 1) };
}

const gesteDe = (p, h) => { const x = h(); return x < p.parfait ? 'parfait' : x < p.parfait + p.bien ? 'bien' : null; };
const choisir = (liste, h) => liste[Math.floor(h() * liste.length)];

function jouerLior(c, p, h) {
  const poss = actionsPossibles(c), reflechi = h() < p.tete, l = c.lior, pv = l.pv / l.pvMax;
  const cible = reflechi ? poss.cibles.reduce((m, i) => (c.ennemis[i].pv < c.ennemis[m].pv ? i : m)) : choisir(poss.cibles, h);
  const lecture = h() < p.parfait ? 'parfaite' : null;
  if (poss.lior.ultime) return agirLior(c, { type: 'ultime' });
  if (!reflechi) {
    const x = h();
    if (x < 0.3 && poss.lior.sort) return agirLior(c, { type: 'sort', notes: [0, 1, 2].map(() => choisir(poss.notes, h)), cible, lecture }).some(e => e.refus)
      && agirLior(c, { type: 'attaque', cible }, gesteDe(p, h));
    if (x < 0.4 && poss.lior.garde) return agirLior(c, { type: 'garde' });
    if (x < 0.5 && poss.lior.charge) return agirLior(c, { type: 'charge' });
    return agirLior(c, { type: 'attaque', cible }, gesteDe(p, h));
  }
  if (l.charge) return agirLior(c, { type: 'attaque', cible }, gesteDe(p, h));
  const prets = RECETTES.filter(s => s.cout <= c.souffle && s.notes.every(n => poss.notes.includes(n)));
  const soins = prets.filter(s => s.soin).sort((x, y) => y.soin - x.soin);
  if (pv < 0.45 && soins.length) return agirLior(c, { type: 'sort', notes: soins[0].notes, cible, lecture });
  if (pv < 0.5 && c.ennemis.some(e => e.menace) && poss.lior.garde) return agirLior(c, { type: 'garde' });
  const valeur = s => (s.cible === 'tous' ? poss.cibles : [cible]).reduce((v, i) => {
    const e = c.ennemis[i];
    return v + s.puissance * (e.faible.includes(s.element) ? 1.5 : e.resiste.includes(s.element) ? 0.6 : 1);
  }, 0);
  const forts = prets.filter(s => s.puissance).sort((x, y) => valeur(y) / y.cout - valeur(x) / x.cout);
  if (forts.length && valeur(forts[0]) > 1.6) return agirLior(c, { type: 'sort', notes: forts[0].notes, cible, lecture });
  return agirLior(c, { type: 'attaque', cible }, gesteDe(p, h));
}

function jouerEchos(c, p, h) {
  c.echos.forEach((q, k) => {
    if (q.ko || issue(c)) return;
    const poss = actionsPossibles(c), reflechi = h() < p.tete, cible = choisir(poss.cibles, h);
    let pouvoir = poss.echos[k].pouvoir && h() < 0.6;
    if (reflechi) pouvoir = poss.echos[k].pouvoir && (q.id !== 'lyrea' || c.lior.pv < c.lior.pvMax * 0.75 || c.echos.some(o => o.ko || o.pv < o.pvMax * 0.4));
    agirEcho(c, k, { type: pouvoir ? 'pouvoir' : 'attaque', cible });
  });
}

export function simuler(options, p, h) {
  const c = creerCombat({ ...options, hasard: h });
  let creux = 1; // le plus bas niveau de PV atteint par Lior : la tension du combat
  while (!issue(c)) {
    while (c.actions > 0 && !issue(c)) jouerLior(c, p, h);
    jouerEchos(c, p, h);
    for (const at of preparerEnnemis(c)) subir(c, at, at.notes ? (h() < p.duel ? 'parfait' : null) : gesteDe(p, h));
    creux = Math.min(creux, c.lior.pv / c.lior.pvMax);
    finTour(c);
  }
  return { gagne: issue(c) === 'victoire', tours: c.tour, creux };
}

export function mesurer(rang, boss, profil, niveau, n, defaites = 0) {
  const R = REGIONS[rang - 1], h = graine(rang * 1009 + (boss ? 7 : 0) + profil.length * 31);
  let gagnes = 0, tours = 0, creux = 0;
  for (let k = 0; k < n; k++) {
    const liste = R.ennemis || Object.keys(ENNEMIS).filter(id => !ENNEMIS[id].boss);
    const ennemis = boss ? [R.boss] : Array.from({ length: 1 + (k % 3) }, () => choisir(liste, h));
    const r = simuler({ ...depart(rang, boss, h), ennemis, niveau, rang, defaites }, PROFILS[profil], h);
    gagnes += r.gagne; tours += r.tours; creux += r.gagne ? r.creux : 0;
  }
  return { victoires: gagnes / n, tours: tours / n, creux: gagnes ? creux / gagnes : 0 };
}

if (process.argv[1] && process.argv[1].endsWith('equilibre.mjs')) {
  const n = Number(process.argv[2]) || 250, debut = Date.now(), profils = Object.keys(PROFILS);
  console.log('Chaque case : victoires / tours en moyenne / PV de Lior au plus bas, en cas de victoire');
  for (const niveau of ['normale', 'douce', 'virtuose']) for (const boss of [false, true]) {
    const colonnes = [...profils, ...(boss ? ['débutant après 2 défaites'] : [])];
    console.log(`\n${niveau.toUpperCase()}, ${boss ? 'boss' : 'combats'}`.padEnd(24) + colonnes.map(p => p.padEnd(20)).join(''));
    for (let rang = 1; rang <= 8; rang++) {
      const ecrire = r => `${(r.victoires * 100).toFixed(0).padStart(3)} % ${r.tours.toFixed(1).padStart(4)} t ${(r.creux * 100).toFixed(0).padStart(3)} %`.padEnd(20);
      const cases = profils.map(p => ecrire(mesurer(rang, boss, p, niveau, n)));
      if (boss) cases.push(ecrire(mesurer(rang, true, 'débutant', niveau, n, 2)));
      console.log(`${rang} ${boss ? REGIONS[rang - 1].boss : REGIONS[rang - 1].nom}`.padEnd(23) + cases.join(''));
    }
  }
  console.log(`\n${((Date.now() - debut) / 1000).toFixed(1)} s`);
}
