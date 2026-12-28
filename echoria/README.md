# Echoria, La Symphonie oubliée

Jeu de rôle 3D dans le navigateur. Le monde est devenu muet ; Lior et ses Échos lui rendent sa musique, région par région. Three.js, sans étape de construction.

## Lancer

```bash
python3 -m http.server 8131
```

Puis ouvrir `http://localhost:8131/index.html`.

## Jouer

| | Clavier et souris | Téléphone |
|---|---|---|
| Se déplacer | flèches ou ZQSD | glisser à gauche de l'écran |
| Sprinter | Maj en courant | pousser le pouce plus loin que le cercle |
| Tourner la caméra | glisser avec la souris | glisser partout ailleurs, deux appuis brefs pour recentrer |
| Agir, parler | E, Entrée ou Espace | bouton doré |
| Carte, sac | M, Échap | boutons en haut à droite |
| Notes | 1 à 7 ou Q S D F G H J | toucher les notes |

Combat au tour par tour : Lior, puis ses Échos, puis les ennemis. Un cercle se referme en rythme : appuyer quand il touche l'anneau doré frappe plus fort, pare ou esquive. Trois notes composent un sort.

## Organisation

- `src/jeu.js` boucle et lieux, `src/recit.js` déroulement de l'histoire, `src/exploration.js` déplacements, caméra et météo, `src/ecrans.js` carte, sac, énigmes
- `src/combat.js` et `src/grimoire.js` règles pures, `src/scene_combat.js` leur mise en scène, `src/effets.js`
- `src/histoire.js` tous les textes, `src/sauvegarde.js` la partie (gardée dans le navigateur)
- `src/son.js` et `src/partitions.js` musique et sons, entièrement calculés
- `src/regions/` les neuf décors, `src/perso/` les personnages (Lior compris : `lior.js`, corps, squelette et animations calculés)

## Vérifier

```bash
npm test
```

- `outils/partie.cjs 200` joue une vraie partie au clavier et à la souris
- `outils/robot.cjs "?robot=1&noir=1&depuis=volkaris:boss" 40 - "1"` démarre à une étape précise
- `voir.html?perso=boss1:mirage` ou `voir.html?region=solmara&heure=19` montre un personnage ou un décor
