# Coach Piano

Application de pratique du piano, dans le navigateur (téléphone ou ordinateur), sans compte ni serveur.

- **Dix niveaux** : débutant (1 à 3), intermédiaire (4 à 7), avancé (8 à 10). Chaque groupe s'ouvre dès le départ.
- **Échauffement** : 80 exercices courts (cinq doigts, formules d'après Hanon, gammes, arpèges, doubles notes), avec doigtés, une main ou les deux.
- **Lecture de partitions** : 90 extraits de 2 ou 3 mesures d'œuvres du domaine public, sans aide affichée.
- **Hanon** : les 20 exercices de la première partie du « Pianiste virtuose », abrégés à une octave, à débloquer dans l'ordre.
- **Trois paliers** : 50 %, 75 % puis 100 % du tempo, avec métronome. Tu juges toi-même si c'est réussi ; 100 % réussi débloque l'exercice suivant.
- La progression est gardée dans le navigateur de l'appareil.

## Fichiers

- `index.html`, `style.css`, `app.js` : l'application.
- `exercices.js` : les exercices (notation expliquée en tête de fichier) et la progression. Pour ajouter un extrait, ajoute une entrée à `LECTURE_BASE` avec son `niveau`.
- `lectures.js` : 60 extraits tirés de recueils anciens (Aird, O'Neill, Northumbrian Minstrelsy, Ryan) et de chorals de Bach.
- `hanon.js` : les 20 exercices de Hanon (1873, domaine public), relevés dans l'édition Schirmer de 1900 gravée par [Mutopia](https://www.mutopiaproject.org) (Steve Taylor et Javier Ruiz-Alma, CC BY-SA 4.0).
- `tests/` : `node --test`.
- `vendor/` : VexFlow (gravure de la partition) et les polices, avec leurs licences.
- `partitions.html`, `omr.js` : le premier prototype (import de sa propre partition, écoute au micro).
