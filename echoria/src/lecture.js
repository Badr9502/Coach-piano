// Lecture sur la portée en clé de sol : dessin des notes et progrès du joueur.
export const PORTEE = { // hauteur : 0 = ligne supplémentaire du Do, +1 par ligne ou interligne
  Do: { h: 0, ou: 'sous la portée, sur sa petite ligne' }, Ré: { h: 1, ou: 'juste sous la première ligne' }, Mi: { h: 2, ou: 'sur la première ligne' }, Fa: { h: 3, ou: 'dans le premier interligne' },
  Sol: { h: 4, ou: 'sur la deuxième ligne' }, La: { h: 5, ou: 'dans le deuxième interligne' }, Si: { h: 6, ou: 'sur la ligne du milieu' } };
// clé de fa : les mêmes sept notes, une octave plus bas (du Do sous le Do central au Si suivant)
export const PORTEE_FA = {
  Do: { h: 5, ou: 'dans le deuxième interligne' }, Ré: { h: 6, ou: 'sur la ligne du milieu' }, Mi: { h: 7, ou: 'dans le troisième interligne' }, Fa: { h: 8, ou: 'sur la quatrième ligne, entre les deux points de la clé' },
  Sol: { h: 9, ou: 'dans le quatrième interligne' }, La: { h: 10, ou: 'sur la ligne du haut' }, Si: { h: 11, ou: 'juste au-dessus de la portée' } };
export const PORTEES = { sol: PORTEE, fa: PORTEE_FA };
// Notes altérées : « Do♯ », « Ré♭ ». Deux noms, une seule touche noire.
const DEMI = { Do: 0, Ré: 2, Mi: 4, Fa: 5, Sol: 7, La: 9, Si: 11 }, NOIRES = { 1: 'Do♯', 3: 'Ré♯', 6: 'Fa♯', 8: 'Sol♯', 10: 'La♯' };
export const DIESES = Object.values(NOIRES), BEMOLS = ['Ré♭', 'Mi♭', 'Sol♭', 'La♭', 'Si♭'];
export const nat = n => n.replace(/[♯♭]/, ''), signe = n => n.slice(nat(n).length);
export const demi = n => DEMI[nat(n)] + ({ '♯': 1, '♭': -1 })[signe(n)] || DEMI[nat(n)];
export const touche = n => NOIRES[demi(n)] ?? n; // la touche à jouer, les noires portent leur nom en dièse
export const autreNom = n => signe(n) ? [...DIESES, ...BEMOLS].find(x => x !== n && demi(x) === demi(n)) : null;
export const dire = n => nat(n) + ({ '♯': ' dièse', '♭': ' bémol' }[signe(n)] ?? '');
export const situer = (n, clef) => signe(n) ? `la touche noire juste à ${signe(n) === '♯' ? 'droite' : 'gauche'} du ${nat(n)}` : PORTEES[clef][n].ou;
const place = (n, clef) => PORTEES[clef][nat(n)].ou + ({ '♯': ', avec un dièse', '♭': ', avec un bémol' }[signe(n)] ?? '');
const toutes = () => [...Object.keys(PORTEE), ...DIESES, ...BEMOLS];
export const SANS_NOM = 3, SANS_COULEUR = 6, MAX = 8;
export const neuve = () => Object.fromEntries(toutes().map(n => [n, 0]));
export const valider = l => Object.fromEntries(toutes().map(n => [n, Number.isFinite(l?.[n]) ? Math.max(0, Math.min(MAX, Math.round(l[n]))) : 0]));
export function apprendre(l, note, juste) { l[note] = Math.max(0, Math.min(MAX, l[note] + (juste ? 1 : -2))); }
// mode : 'progres', 'toujours' ou 'jamais'
export const montreNom = (l, note, mode) => mode === 'toujours' || (mode !== 'jamais' && l[note] < SANS_NOM);
export const montreCouleur = (l, note, mode) => mode === 'toujours' || (mode !== 'jamais' && l[note] < SANS_COULEUR);
export const sues = l => Object.keys(PORTEE).filter(n => l[n] >= SANS_NOM);
export const yNote = (n, clef = 'sol') => 50 - PORTEES[clef][nat(n)].h * 5;
const lignes = L => [0, 10, 20, 30, 40].map(y => `<path d="M0 ${y}H${L}" stroke="#d9b26a" stroke-opacity=".75" stroke-width="1"/>`).join('');
const cle = '<path d="M14 32C9 32 9 25 14 24C21 23 24 30 21 35C17 42 5 41 4 31C3 22 11 17 15 10C18 4 17 -6 14 -9C10 -6 9 2 10 8L16 45C17 52 9 53 8 47" fill="none" stroke="#fbf1dc" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.5" cy="47" r="2.6" fill="#fbf1dc"/>';
const cleFa = '<path d="M6 11C4 3 10 -1 16 0C24 1 27 8 25 16C23 26 15 33 5 38" fill="none" stroke="#fbf1dc" stroke-width="2.9" stroke-linecap="round"/><circle cx="8.5" cy="10" r="3.9" fill="#fbf1dc"/><circle cx="30.5" cy="5" r="2" fill="#fbf1dc"/><circle cx="30.5" cy="15" r="2" fill="#fbf1dc"/>', CLES = { sol: cle, fa: cleFa };
const soupir = (x, c) => `<path d="M${x - 4} 4L${x + 4} 14C${x - 2} 19 ${x - 1} 22 ${x + 5} 29C${x - 3} 25 ${x - 8} 30 ${x + 1} 37" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
const alteration = (n, x, y, c) => signe(n) === '♯' ? `<path class="alt" d="M${x - 2.6} ${y - 11}V${y + 13}M${x + 2.6} ${y - 13}V${y + 11}" stroke="${c}" stroke-width="1.7"/><path d="M${x - 6} ${y - 2.6}L${x + 6} ${y - 6.2}M${x - 6} ${y + 6.2}L${x + 6} ${y + 2.6}" stroke="${c}" stroke-width="3.4"/>`
  : signe(n) === '♭' ? `<path class="alt" d="M${x - 4} ${y - 19}V${y + 7}C${x + 1} ${y + 4} ${x + 6} ${y - 1} ${x + 4.4} ${y - 4}C${x + 2.6} ${y - 7} ${x - 2} ${y - 5} ${x - 4} ${y - 1}" fill="none" stroke="${c}" stroke-width="2.1" stroke-linejoin="round"/>` : '';
const alteree = notes => notes.some(n => signe(n)); // il faut alors plus de place devant chaque note
const tete = (n, x, c, clef = 'sol') => { if (n === 'Soupir') return soupir(x, c); const y = yNote(n, clef), h = PORTEES[clef][nat(n)].h; return `${alteration(n, x - 16, y, c)}${h === 0 ? `<path d="M${x - 11} 50H${x + 11}" stroke="#d9b26a" stroke-width="1.4"/>` : ''}<ellipse cx="${x}" cy="${y}" rx="6.6" ry="4.7" transform="rotate(-20 ${x} ${y})" fill="${c}"/><path d="${h > 5 ? `M${x - 6} ${y + 1}V${y + 29}` : `M${x + 6} ${y - 1}V${y - 29}`}" stroke="${c}" stroke-width="1.8"/>`; };
export const svgCle = (clef = 'sol') => { const L = clef === 'fa' ? 34 : 26; return `<svg class="cle" viewBox="0 -12 ${L} 70" aria-hidden="true">${lignes(L)}${CLES[clef]}</svg>`; };
export const svgTouche = (n, c) => `<svg viewBox="0 -12 56 70" aria-hidden="true">${lignes(56)}${tete(n, 28, c)}</svg>`;
// Consigne à lire : une ou plusieurs notes, avec ou sans nom et couleur selon les progrès.
export function svgLecture(notes, l, mode, couleurs, tenu = false, faites = 0, clef = 'sol', seule = null) { // seule : rang de l'unique note que l'on accepte de nommer // tenu : point d'orgue au-dessus de la note
  const pas = alteree(notes) ? 40 : 30, x0 = (clef === 'fa' ? 50 : 42) + pas - 30, L = x0 + 16 - pas + notes.length * pas, noms = notes.map(n => n === 'Soupir' || montreNom(l, n, mode)).map((v, i) => v && (seule === null || seule === i)), haut = tenu ? 30 : 12, bas = (noms.some(Boolean) ? 76 : 58) + haut, oeil = x => `<path d="M${x - 12} -10A12 12 0 0 1 ${x + 12} -10" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="${x}" cy="-12" r="2.6" fill="#fff"/>`;
  const etiquette = notes.map((n, i) => n === 'Soupir' ? 'soupir, ne joue pas' : noms[i] ? dire(n) : place(n, clef)).join(', ') + (tenu ? ', point d’orgue' : '');
  return `<svg class="lecture" viewBox="0 ${-haut} ${L} ${bas}" style="--l:${L};--h:${bas}" role="img" aria-label="${etiquette}">${lignes(L)}${CLES[clef]}${notes.map((n, i) => { const x = x0 + i * pas, c = n !== 'Soupir' && (seule === null || seule === i) && montreCouleur(l, n, mode) ? couleurs[nat(n)] : '#fbf1dc'; return `<g opacity="${i < faites ? .28 : 1}">` + tete(n, x, c, clef) + (tenu ? oeil(x) : '') + (noms[i] ? `<text x="${x}" y="71" text-anchor="middle" fill="${c}" font-size="14" font-weight="700">${n === 'Soupir' ? 'chut' : n}</text>` : '') + '</g>'; }).join('')}</svg>`;
}
// Grande portée du piano : clé de sol en haut, clé de fa en bas. montree : rang de la note dont on donne le nom, ou -1.
const BAS = 66, accolade = `<path d="M0 0V${BAS + 40}" stroke="#d9b26a" stroke-width="1.6"/><path d="M-3 0C-9 8 -3 40 -9 ${BAS / 2 + 20}C-3 ${BAS} -9 ${BAS + 32} -3 ${BAS + 40}" fill="none" stroke="#d9b26a" stroke-width="2.4"/>`;
const deuxPortees = L => `${accolade}${lignes(L)}${cle}<g transform="translate(0 ${BAS})">${lignes(L)}${cleFa}</g>`;
export const svgDeuxCles = () => `<svg class="cle" viewBox="-12 -12 48 128" aria-hidden="true">${deuxPortees(36)}</svg>`;
export function svgGrande(notes, clefs, couleurs, montree = -1, faites = 0) {
  const pas = alteree(notes) ? 40 : 30, x0 = 20 + pas, L = x0 + 16 - pas + notes.length * pas, haut = 12, H = 146;
  return `<svg class="lecture grande" viewBox="-12 ${-haut} ${L + 12} ${H}" style="--l:${L + 12};--h:${H}" role="img" aria-label="${notes.map((n, i) => `clé de ${clefs[i]}, ${i === montree ? dire(n) : place(n, clefs[i])}`).join(' ; ')}">${deuxPortees(L)}${notes.map((n, i) => { const x = x0 + i * pas, c = i === montree ? couleurs[nat(n)] : '#fbf1dc'; return `<g opacity="${i < faites ? .28 : 1}"><g transform="translate(0 ${clefs[i] === 'fa' ? BAS : 0})">${tete(n, x, c, clefs[i])}</g>${i === montree ? `<text x="${x}" y="${BAS + 62}" text-anchor="middle" fill="${c}" font-size="15" font-weight="700">${n}</text>` : ''}</g>`; }).join('')}</svg>`;
}
