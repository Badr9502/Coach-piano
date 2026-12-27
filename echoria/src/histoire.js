// Toute l'aventure d'Echoria : dialogues, énigmes, choix, final et conservatoire. Aucune logique d'affichage ici.
// Une ligne = [qui, texte] ou [qui, texte, { notes }]. « qui » est le nom affiché, "" pour le récit.
// Lior et Lyréa : jamais de pronom ni d'accord genré. Personne ne se vouvoie.
const n = s => s.split(" "); // "Do Ré La" devient ["Do", "Ré", "La"]

export const NOTES = n("Do Ré Mi Fa Sol La Si");
export const ELEMENTS = { Do: "terre", Ré: "eau", Mi: "feu", Fa: "vent", Sol: "foudre", La: "lumiere", Si: "ombre" };
export const ORDRE = ["sylvaria", "jazzara", "volkaris", "nereide", "solmara", "neonys", "noctaria"];
// Déroulé conseillé d'une région. Dans Sylvaria il compte : l'énigme demande des notes gagnées dans la zone 2 (zone1).
export const ETAPES = ["arrivee", "zone0", "echo", "zone1", "enigme", "zone2", "instrument", "boss", "reveil"];

// Le cœur du secret : la dernière note de chaque mélodie de boss vient d'Oriane. Mises bout à bout,
// elles forment la chanson qu'elle n'a jamais finie. Il manque la huitième note.
export const MELODIE_ORIANE = n("Mi Sol La Sol Fa Mi Ré");

export const COMPOSITEURS = [
  { nom: "Aubépin", region: "sylvaria", trait: "Il parlait aux arbres. Certains répondaient, surtout les saules." },
  { nom: "Mado Velours", region: "jazzara", trait: "Elle a inventé la nuit parce qu’elle détestait se lever." },
  { nom: "Brann Tonnerre", region: "volkaris", trait: "Il composait à coups de marteau. Ses voisins ont inventé la distance." },
  { nom: "Nérine", region: "nereide", trait: "Elle attendait la marée pour écrire, et la marée prenait son temps." },
  { nom: "Zahir le Conteur", region: "solmara", trait: "Il commençait trois histoires à la fois et les finissait toutes." },
  { nom: "Ixe", region: "neonys", trait: "Personne n’a vu son visage. On a retrouvé quatre cents câbles." },
  { nom: "Ombeline", region: "noctaria", trait: "Elle écrivait pour ceux qui dorment, sans jamais les réveiller." },
  { nom: "Anselme", region: null, trait: "Il a écrit les silences entre les notes. Personne n’a pensé à le remercier." }
];

// Nom affiché → identifiant du personnage en 3D, pour les portraits.
export const PORTRAITS = {
  "Lior": "lior", "Lyréa": "lyrea", "Sylphéo": "sylpheo", "Drakhor": "drakhor", "Astréon": "astreon", "Tambora": "tambora", "Gravorn": "gravorn", "Violyn": "violyn",
  "Le Violoniste": "violoniste", "Le Baron": "baron", "Forgefer": "forgeron", "Abyssine": "abyssine", "Mirage": "mirage", "Algorythme": "algorythme",
  "Le Cantor": "cantor", "Le Maestro": "maestro"
};

// Effets des choix faits après les boss. Le jeu applique, l'histoire raconte.
export const EFFETS_CHOIX = {
  lien: { valeur: 10, texte: "Le lien de tous tes Échos grandit." },
  or: { valeur: 120, texte: "Tu reçois 120 échos d’or." },
  harmonie: { valeur: 10, texte: "Tes combats commencent avec un peu d’harmonie." },
  pv: { valeur: 10, texte: "Lior résiste mieux aux coups." }
};

export const INTRO = [
  ["", "Il y a mille ans, sept compositeurs ont joué une symphonie. À la dernière mesure, le monde était là."],
  ["", "Le premier avait joué les forêts. La deuxième, la nuit. Les autres, le feu, la mer, le sable, les villes et les ombres."],
  ["", "On apprend leurs sept noms à l’école. On n’apprend pas qu’ils étaient huit."],
  ["", "Au bord de Sylvaria, le village de Pré-aux-Cordes prépare sa fête. On accorde les volets. On fait répéter les grenouilles."],
  ["Mamie Bourdon", "Lior ! Descends de ce toit et viens tenir ton rang. Enfin, ton diapason."],
  ["Lior", "Il ne sonne pas, Mamie. Il n’a jamais sonné."],
  ["Mamie Bourdon", "Alors tiens-le bien droit. De loin, ça fait illusion."],
  ["", "Sous ton manteau jaune, tu portes un diapason géant. De ta vie, tu n’as jamais produit une seule note magique."],
  ["", "Mais tu entends autre chose. Mamie Bourdon fredonne par le cœur. Le boulanger joue faux quand il ment sur la farine."],
  ["", "La fanfare entame la marche. Le tambour s’arrête. Puis les flûtes. Puis le ruisseau."],
  ["Tilio", "Mamie ? Je tape dans mes mains et ça ne fait rien."],
  ["Mamie Bourdon", "Mes ruches… Elles ne bourdonnent plus. Rentre à la maison, Tilio. Vite."],
  ["", "Au-dessus du village passe une ombre longue, une baguette blanche à la main. On l’appelle le Maestro du Silence."],
  ["Le Maestro", "Voilà. C’est mieux ainsi."],
  ["", "Tout se tait. Sauf, très loin sous les arbres, trois notes minuscules.", { notes: n("Do Ré La") }],
  ["Lior", "Quelqu’un appelle. Personne d’autre n’entend ?"],
  ["Mamie Bourdon", "Moi, je n’entends que toi. Alors vas-y, et prends une écharpe."]
];

export const REGIONS = {};

// ───────────── Sylvaria : l'émerveillement, la douceur, les absents dont on garde la chaise ─────────────
REGIONS.sylvaria = {
  nom: "Sylvaria", univers: "Musique orchestrale", paysage: "Forêt féerique et lumineuse", compositeur: "Aubépin",
  arrivee: [
    ["", "La forêt de Sylvaria. D’habitude, les feuilles jouent en entrant. Aujourd’hui, même tes pas ne font aucun bruit."],
    ["Lior", "D’accord. Une forêt sans un bruit. Ce n’est pas du tout inquiétant."],
    ["", "Les trois notes reviennent, un peu plus près. Quelqu’un tremble en les jouant.", { notes: n("Do Ré La") }]
  ],
  pnj: [
    { nom: "Mamie Bourdon",
      lignes: [
        ["Mamie Bourdon", "J’ai dit de prendre une écharpe. Tu as pris un manteau. Bon. Ça ira."],
        ["Mamie Bourdon", "Mes abeilles donnent le la à tout le village. Sans elles, le pain ne lève même plus en mesure."],
        ["Lior", "Je vais chercher ce qui les a fait taire."],
        ["Mamie Bourdon", "Avance quand le cercle bat à tes pieds. Mon grand-père chassait les ronces comme ça. En rythme."]
      ],
      apres: [
        ["Mamie Bourdon", "Écoute-moi ça ! Trois ruches en do, une en sol. Et une qui n’en fait qu’à sa tête."],
        ["Mamie Bourdon", "Aurèle est passé prendre du miel. Il a dit bonjour. Avec deux mains seulement, le reste portait des paniers."]
      ] },
    { nom: "Tilio",
      lignes: [
        ["Tilio", "Chut ! Ah non, pardon. On n’a plus besoin de le dire."],
        ["Tilio", "Le géant du kiosque, c’est mon professeur. Aurèle Brisebois. Avant, il n’avait que deux bras."],
        ["Tilio", "Il y avait quatre musiciens avec lui. Quand la musique s’est éteinte, ils sont partis, l’un après l’autre."],
        ["Tilio", "Tous les soirs, il installait quand même leurs quatre chaises. Moi, je les essuyais."],
        ["Tilio", "Un matin, il lui avait poussé un bras de plus. Il a dit : « Comme ça, l’alto jouera quand même. »"]
      ],
      apres: [
        ["Tilio", "Il m’a redonné une leçon ! J’ai joué faux du début à la fin. Il a pleuré. De joie, je crois."],
        ["Tilio", "Je continue d’essuyer les chaises. On ne sait jamais."]
      ] }
  ],
  zones: [
    { ennemis: ["ronce"], notes: n("Do Ré La"),
      avant: [
        ["", "Une boule de ronces roule sur le chemin. Au milieu, un tambour crevé bat dans le vide."],
        ["Lior", "Une Ronce sourde. Pas de magie, pas de panique. J’ai un diapason et de bonnes chaussures."]
      ],
      apres: [
        ["", "La Ronce se déroule. Une pousse verte sort du tambour, visiblement soulagée."],
        ["", "Dans l’air restent trois notes, comme trois lucioles. Elles attendent quelque chose de toi.", { notes: n("Do Ré La") }],
        ["Lior", "Do pour la terre, Ré pour l’eau, La pour la lumière. Je les entends. Mais les jouer…"]
      ] },
    { ennemis: ["ronce", "pupitre"], notes: n("Mi Fa"),
      avant: [
        ["Lyréa", "Attention, un Pupitre errant. Il lance des partitions."],
        ["Lior", "C’est grave ?"],
        ["Lyréa", "Il lance celles pour débutants. En plein visage. Renvoie-les-lui !"]
      ],
      apres: [
        ["", "Le Pupitre referme ses pages avec soin et s’endort debout. Une feuille s’en échappe, encore tiède.", { notes: n("Mi Fa") }],
        ["Lyréa", "Mi, le feu. Fa, le vent. Mi, Fa, Mi : l’un souffle sur l’autre et on obtient une tornade."],
        ["Lior", "Dans une forêt ?"],
        ["Lyréa", "Une tornade polie. Je tiens les cordes, ne t’en fais pas."]
      ] },
    { ennemis: ["ronce", "pupitre", "metronome"], notes: ["Sol"],
      avant: [
        ["", "Tic. Tac. Tic. Un vieux Métronome rouillé barre le chemin, et il a amené du renfort."],
        ["Lyréa", "Sa carapace ne s’ouvre qu’au bout du balancier. Garde tes forces, puis frappe d’un seul coup."]
      ],
      apres: [
        ["", "Le Métronome s’arrête sur tic. Il a l’air content de ne plus avoir à dire tac."],
        ["", "Une étincelle saute de son ressort jusqu’à ton diapason.", { notes: ["Sol"] }],
        ["Lyréa", "Sol, la foudre. Ré, Sol, Sol : l’eau d’abord, deux éclairs ensuite. Et on s’écarte."],
        ["Lyréa", "Tu entends ce violon, au kiosque ? Il joue les cinq parties. Il n’y a qu’une personne là-bas."]
      ] }
  ],
  echo: {
    id: "lyrea", melodie: n("Do Ré La"),
    rencontre: [
      ["", "Entre deux racines, une petite créature serre une harpe contre son cœur. Une corde sur deux est muette."],
      ["Lyréa", "Tu m’entends ? Pour de vrai ? J’appelle depuis trois jours. Même les hiboux ont haussé les épaules."],
      ["Lior", "J’entends la mélodie des gens. La tienne hésite sur la dernière note."],
      ["Lyréa", "J’ai oublié où je dois finir. Rejoue-la-moi, et je saurai.", { notes: n("Do Ré La") }]
    ],
    rejoint: [
      ["", "Do. Ré. La. Tu montres les notes, la harpe les joue. Une lumière ronde s’ouvre sous les fougères.", { notes: n("Do Ré La") }],
      ["Lior", "C’est la première fois que ça marche."],
      ["Lyréa", "Normal. Toi, tu entends sans pouvoir jouer. Moi, je joue sans savoir quoi. On fait un sorcier à deux."],
      ["Lyréa", "Je m’appelle Lyréa. Je soigne, je protège, et je mange beaucoup de mûres. Autant le dire tout de suite."]
    ],
    rare: { heure: [5, 7], temps: "pluie", lignes: [
      ["Lyréa", "Viens voir. À cette heure-ci, la rosée accorde les cordes toute seule."],
      ["Lyréa", "Quand j’appelais, je jouais tout bas. J’avais peur que quelqu’un vienne. Et peur que personne ne vienne."],
      ["Lior", "Et maintenant ?"],
      ["Lyréa", "Maintenant je joue fort. Tant pis pour les hiboux."]
    ] }
  },
  enigme: {
    titre: "La clairière aux quatre harpes",
    texte: "Quatre harpes : une racine, une goutte, une flamme, une feuille au vent. " +
      "« La racine passe avant tous. La feuille ferme la marche. La goutte ne touche jamais la feuille. »",
    indices: [
      "Chaque dessin est l’élément d’une note : terre Do, eau Ré, feu Mi, vent Fa.",
      "La racine est première, la feuille dernière. Il reste deux places au milieu.",
      "La goutte ne peut pas être à côté de la feuille : elle suit donc la racine. Do, Ré, puis Mi, puis Fa."
    ],
    solution: n("Do Ré Mi Fa"),
    reussite: [
      ["", "Les quatre harpes vibrent ensemble. Les branches s’écartent et font une révérence un peu raide.", { notes: n("Do Ré Mi Fa") }],
      ["Lyréa", "Do, Ré, Mi, Fa. C’était un escalier, tout bêtement."],
      ["Lior", "Les meilleurs passages secrets sont des escaliers."]
    ]
  },
  instrument: {
    id: "harpe_aube", nom: "Harpe de l’aube", effet: "À chaque fin de tour, toute l’équipe reprend un peu de vie.",
    lignes: [
      ["", "Sous l’écorce d’un vieil arbre dort une harpe grande comme la main. Ses cordes sont des rayons de soleil."],
      ["Lyréa", "La Harpe de l’aube ! Aubépin la jouait pour réveiller les fleurs. Les tulipes râlaient à chaque fois."]
    ]
  },
  boss: {
    id: "violoniste", notes: ["Si"],
    avant: [
      ["", "Au kiosque, un géant joue devant quatre chaises vides. Six bras. Un seul archet bouge. Les autres attendent leur entrée."],
      ["Lior", "Aurèle Brisebois ? Tilio s’inquiète pour toi."],
      ["Le Violoniste", "Chut. Le concert commence. Mes amis vont arriver d’une minute à l’autre."],
      ["Lyréa", "Il y a de la poussière sur les chaises, Lior. Beaucoup de poussière."]
    ],
    phases: [
      [
        ["Le Violoniste", "Puisqu’ils sont en retard, je jouerai pour eux. L’alto ! Le violoncelle ! Tous !"],
        ["", "Les autres bras se lèvent. L’orchestre entre et le tempo s’emballe."]
      ],
      [
        ["Le Violoniste", "Je ne sais plus quel bras est à moi… Réponds-moi. Que quelqu’un, enfin, me réponde."],
        ["Lyréa", "Il ne se bat plus, il pose une question. Écoute ses notes et rends-les-lui."]
      ]
    ],
    duel: [n("Do Mi Sol"), n("La Sol Mi"), n("Ré Fa La")],
    apres: [
      ["", "Quatre archets tombent. Le géant regarde les deux mains qui lui restent, comme s’il les retrouvait dans un tiroir."],
      ["Le Violoniste", "Quatre amis, quatre bras. Je croyais que, si leur musique continuait, ils n’étaient pas vraiment partis."],
      ["Lior", "J’ai entendu ta partie. Sous les autres. Elle est belle toute seule."],
      ["Le Violoniste", "Prends-la. La dernière note n’est pas de moi, je l’ai toujours sue sans savoir d’où.", { notes: n("Sol La Sol Mi") }]
    ],
    melodie: n("Sol La Sol Mi"),
    choix: {
      question: "Que faire des quatre archets tombés ?",
      options: [
        { id: "chaises", voie: "garder", texte: "Poser un archet sur chaque chaise.", effet: "lien",
          lignes: [
            ["Le Violoniste", "L’alto ici. Le violoncelle là. Voilà. Maintenant, je joue pour eux, et plus à leur place."],
            ["", "Tilio sort son chiffon et essuie la première chaise."]
          ] },
        { id: "enfants", voie: "partir", texte: "Donner les archets aux enfants du village.", effet: "or",
          lignes: [
            ["Le Violoniste", "Quatre débutants d’un coup. Mes oreilles vont souffrir. Ça m’a manqué."],
            ["", "Le premier son ressemble à un chat dans un seau. Aurèle demande un bis."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Il reste un sceau noir sur la forêt. Une note sombre t’attend au fond du violon.", { notes: ["Si"] }],
    ["Lyréa", "Si, l’ombre. Deux fois l’ombre et un éclair : l’Éclipse foudroyante. À nous deux.", { notes: n("Si Si Sol") }],
    ["", "Le sceau éclate. Les bois, les cuivres, les cordes : la forêt retrouve tout son orchestre, grenouilles comprises."],
    ["Le Maestro", "Tu as rallumé une forêt. As-tu demandé si quelqu’un, quelque part, avait besoin qu’elle se taise ?"],
    ["Lior", "Attends ! Ta mélodie… Je l’entends à peine. Il manque la fin."],
    ["", "Le Maestro s’arrête. Une seconde seulement. Puis il s’en va vers la ville où il fait toujours nuit."]
  ]
};

// ───────────── Jazzara : la nuit, l'enquête, l'humour sec ─────────────
REGIONS.jazzara = {
  nom: "Jazzara", univers: "Jazz", paysage: "Ville nocturne et mystérieuse", compositeur: "Mado Velours",
  arrivee: [
    ["", "Jazzara. Minuit et quart depuis mille ans. Les néons clignotent sans grésiller, la pluie tombe sans clapoter."],
    ["Lyréa", "Il y a un chat qui nous suit."],
    ["Lior", "C’est un étui à saxophone."],
    ["Lyréa", "Il y a un étui à saxophone qui nous suit."]
  ],
  pnj: [
    { nom: "Nine Quinquet",
      lignes: [
        ["Nine Quinquet", "Bienvenue à La Contrebande. On sert du sirop, du silence, et le sirop est tiède."],
        ["Nine Quinquet", "Avant, le Baron jouait ici tous les soirs. Vingt musiciens, et lui devant, à chercher des yeux la table sept."],
        ["Nine Quinquet", "C’était la table de mon père. Oscar. Il n’a pas manqué un concert en trente ans."],
        ["Lior", "Et le Baron le savait ?"],
        ["Nine Quinquet", "Papa n’applaudissait pas, il souriait vers le plafond. Je crois que le Baron l’a mal pris."]
      ],
      apres: [
        ["Nine Quinquet", "Le Baron a demandé quel sirop buvait mon père. Menthe. Il en commande deux, maintenant."],
        ["Nine Quinquet", "Reste pour le deuxième set. Le premier est bon, mais au deuxième ils oublient qu’on les regarde."]
      ] },
    { nom: "Sergent Croche",
      lignes: [
        ["Sergent Croche", "Halte ! Où étais-tu cette nuit ?"],
        ["Lior", "Ici, il fait toujours nuit."],
        ["Sergent Croche", "Réponse suspecte. Je note. On m’a volé quarante-deux solos, une sirène et mon sifflet."],
        ["Sergent Croche", "Le voleur a un masque, trois pistons et un pavillon en cuivre. J’hésite entre plusieurs suspects."],
        ["Lyréa", "C’est une trompette."],
        ["Sergent Croche", "Ne m’influence pas."]
      ],
      apres: [
        ["Sergent Croche", "Affaire classée ! Le coupable était une trompette. J’ai eu l’intuition tout de suite."],
        ["Sergent Croche", "J’ai récupéré mon sifflet. Il fait des accords de neuvième, à présent. Les voleurs s’arrêtent pour écouter."]
      ] }
  ],
  zones: [
    { ennemis: ["trompeur"], notes: [],
      avant: [
        ["", "Un masque, une cape, trois pistons. Le Trompeur sort d’une fenêtre avec un solo sous le bras."],
        ["Lior", "Rends ça !"],
        ["Lyréa", "Il fait semblant de partir à gauche. Ils font toujours semblant de partir à gauche."]
      ],
      apres: [
        ["", "Le Trompeur laisse tomber son sac. Une pluie de petites notes bleues court se cacher sous les voitures."],
        ["Lyréa", "Il y a un courant d’air dans cette ruelle. Il siffle… juste."]
      ] },
    { ennemis: ["trompeur", "contretemps"], notes: [],
      avant: [
        ["", "Une ombre danse sur le mur, toute seule. Personne devant le lampadaire."],
        ["Sylphéo", "Un Contretemps ! Il frappe là où tu ne l’attends pas. Donc, attends-le là où tu ne l’attends pas."],
        ["Lior", "Merci, c’est très clair."]
      ],
      apres: [
        ["", "L’ombre salue, puis se recolle aux pieds d’un réverbère qui la cherchait depuis des mois."],
        ["Sylphéo", "Trois rues plus loin, une porte ne s’ouvre qu’à l’envers. J’ai essayé par le trou de la serrure : j’ai éternué."]
      ] },
    { ennemis: ["contretemps", "trompeur", "contretemps"], notes: [],
      avant: [
        ["", "Devant le grand théâtre, deux ombres et un masque jouent aux cartes. Ils se lèvent en même temps."],
        ["Lyréa", "Ils trichaient tous les trois. Je le dis pour ta conscience."]
      ],
      apres: [
        ["", "Les ombres s’étirent, le masque s’incline. Derrière eux, l’affiche annonce : « Ce soir, le Baron Contre-Jour »."],
        ["Lior", "Sur l’affiche, il n’a pas de visage."],
        ["Sylphéo", "Sur scène non plus, il paraît."]
      ] }
  ],
  echo: {
    id: "sylpheo", melodie: n("Sol La Si La"),
    rencontre: [
      ["", "Ton chapeau s’envole, fait le tour du réverbère, puis revient se poser. De travers."],
      ["Sylphéo", "Bonsoir ! Sylphéo, flûte, livraisons, courants d’air. Je ne reste pas, je ne reste jamais."],
      ["Lior", "Ta mélodie tourne en rond depuis un moment. On dirait qu’elle cherche une porte ouverte."],
      ["Sylphéo", "N’importe quoi. Enfin, un peu. Tu saurais la jouer sans l’enfermer ?", { notes: n("Sol La Si La") }]
    ],
    rejoint: [
      ["", "La flûte prend la suite de la harpe. Tous les journaux de la rue se lèvent et dansent.", { notes: n("Sol La Si La") }],
      ["Sylphéo", "Tu as laissé la fin ouverte ! Personne ne laisse la fin ouverte."],
      ["Lyréa", "Donc tu viens avec nous ?"],
      ["Sylphéo", "Je pars toujours. Mais je peux partir dans la même direction."]
    ],
    rare: { heure: [23, 1], temps: "brume", lignes: [
      ["Sylphéo", "Minuit. L’heure où toutes les fenêtres de la ville ont une musique différente."],
      ["Sylphéo", "Je passe devant et je n’entre pas. Je me dis que ça ferait claquer les portes."],
      ["Lior", "La nôtre, on l’a calée avec une chaussure."],
      ["Sylphéo", "Une chaussure ? Pour moi ? Laquelle ? Je veux voir la chaussure."]
    ] }
  },
  enigme: {
    titre: "La porte de la flaque",
    texte: "L’enseigne du passage affiche Ré, Fa, La, Si. À ses pieds, une flaque la reflète. Le portier grogne : « Ici, on entre par le reflet. »",
    indices: [
      "Le portier ne veut pas de l’enseigne, mais de ce qu’on lit dans la flaque.",
      "Un reflet retourne l’ordre : ce qui était à la fin passe au début.",
      "Lis l’enseigne de droite à gauche : Si, La, Fa, Ré."
    ],
    solution: n("Si La Fa Ré"),
    reussite: [
      ["", "La flaque s’ouvre comme une trappe. Dessous, un escalier parfaitement sec.", { notes: n("Si La Fa Ré") }],
      ["Sylphéo", "Alors c’était ça ! J’aurais trouvé. Dans un siècle ou deux."]
    ]
  },
  instrument: {
    id: "saxo_lune", nom: "Saxophone de lune", effet: "Une attaque pile sur le tempo te rend un souffle.",
    lignes: [
      ["", "L’étui qui te suivait s’assoit, soupire et s’ouvre. Dedans, un saxophone brille comme une pleine lune."],
      ["Lyréa", "Il attendait que tu te retournes."],
      ["Lior", "Pardon. Je t’avais pris pour un chat. Non, attends, c’était l’inverse."]
    ]
  },
  boss: {
    id: "baron", notes: [],
    avant: [
      ["", "Un rideau rouge. Vingt musiciens d’ombre. Devant eux, un costume impeccable, un chapeau, et rien entre les deux."],
      ["Le Baron", "Regarde-moi bien. Qu’est-ce que tu vois ?"],
      ["Lior", "Un chapeau."],
      ["Le Baron", "Voilà. Trente ans de scène, et on ne retient que le chapeau. Messieurs, on lui joue la sortie."]
    ],
    phases: [
      [
        ["Le Baron", "Trente ans que je joue pour la table sept ! Pas un regard ! Cuivres, plus fort !"],
        ["", "Le big band se lève. Les projecteurs cherchent un visage et n’en trouvent pas."]
      ],
      [
        ["Le Baron", "À force de ne pas être vu, on s’efface. D’abord le sourire. Ensuite, le reste."],
        ["Lior", "Alors joue sans te montrer. Trois notes, et je te réponds dans le noir."]
      ]
    ],
    duel: [n("Ré Fa La"), n("Si La Fa"), n("Sol Si Ré")],
    apres: [
      ["Nine Quinquet", "Baron. L’homme de la table sept, c’était mon père. Il était aveugle."],
      ["Le Baron", "…Aveugle ?"],
      ["Nine Quinquet", "Il ne t’a jamais regardé. Il rentrait à pied et il me chantait tes solos. Tous. Avec les fausses notes."],
      ["", "Sous le chapeau, quelque chose se dessine. Un nez, d’abord. Il est plutôt grand."],
      ["Le Baron", "Voici mon meilleur solo. Il finit sur une note qui n’est pas à moi, elle traînait dans la salle.", { notes: n("Ré Fa La Sol") }]
    ],
    melodie: n("Ré Fa La Sol"),
    choix: {
      question: "Que devient la table sept ?",
      options: [
        { id: "reservee", voie: "garder", texte: "La laisser réservée à Oscar, avec son sirop de menthe.", effet: "harmonie",
          lignes: [
            ["Le Baron", "Un verre plein, une chaise vide. Je saurai où regarder quand j’aurai le trac."],
            ["Nine Quinquet", "Je ferai semblant de ne pas voir que tu bois le sirop après."]
          ] },
        { id: "ouverte", voie: "partir", texte: "Y inviter chaque soir quelqu’un qui n’est jamais venu.", effet: "or",
          lignes: [
            ["Le Baron", "Ce soir, la table sept est pour le Sergent Croche."],
            ["Sergent Croche", "Je ne connais rien au jazz. Je vais donc enquêter dessus."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Un néon grésille. Puis mille. La pluie se remet à jouer sur les capots, avec des balais."],
    ["Sylphéo", "Écoute ! Toutes les fenêtres en même temps. Et pas une seule porte qui claque."],
    ["Le Maestro", "Il a trouvé quelqu’un qui l’écoutait. Tant mieux pour lui."],
    ["Lior", "Et toi, qui t’écoutait ?"],
    ["", "Le Maestro ouvre la bouche, la referme, et part vers la montagne qui gronde."]
  ]
};

// ───────────── Volkaris : fort, chaud, franc ; et un grand silence dedans ─────────────
REGIONS.volkaris = {
  nom: "Volkaris", univers: "Rock et métal", paysage: "Volcans et forteresses", compositeur: "Brann Tonnerre",
  arrivee: [
    ["", "Volkaris. Des forteresses grandes comme des montagnes, des montagnes qui servent d’amplis. Et un écriteau."],
    ["Lyréa", "« Merci de faire du bruit après vingt-deux heures. » Je crois que je vais aimer cet endroit."],
    ["Sylphéo", "Ça sent le chat brûlé. C’est moi, je me suis approché trop près."]
  ],
  pnj: [
    { nom: "Berta Larsen",
      lignes: [
        ["Berta Larsen", "QUOI ? Ah, pardon. J’ai pris l’habitude. Berta Larsen, réglage du son, première apprentie de Forgefer."],
        ["Berta Larsen", "C’est lui qui forge tous les riffs du pays. À force de cogner, il a perdu l’ouïe. Un peu, puis tout."],
        ["Berta Larsen", "Il ne l’a dit à personne. Il tape plus fort, c’est tout. Il croit que c’est le monde qui baisse."],
        ["Lior", "Tu lui en as parlé ?"],
        ["Berta Larsen", "Tous les jours, pendant six ans. En criant. C’était peut-être ça, l’erreur."]
      ],
      apres: [
        ["Berta Larsen", "On se parle avec les mains, maintenant. Il me tape des blagues sur l’épaule. Elles sont nulles."],
        ["Berta Larsen", "Il m’a dit « bon travail ». Trois petits coups. J’ai encore la marque et je la garde."]
      ] },
    { nom: "Petit-Fracas",
      lignes: [
        ["", "Le garde de la forteresse mesure trois mètres. Il se penche, et chuchote."],
        ["Petit-Fracas", "Bonjour. Halte. Si ça ne te dérange pas."],
        ["Lior", "Pardon ?"],
        ["Petit-Fracas", "J’ai une toute petite voix. Au concours de cris, j’ai fini derrière une marmite."],
        ["Petit-Fracas", "Fais attention aux Amplirocs. Quand ils rougissent, c’est qu’ils se chargent. Mets-toi en garde."]
      ],
      apres: [
        ["Petit-Fracas", "Berta m’a donné un micro. J’ai dit « bonjour » et trois fenêtres sont tombées."],
        ["Petit-Fracas", "Je chante la berceuse du volcan, le soir. Il s’endort. Avant, il fallait quarante tambours."]
      ] }
  ],
  zones: [
    { ennemis: ["ampliroc"], notes: [],
      avant: [
        ["", "Un tas de roches se branche tout seul dans la lave. Un voyant rouge s’allume. Le bouton est sur onze."],
        ["Lyréa", "Un Ampliroc. L’eau n’aime pas trop la lave. Enfin, si : c’est la lave qui n’aime pas l’eau."]
      ],
      apres: [
        ["", "L’Ampliroc redescend à deux, puis à un, et ronronne comme un vieux frigo."],
        ["Sylphéo", "Derrière la coulée, quelqu’un joue une seule corde. Très vite. Pour ne pas s’arrêter."]
      ] },
    { ennemis: ["cymbalier", "ampliroc"], notes: [],
      avant: [
        ["Drakhor", "Un Cymbalier ! Il annonce toujours son coup. Il ouvre grand les bras, et PAF."],
        ["Lior", "Et toi, tu annonces les tiens ?"],
        ["Drakhor", "Moi, je brille avant. C’est plus élégant."]
      ],
      apres: [
        ["", "Le Cymbalier range ses disques l’un contre l’autre, tout doucement, pour ne réveiller personne."],
        ["Drakhor", "Plus haut, il y a les sept enclumes de Brann. Mon grand-père y a perdu deux dents."]
      ] },
    { ennemis: ["ampliroc", "cymbalier", "cymbalier"], notes: [],
      avant: [
        ["", "Le pont-levis. Deux Cymbaliers, un Ampliroc, et un paillasson qui dit « Entre et prends des coups »."],
        ["Lyréa", "Au moins, c’est honnête."]
      ],
      apres: [
        ["", "Le pont s’abaisse. À travers les murs, on sent des coups de marteau. On les sent, on ne les entend pas."],
        ["Lior", "Il frappe le même rythme encore et encore. On dirait quelqu’un qui toque à une porte."]
      ] }
  ],
  echo: {
    id: "drakhor", melodie: n("Mi Mi Sol Mi"),
    rencontre: [
      ["Drakhor", "HALTE ! Je suis Drakhor, la Foudre, le Fracas, la Fin des… attends, j’ai oublié le troisième."],
      ["Lyréa", "La Fin des Haricots ?"],
      ["Drakhor", "Rigole, va. Dès que je m’arrête de jouer, il fait si calme que j’entends mon ventre. Alors je ne m’arrête pas."],
      ["Lior", "Ta mélodie tient en quatre notes. Le reste, c’est pour faire peur. Je peux essayer ?", { notes: n("Mi Mi Sol Mi") }]
    ],
    rejoint: [
      ["", "Quatre notes, puis plus rien. Drakhor attend que le calme lui tombe dessus. Il ne se passe rien de grave.", { notes: n("Mi Mi Sol Mi") }],
      ["Drakhor", "Oh. C’est court, en fait, un silence. J’imaginais ça plus grand."],
      ["Drakhor", "Je viens. Je détruirai tes ennemis. Et je porterai les sacs, si quelqu’un a des sacs."]
    ],
    rare: { heure: [20, 22], temps: "orage", lignes: [
      ["Drakhor", "Regarde le cratère, à cette heure-ci. On dirait qu’il a avalé le soleil et qu’il fait semblant de rien."],
      ["Drakhor", "La « Fin des… », je l’ai retrouvée. C’était la Fin des Temps Calmes. C’est moins bien, non ?"],
      ["Lior", "La Fin des Haricots, c’était parfait."],
      ["Drakhor", "Je vais le faire graver."]
    ] }
  },
  enigme: {
    titre: "Les sept enclumes de Brann",
    texte: "Sept enclumes en cercle, de Do à Si. Le marteau de Brann a laissé sa marque sur Do, puis Mi, puis Sol. " +
      "« Le riff saute toujours une enclume. Frappe les trois suivantes. »",
    indices: [
      "De Do à Mi, on saute Ré. De Mi à Sol, on saute Fa. Continue avec le même saut.",
      "Après Sol, on saute La. Et comme les enclumes sont en cercle, après Si revient Do.",
      "Sol saute La et tombe sur Si. Si saute Do et tombe sur Ré. Ré saute Mi et tombe sur Fa."
    ],
    solution: n("Si Ré Fa"),
    reussite: [
      ["", "Les sept enclumes sonnent l’une après l’autre. Le mur du fond décide qu’il est une porte.", { notes: n("Si Ré Fa") }],
      ["Drakhor", "Et voilà comment on fait sans y laisser ses dents."]
    ]
  },
  instrument: {
    id: "medaillon_volcan", nom: "Médaillon du volcan", effet: "Ton explosion chargée est plus forte et brûle l’ennemi visé.",
    lignes: [
      ["", "Un médaillon de pierre noire bat au fond d’une coulée refroidie. Doucement, comme un cœur qui fait la sieste."],
      ["Drakhor", "Brann le portait pour jouer. Il disait que le volcan lui donnait la mesure. Le volcan disait l’inverse."]
    ]
  },
  boss: {
    id: "forgeron", notes: [],
    avant: [
      ["", "Forgefer frappe une enclume large comme une place de village. Il ne se retourne pas."],
      ["Lior", "Forgefer ! Berta voudrait te parler !"],
      ["Forgefer", "Quelqu’un est là ? Parle plus fort ! Tout le monde marmonne, dans ce pays !"],
      ["Lyréa", "Lior, il ne nous entend pas. Il n’entend rien du tout."]
    ],
    phases: [
      [
        ["Forgefer", "Ils ont tous baissé le son ! Alors je monte ! Plus de braise ! Plus de fer !"],
        ["", "La forge entière s’embrase. Le marteau tombe deux fois plus vite."]
      ],
      [
        ["Forgefer", "Mon marteau tremble… Attends. Refais ça. Ce que tu viens de faire, là, dans ma main."],
        ["Lior", "Il sent les vibrations ! Il écoute avec les mains. On joue contre l’enclume, tous ensemble !"]
      ]
    ],
    duel: [n("Mi Sol Mi"), n("La Sol Mi"), n("Si Sol La")],
    apres: [
      ["", "Tu poses le diapason contre sa paume. Forgefer ferme les yeux. Le géant ne bouge plus du tout."],
      ["Forgefer", "C’est… de la harpe ? Ça chatouille. J’avais oublié que ça chatouillait."],
      ["Berta Larsen", "Je tape dans ton dos, maître. Un, deux, trois. Ça veut dire : je suis là."],
      ["Forgefer", "Je te sens, petite. Prends mon riff, Lior. Au bout, il y a une note étrangère. Elle est douce.", { notes: n("Mi Sol Mi La") }]
    ],
    melodie: n("Mi Sol Mi La"),
    choix: {
      question: "Que faire de la grande enclume ?",
      options: [
        { id: "enclume", voie: "garder", texte: "La garder : elle fait sentir la musique à qui y pose les mains.", effet: "pv",
          lignes: [
            ["Forgefer", "Alors j’arrondis les coins. Pour que les enfants puissent s’asseoir dessus."],
            ["Petit-Fracas", "On m’entend, là-dessus. Même quand je chuchote."]
          ] },
        { id: "cloches", voie: "partir", texte: "La fondre pour en faire cent instruments.", effet: "or",
          lignes: [
            ["Forgefer", "Cent d’un coup ! Une vie entière à cogner dessus, et elle avait tout ça dedans."],
            ["Berta Larsen", "Je prends la première guitare. Je règle le volume moi-même, merci."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Les volcans crachent des étincelles en mesure. Dans les forteresses, dix mille personnes tapent du pied."],
    ["Drakhor", "VOLKARIS ! Est-ce que ça va ? Moi ça va ! Mieux, même !"],
    ["Le Maestro", "Cet homme n’entendait plus rien et il était malheureux. Curieux. Je pensais que ce serait un repos."],
    ["Lior", "Toi aussi, tu es malheureux. Je l’entends d’ici."],
    ["Le Maestro", "Alors cesse d’écouter. Va donc voir la mer, elle sait se taire."]
  ]
};

// ───────────── Néréide : lente, claire, un peu triste ; les gens parlent peu et bien ─────────────
REGIONS.nereide = {
  nom: "Néréide", univers: "Piano et musique ambiante", paysage: "Royaume sous-marin", compositeur: "Nérine",
  arrivee: [
    ["", "Néréide. La mer s’ouvre comme un rideau, et tu descends à pied. On respire. Personne ne sait pourquoi."],
    ["Drakhor", "Je suis une créature de foudre. Dans l’eau. Quelqu’un a réfléchi à ça ?"],
    ["Lyréa", "Pense à des choses calmes."],
    ["Drakhor", "Je pense à des biscuits."]
  ],
  pnj: [
    { nom: "Capitaine Soupir",
      lignes: [
        ["Capitaine Soupir", "Bonjour. … Pardon. … Ici, on laisse l’eau finir ses phrases."],
        ["Capitaine Soupir", "Une nuit, mon bateau a coulé. La Barcarolle. Dans le noir, on ne sait plus où est le haut."],
        ["Capitaine Soupir", "J’ai entendu une femme chanter. Une seule note, très longue. Je l’ai suivie. Et l’air est revenu."],
        ["Lior", "Tu sais qui c’était ?"],
        ["Capitaine Soupir", "Je suis redescendu pour la remercier. Je cherche depuis vingt ans. J’aime bien les poissons, remarque."]
      ],
      apres: [
        ["Capitaine Soupir", "Je lui ai dit merci. J’avais préparé un discours. J’ai dit « merci » et j’ai oublié le reste."],
        ["Capitaine Soupir", "Elle m’a répondu : « Vingt ans ? Tu nages mal. » … Je crois qu’on va bien s’entendre."]
      ] },
    { nom: "Perline",
      lignes: [
        ["Perline", "Ne marche pas là ! C’est ma collection. Coquillage un : une dispute. Coquillage deux : quelqu’un qui rit du nez."],
        ["Perline", "Les sons tombent au fond quand personne n’en veut. Je les range par taille."],
        ["Lyréa", "Et ce grand-là, tout au bout ?"],
        ["Perline", "Une dame qui dit pardon. Il y en a des centaines, des comme ça. Toujours la même dame."]
      ],
      apres: [
        ["Perline", "Le coquillage des pardons est vide ! La dame est venue les reprendre. Elle a dit que c’était réglé."],
        ["Perline", "J’y ai mis Drakhor qui ronfle. C’est ma plus belle pièce."]
      ] }
  ],
  zones: [
    { ennemis: ["meduson"], notes: [],
      avant: [
        ["", "Un lustre descend lentement du plafond de la mer. Il a des tentacules, et ses bougies sont allumées."],
        ["Lior", "Comment peut-on avoir des bougies allumées sous…"],
        ["Lyréa", "Pas maintenant, Lior !"]
      ],
      apres: [
        ["", "Le Méduson remonte vers les vagues et reprend sa place, bien au centre, comme dans un salon."],
        ["Lior", "Une cloche sonne, là-bas. Elle sonne l’heure d’avant."]
      ] },
    { ennemis: ["conquin", "meduson"], notes: [],
      avant: [
        ["Astréon", "Dans quatre secondes, cette conque va nous sauter dessus. Trois. Je te laisse la surprise."],
        ["", "Un Conquin jaillit du sable. Il a l’air vexé d’être attendu."]
      ],
      apres: [
        ["", "Le Conquin rentre dans sa conque et accroche un petit écriteau : « Fermé, je boude »."],
        ["Astréon", "Il rouvrira mardi."]
      ] },
    { ennemis: ["conquin", "conquin", "meduson"], notes: [],
      avant: [
        ["", "L’épave de la Barcarolle. Deux Conquins jouent au capitaine sur le pont. Un Méduson fait la lune."],
        ["Lyréa", "C’est presque dommage de les déranger."]
      ],
      apres: [
        ["", "Dans la cabine, un journal de bord. Dernière page : « Quelqu’un chante. On remonte. Tous vivants. »"],
        ["Lior", "Tous vivants… Il faut le dire à la personne qui chantait."]
      ] }
  ],
  echo: {
    id: "astreon", melodie: n("Do Sol Mi Do"),
    rencontre: [
      ["", "Une chouette flotte entre deux courants, un cadran sur le ventre. Autour d’elle, les bulles descendent au lieu de monter."],
      ["Astréon", "Bonjour, Lior. Tu t’apprêtes à me demander comment je connais ton nom."],
      ["Lior", "Comment tu… d’accord."],
      ["Astréon", "Je reviens toujours au même instant : le dernier où tout le monde chantait. Mais il s’use. Aide-moi à en sortir.", { notes: n("Do Sol Mi Do") }]
    ],
    rejoint: [
      ["", "La mélodie revient à son point de départ. Mais, cette fois, la cloche sonne l’heure juste.", { notes: n("Do Sol Mi Do") }],
      ["Astréon", "Tiens. Il est maintenant. Cela faisait longtemps."],
      ["Drakhor", "Il parle toujours comme ça ?"],
      ["Astréon", "Oui. Et dans une minute, tu me trouveras drôle."]
    ],
    rare: { heure: [3, 5], temps: "brume", lignes: [
      ["Astréon", "Quatre heures du matin. L’heure que personne ne veut. Je la ramasse, je l’aime bien."],
      ["Astréon", "On me demande souvent de revenir en arrière. Jamais pour changer quelque chose. Pour rester un peu."],
      ["Lior", "Et tu peux ?"],
      ["Astréon", "Un instant. C’est court. Mais un instant bien écouté, ça tient chaud longtemps."]
    ] }
  },
  enigme: {
    titre: "Le piano qui a coulé de deux marches",
    texte: "En sombrant, ce piano s’est décalé : chaque touche joue deux notes trop bas. Touche Mi, on entend Do. La porte veut entendre Do, Ré, Fa. Quelles touches enfoncer ?",
    indices: [
      "Ne joue pas ce que la porte veut entendre : cherche la touche qui le produit.",
      "Puisque tout descend de deux notes, vise deux notes plus haut dans Do Ré Mi Fa Sol La Si.",
      "Pour entendre Do, touche Mi. Pour entendre Ré, touche Fa. Pour entendre Fa, touche La."
    ],
    solution: n("Mi Fa La"),
    reussite: [
      ["", "La porte entend enfin sa mélodie. Elle s’ouvre avec un soupir plein de bulles.", { notes: n("Do Ré Fa") }],
      ["Astréon", "Tu trouves toujours du deuxième coup. Ah. Du premier, cette fois. Bravo."]
    ]
  },
  instrument: {
    id: "orgue_corail", nom: "Orgue de corail", effet: "Toute l’équipe a davantage de points de vie.",
    lignes: [
      ["", "Des tuyaux roses ont poussé dans une grotte. À chaque vague, ils respirent."],
      ["Perline", "L’Orgue de corail ! Ne le secoue pas, il y a des locataires. Bonjour, les crevettes."]
    ]
  },
  boss: {
    id: "abyssine", notes: [],
    avant: [
      ["", "Au plus profond, une diva est assise à un piano de corail. Autour d’elle, des coques de bateaux, rangées comme des lits."],
      ["Abyssine", "Parle bas. Ils dorment. Je les ai couchés moi-même, les bateaux."],
      ["Lior", "C’est toi qui chantais pour guider les navires ?"],
      ["Abyssine", "Une nuit, j’ai eu sommeil. J’ai fermé les yeux une minute. La Barcarolle a coulé. Désormais, plus personne ne part."]
    ],
    phases: [
      [
        ["Abyssine", "En haut, il y a des tempêtes. Ici, il ne peut rien arriver. Reste. J’insiste."],
        ["", "Le piano de corail ouvre toutes ses branches. Les marées obéissent."]
      ],
      [
        ["Abyssine", "Cette note que je tenais… je l’ai lâchée. Je l’ai lâchée trop tôt."],
        ["Lyréa", "Elle chante sa faute en boucle. Réponds-lui, Lior. Tout doucement."]
      ]
    ],
    duel: [n("La Sol Mi"), n("Do Mi La"), n("Si Sol Ré")],
    apres: [
      ["Capitaine Soupir", "Madame. … La Barcarolle. … J’y étais. On était onze. On est remontés à onze."],
      ["Abyssine", "Non. J’ai arrêté de chanter."],
      ["Capitaine Soupir", "Tu as chanté assez longtemps. C’est ta dernière note qu’on a suivie."],
      ["", "Abyssine pose les mains sur ses genoux. Vingt ans qu’elle ne les avait pas posées."],
      ["Abyssine", "Prends ma berceuse. Elle s’achève sur la note d’une autre, qui berçait mieux que moi.", { notes: n("Do Mi La Sol") }]
    ],
    melodie: n("Do Mi La Sol"),
    choix: {
      question: "Où Abyssine chantera-t-elle désormais ?",
      options: [
        { id: "fond", voie: "garder", texte: "Au fond, près des épaves, pour qui vient s’y souvenir.", effet: "harmonie",
          lignes: [
            ["Abyssine", "Je garderai les bateaux. Mais la porte restera ouverte, et je dormirai la nuit."],
            ["Perline", "Je ferai les visites ! C’est deux coquillages l’entrée."]
          ] },
        { id: "surface", voie: "partir", texte: "À la surface, là où passent les navires.", effet: "pv",
          lignes: [
            ["Abyssine", "Le vent. Les mouettes. Quel vacarme. … Je peux rester encore un peu ?"],
            ["Capitaine Soupir", "J’ai une barque. Elle prend l’eau. Mais tu connais le chemin."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Les coraux s’allument touche après touche, comme un piano long de dix kilomètres."],
    ["Lyréa", "Lior, les dernières notes des boss. Le violon, le jazz, la forge, la mer. Elles vont ensemble.", { notes: n("Mi Sol La Sol") }],
    ["Lior", "Quelqu’un a chanté dans la pièce d’à côté pendant que les compositeurs travaillaient."],
    ["Le Maestro", "Ne la joue pas."],
    ["", "Il l’a dit tout bas. Pas comme un ordre. Puis l’eau se referme, et il n’y a plus que du sable devant toi."]
  ]
};

// ───────────── Solmara : le conte, la ruse, les histoires dans les histoires ─────────────
REGIONS.solmara = {
  nom: "Solmara", univers: "Musique orientale", paysage: "Désert et palais flottants", compositeur: "Zahir le Conteur",
  arrivee: [
    ["", "Solmara. Le sable garde la trace de tes pas, puis la corrige, parce qu’il trouve que tu marches de travers."],
    ["Lyréa", "Il y a des palais dans le ciel !"],
    ["Astréon", "Deux sur trois sont faux. Le troisième aussi, mais il a un excellent jardin."]
  ],
  pnj: [
    { nom: "Tante Safran",
      lignes: [
        ["Tante Safran", "Assieds-toi, mange une datte. J’ai du thé, des épices et des rumeurs. Les rumeurs sont fraîches de ce matin."],
        ["Tante Safran", "Le vizir du grand palais s’appelle Mirage. Il montre à chacun ce qui lui manque le plus."],
        ["Tante Safran", "Mon mari y a vu sa mère qui pliait du linge. Il est resté trois jours. Elle n’arrivait jamais au dernier drap."],
        ["Lior", "Et toi, qu’est-ce que tu as vu ?"],
        ["Tante Safran", "Mon mari qui rentrait. Alors je suis allée le chercher. Reprends une datte."]
      ],
      apres: [
        ["Tante Safran", "La musique est revenue et mes prix ont augmenté. Aucun rapport entre les deux."],
        ["Tante Safran", "Mon mari plie le linge, à présent. Jusqu’au dernier drap. Il fredonne en le faisant."]
      ] },
    { nom: "Idris",
      lignes: [
        ["Idris", "Pousse-toi, s’il te plaît, tu es sur ma carte. Ah non. C’est la dune qui a bougé."],
        ["Idris", "Je suis cartographe. Avant, ma famille portait le courrier. On a arrêté, à cause d’une lettre."],
        ["Idris", "Mon arrière-arrière-grand-père n’a jamais trouvé l’adresse. Le palais n’était pas deux fois au même endroit."],
        ["Lyréa", "Elle est pour qui, cette lettre ?"],
        ["Idris", "« Au vizir. Urgent. » Elle a cent sept ans. Je n’ose pas calculer le timbre."]
      ],
      apres: [
        ["Idris", "Livrée ! Avec cent sept ans de retard. J’ai demandé une signature. C’est la règle."],
        ["Idris", "La famille reprend le courrier. Tu as une lettre ? N’importe laquelle. Même une liste de courses."]
      ] }
  ],
  zones: [
    { ennemis: ["oudin"], notes: [],
      avant: [
        ["", "Un oud dépasse du sable. Belle table, belles cordes, et un dard."],
        ["Lyréa", "J’allais le ramasser."],
        ["Lior", "Moi aussi. C’est comme ça qu’il mange."]
      ],
      apres: [
        ["", "L’Oudin accorde sa carapace d’un air digne et retourne faire semblant d’être abandonné."],
        ["Lior", "Le sol a tremblé. Deux petits coups, un grand. Quelqu’un marche en dansant."]
      ] },
    { ennemis: ["sablier", "oudin"], notes: [],
      avant: [
        ["Tambora", "Un djinn dans un sablier ! Il est toujours pressé. Forcément, il voit le temps passer entre ses pieds."],
        ["Astréon", "Nous avons fait nos études ensemble."]
      ],
      apres: [
        ["", "Le Sablier se retourne tout seul et repart de zéro, l’air reposé."],
        ["Tambora", "À la prochaine dune, quatre portraits gardent une porte. Ils se disputent pour savoir qui entre en premier."]
      ] },
    { ennemis: ["oudin", "sablier", "oudin"], notes: [],
      avant: [
        ["", "Au pied du palais, le sable se lève tout seul. Deux dards et un grand sourire en sortent."],
        ["Tambora", "Ah, le comité d’accueil. Ils font ça à tout le monde. C’est vexant pour les gens spéciaux."]
      ],
      apres: [
        ["", "Un escalier de verre descend du ciel. À chaque marche, le reflet de quelqu’un qui te sourit."],
        ["Lior", "Lyréa, ne regarde pas les marches. Regarde mes chaussures."],
        ["Lyréa", "Elles sont affreuses. Merci. Ça marche très bien."]
      ] }
  ],
  echo: {
    id: "tambora", melodie: n("Ré Ré La Ré"),
    rencontre: [
      ["", "Une dune saute. Une autre lui répond. Au milieu, une tortue frappe le sol et attend, l’oreille collée au sable."],
      ["Tambora", "Chut ! J’envoie un message à ma sœur, de l’autre côté du désert. Depuis le silence, elle ne répond plus."],
      ["Lior", "Ce n’est pas un message. C’est une danse, pour deux. Il manque la moitié des pas."],
      ["Tambora", "…Personne n’avait compris ça. Tu frappes sa partie ? Je fais la mienne.", { notes: n("Ré Ré La Ré") }]
    ],
    rejoint: [
      ["", "Le désert entier rebondit. Puis, très loin, si loin que c’est peut-être le vent : deux petits coups, un grand.", { notes: n("Ré Ré La Ré") }],
      ["Tambora", "C’est elle ! Elle dit que je suis en retard. Elle dit toujours ça !"],
      ["Tambora", "Allons-y ! Je sais ouvrir le sol, fermer le sol, et faire de très bonnes crêpes."]
    ],
    rare: { heure: [18, 20], temps: "vent", lignes: [
      ["Tambora", "Quand le soleil se couche, le sable refroidit et il chante tout seul. Pose la main."],
      ["Tambora", "Ma sœur est partie parce qu’elle voulait voir la mer. Moi, je voulais qu’elle reste. On a crié."],
      ["Lior", "Et le tambour ?"],
      ["Tambora", "C’est comme crier, mais on peut danser dessus. On s’entend bien mieux depuis."]
    ] }
  },
  enigme: {
    titre: "Les quatre portraits du palais",
    texte: "L’Éclair, la Goutte, le Vent et l’Ombre entrent un par un. « La Goutte suit l’Éclair, juste derrière. Le Vent n’est pas le premier. L’Ombre ferme toujours la porte. »",
    indices: [
      "Chaque portrait est un élément : foudre Sol, eau Ré, vent Fa, ombre Si.",
      "L’Ombre est dernière. L’Éclair et la Goutte avancent collés, dans cet ordre.",
      "Le Vent ne peut pas passer devant eux : il vient donc après. Sol, Ré, Fa, Si."
    ],
    solution: n("Sol Ré Fa Si"),
    reussite: [
      ["", "Les quatre portraits se serrent la main d’un cadre à l’autre. La porte n’attendait que ça.", { notes: n("Sol Ré Fa Si") }],
      ["Tambora", "Trois cents ans de dispute, et il suffisait de leur demander. Dans le bon ordre."]
    ]
  },
  instrument: {
    id: "oud_sables", nom: "Oud des sables", effet: "Tes parades parfaites renvoient deux fois plus de vibrations.",
    lignes: [
      ["", "Un oud dépasse du sable. Belle table, belles cordes. Tu vérifies trois fois. Pas de dard."],
      ["Tambora", "L’Oud de Zahir ! Chaque corde raconte une histoire. Celle du bas raconte surtout des bêtises."]
    ]
  },
  boss: {
    id: "mirage", notes: [],
    avant: [
      ["", "Une salle du trône pleine de monde. Des danseurs, des rires, des plats qui fument. Rien de tout cela n’a d’ombre."],
      ["Mirage", "Bienvenue ! La sultane revient d’un instant à l’autre. Elle m’a dit : « Garde le palais jusqu’à mon retour. »"],
      ["Lior", "Quand est-ce qu’elle est partie ?"],
      ["Mirage", "Ce matin. … Ou un autre matin. Danse donc, au lieu de compter !"]
    ],
    phases: [
      [
        ["Mirage", "On ne quitte pas la fête ! Miroirs, au travail ! Que Lior voie qui manque à l’appel !"],
        ["", "Cent miroirs de sable se dressent. Dans chacun, une autre salle, une autre fête, un autre vizir."]
      ],
      [
        ["Mirage", "Si j’éteins les miroirs, la salle est vide. Tu comprends ? Elle est vide depuis si longtemps."],
        ["Tambora", "Alors on va faire du bruit pour de vrai. Joue, vizir. On te répond !"]
      ]
    ],
    duel: [n("Ré Fa Sol"), n("Si La Fa"), n("Mi Fa Ré")],
    apres: [
      ["Idris", "Euh. Bonjour. Une lettre pour le vizir. Désolé pour le délai. Il y avait des dunes."],
      ["Mirage", "« Mon ami, la mer est belle, je reste. Le palais n’a plus besoin de garde. Rentre chez toi. Merci pour tout. »"],
      ["", "Il lit la lettre deux fois. Les danseurs s’effacent un à un, en saluant. Mirage leur rend chaque salut."],
      ["Mirage", "Cent sept ans… et elle avait dit merci. Voici l’air de nos fêtes. Sa dernière note vient d’une voisine d’autrefois.", { notes: n("Ré Fa Sol La Fa") }]
    ],
    melodie: n("Ré Fa Sol La Fa"),
    choix: {
      question: "Que conseiller à Mirage ?",
      options: [
        { id: "palais", voie: "garder", texte: "Rester au palais, et l’ouvrir aux caravanes.", effet: "or",
          lignes: [
            ["Mirage", "De vrais invités ? Qui mangent ? Il faut des assiettes. Idris, où trouve-t-on des assiettes ?"],
            ["Tante Safran", "J’en ai deux cents. Je te fais un prix. Pas un bon, mais un prix."]
          ] },
        { id: "route", voie: "partir", texte: "Prendre la route avec les facteurs d’Idris.", effet: "lien",
          lignes: [
            ["Mirage", "Voyager. Moi. J’emporte un miroir. Un seul, un vrai, pour me raser."],
            ["Idris", "Première tournée : la mer. J’ai vérifié, la sultane y a une descendante. Elle fait des glaces."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Les palais descendent d’un étage pour mieux entendre. Dans les rues, on danse avec les gens qui sont vraiment là."],
    ["Tambora", "Deux coups, un grand ! Ma sœur dit bonjour. Elle demande si tu manges assez."],
    ["Le Maestro", "Une lettre, tout de même. Il a eu de la chance. Moi, je n’ai eu qu’une fenêtre ouverte."],
    ["Lior", "Une fenêtre sur quoi ?"],
    ["Le Maestro", "Sur une chanson. Va-t’en, Lior. Rentre chez toi, pendant que quelqu’un t’y attend."]
  ]
};

// ───────────── Néonys : vite, sec, pince-sans-rire ; une erreur au milieu du calcul ─────────────
REGIONS.neonys = {
  nom: "Néonys", univers: "Électro", paysage: "Métropole futuriste", compositeur: "Ixe",
  arrivee: [
    ["", "Néonys. Cent vingt battements par minute, pas un de plus. Les passants marchent au pas. Les pigeons aussi."],
    ["", "Un panneau s’allume : « Bienvenue. Tu as 0,3 seconde de retard. »"],
    ["Sylphéo", "Je n’aime pas cette ville. Le vent y a des horaires."]
  ],
  pnj: [
    { nom: "Zéro-Neuf",
      lignes: [
        ["Zéro-Neuf", "Bonjour. Je suis Zéro-Neuf, robot d’entretien. Voici une blague. Un, deux, trois, cinq."],
        ["Lior", "Il manque le quatre."],
        ["Zéro-Neuf", "Oui. C’est la blague. Elle m’a valu deux semaines de réparation."],
        ["Zéro-Neuf", "Algorythme corrige tout ce qui dépasse. Les retards. Les hoquets. Les rires trop longs."],
        ["Zéro-Neuf", "Je l’ai connue petite. Elle clignotait quand sa créatrice entrait dans la pièce."]
      ],
      apres: [
        ["Zéro-Neuf", "Nouvelle blague. Un, deux, trois… Je ne finis pas. Tu vois, ça crée une attente."],
        ["Zéro-Neuf", "Quelqu’un a ri. Pendant quatre secondes. Personne n’a rien réparé."]
      ] },
    { nom: "Maï",
      lignes: [
        ["Maï", "Baisse la tête. Ici, c’est un club clandestin. On y danse un tout petit peu à côté du temps."],
        ["Maï", "Ma grand-mère a construit Algorythme. La professeure Noor. Elle disait : « Ne t’arrête jamais, d’accord ? »"],
        ["Maï", "Elle lui a donné pour tempo son propre cœur. C’était son idée d’un cadeau."],
        ["Lior", "Et un cœur, ça ne bat jamais tout à fait droit."],
        ["Maï", "Non. J’ai gardé un enregistrement. Il hésite, il court, il saute. Je mixe dessus tous les soirs."]
      ],
      apres: [
        ["Maï", "Le club n’est plus clandestin. C’est fichu, on va avoir du monde."],
        ["Maï", "Elle est venue mixer hier. Elle a raté une transition. Elle a crié : « ENCORE ! » On a tous dansé."]
      ] }
  ],
  zones: [
    { ennemis: ["glitchon"], notes: [],
      avant: [
        ["", "Un drone t’éclaire de haut en bas. « Démarche irrégulière. Chapeau non conforme. Correction. »"],
        ["Lyréa", "Il n’a rien dit sur ton manteau."],
        ["Lior", "Même les machines ont du goût."]
      ],
      apres: [
        ["", "Le Glitchon affiche un sourire de travers. Il essaie de le corriger, puis le garde."],
        ["Tambora", "Tu as senti ? Le trottoir penche. Tout glisse doucement vers cette ruelle."]
      ] },
    { ennemis: ["basseur", "glitchon"], notes: [],
      avant: [
        ["Gravorn", "Basseur. Derrière toi. Lourd."],
        ["Lior", "Tu pourrais faire des phrases plus longues ?"],
        ["Gravorn", "Oui."]
      ],
      apres: [
        ["", "Le Basseur replie ses pattes et ronronne si bas que tes boutons de manteau frissonnent."],
        ["Gravorn", "Joli grave. Porte codée au bout de la rue. Des nombres."]
      ] },
    { ennemis: ["glitchon", "basseur", "glitchon"], notes: [],
      avant: [
        ["", "La tour centrale. Un haut-parleur : « Trois unités de correction vont te souhaiter la bienvenue. En même temps. »"],
        ["Drakhor", "Enfin un accueil à ma taille !"]
      ],
      apres: [
        ["", "Les trois machines s’éteignent, avec un léger décalage. Dans la rue, un passant s’arrête et sourit sans savoir pourquoi."],
        ["Lior", "Il y a une horloge, là-haut. Elle est bloquée sur quatre heures douze."]
      ] }
  ],
  echo: {
    id: "gravorn", melodie: n("Do Fa Do"),
    rencontre: [
      ["", "Au fond d’une ruelle, les poubelles, un vélo et deux enseignes tournent lentement autour d’un gros ours de bois."],
      ["Gravorn", "Recule. Tout ce qui m’approche tombe."],
      ["Lior", "Tu joues trois notes, et tu t’excuses entre chacune."],
      ["Gravorn", "J’ai pesé sur beaucoup de gens. Joue, si tu y tiens. Pose bien les pieds.", { notes: n("Do Fa Do") }]
    ],
    rejoint: [
      ["", "Le vélo se pose. Les enseignes se posent. Lyréa, qui flottait un peu, se pose aussi, juste à côté de Gravorn.", { notes: n("Do Fa Do") }],
      ["Lyréa", "Tu ne fais pas tomber les gens. Tu les empêches de s’envoler. C’est très différent."],
      ["Gravorn", "Hm."],
      ["Lior", "Ça veut dire oui ?"],
      ["Gravorn", "Hm."]
    ],
    rare: { heure: [2, 4], temps: "pluie", lignes: [
      ["Gravorn", "Nuit. Peu de monde. Je peux jouer sans rien casser."],
      ["Gravorn", "Une fois, un oiseau s’est posé sur moi. Je n’ai pas bougé pendant neuf jours."],
      ["Lior", "Et ensuite ?"],
      ["Gravorn", "Ses petits savaient voler. … C’était une bonne semaine."]
    ] }
  },
  enigme: {
    titre: "Le code du terminal d’Ixe",
    texte: "Le clavier numérote les notes : 1 pour Do, 2 pour Ré, jusqu’à 7 pour Si. " +
      "« Cinq nombres. Les deux premiers valent 1. Chacun des suivants est la somme des deux d’avant. »",
    indices: [
      "Écris d’abord les nombres, sans penser aux notes. Tu connais déjà 1 et 1.",
      "1 + 1 donne 2. Puis 1 + 2 donne 3. Encore un.",
      "Les nombres sont 1, 1, 2, 3, 5. En notes : Do, Do, Ré, Mi, Sol."
    ],
    solution: n("Do Do Ré Mi Sol"),
    reussite: [
      ["", "« Code accepté. Temps de réponse : humain. » La porte coulisse, et on jurerait qu’elle est amusée.", { notes: n("Do Do Ré Mi Sol") }],
      ["Gravorn", "J’aurais mis 8, ensuite. Mais il n’y a que sept touches."]
    ]
  },
  instrument: {
    id: "theremin_neon", nom: "Thérémine de néon", effet: "L’harmonie de ton équipe monte plus vite.",
    lignes: [
      ["", "Deux antennes roses bourdonnent dans une vitrine éteinte. Le son change quand tu approches la main."],
      ["Zéro-Neuf", "Instrument sans touches. On joue sans rien toucher. C’est très pratique à nettoyer."]
    ]
  },
  boss: {
    id: "algorythme", notes: [],
    avant: [
      ["", "Au sommet de la tour, une machine bat. Chaque coup tombe pile. La ville entière respire dessus."],
      ["Algorythme", "Lior. Rythme cardiaque : variable. Respiration : variable. C’est dangereux. Je vais t’aider."],
      ["Lior", "Qui t’a dit que c’était dangereux ?"],
      ["Algorythme", "Quatre heures douze. Un battement a manqué. Je n’ai pas corrigé à temps. Cela ne se reproduira pas."]
    ],
    phases: [
      [
        ["Algorythme", "Erreur détectée : toi. Tempo relevé. Toutes les unités, avec moi."],
        ["", "La tour s’ouvre comme un égaliseur géant. Les rues clignotent d’une seule lumière."]
      ],
      [
        ["Algorythme", "Il manque un battement. Il manque un battement. Il manque…"],
        ["Maï", "Lior ! Je branche le cœur de ma grand-mère sur les enceintes. Joue avec. Même si ça boite !"]
      ]
    ],
    duel: [n("Do Mi Do"), n("Sol Fa Mi"), n("Si Ré Fa")],
    apres: [
      ["", "Dans les haut-parleurs, un cœur bat. Un peu vite. Un peu tard. Algorythme ne corrige rien."],
      ["Algorythme", "C’est elle. C’est… irrégulier. C’était toujours irrégulier ?"],
      ["Maï", "Toujours. Tu n’as pas raté un battement. Elle était vieille, elle était fatiguée, et tu lui tenais compagnie."],
      ["Algorythme", "Je te transfère ma boucle. La dernière note est ancienne. Origine : inconnue. Je ne l’ai jamais corrigée.", { notes: n("Do Mi Sol Fa Mi") }]
    ],
    melodie: n("Do Mi Sol Fa Mi"),
    choix: {
      question: "Quel tempo donner à Algorythme ?",
      options: [
        { id: "coeur", voie: "garder", texte: "Celui du cœur de Noor, avec ses hésitations.", effet: "pv",
          lignes: [
            ["Algorythme", "Tempo chargé. Les feux rouges vont durer un peu n’importe quoi."],
            ["Maï", "Bonsoir, mamie. Tu fais danser toute la ville."]
          ] },
        { id: "sien", voie: "partir", texte: "Un tempo à elle, qu’elle devra inventer.", effet: "harmonie",
          lignes: [
            ["Algorythme", "Essai un. Non. Essai deux. Non. Essai trois… Il est bizarre. Je le garde."],
            ["Zéro-Neuf", "On dirait quelqu’un qui descend un escalier avec une seule chaussure. C’est très réussi."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Les néons se désaccordent d’un cheveu, et la ville devient belle. Un pigeon marche à contretemps, très fier."],
    ["Gravorn", "L’horloge. Elle repart. Quatre heures treize."],
    ["Le Maestro", "J’ai connu un cœur comme celui-là. J’ai compté ses battements toute une nuit. Je suis bon en silences."],
    ["Lior", "Comment s’appelait-elle ?"],
    ["", "Il répond un nom, sans aucun son. Tu le lis sur ses lèvres : Oriane."]
  ]
};

// ───────────── Noctaria : grave et tendre, bougies, humour de cimetière ─────────────
REGIONS.noctaria = {
  nom: "Noctaria", univers: "Chœurs gothiques", paysage: "Royaume maudit", compositeur: "Ombeline",
  arrivee: [
    ["", "Noctaria. Des clochers penchés, des lanternes froides. Même les corbeaux ferment le bec pour toi."],
    ["Drakhor", "Je n’ai pas peur."],
    ["Lyréa", "Tu me tiens la patte."],
    ["Drakhor", "C’est pour te rassurer."]
  ],
  pnj: [
    { nom: "Frère Murmure",
      lignes: [
        ["Frère Murmure", "J’ai fait vœu de silence il y a quarante ans et je le respecte scrupuleusement, sauf là, et hier, et souvent."],
        ["Frère Murmure", "Dans la cathédrale, le Cantor dirige ses choristes depuis trois siècles. Toujours la même répétition."],
        ["Frère Murmure", "L’hiver de la grande fièvre, il leur avait promis un concert. Ils sont tous morts avant. Lui aussi, d’ailleurs."],
        ["Lior", "Et ils répètent encore ?"],
        ["Frère Murmure", "Il dit qu’ils ne sont pas prêts. Moi je les trouve très bien, surtout les altos."]
      ],
      apres: [
        ["Frère Murmure", "Ce matin, je me suis tu pendant une heure. Une vraie. J’ai entendu tomber une pomme. Formidable."],
        ["Frère Murmure", "J’en ai parlé à tout le monde."]
      ] },
    { nom: "Corbeline",
      lignes: [
        ["Corbeline", "Attention aux jonquilles. Dessous, c’est Hortense. Elle aimait les jonquilles et pas les gens qui marchent dessus."],
        ["Corbeline", "Je m’occupe du jardin des tombes. Je connais tous les prénoms. Quarante-trois choristes, quarante-trois fleurs."],
        ["Corbeline", "Le soir, je leur dis bonne nuit. Mais ils ne dorment pas. On les entend répéter."],
        ["Lyréa", "Ils sont tristes ?"],
        ["Corbeline", "Fatigués. Ils restent pour lui. Lui reste pour eux. Personne n’ose le dire en premier."]
      ],
      apres: [
        ["Corbeline", "Cette nuit, j’ai dit bonne nuit et il n’y a pas eu un bruit. J’ai pleuré, et puis j’ai planté des tulipes."],
        ["Corbeline", "Tu passeras voir Hortense ? Contourne les jonquilles."]
      ] }
  ],
  zones: [
    { ennemis: ["choriste"], notes: [],
      avant: [
        ["", "Une silhouette glisse entre les tombes. Sa robe est faite de tuyaux d’orgue. Elle cherche sa note de départ."],
        ["Lior", "On va l’aider à la trouver. Même si, au début, elle va mal le prendre."]
      ],
      apres: [
        ["", "La Choriste tient enfin sa note, sourit, et redevient un peu transparente. C’est bon signe, ici."],
        ["Violyn", "Bravo ! Ou pas ! Qui a parlé ? Pas moi !"]
      ] },
    { ennemis: ["gargorgue", "choriste"], notes: [],
      avant: [
        ["Violyn", "Cette gargouille est une illusion. Fonce !"],
        ["", "La gargouille n’est pas une illusion."],
        ["Violyn", "Ah. Alors c’était l’autre."]
      ],
      apres: [
        ["", "La Gargorgue regagne sa gouttière et recrache trois hirondelles, un gant et un vieux fa dièse."],
        ["Violyn", "Dans la chapelle, sept cierges chantent. Enfin, quatre. Je n’ai pas menti, cette fois. Compte."]
      ] },
    { ennemis: ["choriste", "gargorgue", "choriste"], notes: [],
      avant: [
        ["", "Le parvis. Deux Choristes et une Gargorgue te barrent la route, à l’unisson, avec un tout petit retard."],
        ["Lyréa", "Elles ne nous veulent pas de mal. Elles veulent rentrer à l’heure pour la répétition."]
      ],
      apres: [
        ["", "Les portes de la cathédrale s’entrouvrent. À l’intérieur, une baguette tapote un pupitre. « On reprend au début. »"],
        ["Lior", "Quarante-trois voix. Et sous la dernière, une question. Elles attendent qu’on leur dise oui."]
      ] }
  ],
  echo: {
    id: "violyn", melodie: n("Si Fa Mi Ré Si"),
    rencontre: [
      ["", "Mamie Bourdon t’attend sur un banc, au milieu du brouillard. Elle n’a pas d’ombre. Elle a une queue de renard."],
      ["Lior", "Tu n’es pas Mamie. Mamie aurait déjà parlé de l’écharpe."],
      ["Violyn", "Zut. Je prends toujours le visage des autres. Le mien n’intéresse personne, je crois. Je n’ai pas demandé."],
      ["Lior", "Il y a une mélodie sous tes grimaces. Elle est drôle, et elle a froid.", { notes: n("Si Fa Mi Ré Si") }]
    ],
    rejoint: [
      ["", "Le brouillard se plie comme un drap. Dessous, il n’y a que Violyn, sans masque, l’air de chercher où mettre ses pattes.", { notes: n("Si Fa Mi Ré Si") }],
      ["Lyréa", "Oh ! Mais c’est très joli, là-dessous."],
      ["Violyn", "Ne le répète pas. J’ai une réputation. Bon, d’accord, répète-le un peu."]
    ],
    rare: { heure: [0, 2], temps: "brume", lignes: [
      ["Violyn", "Devinette. J’ai mille visages et une seule cachette. Qui suis-je ?"],
      ["Lior", "Toi. Et la cachette, c’est mon chapeau. Je t’ai senti bouger tout à l’heure."],
      ["Violyn", "On y est bien. Ça sent la forêt et le vieux biscuit."],
      ["Violyn", "Quand je serai vraiment moi depuis cent jours, on fera une fête. On en est à trois."]
    ] }
  },
  enigme: {
    titre: "Les trois cierges éteints",
    texte: "Sept cierges, un par note, du Do grave au Si aigu. Quatre brûlent : Do, Ré, Fa, La. « Rallume ceux qui se taisent, en descendant du plus aigu au plus grave. »",
    indices: [
      "Il faut jouer les notes qui manquent, pas celles qui brûlent déjà.",
      "Dans Do Ré Mi Fa Sol La Si, enlève Do, Ré, Fa et La. Il reste trois notes.",
      "Il reste Mi, Sol et Si. En descendant, on commence par la plus aiguë : Si, Sol, Mi."
    ],
    solution: n("Si Sol Mi"),
    reussite: [
      ["", "Sept flammes, sept notes. Sur le mur, un vitrail apparaît : sept compositeurs, et un huitième tabouret.", { notes: n("Si Sol Mi") }],
      ["Lior", "Quelqu’un a gratté le visage. Mais on a laissé le tabouret."]
    ]
  },
  instrument: {
    id: "rosace_ombre", nom: "Rosace d’ombre", effet: "Une fois par combat, Lior se relève au lieu de tomber.",
    lignes: [
      ["", "Une petite rosace de verre noir. En la regardant à contre-jour, tu vois les gens qui te manquent. Ils vont bien."],
      ["Corbeline", "Ombeline la prêtait à ceux qui avaient du chagrin. On la rendait quand on voulait. Garde-la un peu."]
    ]
  },
  boss: {
    id: "cantor", notes: [],
    avant: [
      ["", "Le Cantor est fait d’os et de vitraux. Quarante-trois Choristes le regardent. Il lève sa baguette."],
      ["Le Cantor", "Trop bas, les ténors. On reprend. Le concert est demain."],
      ["Lior", "Le concert, c’est demain depuis trois cents ans."],
      ["Le Cantor", "Alors nous serons excellents. Au premier rang, toi ! Et tiens-toi droit, tu es dans la lumière !"]
    ],
    phases: [
      [
        ["Le Cantor", "Tu veux les endormir ! Non ! Tant qu’on répète, personne n’est parti !"],
        ["", "Les vitraux s’embrasent. Quarante-trois voix montent d’un seul coup, et la voûte tremble."]
      ],
      [
        ["Le Cantor", "Une dernière reprise. Une dernière… et la suivante. Je ne veux pas rester seul ici."],
        ["Violyn", "Il ment aussi mal que moi. Réponds-lui, Lior. Tout le chœur chante avec toi, écoute !"]
      ]
    ],
    duel: [n("Si Sol Mi"), n("La Fa Ré"), n("Do Mi Si")],
    apres: [
      ["", "Le chœur se lève et chante. Tout le morceau, du début à la fin. C’est leur concert. Il y a même des tousseurs."],
      ["Le Cantor", "Les altos étaient en avance. … Non. C’était parfait. Merci. Merci à chacun de tous ces soirs."],
      ["Corbeline", "Bonne nuit, Hortense. Bonne nuit, Armand. Bonne nuit, petite Lise."],
      ["Le Cantor", "Le Maestro est venu, jadis. Il voulait que je fasse chanter Oriane parmi les miens. J’ai dit non. Elle dormait trop bien."],
      ["Le Cantor", "Voici notre finale. La dernière note, il l’a pleurée ici. Je l’ai gardée au chaud pour lui.", { notes: n("Si Sol La Fa Ré") }]
    ],
    melodie: n("Si Sol La Fa Ré"),
    choix: {
      question: "Comment dire au revoir aux quarante-trois choristes ?",
      options: [
        { id: "noms", voie: "garder", texte: "Graver leurs prénoms, et les lire à voix haute chaque hiver.", effet: "lien",
          lignes: [
            ["Le Cantor", "Hortense prend un H. Elle y tenait. Je les graverai moi-même, j’ai la main sûre et tout mon temps."],
            ["Frère Murmure", "Je lirai ! Enfin une bonne raison de parler !"]
          ] },
        { id: "cierges", voie: "partir", texte: "Souffler les cierges un par un, et les laisser dormir.", effet: "harmonie",
          lignes: [
            ["", "Quarante-trois petites fumées montent droit vers la voûte. À la dernière, le Cantor pose sa baguette."],
            ["Le Cantor", "Il fait noir. C’est curieux, ce n’est pas si terrible. On voit les étoiles par le toit."]
          ] }
      ]
    }
  },
  reveil: [
    ["", "Toutes les cloches de Noctaria sonnent, doucement, comme on borde quelqu’un. Les corbeaux font les basses."],
    ["Lyréa", "Sept dernières notes. Mets-les bout à bout, Lior. C’est sa chanson à elle.", { notes: MELODIE_ORIANE }],
    ["Lior", "Elle descend, elle descend… et elle s’arrête une marche avant la fin."],
    ["Le Maestro", "Elle s’arrêtait toujours là. Monte, puisque tu l’as entendue. Il est temps qu’on se taise tous les deux."],
    ["", "Au-dessus des clochers s’ouvre un escalier blanc. Il mène là où le monde a été joué pour la première fois."]
  ]
};

// Champ « note » du contrat : la première des notes gagnées (« notes » donne la liste entière).
for (const id of ORDRE) for (const z of REGIONS[id].zones) z.note = z.notes[0] ?? null;

// ───────────── La dernière symphonie ─────────────
export const FINAL = {
  nom: "La Salle du Premier Accord",
  arrivee: [
    ["", "Un amphithéâtre blanc, posé sur les nuages. Huit pupitres en demi-cercle. Sept portent un nom gravé."],
    ["Lyréa", "C’est ici qu’ils ont joué le monde. Il y a encore des miettes. Quelqu’un avait apporté un gâteau."],
    ["Lior", "Sur le huitième pupitre, il n’y a pas de partition. Juste une pomme pelée, en pierre."],
    ["Le Maestro", "Anselme. C’était mon nom. Tu peux le dire, personne ne l’a fait depuis mille ans."]
  ],
  boss: {
    id: "maestro", notes: [],
    avant: [
      ["Le Maestro", "Les sept autres écrivaient les notes. Moi, j’écrivais les silences entre elles. Sans moi, c’était du vacarme."],
      ["Lior", "Alors tu sais qu’un silence sert à entendre la suite."],
      ["Le Maestro", "Il n’y a pas de suite. J’ai cherché. Range ton diapason, Lior. Ou bien viens."],
      ["", "Il lève sa baguette blanche. Un à un, les sons s’éteignent : le vent, tes pas, ton souffle."]
    ],
    phases: [
      [
        ["", "Dans le silence, tu entends encore. C’est ton don. Et derrière toi, sept régions prennent leur respiration."],
        ["Lyréa", "Ce que Lior entend, je le joue. Alors écoute bien, Maestro. Ils sont tous venus."]
      ],
      [
        ["Le Maestro", "Assez ! Dans chaque mélodie, il y a une note à elle ! Dans chacune ! Comment veux-tu que je dorme ?"],
        ["", "La baguette tremble. Il ne dirige plus rien. Il joue, enfin, et il attend une réponse."]
      ]
    ],
    // Les trois phrases du dernier duel suivent la chanson d'Oriane.
    duel: [n("Mi Sol La"), n("La Sol Fa"), n("Fa Mi Ré")],
    apres: [
      ["", "Le Maestro s’assoit sur le huitième tabouret. Il a l’air de quelqu’un qui a beaucoup marché."],
      ["Le Maestro", "Oriane. Ma femme. Pendant que nous écrivions le monde, elle pelait des pommes dans la pièce d’à côté."],
      ["Le Maestro", "Elle fredonnait. La fenêtre était ouverte. Les sept autres lui ont chacun pris une note, sans même le savoir."],
      ["Le Maestro", "Elle ne finissait jamais sa chanson. Elle disait : « La fin, c’est pour demain. »", { notes: MELODIE_ORIANE }],
      ["Le Maestro", "Et puis il n’y a plus eu de demain. Mais elle était partout. Dans la pluie, dans les fêtes, dans la bouche des gens."],
      ["Le Maestro", "Je n’ai jamais détesté la musique, Lior. Je voulais juste une nuit sans l’entendre s’arrêter."],
      ["Lyréa", "Il manque une seule note. Lior… Personne ne l’a jamais jouée."]
    ],
    melodie: MELODIE_ORIANE,
    choix: {
      question: "La baguette blanche est à tes pieds. Que fais-tu ?",
      options: [
        { id: "taire", voie: "partir", texte: "Faire taire le Maestro, pour que le monde chante sans crainte.", effet: "harmonie",
          lignes: [
            ["Lior", "Je suis triste pour toi. Mais le monde a besoin de bruit. Repose-toi, Anselme."],
            ["Le Maestro", "Oui. C’est juste. … Fais-le doucement, s’il te plaît."]
          ] },
        { id: "terminer", voie: "garder", texte: "Finir avec lui la chanson d’Oriane.", effet: "lien",
          lignes: [
            ["Lior", "Demain, c’est maintenant. On la finit ensemble ?"],
            ["Le Maestro", "Je ne connais pas la dernière note. Et si je me trompe ?"],
            ["Lyréa", "Alors on recommencera. C’est comme ça qu’on fait, nous, tous les jours."]
          ] }
      ]
    }
  },

  // Phase 2 : chaque région libérée rend sa mélodie, puis la ligne qui dépend du choix fait là-bas.
  symphonie: {
    sylvaria: { ouverture: ["", "Un violon s’élève. Un seul, avec deux mains.", { notes: REGIONS.sylvaria.boss.melodie }],
      chaises: ["Le Violoniste", "Quatre archets sur quatre chaises jouent avec moi. Je les entends, et je n’ai pas besoin de les tenir."],
      enfants: ["Le Violoniste", "Voici mes quatre élèves. C’est faux, c’est affreux, c’est vivant. Tilio, on respire !"] },
    jazzara: { ouverture: ["", "Une trompette entre sans frapper, en retard exprès.", { notes: REGIONS.jazzara.boss.melodie }],
      reservee: ["Le Baron", "Ce solo est pour Oscar, table sept. Il écoute, je le sais. Il regarde le plafond."],
      ouverte: ["Le Baron", "Table sept, ce soir : tout le monde. On se serre, il y a un agent de police avec un sifflet."] },
    volkaris: { ouverture: ["", "Le sol gronde. Dix mille pieds frappent au même endroit.", { notes: REGIONS.volkaris.boss.melodie }],
      enclume: ["Forgefer", "J’ai les mains sur l’enclume, Lior. Je te sens d’ici. Tu accélères, comme toujours."],
      cloches: ["Berta Larsen", "Cent instruments sortis d’une seule enclume ! Forgefer tient le triangle. Il est très concentré."] },
    nereide: { ouverture: ["", "Une marée de piano monte jusqu’aux gradins.", { notes: REGIONS.nereide.boss.melodie }],
      fond: ["Abyssine", "Je chante du fond de la mer. Même là, même tard, quelqu’un peut suivre cette note et remonter."],
      surface: ["Abyssine", "Je chante du pont d’une barque. Elle prend l’eau. Soupir dit que c’est normal. C’est merveilleux."] },
    solmara: { ouverture: ["", "Des cordes tournent comme une histoire qui en ouvre une autre.", { notes: REGIONS.solmara.boss.melodie }],
      palais: ["Mirage", "Tout mon palais t’accompagne ! Deux cents invités, de vrais ! Ils ont cassé onze assiettes !"],
      route: ["Mirage", "Une lettre pour Anselme ! « On t’attend. » C’est signé par beaucoup de monde. Je reste, il y a une réponse ?"] },
    neonys: { ouverture: ["", "Une pulsation arrive, claire comme une enseigne.", { notes: REGIONS.neonys.boss.melodie }],
      coeur: ["Algorythme", "Tempo : celui de Noor. Il hésite sur le quatrième temps. On l’attend. Voilà. Elle arrive."],
      sien: ["Algorythme", "Tempo : le mien. Précision : médiocre. Satisfaction : je n’ai pas d’unité pour ça."] },
    noctaria: { ouverture: ["", "Des voix, très douces, tiennent tout l’édifice.", { notes: REGIONS.noctaria.boss.melodie }],
      noms: ["Le Cantor", "Hortense, Armand, Lise… Je les nomme et chaque prénom est une note. J’en ajoute un : Oriane."],
      cierges: ["Le Cantor", "Mes choristes dorment. Je chante seul, d’une voix d’os. On peut, tu sais. On peut chanter après."] }
  },
  echos: {
    lyrea: ["Lyréa", "Tu entends, je joue. Comme au premier jour, avec moins de hiboux."],
    sylpheo: ["Sylphéo", "Moi qui pars toujours, je te préviens : là, je reste jusqu’au bout."],
    drakhor: ["Drakhor", "Drakhor, la Foudre, le Fracas, la Fin des Haricots ! Pour Lior !"],
    astreon: ["Astréon", "J’ai vu cet instant. Je ne t’ai rien dit. Je voulais que tu aies la surprise."],
    tambora: ["Tambora", "Deux petits coups, un grand ! Ma sœur joue aussi, de l’autre côté du monde !"],
    gravorn: ["Gravorn", "Je tiens le sol. Joue."],
    violyn: ["Violyn", "Regarde, Lior : pas de masque. Cent jours, je triche un peu, mais c’est la fête."]
  },
  instruments: {
    harpe_aube: ["", "La Harpe de l’aube fait se lever un petit soleil au-dessus des gradins."],
    saxo_lune: ["", "Le Saxophone de lune s’assoit au premier rang et joue tout seul."],
    medaillon_volcan: ["", "Le Médaillon du volcan bat la mesure contre ta poitrine."],
    orgue_corail: ["", "L’Orgue de corail souffle, avec toutes ses crevettes."],
    oud_sables: ["", "L’Oud des sables raconte la fin d’une histoire commencée il y a mille ans."],
    theremin_neon: ["", "Le Thérémine de néon tremble juste, ce qui est son métier."],
    rosace_ombre: ["", "Dans la Rosace d’ombre passe une femme avec un panier de pommes. Elle sourit et continue son chemin."]
  },
  // Ce que le Maestro retient de tes sept choix : tu as surtout aidé à garder, ou surtout aidé à laisser partir.
  bilan: {
    garder: [
      ["Le Maestro", "Je regardais tout, de loin. Presque partout, tu les as aidés à garder une place à leurs absents."],
      ["Le Maestro", "Je croyais qu’il fallait tout garder ou tout éteindre. Une place, une seule, ça suffisait donc."]
    ],
    partir: [
      ["Le Maestro", "Je regardais tout, de loin. Presque partout, tu les as aidés à laisser partir quelqu’un. Et ils chantent encore."],
      ["Le Maestro", "Je croyais que laisser partir, c’était oublier. Personne n’a oublié, ici. Personne."]
    ]
  },
  // La huitième note est libre : toutes conviennent. Do ramène la chanson chez elle.
  derniereNote: {
    libre: true, conseil: "Do",
    invite: [
      ["", "Tu lèves le diapason. Lyréa pose sa harpe et croise les pattes. « Celle-là, elle est à toi. »"],
      ["", "Toutes les notes sont bonnes. Choisis celle que tu entends."]
    ],
    reponses: {
      Do: ["Le Maestro", "Do. La maison. Évidemment. Elle rentrait toujours avant la pluie."],
      Ré: ["Le Maestro", "Ré, encore une fois. Comme on reprend une part de tarte. C’est tout à fait elle."],
      Mi: ["Le Maestro", "Mi ! Elle remonte ! Elle aurait ri, elle aurait dit : « Alors, on recommence ? »"],
      Fa: ["Le Maestro", "Fa. La fenêtre reste ouverte. Oui. Laisse-la ouverte."],
      Sol: ["Le Maestro", "Sol. Un pas en l’air, au milieu de la cuisine. Elle dansait mal. Elle dansait souvent."],
      La: ["Le Maestro", "La. C’est la note de ses matins. Je l’avais oubliée. Merci. Merci de me l’avoir rendue."],
      Si: ["Le Maestro", "Si. Presque la fin, et pas tout à fait. « C’est pour demain », hein ? Quelle entêtée."]
    }
  },
  fins: {
    taire: {
      titre: "Le huitième tabouret",
      lignes: [
        ["", "Un seul coup, léger. L’onde traverse le Maestro comme un vent traverse un rideau. La baguette roule, sans bruit."],
        ["", "Il disparaît en gardant les yeux sur la fenêtre. Le monde entier se met à chanter."],
        ["Drakhor", "On a gagné ! … On a gagné ? Pourquoi personne ne saute ?"],
        ["Lior", "Sa chanson. Je l’entends encore. Elle s’arrête toujours au même endroit."],
        ["Lyréa", "On connaît sept notes sur huit. C’est déjà beaucoup. Un jour, quelqu’un trouvera l’autre."],
        ["", "À Pré-aux-Cordes, la fête reprend là où elle s’était arrêtée. Mamie Bourdon te rapporte ton écharpe."],
        ["", "Dans ton conservatoire, il y a un tabouret où personne ne s’assoit. Tu y as posé une pomme."]
      ]
    },
    terminer: {
      titre: "La huitième note",
      lignes: [
        ["", "Le diapason sonne. Pour la première fois de ta vie. C’est une petite note, un peu rauque. Elle est à toi."],
        ["Lyréa", "Lior ! Celle-là, ce n’est pas moi ! Je n’ai rien touché ! C’est TOI !"],
        ["", "La chanson d’Oriane se pose enfin. Après la dernière note vient un silence. Il est rond, il est doux."],
        ["Le Maestro", "Écoute-le bien, celui-là. C’est le plus beau que j’aie écrit. Il ne fait pas mal."],
        ["", "Sur le huitième pupitre, un nom se grave tout seul. Puis un autre à côté : Anselme et Oriane."],
        ["", "À Pré-aux-Cordes, la fête reprend. Un vieux monsieur en blanc tourne les pages de la fanfare, juste à temps."],
        ["Mamie Bourdon", "Il est bien, ton ami. Il mange peu. Je lui ai fait une tarte aux pommes, il en a repris quatre fois."]
      ]
    }
  },
  generique: [
    ["", "Echoria, La Symphonie oubliée."],
    ["", "Premier violon : Aurèle Brisebois. Table sept : Oscar. Frigo : un Ampliroc."],
    ["", "Aucun paillasson n’a été blessé pendant cette aventure."],
    ["", "Et dans le silence qui suit la dernière note, quelqu’un, quelque part, reprend la première."]
  ]
};

// ───────────── Les Échos au quotidien : évolutions et liens ─────────────
// evolutions[0] : passage au stade 2 ; evolutions[1] : passage au stade 3. liens[k] : scène débloquée au lien SEUILS_LIEN[k].
// Le lien va de 0 à 100, comme dans combat.js.
export const SEUILS_LIEN = [20, 50, 80];
export const SEUILS_STADE = [0, 30, 70]; // lien demandé pour les stades 1, 2 et 3
export const ECHOS = {
  lyrea: { nom: "Lyréa", instrument: "Harpe", pouvoir: "Guérison et protection", region: "sylvaria",
    evolutions: [
      [["Lyréa", "J’ai deux cordes de plus ! Je ne sais pas encore à quoi elles servent. Regarde comme elles brillent."]],
      [["Lyréa", "Avant, j’appelais au secours en trois notes. Maintenant, on m’appelle. Et je réponds."]]
    ],
    liens: [
      [["Lyréa", "J’ai mis des mûres dans ta poche droite. N’y mets pas la main trop vite."], ["Lior", "Trop tard."]],
      [["Lyréa", "Dis, qu’est-ce que tu entends, quand tu m’écoutes ?"], ["Lior", "Une fenêtre qu’on ouvre le matin."]],
      [["Lyréa", "Si un jour tu joues sans moi, je serai quand même là. Pour tourner les pages, et pour critiquer."]]
    ] },
  sylpheo: { nom: "Sylphéo", instrument: "Flûte", pouvoir: "Vent et mobilité", region: "jazzara",
    evolutions: [
      [["Sylphéo", "Je peux porter trois personnes ! Ou deux, avec des valises. Ou Gravorn, un tout petit moment."]],
      [["Sylphéo", "Le vent du nord m’a proposé un poste. J’ai dit que j’avais déjà une maison. Ça m’a fait drôle de le dire."]]
    ],
    liens: [
      [["Sylphéo", "Je suis parti ce matin. Et puis je suis revenu. Tu as remarqué ?"], ["Lior", "Tu avais laissé la porte ouverte."]],
      [["Sylphéo", "Je t’ai rapporté un ticket de tram, une plume et l’odeur d’une boulangerie. Respire vite."]],
      [["Sylphéo", "J’ai compté : je n’ai pas claqué une porte depuis un mois. C’est grâce à la chaussure."]]
    ] },
  drakhor: { nom: "Drakhor", instrument: "Guitare électrique", pouvoir: "Foudre et destruction", region: "volkaris",
    evolutions: [
      [["Drakhor", "Admire ces étincelles ! Ne touche pas. J’ai touché. Ne touche pas."]],
      [["Drakhor", "Je peux fendre une montagne. Je peux aussi jouer tout bas. Devine ce qui était le plus dur."]]
    ],
    liens: [
      [["Drakhor", "On m’a dit que je ronflais. C’est faux. Je répète."], ["Lior", "Tu répètes jusqu’à midi."]],
      [["Drakhor", "J’ai tenu une minute entière sans bruit. À quarante secondes, j’ai entendu un merle. Tu connais ? C’est bien."]],
      [["Drakhor", "Quand il fait trop calme, je pense à nous tous. Ça fait un boucan formidable, là-dedans."]]
    ] },
  astreon: { nom: "Astréon", instrument: "Cloche céleste", pouvoir: "Manipulation du temps", region: "nereide",
    evolutions: [
      [["Astréon", "J’ai gagné une seconde. Je te la donne. Garde-la pour un jour de pluie."]],
      [["Astréon", "Je vois plus loin, à présent. Tu vas avoir de très belles rides. Autour des yeux, à force de rire."]]
    ],
    liens: [
      [["Lior", "Tu connais déjà la fin de cette conversation ?"], ["Astréon", "Oui. Elle me plaît. Continue."]],
      [["Astréon", "Demain, Drakhor va casser une tasse. Ne le gronde pas. Il voulait te servir le thé."]],
      [["Astréon", "Je ne retourne plus à mon vieil instant. J’en ai un nouveau. Tu y portes ton chapeau de travers."]]
    ] },
  tambora: { nom: "Tambora", instrument: "Tambour", pouvoir: "Séismes", region: "solmara",
    evolutions: [
      [["Tambora", "Je saute, et la colline saute. Je prévois des crêpes pour les voisins, en guise d’excuses."]],
      [["Tambora", "Ma sœur m’a entendue sans coller l’oreille au sol. Elle demande qu’on baisse un peu. Quelle fierté !"]]
    ],
    liens: [
      [["Tambora", "Toc, toc."], ["Lior", "Qui est là ?"], ["Tambora", "Un tremblement de terre. Tiens la vaisselle."]],
      [["Tambora", "Ma sœur t’a envoyé un coquillage. Elle a mis trois semaines à le choisir. Dis que tu l’adores."]],
      [["Tambora", "Tu frappes la partie de ma sœur depuis si longtemps. J’ai fini par t’en écrire une. À toi, rien qu’à toi."]]
    ] },
  gravorn: { nom: "Gravorn", instrument: "Contrebasse", pouvoir: "Gravité", region: "neonys",
    evolutions: [
      [["Gravorn", "Plus lourd. Plus calme. C’est bien."]],
      [["Gravorn", "J’ai soulevé la tour. Je l’ai reposée. Elle est plus droite. Personne n’a rien vu."]]
    ],
    liens: [
      [["Lior", "Belle soirée."], ["Gravorn", "Hm."], ["Lior", "Tu veux parler de quelque chose ?"], ["Gravorn", "C’est ce qu’on fait."]],
      [["Gravorn", "J’ai réparé ton lit. Il ne s’envolera plus."], ["Lior", "Il s’envolait ?"], ["Gravorn", "Sylphéo."]],
      [["Gravorn", "J’ai préparé une phrase longue. La voici : je n’ai plus peur que les gens tombent, parce que tu es là."]]
    ] },
  violyn: { nom: "Violyn", instrument: "Violon", pouvoir: "Illusions", region: "noctaria",
    evolutions: [
      [["Violyn", "Je sais faire deux moi ! Bonjour ! Bonjour ! L’un des deux te doit de l’argent, devine lequel."]],
      [["Violyn", "J’ai montré mon vrai visage à toute une salle. Un enfant a dit : « Encore. » Encore ! Tu te rends compte ?"]]
    ],
    liens: [
      [["Violyn", "J’ai remplacé ton chapeau par une illusion. Depuis lundi."], ["Lior", "On est jeudi."], ["Violyn", "Oui !"]],
      [["Violyn", "Quand j’invente une histoire triste, Lyréa pleure pour de vrai. J’ai arrêté. J’invente des fins, plutôt."]],
      [["Violyn", "Vérité numéro une : j’aime tout le monde ici, sauf le réveil. Il n’y a pas de numéro deux."]]
    ] }
};

// ───────────── Le conservatoire ─────────────
export const CONSERVATOIRE = {
  nom: "Le Conservatoire de Pré-aux-Cordes",
  // Première visite, après Sylvaria.
  accueil: [
    ["", "Une vieille bâtisse au bord du village. Le toit fuit en do majeur. Une dame cherche ses lunettes, qui sont sur son nez."],
    ["Madame Bécarre", "Lior ! Entre. J’ai dirigé cette maison pendant cinquante ans. Je te la confie, avec les araignées."],
    ["Lior", "Pourquoi à moi ?"],
    ["Madame Bécarre", "Une école de musique a surtout besoin de quelqu’un qui écoute. Le reste s’achète. Voici le catalogue."],
    ["Lyréa", "Il y a une scène ! Et une salle pour dormir ! Et… quelqu’un a mangé dans le piano."]
  ],
  // Une ligne au hasard à chaque retour.
  retours: [
    ["Madame Bécarre", "Te revoilà ! Essuie tes pieds. Non, l’autre pied. Celui qui a marché dans le Pupitre."],
    ["Madame Bécarre", "J’ai compté les araignées. Il y en a une de plus, et elle a l’oreille absolue."],
    ["Madame Bécarre", "Drakhor a encore accordé la bouilloire. Elle siffle un riff. Le thé est meilleur, je l’admets."],
    ["Madame Bécarre", "Un enfant est venu demander si on pouvait jouer faux ici. J’ai dit que c’était dans le programme."],
    ["Madame Bécarre", "Le toit ne fuit plus qu’en sol. C’est un progrès."],
    ["Lyréa", "J’ai gardé ta place près du feu. Violyn l’a gardée aussi, en prenant ton visage. C’était bizarre."],
    ["Lyréa", "Raconte-moi ce que tu as entendu aujourd’hui. Je le jouerai avant de dormir."]
  ],
  boutique: {
    ouvrir: ["Madame Bécarre", "Le catalogue ! Tout est d’occasion, sauf les courants d’air."],
    achat: [
      ["Madame Bécarre", "Excellent choix. On le pose là. Non, là. Bon, où tu veux, c’est chez toi."],
      ["Madame Bécarre", "Vendu ! Je l’avais à l’œil depuis vingt ans. Prends-en soin, ou prête-le-moi le dimanche."],
      ["Madame Bécarre", "Ça change tout. Même les araignées se sont tournées pour regarder."]
    ],
    pauvre: ["Madame Bécarre", "Il te manque quelques échos d’or. Joue un concert, le public d’ici paie bien quand il pleure."],
    complet: ["Madame Bécarre", "Tu as tout acheté. Il ne me reste que mes lunettes, et je viens enfin de les trouver."]
  },
  // type « salle » : une pièce à construire ; type « decor » : un objet à poser. Prix en échos d'or.
  decorations: [
    { id: "tapis_portees", type: "decor", nom: "Tapis à cinq lignes", prix: 40, description: "Les pieds nus y jouent sans le vouloir. Le chat y a composé une valse." },
    { id: "lanternes", type: "decor", nom: "Lanternes de Sylvaria", prix: 60, description: "Des lucioles y logent à l’année. Elles paient leur loyer en lumière." },
    { id: "bouilloire", type: "decor", nom: "Bouilloire bien accordée", prix: 70, description: "Elle siffle un la parfait. Pratique pour le thé et pour les violons." },
    { id: "banc_mamie", type: "decor", nom: "Banc de Mamie Bourdon", prix: 80, description: "Livré avec un pot de miel et trois conseils que personne n’a demandés." },
    { id: "neon_contrebande", type: "decor", nom: "Néon de La Contrebande", prix: 100, description: "Il manque une lettre. À Jazzara, on dit que c’est ce qui le rend chic." },
    { id: "ampli_sage", type: "decor", nom: "Ampliroc à la retraite", prix: 120, description: "Il chauffe la pièce et ronronne à deux. Ne pas tourner le bouton. Vraiment." },
    { id: "aquarium", type: "decor", nom: "Aquarium des sons perdus", prix: 140, description: "Prêté par Perline. En collant l’oreille, on entend quelqu’un qui rit du nez." },
    { id: "miroir_vrai", type: "decor", nom: "Miroir tout simple", prix: 150, description: "Un cadeau de Mirage. Il ne montre que ce qui est là, et ça suffit." },
    { id: "horloge_vivante", type: "decor", nom: "Horloge qui hésite", prix: 170,
      description: "Elle prend son temps avant midi. Astréon dit que c’est la seule qui soit à l’heure." },
    { id: "vitrail_sept", type: "decor", nom: "Vitrail aux huit places", prix: 200,
      description: "Sept compositeurs et un tabouret. Le soleil du soir tombe toujours sur le tabouret." },
    { id: "jardin_harpes", type: "salle", nom: "Jardin des petites harpes", prix: 240, description: "Un carré d’herbe où poussent des harpes naines. À arroser en rythme." },
    { id: "nid_echos", type: "salle", nom: "Nid des Échos", prix: 280, description: "Sept lits, dont un au plafond. Les ronflements forment un accord." },
    { id: "atelier", type: "salle", nom: "Atelier de lutherie", prix: 320, description: "Tilio y fabrique des violons. Le premier ressemble à une chaise. On s’assoit dessus." },
    { id: "grande_scene", type: "salle", nom: "Grande scène en bois clair", prix: 420,
      description: "Elle grince sur le troisième pas. Tous les artistes apprennent à s’en servir." },
    { id: "tour_ecoute", type: "salle", nom: "Tour d’écoute", prix: 600, description: "Tout en haut, on entend les sept régions à la fois. Emporter une couverture." }
  ],
  concerts: {
    intro: [
      ["Madame Bécarre", "Le public est là ! Choisis trois Échos. S’ils sont trois à jouer, ils sont trois à avoir le trac."],
      ["Madame Bécarre", "Mélange les caractères. Trois tonnerres, ça donne un orage. Trois brises, ça donne une sieste."]
    ],
    // Duos particuliers : le public les remarque et donne plus.
    duos: [
      { echos: ["lyrea", "sylpheo"], bonus: 20, ligne: ["Mamie Bourdon", "La harpe et la flûte ! Mes abeilles sont sorties en chaussons pour écouter."] },
      { echos: ["drakhor", "tambora"], bonus: 20, ligne: ["Petit-Fracas", "Guitare et tambour… J’ai crié « bravo ». Personne n’a entendu, mais je l’ai crié."] },
      { echos: ["gravorn", "sylpheo"], bonus: 25, ligne: ["Zéro-Neuf", "Un qui s’envole, un qui retient. Mes capteurs indiquent : joli."] },
      { echos: ["astreon", "violyn"], bonus: 25, ligne: ["Frère Murmure", "J’ai vu le concert de demain, puis un faux concert, puis le vrai ! J’ai applaudi trois fois !"] },
      { echos: ["lyrea", "gravorn"], bonus: 25, ligne: ["Capitaine Soupir", "… La harpe en haut. … La contrebasse en bas. … On voit bien où est la surface."] },
      { echos: ["drakhor", "astreon"], bonus: 15, ligne: ["Berta Larsen", "La cloche a sonné AVANT l’éclair. Je refuse de réfléchir à comment."] },
      { echos: ["tambora", "violyn"], bonus: 15, ligne: ["Idris", "Le violon a fait surgir une oasis et le tambour l’a fait sauter. J’ai dû refaire ma carte."] },
      { echos: ["gravorn", "astreon"], bonus: 15, ligne: ["Corbeline", "Si lent, si beau. Hortense aurait dit que c’était trop court."] },
      { echos: ["lyrea", "violyn"], bonus: 20, ligne: ["Tilio", "J’ai pleuré, mais c’était une illusion. Enfin, les larmes, non."] }
    ],
    // Selon les applaudissements, de 0 à 100.
    reactions: [
      { des: 0, titre: "Applaudissements polis", lignes: [
        ["Le public", "Clap. … Clap clap. Quelqu’un tousse, mais en mesure."],
        ["Madame Bécarre", "Ils sont restés jusqu’au bout. Il pleuvait, d’accord, mais ils sont restés."]
      ] },
      { des: 45, titre: "Belle soirée", lignes: [
        ["Le public", "Bravo ! Une dame lance une fleur. Elle avait oublié d’enlever le pot."],
        ["Madame Bécarre", "On m’a demandé quand était le prochain. Deux personnes ! Dont une que je ne connais pas !"]
      ] },
      { des: 70, titre: "Un triomphe", lignes: [
        ["Le public", "Encore ! Encore ! Le boulanger monte sur sa chaise. La chaise tient. C’est un miracle de plus."],
        ["Madame Bécarre", "Cinquante ans que j’attends ce bruit-là. Laisse-moi l’écouter encore un peu."]
      ] },
      { des: 90, titre: "On en parlera longtemps", lignes: [
        ["Le public", "Personne n’applaudit. Personne n’ose. Puis le toit manque de s’envoler."],
        ["Madame Bécarre", "J’ai retrouvé mes lunettes et je n’y vois rien. C’est l’eau dedans. Ne fais pas attention."]
      ] }
    ]
  },
  tournoi: {
    nom: "Le Grand Tournoi des Sorciers",
    accueil: [
      ["Madame Bécarre", "Cinq sorciers, cinq duels ! Le règlement tient sur un ticket : on salue, on joue, on se serre la main."],
      ["Madame Bécarre", "Ils ont dressé des créatures. Tu as tes Échos. On ne casse pas les vitraux, je les ai comptés."]
    ],
    // equipe : identifiants d'ennemis, à passer tels quels à creerCombat ; rang : difficulté ; or : récompense.
    adversaires: [
      { id: "barnabe", nom: "Barnabé Couac", caractere: "Enthousiaste et maladroit, il perd avec une joie sincère.", equipe: ["ronce", "ronce"], rang: 2, or: 60,
        avant: [["Barnabé Couac", "C’est mon premier tournoi ! Je n’ai pas dormi ! Où est-ce qu’on se met ? Je suis déjà bien ici ?"]],
        victoire: [["Barnabé Couac", "J’ai perdu ! C’était génial ! Tu as vu ma Ronce ? Elle a presque roulé dans le bon sens !"]],
        defaite: [["Barnabé Couac", "J’ai… gagné ? Il doit y avoir une erreur. Recommence, s’il te plaît, ça me gêne."]] },
      { id: "philomene", nom: "Philomène Virgule", caractere: "Bibliothécaire pointilleuse, elle corrige les sorts des autres.",
        equipe: ["pupitre", "metronome", "pupitre"], rang: 3, or: 90,
        avant: [["Philomène Virgule", "Ton diapason est rangé à l’envers. Je ne dis rien. Je le note, avec la date."]],
        victoire: [["Philomène Virgule", "Aucune faute. J’ai relu deux fois. C’est agaçant, et c’est très beau."]],
        defaite: [["Philomène Virgule", "Relis ta troisième mesure. Tu avais la bonne idée, il manquait une respiration."]] },
      { id: "rufus", nom: "Rufus Pompadour", caractere: "Vedette de Jazzara, il salue avant, pendant et après.", equipe: ["trompeur", "contretemps", "trompeur"], rang: 4, or: 130,
        avant: [["Rufus Pompadour", "Un autographe ? Non ? Je t’en signe un quand même. Pour ta mère. Pour ton chapeau."]],
        victoire: [["Rufus Pompadour", "Ma mèche a bougé. Personne n’avait fait bouger ma mèche. Je te dédie ma défaite."]],
        defaite: [["Rufus Pompadour", "Applaudis-toi, si, si ! Perdre contre moi, c’est déjà passer sur la même affiche."]] },
      { id: "jumelles", nom: "Les jumelles Dièse et Bémol", caractere: "L’une commence les phrases, l’autre les finit autrement.",
        equipe: ["glitchon", "cymbalier", "glitchon"], rang: 6, or: 180,
        avant: [["Dièse", "On va te laisser une…"], ["Bémol", "…tarte. Une chance. Je voulais dire une chance."]],
        victoire: [["Dièse", "On n’avait jamais perdu…"], ["Bémol", "…nos chaussettes en plein duel. Et le duel aussi, tiens."]],
        defaite: [["Dièse", "Ne sois pas triste, on s’entraîne depuis…"], ["Bémol", "…ce matin. Elle allait dire dix ans."]] },
      { id: "octave", nom: "Octave Sansfin", caractere: "Champion depuis trente ans, il aimerait bien que ça s’arrête.",
        equipe: ["gargorgue", "sablier", "choriste"], rang: 8, or: 300,
        avant: [["Octave Sansfin", "Trente titres. J’ai une étagère, elle a cédé. Fais de ton mieux, je t’en prie. J’ai un potager qui m’attend."]],
        victoire: [["Octave Sansfin", "Enfin ! Tiens, la coupe. Attention, elle est lourde et il y a des radis dedans. Bravo, Lior. Vraiment."]],
        defaite: [["Octave Sansfin", "Encore moi. Reviens demain, d’accord ? Mes tomates ne vont pas s’arroser toutes seules."]] }
    ],
    fin: [
      ["Madame Bécarre", "La coupe est chez nous ! Je la mets près de la fenêtre. Les araignées ont déjà proposé d’y loger."],
      ["Drakhor", "On peut refaire tout le tournoi ? Tout de suite ? Avec de la foudre au début ?"]
    ]
  },
  partage: {
    ecrire: ["Lyréa", "Compose ta mélodie, je l’écris en petites lettres. Tu pourras l’envoyer à qui tu veux."],
    recevoir: ["Lyréa", "Une mélodie qui vient de quelqu’un d’autre ! Chut. On l’écoute avant de parler."],
    erreur: ["Lyréa", "Cette partition a pris l’eau. Il doit manquer un morceau du code."]
  }
};

// ───────────── Petites fonctions de lecture, sans état ─────────────
const melodieDe = id => REGIONS[id]?.boss.melodie;
const optionDe = (id, choix) => REGIONS[id]?.boss.choix.options.find(o => o.id === choix) ?? null;

// Penchant des choix : "garder" ou "partir". Sans aucun choix connu, on retient "garder".
export function penchant(choix = {}) {
  const voies = ORDRE.map(id => optionDe(id, choix?.[id])?.voie).filter(Boolean);
  return voies.filter(v => v === "partir").length > voies.length / 2 ? "partir" : "garder";
}

// Lignes de la phase 2 du final, composées d'après la partie : régions, choix, Échos et instruments.
// choix : { sylvaria: "chaises", … } ; echos et instruments : listes d'identifiants.
export function symphonie({ choix = {}, echos = [], instruments = [] } = {}) {
  const lignes = [];
  for (const id of ORDRE) {
    const s = FINAL.symphonie[id], option = optionDe(id, choix?.[id]);
    lignes.push(s.ouverture);
    if (option) lignes.push(s[option.id]);
  }
  for (const id of Object.keys(FINAL.instruments)) if (instruments.includes(id)) lignes.push(FINAL.instruments[id]);
  for (const id of Object.keys(FINAL.echos)) if (echos.includes(id)) lignes.push(FINAL.echos[id]);
  return [...lignes, ...FINAL.bilan[penchant(choix)]];
}

// Fin complète. note : la huitième note jouée dans la fin « terminer ».
export function composerFin(fin, note = "Do") {
  const f = FINAL.fins[fin] ?? FINAL.fins.terminer, reponse = FINAL.derniereNote.reponses[note] ?? FINAL.derniereNote.reponses.Do;
  return { titre: f.titre, lignes: f === FINAL.fins.terminer ? [...f.lignes.slice(0, 2), reponse, ...f.lignes.slice(2)] : f.lignes };
}

// La grande musique du final, note à note : les sept mélodies dans l'ordre, puis la chanson d'Oriane.
export const grandeSymphonie = (regions = ORDRE) => [...ORDRE.filter(id => regions.includes(id)).flatMap(melodieDe), ...MELODIE_ORIANE];

// Résultat d'un concert. echos : trois { id, stade, lien }. Toujours le même pour les mêmes Échos.
export function concert(echos, decorations = 0) {
  const ids = echos.map(e => e.id), C = CONSERVATOIRE.concerts;
  const duos = C.duos.filter(d => d.echos.every(id => ids.includes(id)));
  const talent = echos.reduce((s, e) => s + (e.stade ?? 1) * 6 + Math.min(100, e.lien ?? 0) / 10, 0);
  const applaudissements = Math.min(100, Math.round(10 + talent + Math.min(10, decorations) + duos.reduce((s, d) => s + d.bonus, 0)));
  const reaction = C.reactions.findLast(r => applaudissements >= r.des);
  return { applaudissements, titre: reaction.titre, or: 10 + Math.round(applaudissements * .6), lignes: [...duos.map(d => d.ligne), ...reaction.lignes] };
}
