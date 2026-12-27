import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/sauvegarde.js';
import { NOTES, ORDRE, ETAPES, REGIONS, ECHOS, CONSERVATOIRE } from '../src/histoire.js';

const memoire = () => { const m = new Map; return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const poser = v => Object.defineProperty(globalThis, 'localStorage', { value: v, configurable: true, writable: true });
const finir = (s, id, k = 0) => { ETAPES.forEach(e => S.avancer(s, id, e)); S.choisir(s, id, REGIONS[id].boss.choix.options[k].id); };

test('une partie neuve est valide et survit à un aller-retour', () => {
  poser(memoire()); const s = S.neuve();
  assert.deepEqual(S.valider(s), s); assert.deepEqual(S.lire(), s);
  assert.equal(S.ecrire(s), true); assert.deepEqual(S.lire(), s); assert.notEqual(S.neuve().regions, s.regions);
});
test('une partie complète survit à un aller-retour', () => {
  poser(memoire()); const s = S.neuve(); ORDRE.forEach((id, i) => finir(s, id, i % 2)); s.region = 'solmara'; s.lieu = 'final'; s.heure = 21.5;
  s.equipe = ['violyn', 'lyrea', 'gravorn']; S.gagnerLien(s, 'lyrea', 75); S.decouvrir(s, ['Mi', 'Fa', 'Mi']); S.basculerFavori(s, 'Mi Fa Mi'); S.gagnerOr(s, 5000);
  assert.equal(S.acheter(s, 'lanternes'), 'achete'); s.decorations.posees.push({ id: 'lanternes', x: 2, z: -3, angle: 1 });
  CONSERVATOIRE.tournoi.adversaires.forEach(a => S.battre(s, a.id)); s.partitions.push({ nom: 'Berceuse', notes: ['Do', 'Mi'] }); s.lecture.Do = 5; s.fins.push('terminer');
  s.regions.jazzara.pnj[1] = true; s.regions.jazzara.rare = true; s.commencee = true;
  S.ecrire(s); assert.deepEqual(S.lire(), s); assert.ok(S.finalOuvert(s)); assert.ok(s.tournoi.gagne); S.effacer(); assert.deepEqual(S.lire(), S.neuve());
});
test('stockage absent, refusé ou illisible : on joue quand même', () => {
  poser(undefined); assert.deepEqual(S.lire(), S.neuve()); assert.equal(S.ecrire(S.neuve()), false); assert.equal(S.effacer(), false);
  poser({ getItem() { throw new Error('refus'); }, setItem() { throw new Error('plein'); } }); assert.deepEqual(S.lire(), S.neuve()); assert.equal(S.ecrire(S.neuve()), false);
  Object.defineProperty(globalThis, 'localStorage', { get() { throw new Error('SecurityError'); }, configurable: true }); assert.deepEqual(S.lire(), S.neuve());
  for (const t of ['', '{', 'null', '[]', '12', '"a"', '{"regions":[]}']) { const m = memoire(); m.setItem(S.CLE, t); poser(m); assert.deepEqual(S.lire(), S.neuve(), t); }
});
test('n’importe quel contenu abîmé est réparé, et la réparation est stable', () => {
  const rebuts = [null, undefined, 0, -5, 1e99, NaN, Infinity, '', 'Do', [], [null], ['Do', 'Do', 'x'], [[]], {}, { a: 1 }, true, () => 1,
    { __proto__: null }, ['__proto__', 'constructor'], 'constructor', 'toString'];
  const plein = S.neuve(); ORDRE.forEach(id => finir(plein, id)); const reference = S.neuve();
  const verifier = brut => {
    const s = S.valider(brut); assert.deepEqual(Object.keys(s), Object.keys(reference)); assert.deepEqual(S.valider(structuredClone(s)), s);
    assert.ok(ORDRE.includes(s.region) && s.equipe.length <= 3 && s.or >= 0 && s.notes.every(n => NOTES.includes(n)) && Object.keys(s.echos).every(e => ECHOS[e]));
  };
  rebuts.forEach(verifier);
  const attaquer = (racine, o, chemin = []) => {
    for (const k of Object.keys(o)) { for (const r of rebuts) { const c = structuredClone(racine); let x = c; chemin.forEach(p => x = x[p]); x[k] = r; verifier(c); }
    if (o[k] && typeof o[k] === 'object') attaquer(racine, o[k], [...chemin, k]); } };
  attaquer(plein, plein);
});
test('les notes de Sylvaria arrivent peu à peu, une seule fois', () => {
  const s = S.neuve(); assert.equal(S.etape(s), 'arrivee'); S.avancer(s, 'sylvaria', 'arrivee');
  assert.deepEqual(S.avancer(s, 'sylvaria', 'zone0'), [{ type: 'notes', notes: ['Do', 'Ré', 'La'] }]); assert.deepEqual(s.notes, ['Do', 'Ré', 'La']);
  assert.deepEqual(S.avancer(s, 'sylvaria', 'zone0'), []);
  assert.deepEqual(S.avancer(s, 'sylvaria', 'echo'), [{ type: 'echo', id: 'lyrea' }]); assert.deepEqual(s.equipe, ['lyrea']);
  S.avancer(s, 'sylvaria', 'zone1'); assert.deepEqual(s.notes, ['Do', 'Ré', 'Mi', 'Fa', 'La']); S.avancer(s, 'sylvaria', 'zone2'); assert.ok(!s.notes.includes('Si'));
  assert.equal(S.vie(s), .75);
  assert.deepEqual(S.avancer(s, 'sylvaria', 'boss').map(g => g.type), ['notes', 'melodie']); assert.deepEqual(s.notes, NOTES);
  assert.equal(S.etape(s), 'enigme'); assert.ok(!S.ouverte(s, 'jazzara')); S.avancer(s, 'sylvaria', 'reveil'); assert.ok(S.ouverte(s, 'jazzara')); assert.equal(S.vie(s), 1);
  assert.equal(S.regionConseillee(s), 'jazzara');
  assert.deepEqual(S.avancer(s, 'sylvaria', 'nimporte'), []); assert.deepEqual(S.avancer(s, 'constructor', 'boss'), []);
});
test('ce qu’une étape a donné revient même si la liste est abîmée', () => {
  const s = S.neuve(); finir(s, 'sylvaria'); s.notes = null; s.echos = 7; s.instruments = 'x'; s.melodies = {}; const v = S.valider(s);
  assert.deepEqual([v.notes, Object.keys(v.echos), v.instruments, v.melodies, v.equipe], [NOTES, ['lyrea'], ['harpe_aube'], ['sylvaria'], ['lyrea']]);
});
test('on ne se retrouve jamais dans un lieu fermé', () => {
  const s = S.neuve(); s.region = 'noctaria'; s.lieu = 'final'; const v = S.valider(s); assert.equal(v.region, 'sylvaria'); assert.equal(v.lieu, 'region');
  finir(s, 'sylvaria'); s.lieu = 'conservatoire'; assert.equal(S.valider(s).lieu, 'conservatoire'); assert.equal(S.valider(s).region, 'jazzara');
});
test('choix : un seul par région, effets appliqués', () => {
  const s = S.neuve(); S.avancer(s, 'sylvaria', 'echo'); assert.equal(S.choisir(s, 'sylvaria', 'cloches'), null);
  assert.equal(S.choisir(s, 'sylvaria', 'chaises').effet, 'lien'); assert.equal(s.echos.lyrea.lien, 10); assert.equal(S.choisir(s, 'sylvaria', 'enfants'), null);
  assert.equal(s.or, 0);
  S.choisir(s, 'jazzara', 'ouverte'); assert.equal(s.or, 120); S.choisir(s, 'volkaris', 'enclume'); S.choisir(s, 'nereide', 'fond');
  assert.deepEqual(S.bonus(s), { pv: 10, harmonie: 10 });
});
test('liens, évolutions et scènes', () => {
  const s = S.neuve(); assert.deepEqual(S.gagnerLien(s, 'lyrea', 5), {}); assert.equal(S.sceneDeLien(s, 'lyrea'), -1); S.avancer(s, 'sylvaria', 'echo');
  assert.deepEqual(S.gagnerLien(s, 'lyrea', 25), {}); assert.equal(S.sceneDeLien(s, 'lyrea'), 0); s.echos.lyrea.scenes++; assert.equal(S.sceneDeLien(s, 'lyrea'), -1);
  assert.deepEqual(S.gagnerLien(s, 'lyrea', 10), { stade: 2 }); assert.deepEqual(S.gagnerLien(s, 'lyrea', 500), { stade: 3 }); assert.equal(s.echos.lyrea.lien, 100);
  S.gagnerLien(s, 'lyrea', NaN); assert.equal(s.echos.lyrea.lien, 100);
});
test('grimoire, achats et tournoi', () => {
  const s = S.neuve(); assert.ok(S.decouvrir(s, 'Do Ré La')); assert.ok(!S.decouvrir(s, ['Do', 'Ré', 'La'])); assert.ok(!S.decouvrir(s, 'Do Ré'));
  assert.ok(!S.basculerFavori(s, 'Mi Fa Mi'));
  assert.ok(S.basculerFavori(s, 'Do Ré La')); assert.ok(!S.basculerFavori(s, 'Do Ré La')); assert.deepEqual(s.grimoire.favoris, []);
  assert.equal(S.acheter(s, 'tapis_portees'), 'pauvre'); S.gagnerOr(s, 50); assert.equal(S.acheter(s, 'tapis_portees'), 'achete'); assert.equal(s.or, 10);
  assert.equal(S.acheter(s, 'tapis_portees'), 'deja'); assert.equal(S.acheter(s, 'x'), 'inconnu');
  assert.equal(S.prochainAdversaire(s).id, 'barnabe'); assert.equal(S.battre(s, 'barnabe'), 60); assert.equal(S.battre(s, 'barnabe'), 0);
  assert.equal(S.prochainAdversaire(s).id, 'philomene');
});
test('partage d’une mélodie par code', () => {
  for (const nom of ['Berceuse', 'Été à 5 – « fin » 🎵', 'a-b-c', '100 %']) {
    const m = { nom, notes: ['Do', 'Mi', 'Sol', 'Si'] }; assert.deepEqual(S.decoder(S.coder(m)), m, nom); }
  const c = S.coder({ nom: 'Test', notes: ['Do', 'Ré'] }); assert.equal(S.decoder(c.replace('12', '13')), null); assert.equal(S.decoder(` ${c}\n`).nom, 'Test');
  for (const x of [null, undefined, '', 'ECHO--', 'ECHO-9-a-b', {}, c.slice(0, -1)]) assert.equal(S.decoder(x), null); assert.equal(S.coder({ nom: 'x', notes: [] }), null);
});
