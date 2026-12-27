// Toute la musique d'Echoria sous forme de données pures : mélodies, accords, arrangements. Compositions originales.
// Rien ici ne touche au son : son.js joue ce que `composer()` renvoie, et les tests le vérifient sans navigateur.
// Notation : « mi5:1.5 » = Mi de l'octave 5 pendant 1,5 temps, « -:1 » = silence, « | » sépare les mesures.
// Accords : « La:m7 » ; plusieurs accords dans une mesure se la partagent également.

const DEGRES = { do: 0, ré: 2, mi: 4, fa: 5, sol: 7, la: 9, si: 11 };
const TYPES = {
  '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], 7: [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], sus4: [0, 5, 7],
  9: [0, 4, 7, 10, 14], m9: [0, 3, 7, 10, 14], maj9: [0, 4, 7, 11, 14], 13: [0, 4, 10, 14, 21],
};
export function hauteur(nom) {
  const m = /^(do|ré|re|mi|fa|sol|la|si)([#b]?)(\d)?$/i.exec(nom); if (!m) throw new Error('note illisible : ' + nom);
  const base = DEGRES[m[1].toLowerCase().replace('re', 'ré')] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return m[3] ? base + 12 * (+m[3] + 1) : base;
}
export const lireChant = texte => texte.split('|').map(mesure => {
  let pos = 0; const notes = [];
  for (const mot of mesure.trim().split(/\s+/)) { const [n, d] = mot.split(':'); if (n !== '-') notes.push({ pos, duree: +d, midi: hauteur(n) }); pos += +d; }
  return { duree: pos, notes };
});
export const lireAccords = (texte, temps) => texte.split('|').map(mesure => {
  const mots = mesure.trim().split(/\s+/), duree = temps / mots.length;
  return mots.map((mot, i) => { const [n, type = ''] = mot.split(':'), racine = hauteur(n); if (!TYPES[type]) throw new Error('accord inconnu : ' + mot);
    return { pos: i * duree, duree, racine, type, classes: TYPES[type].map(x => (racine + x) % 12) }; });
});

// ---------- Pistes : la façon dont un instrument habille les accords ----------
const nappe = (inst, couche, v, bas, plus) => ({ type: 'nappe', inst, couche, v, bas, ...plus });
const plaque = (inst, couche, v, bas, motif, plus) => ({ type: 'plaque', inst, couche, v, bas, motif, ...plus });
const arpege = (inst, couche, v, bas, motif, pas, plus) => ({ type: 'arpege', inst, couche, v, bas, motif, pas, ...plus });
const basse = (inst, couche, v, bas, motif, plus) => ({ type: 'basse', inst, couche, v, bas, motif, ...plus });
const marche = (inst, couche, v, bas) => ({ type: 'marche', inst, couche, v, bas });
const chant = (inst, couche, v, plus) => ({ type: 'chant', inst, couche, v, ...plus });
const contre = (inst, couche, v, plus) => ({ type: 'contre', inst, couche, v, ...plus });
const perc = (inst, couche, v, motif, plus) => ({ type: 'perc', inst, couche, v, motif, ...plus });

// ---------- Les sept univers ----------
export const REGIONS = {
  sylvaria: {
    gamme: 'do ré mi fa sol la si', tempo: 92, temps: 4, vent: { f: 520, q: .8, v: .5, grave: .12 }, muette: ['flute', 'sol5', 'la4'],
    accords: `Fa:maj7 | Sol | Mi:m7 | La:m7 | Ré:m7 | Sol:7 | Do | Do:maj7
      | La:m | Mi:m7 | Fa:maj7 | Do | Ré:m7 | Mi:m7 | Fa Sol | Do`,
    chant: `la4:.5 do5:.5 mi5:2 ré5:.5 do5:.5 | ré5:1.5 si4:.5 sol4:2 | sol4:.5 si4:.5 ré5:2 do5:.5 si4:.5 | do5:1.5 la4:.5 mi4:2
      | fa4:.5 la4:.5 do5:2 si4:.5 la4:.5 | si4:1 ré5:1 fa5:1 mi5:.5 ré5:.5 | mi5:1.5 do5:.5 sol5:2 | sol5:3 -:1
      | la5:1.5 sol5:.5 mi5:1 do5:1 | si4:.5 do5:.5 ré5:1 sol5:2 | la5:1.5 sol5:.5 fa5:1 do5:1 | mi5:3 ré5:.5 mi5:.5
      | fa5:1 mi5:.5 ré5:.5 la4:1 fa5:1 | sol5:1 fa5:.5 mi5:.5 si4:1 sol5:1 | la5:1 sol5:.5 la5:.5 si5:1 ré6:1 | do6:3 -:1`,
    pistes: [
      nappe('cordes', 1, .5, 55), basse('violoncelle', 1, .5, 36, [['f', 0, 4]]), arpege('harpe', 1, .28, 60, [0, 2, 4, 3], 1),
      chant('flute', 2, .85, { partie: 0 }), chant('violon', 2, .7, { partie: 1 }),
      arpege('harpe', 3, .34, 60, [1, 2, 3, 4, 5, 4, 3, 2], .5), basse('contrebasse', 3, .5, 36, [['f', 0, 1], ['q', 2, 1]]), contre('cor', 3, .5),
      chant('cordes', 4, .42, { octave: -1 }), chant('glock', 4, .22, { octave: 1, long: 1 }), basse('timbale', 4, .4, 36, [['f', 0, 1], ['q', 3, .5], ['f', 3.5, .5]],
        { toutes: 2, reste: 1 }),
      perc('triangle', 4, .25, '....x.......x...'), perc('tambourin', 4, .22, '....x.....o.x.o.'),
    ],
    combat: {
      tempo: 136,
      accords: 'La:m | Fa | Sol | La:m | Fa | Sol | Mi:m | La:m',
      chant: `la4:.5 la4:.25 si4:.25 do5:1 mi5:1 ré5:.5 do5:.5 | do5:.5 la4:.5 fa5:1.5 mi5:.5 do5:1 | si4:.5 si4:.25 do5:.25 ré5:1 sol5:1 fa5:.5 ré5:.5 | mi5:3 -:1
        | la5:1 sol5:.5 fa5:.5 do5:1 fa5:1 | si5:1 la5:.5 sol5:.5 ré5:1 sol5:1 | sol5:.5 mi5:.5 si4:.5 mi5:.5 sol5:1 si5:1 | la5:3 -:1`,
      pistes: [
        chant('trompette', 1, .55, { partie: 0 }), chant('violon', 1, .75, { partie: 1 }), chant('cor', 1, .5, { octave: -1 }),
        arpege('spiccato', 1, .5, 57, [0, 0, 2, 0, 1, 0, 2, 1], .5), basse('spiccato', 1, .7, 40, [['f', 0, .5], ['f', 1, .5], ['f', 1.5, .5], ['q', 2, .5], ['f', 3, .5],
          ['q', 3.5, .5]]),
        basse('timbale', 1, .6, 36, [['f', 0, .5], ['f', 1.5, .5], ['q', 2, .5]]), perc('caisse', 1, .3, 'x..oo.x.x..oo.oo'), nappe('cordes', 2, .3, 55),
        perc('crash', 1, .35, 'x...............', { toutes: 4 }), contre('cordes', 4, .5), perc('tambourin', 4, .25, 'x.o.x.o.x.o.x.o.'),
      ],
    },
    boss: {
      solo: 'violon', tempo: 132,
      accords: 'La:m | Ré:m | Mi | La:m | Fa | Ré:m | Mi | La:m', permis: 'sol#',
      chant: `la4:.5 do5:.5 mi5:.5 la5:.5 sol#5:.5 la5:.5 mi5:1 | fa5:.5 la5:.5 ré5:.5 fa5:.5 la4:1 ré5:1 | mi5:.5 sol#5:.5 si5:1 mi5:.5 ré5:.5 si4:1 | do5:1 mi5:.5 la5:.5 la5:2
        | do6:1 la5:.5 fa5:.5 do6:.5 si5:.5 la5:1 | la5:1 fa5:.5 ré5:.5 la5:.5 sol5:.5 fa5:1 | mi5:.5 fa5:.5 mi5:.5 ré5:.5 si4:.5 sol#4:.5 si4:.5 mi5:.5 | la4:3 -:1`,
    },
  },

  jazzara: {
    gamme: 'do ré mi fa sol la si', permis: 'do# fa#', tempo: 116, temps: 4, swing: .64, vent: { f: 900, q: .5, v: .2, grave: .3 }, muette: ['trompette', 'la4', 'mi5'],
    accords: `Ré:m9 | Sol:13 | Do:maj9 | La:7 | Ré:m9 | Sol:13 | Do:6 | La:7
      | La:m7 | Ré:9 | Ré:m7 | Sol:13 | Mi:m7 | La:7 | Ré:m7 Sol:13 | Do:6`,
    chant: `-:.5 la4:.5 do5:.5 ré5:.5 fa5:1 mi5:.5 ré5:.5 | mi5:1.5 si4:.5 -:2 | -:.5 sol4:.5 si4:.5 do5:.5 mi5:1 ré5:.5 do5:.5 | do#5:1.5 la4:.5 -:2
      | -:.5 la4:.5 do5:.5 ré5:.5 fa5:1 la5:1 | sol5:.5 mi5:.5 ré5:.5 si4:.5 sol4:1 la4:.5 si4:.5 | do5:.5 -:.5 do5:.5 -:.5 mi5:.5 sol5:1.5 | sol5:.5 mi5:.5 do#5:.5 la4:.5 -:2
      | do6:1.5 la5:.5 sol5:.5 mi5:1.5 | fa#5:1.5 mi5:.5 ré5:2 | la5:1.5 fa5:.5 mi5:.5 do5:1.5 | mi5:1 ré5:.5 si4:.5 -:2
      | sol4:.5 si4:.5 ré5:.5 mi5:.5 sol5:2 | la5:.5 sol5:.5 mi5:.5 do#5:.5 la4:2 | fa5:.5 mi5:.5 ré5:.5 la4:.5 si4:.5 ré5:.5 mi5:.5 sol5:.5 | do5:.5 -:1 la4:.5 do5:2`,
    pistes: [
      marche('contrebasse', 1, .8, 36), plaque('epiano', 1, .3, 55, [[1.5, .5], [3.5, 1]]),
      chant('trompette', 2, .55, { partie: 0 }), chant('sax', 2, .6, { partie: 1 }), perc('ride', 2, .28, 'x...x.o.x...x.o.'), perc('charley', 2, .3, '....x.......x...'),
      perc('balai', 3, .35, 'o...x...o...x...'), arpege('vibra', 3, .26, 65, [3, 1, 4, 2], 1, { decale: .5 }), perc('kick', 3, .2, 'x.........o.....'),
      chant('sax', 4, .32, { partie: 0, octave: -1 }), chant('vibra', 4, .3, { partie: 1 }), plaque('cuivres', 4, .28, 58, [[2.5, .4], [3, .8]], { toutes: 2, reste: 1 }),
    ],
    combat: {
      tempo: 140,
      accords: 'Ré:m7 | Ré:m7 | Sol:9 | Ré:m7 | La:m7 | Sol:9 | Mi:m7 La:7 | Ré:m7',
      chant: `ré5:.5 fa5:.5 -:.5 la5:.5 -:.5 sol5:.5 fa5:.5 ré5:.5 | -:.5 do5:.5 ré5:1 -:2 | ré5:.5 fa5:.5 -:.5 la5:.5 -:.5 si5:.5 la5:.5 fa5:.5 | la5:1.5 fa5:.5 ré5:1 -:1
        | do6:.5 la5:.5 -:.5 mi5:.5 sol5:1 mi5:1 | fa5:.5 ré5:.5 -:.5 si4:.5 ré5:1 fa5:1 | mi5:.5 sol5:.5 si5:.5 sol5:.5 la5:.5 sol5:.5 mi5:.5 do#5:.5 | ré5:1 la4:.5 ré5:.5 -:2`,
      pistes: [
        marche('contrebasse', 1, .9, 36), chant('sax', 1, .6), chant('cuivres', 1, .45, { octave: -1 }), plaque('cuivres', 1, .4, 57, [[0, .4], [1.5, .4]],
          { toutes: 2, reste: 1 }),
        plaque('epiano', 1, .3, 55, [[.5, .5], [2.5, .5]]), perc('ride', 1, .32, 'x...x.o.x...x.o.'), perc('charley', 1, .32, '....x.......x...'), perc('kick', 1, .45,
          'x.....x...x.....'),
        perc('caisse', 1, .3, '....x..o....x.oo'), perc('crash', 1, .3, 'x...............', { toutes: 4 }), chant('trompette', 4, .4, { partie: 1 }), arpege('vibra', 4, .3, 65,
          [4, 2, 3, 1], 1, { decale: .5 }),
      ],
    },
    boss: {
      solo: 'sax', tempo: 138,
      accords: 'Ré:m9 | La:7 | Ré:m9 | Sol:9 | Fa:maj7 | Mi:m7 | La:7 | Ré:m9',
      chant: `la5:1.5 fa5:.5 mi5:.5 ré5:.5 la4:1 | do#5:1.5 mi5:.5 sol5:2 | fa5:1.5 ré5:.5 do5:.5 la4:1.5 | si4:1.5 ré5:.5 la5:2
        | do6:1 la5:.5 fa5:.5 mi5:1 do5:1 | si5:1 sol5:.5 mi5:.5 ré5:1 si4:1 | do#5:.5 mi5:.5 sol5:.5 si5:.5 la5:1 sol5:1 | fa5:.5 mi5:.5 ré5:2 -:1`,
    },
  },

  volkaris: {
    gamme: 'mi fa sol la si do ré', tempo: 104, temps: 4, vent: { f: 260, q: .7, v: .5, grave: .6 }, muette: ['guitareClaire', 'mi4', 'si4'],
    accords: `Mi:5 | Fa:5 | Mi:5 | Sol:5 Fa:5 | Mi:5 | Do:5 | Ré:5 | Fa:5
      | La:5 | Fa:5 | Do:5 | Sol:5 | La:5 | Fa:5 | Ré:5 | Mi:5`,
    chant: `mi5:1.5 fa5:.5 mi5:1 si4:1 | do5:1.5 si4:.5 la4:2 | mi5:1.5 fa5:.5 sol5:1 mi5:1 | ré5:1 si4:1 do5:1 la4:1
      | mi5:1.5 fa5:.5 mi5:1 si4:1 | sol5:1.5 mi5:.5 do5:2 | ré5:.5 fa5:.5 la5:1 sol5:.5 fa5:.5 ré5:1 | fa5:1 mi5:.5 do5:.5 la4:2
      | la5:2 mi5:1 do5:1 | la5:1.5 sol5:.5 fa5:2 | sol5:2 mi5:1 sol5:1 | si5:1.5 la5:.5 sol5:2
      | do6:2 si5:1 la5:1 | la5:1.5 sol5:.5 fa5:1 do5:1 | ré5:1 fa5:1 la5:1 ré6:1 | si5:3 -:1`,
    pistes: [
      plaque('guitare', 1, .6, 40, [[0, 3.6]]), basse('basseElec', 1, .7, 28, [['f', 0, 2], ['f', 2, 1.8]]), perc('tom', 1, .3, 'x.........o...o.'),
      chant('guitareSolo', 2, .6), perc('kick', 2, .6, 'x.....x...x.....'), perc('caisse', 2, .55, '........x.......'),
      basse('guitareEtouffee', 3, .6, 40, [['f', 0, .25], ['f', .5, .25], ['f', .75, .25], ['f', 1.5, .25], ['f', 2, .25], ['f', 2.5, .25], ['f', 2.75, .25], ['f', 3.5, .25]]),
        perc('charley', 3, .35, 'x...x...x...x...'),
      perc('ride', 4, .25, 'x...x...x...x.x.'), chant('guitareSolo', 4, .4, { tierce: true }), nappe('choeurO', 4, .35, 57), perc('crash', 4, .35, 'x...............',
        { toutes: 4 }),
    ],
    combat: {
      tempo: 144,
      accords: 'Mi:5 | Mi:5 | Fa:5 | Mi:5 | Mi:5 | Sol:5 | Fa:5 | Mi:5',
      chant: `mi5:.5 si4:.5 mi5:.5 fa5:.5 mi5:.5 ré5:.5 si4:1 | mi5:.5 si4:.5 mi5:.5 fa5:.5 sol5:1 mi5:1 | la5:.5 sol5:.5 fa5:.5 do5:.5 fa5:1 la5:1 | sol5:.5 fa5:.5 mi5:3
        | si5:1 sol5:.5 mi5:.5 si5:1 sol5:1 | ré6:1 si5:.5 sol5:.5 ré6:1 si5:1 | do6:.5 la5:.5 fa5:.5 la5:.5 do6:.5 si5:.5 la5:.5 fa5:.5 | mi5:3 -:1`,
      pistes: [
        basse('guitareEtouffee', 1, .7, 40, [['f', 0, .25], ['f', .25, .25], ['f', .5, .25], ['f', 1, .25], ['f', 1.25, .25], ['f', 1.5, .25], ['f', 2, .25], ['f', 2.25, .25],
          ['f', 2.5, .25], ['f', 3, .25]]),
        plaque('guitare', 1, .55, 40, [[0, .4], [3.25, .7]]), basse('basseElec', 1, .7, 28, [['f', 0, .5], ['f', .5, .5], ['f', 1, .5], ['f', 1.5, .5], ['f', 2, .5],
          ['f', 2.5, .5], ['o', 3, .5], ['f', 3.5, .5]]),
        chant('guitareSolo', 1, .6), perc('kick', 1, .6, 'xxx.xxx.xxx.x.xx'), perc('caisse', 1, .6, '....x.......x...'), perc('ride', 1, .25, 'x.x.x.x.x.x.x.x.'),
        perc('crash', 1, .4, 'x...............', { toutes: 4 }), chant('guitareSolo', 4, .4, { tierce: true }), nappe('choeurA', 4, .3, 57),
      ],
    },
    boss: {
      solo: 'guitareSolo', tempo: 140,
      accords: 'Mi:5 | Fa:5 | Mi:5 | Ré:5 | Do:5 | Ré:5 | Fa:5 | Mi:5',
      chant: `mi5:.75 mi5:.75 fa5:.5 mi5:1 si5:1 | la5:.75 la5:.75 sol5:.5 fa5:2 | mi5:.75 mi5:.75 fa5:.5 sol5:1 si5:1 | la5:.75 la5:.75 sol5:.5 ré5:2
        | mi5:.5 sol5:.5 do6:1 sol5:.5 mi5:.5 sol5:1 | fa5:.5 la5:.5 ré6:1 la5:.5 fa5:.5 la5:1 | do6:.5 la5:.5 fa5:.5 la5:.5 do6:.5 ré6:.5 do6:.5 la5:.5 | si5:3 -:1`,
    },
  },

  nereide: {
    gamme: 'fa sol la si do ré mi', tempo: 72, temps: 3, vent: { f: 190, q: 1.1, v: .7, grave: .35 }, muette: ['cloche', 'la5', 'mi5'],
    accords: `Fa:maj7 | Sol:6 | Mi:m7 | La:m7 | Fa:maj7 | Sol:6 | La:m9 | La:m9
      | Ré:m9 | Mi:m7 | Fa:maj7 | Sol:6 | Do:maj7 | Fa:maj7 | Ré:m7 | Sol:sus4`,
    chant: `la5:2 sol5:1 | mi5:3 | sol5:2 ré5:1 | mi5:3 | do5:1 mi5:1 la5:1 | si5:2 sol5:1 | do6:1 si5:1 mi5:1 | la5:3
      | fa5:1 la5:1 mi6:1 | ré6:2 si5:1 | do6:1 la5:1 mi5:1 | sol5:2 ré5:1 | mi5:1 sol5:1 si5:1 | la5:2 do5:1 | ré5:1 fa5:1 la5:1 | sol5:3`,
    pistes: [
      nappe('abysse', 1, .6, 53), basse('piano', 1, .4, 36, [['f', 0, 3]]),
      chant('piano', 2, .75), arpege('piano', 3, .26, 53, [0, 1, 2, 3, 2, 1], .5), nappe('choeurO', 3, .28, 60),
      contre('ondine', 4, .5), chant('cloche', 4, .16, { octave: 1, long: 2 }), arpege('harpe', 4, .22, 72, [0, 2, 4, 5, 3, 1], .5), basse('violoncelle', 4, .3, 36, [['f', 0, 3]]),
    ],
    combat: {
      tempo: 116, temps: 4,
      accords: 'La:m9 | Fa:maj7 | Do:maj7 | Sol:6 | Ré:m7 | La:m7 | Fa:maj7 | Mi:m7',
      chant: `mi5:.5 la5:.5 si5:.5 do6:.5 si5:1 mi5:1 | do5:.5 fa5:.5 sol5:.5 la5:.5 mi5:2 | sol4:.5 mi5:.5 sol5:.5 si5:.5 sol5:1 mi5:1 | ré5:1.5 si4:.5 sol5:2
        | la5:.5 fa5:.5 ré5:.5 fa5:.5 do6:1 la5:1 | mi5:1.5 sol5:.5 la5:2 | la5:.5 sol5:.5 mi5:.5 do5:.5 la5:1 do6:1 | si5:3 -:1`,
      pistes: [
        chant('piano', 1, .8), chant('piano', 1, .4, { octave: -1 }), arpege('piano', 1, .3, 53, [0, 2, 1, 3, 2, 4, 3, 2, 0, 2, 1, 3, 2, 4, 3, 2], .25), basse('piano', 1, .6, 29,
          [['f', 0, 1.5], ['f', 1.5, .5], ['q', 2, 2]]),
        nappe('cordes', 1, .3, 55), perc('grosse', 1, .55, 'x.....o.x.......'), perc('balai', 1, .3, '....x.......x..o'), perc('charley', 1, .16, 'x.x.x.x.x.x.x.x.'),
        nappe('choeurO', 4, .35, 60), chant('cloche', 4, .2, { octave: 1, long: 1 }),
      ],
    },
    boss: {
      solo: 'piano', tempo: 114, temps: 4, permis: 'sol#',
      accords: 'La:m9 | Mi:m7 | Fa:maj7 | Do:maj7 | Ré:m9 | La:m7 | Fa:maj7 | Mi',
      chant: `do6:1.5 si5:.5 la5:.5 mi5:.5 do5:1 | si5:1.5 sol5:.5 mi5:2 | la5:1.5 sol5:.5 mi5:.5 do5:.5 la4:1 | sol5:1.5 mi5:.5 si4:2
        | fa5:.5 la5:.5 mi6:1.5 ré6:.5 la5:1 | do6:.5 si5:.5 la5:.5 sol5:.5 mi5:2 | la5:.5 do6:.5 mi5:.5 la5:.5 do5:.5 mi5:.5 la4:1 | si4:1 mi5:1 sol#5:1 -:1`,
    },
  },

  solmara: {
    gamme: 'mi fa sol# la si do ré', permis: 'sol', tempo: 90, temps: 4, vent: { f: 1500, q: .6, v: .14, grave: .1 }, muette: ['ney', 'mi5', 'si4'],
    accords: `Mi:5 | Mi | Fa | Mi | La:m | Fa | Ré:m | Mi
      | La:m | Mi | Fa | Do | Ré:m | La:m | Fa | Mi`,
    chant: `mi4:1 fa4:.5 sol#4:.5 la4:1 sol#4:.5 fa4:.5 | sol#4:.5 fa4:.5 mi4:3 | la4:1 si4:.5 do5:.5 si4:.5 la4:.5 fa4:1 | sol#4:.25 la4:.25 sol#4:.5 fa4:.5 sol#4:.5 mi4:2
      | mi5:1.5 ré5:.5 do5:.5 si4:.5 la4:1 | do5:1 la4:.5 do5:.5 fa5:2 | fa5:.5 mi5:.5 ré5:.5 do5:.5 si4:.5 do5:.5 ré5:1 | si4:.5 la4:.5 sol#4:.5 fa4:.5 mi4:2
      | la4:.5 do5:.5 mi5:2 fa5:.5 mi5:.5 | ré5:.5 do5:.5 si4:1 sol#4:2 | la4:.5 do5:.5 fa5:2 mi5:.5 ré5:.5 | mi5:1.5 ré5:.5 do5:2
      | ré5:.5 mi5:.5 fa5:1 la5:1 fa5:1 | mi5:1 do5:.5 mi5:.5 la4:2 | do5:.5 si4:.5 la4:.5 do5:.5 fa4:1 la4:1 | sol#4:.5 la4:.25 sol#4:.25 fa4:.5 sol#4:.5 mi4:2`,
    pistes: [
      { type: 'bourdon', inst: 'bourdon', couche: 1, v: .5, notes: [40, 47] }, basse('oud', 1, .5, 40, [['f', 0, 1], ['q', 1.5, .5], ['f', 2.5, 1]]),
      chant('oud', 2, .85, { partie: 0 }), chant('ney', 2, .7, { partie: 1 }), perc('doum', 2, .6, 'x.......x.......'), perc('tek', 2, .4, '..x...x.....x...'),
      perc('ka', 3, .4, '....o....oo...oo'), perc('tambourin', 3, .3, '..x...x.....x.x.'), arpege('oud', 3, .42, 52, [0, 1, 2, 1, 3, 2, 1, 2], .5),
      chant('violon', 4, .4, { octave: 0, partie: 0 }), chant('oud', 4, .5, { partie: 1 }), nappe('cordes', 4, .25, 55),
    ],
    combat: {
      tempo: 132,
      accords: 'Mi:5 | Fa | Mi | Fa | La:m | Ré:m | Fa | Mi',
      chant: `mi5:.5 mi5:.25 fa5:.25 sol#5:.5 fa5:.5 mi5:1 si4:1 | do5:.5 la4:.5 do5:.5 fa5:.5 la5:1 fa5:1 | mi5:.5 mi5:.25 fa5:.25 sol#5:.5 la5:.5 si5:1 sol#5:1
        | la5:.5 fa5:.5 do5:.5 fa5:.5 la5:2
        | do6:.5 si5:.5 la5:.5 mi5:.5 la5:1 do6:1 | la5:.5 fa5:.5 ré5:.5 fa5:.5 la5:2 | do6:.5 la5:.5 fa5:.5 la5:.5 fa5:.5 do5:.5 la4:1 | si4:.5 ré5:.5 mi5:2 -:1`,
      pistes: [
        chant('oud', 1, .85), chant('violon', 1, .55), chant('ney', 4, .4), basse('oud', 1, .6, 40, [['f', 0, .5], ['f', .75, .25], ['q', 1.5, .5], ['f', 2, .5],
          ['f', 2.75, .25], ['q', 3.5, .5]]),
        { type: 'bourdon', inst: 'bourdon', couche: 1, v: .4, notes: [40, 47] }, perc('doum', 1, .7, 'x.....x.x.......'), perc('tek', 1, .45, '..x.x.....x.x.x.'), perc('ka', 1,
          .3, '.o.o.o.o.o.o.ooo'),
        perc('tambourin', 1, .3, '....x.......x...'), plaque('spiccato', 1, .4, 55, [[0, .4], [1.5, .4]]), nappe('cordes', 4, .3, 55),
      ],
    },
    boss: {
      solo: 'oud', tempo: 128,
      accords: 'Mi:5 | Ré:m | Fa | Mi | La:m | Fa | Ré:m | Mi',
      chant: `si4:1 do5:.25 si4:.25 la4:.5 sol#4:.5 la4:.5 si4:1 | ré5:1 mi5:.25 ré5:.25 do5:.5 la4:2 | do5:1 ré5:.25 do5:.25 si4:.5 la4:.5 fa4:.5 la4:1 | sol#4:.5 si4:.5 mi5:3
        | mi5:1 fa5:.25 mi5:.25 ré5:.5 do5:1 la4:1 | fa5:1 la5:.5 fa5:.5 do5:2 | fa5:.5 mi5:.5 ré5:.5 do5:.5 si4:.5 la4:.5 ré5:1 | si4:.5 la4:.5 sol#4:.5 fa4:.5 mi4:1 -:1`,
    },
  },

  neonys: {
    gamme: 'la si do ré mi fa sol', tempo: 122, temps: 4, vent: { f: 3200, q: 4, v: .12, grave: .45 }, muette: ['lame', 'mi5', 'la5'],
    accords: `La:m7 | Fa:maj7 | Do | Sol | La:m7 | Fa | Do | Sol
      | Fa:maj7 | Sol:6 | La:m7 | Mi:m7 | Fa:maj7 | Sol | La:m7 | La:m7`,
    chant: `mi5:.75 mi5:.75 ré5:.5 mi5:1 la5:1 | sol5:.75 mi5:.75 do5:.5 la4:2 | mi5:.75 mi5:.75 ré5:.5 mi5:1 sol5:1 | ré5:.75 si4:.75 ré5:.5 sol4:2
      | mi5:.75 mi5:.75 ré5:.5 mi5:1 do6:1 | la5:.75 sol5:.75 mi5:.5 fa5:2 | sol5:.75 mi5:.75 sol5:.5 do6:1 si5:1 | si5:.75 ré6:.75 si5:.5 sol5:2
      | la5:3 do6:1 | si5:3 sol5:1 | do6:2 si5:1 la5:1 | sol5:3 mi5:1 | la5:3 do6:1 | ré6:2 si5:1 ré6:1 | mi6:.75 ré6:.75 do6:.5 la5:2 | la5:3 -:1`,
    pistes: [
      nappe('neon', 1, .5, 57), basse('basseSynthe', 1, .7, 33, [['f', .5, .4], ['f', 1.5, .4], ['f', 2.5, .4], ['f', 3.5, .4]]), perc('kickElec', 1, .5, 'x...x...x...x...'),
      chant('laser', 2, .5), perc('charley', 2, .28, '..x...x...x...x.'),
      arpege('lame', 3, .32, 69, [0, 2, 1, 3, 2, 4, 3, 5, 4, 3, 2, 4, 1, 3, 2, 1], .25), perc('clap', 3, .45, '....x.......x...'),
      chant('neon', 4, .4, { octave: -1 }), perc('charley', 4, .14, 'xoooxoooxoooxooo'), arpege('lame', 4, .2, 81, [3, 0, 2], .75), perc('crash', 4, .25, 'x...............',
        { toutes: 8 }),
    ],
    combat: {
      tempo: 140,
      accords: 'La:m | La:m | Fa | Sol | La:m | Do | Ré:m | Mi:m',
      chant: `la5:.25 la5:.25 -:.25 la5:.25 sol5:.5 la5:.5 do6:.5 la5:.5 mi5:1 | la5:.25 la5:.25 -:.25 la5:.25 sol5:.5 mi5:.5 ré5:.5 do5:.5 la4:1
        | la4:.75 do5:.75 fa5:.5 la5:.75 sol5:.75 fa5:.5 | sol5:.75 ré5:.75 sol5:.5 si5:2
        | la5:.25 la5:.25 -:.25 la5:.25 sol5:.5 la5:.5 do6:.5 la5:.5 mi5:1 | sol5:.75 mi5:.75 sol5:.5 do6:2 | la5:.75 fa5:.75 ré5:.5 la5:.75 do6:.75 la5:.5 | si5:3 -:1`,
      pistes: [
        perc('kickElec', 1, .6, 'x...x...x...x..o'), perc('clap', 1, .45, '....x.......x...'), perc('charley', 1, .26, '..x...x...x...x.'), nappe('neon', 1, .4, 57),
          chant('laser', 1, .5),
        basse('basseSynthe', 1, .75, 33, [['f', 0, .2], ['f', .5, .2], ['f', .75, .2], ['o', 1.25, .2], ['f', 1.5, .2], ['f', 2, .2], ['f', 2.5, .2], ['f', 2.75, .2],
          ['o', 3.25, .2], ['f', 3.5, .2]]),
        arpege('lame', 1, .3, 69, [0, 1, 2, 3, 4, 3, 2, 1], .25), perc('charley', 4, .15, 'xoooxoooxoooxooo'), chant('laser', 4, .3, { octave: -1 }), perc('crash', 1, .3,
          'x...............', { toutes: 4 }),
      ],
    },
    boss: {
      solo: 'lame', tempo: 140,
      accords: 'La:m | La:m | Sol | Sol | Fa | Fa | Mi:m | Mi:m',
      chant: `la4:.5 mi5:.5 la5:.5 mi5:.5 la4:.5 mi5:.5 do6:.5 si5:.5 | la5:.75 mi5:.75 do5:.5 la4:2 | sol4:.5 ré5:.5 sol5:.5 ré5:.5 sol4:.5 ré5:.5 si5:.5 la5:.5
        | sol5:.75 ré5:.75 si4:.5 sol4:2
        | la4:.5 do5:.5 fa5:.5 do5:.5 la4:.5 fa5:.5 la5:.5 sol5:.5 | la5:.75 fa5:.75 do5:.5 la4:2 | mi5:.5 si4:.5 sol5:.5 mi5:.5 si5:.5 sol5:.5 mi5:.5 si5:.5
        | ré6:.75 si5:.75 sol5:.5 mi5:1 -:1`,
    },
  },

  noctaria: {
    gamme: 'ré mi fa sol la si do', permis: 'do#', tempo: 66, temps: 4, vent: { f: 380, q: 5, v: .55, grave: .3 }, muette: ['choeurO', 'ré4', 'la4'],
    accords: `Ré:m | Do | Ré:m | La:sus4 La | Ré:m | Fa | Do | La
      | Fa | Do | Sol | Ré:m | La:m | Sol | La | Ré:m`,
    chant: `ré5:2 mi5:1 fa5:1 | mi5:2 do5:2 | ré5:1 fa5:1 la5:2 | la5:1 sol5:1 mi5:2 | la5:2 si5:1 la5:1 | la5:1 sol5:1 fa5:2 | mi5:1 fa5:1 sol5:1 mi5:1 | mi5:2 do#5:2
      | fa5:1.5 sol5:.5 la5:2 | sol5:1.5 fa5:.5 mi5:2 | si5:1.5 la5:.5 sol5:1 ré5:1 | fa5:1 mi5:1 ré5:2 | la4:1 do5:1 mi5:2 | ré5:1 sol5:1 si5:2 | la5:1 sol5:1 mi5:1 do#5:1
        | ré5:4`,
    pistes: [
      nappe('orgue', 1, .4, 50), basse('orgue', 1, .45, 36, [['f', 0, 4]]),
      chant('choeurA', 2, .8), nappe('choeurO', 2, .3, 50), arpege('orgue', 3, .26, 62, [0, 1, 2, 3, 2, 1, 2, 1], .5), basse('glas', 3, .4, 50, [['f', 0, 4]], { toutes: 2 }),
      chant('choeurO', 4, .5, { octave: -1 }), contre('violon', 4, .35), basse('timbale', 4, .45, 36, [['f', 0, 1], ['f', 3.5, .5]]),
    ],
    combat: {
      tempo: 120,
      accords: 'Ré:m | Ré:m | Do | La | Fa | Sol | La | Ré:m',
      chant: `ré5:.5 ré5:.5 fa5:.5 ré5:.5 la5:1 fa5:1 | ré5:.5 ré5:.5 fa5:.5 sol5:.5 la5:2 | sol5:.5 mi5:.5 do5:.5 mi5:.5 sol5:1 do6:1 | la5:1 mi5:1 do#5:2
        | la5:.5 la5:.5 do6:.5 la5:.5 fa5:1 la5:1 | si5:.5 si5:.5 ré6:.5 si5:.5 sol5:1 si5:1 | do#6:.5 la5:.5 mi5:.5 la5:.5 do#5:1 mi5:1 | ré5:3 -:1`,
      pistes: [
        chant('choeurA', 1, .8), chant('choeurO', 1, .5, { octave: -1 }), arpege('orgue', 1, .3, 62, [0, 1, 2, 1, 3, 2, 1, 2], .25), basse('orgue', 1, .5, 36,
          [['f', 0, 2], ['q', 2, 1], ['f', 3, 1]]),
        basse('spiccato', 1, .6, 45, [['f', 0, .5], ['f', .5, .5], ['f', 1, .5], ['f', 1.5, .5], ['q', 2, .5], ['f', 2.5, .5], ['q', 3, .5], ['f', 3.5, .5]]), perc('grosse', 1,
          .6, 'x.....x.x...x.x.'),
        perc('caisse', 1, .28, '....x.o.....x.oo'), basse('glas', 1, .4, 50, [['f', 0, 4]], { toutes: 2 }), perc('crash', 1, .3, 'x...............', { toutes: 4 }),
          chant('violon', 4, .5),
      ],
    },
    boss: {
      solo: 'orgue', tempo: 118,
      accords: 'Ré:m | Sol | La | Ré:m | Fa | Do | La | Ré:m',
      chant: `ré5:1 la5:1 fa5:.5 mi5:.5 ré5:1 | si4:1 ré5:.5 sol5:.5 si5:2 | la5:1 do#6:1 la5:.5 sol5:.5 mi5:1 | fa5:1.5 mi5:.5 ré5:2
        | do6:1 la5:1 fa5:.5 la5:.5 do6:1 | do6:.5 si5:.5 sol5:1 mi5:2 | do#5:.5 mi5:.5 la5:1 sol5:.5 mi5:.5 do#5:1 | ré5:3 -:1`,
    },
  },
};

// Le Maestro du Silence : région « final » (ou « maestro »), qui réunit l'orchestre, le chœur, l'orgue et les guitares.
const PISTES_FINAL = [
  chant('choeurA', 1, .6), chant('violon', 1, .5), chant('cor', 1, .5, { octave: -1 }), arpege('spiccato', 1, .45, 57, [0, 2, 1, 2, 3, 2, 1, 2], .25), basse('spiccato', 1, .6,
    40, [['f', 0, .5], ['f', 1, .5], ['f', 1.5, .5], ['q', 2, .5], ['f', 3, .5], ['f', 3.5, .5]]),
  plaque('guitare', 1, .3, 40, [[0, 1.8], [2, 1.8]], { quinte: true }), basse('orgue', 1, .35, 36, [['f', 0, 4]]), perc('grosse', 1, .6, 'x.....x.x.....x.'), perc('caisse', 1,
    .4, '....x..o....x.oo'),
  perc('crash', 1, .35, 'x...............', { toutes: 4 }), basse('glas', 1, .3, 50, [['f', 0, 4]], { toutes: 4 }), nappe('cordes', 4, .3, 55),
];
const ACCORDS_FINAL = 'La:m | Fa | Do | Mi | La:m | Ré:m | Mi | La:m';
const CHANT_FINAL = `mi5:2 do5:1 la4:1 | la4:1 do5:1 fa5:2 | sol5:2 mi5:1 do5:1 | si4:1 mi5:1 sol#5:2 | la5:2 si5:1 do6:1 | la5:1 fa5:1 ré5:2 | mi5:1 sol#5:1 si5:1 ré6:1
        | do6:1 la5:2 -:1`;
REGIONS.final = {
  gamme: 'la si do ré mi fa sol', permis: 'sol#', tempo: 63, temps: 4, vent: { f: 140, q: 1, v: .4, grave: .3 }, muette: ['harpe', 'la4', 'mi5'], accords: ACCORDS_FINAL,
    chant: CHANT_FINAL,
  pistes: [nappe('choeurO', 1, .4, 53), basse('violoncelle', 1, .5, 36, [['f', 0, 4]]), chant('piano', 2, .7), arpege('harpe', 3, .3, 60, [0, 1, 2, 3, 4, 3, 2, 1], .5),
    nappe('cordes', 3, .35, 55), chant('choeurA', 4, .5)],
  combat: { tempo: 132, accords: ACCORDS_FINAL, chant: CHANT_FINAL, pistes: PISTES_FINAL },
  boss: { solo: 'piano', tempo: 132, accords: ACCORDS_FINAL, chant: CHANT_FINAL },
};
export const MODES = {
  titre: {
    gamme: 'do ré mi fa sol la si', tempo: 76, temps: 4,
    accords: `La:m7 | Fa:maj7 | Do | Sol | La:m7 | Fa:maj7 | Ré:m7 Sol | Do
      | Fa:maj7 | Sol | Mi:m7 | La:m | Ré:m7 | Fa:maj7 | Sol:sus4 Sol | Do`,
    chant: `mi5:2 sol5:1 la5:1 | la5:1.5 sol5:.5 mi5:2 | mi5:1 sol5:1 do6:2 | si5:1.5 la5:.5 sol5:2 | mi5:2 sol5:1 la5:1 | do6:1.5 si5:.5 la5:2 | fa5:1 la5:1 sol5:1 ré5:1
        | mi5:3 -:1
      | la5:1 si5:1 do6:2 | si5:1 la5:1 sol5:2 | sol5:1 la5:1 si5:2 | do6:1 si5:1 la5:2 | fa5:1 sol5:1 la5:1 do6:1 | do6:1.5 la5:.5 mi5:2 | sol5:2 si5:1 ré6:1 | do6:4`,
    pistes: [
      nappe('cordes', 1, .4, 55), basse('violoncelle', 1, .45, 36, [['f', 0, 4]]), arpege('harpe', 1, .42, 57, [0, 1, 2, 3, 4, 3, 2, 1], .5),
      chant('harpe', 1, .8, { partie: 0, octave: 0 }), chant('violon', 1, .55, { partie: 1 }), chant('flute', 1, .4, { partie: 0 }), nappe('choeurA', 1, .3, 60, { partie: 1 }),
        contre('cor', 1, .4, { partie: 1 }),
      chant('glock', 1, .2, { partie: 1, octave: 1, long: 1 }), basse('timbale', 1, .3, 36, [['f', 0, 1]], { partie: 1 }),
    ],
  },
  conservatoire: {
    gamme: 'do ré mi fa sol la si', tempo: 112, temps: 3,
    accords: `Do | La:m | Ré:m | Sol:7 | Mi:m | La:m | Ré:m7 | Sol:7
      | Do | Fa | Fa | Do | La:m | Ré:m | Sol:7 | Do`,
    chant: `mi5:1 sol5:1 mi5:1 | do5:2 la4:1 | ré5:1 fa5:1 ré5:1 | si4:3 | sol5:1 si5:1 sol5:1 | mi5:2 do5:1 | fa5:1 mi5:1 ré5:1 | sol5:3
      | mi5:1 sol5:1 do6:1 | la5:2 fa5:1 | la5:1 sol5:1 fa5:1 | mi5:3 | do5:1 mi5:1 la5:1 | fa5:2 ré5:1 | si4:1 ré5:1 fa5:1 | do5:3`,
    pistes: [
      basse('contrebasse', 1, .7, 36, [['f', 0, 1]]), plaque('piano', 1, .3, 57, [[1, .6], [2, .6]]), chant('clarinette', 1, .7, { partie: 0 }), chant('accordeon', 1, .5,
        { partie: 1 }),
      nappe('accordeon', 1, .16, 55), contre('violon', 1, .35, { partie: 1 }), chant('glock', 1, .16, { octave: 1, long: 2 }), perc('triangle', 1, .2, '....x...x...'),
        perc('balai', 1, .2, '....o...o...'),
    ],
  },
};
// Le duel laisse la place aux notes du joueur : la mélodie ne parle que deux mesures sur quatre, le reste respire.
const pistesDuel = solo => [
  chant(solo, 1, .6, { mesures: [0, 1], sur: 4 }), basse('violoncelle', 1, .4, 36, [['f', 0, 4]]), perc('grosse', 1, .45, 'x..o............'), nappe('choeurO', 1, .16, 53,
    { mesures: [2, 3], sur: 4 }), perc('charley', 1, .1, '....x...x...x...'),
];
const pistesSolo = solo => [
  chant(solo, 1, .85), basse('violoncelle', 1, .4, 36, [['f', 0, 4]]), nappe('cordes', 1, .16, 55, { mesures: [4, 5, 6, 7], sur: 8 }), perc('grosse', 1, .35, 'x...............'),
    perc('charley', 1, .1, '....x...x...x...'),
];

// ---------- Contre-chants des Échos ----------
// Chacun a sa place : la harpe répond en fin de mesure impaire, la flûte plane en haut, la guitare gronde, la cloche ouvre la mesure,
// le tambour porte, la contrebasse ancre, le violon tient la note qui donne sa couleur à l'accord.
export const ECHOS = { lyrea: 'harpe', sylpheo: 'flute', drakhor: 'guitareEtouffee', astreon: 'cloche', tambora: 'taiko', gravorn: 'contrebasse', violyn: 'violon' };
// hauteurs MIDI que chaque instrument peut jouer
export const PLAGES = {
  cordes: [48, 91], spiccato: [40, 79], violoncelle: [36, 60], violon: [55, 91], cor: [41, 79], cuivres: [45, 80], trompette: [54, 86], sax: [49, 86], clarinette: [50, 91],
    accordeon: [52, 91], flute: [59, 98],
  ney: [57, 89], choeurA: [50, 86], choeurO: [45, 81], orgue: [28, 91], abysse: [48, 84], ondine: [55, 86], neon: [45, 88], laser: [55, 91], basseSynthe: [28, 57], bourdon: [36,
    60], harpe: [36, 103], oud: [40, 84],
  guitare: [38, 64], guitareEtouffee: [38, 64], guitareSolo: [52, 91], guitareClaire: [40, 84], contrebasse: [28, 60], basseElec: [28, 55], piano: [24, 103], epiano: [40, 88],
    vibra: [53, 96], glock: [76, 110], lame: [57, 103], cloche: [60, 103], glas: [45, 67],
  timbale: [36, 57],
};
export const PERCUSSIONS = ['caisse', 'charley', 'ride', 'crash', 'balai', 'kick', 'kickElec', 'clap', 'grosse', 'tom', 'doum', 'tek', 'ka', 'tambourin', 'triangle', 'taiko'];
const FORCE = { x: 1, o: .55 };
const dansFenetre = (classe, bas) => bas + ((classe - bas) % 12 + 12) % 12;
// notes de l'accord en montant depuis `bas`
const echelle = (accord, bas, n) => { const s = []; for (let m = bas; s.length < n; m++) if (accord.classes.includes(m % 12)) s.push(m); return s; };
const accordA = (mesure, pos) => mesure.findLast(a => a.pos <= pos + 1e-6);
const voisine = (gamme, midi, sens) => { let m = midi + sens; while (!gamme.has(((m % 12) + 12) % 12)) m += sens; return m; };

function contreChant(id, accords, i, temps, precedente) {
  const mes = accords[i], a = mes[0], inst = ECHOS[id], fin = accordA(mes, temps - 1), s = [];
  const pose = (pos, duree, midi, v) => s.push({ pos, duree, midi, v, inst });
  if (id === 'lyrea' && i % 2) echelle(fin, 72, 5).slice(0, 4).forEach((m, k) => pose(temps - 2 + k * .5, .5, m, .34));
  if (id === 'astreon' && i % 2 === 0) { pose(0, 3, dansFenetre(a.classes[a.classes.length > 2 ? 1 : 0], 84), .24);
    pose(1, 2, dansFenetre(a.classes.at(a.classes.length > 2 ? 2 : 1), 84), .16); }
  if (id === 'gravorn') { pose(0, 1.5, dansFenetre(a.racine, 33), .5); pose(temps - 1, 1, dansFenetre((fin.racine + 7) % 12, 33), .34); }
  if (id === 'tambora') [[0, .5], [temps - 1.5, .28], [temps - 1, .38]].forEach(([p, v]) => pose(p, .5, 0, v));
  if (id === 'drakhor') [[0, .32], [.75, .22], [1.5, .3]].forEach(([p, v]) => pose(p, .4, dansFenetre(accordA(mes, p).racine, 40), v));
  if (id === 'violyn') mes.forEach(x => pose(x.pos, x.duree, dansFenetre(x.classes[Math.min(1, x.classes.length - 1)], 60), .3));
  if (id === 'sylpheo') { // conduite douce : la note de l'accord la plus proche de la précédente
    const choix = echelle(a, 72, 6).filter(m => m !== precedente.v && m <= 88), m = choix.reduce((x, y) => Math.abs(y - precedente.v) < Math.abs(x - precedente.v) ? y : x);
    precedente.v = m; pose(0, i % 2 ? temps : temps - 1, m, .34); if (i % 2 === 0) pose(temps - 1, 1,
      echelle(fin, 72, 6).filter(x => x !== m).reduce((x, y) => Math.abs(y - m) < Math.abs(x - m) ? y : x), .28);
  }
  return s;
}

// ---------- Compilation : une partition jouable, rangée temps par temps ----------
const cache = new Map();
export const connue = id => id === 'maestro' ? 'final' : REGIONS[id] ? id : null;
export function composer(region, mode = 'explore', phase = 1) {
  region = connue(region) || 'sylvaria'; const cle = MODES[mode] ? mode : `${region}/${mode}/${mode === 'boss' ? phase : 0}`;
  if (cache.has(cle)) return cache.get(cle);
  const R = REGIONS[region]; let p;
  if (MODES[mode]) p = MODES[mode];
  else if (mode === 'combat') p = { ...R, ...R.combat };
  else if (mode === 'boss') p = { ...R, ...R.boss, pistes: phase === 1 ? pistesSolo(R.boss.solo) : phase === 2 ? R.combat.pistes : pistesDuel(R.boss.solo),
    tempo: Math.round(R.boss.tempo * [.84, 1.1, .92][phase - 1]) };
  else p = R;
  const temps = p.temps, accords = lireAccords(p.accords, temps), chants = lireChant(p.chant), n = accords.length, gamme = new Set((p.gamme).split(' ').map(hauteur));
  const permises = new Set([...gamme, ...((R.permis || '') + ' ' + (p.permis || '')).split(' ').filter(Boolean).map(hauteur)]);
  if (chants.length !== n) throw new Error(`${cle} : ${chants.length} mesures de chant pour ${n} d'accords`);
  const parTemps = Array.from({ length: n * temps }, () => []);
  const poser = (i, e) => { const pos = i * temps + e.pos, b = Math.floor(pos + 1e-6); parTemps[b].push({ midi: 0, ...e, duree: Math.min(e.duree, n * temps - pos),
    pos: Math.max(0, pos - b) }); };
  for (const pi of p.pistes) for (let i = 0, contreAvant = 0; i < n; i++) {
    if (pi.partie !== undefined && Math.floor(i / (n / 2)) !== pi.partie) continue;
    if (pi.toutes && i % pi.toutes !== (pi.reste || 0)) continue;
    if (pi.mesures && !pi.mesures.includes(i % pi.sur)) continue;
    const mes = accords[i], dire = (pos, duree, midi, v = pi.v) => poser(i, { pos, duree, midi, v, inst: pi.inst, couche: pi.couche, role: pi.type });
    if (pi.type === 'nappe') for (const a of mes) { const cl = a.classes.length > 4 ? a.classes.slice(1) : a.classes; for (const c of new Set(cl)) dire(a.pos, a.duree,
      dansFenetre(c, pi.bas)); }
    if (pi.type === 'plaque') for (const [pos, d] of pi.motif) { const a = accordA(mes, pos),
      cl = pi.inst === 'guitare' ? [a.classes[0], (a.racine + 7) % 12] : a.classes.length > 3 ? a.classes.slice(1) : a.classes;
      if (pi.inst === 'guitare') { const r = dansFenetre(a.racine, pi.bas); [0, 7, 12].forEach(x => dire(pos, d, r + x)); } else for (const c of cl) dire(pos, d,
        dansFenetre(c, pi.bas)); }
    if (pi.type === 'arpege') for (let k = 0; k * pi.pas + (pi.decale || 0) < temps - 1e-6; k++) { const pos = k * pi.pas + (pi.decale || 0), d = pi.motif[k % pi.motif.length];
      dire(pos, pi.pas, echelle(accordA(mes, pos), pi.bas, d + 1)[d], pi.v * (k % 4 ? .8 : 1)); }
    if (pi.type === 'basse') for (const [deg, pos, d] of pi.motif) { if (pos >= temps) continue; const a = accordA(mes, pos), r = dansFenetre(a.racine, pi.bas);
      dire(pos, Math.min(d, temps - pos), r + { f: 0, q: 7, o: 12 }[deg]); }
    if (pi.type === 'marche') { const suivant = dansFenetre(accords[(i + 1) % n][0].racine, pi.bas);
      for (let k = 0; k < temps; k++) { const a = accordA(mes, k), r = dansFenetre(a.racine, pi.bas), e = echelle(a, r, 4), approche = voisine(permises, suivant, i % 2 ? 1 : -1);
        dire(k, 1, k === temps - 1 ? approche : a.pos === k ? r : [r, e[1], e[2]][k] ?? r, pi.v * (k % 2 ? .85 : 1)); } }
    if (pi.type === 'bourdon') for (const m of pi.notes) dire(0, temps, m);
    if (pi.type === 'chant') for (const x of chants[i].notes) if (!pi.long || x.duree >= pi.long) dire(x.pos, x.duree, pi.tierce ? voisine(gamme, voisine(gamme, x.midi, -1),
      -1) : x.midi + 12 * (pi.octave || 0), pi.v * (x.pos % 1 ? .88 : 1));
    if (pi.type === 'contre') for (const a of mes) { // tenue sous le chant, au plus près de la précédente
      const plafond = Math.min(...chants[i].notes.filter(x => x.pos < a.pos + a.duree && x.pos + x.duree > a.pos).map(x => x.midi), 84) - 3, choix = echelle(a, 55,
        8).filter(m => m <= plafond && m <= 76);
      const m = (choix.length ? choix : echelle(a, 55, 1)).reduce((x, y) => Math.abs(y - (contreAvant || 67)) < Math.abs(x - (contreAvant || 67)) ? y : x); contreAvant = m;
        dire(a.pos, a.duree, m); }
    if (pi.type === 'perc') [...pi.motif].forEach((c, k) => { if (FORCE[c] && k * .25 < temps) dire(k * .25, .25, 0, pi.v * FORCE[c]); });
  }
  for (const id of Object.keys(ECHOS)) { const avant = { v: 79 }; for (let i = 0; i < n; i++) contreChant(id, accords, i, temps, avant).forEach(e => poser(i,
    { ...e, echo: id, couche: 1, role: 'echo' })); }
  // région muette : une note seule, de loin en loin
  if (mode === 'explore' && p.muette) { const [inst, a, b] = p.muette; for (let i = 0; i < n; i += 4) poser(i, { pos: 1, duree: 3, midi: hauteur(i % 8 ? b : a), v: .3, inst,
    couche: 0, role: 'muette' }); }
  const s = { cle, tempo: p.tempo, temps, mesures: n, swing: p.swing || .5, gamme, permises, accords, chants, parTemps, vent: R.vent, region };
  cache.set(cle, s); return s;
}
