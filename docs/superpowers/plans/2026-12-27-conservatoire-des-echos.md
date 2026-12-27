# Le Conservatoire des Échos : plan de construction

**But :** un prototype jouable d'environ 10 minutes dans `conservatoire/`.
**Technique :** modules JavaScript sans étape de compilation, Three.js 0.170 copié dans `lib/`, tests `node --test`.
**Conception :** `docs/superpowers/specs/2026-12-27-conservatoire-des-echos-design.md`

## Tâches
- [x] 1. `src/regles.js` : combat sans affichage. `creerCombat`, `jugement`, `resoudreTour`, `attaquer`, `finTour`, `issue`. Tests : valeurs du tableau de conception.
- [x] 2. `modeles/lior.glb` et `src/modeles.js` : modèle fourni allégé, coloré, animé ; modèles provisoires pour les autres rôles ; repli si un fichier manque.
- [x] 3. `src/monde.js` : quatre salles, lumière, Silence, caméra, effets, deux niveaux de qualité.
- [x] 4. `src/son.js` : tempo, musique par couches, notes et effets.
- [x] 5. `src/entrees.js`, `src/piano.js` : tactile, clavier, manette, micro.
- [x] 6. `src/histoire.js`, `src/sauvegarde.js`, `src/jeu.js` : dialogues, déroulé, combat, fin.
- [x] 7. Partie complète jouée automatiquement dans un navigateur, formats ordinateur et téléphone.

## Points à surveiller
- Un ennemi doit toujours pouvoir être apaisé : un coup ne le fait pas passer directement de plus de 25 % à 0.
- Une note bâillonnée ne doit jamais empêcher de jouer.
- Stockage du navigateur ou micro refusés : le jeu continue.
- Modèle absent ou illisible : modèle provisoire.
- Onglet masqué : pause automatique.
