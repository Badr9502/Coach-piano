// Le grimoire : trois notes, dans l'ordre, forment un sort. Les recettes sont de vraies trouvailles ;
// toute autre suite donne un sort improvisé, plus modeste mais toujours utile.
//
// Un sort : { notes, cle, nom, element, effet, visuel, cout, recette, cible:'un'|'tous'|'equipe',
//   puissance (× attaque de Lior), soin (part des PV max), etat, etatEquipe:{ nom, tours, force }, harmonie, souffle, rappel }

export const NOTES = ['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'];
export const ELEMENTS = { Do: 'terre', 'Ré': 'eau', Mi: 'feu', Fa: 'vent', Sol: 'foudre', La: 'lumiere', Si: 'ombre' };
export const VISUELS = ['tornade', 'eclairs', 'soin', 'eclipse', 'vague', 'seisme', 'lumiere', 'vent', 'flammes', 'ombre'];

const VISUEL = { terre: 'seisme', eau: 'vague', feu: 'flammes', vent: 'vent', foudre: 'eclairs', lumiere: 'lumiere', ombre: 'ombre' };

export const cle = notes => notes.join(' ');

const r = (suite, nom, element, visuel, cout, effet, regles) =>
  ({ notes: suite.split(' '), cle: suite, nom, element, visuel, cout, effet, recette: true, cible: 'un', puissance: 0, soin: 0, ...regles });
const et = (nom, tours, force) => ({ nom, tours, force });

export const RECETTES = [
  // Les quatre du livre d'Echoria
  r('Mi Fa Mi', 'Tornade de feu', 'feu', 'tornade', 2, 'Une spirale ardente frappe tous les ennemis et les brûle.',
    { cible: 'tous', puissance: 1.35, etat: et('brulure', 3) }),
  r('Ré Sol Sol', 'Tempête électrique', 'foudre', 'eclairs', 2, 'La pluie conduit la foudre sur tous les ennemis et les ralentit.',
    { cible: 'tous', puissance: 1.45, etat: et('ralenti', 2) }),
  r('Do Ré La', 'Sanctuaire de régénération', 'lumiere', 'soin', 2, "Soigne toute l'équipe, puis lui rend des forces pendant 3 tours.",
    { cible: 'equipe', soin: 0.14, etatEquipe: et('regeneration', 3, 0.04) }),
  r('Si Si Sol', 'Éclipse foudroyante', 'ombre', 'eclipse', 3, 'Le ciel se ferme sur un ennemi : dégâts immenses, et il reste étourdi.',
    { puissance: 3.6, etat: et('etourdi', 1) }),
  // Trois fois la même note : l'élément à l'état pur
  r('Do Do Do', 'Colère de la montagne', 'terre', 'seisme', 2, 'Un pic de roche jaillit sous un ennemi pour de lourds dégâts.', { puissance: 2.6 }),
  r('Ré Ré Ré', 'Grande marée', 'eau', 'vague', 2, 'Une vague emporte tous les ennemis.', { cible: 'tous', puissance: 1.6 }),
  r('Mi Mi Mi', 'Cœur de braise', 'feu', 'flammes', 2, 'Une boule de feu éclate sur un ennemi et le brûle.',
    { puissance: 2.3, etat: et('brulure', 3) }),
  r('Fa Fa Fa', 'Course du mistral', 'vent', 'vent', 2, "Le vent bouscule les ennemis et presse l'équipe, qui frappe plus fort pendant 2 tours.",
    { cible: 'tous', puissance: 0.9, etatEquipe: et('elan', 2) }),
  r('Sol Sol Sol', 'Coup de tonnerre', 'foudre', 'eclairs', 2, "L'éclair le plus droit du ciel tombe sur un ennemi.", { puissance: 2.65 }),
  r('La La La', 'Aurore', 'lumiere', 'lumiere', 2, 'Une clarté douce blesse tous les ennemis et les aveugle.',
    { cible: 'tous', puissance: 1.2, etat: et('aveugle', 2) }),
  r('Si Si Si', 'Nuit sans étoiles', 'ombre', 'ombre', 2, 'Une ombre avale un ennemi et fissure ses défenses.',
    { puissance: 2.1, etat: et('affaibli', 3) }),
  // Accords de deux éléments
  r('Do Mi Do', 'Réveil du volcan', 'terre', 'flammes', 3, 'La terre crache sa lave sur tous les ennemis et les brûle.',
    { cible: 'tous', puissance: 2.1, etat: et('brulure', 3) }),
  r('Do Do Fa', 'Pluie de cailloux', 'terre', 'seisme', 2, 'Des pierres portées par le vent retombent sur tous les ennemis.',
    { cible: 'tous', puissance: 1.55 }),
  r('Do La Do', 'Rempart de cristal', 'terre', 'lumiere', 2, "Un mur transparent protège toute l'équipe pendant 3 tours.",
    { cible: 'equipe', etatEquipe: et('bouclier', 3, 0.2) }),
  r('Do Si Do', 'Sables mouvants', 'terre', 'ombre', 2, 'Le sol se dérobe sous tous les ennemis, les blesse et les ralentit.',
    { cible: 'tous', puissance: 1.35, etat: et('ralenti', 3) }),
  r('Ré La Ré', 'Source claire', 'eau', 'soin', 2, "Une eau pure soigne beaucoup l'équipe et lave ses maux.", { cible: 'equipe', soin: 0.25, purifie: true }),
  r('Ré Mi Ré', 'Geyser', 'eau', 'vague', 2, 'Un jet brûlant soulève un ennemi pour de lourds dégâts et le brûle.',
    { puissance: 2.25, etat: et('brulure', 2) }),
  r('Ré Fa Ré', 'Brouillard des quais', 'eau', 'vent', 1, 'Une brume aveugle tous les ennemis pendant 2 tours.', { cible: 'tous', puissance: 0.4, etat: et('aveugle', 2) }),
  r('Ré Do Ré', 'Boue collante', 'eau', 'vague', 1, 'Une vague de boue blesse un ennemi et le ralentit.', { puissance: 1.35, etat: et('ralenti', 3) }),
  r('Mi Do Mi', 'Marteau de lave', 'feu', 'flammes', 3, 'Un poing de lave fond sur un ennemi et fissure ses défenses.',
    { puissance: 3.2, etat: et('affaibli', 2) }),
  r('Mi La Mi', 'Plume de phénix', 'feu', 'soin', 3, 'Un feu tendre ranime les Échos tombés et soigne toute l’équipe.', { cible: 'equipe', soin: 0.2, rappel: 0.4 }),
  r('Mi Sol Mi', "Feu d'artifice", 'feu', 'eclairs', 2, 'Des gerbes colorées éclatent sur tous les ennemis.', { cible: 'tous', puissance: 1.6 }),
  r('Fa La Fa', 'Brise du matin', 'vent', 'soin', 1, "Un air frais rend des forces à l'équipe pendant 3 tours.",
    { cible: 'equipe', etatEquipe: et('regeneration', 3, 0.04) }),
  r('Fa Ré Fa', 'Ouragan', 'vent', 'tornade', 3, "L'œil du cyclone frappe tous les ennemis et les ralentit.",
    { cible: 'tous', puissance: 2.15, etat: et('ralenti', 2) }),
  r('Fa Do Fa', 'Danse des feuilles', 'vent', 'tornade', 1, 'Un tourbillon de feuilles cingle un ennemi et nourrit ton harmonie.', { puissance: 1.35, harmonie: 10 }),
  r('Sol Fa Sol', 'Front orageux', 'foudre', 'eclairs', 3, "L'orage roule sur tous les ennemis, sans leur laisser de répit.", { cible: 'tous', puissance: 2.35 }),
  r('Sol Do Sol', 'Paratonnerre', 'foudre', 'eclairs', 2, 'La foudre cloue un ennemi au sol et l’étourdit.', { puissance: 1.7, etat: et('etourdi', 1) }),
  r('La Mi La', 'Soleil de midi', 'lumiere', 'lumiere', 3, 'Un soleil éclate au-dessus des ennemis, les blesse et les brûle.',
    { cible: 'tous', puissance: 2, etat: et('brulure', 3) }),
  r('La Sol La', 'Lance céleste', 'lumiere', 'lumiere', 2, "Un trait de lumière traverse un ennemi et l'aveugle.", { puissance: 2.35, etat: et('aveugle', 2) }),
  r('La Fa La', 'Chant des hirondelles', 'lumiere', 'soin', 2, "Un vol lumineux soigne l'équipe et nourrit ton harmonie.", { cible: 'equipe', soin: 0.17, harmonie: 18 }),
  r('Si La Si', 'Clair de lune', 'ombre', 'eclipse', 2, 'Une lune pâle frappe un ennemi et te rend la moitié des PV pris.', { puissance: 1.9, vol: 0.5 }),
  r('Si Fa Si', 'Murmure des corbeaux', 'ombre', 'ombre', 2, 'Une nuée sombre griffe tous les ennemis et les aveugle.',
    { cible: 'tous', puissance: 1.2, etat: et('aveugle', 2) }),
  r('Si Ré Si', 'Abysse', 'ombre', 'vague', 3, "Une eau noire engloutit tous les ennemis et fissure leurs défenses.",
    { cible: 'tous', puissance: 1.85, etat: et('affaibli', 2) }),
  // Montées et descentes
  r('Do Mi Sol', 'Accord parfait', 'lumiere', 'lumiere', 2, "L'accord le plus simple du monde soigne l'équipe et l'encourage pendant 2 tours.",
    { cible: 'equipe', soin: 0.1, etatEquipe: et('elan', 2) }),
  r('Do Ré Mi', 'Première gamme', 'feu', 'flammes', 1, 'Trois petites flammes montent vers un ennemi et le brûlent.', { puissance: 1.45, etat: et('brulure', 2) }),
  r('Sol La Si', 'Marches du ciel', 'foudre', 'eclipse', 2, 'Foudre, clarté et ombre frappent un ennemi dans un même souffle.', { puissance: 2.55 }),
];

const PAR_CLE = new Map(RECETTES.map(s => [s.cle, s]));

// Les noms improvisés : adjectifs identiques aux deux genres, donc toujours bien accordés.
const FORMES = { Do: 'Marteau', 'Ré': 'Cascade', Mi: 'Flambée', Fa: 'Rafale', Sol: 'Étincelle', La: 'Rayon', Si: 'Voile' };
const MANIERES = { Do: 'solide', 'Ré': 'fluide', Mi: 'torride', Fa: 'agile', Sol: 'électrique', La: 'céleste', Si: 'nocturne' };
const ORIGINES = {
  Do: 'des collines', 'Ré': 'des marées', Mi: 'des brasiers', Fa: 'des brises', Sol: 'des orages', La: "de l'aube", Si: 'du crépuscule',
};
const DEGATS_DE = {
  terre: 'de terre', eau: "d'eau", feu: 'de feu', vent: 'de vent', foudre: 'de foudre', lumiere: 'de lumière', ombre: "d'ombre",
};
// Ce qu'apporte la note de couleur, celle qui n'est pas l'élément principal
const ACCENTS = {
  terre: { texte: ' et te protège un peu', etatLior: et('bouclier', 2, 0.08) },
  eau: { texte: ' et te soigne un peu', soinLior: 0.06 },
  feu: { texte: ' et le brûle', etat: et('brulure', 2) },
  vent: { texte: ' et nourrit ton harmonie', harmonie: 6 },
  foudre: { texte: ', avec une décharge en plus', plus: 0.18 },
  lumiere: { texte: " et l'aveugle un instant", etat: et('aveugle', 1) },
  ombre: { texte: ' et fissure ses défenses', etat: et('affaibli', 1) },
};

function improviser(notes) {
  const [a, b, d] = notes;
  const principale = b === d ? b : a; // deux notes pareilles l'emportent ; sinon la première donne le ton
  const element = ELEMENTS[principale];
  const pures = notes.filter(n => n === principale).length;
  const couleur = [d, b, a].find(n => n !== principale);
  const { texte, plus = 0, ...accent } = ACCENTS[ELEMENTS[couleur]];
  return {
    notes: [...notes], cle: cle(notes), nom: `${FORMES[a]} ${MANIERES[b]} ${ORIGINES[d]}`, element, visuel: VISUEL[element], cout: 1,
    effet: `Inflige des dégâts ${DEGATS_DE[element]} à un ennemi${texte}.`,
    recette: false, cible: 'un', puissance: (pures > 1 ? 1.4 : 1.25) + plus, soin: 0, ...accent,
  };
}

/** Le sort que donnent ces trois notes. Répond toujours ; null seulement si ce ne sont pas trois notes connues. */
export function sort(notes) {
  if (!Array.isArray(notes) || notes.length !== 3 || !notes.every(n => NOTES.includes(n))) return null;
  return PAR_CLE.get(cle(notes)) || improviser(notes);
}
