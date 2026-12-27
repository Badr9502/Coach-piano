# Le Conservatoire des Échos : conception du prototype

Statut : validé le 27 décembre 2026, prototype construit dans `conservatoire/`.

![Exploration](conservatoire-img/exploration.jpg)
![Combat](conservatoire-img/combat.jpg)

Les personnages visibles sur ces aperçus sont provisoires.

## Intention
Un jeu de rôle original dans une école de musique magique, avec l'esprit des jeux
de rôle sur console portable : explorer, combattre au tour par tour, suivre une histoire.
La musique relie tout : elle éclaire, ouvre les portes et sert à combattre.

**Réussi si** une partie d'environ 10 minutes donne envie de voir la suite, et si une
personne qui ne lit pas la musique peut la terminer.

**Hors du prototype :** les trois autres ailes, les actes 2 et 3, l'équipe, le multijoueur.

**À éviter :** punir les erreurs de rythme, rendre l'écran illisible à force d'obscurité,
reprendre des éléments d'une œuvre existante.

## Approches étudiées
| Façon de jouer | Avantage | Limite |
|---|---|---|
| Touches à l'écran seulement | Simple, jouable partout | Aucun lien avec le piano |
| Vrai piano obligatoire | Unique | Injouable loin de l'instrument |
| **Écran, piano en option (retenue)** | Jouable partout, garde le lien | Un peu plus de travail |

Rendu : **Three.js**, dans le navigateur, sur téléphone et ordinateur.

## Histoire
Au Conservatoire, chaque élève possède une note, sa « voix ». Celle de Lior est muette.
Quand le Silence vole celle des autres, Lior est la seule personne immunisée.
- **Acte 1 (début dans le prototype) :** retrouver les premières voix.
- **Acte 2 :** les Sourdines sont nées de mélodies interdites par l'école.
- **Acte 3 :** le Silence est une élève effacée des registres. Deux fins : la vaincre,
  ou terminer sa mélodie.

## Déroulé du prototype
1. **Arrivée :** le hall s'éteint. Lior trouve le diapason et apprend Do et Mi.
2. **Galerie :** première Sourdine de feutre. Lior apprend Sol, puis l'accord majeur.
3. **Atelier :** deux Cloches bâillonnées, un souvenir à écouter. Lior apprend La.
4. **Grande salle :** jouer La-Do-Mi, motif entendu dans le souvenir, ouvre la porte-violon.
5. **Boss, Tacet :** un chef d'orchestre sans orchestre. Sa défaite rallume l'aile
   et révèle le premier indice sur l'élève effacée.

## Exploration
- Vue légèrement de haut. Joystick tactile, flèches/ZQSD ou manette.
- Jouer une note éclaire les alentours 3 secondes et révèle passages et créatures.
- Une zone libérée reste éclairée et ajoute un instrument à la musique.
- Les ennemis sont visibles : aucun combat aléatoire.
- Sauvegarde automatique à chaque salle, sur l'appareil.

## Combat
Lior a 30 points de vie et 4 Souffles au maximum. Lior en regagne 2 par tour.
Chaque note coûte 1 Souffle ; on joue de 1 à 3 notes par tour.

| Jeu | Effet |
|---|---|
| Do, Braise | 4 dégâts |
| Mi, Givre | 3 dégâts, réduit la prochaine attaque de 1 |
| Sol, Éclair | 3 dégâts à la cible, 1 aux autres |
| La, Soin | rend 4 points de vie |
| Do-Mi-Sol, accord majeur | 14 dégâts au lieu des effets séparés |
| La-Do-Mi, accord mineur | rend 10 points de vie et bloque la prochaine attaque |

- **Faiblesse :** la bonne note double les dégâts de cette note. Un accord qui la contient
  gagne 4 dégâts.
- **Rythme :** à 120 ms du temps ou moins, +50 % ; à 250 ms ou moins, +20 % ; sinon effet
  normal. Une option permet de désactiver le rythme.
- **Parade :** jouer la note affichée quand l'ennemi frappe réduit les dégâts de moitié.
- **Apaiser :** sous 25 % de vie, un ennemi laisse entendre un motif de 3 notes.
  Le rejouer le libère au lieu de le vaincre. Le jeu retient ce choix pour la fin.
- **Vacillement :** un coup ne fait jamais passer un ennemi directement de plus de 25 % de vie à zéro ;
  il garde 1 point de vie jusqu'à la fin du tour. Le choix d'apaiser existe donc toujours.
- **Défaite :** on reprend au début du combat.

| Ennemi | Vie | Attaque | Faible à | Particularité |
|---|---|---|---|---|
| Sourdine de feutre | 16 | 4 | Mi | absorbe la première note du combat |
| Cloche bâillonnée | 10 | 3 | Sol | bloque une note pendant un tour |
| Tacet (boss) | 48 | 5 | change tous les 2 tours | à mi-vie, le tempo passe de 80 à 100 et il frappe deux fois |

Ces valeurs sont un point de départ, à régler en jouant.

## Modèles fournis par l'auteur du projet
Quatre modèles pour le prototype : **Lior, Sourdine de feutre, Cloche bâillonnée, Tacet**.
En les attendant, le jeu utilise des modèles provisoires : le travail n'est jamais bloqué.

| | Demandé |
|---|---|
| Format | `.glb` de préférence ; `.gltf`, `.fbx` ou `.obj` à convertir |
| Poids | 5 Mo ou moins chacun |
| Détail | environ 15 000 triangles, 25 000 pour le boss |
| Textures | 1024 px, 2048 px au maximum |
| Squelette | nécessaire pour des mouvements naturels |
| Animations | repos, marche (Lior), attaque, touché, vaincu |

- Un fichier de réglages associe chaque rôle à son modèle, sa taille, son orientation et
  ses animations. Remplacer un modèle ne demande pas de toucher aux règles du jeu.
- Sans animation, le jeu applique un balancement et des bonds simples.
- Noms, histoire et capacités s'adaptent si l'apparence des modèles le demande.
- Les modèles doivent être des créations originales ou avoir une licence qui autorise leur
  usage. La source et la licence de chacun sont notées dans `CREDITS.md`.

### Ajouts pendant la construction
- **Lior** : modèle fourni par l'auteur du projet, allégé, coloré, muni d'un squelette et animé.
- **Vibrisse** (nom provisoire) : familier dessiné par l'auteur du projet. C'est la voix du diapason
  qui prend forme. Vibrisse suit Lior, s'écarte vers les échos cachés et, une fois par combat, bloque
  l'attaque qui laisserait Lior à 8 points de vie ou moins.
- **Sourdine, Cloche et Tacet** : modèles refaits en drapés pour s'accorder au style de Lior.

### Apprendre à lire les notes
Demande de l'auteur du projet : le jeu apprend aussi à lire une partition.
- Les touches forment une vraie portée en clé de sol : Do sous la portée, Mi sur la première ligne,
  Sol sur la deuxième, La dans le deuxième interligne.
- Portes, parades et mélodies fredonnées se lisent sur la portée. Le nom s'efface après 3 bonnes
  lectures, la couleur après 6 ; une erreur retire 2 points. La progression reste d'une partie à l'autre.
- Lire et jouer en rythme sont jugés à part : une bonne note jouée trop tôt compte comme bien lue.

### Deuxième mouvement : l'aile des Vents
Se lance à la fin du premier, ou depuis l'écran titre. Le choix fait face à Tacet change l'ouverture.

| Salle | Nouveauté | Porte |
|---|---|---|
| Le Passage des Soufflets | Ré | Do Ré Mi |
| La Volière des Flûtes | deux Anches, puis Si | Sol Si Ré, dans tous les ordres |
| La Chambre nº 4 | Sourdine et Anche, puis Fa, la voix de Vibrisse | la gamme entière |
| Le Grand Orgue | Fermata | la berceuse Mi Fa La |

- **Ré, Brise :** 3 dégâts, rend 1 souffle. **Fa, Écho :** 2 dégâts, double la note suivante.
  **Si, Trille :** frappe deux fois 2 dégâts.
- **Accords :** Do, Fa et Sol majeurs frappent ; La, Ré et Mi mineurs soignent et protègent.
- **Anche siffleuse :** 12 PV, attaque 3, craint Ré, vole 1 souffle si l'attaque n'est pas parée.
- **Fermata :** 54 PV, attaque 5, faiblesse qui change (Ré, Fa, Si). Un tour sur deux, un point d'orgue
  arrête l'anneau de parade pendant un temps.
- **Révélation :** l'élève effacée s'appelle Aria, et le Silence est ce qu'il reste d'elle sans sa voix.
- **Clavier :** les chiffres suivent l'ordre des touches affichées.

### Troisième mouvement : l'aile fermée
Se lance à la fin du deuxième, ou depuis l'écran titre.

| Salle | Nouveauté | Porte |
|---|---|---|
| L'Aile fermée | la partition qui enseigne le soupir | Sol Mi Do |
| La Salle des Absents | deux Soupirs | Fa La Do, dans tous les ordres |
| La Galerie des Miroirs | Cloche et Soupir, puis le souvenir d'Aria | Si La Sol |
| Le Cœur du Silence | le Silence | Mi Fa La Si La Sol |

- **Le soupir :** un tour sur deux, l'anneau montre un soupir. Il faut ne rien jouer ; jouer fait prendre le coup.
- **Soupir (ennemi) :** 14 PV, attaque 4, craint Fa, motif La Sol La.
- **Le Silence :** 60 PV, attaque 5, faiblesse qui change, jamais La. Fa Ré Do, la fin de la berceuse, le libère.
- **Choix passés :** Tacet écouté bloque le premier coup. Fermata écoutée rend le souffle et 10 PV à la mi-combat.
- **Fin écoutée :** Aria revient, Lior joue avec elle la berceuse entière (Mi Fa La Si La Sol Fa Ré Do) à son rythme.
- **Fin combattue :** les voix reviennent, sauf celle de Vibrisse ; la berceuse reste inachevée.

### Difficulté
Trois niveaux, au choix dans les réglages. Les valeurs sont dans `NIVEAUX` (`src/regles.js`) et vérifiées par simulation.

| Niveau | PV des ennemis | PV des gardiens | Attaque | Parade |
|---|---|---|---|---|
| Douce | × 0,9 | × 1,1 | telle quelle | ± 0,35 s |
| Normale (au départ) | × 1,1 | × 1,4 | + 1 | ± 0,25 s |
| Virtuose | × 1,4 | × 1,8 | + 2 | ± 0,16 s |

- **Coup de pouce :** en Douce et en Normale, chaque défaite retire 1 à l'attaque pour l'essai suivant, deux fois au plus.
- **Note répétée :** dans une même suite, la deuxième vaut 70 %, la troisième 50 %.
- **Accords majeurs :** 16 dégâts, 22 s'ils contiennent la faiblesse. **Parade :** moitié des dégâts, arrondie vers le bas.
- **Avec un vrai piano :** la tolérance de parade ne descend jamais sous 0,25 s.
- Ces valeurs remplacent celles données plus haut pour les accords, les PV et l'attaque.

### Entraînement à la lecture
Bouton « Lire les notes » sur l'écran titre. Aucun chronomètre, aucune défaite.

| Palier | Notes | Questions |
|---|---|---|
| Trois repères | Do Mi Sol | 12 |
| Cinq notes | Do à Sol | 15 |
| Toute la gamme | Do à Si | 20 |
| Petites phrases | Do à Si | 6 suites de 4 notes |

- Une note jamais vue est d'abord montrée avec son nom et sa place ; elle ne compte pas dans le résultat.
- Pendant une question, ni la note ni les touches ne donnent la réponse : pas de couleur, pas de portée sur les touches.
- Une erreur montre la réponse ; il faut jouer la bonne note, qui revient quelques questions plus loin.
- Les notes peu connues reviennent plus souvent. Les progrès sont les mêmes que dans l'aventure.
- À 85 % ou plus, le palier suivant est proposé. Le meilleur résultat de chaque palier est gardé.

**Clé de fa :** choix sur le même écran. Mêmes quatre paliers, une octave plus bas (Do3 à Si3, sans ligne supplémentaire) ; les trois repères sont Do, Fa et La. Les progrès et résultats sont séparés de ceux de la clé de sol. L'aventure reste en clé de sol. Le micro reconnaît le nom de la note, pas son octave.

**Deux clés :** la grande portée du piano, clé de sol en haut et clé de fa en bas. Mêmes paliers, avec les notes des deux clés (16, 20, 28 questions, puis 6 phrases où les mains alternent). Chaque réponse compte dans les progrès de sa clé ; les meilleurs résultats sont gardés à part.

**Dièses et bémols :** bouton sur le même écran, pour les trois choix de clé.

| Exercice | Notes | Questions |
|---|---|---|
| Les dièses | Do♯ Ré♯ Fa♯ Sol♯ La♯ et leurs notes naturelles | 18 |
| Les bémols | Ré♭ Mi♭ Sol♭ La♭ Si♭ et leurs notes naturelles | 18 |
| Dièses et bémols | les dix-sept notes | 26 |
| Phrases en couleurs | les dix-sept notes | 6 suites de 4 |

- Les cinq touches noires s'affichent au-dessus des blanches, avec leurs deux noms. Do♯ et Ré♭ sont la même touche.
- Dans une phrase, une même note de base ne sert qu'une fois : aucun bécarre n'est nécessaire.
- Mi♯, Si♯, Fa♭ et Do♭ ne sont pas demandés.
- Le micro ne reconnaît les touches noires que pendant ces exercices. L'aventure reste sur les touches blanches.
- Clavier : Majuscule et le chiffre. Manette : bouton haut gauche et la note.

## Image et son
- Nuit, clair de lune, brume légère, rares lumières chaudes ; zones du Silence presque noires.
- Chaque note a sa couleur **et** son nom : la couleur n'est jamais la seule indication.
- Réglages : luminosité, qualité, secousses de caméra, volume.
- Musiques et sons originaux, produits par le jeu dans le navigateur.
- Cible : 30 images par seconde sur un téléphone récent, 60 sur ordinateur.

## Mode piano
- En option, avec autorisation du micro et page en https.
- Notes jouées l'une après l'autre, à n'importe quelle octave, accords compris :
  c'est plus fiable que de reconnaître trois notes simultanées.
- Le son du jeu baisse pendant l'écoute. Un court réglage mesure le retard du micro.
- Les touches à l'écran restent toujours actives.

## Organisation
- Dossier `conservatoire/`, sans modification de Coach Piano.
- Parties séparées : règles du combat, exploration, rendu, son, entrées, modèles, sauvegarde.
- Les règles du combat ne dépendent pas de l'affichage et sont couvertes par des tests.
- Vérification dans un navigateur, aux formats ordinateur et téléphone.

## Laissé à la construction
Dialogues exacts, mélodies, plan des salles, effets visuels et équilibrage fin.
