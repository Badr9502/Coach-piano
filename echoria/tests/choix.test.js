import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/sauvegarde.js';
import { ORDRE, ETAPES, REGIONS, FINAL, ECHOS, CONSERVATOIRE, composerFin, symphonie } from '../src/histoire.js';

const choixDe = id => REGIONS[id].boss.choix.options.map(o => o.id), dialogue = (L, ou) => { assert.ok(L?.length, ou); for (const l of L) assert.ok(typeof l[0] === 'string' && l[1]?.length > 2, `${ou} : ${JSON.stringify(l)}`); };
test('les échos d’un choix répondent à un choix qui existe, et aux deux', () => {
  for (const [i, id] of ORDRE.entries()) {
    for (const p of REGIONS[id].pnj) if (p.selon) { assert.deepEqual(Object.keys(p.selon).sort(), choixDe(id).sort(), `${id} ${p.nom}`); for (const k in p.selon) dialogue(p.selon[k], `${id} ${k}`); }
    const R = REGIONS[id].souvenirs; if (R) { assert.ok(i > 0, id); assert.deepEqual(Object.keys(R).sort(), choixDe(ORDRE[i - 1]).sort(), `${id} : souvenirs`); for (const k in R) dialogue(R[k], `${id} ${k}`); }
    if (FINAL.epilogue) assert.deepEqual(Object.keys(FINAL.epilogue[id]).sort(), choixDe(id).sort(), `${id} : épilogue`);
  }
  const tous = ORDRE.flatMap(choixDe); assert.equal(new Set(tous).size, tous.length, 'deux choix portent le même nom');
});
test('un souvenir ne fait parler que des compagnons déjà rencontrés', () => {
  const connus = new Set(['', 'Lior']);
  for (const id of ORDRE) { for (const L of Object.values(REGIONS[id].souvenirs ?? {})) for (const [qui] of L) assert.ok(connus.has(qui), `${id} : ${qui}`); connus.add(ECHOS[REGIONS[id].echo.id].nom); }
});
test('les fins se racontent en entier, au bout de tous les choix', () => {
  for (const o of FINAL.boss.choix.options) for (const n of ['Do', 'Si']) { const F = composerFin(o.id, n); assert.ok(F.titre); dialogue(F.lignes, o.id); if (F.village) dialogue(F.village, `${o.id} village`); }
  // toutes les combinaisons de choix, avec une équipe complète ou vide
  for (let k = 0; k < 2 ** ORDRE.length; k++) dialogue(symphonie({ choix: Object.fromEntries(ORDRE.map((id, i) => [id, choixDe(id)[k >> i & 1]])), echos: k % 2 ? Object.keys(ECHOS).slice(0, 3) : [], instruments: [] }), `symphonie ${k}`);
  for (const q of CONSERVATOIRE.scenes ?? []) { assert.ok(q.echos.every(id => ECHOS[id])); dialogue(q.lignes, q.echos.join()); }
});
// Une partie enregistrée par une version déjà en ligne doit se retrouver intacte.
test('une ancienne sauvegarde reprend exactement où elle en était', () => {
  const faits = f => ({ faits: f, pnj: [true, false], rare: false }), reglages = { volume: .5, luminosite: 1, qualite: 'basse', secousses: false, rythme: true, noms: 'progres', niveau: 'douce' };
  const vieille = { version: 1, commencee: true, region: 'volkaris', lieu: 'region', heure: 14.2, regions: { sylvaria: faits([...ETAPES]), jazzara: faits([...ETAPES]), volkaris: faits(['arrivee', 'zone0', 'echo']) },
    notes: ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'], echos: { lyrea: { stade: 2, lien: 62, scenes: 1 }, sylpheo: { stade: 1, lien: 26, scenes: 0 }, drakhor: { stade: 1, lien: 4, scenes: 0 } }, equipe: ['drakhor', 'lyrea'],
    instruments: ['harpe_aube', 'saxo_lune'], choix: { sylvaria: 'chaises', jazzara: 'reservee' }, melodies: ['sylvaria', 'jazzara'], grimoire: { decouverts: ['Mi Fa Mi'], favoris: ['Mi Fa Mi'] }, or: 374, reglages,
    decorations: { achetees: ['lanternes'], posees: [{ id: 'lanternes', x: 0, z: 0, angle: 0 }] }, concerts: { donnes: 2, record: 80 }, tournoi: { battus: ['barnabe'], gagne: false }, partitions: [{ nom: 'Berceuse', notes: ['Do', 'Mi'] }], defaites: 1, fins: [], duree: 5000 };
  const s = S.valider(JSON.parse(JSON.stringify(vieille))); for (const k of ['commencee', 'region', 'lieu', 'heure', 'notes', 'echos', 'equipe', 'instruments', 'choix', 'melodies', 'grimoire', 'or', 'reglages', 'concerts', 'tournoi', 'partitions', 'defaites', 'fins']) assert.deepEqual(s[k], vieille[k], k);
  assert.equal(S.etape(s), 'zone1'); assert.deepEqual(s.decorations.posees.map(d => d.id), ['lanternes']);
  // partie finie avant que les choix ne soient notés : on la garde, sans choix inventé
  const finie = { ...vieille, regions: Object.fromEntries(ORDRE.map(id => [id, faits([...ETAPES])])), choix: undefined, fins: ['taire', 'terminer'], lieu: 'final' }, f = S.valider(finie);
  assert.deepEqual(f.choix, {}); assert.deepEqual(f.fins, ['taire', 'terminer']); assert.equal(f.lieu, 'final'); dialogue(symphonie({ choix: f.choix, echos: f.equipe, instruments: f.instruments }), 'sans choix');
});
