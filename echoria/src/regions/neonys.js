// Neonys, la métropole rêveuse : promenade de nacre posée sur l'eau, tours-égaliseurs, trains suspendus, arbres en fibre optique,
// cerisiers au néon, aurore, et une platine géante dressée au bout de la ville dont le bras de lecture est un pont.
import { feuillage, vivant } from '../decor.js';
import { Ville, Bati, Seau, boite, cyl, boule, tour, tuyau, poser, forme, arc, neon, mot, longueur, DESSINS, nuance, varie, BRUIT, V, al, C, mixe, lisse, T,
  U } from './ville.js';
const { sin, cos, PI, max, min, pow, abs, floor, hypot } = Math, P2 = 2 * PI;
const niveau = z => .3 + .4 * (lisse(16.5, 9.2, z) + lisse(-4.7, -7.3, z) + lisse(-20.7, -23.3, z) + lisse(-36.7, -39.3, z)), EAU = -1.1, BORD = 10.7;
const LIEUX = { depart: [0, 14], zones: [[2.2, 2], [-2.2, -14], [2.2, -30]], echo: [-8.6, -7.5], enigme: [8.6, -23.5], instrument: [-8.6, -39.5], pnj: [[8.2, 11.4], [-9,
  -22.2]], boss: [0, -48] };
const QUAIS = [[-1, -6], [1, -22], [-1, -38], [1, 11.4], [-1, -22.2], [1, -38.5], [1, -6.5], [-1, 12]]; // petites terrasses au-dessus du canal
const NACRE = 0xeae6f6, LILAS = 0xc3b4ee, PECHE = 0xffd3c4, MENTHE = 0xaee6dd, AZUR = 0xa9ccf6, ENCRE = 0x3a3566, ROSE = 0xff4296, CYAN = 0x18d2ec, VIOLET = 0x7a4cff,
  OR = 0xffbe48;
const choix = L => L[floor(al(0, L.length - .001))];

class Neonys extends Ville {
  constructor(scene, o) {
    super(scene, { nom: 'Neonys', niveau, graine: 41, ...o, teintes: {
      nuit: { A: 0x4a9cc8, B: 0x3a4cb4, D: 0x1c2678, E: 0x080c38, N1: 0xa0a8f4, N2: 0x3c4a9c, brume: 0x3f54a4, astre: [-.27, .40, -1], RA: .034, CA: 0xc4d0f0, Nu: .3,
        hc: 0xa4b4ff, hs: 0x5a4a88, hi: .9, sc: 0xb8ccff, si: .95 },
      aube: { A: 0xffdcc0, B: 0xffb4c4, D: 0xaab4ee, E: 0x5a88dc, brume: 0xecc4d4, Nu: .45, hs: 0x907890, astre: [-.34, .12, -1] }, jour: { A: 0xdcf8f8, B: 0x9ae2fa,
        D: 0x4aaef4, E: 0x2468d0, brume: 0xb8e4f4, Nu: .2, hs: 0x9a90b0, si: 2.5, hi: 1.5 },
      soir: { A: 0xffb48c, B: 0xf47ab0, D: 0x6c5cd0, E: 0x24349c, brume: 0xb67ab4, Nu: .4, hs: 0x6a4a78, astre: [-.34, .09, -1] } } });
    this.arbres = []; this.holos = new Seau;
    this.#sol(); this.#tours(); this.#lointain(); this.#platine(); this.#jardins(); this.#archipel(); this.#rail(); this.#mobilier(); this.#aurore();
    this.cumulus([[-.78, 20, 11, 138], [.72, 24, 13, 138], [1.5, 26, 15, 135], [-1.6, 24, 16, 135], [2.6, 26, 17, 135], [-2.6, 22, 14, 135]]); this.coule();
      this.#hologrammes();
    const f = this.cerisiers = feuillage(this.arbres, 130 * this.dense, [0xb44aa8, 0xff7ab8, 0xffb4d4, 0xffe0e8]); f.material.emissive = C(0xff4f9c);
      f.material.emissiveMap = f.material.map; this.g.add(f);
    this.lampe(7.5, 4.5, 3, 0xff8ac4, 34); this.lampe(-8, 5, -14, 0x5fe0f0, 34); this.lampe(8, 5.4, -30, 0xb08aff, 38); this.lampe(-6.5, 6.5, -47, 0x7fd8ff, 44, 20);
      this.lampe(6, 6, -52, 0xff9ac8, 40, 20);
    this.papillons(150, [0x7ff0ff, 0xff9ad0, 0xb49aff, 0xfff0b0], { y1: 9 }); this.#petales();
    this.passants([[9.8, 16, 9.8, 5, .7], [-9.8, 8, -9.8, -8, .8], [9.9, -8, 9.9, -21, .7], [-9.9, -24, -9.9, -37, .6], [9.9, -40, 9.9, -56, .7], [-9.9, -40, -9.9, -56,
      .6], [12, -20.6, 17, -21.4, .4], [-12, -7.4, -17, -6.4, .4], [-12.2, 12, -17, 12, .5], [4, 24, -6, 25, .6]], [0xffffff, 0xffa8cc, 0x7fd4e8, 0xc4a8ff, 0xffd890,
      0x8fe8c8], false);
  }
  sol(x, z) { return niveau(z); }
  accord(v, nuit) { if (this.cerisiers) this.cerisiers.material.emissiveIntensity = v * (.08 + .5 * nuit); }
  // ---------- promenade : grandes dalles de nacre, route de lumière à cinq voies, dalles-notes ----------
  #sol() {
    this.terrain({ cle: 'neon', sol: this.sol, x0: -BORD, x1: BORD, z0: -59.5, z1: 44, peinture: `
      float ch=-2.2*sin((-vQ.z-6.)*.19635)*(1.-smoothstep(8.,17.,vQ.z))*smoothstep(-46.,-35.,vQ.z),d=vQ.x-ch,fw=fwidth(vQ.x)+fwidth(vQ.z);
      vec2 p=vec2(vQ.x,vQ.z)/2.14,ip=floor(p),fp=abs(fract(p)-.5);float joint=smoothstep(.488,.496,max(fp.x,fp.y))*(1.-smoothstep(.05,.3,fw));
      col=mix(vec3(.31,.29,.53),vec3(.42,.38,.63),hv(ip));col=mix(col,vec3(.26,.39,.62),smoothstep(.5,.8,nv(vQ.xz*.16+5.))*.6);col*=1.-.25*joint;
      float route=1.-smoothstep(2.05,2.05+fw,abs(d));col=mix(col,vec3(.10,.09,.30),route);float li=abs(fract(d/.8+.5)-.5)*.8;
        float fil=(1.-smoothstep(.028,.028+fw*.7,li))*step(abs(d),1.9);
      float bo=1.-smoothstep(.05,.05+fw,abs(abs(d)-2.05));float voie=floor(d/.8+.5);vec3 tv=mix(vec3(.15,.85,1.),vec3(1.,.28,.68),clamp(voie*.25+.5,0.,1.));
      float pul=pow(fract(vQ.z*.06+uT*.35+hv(vec2(voie,3.))),9.);lu+=tv*(fil*(.30+1.5*pul)+bo*.75);
      float rg=floor(vQ.z/2.14);vec2 nq=vec2(d-(floor(hv(vec2(rg,4.))*5.)-2.)*.8,vQ.z-(rg+.5)*2.14);nq.x+=nq.y*.3;
        float tete=1.-smoothstep(.27,.27+fw,length(nq*vec2(1.25,1.)));
      float bat=.35+1.1*pow(.5+.5*cos(uT*3.1416-rg*.9),5.);lu+=mix(vec3(1.,.8,.4),tv,.35)*tete*bat;
      float al0=step(.86,hv(ip+9.))*(1.-route)*(1.-smoothstep(.40,.44,max(fp.x,fp.y)));vec3 tc=.5+.5*cos(6.28*(hv(ip+2.)+vec3(.0,.35,.6)));
        lu+=tc*al0*(.10+.40*pow(.5+.5*sin(uT*1.57+hv(ip)*40.),4.));
      lu*=mix(.62,1.,uNt);fl=.46+.22*smoothstep(.4,.7,nv(vQ.xz*vec2(.25,.5)))-.15*joint;fl*=(1.-.55*route)*mix(.5,.9,uNt);` });
    this.eau(-150, 150, -148, 70, EAU, 0x3f8fc0, -1);
    // rives : la promenade flotte, bordée d'un trait de lumière
    const base = EAU; for (let z = -59.5; z < 44; z += .5) for (const s of [-1, 1]) { const y = niveau(z + .25);
      this.mur(poser(boite(.5, 1.5, .5), [s * (BORD + .02), y - .72, z + .25]), nuance(0x8a86c4, NACRE, -.7, .7), { base }); }
    for (const s of [-1, 1]) { const L = []; for (let z = 44; z >= -59.5; z -= 1.5) L.push([s * (BORD + .28), niveau(z) - .28, z]);
      this.feu(tuyau(L, .05, 150, 5), (x, y, z) => mixe(C(CYAN), C(ROSE), .5 + .5 * sin(z * .12)), [0, 0, 0], { base }); }
    this.mur(poser(boite(21.6, 1.5, .5), [0, niveau(-59) - .72, -59.6]), C(NACRE), { base });
    for (const [s, z] of QUAIS) { const y = niveau(z), b = new Bati(this, { x: s * 13, z, y: y - .62, l: 5.6, p: 5.4, h: .6, n: 5, base });
      b.loft([[-.7, .8, C(0x8a86c4)], [0, .97, C(LILAS)], [.45, 1, C(NACRE)], [.6, .97, C(NACRE)]]);
      b.loft([[.2, .995, C(CYAN)], [.2, 1.012, C(CYAN)], [.32, 1.012, C(ROSE)], [.32, .995, C(ROSE)]], { ferme: false, lum: true, ph: [z * .1, 0, 0] }); }
    // canal infranchissable entre les terrasses
    for (const s of [-1, 1]) { const T0 = QUAIS.filter(q => q[0] === s).map(q => q[1]).sort((a, b) => b - a); let h = 19;
      for (const z of [...T0, -62]) { const bas = z + 2.5, m = (h + bas) / 2; if (h - bas > .2) this.obstacle(s * 12.6, m, 12.6 - BORD + .35, (h - bas) / 2); h = z - 2.5;
      } }
    for (const [s, z] of QUAIS) this.obstacle(s * 16, z, 1.1, 2.6);
  }
  // colonnes d'égaliseur collées à une façade
  #egal(b, f, L, y0, y1, n, { pas = .46, c0 = CYAN, c1 = VIOLET, c2 = ROSE, plat = false } = {}) {
    const a = C(c0), m = C(c1), z = C(c2), N = floor((y1 - y0) / pas), p0 = floor(al(0, 40)); for (let k = 0; k < n; k++) for (let i = 0; i < N;
      i++) { const t = i / (N - 1); b.colle(new T.PlaneGeometry(L / n * .82, pas * .6), f, (k - (n - 1) / 2) * L / n, y0 + (i + .5) * pas, .09, t < .55 ? mixe(a, m,
      t / .55) : mixe(m, z, (t - .55) / .45), { lum: [p0 + k, 4, t], plat }); }
  }
  #hublots(b, y0, y1, pas, n, c, faces = [0, 1, 3]) { for (const f of faces) { const L = (f % 2 ? b.p : b.l) * .8; for (let y = y0; y < y1; y += pas) for (let k = 0; k < n;
    k++) if (al() < .85) b.colle(forme([[-.3, -.4], [.3, -.4], ...arc(.3, 0, PI, 5, 0, .15)], 0), f, (k - (n - 1) / 2) * L / n, y, .06, C(choix(c)), { lum: [al(), 1, 0] });
    } }
  #terrasse(b, y, e, dens) { // jardin suspendu
    b.loft([[y - .3, .98, C(LILAS)], [y, e, C(NACRE)], [y + .4, e, C(NACRE)], [y + .4, e - .06, C(0x5f9a7c)], [y + .3, .8, C(0x5f9a7c)]], { ferme: false });
      b.loft([[y + .05, e + .004, C(CYAN)], [y + .17, e + .004, C(CYAN)]], { ferme: false, lum: true, ph: [y * .1, 0, 0] });
    for (let k = 0; k < dens; k++) { const f = [0, 1, 3][k % 3], L = f % 2 ? b.p : b.l;
      b.colle(poser(new T.IcosahedronGeometry(al(.35, .7), 2), [0, 0, 0], [0, al(0, 3), 0], [1.3, .75, 1]), f, al(-.42, .42) * L, y + .5, (e - 1) * L * .3,
      C(choix([0x4fa88c, 0x74c08a, 0x3f8f94, 0xe07ab0]))); }
  }
  #tour({ x, z, cote, l, p, h, genre, coul, seau, ry = 0, grand = true }) {
    const y = EAU, rond = genre === 'disques' || genre === 'bouton' || genre === 'capsule', b = new Bati(this, { x, z, y, base: y, seau,
      ry: (cote < 0 ? 1 : cote > 0 ? -1 : 0) * PI / 2 + ry, l, p, h, n: rond ? 2.3 : 4, torsion: genre === 'vrille' ? 1.15 : 0,
      profil: genre === 'capsule' ? t => 1 + .14 * sin(PI * t) : genre === 'fuseau' ? t => 1.05 - .4 * t * t : t => 1 + .06 * sin(PI * t) - .06 * t });
    const c0 = C(coul).multiplyScalar(.62).lerp(C(0x5a5aa8), .25), c1 = C(coul), R = []; for (let i = 0; i <= 12;
      i++) R.push([-1 + (h + 1) * i / 12, 1, mixe(c0, c1, pow(i / 12, .6))]); b.loft(R, { K: grand ? 36 : 24 });
    const anneau = (yy, e, c) => b.loft([[yy, .99, C(c)], [yy, e, C(c)], [yy + .22, e, C(c)], [yy + .22, .99, C(c)]], { ferme: false, lum: true, ph: [yy * .05, 0, 0],
      K: 28 });
    const dome = (c, e = 1, k = 1) => b.loft([[h, 1 * e, C(c)], [h + 1.3 * k, .93 * e, C(c)], [h + 2.6 * k, .72 * e, C(c).lerp(C(0xffffff), .3)], [h + 3.4 * k, .42 * e,
      C(c).lerp(C(0xffffff), .4)], [h + 3.7 * k, .05, C(0xffffff)]]);
    const fleche = (yy, k = 4) => { b.colle(cyl(.05, .16, k, 6), 0, 0, yy + k / 2, -p / 2, C(NACRE));
      b.colle(boule(.28, 10, 8), 0, 0, yy + k, -p / 2, C(ROSE), { lum: [al(), 5, 0] }); };
    if (genre === 'egal') { const F = grand ? [0, 1, 3] : [0]; for (const f of F) { const L = (f % 2 ? p : l) * .78;
      b.colle(boite(L * 1.06, h - 6.4, .1, 1, 8, 1), f, 0, 5.2 + (h - 6.4) / 2, -.02, C(0x2c2860));
      this.#egal(b, f, L, 5.3, h - 1.4, grand ? 8 : 6, { pas: grand ? .46 : .9 });
      } b.loft([[h - .8, 1.02, C(NACRE)], [h, 1.05, C(NACRE)], [h + .5, 1.03, C(NACRE)], [h + .5, .9, C(NACRE)], [h + .2, .88, C(0x8a86c4)]]); fleche(h, 5);
      anneau(4.6, 1.02, CYAN); }
    else if (genre === 'disques') { for (let q = 4.8, k = 0; q < h - .5; q += 2.7, k++) { const e = 1.2 - .05 * (k % 3);
      b.loft([[q, .98, C(0x4a4486)], [q + .1, e, C(0x4a4486)], [q + .42, e, C(0x6a62b0)], [q + .5, .98, C(0x6a62b0)]], { ferme: false, K: 28 });
      b.loft([[q + .2, e + .004, C(k % 2 ? ROSE : OR)], [q + .33, e + .004, C(k % 2 ? ROSE : OR)]], { ferme: false, lum: true, ph: [q * .1, 5, 0], K: 28 });
      } this.#hublots(b, 6.4, h - 1, 2.7, 4, [0xffe0a0, 0xffb8d8, 0xa8f0ff]); dome(MENTHE, .96); fleche(h + 3.6, 3); }
    else if (genre === 'faders') { for (const f of [0, 1, 3]) { const n = 4, L = (f % 2 ? p : l) * .74; for (let k = 0; k < n; k++) { const a = (k - 1.5) * L / n;
      b.colle(boite(.3, h - 7, .08, 1, 6, 1), f, a, 5.2 + (h - 7) / 2, 0, C(0x3a3470));
      b.colle(boite(.1, h - 7.4, .05, 1, 6, 1), f, a, 5.2 + (h - 7) / 2, .06, C([CYAN, ROSE, OR, VIOLET][k]), { lum: [k * .2, 3, 0] });
      const q = 5.6 + al(.15, .85) * (h - 8); b.colle(boite(L / n * .72, 1.1, .5), f, a, q, .2, C(0xffffff));
      b.colle(boite(L / n * .74, .14, .06), f, a, q, .48, C([CYAN, ROSE, OR, VIOLET][k]), { lum: [k * .2, 0, 0] }); } } this.#terrasse(b, h - .3, 1.1, 12);
      b.loft([[h, .7, C(coul)], [h + 2.4, .68, C(NACRE)], [h + 2.8, .5, C(NACRE)]]); anneau(4.6, 1.02, OR); }
    else if (genre === 'bouton') { this.#hublots(b, 6, h - 2, 1.7, 5, [0xffe0a0, 0xa8f0ff, 0xd0b4ff]);
      b.loft([[h - .4, 1.12, C(LILAS)], [h, 1.18, C(NACRE)], [h + 2.6, 1.12, C(NACRE)], [h + 3, 1.02, C(PECHE)], [h + 3.1, .3, C(PECHE)]]); for (let k = 0; k < 9;
      k++) { const a = PI * (1.2 - k * .175), r = l * .72; b.colle(poser(boite(.2, 1.1, .1), [0, 0, 0], [0, 0, a - PI / 2]), 0, cos(a) * r * .92,
      h + 1 + sin(a) * r * .5 + 1.6, .3 - p * .1, C(mixe(C(CYAN), C(ROSE), k / 8)), { lum: [k / 9, 3, 0], plat: true }); } anneau(5, 1.01, ROSE);
      anneau(h * .55, 1.012, CYAN); }
    else if (genre === 'capsule') { this.#hublots(b, 5.8, h * .5, 1.7, 5, [0xffe0a0, 0xffb8d8]);
      b.loft([[h * .56, 1.012, C(0x8fe8f4)], [h * .7, 1.012, C(0x7fc8f8)], [h * .84, 1.012, C(0x9ab0ff)], [h * .97, 1.012, C(0xc4a8ff)]], { ferme: false, lum: true,
      ph: [al(), 5, 0], K: 28 }); for (let k = 0; k < 7; k++) for (const f of [0, 1, 3]) b.colle(boite(.12, h * .42, .14, 1, 6, 1), f, (k - 3) * l * .13, h * .765, .1,
      C(0xffffff)); this.#terrasse(b, h * .54, 1.14, 14); dome(NACRE, 1); fleche(h + 3.4, 3); }
    else { for (let k = 0; k < 5; k++) for (const f of [0, 1, 2, 3]) b.colle(boite(.13, h - 6, .08, 1, 14, 1), f, (k - 2) * l * .18, 5 + (h - 6) / 2, .05, mixe(C(CYAN),
      C(ROSE), k / 4), { lum: [k * .12, 3, 0] }); this.#hublots(b, 5.8, h - 1, 2.2, 4, [0xffe0a0, 0xffb8d8, 0xa8f0ff]);
      b.loft([[h, 1.03, C(NACRE)], [h + .6, 1.03, C(NACRE)], [h + .6, .8, C(NACRE)], [h + 1.8, .6, C(LILAS)]]); fleche(h + 1.4, 6); }
    if (grand) { // rez-de-canal : grandes baies, marquise, ponton
      const n = 4; for (let k = 0; k < n; k++) b.colle(forme([[-.62, 0], [.62, 0], ...arc(.62, 0, PI, 8, 0, 1.7)], 0), 0, (k - 1.5) * l * .2, 1.7, .07, nuance(0xffa860,
        0xffe8b8, 0, 2.3), { lum: [al(), 0, 0] }); for (let k = 0; k < n; k++) b.colle(boite(.08, 2.2, .1), 0, (k - 1.5) * l * .2, 2.75, .08, C(NACRE));
      b.loft([[1.35, 1.0, C(LILAS)], [1.35, 1.2, C(LILAS)], [1.6, 1.2, C(NACRE)], [1.62, 1, C(NACRE)]], { ferme: false });
        b.loft([[1.42, 1.204, C(CYAN)], [1.52, 1.204, C(CYAN)]], { ferme: false, lum: true, ph: [0, 0, 0] }); const cs = C(choix([ROSE, 0x5a8cf0, 0x9a78e8, 0xff9a6a]));
        b.colle(poser(boite(l * .84, .16, 1.5, 10, 1, 1), [0, 0, 0], [.18, 0, 0]), 0, 0, 4.35, .7, x => floor(x / l * 11.9 + 20) % 2 ? cs : C(0xffffff), { plat: true });
      for (let k = 0; k < 7; k++) { const a = (k - 3) * l * .13, c = C(choix([0x4fa88c, 0x74c08a, 0x3f8f94])); for (let q = 0; q < 4;
        q++) b.colle(boule(al(.2, .38), 8, 6), 0, a + al(-.45, .45), 1.75 + al(0, .3), .75 + al(-.12, .12), varie(c, .12)); for (let q = 0; q < 3;
        q++) b.colle(boule(.09, 5, 4), 0, a + al(-.4, .4), 2.05 + al(-.1, .15), 1.02, C(choix([0xff7ab8, 0xffd070, 0xffffff]))); } // haies fleuries
    } return b;
  }
  #tours() {
    const G = ['egal', 'capsule', 'faders', 'disques', 'vrille', 'bouton'], K = [NACRE, PECHE, LILAS, MENTHE, AZUR, 0xf4d8f0];
    [[-1, 14, 0, 17, 2], [1, 15, 1, 14, 1], [-1, 4, 3, 13, 5], [1, 4.6, 0, 20, 0], [-1, -6.4, 4, 21, 4], [1, -6, 2, 15, 3], [-1, -16.6, 0, 18, 0], [1, -16.4, 5, 13, 1],
      [-1, -27, 1, 15, 3], [1, -27, 4, 22, 5], [-1, -37.2, 2, 16, 1], [1, -37.6, 0, 17, 2], [-1, -47.6, 5, 12, 4], [1, -48, 3, 14, 0], [-1, -58.4, 0, 15, 5], [1, -58.6, 1,
      13, 3]].forEach(([c, z, g, h, k], i) => this.#tour({ x: c * (20.4 + (i % 3) * .5), z, cote: c, l: 7.6 + (i % 2) * .5, p: 7.4, h, genre: G[g], coul: K[k], ry: al(-.06,
      .06) }));
    for (const [x, z, g, h, k] of [[-8, 50, 0, 22, 0], [2.5, 53, 1, 17, 1], [12.5, 50, 4, 24, 4], [-19, 26, 5, 16, 3], [19.5, 27, 2, 18, 2]]) this.#tour({ x, z,
      cote: abs(x) > 15 ? Math.sign(x) : 0, ry: abs(x) > 15 ? 0 : PI, l: 8.6, p: 8, h, genre: G[g], coul: K[k] });
    for (let i = 0; i < 9; i++) for (const c of [-1, 1]) this.#tour({ x: c * al(33, 38), z: 18 - i * 10.4 + al(-1.5, 1.5), cote: c, l: al(7.5, 9.5), p: 8, h: al(24, 40),
      genre: G[floor(al(0, 6))], coul: choix(K), seau: this.loin, grand: false });
  }
  #lointain() {
    const vers = (x, z, l, h, ry) => { const n = al() < .5 ? 2.3 : 4, b = new Bati(this, { x, z, y: EAU, base: EAU, ry, l, p: l, h, n, seau: this.loin,
      profil: al() < .5 ? t => 1.06 - .45 * t * t : t => 1 + .1 * sin(PI * t) }), c = C(choix([NACRE, LILAS, AZUR, PECHE])).lerp(C(0x7f8ad8), .45);
      b.loft([[-1, 1, c.clone().multiplyScalar(.6)], [h * .3, 1, c.clone().multiplyScalar(.8)], [h * .7, 1, c], [h, 1, c], [h + 1.6, .8, c], [h + 2.4, .3, c]], { K: 18 });
      const q = floor(al(0, 3)); if (q === 0) this.#egal(b, 0, l * .7, 3, h - 2, 5, { pas: 1.3 }); else if (q === 1) for (let y = 4; y < h - 1;
        y += 3) b.loft([[y, 1.01, C(choix([CYAN, ROSE, 0xffe0a0]))], [y + .5, 1.01, C(VIOLET)]], { ferme: false, lum: true, ph: [y * .07, 0, 0], K: 18 });
        else for (let k = 0; k < 4; k++) b.colle(boite(.25, h - 5, .1, 1, 5, 1), 0, (k - 1.5) * l * .2, h / 2 + 1, .05, C(choix([CYAN, ROSE, OR])), { lum: [k * .2, 3,
        0] }); };
    for (let i = 0; i < 26; i++) { const a = al(-2.6, 2.6); if (abs(a) < .6) continue; const R = al(56, 80); vers(sin(a) * R, -cos(a) * R - 6, al(6, 10), al(20, 48), -a); }
    for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, k = floor(i / 2); vers(s * (34 + k * 8.5) + al(-1, 1), -al(92, 112) + k * 1.4, al(6.5, 9), al(16, 34), 0); }
  }
  // ---------- la platine géante et son bras-pont ----------
  #archipel() {
    const o = { base: EAU }; for (const [x, z, e] of [[-26, -84, 1.5], [27, -82, 1.7], [-38, -92, 2], [41, -96, 2.2], [-17, -76, .9], [21, -70, .9]]) {
      this.repere.verse(poser(tour([[4.6, -.6], [4.4, .3], [3.2, 1.1], [1.6, 1.6], [0, 1.7]], 26), [x, EAU, z], [0, 0, 0], e), nuance(0x4a7a9a, 0x7ccaa0, EAU, EAU + 2 * e),
        o); const y = EAU + 1.5 * e; for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k ? 2.2 * e : 0;
        this.arbres.push([V(x + cos(a) * r, y + (k ? 1.6 : 2.9) * e, z + sin(a) * r * .7), (k ? 1.15 : 1.5) * e, al(.2, .8)]);
        if (k % 2 === 0) this.repere.verse(poser(cyl(.1 * e, .16 * e, 2 * e, 6), [x + cos(a) * r, y + .6 * e, z + sin(a) * r * .7]), C(0x5a3a6a), o); }
      for (let k = 0; k < 9; k++) { const a = k / 9 * P2; this.feu(poser(boule(.16 * e, 8, 6), [x + cos(a) * 4.2 * e, EAU + .55 * e, z + sin(a) * 4.2 * e]),
        C(k % 2 ? 0xffd08a : ROSE), [k / 9, 3, 0], o); } }
    for (const [x, z, c] of [[-9, -72, ROSE], [-13, -88, OR], [18, -90, CYAN], [-30, -72, VIOLET], [31, -70, ROSE]]) { this.repere.verse(poser(tour([[0, 0], [.6, .1], [.95,
      .55], [.85, .55], [0, .25]], 14), [x, EAU, z], [0, .2, 0], [2.1, 1, 1]), nuance(LILAS, 0xffffff, EAU, EAU + .5), o);
      for (const s of [-1, 1]) this.feu(poser(forme([[0, 0], [s * 1.5, .15], [0, 3.2]], 0), [x + s * .08, EAU + .7, z]), (a, b) => mixe(C(c), C(0xffffff), (b - EAU) / 9),
      [x * .1, 5, 0], o); }
  }
  #platine() {
    const X = -1, Y = 21.5, Z = -106, R = 24.5, o = { base: EAU }, d = (geo, c, ph) => { geo.translate(X, Y, Z);
      ph ? this.feu(geo, c, ph, o) : this.repere.verse(geo, c, o); };
    { const g = cyl(R + 1.5, R + 1.5, 2.4, 110); g.rotateX(PI / 2); g.translate(0, 0, -1.4); d(g, (x, y) => mixe(C(0x9a90dc), C(NACRE), lisse(-20, 22, y)));
      const t = new T.TorusGeometry(R + .8, .75, 10, 120); d(t, (x, y) => mixe(C(LILAS), C(0xffffff), lisse(-15, 20, y))); }
    { const g = new T.RingGeometry(8.4, R, 110, 26); g.translate(0, 0, -.1);
      d(g, (x, y) => { const a = Math.atan2(y, x), r = hypot(x, y), s = pow(abs(cos(a - .9)), 14) + .7 * pow(abs(cos(a + .75)), 20);
      return mixe(mixe(C(0x241f52), C(0x352c70), .5 + .5 * sin(r * 2.7)), C(0x8f8cf0), s * .75); }); }
    const anneau = (r, w, n, coul, k, tours) => { for (let i = 0; i < n; i++) { const a = i / n * P2, g = new T.RingGeometry(r, r + w, 1, 1, a, P2 / n * .84);
      g.translate(0, 0, .06); d(g, coul(i / n), [i / n * tours, k, 0]); } };
    anneau(R + .1, .75, 90, t => C(t % .1 < .05 ? 0xffffff : 0xffd0e8), 3, 6); anneau(21.6, .16, 60, () => C(CYAN), 3, 2); anneau(18.4, .16, 54, () => C(VIOLET), 3, 1);
      anneau(15.4, .16, 48, () => C(ROSE), 3, 2); anneau(12.2, .16, 40, () => C(OR), 3, 1); anneau(8.5, .3, 40, () => C(0xffffff), 0, 1);
    for (let i = 0; i < 72; i++) for (let k = 0; k < 7; k++) { const a = i / 72 * P2, r = 22.1 + k * .32, g = new T.PlaneGeometry(.2, 1.25); g.rotateZ(a);
      g.translate(cos(a) * r, sin(a) * r, .08); d(g, mixe(C(CYAN), C(ROSE), k / 6), [i % 36, 4, k / 7]); } // le bord du disque est un égaliseur circulaire
    this.halo3(X, Y, Z + 2, 38, 0x7a6cff, .3);
    // étiquette tournante
    const s = new Seau, fond = new T.CircleGeometry(8.3, 60); s.verse(fond, (x, y) => mixe(C(0xe0406c), C(0xf08a4a), lisse(-6, 6, y)), { ph: [0, 0, 0] }); for (let k = 0;
      k < 5; k++) { const w = 2 * Math.sqrt(max(0, 58 - pow((k - 2) * 1.5, 2)));
      s.verse(poser(boite(w, .13, .05), [0, (k - 2) * 1.5, .05]), C(0xffd8b0), { ph: [0, 0, 0] }); }
    for (const [x, y] of [[-4, 1.5], [-.2, 0], [3.8, 2.6]]) { s.verse(poser(new T.CircleGeometry(.95, 20), [x, y - 1.5, .09], [0, 0, .35], [1.25, .9, 1]), C(0x2a1550),
      { ph: [0, 0, 0] }); s.verse(poser(new T.PlaneGeometry(.22, 3.6), [x + 1.02, y + .4, .09]), C(0x2a1550), { ph: [0, 0, 0] });
      } s.verse(poser(new T.CircleGeometry(.6, 20), [0, 0, .12]), C(0xffffff), { ph: [0, 0, 0] });
    const e = this.etiquette = new T.Mesh(s.geo(), this.matFeu()); e.position.set(X, Y, Z + .3); e.frustumCulled = false; this.g.add(e);
    // bras : une passerelle qui s'élève du quai jusqu'au sillon
    const yq = niveau(-59), cr = this.bras = new T.CatmullRomCurve3([[6, yq + .05, -59], [7.2, yq + 1.2, -66], [10.8, yq + 4.4, -76], [13.4, yq + 8.4, -87], [13, yq + 12.6,
      -97], [10.4, yq + 15.6, -103.4]].map(q => V(...q)));
    const N = 90; for (let i = 0; i < N; i++) { const p = cr.getPoint((i + .5) / N), t = cr.getTangent((i + .5) / N), ry = Math.atan2(-t.x, -t.z), rx = Math.asin(t.y);
      const m = (g, c, ph) => { poser(g, [p.x, p.y, p.z], [rx, ry, 0]); ph ? this.feu(g, c, ph, o) : this.repere.verse(g, c, o); };
      m(boite(3.2, .4, .68), varie(NACRE, .03)); const u = boite(2.2, .5, .68); u.translate(0, -.4, 0); m(u, C(LILAS));
      for (const s of [-1, 1]) { const g = boite(.16, .1, .68); g.translate(s * 1.5, .3, 0); m(g, mixe(C(CYAN), C(ROSE), i / N), [i / 14, 3, 0]);
      if (i % 3 === 0) { const h = boite(.07, .95, .07); h.translate(s * 1.52, .6, 0); m(h, C(0xffffff)); } const k = boite(.1, .08, .68); k.translate(s * 1.52, 1.08, 0);
      m(k, C(0xffffff)); } }
    { const p = cr.getPoint(1), g = boite(4.2, 2.6, 4.4); poser(g, [p.x - .5, p.y + .4, p.z + .4], [.3, .5, 0]);
      this.repere.verse(g, nuance(ROSE, 0xffb4d0, p.y - 1, p.y + 2), o); this.feu(poser(new T.ConeGeometry(.6, 2, 12), [p.x - 1.4, p.y - 1.6, p.z - 1.4], [PI * .75, .4,
      0]), C(0xfff0b0), [0, 5, 0], o); this.halo3(p.x - 1.4, p.y - 1.8, p.z - .4, 5, 0xffc870, .7); }
    for (const t of [.3, .52, .74]) { const p = cr.getPoint(t); this.repere.verse(poser(tour([[1.5, 0], [.7, 1.2], [.42, (p.y - EAU) * .6], [.9, p.y - EAU - .6], [0,
      p.y - EAU - .6]], 16), [p.x, EAU, p.z]), nuance(0x8a86c4, NACRE, EAU, p.y), o); }
    { const p = [6, yq, -60]; for (const s of [-1, 1]) this.repere.verse(poser(tour([[0, 0], [1.0, 0], [1, .5], [.6, .9], [.55, 4.4], [.8, 4.8], [0, 5]], 18),
      [p[0] + s * 2.7, p[1], p[2]]), nuance(LILAS, 0xffffff, yq, yq + 5), o); const g = cyl(1.5, 1.5, 6.8, 26); g.rotateZ(PI / 2); g.translate(p[0], p[1] + 5.7, p[2]);
      this.repere.verse(g, (x, y) => mixe(C(0x6a62b0), C(NACRE), lisse(yq + 4.4, yq + 6.8, y)), o);
      for (const k of [-2.4, -1.2, 0, 1.2, 2.4]) { const r = new T.TorusGeometry(1.54, .07, 6, 30); r.rotateY(PI / 2); r.translate(p[0] + k, p[1] + 5.7, p[2]);
      this.feu(r, mixe(C(CYAN), C(ROSE), (k + 2.4) / 4.8), [k * .2, 3, 0], o); } } // contrepoids-portique
  }
  // ---------- cerisiers au néon et arbres en fibre optique ----------
  #jardins() {
    const cer = (x, z, e, y = niveau(z)) => { const w = al(0, 6), base = y - .04, pts = [[x, y, z], [x + .25 * cos(w), y + 1.1 * e, z], [x - .1, y + 2 * e, z + .15],
      [x + .1, y + 2.9 * e, z]]; this.mur(poser(tour([[0, .05], [.95, .05], [1.05, .5], [.9, .55], [0, .45]], 20), [x, y, z]), nuance(LILAS, 0xffffff, y, y + .5),
      { base }); { const t = new T.TorusGeometry(1.03, .045, 6, 28); t.rotateX(PI / 2); t.translate(x, y + .4, z); this.feu(t, C(ROSE), [w, 0, 0], { base }); }
      this.mur(tuyau(pts, .15 * e, 12, 8), C(0x5a3a6a), { base }); this.arbres.push([V(x, y + 3.8 * e, z), 1.25 * e, .5]); for (let k = 0; k < 5;
        k++) { const a = w + k * P2 / 5, f = [x + cos(a) * 1.35 * e, y + al(3, 3.7) * e, z + sin(a) * 1.35 * e];
        this.mur(tuyau([pts[2], [x + cos(a) * .6 * e, y + 2.6 * e, z + sin(a) * .6 * e], f], .07 * e, 6, 5), C(0x5a3a6a), { base });
        this.arbres.push([V(...f), al(.85, 1.1) * e, al(.2, .8)]); } this.obstacle(x, z, 1.05); };
    const fibre = (x, z, e, c0, c1, y = niveau(z)) => { const base = y - .04, a = C(c0), b = C(c1);
      this.mur(poser(tour([[0, 0], [.8, 0], [.85, .35], [.4, .55], [.16, 1.2], [.13, 2.1], [.22, 2.4], [0, 2.4]], 16), [x, y, z], [0, 0, 0], [1, e, 1]), nuance(0x8a86c4,
      0xffffff, y, y + 2), { base });
      const n = 38; for (let k = 0; k < n; k++) { const t = k * 2.399, r = e * al(.7, 2.1), H = y + 2.3 * e, h = al(1.1, 2.4) * e, q = [[x, H, z], [x + cos(t) * r * .35,
        H + h * .75, z + sin(t) * r * .35], [x + cos(t) * r * .8, H + h * .9, z + sin(t) * r * .8], [x + cos(t) * r * 1.12, H + h * .9 - r * .55, z + sin(t) * r * 1.12]],
        l = tuyau(q, .02 * e, 9, 3); this.feu(l, (X, Yy) => mixe(a, b, hypot(X - x, 0) / r), [k * .13, 3, 0], { base });
        this.feu(poser(new T.OctahedronGeometry(.085 * e, 0), q[3]), mixe(b, C(0xffffff), .35), [k * .37, 5, 0], { base });
        } this.halo3(x, y + 3.4 * e, z, 2.6 * e, c1, .34); this.obstacle(x, z, .85); };
    this.cerisier = cer; cer(-9.5, 15.6, 1); cer(-11.8, 13.6, .8); cer(12.7, 9.6, .9); cer(-9.6, -5.2 + 13.4, .8); fibre(9.7, 6.8, .95, 0x5fd8ff, 0xb48cff);
      cer(-13.6, -4.2, .85); fibre(9.7, -4.6, 1, 0xff8ac8, 0xffd890); fibre(-13.6, -8, .8, 0x7ff0e0, 0x6fb0ff); cer(9.6, -8.2, .8);
      fibre(-9.7, -11.2 + 1, .9, 0xb48cff, 0xff8ac8);
    cer(13.8, -20, .85); fibre(13.8, -24.1, .85, 0x5fd8ff, 0xffa0d8); cer(9.5, -18.6, .9); fibre(-13.6, -23.8, .8, 0xffd890, 0xff8ac8); cer(-13.4, -20.5, .8);
      cer(-9.6, -26.2, .85); fibre(-9.7, -32.8, 1, 0x7ff0e0, 0xb48cff); cer(-13.6, -36.2, .85); fibre(-13.7, -40, .85, 0x5fd8ff, 0xffd890); cer(9.6, -37, .9);
      cer(13.6, -37, .9); fibre(9.8, -40.6 - 1, .9, 0xff8ac8, 0x8fd8ff); cer(-9.7, -54.6, 1.05); fibre(9.7, -55.4, 1, 0x7ff0e0, 0xff8ac8); cer(9.6, 18.6, 1);
      cer(12.8, 13.4, .8);
    cer(-7.5, 27, 1.15); cer(7.5, 28, 1.15); fibre(-9, 33, 1.1, 0x5fd8ff, 0xff8ac8); fibre(9, 34, 1.1, 0xffd890, 0xb48cff);
  }
  // ---------- monorail suspendu : une boucle, trois rames ----------
  #rail() {
    const y = 11.4, P = [[14.6, 30], [14.8, 10], [14.6, -12], [14.8, -34], [14.6, -54], [20, -74], [33, -94], [38, -112], [24, -122], [0, -124], [-24, -122], [-38, -112],
      [-33, -94], [-20, -74], [-14.6, -54], [-14.8, -32], [-14.6, -10], [-14.8, 12], [-14.4, 31], [-7, 40], [6, 40]], cr = this.voie = new T.CatmullRomCurve3(P.map(([x, z],
      i) => V(x, y + sin(i * 1.3) * .6, z)), true); cr.arcLengthDivisions = 400;
    const L = cr.getPoints(320).map(p => [p.x, p.y, p.z]), o = { base: EAU }; this.mur(tuyau(L, .2, 380, 6, true), C(0xffffff), o);
      this.feu(tuyau(L.map(([a, b, c]) => [a, b - .24, c]), .05, 260, 4, true), (a, b, c) => mixe(C(CYAN), C(VIOLET), .5 + .5 * sin(c * .1)), [0, 0, 0], o);
    for (let i = 0; i < 34; i++) { const p = cr.getPointAt(i / 34), t = cr.getTangentAt(i / 34), s = V(-t.z, 0, t.x).normalize(),
      k = p.x * s.x + (p.z + 18) * s.z > 0 ? 1 : -1, e = [p.x + s.x * k * 1.5, p.z + s.z * k * 1.5];
      this.mur(tuyau([[e[0], EAU - .5, e[1]], [e[0], y - 2.5, e[1]], [e[0] - s.x * k * .3, y + .9, e[1] - s.z * k * .3], [p.x, p.y + .15, p.z]], .17, 16, 7),
      nuance(0x8a86c4, 0xffffff, EAU, y), o); }
    const c = new Seau, f = new Seau, W = 1.7, H = 1.75, D = 4.6, F = { ph: [0, 0, 0] }, section = (z, e) => { const r = []; for (let k = 0; k <= 24;
      k++) { const a = k / 24 * P2, q = .5; r.push([Math.sign(cos(a)) * pow(abs(cos(a)), q) * W / 2 * e, Math.sign(sin(a)) * pow(abs(sin(a)), q) * H / 2 * e, z]);
      } return r; }, S = [[-D / 2, .3], [-D / 2 + .15, .72], [-D / 2 + .6, .95], [0, 1], [D / 2 - .6, .95], [D / 2 - .15, .72], [D / 2, .3]], v = [], I = [];
      S.forEach(([z, e]) => section(z, e).forEach(q => v.push(...q))); for (let i = 0; i < S.length - 1; i++) for (let k = 0; k < 24;
      k++) { const a = i * 25 + k, b = a + 25; I.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(I); g.computeVertexNormals(); g.translate(0, -1.75, 0);
      c.verse(g, (a, b) => b < -2.15 ? C(0x7fb8f4) : C(0xffffff)); c.verse(poser(boite(.5, .75, 1.6), [0, -.6, 0]), C(LILAS)); for (const s of [-1, 1]) for (let k = 0;
      k < 4; k++) f.verse(poser(new T.PlaneGeometry(.78, .72), [s * (W / 2 + .012), -1.6, (k - 1.5) * .92], [0, s * PI / 2, 0]), C(0xffdc9a), F);
      for (const s of [-1, 1]) f.verse(poser(boite(.02, .09, 3.9), [s * (W / 2 + .01), -2.2, 0]), C(ROSE), F);
      for (const s of [-1, 1]) f.verse(poser(new T.PlaneGeometry(.9, .6), [0, -1.65, s * (D / 2 - .07)], [0, s > 0 ? 0 : PI, 0]), C(0xfff4d0), F);
    const nb = 9; this.rames = [new T.InstancedMesh(c.geo(), this.matMur(), nb), new T.InstancedMesh(f.geo(), this.matFeu(), nb)];
      for (const m of this.rames) { m.frustumCulled = false; this.g.add(m); } this.rames[0].castShadow = true; this.tRail = 0; this.vivre(0, 0);
  }
  vivre(dt, t) { // trains, étiquette du disque
    if (!this.rames) return; this.tRail += dt * this.vie; const L = this.lgRail ??= this.voie.getLength(), o = new T.Object3D; for (let i = 0; i < 9;
      i++) { const u = (((.05 + floor(i / 3) / 3 + (this.tRail * 7 + (i % 3) * 4.75) / L) % 1) + 1) % 1, p = this.voie.getPointAt(u), q = this.voie.getTangentAt(u);
      o.position.copy(p); o.lookAt(p.x + q.x, p.y + q.y, p.z + q.z); o.updateMatrix(); this.rames.forEach(m => m.setMatrixAt(i, o.matrix));
      } this.rames.forEach(m => { m.instanceMatrix.needsUpdate = true; });
    if (this.etiquette) this.etiquette.rotation.z = -this.tRail * .35 + .2;
  }
  // ---------- mobilier : diapasons lumineux, bancs-claviers, bornes, enseignes ----------
  #mobilier() {
    const lampad = (x, z) => { const y = niveau(z), o = { base: y - .04 };
      this.mur(poser(tour([[0, 0], [.34, 0], [.3, .22], [.1, .4], [.08, 2.6], [0, 2.6]], 12), [x, y, z]), nuance(0x8a86c4, 0xffffff, y, y + 1.5), o);
      this.mur(tuyau([[x - .42, y + 4.9, z], [x - .42, y + 3.3, z], [x, y + 2.6, z], [x + .42, y + 3.3, z], [x + .42, y + 4.9, z]], .075, 26, 7), C(0xffffff), o);
      this.feu(poser(boule(.3, 14, 10), [x, y + 4.0, z]), C(0xfff0c8), [abs(z) * .07, 5, 0], o); this.halo3(x, y + 4, z + .1, 1.6, 0xffc890, .55);
      this.flaque(x * .86, y + .035, z, 3.2, 0xb8a0ff, .4); this.obstacle(x, z, .32); };
    for (const [s, z] of [[-1, 11], [1, 14.6], [-1, 4], [1, 1.6], [-1, -2.4], [1, -12], [-1, -16.4], [1, -25.2], [-1, -29.4], [1, -31.6 - 1.6], [-1, -40.6 - .6], [1,
      -44.6], [-1, -49], [1, -51.6]]) lampad(s * 10.15, z);
    const banc = (x, z) => { const y = niveau(z), o = { base: y - .04 }; for (let k = 0; k < 7;
      k++) this.mur(poser(boite(.75, .16, .38), [x, y + .62, z + (k - 3) * .4]), C(0xffffff), o);
      for (const k of [-2, -1, 1, 2, 3]) this.mur(poser(boite(.42, .1, .2), [x + Math.sign(x) * .16, y + .74, z + (k - .5) * .4]), C(ENCRE), o);
      this.mur(poser(boite(.5, .55, 2.5), [x, y + .28, z]), C(LILAS), o); this.feu(poser(boite(.8, .05, 2.86), [x, y + .52, z]), C(CYAN), [z, 0, 0], o);
      this.obstacle(x, z, .5, 1.5); }; banc(-10, 1); banc(10, -28.4); banc(-10, -45.4); banc(10, -15);
    // casque audio géant enjambant la promenade derrière l'arrivée, et portique d'entrée
    { const z = 21, y = niveau(z), o = { base: EAU }; this.mur(tuyau(arc(11.6, PI * 1.02, -.02 * PI, 24, 0, 3.6).map(([a, b]) => [a, y + b, z]), .55, 60, 12), nuance(LILAS,
      0xffffff, y + 3, y + 15), o); this.feu(tuyau(arc(11.0, PI, 0, 24, 0, 3.6).map(([a, b]) => [a, y + b, z]), .08, 60, 6), x => mixe(C(CYAN), C(ROSE), (x + 11) / 22), [0,
      0, 0], o); for (const s of [-1, 1]) { const g = cyl(2.5, 2.5, 1.7, 28); g.rotateZ(PI / 2); g.translate(s * 11.9, y + 2.7, z);
      this.mur(g, nuance(0x8a86c4, 0xffffff, y, y + 5), o); const c = cyl(2.1, 1.8, .7, 28); c.rotateZ(PI / 2); c.translate(s * 10.9, y + 2.7, z);
      this.mur(c, C(0x5a4f9c), o); const r = new T.TorusGeometry(2.5, .1, 6, 36); r.rotateY(PI / 2); r.translate(s * 12.6, y + 2.7, z);
      this.feu(r, C(s > 0 ? ROSE : CYAN), [0, 5, 0], o); } }
    // enseignes de mots au-dessus de l'eau
    for (const [s, z, m, col] of [[-1, -11.4, 'ONDES', CYAN], [1, -11, 'REVE', ROSE], [1, -32.4, 'LUMEN', OR], [-1, -32, 'NOTES', VIOLET], [-1, 9, 'MI',
      ROSE]]) { const x = s * 15.6, y = EAU, o = { base: y }, H = m.length * 1.35, Y = 2.4 + H;
      this.mur(poser(boite(1.55, H + .7, .24), [x, y + Y - H / 2 + .4, z]), C(0x2f2a66), o); this.mur(poser(cyl(.1, .14, 3, 8), [x, y + 1.2, z]), C(NACRE), o);
      for (const g of neon(mot(m, true), .055, 1.05)) { g.translate(x - .32, y + Y - .7, z + .2); this.feu(g, C(col), [abs(z) * .1, 2, 0], o);
      } for (const k of [-1, 1]) this.feu(poser(boite(.06, H + .7, .3), [x + k * .8, y + Y - H / 2 + .4, z]), C(col), [0, 0, 0], o);
      this.halo3(x, y + Y - H / 2, z + .4, H * .7, col, .28); }
    // grandes notes flottantes et cercles d'onde
    const holo = (x, y, z, e, d, c) => { const add = g => { const n = g.attributes.position.count; this.holos.verse(g, C(c), { ph: [0, 0, 0] }); const q = this.holos;
      for (let k = q.nb - n; k < q.nb; k++) { q.h[k * 3] = x; q.h[k * 3 + 1] = y; q.h[k * 3 + 2] = z;
      } }, tete = (a, b) => forme(Array.from({ length: 18 }, (_, i) => { const t = i / 18 * P2, u = cos(t) * .42, v = sin(t) * .28;
      return [a + u * .94 - v * .34, b + u * .34 + v * .94]; }), .1);
      const L = d ? [tete(-.6, -.9), tete(.75, -.65), poser(boite(.1, 2.1, .1), [-.22, .2, .05]), poser(boite(.1, 2.1, .1), [1.13, .45, .05]), forme([[-.27, 1.0], [1.18,
        1.25], [1.18, 1.62], [-.27, 1.37]], .1)] : [tete(0, -.95), poser(boite(.1, 2.3, .1), [.38, .15, .05]), forme([[.33, 1.3], [.6, .85], [1.05, .55], [.95, -.05], [.85,
        .35], [.33, .75]], .1)]; for (const g of L) { g.scale(e, e, e); g.translate(x, y, z); add(g);
        } for (const r of [1.5, 1.75]) { const t = new T.TorusGeometry(r * e, .025 * e, 4, 40); t.rotateX(PI / 2 - .2); t.translate(x, y - .1, z); add(t); } };
    [[-12.8, 5.6, 7, 1.1, 1, CYAN], [12.8, 6.4, 1, 1.15, 0, ROSE], [-12.8, 6, -13.6, 1.2, 0, OR], [12.9, 6.6, -13, 1.1, 1, VIOLET], [-12.9, 6.6, -29, 1.2, 1, ROSE], [12.8,
      6.6, -30, 1.1, 0, CYAN], [-12.6, 7, -46, 1.5, 0, CYAN], [12.6, 7.2, -48, 1.5, 1, ROSE], [-6.5, 8.6, -63, 1.9, 1, OR]].forEach(a => holo(...a));
    // nénuphars-vinyles et lanternes sur le canal
    for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * al(11.6, 16), z = al(-58, 20), r = al(.35, .8), o = { base: EAU + .03 };
      if (QUAIS.some(q => q[0] === s && abs(q[1] - z) < 3.6)) continue; this.mur(poser(cyl(r, r, .06, 18), [x, EAU + .06, z]), C(i % 3 ? 0x4fa88c : 0x3a3470), o);
      this.feu(poser(i % 3 ? new T.IcosahedronGeometry(.16, 1) : cyl(.18, .18, .1, 12), [x, EAU + .18, z]), C(i % 3 ? 0xff9ad0 : 0x7fe8f4), [i * .17, 5, 0], o); }
  }
  #hologrammes() {
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U, ...this.u },
      vertexShader: `attribute vec3 color,ph;varying vec3 c;varying float y,a;uniform float uT,uR,uVie;uniform vec3 uC;void main(){vec3 d=position-ph;float t=uT*.6+ph.z;
      d.xz=mat2(cos(sin(t)*.9),sin(sin(t)*.9),-sin(sin(t)*.9),cos(sin(t)*.9))*d.xz;vec3 p=ph+d;p.y+=sin(uT*1.1+ph.z)*.25;c=color;y=p.y;
      a=1.-smoothstep(-1.,1.,length(ph.xz-uC.xz)-uR);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 c;varying float y,a;uniform float uT,uVie,uNt;void main(){float s=.62+.38*smoothstep(.3,.6,abs(fract(y*5.-uT*.7)-.5)*2.);
        gl_FragColor=vec4(c*s*(.55+.35*uNt)*a*uVie+vec3(.025,.03,.045)*(1.-a*uVie),1.);}` });
    const o = new T.Mesh(this.holos.geo(), m); o.frustumCulled = false; o.renderOrder = 3; this.g.add(o);
  }
  #petales() { const n = floor(170 * this.dense), p = new Float32Array(n * 3), d = new Float32Array(n * 2); for (let i = 0; i < n;
    i++) { p.set([al(-14, 14), 0, al(-58, 20)], i * 3); d.set([al(), al(0, 9)], i * 2); }
    this.points(p, { d: [d, 2] }, `attribute vec2 d;varying float a,r;uniform float uT,uP,uR,uVie;uniform vec3 uC;void main(){float f=fract(d.x+uT*.05);
      vec3 w=position+vec3(sin(uT*.5+d.y)*1.2+f*2.,7.5-f*7.,cos(uT*.4+d.y)*.8);r=uT*1.5+d.y;
      a=smoothstep(0.,.1,f)*(1.-smoothstep(.9,1.,f))*uVie*(1.-smoothstep(-1.,1.,length(w.xz-uC.xz)-uR));vec4 m=modelViewMatrix*vec4(w,1.);gl_PointSize=uP*130./-m.z;
      gl_Position=projectionMatrix*m;}`,
      `varying float a,r;uniform sampler2D uM;void main(){vec2 v=gl_PointCoord*2.-1.;v=mat2(cos(r),sin(r),-sin(r),cos(r))*v;v.y*=1.6+.8*sin(r*1.3);
        float f=1.-smoothstep(.75,.9,length(v));gl_FragColor=vec4(1.,.62,.8,f*a*.95);\n#include <colorspace_fragment>\n}`, T.NormalBlending); }
  #aurore() { // grands voiles de lumière au-dessus de la ville
    const P = [], q = [], I = []; [[130, 24, 34, 0], [124, 36, 36, 1.7], [132, 52, 36, 3.1]].forEach(([R, y, h, s], j) => { const n = 90, o = P.length / 3; for (let i = 0;
      i <= n; i++) { const u = i / n, a = (u - .5) * 2.9 + (j - 1) * .2, r = R + sin(u * 9 + s) * 7, yy = y + sin(u * 6 + s) * 9;
      P.push(sin(a) * r, yy, -cos(a) * r, sin(a) * r * .93, yy + h, -cos(a) * r * .93); q.push(u, 0, s, u, 1, s); if (i < n) { const k = o + i * 2;
      I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } });
    const g = new T.BufferGeometry; g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 3)); g.setIndex(I);
      const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { ...U, ...this.u },
      vertexShader: `attribute vec3 q;varying vec3 v;uniform float uT;void main(){v=q;vec3 p=position;p.y+=sin(q.x*11.+uT*.25+q.z)*3.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec3 v;uniform float uT,uVie,uNt;
        ${BRUIT}\nvoid main(){float r=nv(vec2(v.x*46.+uT*.12,v.z))*.6+nv(vec2(v.x*120.-uT*.2,v.z+4.))*.4,b=nv(vec2(v.x*6.+uT*.06,v.z*3.));
        float k=smoothstep(0.,.14,v.y)*pow(1.-v.y,1.5)*(.12+1.5*r*r)*smoothstep(.22,.7,b)*smoothstep(0.,.1,v.x)*smoothstep(1.,.9,v.x);
        vec3 c=mix(vec3(.18,1.,.72),vec3(.55,.35,1.),smoothstep(.1,.6,v.y));c=mix(c,vec3(1.,.35,.7),smoothstep(.55,1.,v.y));
        gl_FragColor=vec4(c*k*(.03+.97*uVie)*(.05+1.15*uNt*uNt),1.);}` });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 1; this.g.add(o);
  }
}
export function creer(scene, { dense = 1 } = {}) { const v = new Neonys(scene, { dense }); v.heure(21); v.etat(1, 90, 0, 0); return v.region(LIEUX); }
