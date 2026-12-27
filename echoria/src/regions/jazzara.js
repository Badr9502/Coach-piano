// Jazzara, la ville qui ne dort jamais : rue pavée en pente, immeubles bombés, réverbères-trompettes, linge en portée,
// rivière et saxophone-gratte-ciel dont le pavillon souffle des volutes dorées.
import { feuillage, vivant } from '../decor.js';
import {
  Ville, Bati, Seau, boite, cyl, boule, tour, tuyau, poser, forme, arc, neon, mot, longueur, DESSINS, nuance, varie, enrichir, V, al, C, mixe, lisse, T, U,
} from './ville.js';
const { sin, cos, PI, max, min, pow, abs, floor, hypot } = Math;
const niveau = z => .75 * (lisse(16.5, 9.2, z) + lisse(-4.7, -7.3, z) + lisse(-20.7, -23.3, z) + lisse(-36.7, -39.3, z)); // paliers plats reliés par des pentes
const chemin = z => 2.2 * sin((-z - 6) * PI / 16) * lisse(17, 8, z) * lisse(-46, -35, z);
const LIEUX = { depart: [0, 14], zones: [[-2.2, 2], [2.2, -14], [-2.2, -30]], echo: [8.6, -7.5], enigme: [-8.6, -23.5], instrument: [8.6, -39.5], pnj: [[-7.5, 11], [9.8,
  -22.4]], boss: [0, -48] };
const MURS = [0xb8573f, 0xdca05a, 0x3f8088, 0x84528a, 0xe8c9a0, 0x5067ad, 0xa04154, 0x5f8f70], LAITON = 0xe2a84a, OMBRE = 0x3b2b4a, BOIS = 0x7a4a38, CREME = 0xf3dfbd;
const OR0 = 0xff9d36, OR1 = 0xffdc8c, NEONS = [0xff4f7d, 0x35e0d2, 0xffc23d, 0x7f8bff, 0xff7a3c, 0xc86bff];
const choix = L => L[floor(al(0, L.length - .001))];

class Jazzara extends Ville {
  constructor(scene, o) {
    super(scene, { nom: 'Jazzara', niveau, graine: 23, ...o });
    this.tissus = new Seau; this.arbres = []; this.sources = [];
    this.#sol(); this.#rues(); this.#lointain(); this.#riviere(); this.#saxophone(); this.#mobilier(); this.#fils(); this.#ciel();
    const mt = vivant(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: .9 }), { vent: .05 }), t = new T.Mesh(this.tissus.geo(), mt);
      t.castShadow = true; t.frustumCulled = false; this.g.add(t);
    this.coule(); this.g.add(feuillage(this.arbres, 120 * this.dense, [0x2f7a6e, 0x5f9a4c, 0xe0a542, 0xd9683f]));
    this.lampe(-6, 5.2, 4, 0xffb45e, 46); this.lampe(7, 6, -14, 0xff9a62, 46); this.lampe(-7, 6.6, -29, 0xffb45e, 46); this.lampe(6.5, 7.5, -46, 0xffc070, 60, 20);
      this.lampe(-6, 5, 15, 0xff8a7a, 30, 13);
    this.fumees(this.sources); this.papillons(130, [0xffc765, 0xff8f5e, 0x7fe6e0, 0xffa0c8]);
    this.passants([[-12.3, 16, -12.3, -6, .8], [12.4, 10, 12.4, -18, .7], [-12.4, -10, -12.4, -34, .65], [12.5, -26, 12.5, -52, .75], [-12.6, -40, -12.6, -56, .5], [-1.6,
      -62, -1.4, -84, .7, this.yPont], [1.5, -84, 1.7, -62, .6, this.yPont],
      [13, 22, -13, 23, .6], [12.9, -4, 12.9, 8, .5]], [0x3f7f8c, 0xb84a4a, 0xe0a848, 0x6a4c94, 0x4f7a56, 0xd87f5a]);
  }
  sol(x, z) { return niveau(z) + .16 * lisse(10.35, 10.6, abs(x)) * lisse(-59.2, -58, z); }
  yPont = (x, z) => niveau(-59) + .1 + 2.3 * sin(PI * max(0, min(1, (-59.5 - z) / 27)));
  #ciel() { this.cumulus([[-.62, 26, 15, 135], [.52, 34, 18, 138], [.95, 20, 13, 130], [-1.15, 34, 19, 138], [-.2, 17, 9, 140], [1.7, 28, 17, 135], [-2, 26, 17, 135], [2.7,
    30, 20, 135]]); }
  // ---------- pavés, chemin aux cinq filets de laiton, flaques ----------
  #sol() {
    this.terrain({ cle: 'jazz', sol: this.sol, z0: -60, z1: 52, peinture: `
      float ch=2.2*sin((-vQ.z-6.)*.19635)*(1.-smoothstep(8.,17.,vQ.z))*smoothstep(-46.,-35.,vQ.z),d=vQ.x-ch,fw=fwidth(vQ.x)+fwidth(vQ.z);
      vec2 p=vec2(vQ.x+sin(vQ.z*.7)*.12,vQ.z)/vec2(.62,.46);p.x+=.5*mod(floor(p.y),2.);vec2 ip=floor(p),fp=abs(fract(p)-.5);
      float joint=smoothstep(.40,.47,max(fp.x*.98,fp.y))*(1.-smoothstep(.08,.3,fw)),gr=hv(ip);
      vec3 pave=mix(vec3(.15,.12,.21),vec3(.27,.20,.29),gr*(1.-smoothstep(.1,.5,fw))+.5*smoothstep(.1,.5,fw));
        pave=mix(pave,vec3(.29,.30,.46),smoothstep(.45,.75,nv(vQ.xz*.22+3.))*.6);
      float large=1.95+.2*nv(vec2(vQ.z*.8,2.)),che=1.-smoothstep(large-.1,large+.1,abs(d));vec3 cl=mix(vec3(.37,.23,.22),vec3(.52,.33,.27),gr);pave=mix(pave,cl,che);
      col=pave*(1.-.34*joint)*(.86+.26*nv(vQ.xz*.6));
      float li=abs(d+.0)<1.35?abs(fract(d/.6+.5)-.5)*.6:9.;float fil=(1.-smoothstep(.03,.03+fw*.7,li))*che*step(abs(d),1.35);
      vec2 nq=vec2(d,fract(vQ.z/2.4)*2.4-1.2);float rg=floor(vQ.z/2.4);nq.x-=(floor(hv(vec2(rg,4.))*5.)-2.)*.6;nq.x+=nq.y*.35;
        float tete=1.-smoothstep(.17,.17+fw,length(nq*vec2(1.35,1.)));
      fil=max(fil,tete*che);col=mix(col,vec3(.93,.62,.24),fil);lu+=vec3(1.,.62,.22)*fil*(.10+.8*pow(.5+.5*sin(uT*1.6+vQ.z*.5),6.))*uNt;
      float tr=smoothstep(10.35,10.5,abs(vQ.x));vec2 dl=abs(fract(vQ.xz/vec2(1.7,1.7))-.5);
        col=mix(col,mix(vec3(.31,.23,.33),vec3(.41,.31,.38),hv(floor(vQ.xz/1.7)))*(1.-.3*smoothstep(.47,.49,max(dl.x,dl.y))),tr);
        col*=1.-.45*(1.-smoothstep(.0,.16,abs(abs(vQ.x)-10.42)));
      float eau=nv(vQ.xz*vec2(.30,.42)+11.)*.75+nv(vQ.xz*1.1)*.25;fl=smoothstep(.635,.685,eau)*(1.-tr)*(1.-.0*che);col*=1.-.25*smoothstep(.56,.65,eau)*(1.-tr);` });
  }
  // ---------- fenêtre dorée avec cadre, croisillons, appui, volets ou jardinière ----------
  #fenetre(b, f, a, y, w, h, { arche = false, volet = 0, fleurs = 0, cadre = CREME, ferme = false } = {}) {
    const ph = al(), c = nuance(al() < .8 ? OR0 : 0xff7f5a, OR1, -h / 2, h / 2), y0 = y - h / 2;
    const bord = arche ? [[-w / 2, 0], [w / 2, 0], ...arc(w / 2, 0, PI, 8, 0, h - w / 2)] : [[-w / 2, 0], [w / 2, 0], [w / 2, h], [-w / 2, h]];
    b.colle(forme(bord.map(([x, v]) => [x * 1.22, v * 1.07 - .06]), .1), f, a, y0, -.04, C(cadre));
      b.colle(forme(bord, 0), f, a, y0, .075, (x, v) => c(x, v - h / 2), { lum: [ph, 1, 0] });
    b.colle(boite(.05, h * .96, .05), f, a, y, .1, C(cadre)); b.colle(boite(w, .05, .05), f, a, y + h * .12, .1, C(cadre));
      b.colle(boite(w * 1.4, .12, .3), f, a, y0 - .1, .1, C(cadre).multiplyScalar(.9));
    if (volet) for (const s of [-1, 1]) { b.colle(boite(w * .46, h, .07), f, a + s * w * .84, y, .06, C(volet)); for (let k = 0; k < 2;
      k++) b.colle(boite(w * .32, h * .36, .04), f, a + s * w * .84, y - h * .22 + k * h * .44, .11, C(volet).multiplyScalar(.7)); }
    if (fleurs) { b.colle(boite(w * 1.2, .26, .3), f, a, y0 + .08, .26, C(BOIS)); for (let k = 0; k < 7;
      k++) { b.colle(boule(al(.1, .16), 7, 5), f, a + (k / 6 - .5) * w * 1.1, y0 + al(.24, .34), .28 + al(-.08, .08), k % 2 ? C(fleurs) : C(0x5a9a56)); } }
    if (!ferme && al() < .22) b.colle(boite(w * .3, h * .5, .02), f, a - w * .3, y + h * .2, .085, C(choix([0xb5475a, 0x3e7a88, 0x7a5a9a])));
  }
  // rez-de-chaussée habité : vitrine, porte, store rayé, enseigne peinte
  #boutique(b, f, L, coul, { store = 0xd8574a, enseigne = 'croche', club = false } = {}) {
    const boise = C(coul), w = L * .5, x0 = -L * .16; b.colle(boite(L * .94, 3.5, .22, 6, 1, 1), f, 0, 1.75, .04, (x,
      y) => boise.clone().multiplyScalar(.72 + .16 * (y + 1.75) / 1.75));
    b.colle(boite(w + .3, 2.1, .12), f, x0, 1.95, .16, C(CREME)); b.colle(boite(w, 1.85, .05, 1, 3, 1), f, x0, 1.95, .22, nuance(0xffb65c, 0xd9702c, -.7, .9), { lum: [al(),
      0, 0] }); for (const k of [-.25, .25]) b.colle(boite(.07, 1.9, .06), f, x0 + k * w, 1.95, .26, C(CREME));
    b.colle(boite(w, .06, .1), f, x0, 2.02, .27, C(BOIS)); for (let k = 0; k < 9;
      k++) { const a = x0 + (k % 5 / 4 - .5) * w * .82 + (k > 4 ? w * .1 : 0), bas = k > 4 ? 2.05 : 1.03, c = C(choix([0x6a3040, 0x8a4230, 0x34405a, 0x3a5a58])),
      q = floor(al(0, 3)); // violons, bouteilles et disques en contre-jour
      if (q === 0) { const S = []; for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * PI;
        S.push([sin(t) * (.17 + .045 * cos(2 * t) - .03 * cos(t)), .24 - cos(t) * .24]); } b.colle(forme(S, .05), f, a, bas, .25, c);
        b.colle(boite(.05, .34, .05), f, a, bas + .6, .27, c); } else if (q === 1) b.colle(tour([[.12, 0], [.12, .38], [.04, .52], [.04, .74], [0, .74]], 8), f, a, bas,
        .29, c); else b.colle(poser(cyl(.27, .27, .04, 16), [0, 0, 0], [PI / 2, 0, 0]), f, a, bas + .3, .27, c); } // objets en contre-jour
    const xp = L * .3; b.colle(boite(1.35, 2.75, .14), f, xp, 1.4, .16, C(CREME)); b.colle(boite(1.1, 2.55, .1), f, xp, 1.32, .22, C(club ? 0x8c2f45 : store));
      b.colle(forme([[-.36, 0], [.36, 0], ...arc(.36, 0, PI, 8, 0, .8)], 0), f, xp, 1.3, .3, nuance(OR0, OR1, 0, 1.1), { lum: [al(), 0, 0] });
      b.colle(boule(.07, 8, 6), f, xp + .4, 1.2, .32, C(LAITON)); b.colle(boite(1.7, .16, .7), f, xp, .08, .35, C(0xb9a4a8));
    if (club) { // marquise à ampoules
      b.colle(boite(L * .72, .5, 1.9), f, 0, 3.75, 1, (x, y) => C(0x8c2f45).multiplyScalar(y > .2 ? 1.2 : .9)); for (let k = 0; k < 15;
        k++) b.colle(boule(.095, 7, 5), f, (k / 14 - .5) * L * .7, 3.75, 2.0, C(0xffd27a), { lum: [k / 5, 3, 0], plat: true });
      const nom = mot('SWING'), e = .62; for (const g of neon(nom, .06, 1)) { g.scale(e, e, 1); g.translate(-longueur('SWING') * e / 2, 0, 0);
        b.colle(g, f, 0, 4.12, 1.7, C(0xff5a82), { lum: [al(), 2, 0], plat: true }); }
    } else { const n = 9, W = w + .9, p = 1.25; for (let k = 0; k < n; k++) { const g = boite(W / n, .06, p, 1, 1, 3), q = g.attributes.position; for (let i = 0;
      i < q.count; i++) { const u = q.getZ(i) / p + .5; q.setY(i, q.getY(i) - u * .62 - u * u * .12);
      } b.colle(g, f, x0 + (k + .5) / n * W - W / 2, 3.42, p / 2 + .15, C(k % 2 ? 0xfff0d8 : store), { plat: true });
      b.colle(poser(cyl(W / n / 2, W / n / 2, .05, 10), [0, 0, 0], [PI / 2, 0, 0]), f, x0 + (k + .5) / n * W - W / 2, 2.66, p + .15, C(k % 2 ? 0xfff0d8 : store),
      { plat: true }); } }
    b.colle(boite(L * .94, .24, .5), f, 0, 3.62, .12, C(CREME).multiplyScalar(.95));
    if (enseigne) { const q = 1.05, c = C(choix(NEONS)), a = L * .44; b.colle(boite(.07, .07, 1.5), f, a, 5.2, .75, C(OMBRE));
      b.colle(poser(cyl(.72, .72, .12, 20), [0, 0, 0], [PI / 2, 0, PI / 2], 1), f, a, 4.4, .95, C(0x3a2f58), { plat: true, r: [0, PI / 2, 0] });
      // lisible depuis la rue des deux côtés
      for (const s of [-1, 1]) for (const g of neon(DESSINS[enseigne], .05, q)) { g.translate(-q / 2, -q / 2, 0);
        b.colle(g, f, a - s * .1, 4.4, .95, c, { lum: [al(), 2, 0], r: [0, s * PI / 2, 0], plat: true }); } this.neonsFaits = (this.neonsFaits || 0) + 1; }
  }
  // escalier de secours : cinq barreaux font la portée, des boules de laiton font les notes
  #secours(b, f, a, etages, y0, pas) {
    const w = 3.3, d = 1.0, fer = C(0x35304a), or = C(LAITON); for (let e = 0; e < etages; e++) {
      const y = y0 + e * pas; b.colle(boite(w, .09, d), f, a, y, d / 2 + .1, fer, { plat: true }); for (let k = 0; k < 5;
        k++) { b.colle(boite(w, .035, .035), f, a, y + .22 + k * .2, d + .08, fer, { plat: true });
        for (const s of [-1, 1]) b.colle(boite(.035, .035, d), f, a + s * w / 2, y + .22 + k * .2, d / 2 + .1, fer, { plat: true }); }
      for (const s of [-1, 0, 1]) b.colle(boite(.06, 1.1, .06), f, a + s * w / 2, y + .55, d + .08, fer, { plat: true });
      for (let k = 0; k < 4; k++) { const n = floor(al(0, 5)), xx = a - w * .36 + k * w * .24;
        b.colle(poser(boule(.135, 9, 7), [0, 0, 0], [0, 0, .4], [1.25, .9, .7]), f, xx, y + .22 + n * .2, d + .14, or, { plat: true });
        b.colle(boite(.035, .55, .035), f, xx + .14, y + .5 + n * .2, d + .14, or, { plat: true }); }
      if (e < etages - 1) { const m = 9, s = e % 2 ? 1 : -1; for (let k = 0; k < m;
        k++) b.colle(boite(w * .8 / m, .05, .45), f, a + s * (k / (m - 1) - .5) * w * .72, y + (k + 1) * pas / (m + 1), d * .45, fer, { plat: true });
        for (const q of [.2, .75]) b.colle(boite(hypot(w * .8, pas * .9), .06, .05), f, a, y + pas / 2 + .02, d * q, fer, { r: [0, 0, s * Math.atan2(pas * .8, w * .72)],
        plat: true }); }
    }
  }
  #immeuble(o) {
    const { x, z, cote, l, p, h, coul, toit = 'corniche', etages, boutique, secours = 0, penche = 0, bombe = .11, ry = 0, faces = [0, 1, 3], pas = 3, cols } = o,
      b = new Bati(this, { x, z, ry: (cote < 0 ? 1 : cote > 0 ? -1 : 0) * PI / 2 + ry, l, p, h, penche, n: 6, seau: abs(x) > 26 ? this.loin : this.pierre,
      profil: t => 1 + bombe * pow(sin(PI * min(1, t * 1.02)), .8) - .05 * t });
    const bas = C(coul).multiplyScalar(.62), haut = C(coul).lerp(C(0xffd9b0), .16), R = [[-3, 1, bas]]; for (let i = 0; i <= 14;
      i++) R.push([h * i / 14, 1, mixe(bas, haut, .25 + .75 * pow(i / 14, .7))]); b.loft(R);
    const cc = C(coul).lerp(C(CREME), .65); for (const [y, e, ep] of [[3.7, 1.035, .28], [h - .9, 1.03, .2], [h - .3, 1.09, .5]]) b.loft([[y, 1, cc], [y + .05, e, cc],
      [y + ep, e, cc], [y + ep + .06, 1, cc]], { ferme: false });
    if (toit === 'mansarde') { const t = C(0x47608f), t2 = C(0x7a90bd);
      b.loft([[h + .2, 1.04, t], [h + 1.2, .98, t], [h + 2.6, .84, t2], [h + 3.1, .62, t2]], { ferme: true });
      for (const f of faces) for (const a of [-.24, .24]) { const L = f % 2 ? p : l; b.colle(boite(1.3, 1.5, 1.2), f, a * L, h + 1.2, -.35, C(CREME));
      b.colle(forme([[-.4, 0], [.4, 0], ...arc(.4, 0, PI, 8, 0, .7)], 0), f, a * L, h + .7, .27, nuance(OR0, OR1, 0, 1), { lum: [al(), 1, 0] });
      b.colle(poser(cyl(.8, .8, 1.3, 14, 1), [0, 0, 0], [PI / 2, 0, 0], [1, .5, 1]), f, a * L, h + 1.95, -.3, t); } }
    else if (toit === 'chapeau') { const t = C(0x5a3d6e); b.loft([[h + .2, 1.16, t], [h + .5, 1.18, t], [h + .65, .8, t], [h + 1.8, .74, t.clone().multiplyScalar(1.25)],
      [h + 3, .66, t.clone().multiplyScalar(1.4)], [h + 3.3, .3, t]]); b.loft([[h + .7, .81, C(LAITON)], [h + 1.2, .8, C(LAITON)]], { ferme: false });
      } // toit en chapeau mou, avec son ruban
    else if (toit === 'dome') { const t = C(0x3c8f8c); b.loft([[h + .2, .98, t], [h + 1.4, .95, t], [h + 2.8, .8, t], [h + 3.8, .55, t.clone().multiplyScalar(1.2)],
      [h + 4.4, .2, t]]); b.colle(poser(tour([[0, 0], [.3, .1], [.12, .4], [.28, .8], [.05, 1.2], [.03, 2.4], [0, 2.5]], 10), [0, 0, -p / 2]), 0, 0, h + 4.3, 0, C(LAITON));
      }
    else { b.loft([[h + .1, 1.03, cc], [h + .8, 1.03, cc], [h + .8, .95, cc], [h + .4, .94, C(0x6a5870)]]); for (let k = 0; k < 2;
      k++) { const a = al(-.3, .3) * l, q = al(-.75, -.3) * p; b.colle(boite(.9, 2.2, .7), 0, a, h + 1.2, q, varie(0xa65a48));
      b.colle(boite(1.1, .2, .9), 0, a, h + 2.3, q, cc); const m = b.monde(0, a, h + 2.4, q);
      if (k === 0 && abs(x) < 24) this.sources.push([m.x, m.y, m.z, 1.5, 6, 0xcbbbe0, .32]); } }
    const n0 = etages ?? floor((h - 4.4) / pas); for (const f of faces) {
      const L = f % 2 ? p : l, nc = cols && !(f % 2) ? cols : max(1, floor((L - .8) / 2.15)), ar = al() < .35, vo = al() < .5 ? choix([0x3f7f7a, 0x7a3f58, 0x4a5a94,
        0xb8683c]) : 0; for (let e = 0; e < n0; e++) for (let k = 0; k < nc; k++) { if (f % 2 && al() < .25) continue;
        this.#fenetre(b, f, (k - (nc - 1) / 2) * L * .84 / nc, 5.45 + e * pas, .98, 1.75, { arche: ar || e === n0 - 1, volet: L / nc > 2.3 ? vo : 0,
        fleurs: al() < .3 ? choix([0xff6f7f, 0xffc04a, 0xc98aff]) : 0 }); }
      for (let k = 0; k < 4; k++) { const a = al(-.4, .4) * L, y = al(5, h - 2); for (let q = 0; q < 4;
        q++) b.colle(boite(.42, .16, .06), f, a + (q % 2) * .3, y + floor(q / 2) * .2 + (q === 3 ? .2 : 0), .01, varie(C(coul).lerp(C(0xffd0a0), .22), .12));
        } // briques apparentes
      b.colle(cyl(.09, .09, h - 1, 5), f, L * .46, h / 2, .1, C(OMBRE).lerp(C(coul), .4));
    }
    if (boutique) this.#boutique(b, 0, l, boutique.coul, boutique); if (secours) this.#secours(b, 0, l * .14, secours, 6.95 - .75, pas); return b;
  }
  #chateauDEau(x, y, z, e = 1) { // un château d'eau habillé en tambour
    const p = (g, q, r) => { poser(g, q, r); g.scale(e, e, e); g.translate(x, y, z); return g; }, base = y; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4;
      this.mur(p(cyl(.11, .14, 3.4, 6), [cos(a) * 1.4, 1.7, sin(a) * 1.4], [sin(a) * .1, 0, -cos(a) * .1]), C(OMBRE), { base });
      } for (const h of [1.1, 2.2]) for (let k = 0; k < 4; k++) this.mur(p(boite(2.5, .1, .1), [sin(k * PI / 2) * 1.2, h, cos(k * PI / 2) * 1.2], [0, k * PI / 2, .2]),
      C(OMBRE), { base });
    this.mur(p(cyl(1.95, 1.8, 2.9, 24, 4), [0, 4.8, 0]), (a, v, c) => mixe(C(0x9c3a44), C(0xd8604e), .5 + v / 6), { base });
      for (const h of [3.45, 6.15]) this.mur(p(cyl(2.08, 2.08, .26, 24), [0, h, 0]), C(LAITON), { base });
    for (let k = 0; k < 12; k++) for (const s of [-1, 1]) { const a = k * PI / 6;
      this.mur(p(boite(.05, 2.75, .05), [cos(a + .13) * 1.96, 4.8, sin(a + .13) * 1.96], [0, -a + PI / 2, s * .19]), C(CREME), { base });
      } this.mur(p(tour([[2.25, 0], [2.1, .15], [.9, 1.2], [.12, 1.75], [0, 1.9]], 24), [0, 6.25, 0]), nuance(0x3d5a86, 0x6d8fc0, 0, 1.8), { base });
      this.mur(p(boule(.18), [0, 8.2, 0]), C(LAITON), { base });
  }
  #rues() {
    const B = [ // cote, x du centre, z, façade (le long de z), profondeur, hauteur…
      [-1, -18.6, 12.6, 9, 8.5, 15, 0, 'mansarde', { coul: 0x3d6f78, store: 0xe07a4a, enseigne: 'tasse' }, 0], [1, 18.4, 13.8, 8.5, 8.5, 12.5, 4, 'corniche',
        { coul: 0x7a3f4c, store: 0x3f8a86, enseigne: 'croche' }, 2],
      [-1, -18.2, 2.6, 9.4, 8, 12, 1, 'corniche', { coul: 0x6a3f6a, store: 0x5a74b8, enseigne: 'chat' }, 2], [1, 18.8, 4.4, 9, 9, 17, 5, 'chapeau', { coul: 0x3a4a80,
        club: true, enseigne: 'trompette' }, 0],
      [-1, -18.4, -8, 9.6, 8.6, 18, 3, 'dome', { coul: 0x5a4030, store: 0xe0b04a, enseigne: 'doubles' }, 0], [1, 18.4, -5.8, 9.2, 8.4, 13.5, 0, 'corniche',
        { coul: 0x4a6a4a, store: 0xc84f5a, enseigne: 'poisson' }, 2],
      [-1, -18.7, -18.6, 9.4, 9, 13.5, 6, 'corniche', { coul: 0x8a4a34, store: 0x4a8a8a, enseigne: 'lune' }, 3], [1, 18.6, -16.2, 9.4, 8.8, 19, 7, 'mansarde',
        { coul: 0x7a5a30, store: 0x7a4a9a, enseigne: 'etoile' }, 0],
      [-1, -18.2, -29.2, 9.6, 8, 16.5, 5, 'chapeau', { coul: 0x343f6a, store: 0xd8574a, enseigne: 'croche' }, 0], [1, 18.3, -26.8, 9.4, 8.2, 14, 1, 'corniche',
        { coul: 0x6a3a50, store: 0x4f8f9a, enseigne: 'tasse' }, 3],
      [-1, -18.6, -39.8, 9.2, 8.8, 14, 2, 'mansarde', { coul: 0x3f5f5f, store: 0xe09a4a, enseigne: 'trompette' }, 2], [1, 18.8, -37.4, 9.4, 9, 17.5, 4, 'dome',
        { coul: 0x7a4040, store: 0x5f74b0, enseigne: 'chat' }, 0],
      [-1, -18.4, -50.4, 9.4, 8.6, 11.5, 7, 'corniche', { coul: 0x5a3f7a, store: 0xc85a6a, enseigne: 'coeur' }, 0], [1, 18.4, -48.4, 9.8, 8.4, 12, 3, 'chapeau',
        { coul: 0x3a5a7a, store: 0xe0b04a, enseigne: 'lune' }, 0],
    ];
    B.forEach(([c, x, z, l, p, h, m, toit, boutique, secours], i) => this.#immeuble({ x: x + (i % 3 - 1) * .5, z, cote: c, l, p, h, coul: MURS[m], toit, boutique, secours,
      penche: al(-.35, .35), ry: al(-.07, .07), bombe: al(.06, .1) }));
    // fond de rue derrière l'entrée : la ville continue
    for (const [x, z, l, p, h, m, t] of [[-9, 40, 10, 8, 15, 6, 'chapeau'], [3, 43, 11, 8, 19, 4, 'mansarde'], [14.5, 39, 9, 8, 13, 2, 'corniche']]) this.#immeuble({ x, z,
      cote: 0, l, p, h, coul: MURS[m], toit: t, ry: PI, faces: [0, 1, 3], boutique: { coul: 0x6a3f4a, store: 0xe07a4a, enseigne: 'croche' } });
    for (const [c, z, h, m] of [[-1, 24, 16, 5], [1, 25, 18, 6]]) this.#immeuble({ x: c * 19, z, cote: c, l: 10, p: 9, h, coul: MURS[m], toit: 'corniche',
      boutique: { coul: 0x4a4a70, store: 0xd8574a, enseigne: 'tasse' } });
    // seconde rangée, plus haute, qui dépasse des toits
    for (let i = 0; i < 9; i++) for (const c of [-1, 1]) { const z = 20 - i * 9.6 + al(-1, 1), h = al(19, 28);
      this.#immeuble({ x: c * al(30, 33), z, cote: c, l: al(7.5, 9), p: 8, h, coul: MURS[floor(al(0, 8))], toit: choix(['corniche', 'mansarde', 'chapeau', 'dome']),
      faces: [0], etages: floor((h - 4) / 3.2), pas: 3.2, cols: 3 }); }
    this.#chateauDEau(-18.6, niveau(-18.6) + 14.4, -19, 1.05); this.#chateauDEau(18.8, niveau(13.8) + 12.9, 14.5, .9); this.#chateauDEau(-19, niveau(-50) + 12, -51, 1);
      this.#chateauDEau(18.2, niveau(-27) + 14.3, -27.4, .8);
    // grandes enseignes verticales accrochées aux façades
    for (const [c, z, m, y, col] of [[-1, -3.2, 'SWING', 10.6, 0xff4f7d], [1, -11, 'MINUIT', 12.4, 0x35e0d2], [-1, -34.4, 'BLUES', 12, 0x7f9bff], [1, -42.2, 'CLUB', 11.5,
      0xffb23d], [1, 8.9, 'BOLERO', 11.5, 0xff7a3c]]) {
      const x = c * 13.1, Y = niveau(z) + y, e = 1.0, H = m.length * 1.25 * e, base = niveau(z);
        this.mur(poser(boite(1.5, H + .7, .3), [x, Y - H / 2 + .1, z]), C(0x2c2450), { base });
        this.mur(poser(boite(1.62, H + .82, .18), [x, Y - H / 2 + .1, z]), C(LAITON), { base });
        for (const q of [.2, -.2]) this.mur(poser(boite(2.6, .1, .1), [x + c * 1.4, Y - H / 2 + q * H * 1.7, z]), C(OMBRE), { base });
      for (const g of neon(mot(m, true), .055, e)) { g.translate(x - .3, Y - 1, z + .22); this.feu(g, C(col), [abs(z) * .13, 2, 0], { base });
        } this.halo3(x, Y - H / 2, z + .3, H * .62, col, .3);
    }
  }
  #lointain() { // quartiers éloignés : masses simples, fenêtres en petits carrés
    const vers = (x, z, l, p, h, m, y = niveau(max(-59, z)), ry = 0) => { const b = new Bati(this, { x, z, y, ry, l, p, h, n: 6, seau: this.loin,
      profil: t => 1 + .08 * sin(PI * t) }), c = C(MURS[m]).lerp(C(0x5a4f94), .45);
      b.loft([[-3, 1, c.clone().multiplyScalar(.6)], [h * .3, 1, c.clone().multiplyScalar(.85)], [h * .7, 1, c], [h, 1, c], [h, 1.05, c], [h + .7, 1.05, c]]);
      const k = floor(al(0, 3)); if (k) b.loft([[h + .7, .8, c], [h + (k > 1 ? 3 : 1.6), k > 1 ? .7 : .6, c], [h + (k > 1 ? 4.6 : 3), .12, C(0x5a78b0)]]);
      const cl = c.clone().lerp(C(0xffe0c0), .35), pc = 1.45, nc = floor((l - 1.4) / pc), ne = floor((h - 4) / 2), m0 = al() < .4;
        for (const q of [.34, .67]) b.loft([[h * q, 1, cl], [h * q + .05, 1.04, cl], [h * q + .35, 1.04, cl], [h * q + .4, 1, cl]], { ferme: false });
      for (let q = 0; q <= nc; q++) if (m0) b.colle(boite(.16, h - 3, .22), 0, (q - nc / 2) * pc, h / 2, 0, cl);
      for (let e = 0; e < ne; e++) for (let q = 0; q < nc; q++) if (al() < .86) b.colle(new T.PlaneGeometry(.62, 1.05), 0, (q - (nc - 1) / 2) * pc, 3 + e * 2, .07,
        C(al() < .85 ? 0xffb552 : 0xff8a6a), { lum: [al(), 1, 0] });
      if (al() < .45) { b.colle(cyl(.9, .85, 1.5, 12), 0, l * .22, h + 2.4, -p / 2, C(0x9c4a4a));
        b.colle(new T.ConeGeometry(1.1, .9, 12), 0, l * .22, h + 3.6, -p / 2, C(0x5a78b0)); b.colle(boite(1.2, 1.2, 1.2), 0, l * .22, h + 1.1, -p / 2, C(OMBRE));
        } else { b.colle(cyl(.05, .1, 5, 5), 0, 0, h + 5, -p / 2, C(OMBRE)); b.colle(boule(.22, 8, 6), 0, 0, h + 7.5, -p / 2, C(0xff6a5a), { lum: [al(), 5, 0] }); }
      return b; };
    for (let i = 0; i < 24; i++) { const a = al(-2.55, 2.55); if (abs(a) < .62) continue; const R = al(52, 74), x = sin(a) * R, z = -cos(a) * R - 6;
      vers(x, z, al(8, 13), 9, al(16, 34), floor(al(0, 8)), 0, -a + (abs(a) > PI / 2 ? 0 : 0)); }
    for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = s * (21 + floor(i / 2) * 7.2) + al(-1, 1), z = -al(96, 108) + floor(i / 2) * 1.2;
      vers(x, z, al(7, 9.5), 8, al(10, 25) + floor(i / 2) * .5, floor(al(0, 8)), niveau(-59) - 1.5); }
  }
  // ---------- quai, rivière, pont ----------
  #riviere() {
    const yq = niveau(-59), ye = yq - 1.5, base = ye; this.eau(-140, 140, -140, -59.8, ye, 0x2f5f9c);
      this.mur(poser(boite(150, 4, .9), [0, yq - 1.95, -59.9]), (x, y) => C(0x9a7f88).multiplyScalar(.6 + .12 * y), { base });
    for (const s of [-1, 1]) { // balustrade aux touches de piano
      for (let i = 0; i < 44; i++) { const x = s * (4.1 + i * .62); this.mur(poser(boite(.5, .95, .24), [x, yq + .55, -59.3]),
        C(i % 7 === 1 || i % 7 === 3 || i % 7 === 6 ? 0x3a3450 : 0xf2e4cc), { base: yq });
        } this.mur(poser(boite(27.5, .2, .5), [s * 17.5, yq + 1.1, -59.3]), C(LAITON).multiplyScalar(.9), { base: yq });
    }
    const n = 54, W = 3.4; for (let i = 0; i < n; i++) { const z = -59.6 - i * .5, y = this.yPont(0, z), y1 = this.yPont(0, z - .5);
      this.mur(poser(boite(W * 2, .34, .56), [0, (y + y1) / 2 - .17, z - .25], [Math.atan2(y - y1, .5), 0, 0]), varie(0xb08a86, .06), { base });
      for (const s of [-1, 1]) { this.mur(poser(boite(.3, 1.0, .53), [s * W, y + .4, z - .25]), C(i % 7 === 1 || i % 7 === 3 || i % 7 === 6 ? 0x3a3450 : 0xf6e8d0),
      { base }); this.mur(poser(boite(.46, .14, .56), [s * W, (y + y1) / 2 + .95, z - .25], [Math.atan2(y - y1, .5), 0, 0]), C(LAITON), { base }); } }
    for (const s of [-1, 1]) { const S = [[-59.6, ye - 1], [-59.6, this.yPont(0, -59.6)]]; for (let i = 0; i <= 20; i++) { const z = -59.6 - i * 1.35;
      S.push([z, this.yPont(0, z) - .2]); } S.push([-86.6, ye - 1]); for (const [z0, z1] of [[-83, -73.6], [-72.4, -63]]) S.push(...arc(1, PI, 0, 12).map(([a,
      h]) => [(z0 + z1) / 2 + a * (z1 - z0) / 2, ye - 1 + h * 4.2])); const g = forme(S, .3); g.rotateY(-PI / 2); g.translate(s * (W - .1) + .15, 0, 0);
      this.mur(g, (x, y) => C(0xa88088).multiplyScalar(.75 + .08 * (y - ye)), { base }); }
    for (const z of [-59.4, -86]) for (const s of [-1, 1]) { const y = this.yPont(0, z); this.mur(poser(boite(1.1, 2.4, 1.1), [s * 3.5, y + .9, z]), C(0xd8b8a4), { base });
      this.mur(poser(boite(1.4, .25, 1.4), [s * 3.5, y + 2.15, z]), C(CREME), { base });
      this.feu(poser(boule(.5, 14, 10), [s * 3.5, y + 2.75, z]), C(0xffce7a), [0, 5, 0], { base }); this.halo3(s * 3.5, y + 2.75, z + .2, 2.4, 0xffa850, .5); }
    // deux barques à lanterne
    for (const [x, z] of [[-13, -68], [14.5, -73]]) { this.mur(poser(tour([[0, 0], [.7, .1], [1.05, .6], [.95, .62], [.6, .22], [0, .2]], 16), [x, ye - .1, z], [0, .3, 0],
      [2.4, 1, 1]), nuance(0x7a3444, 0xc86a50, 0, .6), { base }); this.mur(poser(cyl(.05, .05, 2, 6), [x + 1.6, ye + 1.2, z]), C(OMBRE), { base });
      this.feu(poser(boule(.24), [x + 1.6, ye + 2.1, z]), C(0xffc060), [0, 5, 0], { base }); this.halo3(x + 1.6, ye + 2.1, z + .1, 1.6, 0xffa040, .5); }
  }
  // ---------- le saxophone-gratte-ciel ----------
  #saxophone() {
    const base = niveau(-59) - 1.5, X = -3.4, Y = base + 5.5, Z = -101, P = [[-9.4, 38.6], [-7.6, 41], [-4.4, 42.4], [-1.6, 40.6], [-1, 36], [-.6, 28], [-.2, 18], [.3, 9],
      [2.2, 4.4], [6, 3.0], [9.6, 5.4], [11.2, 11], [12.2, 17.5], [13.6, 22.5]].map(([x, y]) => V(x, y, 0));
    const cr = new T.CatmullRomCurve3(P), N = 150, K = 34, R = t => t < .16 ? .55 + t * 3 : 1.03 + (t - .16) * 4.0 + 3.4 * pow(max(0, (t - .84) / .16), 2.6), S = [],
      I = [], col = []; const cad = t => { const p = cr.getPoint(t), d = cr.getTangent(t); return [p, V(-d.y, d.x, 0), d]; };
    const pav = t => pow(max(0, (t - .72) / .28), 1.6) * 7.5, bas = C(0x9c5530), hau = C(0xf6bd55), point = (t, a, r = R(t)) => { const [p, n] = cad(t);
      const q = 1.05 * lisse(.74, 1, t); return V(p.x + n.x * cos(a) * r, p.y + n.y * cos(a) * r - sin(a) * r * sin(q), sin(a) * r * cos(q) + pav(t)); };
      // le pavillon se tourne vers la rue
    for (let i = 0; i <= N; i++) for (let k = 0; k <= K; k++) { const t = i / N, a = k / K * 2 * PI, q = point(t, a); S.push(q.x, q.y, q.z);
      col.push(mixe(bas, hau, .3 + .7 * lisse(2, 34, q.y) + .15 * sin(a))); }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; I.push(a, a + 1, b, a + 1, b + 1, b);
      } const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(S, 3)); g.setIndex(I); g.computeVertexNormals(); let i = 0;
      const pose = q => q.applyMatrix4(new T.Matrix4().makeTranslation(X, Y, Z)), o = { base }; g.translate(X, Y, Z); this.repere.verse(g, () => col[i++], o);
    const d = (geo, c, p, r, ph) => { poser(geo, p, r); geo.translate(X, Y, Z); ph ? this.feu(geo, c, ph, o) : this.repere.verse(geo, c, o); };
    // bagues et balcons
    for (const t of [.155, .2, .33, .47, .6, .74, .86]) { const [p, , u] = cad(t), G = new T.TorusGeometry(R(t) * 1.05, .26, 8, 36); G.rotateX(PI / 2);
      G.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0, 1, 0), u)); d(G, C(0xffb53c), [p.x, p.y, pav(t)]); }
    { const G = []; for (let k = 0; k <= 60; k++) { const q = point(1, k / 60 * 2 * PI, R(1) * 1.01); G.push([q.x, q.y, q.z]);
      } d(tuyau(G, .38, 90, 8), C(0xffbe48), [0, 0, 0]); this.bouche = V(P.at(-1).x + X, P.at(-1).y + Y, Z + pav(1)); }
    { const n = 40, c = point(.93, 0, 0), S2 = [c.x, c.y, c.z], I2 = []; for (let k = 0; k <= n; k++) S2.push(...point(.985, k / n * 2 * PI, R(.985) * .97).toArray());
      for (let k = 1; k <= n; k++) I2.push(0, k, k + 1); const G = new T.BufferGeometry; G.setAttribute('position', new T.Float32BufferAttribute(S2, 3)); G.setIndex(I2);
      d(G, x => mixe(C(0xfff0b0), C(0xff8a30), abs(x - c.x) / 6), [0, 0, 0], [0, 0, 0], [0, 5, 0]); }
    // fenêtres minuscules en étages tout le long du corps
    for (let t = .19; t < .93; t += .0125) { const r = R(t), m = max(5, floor(r * 3.3)); for (let k = 0; k < m; k++) { const a = PI / 2 + (k / (m - 1) - .5) * 2.5;
      if (al() < .16) continue; const q = point(t, a, r + .05), w = point(t, a, r + 1).sub(q), G = new T.PlaneGeometry(.36, .5); G.lookAt(w);
      d(G, C(al() < .8 ? 0xffc864 : 0xff9468), [q.x, q.y, q.z], [0, 0, 0], [al(), 1, 0]); } }
    // clés : grands hublots cerclés de laiton, reliés par des tringles
    const cles = [[.24, .85], [.285, .95], [.33, 1.05], [.395, 1.15], [.445, 1.25], [.5, 1.35], [.585, 1.5], [.69, 1.9], [.79, 1.7]];
      for (const [t, r] of cles) { const q = point(t, PI / 2 + (t < .55 ? .25 : 0), R(t) + .2); d(cyl(r, r * 1.08, .8, 26), C(0xffbe50), [q.x, q.y, q.z], [PI / 2, 0, 0]);
      d(new T.CircleGeometry(r * .82, 26), C(0xffb84c), [q.x, q.y, q.z + .43], [0, 0, 0], [t * 3, 5, 0]);
      d(new T.TorusGeometry(r * .45, .07, 6, 24), C(0x8a4a30), [q.x, q.y, q.z + .45]); this.halo3(X + q.x, Y + q.y, Z + q.z + .6, r * 2.6, 0xffa040, .28); }
    d(tuyau([[-3.6, 35, 2.2], [-3.3, 24, 3], [-3, 13, 3.6], [-1.6, 7, 4]], .16, 30, 6), C(LAITON), [0, 0, 0]);
      d(tuyau([[2.0, 32, 2.0], [2.6, 20, 2.8], [3.4, 10, 3.2]], .14, 24, 6), C(LAITON), [0, 0, 0]);
    d(cyl(.62, .42, 3.2, 14), C(0x34284a), [-10.4, 37.4, 0], [0, 0, -.75]); // bec
    // socle : la gare-théâtre au pied de l'instrument
    const s = new Bati(this, { x: X + 3.4, z: Z + 1, y: base, l: 34, p: 15, h: 7, n: 4, seau: this.repere });
      s.loft([[-2, 1.04, C(0x8a5a6a)], [1.2, 1.04, C(0xb87f78)], [1.2, 1, C(0xc88f7c)], [4.6, 1, C(0xe8bd92)], [4.6, 1.05, C(CREME)], [5.2, 1.05, C(CREME)], [5.3, .9,
      C(0x46608f)], [6.6, .6, C(0x7a90bd)]]); for (let k = 0; k < 13; k++) s.colle(forme([[-.62, 0], [.62, 0], ...arc(.62, 0, PI, 8, 0, 1.7)], 0), 0, (k - 6) * 2, 1.4, .1,
      nuance(OR0, OR1, 0, 2.3), { lum: [k * .31, 0, 0] });
    this.halo3(X + 4, Y + 20, Z + 9, 34, 0xff8f3c, .22); this.#volutes();
  }
  #volutes() { // rubans enroulés qui montent du pavillon
    const P = [], uv = [], I = [], B = this.bouche; const rub = (pts, l, s) => { const n = pts.length, o = P.length / 3;
      pts.forEach(([x, y], i) => { const a = pts[max(0, i - 1)], b = pts[min(n - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / (n - 1),
      w = l * pow(sin(PI * min(1, .06 + t * .94)), .7) * (1 - .45 * t); for (const k of [-1, 1]) { P.push(B.x + x - (b[1] - a[1]) / d * w * k,
      B.y + y + (b[0] - a[0]) / d * w * k, B.z + 1 + s * .4); uv.push(t, k, s); } if (i < n - 1) { const q = o + i * 2; I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); } });
      };
    [[2, 13, 4.2, 1, 1.5], [-5, 18, 5.2, -1, 1.7], [9, 21, 4.6, 1, 1.4], [-13, 11, 3.6, -1, 1.1], [17, 12, 3.4, 1, 1.0], [-1, 27, 3.8, 1, 1.2]].forEach(([dx, dy, r, s, l],
      j) => {
      const L = []; for (let i = 0; i <= 34; i++) { const t = i / 34; L.push([dx * t * t + sin(t * PI * 1.6 + j) * 1.8 * t * (1 - t) * 2 + (j - 2.5) * .5 * (1 - t),
        dy * t]); } const [cx, cy] = L.at(-1); for (let i = 1; i <= 70; i++) { const t = i / 70, a = (s > 0 ? PI : 0) - s * t * PI * 3.4, q = r * pow(1 - t, .9) + .25;
        L.push([cx + s * r + cos(a) * q, cy + sin(a) * q]); } rub(L, l * .62, j);
    });
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uw', new T.Float32BufferAttribute(uv, 3));
      g.setIndex(I);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ...U, ...this.u }, vertexShader: `attribute vec3 uw;
      varying vec3 q;uniform float uT;void main(){q=uw;vec3 p=position;p.x+=sin(uT*.6+p.y*.13+uw.z)*(.2+uw.x*1.1);p.y+=cos(uT*.5+uw.z*2.+uw.x*5.)*.4*uw.x;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 q;uniform float uT,uVie,uNt;
        void main(){float b=1.-smoothstep(.72,1.,abs(q.y)),f=.72+.28*sin(q.x*16.-uT*1.6+q.z),n=smoothstep(q.x-.12,q.x,uVie*1.15-.02)*smoothstep(0.,.1,uVie);
        float tr=smoothstep(.42,.5,abs(q.y-.1*sin(q.x*20.)));vec3 c=mix(vec3(1.25,.86,.40),vec3(1.0,.52,.16),tr);
        gl_FragColor=vec4(c*(.8+.35*uNt),b*f*n*(.86-.2*(1.-uNt))*smoothstep(0.,.08,q.x));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 2; this.g.add(o);
      this.sources.push([B.x, B.y + 1, B.z, 9, 26, 0xffc46a, .3], [B.x + 2, B.y + 2, B.z, 7, 34, 0xffa860, .25]);
  }
  // ---------- mobilier de rue ----------
  #reverbere(x, z, s) { // une trompette plantée dans le trottoir, pavillon vers la rue
    const y = this.sol(x, z), o = { base: y - .05 }, or = nuance(0x8a5030, 0xf0b850, 0, 5), d = -s;
      this.mur(poser(tour([[0, 0], [.42, 0], [.42, .16], [.26, .3], [.2, .8], [.1, 1], [0, 1]], 14), [x, y, z]), C(0x5a3a50), o);
    this.mur(tuyau([[x, y + .8, z], [x, y + 3.6, z], [x + d * .05, y + 4.9, z], [x + d * .5, y + 5.65, z], [x + d * 1.15, y + 5.6, z], [x + d * 1.55, y + 5.1, z]], .085,
      30, 8), (a, b) => or(a, b - y), o); this.mur(tuyau([[x, y + 2.4, z], [x + d * .42, y + 2.45, z], [x + d * .5, y + 3, z], [x + d * .42, y + 3.55, z], [x, y + 3.6, z]],
      .06, 20, 6), C(LAITON), o); for (let k = 0; k < 3; k++) { this.mur(poser(cyl(.085, .085, .75, 8), [x + d * (.1 + k * .14), y + 3, z + .12]), C(LAITON), o);
      this.mur(poser(boule(.08, 8, 6), [x + d * (.1 + k * .14), y + 3.45, z + .12]), C(CREME), o); }
    const g = tour([[.09, 0], [.12, -.3], [.22, -.6], [.48, -.85], [.72, -.95], [.7, -1], [.45, -.9], [.18, -.6]], 20);
      poser(g, [x + d * 1.55, y + 5.15, z], [0, 0, d * .22]); this.mur(g, nuance(0xffd070, 0xd88f3c, y + 4, y + 5), o); const lx = x + d * 1.78, ly = y + 4.22;
      this.feu(poser(boule(.3, 14, 10), [lx, ly, z]), C(0xffd68a), [abs(z) * .1, 0, 0], o); this.halo3(lx, ly, z + .1, 1.7, 0xffa850, .75);
      this.flaque(lx + d * .4, this.sol(0, z) + .035, z, 4.2, 0xff9a48, .42); this.obstacle(x, z, .35);
  }
  #mobilier() {
    for (const [s, z] of [[-1, 15.4], [1, 11.6], [-1, 7.6], [1, 1], [-1, -4], [1, -9.6], [-1, -14], [1, -19.6], [-1, -25.4], [1, -30], [-1, -36], [1, -42], [-1, -46.4], [1,
      -53], [-1, -56.6]]) this.#reverbere(s * 10.75, z, s);
    const m = (g, c, x, z, p = [0, 0, 0], r, e) => { poser(g, p, r, e); g.translate(x, this.sol(x, z), z); this.mur(g, c, { base: this.sol(x, z) - .04 }); };
    const table = (x, z, c) => { m(cyl(.62, .62, .07, 18), C(CREME), x, z, [0, .82, 0]); m(cyl(.05, .28, .82, 8), C(OMBRE), x, z, [0, .41, 0]);
      this.feu(poser(boule(.1, 8, 6), [x, this.sol(x, z) + .98, z]), C(0xffc870), [z, 5, 0], { base: this.sol(x, z) });
      for (const a of [.6, 2.7, 4.4]) { const q = [cos(a) * .95, 0, sin(a) * .95]; m(cyl(.26, .26, .08, 12), C(c), x, z, [q[0], .5, q[2]]);
      m(cyl(.04, .18, .5, 6), C(OMBRE), x, z, [q[0], .25, q[2]]); } if (c === 0xd8574a || c === 0x4a8a8a) { m(cyl(.045, .045, 2.6, 6), C(BOIS), x, z, [0, 1.3, 0]);
      for (let k = 0; k < 10; k++) { const g = new T.ConeGeometry(1.5, .75, 3, 2, true, k * PI / 5, PI / 5); m(g, C(k % 2 ? 0xfff0d8 : c), x, z, [0, 2.55, 0]);
      } } this.obstacle(x, z, .95); };
    table(-12.4, 12.6, 0xd8574a); table(-12.2, 9.4, 0x5a74b8); table(12.4, -14.4, 0x4a8a8a); table(12.3, -25, 0xd8574a); table(-12.4, -29.4, 0x4a8a8a);
      table(12.4, 5.8, 0xe0a848);
    const pot = (x, z, r, t) => { m(tour([[0, 0], [.62, 0], [.8, .75], [.86, .85], [.7, .85], [0, .7]], 18), nuance(0x8a4a40, 0xd8805a, 0, .8), x, z);
      m(cyl(.11, .17, 2.4, 8), C(0x6a4540), x, z, [0, 1.8, 0]); const y = this.sol(x, z); for (let k = 0; k < 5;
      k++) this.arbres.push([V(x + al(-.7, .7) * r, y + 3.2 + al(-.3, 1) * r, z + al(-.7, .7) * r), r * al(.75, 1), t + al(-.12, .12)]); this.obstacle(x, z, .9); };
    pot(-12.2, 5, 1.05, .25); pot(12.3, 14.6, 1.2, .75); pot(12.2, -2.4, 1, .15); pot(-12.1, -10.6, 1.15, .8); pot(12.2, -11, .9, .35); pot(-12.2, -17.6, 1.05, .2);
      pot(12.2, -29.6 - 3.6, 1.1, .85); pot(-12.2, -33.2, 1, .35); pot(-12.4, -43, 1.25, .75); pot(12.4, -45.4, 1.25, .2); pot(-11.8, -53.4, 1.2, .3);
      pot(11.8, -56.2, 1.2, .8);
    const caisse = (x, z, e, r) => { m(boite(e, e, e), varie(0xa8714a), x, z, [0, e / 2, 0], [0, r, 0]);
      for (const k of [-1, 1]) m(boite(e * 1.04, e * .13, e * 1.04), C(0x7a4a34), x, z, [0, e / 2 + k * e * .4, 0], [0, r, 0]); this.obstacle(x, z, e * .7); };
      caisse(-11.6, .8, .9, .3); caisse(-12.7, .4, 1.1, .1); caisse(11.7, -34.6, 1, .5); caisse(-11.7, -38.8, .9, .2); caisse(12.9, 9, 1, .4);
    // contrebasse et piano de rue, amplis de scène : la musique attend sur le trottoir
    { const x = 12.6, z = -6; const S = []; for (let i = 0; i <= 26; i++) { const t = i / 26 * PI * 2;
      S.push([sin(t) * (.78 + .2 * cos(2 * t) - .16 * cos(t)), 1.35 - cos(t) * 1.15]); } const g = forme(S, .4, .06); g.rotateY(-PI / 2);
      m(g, nuance(0x9c4a2c, 0xd88444, 0, 2.6), x, z, [0, .25, 0], [0, 0, .12]); m(boite(.12, 2.2, .18), C(0x3a2838), x, z, [-.25, 3.4, 0], [0, 0, .12]);
      m(boule(.2), C(0x9c4a2c), x, z, [-.45, 4.55, 0]); for (let k = 0; k < 4; k++) m(boite(.02, 3.1, .02), C(0xf6e6c0), x, z, [-.52, 2.6, (k - 1.5) * .06], [0, 0, .12]);
      this.obstacle(x, z, .9); }
    { const x = -12.6, z = -23.4; m(boite(.95, 1.5, 2.1), C(0x7a3444), x, z, [0, .85, 0]); m(boite(.5, .12, 2.0), C(0x5a2838), x, z, [.65, .95, 0]); for (let k = 0; k < 14;
      k++) m(boite(.4, .05, .13), C(0xfff4e0), x, z, [.68, 1.04, (k - 6.5) * .14]); for (let k = 0; k < 13;
      k++) if (![2, 6, 9].includes(k)) m(boite(.22, .07, .07), C(0x2c2438), x, z, [.58, 1.09, (k - 6) * .14]); m(boite(1.05, .1, 2.25), C(LAITON), x, z, [0, 1.63, 0]);
      m(cyl(.36, .36, .1, 14), C(0xd8574a), x, z, [1.6, .6, 0]); m(cyl(.06, .2, .56, 8), C(OMBRE), x, z, [1.6, .28, 0]); this.obstacle(x, z, .7, 1.2); }
    { const x = 12.7, z = -39.2; for (const [h, w, c] of [[.1, 1.7, 0x5a3f7a], [.45, 1.35, 0x7a549a], [.8, 1.0, 0x9a6cb4]]) m(cyl(w, w * 1.05, .35, 22), C(c), x, z, [0,
      h + .1, 0]); this.obstacle(x, z, 1.7); m(tour([[.05, 0], [.12, .5], [.3, 1], [.85, 1.6], [1.25, 1.8], [1.2, 1.86], [.7, 1.62], [.1, .9]], 24), nuance(0xb8703a,
      0xffd070, 0, 1.8), x, z, [0, 1.7, 0], [0, 0, .5]); m(boite(1.1, .5, 1.1), C(0x7a3f3a), x, z, [0, 1.35, 0]); }
    // guirlandes d'ampoules au bord des trottoirs et entre les façades
    const guirlande = (a, b, f, n) => { const A = V(...a), B = V(...b), L = []; for (let i = 0; i <= n; i++) { const t = i / n, p = A.clone().lerp(B, t);
      p.y -= f * 4 * t * (1 - t); L.push([p.x, p.y, p.z]); if (i && i < n) { this.feu(poser(boule(.12, 7, 5), [p.x, p.y - .14, p.z]),
      C(NEONS[i % 3 === 0 ? 2 : i % 3 === 1 ? 4 : 0]).lerp(C(0xffe0a0), .6), [i / 6, 3, 0], { base: niveau(p.z) });
      } } this.mur(tuyau(L, .022, n * 2, 4), C(OMBRE), { base: niveau(a[2]) }); };
    for (const [z, y, dz] of [[9.5, 8.4, 1.5], [-9, 8.8, -2], [-24.5, 8.4, 2], [-40, 8.8, -1.4], [-54.6, 7.6, 0]]) { const h = niveau(z) + y;
      guirlande([-14, h, z], [14, h + .5, z + dz], 1.5, 26); }
    for (const [x, y, z] of [[9.6, 0, -1.8], [-9.6, 0, -20.4], [9.6, 0, -35.8]]) this.sources.push([x, niveau(z) + .05, z, 1.3, 3.4, 0xd8c8ec, .3]);
      for (const [x, z] of [[9.6, -1.8], [-9.6, -20.4], [9.6, -35.8]]) { const y = niveau(z);
      this.mur(poser(cyl(.55, .55, .05, 20), [x, y + .02, z]), C(0x4a4262), { base: y }); for (let k = -2; k < 3;
      k++) this.mur(poser(boite(.8 - abs(k) * .12, .03, .05), [x, y + .055, z + k * .16]), C(0x8a7aa0), { base: y }); }
    // chats sur les corniches et caisses
    for (const [x, y, z, s] of [[-12.7, .95 + .16, .4, 1], [12.9, 1.02 + .16, 9, -1], [-12.6, 1.72 + .16, -23.9, 1]]) { const Y = niveau(z) + y, p = (g, q, r,
      c = 0x2e2640) => { poser(g, q, r, .9); g.rotateY(s * PI / 2); g.translate(x, Y, z); this.mur(g, C(c), { base: Y - 1 }); };
      p(poser(boule(.2, 10, 8), [0, 0, 0], [0, 0, 0], [.9, 1.4, 1]), [0, .26, 0]); p(boule(.16, 10, 8), [0, .62, .08]);
      for (const k of [-1, 1]) p(new T.ConeGeometry(.06, .14, 5), [k * .09, .78, .06]);
      p(tuyau([[0, .08, -.15], [.22, .05, -.3], [.35, .2, -.2], [.3, .4, -.15]], .035, 12, 5), [0, 0, 0]); }
  }
  // ---------- linge étendu sur cinq fils : chemises, chaussettes et notes ----------
  #fils() {
    const cc = [0xf7ead2, 0xe86a5a, 0x5fa8b8, 0xf2b84a, 0x9a78c8, 0xf4a8a0, 0x7ab488]; for (const [z, y, dz] of [[4, 11.2, -2.4], [-19.6, 11.4, 2], [-34.4, 11.8, -1.8]]) {
      const h = niveau(z) + y, fil = (k, t) => [-14.4 + 28.8 * t, h - k * .46 - 1.15 * 4 * t * (1 - t), z + dz * t]; for (let k = 0; k < 5; k++) { const L = [];
        for (let i = 0; i <= 14; i++) L.push(fil(k, i / 14)); this.mur(tuyau(L, .024, 28, 4), C(0x4a3f62), { base: niveau(z) }); }
      for (let i = 0; i < 12; i++) { const t = i < 6 ? .06 + i * .058 : .94 - (i - 6) * .058, k = floor(al(0, 4)), [a, b, c] = fil(k, t), K = C(cc[floor(al(0, 7))]),
        q = al(), e = al(.9, 1.2); let S;
        if (q < .36) S = [[-.3, 0], [.3, 0], [.62, -.28], [.48, -.5], [.32, -.36], [.34, -1.15], [-.34, -1.15], [-.32, -.36], [-.48, -.5], [-.62, -.28]];
          else if (q < .6) S = [[-.45, 0], [.45, 0], [.47, -1.25], [.15, -1.18], [-.15, -1.28], [-.47, -1.2]];
          else if (q < .75) S = [[-.14, 0], [.14, 0], [.14, -.5], [.4, -.66], [.36, -.82], [-.1, -.8], [-.16, -.6]];
        if (S) { const g = forme(S.map(([u, v]) => [u * e, v * e]), 0); poser(g, [a, b, c], [0, al(-.2, .2), 0]); this.tissus.verse(g, K);
          } else { this.mur(poser(boule(.3, 12, 9), [a, b, c], [0, 0, .4], [1.25, .9, .5]), C(0xf2b84a), { base: niveau(z) });
          this.mur(poser(boite(.07, 1.35, .07), [a + .33, b + .7, c]), C(0xf2b84a), { base: niveau(z) }); } }
    }
  }
}
export function creer(scene, { dense = 1 } = {}) { const v = new Jazzara(scene, { dense }); v.heure(21); v.etat(1, 90, 0, 0); return v.region(LIEUX); }
