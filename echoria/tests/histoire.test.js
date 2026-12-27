import test from 'node:test';
import assert from 'node:assert/strict';
import * as H from '../src/histoire.js';

const { NOTES, ORDRE, REGIONS, FINAL, CONSERVATOIRE, ECHOS } = H;
const ATTENDU = {
  sylvaria: ['lyrea', 'harpe_aube', 'violoniste', ['ronce', 'pupitre', 'metronome']],
  jazzara: ['sylpheo', 'saxo_lune', 'baron', ['trompeur', 'contretemps']],
  volkaris: ['drakhor', 'medaillon_volcan', 'forgeron', ['ampliroc', 'cymbalier']],
  nereide: ['astreon', 'orgue_corail', 'abyssine', ['meduson', 'conquin']],
  solmara: ['tambora', 'oud_sables', 'mirage', ['oudin', 'sablier']],
  neonys: ['gravorn', 'theremin_neon', 'algorythme', ['glitchon', 'basseur']],
  noctaria: ['violyn', 'rosace_ombre', 'cantor', ['choriste', 'gargorgue']]
};
const TOUS_ENNEMIS = Object.values(ATTENDU).flatMap(a => a[3]);
const notesValides = (notes, ou) => { assert.ok(Array.isArray(notes) && notes.length, ou); notes.forEach(n => assert.ok(NOTES.includes(n), `${ou} : ${n}`)); };
const estLigne = o => Array.isArray(o) && (o.length === 2 || o.length === 3) && typeof o[0] === 'string' && typeof o[1] === 'string'
  && (o.length === 2 ? /[\s.!?…]/.test(o[1]) : typeof o[2] === 'object');
const dialogue = (l, ou, min = 1) => {
  assert.ok(Array.isArray(l) && l.length >= min, `${ou} : dialogue absent`);
  l.forEach(x => assert.ok(estLigne(x), `${ou} : ligne mal formée ${JSON.stringify(x)}`));
};
// Tous les textes du module, avec leur chemin.
const lignes = [], textes = [];
(function parcourir(o, ou) {
  if (typeof o === 'string') textes.push([ou, o]);
  else if (estLigne(o)) { lignes.push([ou, ...o]); textes.push([ou, o[1]]); }
  else if (o && typeof o === 'object') for (const k of Object.keys(o)) parcourir(o[k], `${ou}.${k}`);
})({ ...H }, 'H');

test('chaque région est complète et suit le contrat', () => {
  assert.deepEqual(Object.keys(REGIONS), ORDRE);
  for (const id of ORDRE) {
    const r = REGIONS[id], [echo, instrument, boss, ennemis] = ATTENDU[id];
    assert.ok(r.nom && r.univers && r.paysage);
    dialogue(r.arrivee, `${id}.arrivee`, 2); dialogue(r.reveil, `${id}.reveil`, 3);
    assert.equal(r.pnj.length, 2);
    r.pnj.forEach(p => { assert.ok(p.nom); dialogue(p.lignes, p.nom, 3); dialogue(p.apres, p.nom); });
    assert.equal(r.zones.length, 3);
    r.zones.forEach((z, k) => {
      dialogue(z.avant, `${id}.zone${k}`); dialogue(z.apres, `${id}.zone${k}`);
      assert.ok(z.ennemis.every(e => ennemis.includes(e)));
      assert.ok([[1], [2], [2, 3]][k].includes(z.ennemis.length));
      assert.equal(z.note, z.notes[0] ?? null);
    });
    assert.deepEqual([...new Set(r.zones.flatMap(z => z.ennemis))].sort(), [...ennemis].sort());
    assert.equal(r.echo.id, echo); notesValides(r.echo.melodie, id);
    assert.ok(r.echo.melodie.length >= 3 && r.echo.melodie.length <= 5);
    dialogue(r.echo.rencontre, id, 3); dialogue(r.echo.rejoint, id, 2); dialogue(r.echo.rare.lignes, id, 2);
    assert.ok(r.echo.rare.heure.length === 2 && r.echo.rare.heure.every(h => h >= 0 && h < 24));
    assert.ok(r.enigme.titre && r.enigme.texte && r.enigme.indices.length === 3); dialogue(r.enigme.reussite, id); notesValides(r.enigme.solution, id);
    assert.equal(r.instrument.id, instrument); assert.ok(r.instrument.nom && r.instrument.effet); dialogue(r.instrument.lignes, id);
    assert.equal(r.boss.id, boss); dialogue(r.boss.avant, id, 3); dialogue(r.boss.apres, id, 3);
  }
});
test('boss : phases, duel, mélodie et deux vrais choix', () => {
  const ids = new Set;
  for (const [id, b] of [...ORDRE.map(x => [x, REGIONS[x].boss]), ['final', FINAL.boss]]) {
    assert.equal(b.phases.length, 2); b.phases.forEach(p => dialogue(p, id));
    assert.equal(b.duel.length, 3); b.duel.forEach(d => { notesValides(d, id); assert.equal(d.length, 3); });
    notesValides(b.melodie, id); assert.ok(b.choix.question.endsWith('?'));
    assert.deepEqual(b.choix.options.map(o => o.voie).sort(), ['garder', 'partir']);
    for (const o of b.choix.options) { assert.ok(o.id && o.texte && H.EFFETS_CHOIX[o.effet]); dialogue(o.lignes, id); assert.ok(!ids.has(o.id)); ids.add(o.id); }
  }
});
test('Sylvaria n’utilise jamais une note encore inconnue', () => {
  const s = REGIONS.sylvaria, connues = new Set;
  const sait = (notes, ou) => notes.forEach(n => assert.ok(connues.has(n), `${ou} : ${n}`));
  assert.deepEqual(s.zones.map(z => z.notes), [['Do', 'Ré', 'La'], ['Mi', 'Fa'], ['Sol']]);
  for (const e of H.ETAPES) {
    if (e.startsWith('zone')) s.zones[+e.at(-1)].notes.forEach(n => connues.add(n));
    if (e === 'echo') sait(s.echo.melodie, e);
    if (e === 'enigme') sait(s.enigme.solution, e);
    if (e === 'boss') { sait([...s.boss.duel.flat(), ...s.boss.melodie], e); s.boss.notes.forEach(n => connues.add(n)); }
  }
  assert.deepEqual(s.boss.notes, ['Si']); assert.equal(connues.size, 7);
  for (const id of ORDRE.slice(1)) assert.ok(REGIONS[id].zones.every(z => z.note === null && z.notes.length === 0));
});
test('énigmes : la règle énoncée donne une seule réponse, celle du jeu', () => {
  const sol = id => REGIONS[id].enigme.solution.join(' '), g = i => NOTES[((i % 7) + 7) % 7];
  const melanges = l => l.length < 2 ? [l] : l.flatMap((x, i) => melanges(l.toSpliced(i, 1)).map(m => [x, ...m]));
  const seule = (l, regle, attendu) => assert.deepEqual(melanges(l).filter(regle).map(m => m.join(' ')), [attendu]);
  seule(['Do', 'Ré', 'Mi', 'Fa'], m => m[0] === 'Do' && m[3] === 'Fa' && Math.abs(m.indexOf('Ré') - m.indexOf('Fa')) > 1, sol('sylvaria'));
  assert.equal(['Ré', 'Fa', 'La', 'Si'].reverse().join(' '), sol('jazzara'));
  assert.equal([6, 8, 10].map(g).join(' '), sol('volkaris'));
  assert.equal(['Do', 'Ré', 'Fa'].map(n => g(NOTES.indexOf(n) + 2)).join(' '), sol('nereide'));
  seule(['Sol', 'Ré', 'Fa', 'Si'], m => m.indexOf('Ré') === m.indexOf('Sol') + 1 && m[0] !== 'Fa' && m[3] === 'Si', sol('solmara'));
  assert.equal([1, 1, 2, 3, 5].map(k => g(k - 1)).join(' '), sol('neonys'));
  assert.equal(NOTES.filter(n => !['Do', 'Ré', 'Fa', 'La'].includes(n)).reverse().join(' '), sol('noctaria'));
});
test('la chanson d’Oriane se cache dans les dernières notes des boss', () => {
  assert.deepEqual(ORDRE.map(id => REGIONS[id].boss.melodie.at(-1)), H.MELODIE_ORIANE);
  assert.deepEqual(FINAL.boss.melodie, H.MELODIE_ORIANE);
  assert.deepEqual(H.COMPOSITEURS.map(c => c.region), [...ORDRE, null]);
});
test('final : chaque choix, Écho, instrument et huitième note a sa place', () => {
  dialogue(FINAL.arrivee, 'final', 2); assert.equal(FINAL.boss.id, 'maestro');
  assert.deepEqual(Object.keys(FINAL.fins), FINAL.boss.choix.options.map(o => o.id));
  for (const id of ORDRE) for (const o of REGIONS[id].boss.choix.options) assert.ok(estLigne(FINAL.symphonie[id][o.id]), o.id);
  const complet = k => ({ choix: Object.fromEntries(ORDRE.map(id => [id, REGIONS[id].boss.choix.options[k].id])),
    echos: Object.keys(ECHOS), instruments: ORDRE.map(id => REGIONS[id].instrument.id) });
  const a = H.symphonie(complet(0)), b = H.symphonie(complet(1));
  dialogue(a, 'symphonie', 30); assert.equal(a.length, 7 * 2 + 7 + 7 + 2); assert.notDeepEqual(a, b);
  assert.equal(H.penchant(complet(0).choix), 'garder'); assert.equal(H.penchant(complet(1).choix), 'partir');
  dialogue(H.symphonie(), 'symphonie vide'); assert.equal(H.penchant({ sylvaria: 'nimporte' }), 'garder');
  assert.deepEqual(Object.keys(FINAL.derniereNote.reponses), NOTES);
  for (const n of NOTES) assert.ok(H.composerFin('terminer', n).lignes.includes(FINAL.derniereNote.reponses[n]));
  assert.notEqual(H.composerFin('taire').titre, H.composerFin('terminer').titre);
  notesValides(H.grandeSymphonie(), 'grande symphonie');
});
test('Échos : deux évolutions et trois scènes de lien chacun', () => {
  assert.deepEqual(Object.keys(ECHOS), ORDRE.map(id => REGIONS[id].echo.id));
  for (const [id, e] of Object.entries(ECHOS)) {
    assert.equal(e.evolutions.length, 2); assert.equal(e.liens.length, H.SEUILS_LIEN.length); [...e.evolutions, ...e.liens].forEach(l => dialogue(l, id));
    assert.equal(REGIONS[e.region].echo.id, id); assert.equal(H.PORTRAITS[e.nom], id);
  }
});
test('conservatoire : décorations, concerts, tournoi', () => {
  const C = CONSERVATOIRE; dialogue(C.accueil, 'accueil', 3); dialogue(C.retours, 'retours', 3);
  assert.equal(C.decorations.length, 15); assert.equal(new Set(C.decorations.map(d => d.id)).size, 15);
  C.decorations.forEach(d => assert.ok(d.nom && d.description && Number.isInteger(d.prix) && d.prix > 0 && ['salle', 'decor'].includes(d.type)));
  assert.equal(C.tournoi.adversaires.length, 5);
  for (const a of C.tournoi.adversaires) {
    assert.ok(a.nom && a.caractere && a.or > 0 && a.rang >= 1 && a.rang <= 8 && a.equipe.length <= 3 && a.equipe.every(e => TOUS_ENNEMIS.includes(e)));
    ['avant', 'victoire', 'defaite'].forEach(k => dialogue(a[k], a.nom));
  }
  C.concerts.duos.forEach(d => assert.ok(d.echos.length === 2 && d.echos.every(id => ECHOS[id])));
  const ids = Object.keys(ECHOS), vues = new Set;
  for (const stade of [1, 2, 3]) for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) for (let k = j + 1; k < 7; k++) {
    const r = H.concert([i, j, k].map(x => ({ id: ids[x], stade, lien: stade * 33 }))); dialogue(r.lignes, 'concert');
    assert.ok(r.applaudissements >= 0 && r.applaudissements <= 100 && r.or > 0); vues.add(r.titre);
  }
  assert.equal(vues.size, C.concerts.reactions.length, 'toutes les réactions du public sont atteignables');
});
test('répliques : 140 caractères au plus, notes valides, signes bien placés', () => {
  assert.ok(lignes.length > 450, String(lignes.length));
  for (const [ou, qui, t, plus] of lignes) {
    assert.ok([...t].length <= 140, `${ou} (${[...t].length}) : ${t}`); assert.ok(t.trim() === t && t.length > 2, ou);
    if (plus?.notes) notesValides(plus.notes, `${ou} ${qui}`);
  }
  for (const [ou, t] of textes) {
    if (/^[a-z_]+$/.test(t)) continue;
    assert.doesNotMatch(t, / {2}| [?!:;»]|'|—|\bundefined\b/, `${ou} : ${t}`);
    assert.ok(t.length <= 200, `${ou} : trop long`);
  }
});
test('personne ne se vouvoie', () => { for (const [ou, t] of textes) assert.doesNotMatch(t, /(?<!\p{L})(vous|votre|vos|vôtre)(?!\p{L})|\p{L}+ez-/iu, `${ou} : ${t}`); });
const PRONOMS_RELUS = ['il ne nous entend pas', 'Elle chante sa faute', 'Réponds-lui', 'Il ne se bat plus'];
test('aucun genre pour Lior ni Lyréa', () => {
  // Participes et adjectifs qui trahiraient un accord, au masculin comme au féminin.
  const accord = '(?:très |bien |déjà |enfin |trop |si |toujours |un peu |tout |toute )*(?:prête?|seule?|perdue?|venue?|revenue?|arrivée?|partie?|née?|allée?|restée?'
    + '|entrée?|montée?|descendue?|tombée?|passée?|fatiguée?|content'
    + '|contente|heureux|heureuse|sûre?|doué|douée|fort|forte|grande?|petite?|sorcière|devenue?|curieux|curieuse|assise?|perchée?|blessée?|gentille?)(?!\\p{L})';
  const deuxiemePersonne = new RegExp(`(?<!\\p{L})(?:tu (?:n’)?(?:es|étais|seras|serais|sembles)|t’es|te voilà) ${accord}`, 'iu');
  const premierePersonne = new RegExp(`(?<!\\p{L})(?:je (?:ne )?(?:suis|serai|serais|me suis|resterai)|j’étais|j’ai été) ${accord}`, 'iu');
  for (const [ou, t] of textes) { assert.doesNotMatch(t, deuxiemePersonne, `${ou} : ${t}`);
  assert.doesNotMatch(t, /\b(Lior|Lyréa) (il|elle)\b|toi (seule?|même que)/i, `${ou} : ${t}`); }
  // Dans une phrase du récit qui nomme Lior ou Lyréa, un pronom doit renvoyer à quelqu'un d'autre : liste relue à la main.
  for (const [ou, qui, t] of lignes) {
    if (qui === 'Lior' || qui === 'Lyréa') assert.doesNotMatch(t, premierePersonne, `${ou} : ${t}`);
    for (const phrase of t.split(/(?<=[.!?…])\s/)) if (/Lior|Lyréa/.test(phrase) && /(?<!\p{L})(il|elle|lui)(?!\p{L})/iu.test(phrase)) {
      if (/(?<!\p{L})(il (y a|manque|est temps|faut)|s’il te plaît)/iu.test(phrase)) continue;
      assert.ok(PRONOMS_RELUS.some(p => phrase.includes(p)), `pronom à relire, ${ou} : ${phrase}`);
    }
  }
});
