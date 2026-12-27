// Associer un rôle à un modèle. fichier : null = modèle provisoire.
// tourne : rotation en degrés pour que le modèle regarde vers l'avant (+Z).
// animations : nom dans le jeu -> nom dans le fichier. Une animation absente est remplacée par un mouvement simple.
const A = { repos: 'repos', marche: 'marche', attaque: 'attaque', touche: 'touche', vaincu: 'vaincu' };
export const MODELES = {
  lior: { fichier: new URL('../modeles/lior.glb', import.meta.url).href, hauteur: 2.75, tourne: 0, animations: A },
  feutre: { fichier: null, hauteur: 2.75, tourne: 0, animations: A },
  cloche: { fichier: null, hauteur: 2.6, tourne: 0, animations: A },
  tacet: { fichier: null, hauteur: 4.3, tourne: 0, animations: A },
  anche: { fichier: null, hauteur: 2.7, tourne: 0, animations: A },
  fermata: { fichier: null, hauteur: 4.4, tourne: 0, animations: A },
  soupir: { fichier: null, hauteur: 2.6, tourne: 0, animations: A },
  silence: { fichier: null, hauteur: 4.4, tourne: 0, animations: A },
  aria: { fichier: null, hauteur: 2.3, tourne: 0, animations: A },
  familier: { fichier: null, hauteur: 1.2, tourne: 0, animations: A },
};
