# Echoria : contrat entre les pièces du jeu

Jeu de rôle original en 3D, **tour par tour**, d'après le PDF « Echoria, La Symphonie oubliée ». Three.js 0.170 vendoré dans `lib/`, modules ES sans compilation, joué dans le navigateur (téléphone et ordinateur). Pas de micro. Langue : français, y compris noms de code et commentaires.

## Règles communes
- Chacun n'écrit **que ses fichiers**. Aucun `git add`, `commit` ou `push` : l'assemblage s'en charge. Ne rien toucher hors de `echoria/`.
- Pas de réseau, pas de nouvelle dépendance, pas d'image ou de son externe : tout est généré par le code. Rien d'emprunté à une œuvre existante.
- Code lisible : lignes de 180 caractères au plus, noms clairs, un commentaire là où ce n'est pas évident.
- Lior (l'humain joué) et Lyréa : **jamais de pronom ni d'accord genré** (« Lior avance », pas « il est prêt »). Le joueur est tutoyé.
- Images de contrôle : `node outils/photo.cjs SORTIE.png 1000 700 "voir.html?…"` (serveur déjà lancé sur le port 8131, ne pas le relancer ni l'arrêter). Sorties dans le dossier `/tmp/claude-0/s/771998644270/scratchpad/agents/<ton nom>/`. **Regarder ses images** avec Read et corriger jusqu'à ce que ce soit beau et lisible. Une seule image à la fois par agent.
- Commandes courtes (moins d'une minute). N'arrêter que ses propres processus, par pid.
- **Style visuel demandé par l'auteur : l'esprit de Ni no Kuni et du Studio Ghibli**, avec des créations originales. Formes simples et généreuses, gros feuillages ronds, grands ciels de cumulus peints, couleurs franches et chaudes, ombres violettes ou bleues jamais noires, décor accueillant et habité, petits détails de vie. `src/style.js` applique déjà à toutes les `MeshStandardMaterial` la lumière en aplats et le contre-jour, et `contour(g)` ajoute le trait d'encre aux personnages (fait par la visionneuse et le jeu, ne pas l'appeler soi-même ; `mesh.userData.sansTrait = true` pour l'éviter sur les yeux ou les lueurs). Ne pas créer d'éclairage maison. Préférer de grandes masses de couleur unie à la texture fine. Références : `src/perso/sylvaria.js`, `src/foret.js`, `src/lyrea.js`. Illustrations de l'auteur : `/tmp/claude-0/s/771998644270/scratchpad/pdf/im-000.png` (Lior) et `im-001.png` (Lyréa).

## Identifiants
- Notes et éléments : Do terre, Ré eau, Mi feu, Fa vent, Sol foudre, La lumiere, Si ombre.
- Régions, dans l'ordre : sylvaria (orchestral, forêt), jazzara (jazz, ville nocturne), volkaris (rock/métal, volcans et forteresses), nereide (piano et ambiant, royaume sous-marin), solmara (musique orientale, désert et palais flottants), neonys (électro, métropole futuriste), noctaria (chœurs gothiques, royaume maudit).
- Échos (instrument, pouvoir, région) : lyrea (harpe, guérison et protection, sylvaria), sylpheo (flûte, vent et mobilité, jazzara), drakhor (guitare électrique, foudre et destruction, volkaris), astreon (cloche céleste, temps, nereide), tambora (tambour, séismes, solmara), gravorn (contrebasse, gravité, neonys), violyn (violon, illusions, noctaria).
- Ennemis : sylvaria ronce, pupitre, metronome ; jazzara trompeur (trompette-cambrioleur masqué), contretemps (ombre dansante) ; volkaris ampliroc (golem-ampli de lave), cymbalier (guerrier aux cymbales) ; nereide meduson (méduse-lustre), conquin (bernard-l'ermite dans une conque) ; solmara oudin (scorpion dont la carapace est un oud), sablier (djinn de sable dans un sablier) ; neonys glitchon (drone-égaliseur), basseur (caisson de basses à pattes) ; noctaria choriste (nonne-orgue spectrale), gargorgue (gargouille-tuyaux d'orgue).
- Boss : violoniste (Violoniste déchu, géant aux six bras, sylvaria), baron (Baron Contre-Jour, chef de big band sans visage, jazzara), forgeron (Forgefer, forgeron de riffs, volkaris), abyssine (diva des abysses au piano-corail, nereide), mirage (vizir-mirage aux miroirs de sable, solmara), algorythme (machine à tempo parfait, neonys), cantor (Cantor d'os et de vitraux, noctaria), maestro (Maestro du Silence, final).

## Personnages : `src/perso/<fichier>.js`
```js
export const CREER = { id(g, { stade = 1 } = {}) { /* remplit le T.Group g */ } };
export function animer(g, t, te, etat, id) {}  // t : temps global, te : temps depuis le début de l'état
```
- Pieds à y=0, regard vers +Z. Taille : Lior mesure 2,75 unités avec le chapeau. Ennemis 1,6 à 2,8 ; Échos 1,2 à 2,2 ; boss 5 à 7,5.
- États : `repos`, `marche`, `attaque` (0,9 s, impact à 0,45 s), `charge` (menace avant un gros coup), `touche` (0,6 s), `vaincu` (1,4 s puis tient). Tous visibles et différents, sans saut.
- Au plus 30 maillages et 60 000 triangles (boss 90 000) : fusionner avec `mergeGeometries` ce qui ne bouge pas. Outils dans `src/formes.js` (surface, drape, manche, main, masque, ruban, aj, grp, tissu…). Les pièces animées sont des groupes nommés (`grp(g,'brasG',…)`).
- Tissus : le matériau `tissu` demande des géométries faites par `surface/drape/manche/ruban` (attributs `onde` et `lisere`).
- Échos : `stade` 1, 2, 3 = évolutions, plus ornées et un peu plus grandes, clairement reconnaissables.

## Régions : `src/regions/<id>.js`
```js
export function creer(scene, { dense = 1 }) {
  return { g, nom, sol(x, z), bouger(x, z, r), etat(vie, rayon, x, z), heure(h), maj(dt, t), lieux, dispose() };
}
```
- Zone jouable : x de -14 à 14, z de -58 (fond) à 18 (entrée) ; on avance vers -z. Un chemin sinueux traverse. Au-delà, du décor lointain : jamais de bord visible.
- `lieux` : `{ depart:[x,z], zones:[[x,z],[x,z],[x,z]], enigme:[x,z], echo:[x,z], instrument:[x,z], pnj:[[x,z],[x,z]], boss:[x,z] }`. Zones de combat vers z = 2, -14, -30 ; boss vers -48. Autour de chaque zone, rayon 6,5 **plat et dégagé** (boss : 8,5), sinon les combats seront illisibles.
- `sol` : hauteur du terrain (continue). `bouger` : renvoie [x, z] corrigé contre les obstacles et les bords.
- `etat(vie, rayon, x, z)` : 0 = région muette (sombre, grise, éteinte), 1 = réveillée. Utiliser `vivant()` de `src/decor.js` pour toutes les matières : hors du rayon autour de (x,z), la couleur disparaît (uniformes partagés `U.uC`, `U.uR`). Animer aussi ciel, brouillard et lampes.
- `heure(h)` 0 à 24 : aube, jour, crépuscule, nuit ; ciel (`ciel()` de decor.js, uniformes modifiables), lumières, brouillard. Se combine avec `etat`.
- Repère géant propre à la région au fond, derrière le boss, visible de loin (comme l'arbre-harpe de Sylvaria), qui s'allume au réveil. Beaucoup de motifs musicaux dans le décor.
- Au plus 1,2 million de triangles à dense=1 ombres comprises, 150 appels de dessin : instancier et fusionner. `dense` réduit les semis. Lumières ponctuelles : 6 au plus, une seule source d'ombres (directionnelle, qui suit le joueur : exposer `soleil`).
- `dispose()` libère tout ce que la région a ajouté à la scène, brouillard compris.

## Combat : `src/combat.js` (règles pures, sans affichage)
```js
creerCombat({ equipe:[{id, stade, lien}], ennemis:['ronce', …], notes:[…], niveau:'douce'|'normale'|'virtuose', rang:1..8, defaites:0, instruments:[ids], hasard })
// → c : { tour, lior:{pv,pvMax,garde,charge}, echos:[{id,nom,pv,pvMax,ko}], ennemis:[{id,nom,pv,pvMax,faible:[éléments],resiste:[…],etats:{},vaincu,phase}], souffle:0..3, harmonie:0..100, grimoire }
actionsPossibles(c)                       // pour l'interface
agirLior(c, action, geste)                // action : {type:'attaque',cible} {type:'charge'} {type:'sort',notes:[n,n,n],cible,lecture:'parfaite'|null} {type:'garde'} {type:'ultime'}
agirEcho(c, k, action)                    // {type:'attaque'|'pouvoir', cible}
preparerEnnemis(c)                        // → attaques annoncées : [{ de, cible:'lior'|k, degats, geste:'parade'|'esquive', notes:null|[…], nom }]
subir(c, attaque, geste)                  // geste : null | 'bien' | 'parfait'
finTour(c)                                // effets qui durent, souffle, phases de boss
issue(c)                                  // null | 'victoire' | 'defaite'
```
Chaque fonction qui change l'état renvoie une liste d'évènements : `{type:'degats', sur:'e'|'l'|'c', i, valeur, element, parfait, faible, resiste}`, `{type:'soin',…}`, `{type:'etat', nom, …}`, `{type:'renvoi',…}`, `{type:'vaincu',…}`, `{type:'phase', i, phase}`, `{type:'texte', texte}`.
Tour : Lior agit, puis chaque Écho (3 au plus), puis les ennemis. Gestes du PDF : attaque sur le tempo +50 % ; charge = plus fort au tour suivant ; **parade parfaite** renvoie les vibrations ; **esquive parfaite** « ralentit le temps » = une action de plus au tour suivant ; ultime = symphonie avec les Échos quand l'harmonie est pleine. Rater un geste n'est jamais puni au-delà du coup normal.
`src/grimoire.js` : `RECETTES` (celles du PDF : Mi Fa Mi Tornade de feu, Ré Sol Sol Tempête électrique, Do Ré La Sanctuaire de régénération, Si Si Sol Éclipse foudroyante, plus au moins 20 autres logiques) et `sort(notes)` qui répond pour **n'importe quelle** suite de trois notes.

## Histoire : `src/histoire.js`
`INTRO`, `REGIONS[id] = { nom, univers, paysage, arrivee:[lignes], pnj:[{nom, lignes, apres}], zones:[{ ennemis:[ids], avant:[lignes], apres:[lignes], note:null|'Sol' }], echo:{ id, melodie:[notes], rencontre:[lignes], rejoint:[lignes], rare:{heure:[a,b], lignes} }, enigme:{ titre, texte, indices:[…], solution:[notes], reussite:[lignes] }, instrument:{ id, nom, effet, lignes }, boss:{ id, avant, phases:[[…],[…]], duel:[[3 notes]×3], apres, melodie:[notes], choix:{ question, options:[{texte, effet, lignes}×2] } }, reveil:[lignes] }`, `FINAL`, `CONSERVATOIRE` (dialogues, décorations achetables, concerts, tournoi). Une ligne = `[qui, texte]` ou `[qui, texte, { notes:[…] }]`.
`src/sauvegarde.js` : `neuve()`, `lire()`, `ecrire(s)`, `valider(o)` ; clé localStorage `echoria-1`, tolère tout contenu abîmé ou absence de stockage.

## Son : `src/son.js`
`export class Son` : `demarrer()`, `region(id)`, `mode('explore'|'combat'|'boss'|'conservatoire'|'titre'|'silence')`, `couches(0..4)`, `heure(h)`, `echos([ids])` (chacun ajoute son instrument), `phase(1..3)`, `temps()`, `duree1` (durée d'un temps en s), `phaseTemps(t)` 0..1, `prochain(t)` (instant du temps suivant), `ecart(t)` (ms au temps le plus proche), `note(n, {dans, volume, octave, instrument})`, `motif(notes, pas)`, `effet(nom)`, `volume(v)`, `pause()`, `reprendre()`. WebAudio seulement.
