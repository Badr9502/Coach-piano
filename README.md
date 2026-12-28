# Coach Piano

Application de pratique du piano, dans le navigateur (téléphone ou ordinateur), sans compte ni serveur.

- **Échauffement** : 20 exercices courts (formules d'après Hanon, gammes, arpèges), avec doigtés, une main ou les deux.
- **Lecture de partitions** : 30 extraits de 2 ou 3 mesures d'œuvres du domaine public, sans aide affichée.
- **Trois paliers** : 50 %, 75 % puis 100 % du tempo, avec métronome. Tu juges toi-même si c'est réussi ; 100 % réussi débloque l'exercice suivant.
- La progression est gardée dans le navigateur de l'appareil.

## Fichiers

- `index.html`, `style.css`, `app.js` : l'application.
- `exercices.js` : les exercices (notation expliquée en tête de fichier) et la progression. Pour ajouter un extrait, ajoute une entrée à `LECTURE` et son identifiant dans l'ordre de travail juste après.
- `tests/` : `node --test`.
- `vendor/` : VexFlow (gravure de la partition) et les polices, avec leurs licences.
- `partitions.html`, `omr.js` : le premier prototype (import de sa propre partition, écoute au micro).
