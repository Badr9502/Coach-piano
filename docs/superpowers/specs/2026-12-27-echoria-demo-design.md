# Echoria, La Symphonie oubliée : conception de la démo

> **Mise à jour.** Deux décisions ont changé ce projet après sa rédaction : le combat est **au tour par tour**, et c'est le **jeu complet du PDF** qui est construit, pas seulement une démo de Sylvaria (neuf lieux, sept Échos, huit boss, conservatoire, tournoi, deux fins). Le jeu se joue sans vrai piano. Le contrat technique à jour est `echoria/CONTRAT.md` ; ce qui suit garde la trace de l'intention de départ.

Statut : à valider. Source : le PDF « Echoria » (5 pages) fourni par l'auteur du projet.
Les choix marqués **(P)** sont des propositions, absentes du PDF.

## Intention
Un jeu d'action et d'aventure en 3D où la musique est la magie. On explore, on combat en temps réel et on compose ses sorts en trois notes.

**Réussi si** une personne qui ne lit pas la musique finit la démo en 20 à 30 minutes, reconnaît quelques notes à la fin et veut voir la suite.

**Dans la démo :** un village, une forêt, trois types d'ennemis, un boss, quatre sorts, un compagnon (Lyréa).

**Hors de la démo :** micro et vrai piano (écartés pour le moment par l'auteur), les six autres régions et les six autres Échos, le conservatoire à construire, les tournois et le partage en ligne, le cycle du jour, la météo.

**À éviter :** punir une erreur de rythme ou de lecture, un combat illisible sur téléphone, reprendre des éléments d'une œuvre existante.

## Approches étudiées
| Approche | Avantage | Limite |
|---|---|---|
| Transformer le Conservatoire | Un seul jeu | On perd un jeu terminé, combat à refaire quand même |
| **Nouveau jeu à côté (P, retenu)** | Le Conservatoire reste intact, départ propre | Quelques fichiers en double |
| Unity | Meilleur rendu possible | Pas de lien à ouvrir simplement sur téléphone, tout est à refaire |

- Dossier `echoria/`, Three.js, dans le navigateur, sur téléphone et ordinateur.
- **Repris en copie :** modèle de Lior, familier, dessin des portées, son, affichage 3D, chargement des modèles.
- **Nouveau :** combat, caméra, ennemis, boss, décors, musique, histoire, interface.

## Histoire de la démo
Sept compositeurs ont créé le monde en jouant une symphonie. Un huitième, oublié de tous, veut en effacer chaque note : le Maestro du Silence.

Lior porte un diapason géant, mais n'a jamais produit une note magique. Son don : entendre la mélodie des âmes. **(P)** Le diapason frappe donc dès le début, mais les sorts n'arrivent qu'avec Lyréa, qui prête ses cordes. Lior entend, Lyréa joue.

| Étape | Durée | Ce qui se passe | Ce qu'on apprend |
|---|---|---|---|
| 1. Le village | 4 min | La fête musicale s'arrête net, les instruments se taisent un à un. Lior entend un appel dans la forêt. | Se déplacer, parler |
| 2. L'orée | 5 min | Premiers ennemis. Rencontre avec Lyréa. | Frapper en rythme, esquiver ; Do, Ré, La et le Sanctuaire |
| 3. La clairière aux harpes | 6 min | Une énigme : remettre une mélodie dans l'ordre. | Parer ; Mi, Fa et la Tornade |
| 4. Le vieux kiosque | 5 min | Les trois types d'ennemis ensemble. | Charger ; Sol et la Tempête |
| 5. Le Violoniste déchu | 5 min | Le boss, en trois phases. | L'attaque ultime ; Si |
| 6. Le réveil | 2 min | On joue l'Éclipse pour briser le dernier sceau. La forêt s'illumine, l'orchestre est complet. Le Maestro apparaît au loin. | |

## Ambiance
La forêt commence **sombre et muette**. Chaque zone libérée retrouve ses couleurs, ses lucioles et un instrument : harpe, flûte, cordes, puis l'orchestre entier. On entend ses progrès.

Les personnages gardent le style graphique du modèle de Lior. À chaque sort, une portée lumineuse se dessine dans l'air et l'herbe ondule.

## Combat
Temps réel, vue de dos légèrement haute, visée automatique sur l'ennemi le plus proche. Valeurs de départ **(P)**, à régler en jouant.

| Action | Effet |
|---|---|
| Attaque | Trois coups : 8, 8, 12. Sur le tempo : +50 %. Hors tempo : dégâts normaux, jamais de pénalité. |
| Attaque chargée | Garder appuyé 0,8 s : 24 dégâts autour de soi. |
| Esquive | Roulade. Au dernier instant : tout ralentit pendant 2 s. |
| Parade | Au bon moment : le coup est renvoyé, 20 dégâts. |
| Ultime | Jauge pleine : symphonie avec Lyréa, 80 dégâts à tous. |

- Lior a 100 points de vie. Après une défaite, on reprend au début du combat.
- Le tempo se voit : un cercle pulse aux pieds de Lior. Il s'entend aussi dans la musique.
- Trois niveaux de difficulté. Le niveau Douce élargit le moment de l'esquive et de la parade.

## Sorts et grimoire
1. On ouvre le grimoire : **le temps ralentit fortement** (15 % de la vitesse).
2. On choisit un sort. Ses trois notes s'affichent sur une portée en clé de sol.
3. On les joue sur les sept touches à l'écran, ou de 1 à 7. Le sort part.

- Un sort coûte une charge. On en garde trois au maximum ; quatre coups réussis en rendent une.
- **Lecture (P) :** le nom des notes s'efface au fil des réussites et revient après une erreur. Trois notes lues du premier coup : sort 25 % plus fort.
- Une erreur ne fait rien perdre : la note attendue s'affiche et on recommence.
- **Composer librement :** les autres suites de trois notes lancent un petit sort de l'élément de la première note. Trouver une recette l'inscrit dans le grimoire, même avant qu'on l'apprenne.

| Notes | Sort | Effet (P) |
|---|---|---|
| Do Ré La | Sanctuaire de régénération | Cercle de soin : 40 points de vie en 5 s |
| Mi Fa Mi | Tornade de feu | Attire les ennemis et les brûle : 45 dégâts |
| Ré Sol Sol | Tempête électrique | Éclairs sur tous les ennemis : 30 dégâts, étourdis |
| Si Si Sol | Éclipse foudroyante | Obtenue après le boss, brise le dernier sceau |

Éléments : Do terre, Ré eau, Mi feu, Fa vent, Sol foudre, La lumière, Si ombre.

## Ennemis (P, le PDF n'en donne que le nombre)
| Ennemi | Allure | Façon de se battre | Réponse à découvrir |
|---|---|---|---|
| Ronce sourde | Bête de ronces enroulée sur un tambour crevé | Charge tout droit | Esquiver |
| Pupitre errant | Pupitre voûté, partitions en guise d'ailes | Lance des pages de loin | Parer, pour les renvoyer |
| Métronome rouillé | Grosse carapace à balancier | Protégé sauf quand le balancier est au bout | Frapper en rythme ou charger |

## Le Violoniste déchu
Géant aux six bras, fait de bois de violon et de tissu noir. 600 points de vie.

| Phase | Musique | Combat |
|---|---|---|
| 1. Solo | Un violon seul | Un archet : coups lents et larges |
| 2. Orchestre | Tout l'orchestre, tempo plus rapide | Les autres bras se lèvent, ondes au sol, un Pupitre en renfort |
| 3. Duel | Question et réponse | Il joue trois notes affichées sur une portée. On répond avec les mêmes. Trois bonnes réponses l'emportent, une erreur donne un nouvel essai. |

## Commandes
| | Clavier et souris | Téléphone | Manette |
|---|---|---|---|
| Bouger | ZQSD ou flèches | Joystick à gauche | Stick gauche |
| Attaquer, charger | Clic gauche ou J | Grand bouton | X |
| Esquiver | Espace | Bouton | A |
| Parer | Clic droit ou K | Bouton | B |
| Grimoire | A ou G | Bouton | Y |
| Ultime | R | Bouton quand la jauge est pleine | Gâchette droite |

Sur téléphone, la démo se joue de préférence en largeur.

## Limites connues
- Lyréa, les ennemis et le boss sont modélisés par le code, au style de Lior. L'illustration du PDF donne le cap, pas le rendu exact. Un `.glb` peut remplacer chaque personnage sans changer le jeu.
- Lior n'a que cinq animations. Esquive, parade et charge sont à créer avec Blender.
- Musique entièrement originale et produite par le code : un orchestre évoqué, pas enregistré.

## Construction, étape par étape
1. **Aperçu en images :** la forêt muette, la forêt réveillée, un combat. À valider avant la suite.
2. **Le combat seul**, dans une arène jouable, avec les trois ennemis et les sorts.
3. **Le village et la forêt**, avec l'histoire et Lyréa.
4. **Le Violoniste déchu** et la fin.
5. **Réglage** de la difficulté et vérification sur les formats de téléphone.

Chaque étape donne quelque chose à regarder ou à jouer.

## Vérification
- Règles du combat et des sorts séparées de l'affichage et testées automatiquement.
- Un robot joue la démo entière ; un simulateur mesure la difficulté pour trois types de joueurs.
- Images vérifiées sur téléphone (droit et couché) et ordinateur.
- Le Conservatoire et Coach Piano ne sont pas modifiés.
