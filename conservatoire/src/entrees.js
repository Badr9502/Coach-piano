// Clavier, tactile et manette donnent les mêmes commandes.
// Les chiffres suivent l'ordre des touches affichées, de gauche à droite.
const AXES = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
export class Entrees {
  constructor(o) { // o : note, touche, action, cible, pause
    this.o = o; this.bas = new Set(); this.joy = [0, 0]; this.pad = [];
    addEventListener('keydown', e => {
      if (e.target.matches?.('input,select')) return;
      if (AXES[e.code]) { this.bas.add(e.code); e.preventDefault(); return; }
      if (e.repeat) return;
      const ch = /^(?:Digit|Numpad)([1-7])$/.exec(e.code); if (ch) o.touche(+ch[1] - 1, e.shiftKey);
      else if (e.code === 'Escape' || e.code === 'KeyP') o.pause();
      else if (e.code === 'Tab' && o.cible()) e.preventDefault();
      else if (['Space', 'Enter', 'KeyE'].includes(e.code) && !(e.target.matches?.('button') && e.target.offsetParent && !e.target.dataset.jeu)) { e.preventDefault(); o.action(); }
    });
    addEventListener('keyup', e => this.bas.delete(e.code)); addEventListener('blur', () => { this.bas.clear(); this.joy = [0, 0]; });
    const j = document.getElementById('joystick'), b = j.firstElementChild; let id = null;
    const m = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } this.joy = l < .15 ? [0, 0] : [x, y]; b.style.transform = `translate(${x * R * .6}px,${y * R * .6}px)`; };
    j.addEventListener('pointerdown', e => { id = e.pointerId; try { j.setPointerCapture(id); } catch {} m(e); }); j.addEventListener('pointermove', e => e.pointerId === id && m(e));
    for (const n of ['pointerup', 'pointercancel']) j.addEventListener(n, () => { id = null; this.joy = [0, 0]; b.style.transform = ''; });
  }
  axe() {
    let [x, z] = this.joy; for (const c of this.bas) { x += AXES[c][0]; z += AXES[c][1]; }
    const g = navigator.getGamepads?.().find?.(Boolean);
    if (g) {
      if (Math.hypot(g.axes[0], g.axes[1]) > .2) { x += g.axes[0]; z += g.axes[1]; }
      const haut = !!g.buttons[4]?.pressed, f = { 0: () => this.o.note('Do', haut), 1: () => this.o.note('Mi', haut), 2: () => this.o.note('Sol', haut), 3: () => this.o.note('La', haut), 5: () => this.o.action(), 4: () => this.o.cible(), 9: () => this.o.pause(), 14: () => this.o.note('Ré', haut), 12: () => this.o.note('Fa', haut), 15: () => this.o.note('Si', haut) };
      g.buttons.forEach((b, i) => { if (b.pressed && !this.pad[i]) f[i]?.(); this.pad[i] = b.pressed; });
    }
    const l = Math.hypot(x, z); return l > 1 ? [x / l, z / l] : [x, z];
  }
}
