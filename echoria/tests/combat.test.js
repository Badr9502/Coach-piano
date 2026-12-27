import test from 'node:test';
import assert from 'node:assert/strict';
import { creerCombat, actionsPossibles, agirLior, agirEcho, preparerEnnemis, subir, finTour, issue,
  ENNEMIS, BOSS, ECHOS, INSTRUMENTS, NIVEAUX } from '../src/combat.js';
import { NOTES, ELEMENTS, RECETTES, sort } from '../src/grimoire.js';
import { graine, mesurer } from '../outils/equilibre.mjs';

const milieu = () => 0.5;
const neuf = (plus = {}) => creerCombat({ equipe: [{ id: 'lyrea', stade: 1, lien: 0 }], ennemis: ['ronce'], rang: 1, hasard: milieu, ...plus });
const total = (ev, sur = 'e') => ev.filter(e => e.type === 'degats' && e.sur === sur).reduce((s, e) => s + e.valeur, 0);
// Un duel qu'on peut suivre sans que le boss tombe avant
const enDuel = (plus = {}) => {
  const c = neuf({ ennemis: ['violoniste'], ...plus });
  Object.assign(c.ennemis[0], { phase: 3, pv: Math.round(c.ennemis[0].pvMax / 3) });
  return c;
};

// Vérifie qu'aucune valeur n'est aberrante, où qu'elle soit dans l'état.
function sain(o, chemin = 'c') {
  if (typeof o === 'number') assert.ok(Number.isFinite(o), chemin);
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) sain(v, `${chemin}.${k}`);
}
function verifier(c, ev) {
  sain(c); sain(ev, 'ev');
  assert.ok(Array.isArray(ev));
  for (const q of [c.lior, ...c.echos, ...c.ennemis]) assert.ok(q.pv >= 0 && q.pv <= q.pvMax && Number.isInteger(q.pv), `${q.id} ${q.pv}/${q.pvMax}`);
  for (const e of c.ennemis) assert.equal(e.vaincu, e.pv === 0);
  for (const e of c.echos) assert.equal(e.ko, e.pv === 0);
  assert.ok(c.souffle >= 0 && c.souffle <= 3 && c.harmonie >= 0 && c.harmonie <= 100);
}

test('données complètes : 15 ennemis, 8 boss, 7 Échos, 7 instruments', () => {
  assert.equal(Object.keys(ENNEMIS).length, 23);
  assert.equal(BOSS.length, 8);
  assert.equal(Object.keys(ECHOS).length, 7);
  assert.deepEqual(Object.keys(INSTRUMENTS), ['harpe_aube', 'saxo_lune', 'medaillon_volcan', 'orgue_corail', 'oud_sables', 'theremin_neon', 'rosace_ombre']);
  const elements = Object.values(ELEMENTS);
  for (const e of Object.values(ENNEMIS)) {
    assert.ok(e.faible.length && [...e.faible, ...e.resiste].every(x => elements.includes(x)), e.nom);
    assert.ok(!e.faible.some(x => e.resiste.includes(x)), e.nom);
  }
  for (const e of Object.values(ECHOS)) assert.equal(e.effets.length, 3);
});

test('état initial conforme au contrat', () => {
  const c = neuf();
  assert.equal(c.tour, 1);
  assert.equal(c.lior.pv, c.lior.pvMax);
  assert.deepEqual([c.lior.garde, c.lior.charge, c.harmonie, issue(c)], [false, false, 0, null]);
  assert.equal(c.ennemis[0].phase, 1);
  assert.throws(() => neuf({ ennemis: [] }));
  assert.throws(() => neuf({ ennemis: ['inconnu'] }), /inconnu/);
  assert.throws(() => neuf({ ennemis: ['toString'] }));
  const trop = neuf({ equipe: [...Object.keys(ECHOS), 'lyrea', 'autre'].map(id => ({ id })) });
  assert.equal(trop.echos.length, 3);
});

test('valeurs abîmées tolérées', () => {
  const c = neuf({ rang: NaN, niveau: 'x', defaites: -3, harmonie: NaN, equipe: [{ id: 'lyrea', stade: 99, lien: NaN }, null], instruments: ['?'], notes: [] });
  verifier(c, []);
  assert.equal(c.echos[0].stade, 3);
});

test('attaque sur le tempo : +50 %', () => {
  const normal = total(agirLior(neuf(), { type: 'attaque', cible: 0 })), tempo = total(agirLior(neuf(), { type: 'attaque', cible: 0 }, 'parfait'));
  assert.equal(normal, 12);
  assert.equal(tempo, 18);
});

test('charge : explosion au tour suivant, qui touche tout le monde', () => {
  const c = neuf({ ennemis: ['ronce', 'pupitre'], equipe: [] });
  agirLior(c, { type: 'charge' });
  assert.ok(c.lior.charge);
  finTour(c);
  const ev = agirLior(c, { type: 'attaque', cible: 1 });
  assert.equal(total(ev), 42);
  assert.ok(!c.lior.charge);
});

test('une seule action par tour, sans rien casser', () => {
  const c = neuf();
  agirLior(c, { type: 'garde' });
  const avant = JSON.stringify(c), ev = agirLior(c, { type: 'attaque', cible: 0 });
  assert.ok(ev[0].refus);
  assert.equal(JSON.stringify(c), avant);
  agirEcho(c, 0, { type: 'attaque', cible: 0 });
  assert.ok(agirEcho(c, 0, { type: 'attaque', cible: 0 })[0].refus);
  finTour(c);
  assert.equal(actionsPossibles(c).actions, 1);
});

test('un refus ne coûte ni action ni souffle', () => {
  const c = neuf({ notes: ['Do', 'Mi'] });
  for (const act of [null, {}, { type: 'sort', notes: ['Si', 'Si', 'Si'] }, { type: 'sort' }, { type: 'ultime' }, { type: 'danse' }]) {
    assert.ok(agirLior(c, act)[0].refus);
    assert.deepEqual([c.actions, c.souffle], [1, 2]);
  }
});

test('faiblesse ×1,5, résistance ×0,6, lecture parfaite +25 %', () => {
  const jouer = (notes, lecture = null) => {
    const c = neuf({ ennemis: ['ronce'] });
    c.souffle = 3; c.ennemis[0].pv = c.ennemis[0].pvMax = 10000;
    return agirLior(c, { type: 'sort', notes, cible: 0, lecture }).find(e => e.type === 'degats');
  };
  const feu = jouer(['Mi', 'Mi', 'Mi']), terre = jouer(['Do', 'Do', 'Do']);
  assert.ok(feu.faible && terre.resiste);
  assert.equal(feu.valeur, Math.round(12 * 2.3 * 1.5));
  assert.equal(terre.valeur, Math.round(12 * 2.6 * 0.6));
  assert.equal(jouer(['Mi', 'Mi', 'Mi'], 'parfaite').valeur, Math.round(12 * 2.3 * 1.5 * 1.25));
});

test('les 343 suites se lancent sans valeur aberrante et servent à quelque chose', () => {
  for (const a of NOTES) for (const b of NOTES) for (const d of NOTES) {
    const c = neuf({ ennemis: ['ronce', 'pupitre', 'choriste'] });
    c.souffle = 3; c.lior.pv = 40;
    const ev = agirLior(c, { type: 'sort', notes: [a, b, d], cible: 1, lecture: 'parfaite' });
    verifier(c, ev);
    assert.ok(ev.some(e => ['degats', 'soin', 'etat'].includes(e.type)));
    assert.equal(c.souffle, 3 - sort([a, b, d]).cout);
  }
});

test('une recette nouvelle entre une seule fois au grimoire', () => {
  const c = neuf(), s = { type: 'sort', notes: ['Do', 'Ré', 'Mi'], cible: 0 };
  assert.ok(agirLior(c, s).some(e => e.type === 'decouverte'));
  finTour(c);
  assert.ok(!agirLior(c, s).some(e => e.type === 'decouverte'));
  assert.deepEqual(c.grimoire, ['Do Ré Mi']);
});

test('parade parfaite : aucun dégât, vibrations renvoyées', () => {
  const c = neuf({ ennemis: ['metronome'] }), [at] = preparerEnnemis(c), pv = c.ennemis[0].pv;
  assert.equal(at.geste, 'parade');
  const ev = subir(c, at, 'parfait');
  assert.ok(ev.some(e => e.type === 'renvoi') && total(ev) > 0);
  assert.equal(c.ennemis[0].pv, pv - total(ev));
  assert.equal(c.lior.pv, c.lior.pvMax);
  assert.deepEqual(subir(c, at, null), [], 'une attaque ne porte pas deux fois');
});

test('esquive parfaite : une action de plus au tour suivant, et seulement celui-là', () => {
  const c = neuf({ ennemis: ['contretemps'] }), [at] = preparerEnnemis(c);
  assert.equal(at.geste, 'esquive');
  subir(c, at, 'parfait');
  assert.equal(c.lior.pv, c.lior.pvMax);
  finTour(c);
  assert.equal(c.actions, 2);
  finTour(c);
  assert.equal(c.actions, 1);
});

test('gestes et garde : jamais pire que le coup normal', () => {
  const pris = (geste, garde) => {
    const c = neuf({ equipe: [] });
    if (garde) agirLior(c, { type: 'garde' });
    const [at] = preparerEnnemis(c), ev = subir(c, at, geste);
    return [at.degats, total(ev, 'l')];
  };
  const [annonce, brut] = pris(null);
  assert.equal(brut, annonce);
  assert.ok(pris('bien')[1] < brut);
  assert.ok(pris(null, true)[1] < pris('bien')[1]);
  assert.equal(pris('parfait')[1], 0);
});

test('annonces stables dans le même tour', () => {
  const c = neuf({ ennemis: ['ronce', 'pupitre'], hasard: graine(4) });
  assert.equal(preparerEnnemis(c), preparerEnnemis(c));
  assert.equal(preparerEnnemis(c).length, 2);
});

test('ultime : demande une harmonie pleine et la consomme', () => {
  const c = neuf({ harmonie: 100, ennemis: ['violoniste'] });
  assert.ok(actionsPossibles(c).lior.ultime);
  const seul = neuf({ harmonie: 100, ennemis: ['violoniste'], equipe: [] });
  assert.ok(total(agirLior(c, { type: 'ultime' })) > total(agirLior(seul, { type: 'ultime' })));
  assert.equal(c.harmonie, 0);
});

test('chaque pouvoir agit aux trois stades, puis se recharge', () => {
  for (const id of Object.keys(ECHOS)) for (const stade of [1, 2, 3]) {
    const c = neuf({ equipe: [{ id, stade, lien: 50 }, { id: id === 'lyrea' ? 'violyn' : 'lyrea', stade: 1 }], ennemis: ['ronce', 'pupitre'] });
    c.lior.pv = 30; c.echos[1].pv = 0; c.echos[1].ko = true;
    const ev = agirEcho(c, 0, { type: 'pouvoir', cible: 1 });
    verifier(c, ev);
    assert.ok(ev.some(e => ['degats', 'soin', 'etat'].includes(e.type)), id);
    assert.equal(c.echos[1].ko, !(id === 'lyrea' && stade === 3));
    finTour(c);
    assert.ok(agirEcho(c, 0, { type: 'pouvoir', cible: 1 })[0].refus);
    finTour(c); finTour(c);
    assert.ok(actionsPossibles(c).echos[0].pouvoir);
  }
});

test('étourdi : l’ennemi passe son tour, pas deux fois de suite ; un boss est seulement ralenti', () => {
  const c = neuf({ equipe: [{ id: 'astreon' }] });
  agirEcho(c, 0, { type: 'pouvoir', cible: 0 });
  assert.deepEqual(preparerEnnemis(c), []);
  finTour(c);
  assert.equal(preparerEnnemis(c).length, 1);
  c.echos[0].attente = 0;
  agirEcho(c, 0, { type: 'pouvoir', cible: 0 });
  assert.ok(!c.ennemis[0].etats.etourdi && c.ennemis[0].etats.ralenti);
  const b = neuf({ equipe: [{ id: 'astreon' }], ennemis: ['baron'] });
  agirEcho(b, 0, { type: 'pouvoir', cible: 0 });
  assert.equal(preparerEnnemis(b).length, 1);
});

test('brûlure, régénération et bouclier', () => {
  const c = neuf();
  c.ennemis[0].etats.brulure = { tours: 1 };
  c.lior.pv = 50; c.lior.etats.regeneration = { tours: 1, force: 0.1 };
  const pv = c.ennemis[0].pv;
  finTour(c);
  assert.ok(c.ennemis[0].pv < pv && c.lior.pv === 60);
  assert.deepEqual([c.ennemis[0].etats, c.lior.etats], [{}, {}]);
  c.lior.etats.bouclier = { tours: 2, force: 9999 };
  c.hasard = () => 0; // vise Lior
  subir(c, preparerEnnemis(c)[0]);
  assert.equal(c.lior.pv, 60);
});

test('boss : trois phases, jamais vaincu avant son duel', () => {
  for (const id of BOSS) {
    const c = neuf({ ennemis: [id] }), b = c.ennemis[0], vues = [];
    c.lior.attaque = 1e5;
    for (let k = 0; k < 2; k++) {
      agirLior(c, { type: 'attaque', cible: 0 }, 'parfait');
      assert.ok(!b.vaincu);
      vues.push(...finTour(c).filter(e => e.type === 'phase').map(e => e.phase));
      if (k === 0) assert.equal(preparerEnnemis(c).length, 2);
    }
    assert.deepEqual(vues, [2, 3], id);
    assert.equal(preparerEnnemis(c).filter(x => x.notes).length, 1);
    agirLior(c, { type: 'attaque', cible: 0 }, 'parfait');
    assert.equal(issue(c), 'victoire');
  }
});

test('duel : une erreur ne coûte rien et la phrase revient ; juste, le boss faiblit', () => {
  const c = enDuel({ duel: [['Do', 'Mi', 'Sol'], ['La', 'La', 'Si']] }), b = c.ennemis[0], [pvB, pvL] = [b.pv, c.lior.pv];
  let at = preparerEnnemis(c).find(x => x.notes);
  assert.deepEqual(at.notes, ['Do', 'Mi', 'Sol']);
  assert.ok(subir(c, at, null).some(e => e.type === 'duel' && !e.reussi));
  assert.deepEqual([b.pv, c.lior.pv], [pvB, pvL]);
  finTour(c);
  at = preparerEnnemis(c).find(x => x.notes);
  assert.deepEqual(at.notes, ['Do', 'Mi', 'Sol']);
  subir(c, at, ['Do', 'Mi', 'Sol']);
  assert.ok(b.pv < pvB && b.etats.affaibli && b.etats.ralenti);
  finTour(c);
  assert.deepEqual(preparerEnnemis(c).find(x => x.notes).notes, ['La', 'La', 'Si']);
});

test('le Maestro fait taire une note, qui revient au tour suivant', () => {
  const c = neuf({ ennemis: ['maestro'] });
  c.ennemis[0].phase = 2;
  finTour(c);
  const n = c.muette;
  assert.ok(n && !actionsPossibles(c).notes.includes(n));
  assert.ok(agirLior(c, { type: 'sort', notes: [n, n, n], cible: 0 })[0].refus);
});

test('instruments : chacun change la partie', () => {
  const avec = (id, plus) => neuf({ instruments: [id], ...plus });
  let c = avec('harpe_aube'); c.lior.pv = 50; finTour(c); assert.equal(c.lior.pv, 52);
  c = avec('saxo_lune'); agirLior(c, { type: 'attaque', cible: 0 }, 'parfait'); assert.equal(c.souffle, 3);
  c = avec('medaillon_volcan', { ennemis: ['violoniste'] }); c.lior.charge = true;
  assert.equal(total(agirLior(c, { type: 'attaque', cible: 0 })), 42);
  assert.ok(c.ennemis[0].etats.brulure);
  assert.equal(avec('orgue_corail').lior.pvMax, 115);
  const renvoi = d => subir(d, preparerEnnemis(d)[0], 'parfait').find(e => e.type === 'renvoi').valeur;
  const [simple, double] = [renvoi(neuf({ ennemis: ['metronome'] })), renvoi(avec('oud_sables', { ennemis: ['metronome'] }))];
  assert.ok(Math.abs(double - 2 * simple) <= 1);
  c = avec('theremin_neon'); agirLior(c, { type: 'attaque', cible: 0 }, 'parfait'); assert.equal(c.harmonie, 16);
  c = avec('rosace_ombre', { equipe: [] }); c.lior.pv = 1;
  subir(c, preparerEnnemis(c)[0]);
  assert.deepEqual([c.lior.pv, issue(c)], [25, null]);
  c.lior.pv = 1; finTour(c); subir(c, preparerEnnemis(c)[0]);
  assert.equal(issue(c), 'defaite');
});

test('niveaux et coup de pouce', () => {
  const [d, n, v] = Object.keys(NIVEAUX).map(niveau => neuf({ niveau }).ennemis[0]);
  assert.ok(d.pvMax < n.pvMax && n.pvMax < v.pvMax && d.force < n.force && n.force < v.force);
  const aide = neuf({ defaites: 2 });
  assert.ok(aide.ennemis[0].force < n.force && aide.ennemis[0].pvMax < n.pvMax && aide.souffle === 3);
});

test('après la fin, plus rien ne bouge', () => {
  const c = neuf();
  c.ennemis[0].pv = 1;
  assert.ok(agirLior(c, { type: 'attaque', cible: 0 }).some(e => e.type === 'vaincu'));
  assert.equal(issue(c), 'victoire');
  assert.deepEqual([agirLior(c, { type: 'attaque' }), agirEcho(c, 0, { type: 'attaque' }), preparerEnnemis(c), finTour(c)], [[], [], [], []]);
});

test('4 000 combats au hasard : toujours une fin, jamais de valeur aberrante', () => {
  const h = graine(2024), tirer = l => l[Math.floor(h() * l.length)], ids = Object.keys(ENNEMIS);
  let long = 0;
  for (let n = 0; n < 4000; n++) {
    const c = creerCombat({
      equipe: Object.keys(ECHOS).sort(() => h() - 0.5).slice(0, Math.floor(h() * 4)).map(id => ({ id, stade: 1 + Math.floor(h() * 3), lien: h() * 100 })),
      ennemis: Array.from({ length: 1 + Math.floor(h() * 5) }, () => tirer(ids)), notes: NOTES.filter(() => h() < 0.8), rang: 1 + Math.floor(h() * 8),
      niveau: tirer(Object.keys(NIVEAUX)), defaites: Math.floor(h() * 6), instruments: Object.keys(INSTRUMENTS).filter(() => h() < 0.5), hasard: h,
    });
    const passif = n % 5 === 0; // certains ne font que se garder et esquiver : le combat doit finir quand même
    while (!issue(c)) {
      while (c.actions > 0 && !issue(c)) {
        const type = passif ? 'garde' : tirer(['attaque', 'charge', 'sort', 'garde', 'ultime']);
        const notes = h() < 0.5 ? tirer(RECETTES).notes : [tirer(NOTES), tirer(NOTES), tirer(NOTES)];
        const ev = agirLior(c, { type, cible: Math.floor(h() * 6) - 1, notes }, tirer([null, 'bien', 'parfait']));
        verifier(c, ev);
        if (ev[0] && ev[0].refus && (passif || h() < 0.3)) break;
      }
      c.echos.forEach((_, k) => verifier(c, agirEcho(c, k, { type: passif || h() < 0.5 ? 'pouvoir' : 'attaque', cible: Math.floor(h() * 4) })));
      for (const at of preparerEnnemis(c)) {
        assert.ok(at.nom && at.degats >= 0 && ['parade', 'esquive'].includes(at.geste) && (at.cible === 'lior' || c.echos[at.cible]));
        verifier(c, subir(c, at, passif && !at.notes ? 'parfait' : tirer([null, 'bien', 'parfait'])));
      }
      verifier(c, finTour(c));
      assert.ok(c.tour < 60, 'combat sans fin');
    }
    long = Math.max(long, c.tour);
  }
  assert.ok(long < 60);
});

test('équilibre en « normale » : débutant ≥ 75 %, moyen ≥ 90 %, boss tendus mais franchissables', () => {
  for (let rang = 1; rang <= 8; rang++) {
    const m = (boss, p, d) => mesurer(rang, boss, p, 'normale', 200, d);
    assert.ok(m(false, 'débutant').victoires >= 0.75, `débutant, rang ${rang}`);
    const moyen = m(false, 'moyen'), chef = m(true, 'moyen');
    assert.ok(moyen.victoires >= 0.9 && moyen.tours >= 3 && moyen.tours <= 6, `moyen, rang ${rang}`);
    assert.ok(chef.victoires >= 0.85 && chef.tours >= 8 && chef.tours <= 13, `boss moyen, rang ${rang}`);
    assert.ok(m(true, 'débutant').victoires >= 0.45, `boss débutant, rang ${rang}`);
    assert.ok(m(true, 'débutant', 2).victoires >= 0.75, `boss débutant aidé, rang ${rang}`);
  }
});
