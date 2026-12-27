# Le Conservatoire des Échos

Prototype de jeu de rôle musical original, en Three.js, sans étape de compilation.

- **Jouer en local :** `python3 -m http.server` dans ce dossier, puis ouvrir `http://localhost:8000`.
- **Commandes :** flèches ou ZQSD, notes `1` à `7` (dans l'ordre des touches affichées), agir `Espace`, changer de cible `Tab`, pause `Échap`. Tactile et manette aussi.
- **Lecture des notes :** les consignes sont écrites sur une portée en clé de sol. Le nom d'une note disparaît après 3 bonnes lectures, sa couleur après 6, et une erreur les ramène. Réglage « Noms des notes » : selon les progrès, toujours, jamais.
- **Mode piano :** Pause, puis « Jouer avec mon piano ». Il faut une page https (ou localhost) et l'accès au micro.
- **Tests des règles et du piano :** `npm test`
- **Entraînement :** paliers et choix des notes dans `src/entrainement.js`, sans affichage
- **Équilibre des combats :** `node outils/equilibre.mjs` simule trois types de joueurs sur chaque combat et chaque niveau
- **Partie complète automatique :** `node outils/partie-auto.cjs URL DOSSIER [telephone] [frapper] [suite] [final]` (`suite` : deuxième mouvement, `final` : troisième) (Playwright requis)
- **Autres cas (échos, défaite, sauvegarde, modèle absent) :** `node outils/verifs.cjs URL DOSSIER`

## Remplacer un modèle
Déposer le `.glb` dans `modeles/`, puis renseigner `fichier` dans `src/config-modeles.js`, comme pour `lior`.
Noms d'animations attendus : `repos`, `marche`, `attaque`, `touche`, `vaincu`. Celles qui manquent sont remplacées par un mouvement simple.
`outils/riguer_lior.py` est le script Blender qui a coloré et animé Lior.
