// Sunpatch Garden — entry point: wires world, rendering, input and particles together.
import { newGarden } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10);

let g = newGarden(seed);
const fx = {
  mouse: null, particles: [],
  burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      fx.particles.push({ x, y, vx: (Math.sin(i * 2.4) * 1.6), vy: -1 - (i % 5) * 0.5, r: 2 + (i % 3), color, life: 1 });
    }
  },
};
const shot = params.get('shot');
if (shot) {
  fx.mouse = applyShot(g, shot);
  if (g.tool === 'can') fx.burst(340, 270, '#7ec8ff', 8);
}
attachInput(canvas, g, fx, () => { g = newGarden(seed); });

let t = 0;
function frame() {
  t += 0.016;
  fx.particles = fx.particles.filter((p) => p.life > 0);
  for (const p of fx.particles) { p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life -= 0.02; }
  render(ctx, g, fx.particles, fx.mouse, t);
  requestAnimationFrame(frame);
}
frame();
