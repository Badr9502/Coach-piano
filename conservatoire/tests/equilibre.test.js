import test from 'node:test'; import assert from 'node:assert/strict';
import { COMBATS, JOUEURS, mesurer } from '../outils/equilibre.mjs';
const boss = c => c.types.length === 1 && c.types[0] !== 'feutre', taux = (c, j, niv, d) => mesurer(c, JOUEURS[j], 600, niv, d).gagne;
for (const c of COMBATS) test(`équilibre, ${c.nom}`, () => {
  assert.ok(taux(c, 'debutant', 'douce') >= 90, 'douce : un débutant passe'); assert.ok(taux(c, 'moyen', 'normale') >= 88, 'normale : un joueur moyen passe'); assert.ok(taux(c, 'bon', 'virtuose') >= 88, 'virtuose : un bon joueur passe');
  assert.ok(taux(c, 'debutant', 'normale') >= 33, 'normale : possible pour un débutant'); assert.ok(taux(c, 'debutant', 'normale', 2) >= 92, 'le coup de pouce débloque');
  if (boss(c)) assert.ok(taux(c, 'debutant', 'virtuose') < 75, 'virtuose : un vrai défi');
});
