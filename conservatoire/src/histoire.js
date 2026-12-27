// Salles et dialogues.
export const SALLES = [
  { nom: 'Le Hall', l: 18, p: 17, porte: { notes: ['Do', 'Mi'], indice: 'Joue ces deux notes près de la porte' }, echo: [6.6, -4.6], ennemis: [], objet: { type: 'diapason', x: 0, z: 0 } },
  { nom: 'La Galerie des Cordes', l: 20, p: 20, porte: { notes: ['Do', 'Mi', 'Sol'], libre: true, indice: 'Joue cet accord, note par note, près de la porte' }, echo: [-8, 5], ennemis: ['feutre'], apres: { type: 'orbe', note: 'Sol' } },
  { nom: 'L’Atelier des luthiers', l: 20, p: 18, porte: { notes: ['La'], indice: 'Joue cette note près de la porte' }, echo: [8, 5.4], ennemis: ['cloche', 'cloche'], apres: { type: 'boite', note: 'La' } },
  { nom: 'La Grande Salle', l: 22, p: 22, porte: { notes: ['La', 'Do', 'Mi'], violon: true, indice: 'Rejoue la mélodie de la boîte à musique' }, echo: [-8.8, 6], ennemis: [], boss: 'tacet' },
];
const L = 'Lior', X = 'La voix du diapason', V = 'Vibrisse', T = 'Tacet', N = '';
export const DIALOGUES = {
  debut: [[N, 'Ce soir, au Conservatoire des Échos, toutes les lampes se sont éteintes en même temps.'], [N, 'Et avec elles, toutes les voix.'], [L, 'Ils ouvrent la bouche, mais plus rien ne sort. Pourquoi est-ce que je m’entends encore, moi ?']],
  diapason: [[X, 'Parce que le Silence ne peut pas voler une note que tu n’as jamais eue.'], [L, 'Qui parle ?'], [X, 'Une voix prisonnière d’un diapason. Ce n’est pas la situation la plus digne, je te l’accorde. Fais-moi vibrer, veux-tu ?']],
  familier: [[V, 'Des pattes ! Une queue ! Des grelots ! J’avais oublié comme c’est agréable, d’avoir un corps.'], [L, 'Tu es... un renard ? Un oiseau ?'], [V, 'Je suis Vibrisse. Pour le reste, je ne me souviens plus très bien.'], [V, 'Je te prête deux notes : Do, la Braise, et Mi, le Givre. Chaque son éclaire ce que le Silence cache.', ['Do', 'Mi']], [V, 'Regarde bien la portée. Do se cache dessous, sur sa petite ligne à lui. Mi s’assoit sur la première ligne.', ['Do', 'Mi']], [V, 'Et si je m’écarte de toi, suis-moi : c’est que j’entends un écho.']],
  porteHall: [[V, 'Tu entends ? La porte se souvient. Ici, tout est accordé pour s’ouvrir à la musique.']],
  galerie: [[V, 'Là, dans le noir. Une Sourdine.'], [L, 'Elle a la bouche cousue...'], [V, 'Les Sourdines avalent les sons. Joue en rythme, et souviens-toi : elle craint le Mi.']],
  vacille: [[V, 'Écoute, elle fredonne ! Rejoue sa mélodie pour la libérer. Ou frappe encore. À toi de choisir.']],
  feutreCalme: [[L, 'Elle chantait. Sous tout ce feutre, elle chantait.'], [V, 'Oui. On me l’avait caché, à moi aussi.']],
  feutreVaincu: [[L, 'C’est fini ?'], [V, 'Pour elle, oui. Avance, le Silence n’attend pas.']],
  sol: [[V, 'Un Sol ! L’Éclair. Do, Mi et Sol ensemble forment un accord majeur, le plus vieux sort de l’école.', ['Do', 'Mi', 'Sol']], [V, 'Sol habite la deuxième ligne, là où la clé s’enroule. C’est pour ça qu’on l’appelle clé de sol.', ['Sol']]],
  atelier: [[L, 'On fabriquait les instruments ici.'], [V, 'Et on y faisait taire ceux qui sonnaient mal. Regarde ces cloches. On les a bâillonnées.']],
  boite: [[N, 'La boîte à musique s’ouvre. Trois notes s’en échappent : La, Do, Mi.', ['La', 'Do', 'Mi']], [N, 'Un souvenir : une élève joue seule, la nuit. Quelqu’un ferme la porte à clé, de l’extérieur.'], [L, 'Qui est-ce ?'], [V, '... Je ne sais plus. Garde ce La, juste au-dessus du Sol, entre deux lignes. Et n’oublie pas cette mélodie.', ['La']]],
  grande: [[V, 'La Grande Salle. Derrière ce violon, on range ce que l’école veut oublier.'], [L, 'La mélodie de la boîte. Je crois qu’elle ouvre la porte.']],
  tacet: [[T, 'Qui joue sans que je l’aie permis ?'], [L, 'Vous êtes le chef d’orchestre ?'], [T, 'Je suis Tacet. J’ai fait taire quarante musiciens pour obtenir une seule mesure parfaite. Tu seras la quarante et unième.'], [V, 'Sa faiblesse change sans cesse. Observe, et reste dans le tempo !']],
  phase: [[T, 'Plus vite !']],
  finCalme: [[T, 'Cette mélodie... Elle me la jouait, à moi. Et j’ai fermé la porte.'], [N, 'Tacet pose sa baguette. L’aile des Cordes se rallume, corde après corde.']],
  finVaincu: [[T, 'Le silence... était pourtant... parfait.'], [N, 'La baguette se brise. L’aile des Cordes se rallume, corde après corde.']],
  registre: [[N, 'Derrière le violon, un registre. Une ligne a été grattée jusqu’à trouer le papier.'], [L, 'Le nom est effacé. Mais il reste sa note : Fa.'], [L, 'Fa... Personne ici ne possède cette note. On nous a toujours dit qu’elle n’existait pas.'], [N, 'Sur le front de Vibrisse, le diapason se met à trembler.'], [V, 'Lior... Je crois que c’est la mienne.']],
};
export const ECHOS = ['« Interdiction de fredonner dans les couloirs. » Le règlement date de l’année où la ligne du registre a été grattée.', 'Une lettre : « Elle joue une note que je n’entends chez aucun autre élève. Cela m’effraie. — T. »', 'Une étiquette d’atelier : « Diapason nº 4. Ne pas faire vibrer. Occupé. »', 'Au dos d’un programme, une écriture d’enfant : « Quand je serai partie, écoutez le silence. J’y serai. »'];
