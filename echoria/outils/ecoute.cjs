// Écoute par la mesure : rend la musique hors ligne dans Chromium, écrit des .wav et affiche niveaux, crêtes et spectres.
// node outils/ecoute.cjs LOT [DOSSIER]    LOT : regions | couches | combats | boss | modes | echos | effets | raccords | justesse | direct
// Les fichiers sont servis depuis le disque : aucun serveur nécessaire. Trois navigateurs au plus à la fois sur la machine (même verrou que photo.cjs).
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [, , lot = 'regions', dossier = '/tmp/claude-0/s/771998644270/scratchpad/agents/musique'] = process.argv, racine = path.join(__dirname, '..'), SR = 44100;
const SEPT = ['sylvaria', 'jazzara', 'volkaris', 'nereide', 'solmara', 'neonys', 'noctaria'], TOUS = ['lyrea', 'sylpheo', 'drakhor', 'astreon', 'tambora', 'gravorn', 'violyn'];
const A = (t, f, ...a) => ({ t, f, a }); // à l'instant t, appeler son[f](...a)
const EFFETS = ['attaque', 'attaque_parfaite', 'charge', 'parade', 'esquive', 'touche', 'vaincu', 'victoire', 'defaite', 'soin', 'sort_terre', 'sort_eau', 'sort_feu',
  'sort_vent', 'sort_foudre', 'sort_lumiere', 'sort_ombre', 'ultime', 'menu', 'valider', 'refus', 'pas', 'porte', 'tresor', 'eveil', 'silence', 'note_gagnee', 'or'];
const LOTS = {
  regions: () => SEPT.map(r => [r, 22, [A(0, 'region', r), A(0, 'mode', 'explore'), A(0, 'couches', 4)]]),
  couches: () => SEPT.flatMap(r => [0, 1, 2, 3, 4].map(c => [`${r}-couche${c}`, 9, [A(0, 'region', r), A(0, 'mode', 'explore'), A(0, 'couches', c)]])),
  combats: () => [...SEPT, 'final'].map(r => [`${r}-combat`, 15, [A(0, 'region', r), A(0, 'mode', 'combat')]]),
  boss: () => [...SEPT, 'final'].flatMap(r => [1, 2, 3].map(p => [`${r}-boss${p}`, 9, [A(0, 'region', r), A(0, 'mode', 'boss'), A(0, 'phase', p)]])),
  modes: () => [['titre', 28, [A(0, 'mode', 'titre')]], ['conservatoire', 20, [A(0, 'mode', 'conservatoire')]],
    ['final', 16, [A(0, 'region', 'final'), A(0, 'mode', 'explore'), A(0, 'couches', 4)]], ['sylvaria-nuit', 20, [A(0, 'region', 'sylvaria'), A(0, 'mode', 'explore'),
    A(0, 'couches', 4), A(0, 'heure', 1)]]],
  echos: () => SEPT.map(r => [`${r}-echos`, 14, [A(0, 'region', r), A(0, 'mode', 'explore'), A(0, 'couches', 4), A(0, 'echos', TOUS)]]).concat([['pire-cas', 14,
    [A(0, 'region', 'volkaris'), A(0, 'mode', 'combat'), A(0, 'couches', 4), A(0, 'echos', TOUS), A(4, 'effet', 'ultime'), A(6, 'effet', 'sort_foudre'), A(7, 'effet', 'eveil'),
    A(8, 'motif', ['Do', 'Mi', 'Sol'])]]]),
  effets: () => EFFETS.map(e => [`effet-${e}`, e === 'eveil' ? 8 : ['victoire', 'defaite', 'ultime'].includes(e) ? 5 : 2.6, [A(0, 'mode', 'silence'), A(.2, 'effet', e)]]),
  raccords: () => [['raccords', 26, [A(0, 'region', 'sylvaria'), A(0, 'mode', 'explore'), A(0, 'couches', 2), A(4, 'couches', 4), A(7, 'mode', 'combat'), A(11, 'mode', 'boss'),
    A(14, 'phase', 2), A(17, 'phase', 3), A(20, 'mode', 'explore'), A(22, 'region', 'neonys')]],
    ['duel-avec-joueur', 14, [A(0, 'region', 'solmara'), A(0, 'mode', 'boss'), A(0, 'phase', 3), ...[0, 1, 2, 3, 4, 5, 6].map(i => A(4 + i * .5, 'note', ['Do', 'Ré', 'Mi', 'Fa',
      'Sol', 'La', 'Si'][i]))]], ['vers-silence', 8, [A(0, 'region', 'noctaria'), A(0, 'mode', 'combat'), A(4, 'mode', 'silence')]]],
  justesse: () => ['harpe', 'flute', 'guitareSolo', 'contrebasse', 'violon', 'cloche', 'piano',
    'oud'].map(i => [`juste-${i}`, 7.3, [A(0, 'mode', 'silence'), ...['Do', 'Ré', 'Mi', 'Fa', 'Sol', 'La', 'Si'].map((n, k) => A(.2 + k, 'note', n,
    { instrument: i, octave: i === 'contrebasse' ? 3 : 4 }))]]),
};

// ---- mesures ----
function fft(re, im) { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
  if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) for (let k = 0, d = l >> 1; k < d; k++) { const c = Math.cos(2 * Math.PI * k / l), s = -Math.sin(2 * Math.PI * k / l);
    for (let x = k; x < n; x += l) { const y = x + d, a = re[y] * c - im[y] * s, b = re[y] * s + im[y] * c; re[y] = re[x] - a; im[y] = im[x] - b; re[x] += a; im[x] += b; } } }
const BORNES = [30, 80, 160, 320, 640, 1280, 2560, 5120, 12000], N = 8192;
function spectre(x, de = 0, a = x.length) { const p = new Float64Array(N / 2); let n = 0; for (let i = de; i + N <= a; i += N) { const re = new Float64Array(N),
  im = new Float64Array(N); for (let k = 0; k < N; k++) re[k] = x[i + k] * (.5 - .5 * Math.cos(2 * Math.PI * k / N)); fft(re, im); for (let k = 1; k < N / 2;
  k++) p[k] += re[k] ** 2 + im[k] ** 2; n++; }
  const f = k => k * SR / N, tot = p.reduce((s, v) => s + v, 1e-20);
    return { bandes: BORNES.slice(1).map((h, i) => { let e = 0; for (let k = 1; k < N / 2; k++) if (f(k) >= BORNES[i] && f(k) < h) e += p[k]; return 100 * e / tot; }),
    centre: p.reduce((s, v, k) => s + v * f(k), 0) / tot, p }; }
const db = v => (20 * Math.log10(Math.max(v, 1e-6))).toFixed(1), rms = x => Math.sqrt(x.reduce((s, v) => s + v * v, 0) / x.length);
function mesurer(g, d) {
  const m = g.map((v, i) => (v + d[i]) / 2), t = SR / 4; let pic = 0, saut = 0, butee = 0, vides = 0, tranches = 0; for (const c of [g, d]) for (let i = 0; i < c.length;
    i++) { const a = Math.abs(c[i]); if (a > pic) pic = a; if (a > .56) butee++; if (i > 1) saut = Math.max(saut, Math.abs(c[i] - 2 * c[i - 1] + c[i - 2])); }
  for (let i = 0; i + t <= m.length; i += t) { tranches++; if (rms(m.subarray(i, i + t)) < 3e-4) vides++; }
  return { m, rms: Math.sqrt((rms(g) ** 2 + rms(d) ** 2) / 2), pic, saut, butee: 50 * butee / g.length, silence: 100 * vides / tranches,
    continu: m.reduce((s, v) => s + v, 0) / m.length, ...spectre(m) };
}
function wav(f, g, d) { const b = Buffer.alloc(44 + g.length * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + g.length * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36);
  b.writeUInt32LE(g.length * 4, 40);
  for (let i = 0; i < g.length; i++) { b.writeInt16LE(Math.round(g[i] * 32767), 44 + i * 4); b.writeInt16LE(Math.round(d[i] * 32767), 46 + i * 4); } fs.writeFileSync(f, b); }

// ---- dans la page ----
async function rendre({ duree, actions, SR }) {
  const { Son } = await import('/src/son.js'), ctx = new OfflineAudioContext(2, Math.round(duree * SR), SR), son = new Son({ ctx }), debut = performance.now(); let voix = 0;
  actions.filter(x => x.t === 0).forEach(x => son[x.f](...x.a)); son.demarrer(); const reste = actions.filter(x => x.t > 0);
  for (let t = .08; t < duree; t += .08) ctx.suspend(t).then(() => { while (reste.length && reste[0].t <= t) { const x = reste.shift(); son[x.f](...x.a); } son.planifier();
    voix = Math.max(voix, son.voix.filter(v => v.t <= ctx.currentTime && v.fin > ctx.currentTime).length); ctx.resume(); });
  const b = await ctx.startRendering(), code = k => { const u = new Uint8Array(b.getChannelData(k).buffer); let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
  return { g: code(0), d: code(1), voix, ms: performance.now() - debut };
}
// vrai contexte audio, en temps réel : régularité de l'horloge, coût du planificateur, continuité du tempo
async function direct() {
  const { Son } = await import('/src/son.js'), s = new Son(), attendre = ms => new Promise(r => setTimeout(r, ms)), r = []; s.region('sylvaria'); s.couches(4);
    s.echos(['lyrea', 'sylpheo', 'violyn']); s.demarrer(); const vrai = s.planifier.bind(s), couts = []; s.planifier = () => { const a = performance.now(); vrai();
    couts.push(performance.now() - a); };
  let avant = 0, recul = 0; const verif = async ms => { const fin = performance.now() + ms; while (performance.now() < fin) { const t = s.temps(), p = s.prochain(t), x = p - t;
    if (x <= 0 || x > s.duree1 + .01 && x > 1) recul++; if (p < avant - 1e-6) recul++; avant = p; if (Math.abs(s.ecart(p + s.latence)) > .01) recul++; await attendre(15); } };
  for (const [nom, f] of [['explore', () => s.mode('explore')], ['combat', () => s.mode('combat')], ['boss', () => s.mode('boss')], ['phase 2', () => s.phase(2)],
    ['jazzara', () => { s.mode('explore'); s.region('jazzara'); }], ['silence', () => s.mode('silence')]]) { f(); await verif(3000);
    r.push(`${nom} : temps ${(s.duree1 * 1000).toFixed(0)} ms, voix ${s.voix.length}`); }
  s.pause(); await attendre(200); const a = s.temps(); await attendre(300); const fige = s.temps() === a; s.reprendre(); await attendre(300); couts.sort((x, y) => x - y);
  return { r, recul, fige, reprise: s.temps() > a, etat: s.ctx.state, passages: couts.length, median: couts[couts.length >> 1], c95: couts[Math.floor(couts.length * .95)],
    max: couts.at(-1) };
}

(async () => {
  let place; for (; place === undefined;) { for (let k = 0; k < 3; k++) { const f = `/tmp/echoria-place-${k}`; try { fs.mkdirSync(f); place = f; break;
    } catch { try { if (Date.now() - fs.statSync(f).mtimeMs > 120000) fs.rmdirSync(f); } catch {} } } if (place === undefined) await new Promise(r => setTimeout(r, 700)); }
  let b; try {
    fs.mkdirSync(dossier, { recursive: true }); b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage(); p.on('console',
      m => console.log(m.text().slice(0, 500))); p.on('pageerror', e => console.log('ERREUR', e.stack.slice(0, 500)));
    await p.route('http://echoria.test/**', r => { const f = path.join(racine, new URL(r.request().url()).pathname);
      if (f.endsWith('.js') && f.startsWith(racine) && fs.existsSync(f)) return r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) });
      return r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }); });
    await p.goto('http://echoria.test/'); if (lot === 'direct') { console.log(JSON.stringify(await p.evaluate(direct), null, 1)); return; }
    const vus = []; let mauvais = 0; console.log('nom'.padEnd(22) +
      'RMS dB crête butée% muet% centre  saut voix  calcul | part d’énergie 30-80-160-320-640-1280-2560-5120-12000 Hz');
    for (const [nom, duree, actions] of LOTS[lot]()) {
      const r = await p.evaluate(rendre, { duree, actions, SR }), lire = s => { const x = Buffer.from(s, 'base64');
        return new Float32Array(x.buffer.slice(x.byteOffset, x.byteOffset + x.length)); }, g = lire(r.g), d = lire(r.d), m = mesurer(g, d); wav(path.join(dossier, nom + '.wav'),
        g, d); vus.push({ nom, ...m });
      const ok = m.pic < .95 && m.pic > .002 && Number.isFinite(m.rms); if (!ok) mauvais++;
      console.log(nom.padEnd(22) + `${db(m.rms).padStart(6)} ${m.pic.toFixed(3)} ${m.butee.toFixed(2).padStart(5)} ${m.silence.toFixed(0).padStart(4)}` +
        ` ${m.centre.toFixed(0).padStart(6)} ${m.saut.toFixed(3)} ${String(r.voix).padStart(3)} ${(r.ms / 1000).toFixed(1).padStart(5)} s | ` +
        `${m.bandes.map(x => x.toFixed(0).padStart(3)).join(' ')}${ok ? '' : '  <<< PROBLÈME'}`);
      if (lot === 'justesse') { const cible = [60, 62, 64, 65, 67, 69, 71].map(x => 440 * 2 ** ((x - 69 - (nom.endsWith('contrebasse') ? 12 : 0)) / 12));
        console.log('   écart en centièmes : ' + cible.map((f, k) => { const i = Math.round((.32 + k) * SR), M = 65536, re = new Float64Array(M), im = new Float64Array(M),
        L = Math.round(.6 * SR); for (let j = 0; j < L; j++) re[j] = m.m[i + j] * (.5 - .5 * Math.cos(2 * Math.PI * j / L)); fft(re, im);
        let mx = 0, ou = 0; for (let j = Math.floor(f * .94 * M / SR); j < f * 1.06 * M / SR; j++) { const e = re[j] ** 2 + im[j] ** 2;
          if (e > mx) { mx = e; ou = j; } } return (1200 * Math.log2(ou * SR / M / f)).toFixed(0); }).join(' ')); }
      if (lot === 'raccords') { const t = SR / 2, l = []; for (let i = 0; i + t <= m.m.length; i += t) l.push(db(rms(m.m.subarray(i, i + t))));
        console.log('   niveau par demi-seconde : ' + l.join(' ')); }
    }
    if (lot === 'regions') { let proche = [9, '']; for (let i = 0; i < 7; i++) for (let j = 0; j < i;
      j++) { const e = vus[i].bandes.reduce((s, x, k) => s + Math.abs(x - vus[j].bandes[k]), 0) / 200; if (e < proche[0]) proche = [e, vus[i].nom + ' / ' + vus[j].nom];
      } console.log(`Les deux régions au spectre le plus proche diffèrent de ${(proche[0] * 100).toFixed(0)} % de leur énergie : ${proche[1]}`); if (proche[0] < .08) mauvais++; }
    console.log(mauvais ? `${mauvais} PROBLÈME(S)` : 'Tout est dans les limites.'); process.exitCode = mauvais ? 1 : 0;
  } finally { await b?.close(); fs.rmdirSync(place); }
})();
