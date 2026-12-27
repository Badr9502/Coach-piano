// Tempo, musique originale jouée par couches, notes de Lior et effets.
import { nat, demi } from './lecture.js';
export const FREQ = { Do: 261.63, Ré: 293.66, Mi: 329.63, Fa: 349.23, Sol: 392, La: 440, Si: 493.88 };
const hz = m => 440 * 2 ** ((m - 69) / 12);
// un thème par mouvement : cordes en la mineur, puis vents en mode de ré
const THEMES = [
  { basse: [45, 41, 48, 43], acc: [[57, 60, 64], [57, 60, 65], [55, 60, 64], [55, 59, 62]], chant: [69, 0, 72, 0, 71, 69, 0, 0, 65, 0, 69, 0, 72, 0, 0, 0, 67, 0, 76, 74, 0, 72, 0, 0, 71, 0, 67, 0, 62, 0, 64, 0] },
  { basse: [50, 43, 41, 45], acc: [[57, 62, 65], [55, 59, 62], [57, 60, 65], [57, 60, 64]], chant: [74, 0, 0, 76, 77, 0, 76, 0, 74, 0, 71, 0, 67, 0, 0, 0, 69, 0, 0, 72, 77, 0, 76, 74, 72, 0, 0, 71, 69, 0, 0, 0], vents: true },
  // la berceuse d'Aria : inachevée, puis entière à la toute fin
  { basse: [45, 43, 41, 48], acc: [[57, 60, 64], [55, 59, 62], [57, 60, 65], [55, 60, 64]], chant: [76, 0, 0, 77, 0, 0, 81, 0, 83, 0, 0, 81, 0, 0, 79, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { basse: [45, 43, 41, 48], acc: [[57, 60, 64], [55, 59, 62], [57, 60, 65], [55, 60, 64]], chant: [76, 0, 0, 77, 0, 0, 81, 0, 83, 0, 0, 81, 0, 0, 79, 0, 77, 0, 0, 0, 74, 0, 0, 0, 72, 0, 0, 0, 0, 0, 0, 0] },
];
export class Son {
  constructor() { this.ctx = null; this.tempo = 80; this.couches = 0; this.theme = 0; this.mode = 'calme'; this.vol = .8; this.sourdine = 1; this.dernierSon = -9; }
  demarrer() {
    if (this.ctx) { this.ctx.resume(); return; }
    const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
    this.maitre = c.createGain(); this.maitre.gain.value = this.vol;
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -12; this.maitre.connect(lim).connect(c.destination);
    this.musique = c.createGain(); this.musique.gain.value = .5; this.musique.connect(this.maitre);
    this.reverb = c.createConvolver(); const n = c.sampleRate * 2.4, b = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    this.reverb.buffer = b; const g = c.createGain(); g.gain.value = .32; this.reverb.connect(g).connect(this.maitre);
    const br = this.bruit = c.createBuffer(1, c.sampleRate, c.sampleRate), d = br.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.t0 = this.prochain = c.currentTime + .15; this.pas = 0;
    setInterval(() => this.#planifier(), 40); c.resume();
  }
  temps() { return this.ctx ? this.ctx.currentTime : 0; }
  get temps1() { return 60 / this.tempo; }
  // écart signé au temps le plus proche, en ms
  ecart(t) { const l = this.ctx?.outputLatency || 0, x = (t - l - this.t0) / this.temps1; return (x - Math.round(x)) * this.temps1 * 1000; }
  phase(t = this.temps()) { const x = (t - (this.ctx?.outputLatency || 0) - this.t0) / this.temps1; return x - Math.floor(x); }
  tempsApres(t) { return this.t0 + Math.ceil((t - this.t0) / this.temps1) * this.temps1; }
  changerTempo(v) { if (v !== this.tempo && this.ctx) { this.tempo = v; this.t0 = this.prochain; this.pas = 0; } }
  volume(v) { this.vol = v; if (this.ctx) this.maitre.gain.setTargetAtTime(v, this.temps(), .05); }
  baisser(oui) { this.sourdine = oui ? .2 : 1; if (this.ctx) this.musique.gain.setTargetAtTime(.5 * this.sourdine, this.temps(), .1); }
  pause() { this.ctx?.suspend(); } reprendre() { this.ctx?.resume(); }
  #planifier() {
    const c = this.ctx; if (c.state !== 'running') return;
    if (this.prochain < c.currentTime - .5) { const s = Math.ceil((c.currentTime - this.prochain) / this.temps1); this.prochain += s * this.temps1; this.pas += s * 2; }
    while (this.prochain < c.currentTime + .18) { this.#jouerTemps(this.pas, this.prochain); this.#jouerTemps(this.pas + 1, this.prochain + this.temps1 / 2); this.pas += 2; this.prochain += this.temps1; }
  }
  #jouerTemps(p, t) {
    const { basse: BASSE, acc: ACC, chant: CHANT, vents } = THEMES[this.theme], chanter = (h, v) => vents ? this.#voix(hz(h), t, this.temps1 * .95, v * .75, 'triangle', this.musique, .07, 1900) : this.#corde(hz(h), t, v, this.musique), m = (p >> 3) % 4, q = p % 8, n = this.couches, combat = this.mode !== 'calme', M = this.musique, d = this.temps1;
    if (q === 0) { this.#voix(hz(BASSE[m]), t, d * 3.8, .16, 'triangle', M, .3); if (n >= 1 || combat) ACC[m].forEach(x => this.#voix(hz(x - (combat ? 12 : 0)), t, d * 4, .035, 'sawtooth', M, .9, 700)); }
    if (n >= 1 && !combat) this.#corde(hz(ACC[m][[0, 1, 2, 1][q % 4]] + (q > 3 ? 12 : 0)), t, .07, M);
    if (n >= 2 && CHANT[p % 32]) chanter(CHANT[p % 32], .11);
    if (n >= 3 && q === 4) ACC[m].forEach(x => this.#voix(hz(x + 12), t, d * 2.5, .018, 'sine', M, .6));
    if (combat) {
      if (q % 2 === 0) this.#voix(hz(BASSE[m]), t, d * .4, .2, 'triangle', M, .01);
      if (q % 4 === 0) this.#tambour(t, .5); if (q % 4 === 2) this.#souffle(t, .12, 1800, .12); this.#souffle(t, .035, 7000, .04);
      if (this.mode === 'boss' && q % 2) this.#corde(hz(BASSE[m] + 25 - (p % 3)), t, .06, M);
      if (!n && CHANT[p % 32]) this.#corde(hz(CHANT[p % 32] - 12), t, .07, M);
    } else if (q % 2 === 0) this.#souffle(t, .012, 4200, .03);
  }
  #voix(f, t, dur, v, type, dest, att = .02, coupe = 2500) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(); o.type = type; o.frequency.value = f; l.frequency.value = coupe;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(att, dur * .5)); g.gain.linearRampToValueAtTime(.0001, t + dur);
    o.connect(l).connect(g).connect(dest); g.connect(this.reverb); o.start(t); o.stop(t + dur + .05);
  }
  #corde(f, t, v, dest) {
    const c = this.ctx, g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + 1.5); g.connect(dest); g.connect(this.reverb);
    [[1, 1], [2, .4], [3.01, .18], [5.02, .06]].forEach(([k, a]) => { const o = c.createOscillator(), h = c.createGain(); o.frequency.value = f * k; h.gain.setValueAtTime(a, t); h.gain.exponentialRampToValueAtTime(.001, t + 1.5 / k); o.connect(h).connect(g); o.start(t); o.stop(t + 1.6); });
  }
  #tambour(t, v) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g).connect(this.musique); o.start(t); o.stop(t + .3); }
  #souffle(t, v, f, dur, dest = this.musique) { const c = this.ctx, s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.bruit; l.type = 'bandpass'; l.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(l).connect(g).connect(dest); s.start(t, Math.random() * .5, dur + .05); }
  note(n, dans = 0, v = .34, octave = 1) { if (!this.ctx) return; const t = this.temps() + dans; this.dernierSon = Math.max(this.dernierSon, t); this.#corde(FREQ[nat(n)] * 2 ** ((demi(n) - demi(nat(n))) / 12) * octave, t, v, this.maitre); }
  grelot() { if (this.ctx) [88, 93, 91].forEach((m, i) => this.#corde(hz(m + Math.floor(Math.random() * 3)), this.temps() + i * .07, .035, this.maitre)); }
  motif(notes, pas = .42) { notes.forEach((n, i) => this.note(n, i * pas, .26)); }
  effet(nom) {
    if (!this.ctx) return; const t = this.temps(), M = this.maitre; this.dernierSon = t;
    if (nom === 'choc') { this.#tambour(t, .7); this.#souffle(t, .3, 900, .18, M); }
    if (nom === 'absorbe') this.#souffle(t, .35, 300, .3, M);
    if (nom === 'parade') { this.#corde(1568, t, .16, M); this.#corde(2093, t + .05, .12, M); }
    if (nom === 'orbe') [60, 64, 67, 72, 76].forEach((m, i) => this.#corde(hz(m), t + i * .09, .2, M));
    if (nom === 'accord') [48, 60, 64, 67, 72].forEach(m => this.#corde(hz(m), t, .2, M));
    if (nom === 'calme') [64, 69, 72, 76, 81].forEach((m, i) => this.#corde(hz(m), t + i * .16, .16, M));
    if (nom === 'porte') { this.#voix(55, t, 1.8, .3, 'sawtooth', M, .5, 300); [57, 64, 69, 76].forEach((m, i) => this.#corde(hz(m), t + i * .14, .2, M)); }
    if (nom === 'alerte') [50, 51, 56].forEach(m => this.#voix(hz(m), t, 1.1, .1, 'sawtooth', M, .03, 900));
    if (nom === 'chute') [57, 52, 48, 45].forEach((m, i) => this.#corde(hz(m), t + i * .3, .22, M));
    if (nom === 'refus') this.#voix(110, t, .16, .16, 'square', M, .01, 500);
  }
}
