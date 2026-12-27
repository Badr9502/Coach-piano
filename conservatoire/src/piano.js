// Mode piano : reconnaît, une par une, les notes jouées devant le micro.
const CLASSES = { 0: 'Do', 2: 'Ré', 4: 'Mi', 5: 'Fa', 7: 'Sol', 9: 'La', 11: 'Si' }, NOIRES = { 1: 'Do♯', 3: 'Ré♯', 6: 'Fa♯', 8: 'Sol♯', 10: 'La♯' };
export function hauteur(buf, sr, seuil = .15) { // méthode YIN
  const max = Math.min(buf.length >> 1, Math.floor(sr / 60)), min = Math.floor(sr / 2100), w = buf.length - max, d = new Float32Array(max); let cumul = 0; d[0] = 1;
  for (let k = 1; k < max; k++) { let s = 0; for (let i = 0; i < w; i += 2) { const x = buf[i] - buf[i + k]; s += x * x; } cumul += s; d[k] = cumul ? s * k / cumul : 1; }
  for (let k = Math.max(2, min); k < max - 1; k++) if (d[k] < seuil) {
    while (k + 1 < max - 1 && d[k + 1] < d[k]) k++;
    const a = d[k - 1], b = d[k], c = d[k + 1], q = a - 2 * b + c; return sr / (k + (q ? (a - c) / (2 * q) : 0));
  }
  return 0;
}
export function nomNote(f, noires = false) { if (!f) return null; const m = 69 + 12 * Math.log2(f / 440), r = Math.round(m); return Math.abs(m - r) < .4 ? CLASSES[((r % 12) + 12) % 12] ?? (noires ? NOIRES[((r % 12) + 12) % 12] : null) : null; }
export class Piano {
  constructor(son, surNote) { this.son = son; this.surNote = surNote; this.retard = .12; this.actif = false; this.noires = false; }
  async activer() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('micro indisponible');
    this.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const c = this.son.ctx; this.an = c.createAnalyser(); this.an.fftSize = 4096; this.src = c.createMediaStreamSource(this.flux); this.src.connect(this.an);
    this.buf = new Float32Array(4096); this.fond = .004; this.arme = true; this.actif = true; this.son.baisser(true); this.boucle = setInterval(() => this.#ecouter(), 25);
  }
  arreter() { clearInterval(this.boucle); this.flux?.getTracks().forEach(t => t.stop()); this.src?.disconnect(); this.actif = false; this.son.baisser(false); }
  #niveau() { this.an.getFloatTimeDomainData(this.buf); let s = 0; for (let i = 3072; i < 4096; i++) s += this.buf[i] ** 2; return Math.sqrt(s / 1024); }
  #ecouter() {
    if (this.reglage || this.son.ctx.state !== 'running') return;
    const n = this.#niveau(), t = this.son.temps();
    if (t - this.son.dernierSon < .35) { this.debut = null; return; } // ne pas entendre les sons du jeu
    if (this.debut) { if (t - this.debut > .07) { const x = nomNote(hauteur(this.buf, this.son.ctx.sampleRate), this.noires); if (x) { this.surNote(x, this.debut - this.retard); this.debut = null; } else if (t - this.debut > .2) this.debut = null; } }
    else if (this.arme && n > Math.max(.012, this.fond * 3)) { this.debut = t; this.arme = false; this.pic = n; }
    if (!this.arme) { this.pic = Math.max(this.pic * .97, n * .9); if (n < this.pic * .7) this.arme = true; } else this.fond = this.fond * .98 + n * .02;
  }
  // joue 5 repères et mesure quand le micro les entend
  async regler() {
    this.reglage = true; const r = [];
    for (let k = 0; k < 5; k++) { const t = this.son.temps() + .25; this.son.note('La', .25, .5); let p = this.#niveau(); await new Promise(ok => { const h = setInterval(() => { const n = this.#niveau(), m = this.son.temps(); if (m > t && n > Math.max(.01, p * 3)) { r.push(m - t); clearInterval(h); ok(); } else if (m > t + .5) { clearInterval(h); ok(); } }, 5); }); await new Promise(ok => setTimeout(ok, 900)); }
    this.reglage = false; if (r.length < 3) return null; r.sort((a, b) => a - b); return this.retard = Math.min(.4, r[r.length >> 1]);
  }
}
