// Sunpatch Garden — mouse and keyboard input: tools, plots, end of day.
import { plotRect, toolRect, TOOLS } from './render.js';
import { plant, water, harvest, buySeed, endDay } from './world.js';

export function attachInput(canvas, g, fx, restart) {
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('mousemove', (e) => { fx.mouse = pos(e); });
  canvas.addEventListener('click', (e) => {
    const m = pos(e);
    for (let t = 0; t < TOOLS.length; t++) {
      const r = toolRect(t);
      if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) {
        if (TOOLS[t] === 'endday') { endDay(g); fx.burst(480, 200, '#ffd94d', 14); }
        else if (e.shiftKey && ['radish', 'tomato', 'sunflower', 'pumpkin'].includes(TOOLS[t])) buySeed(g, TOOLS[t]);
        else g.tool = TOOLS[t];
        return;
      }
    }
    for (let i = 0; i < g.plots.length; i++) {
      const r = plotRect(i);
      if (m.x >= r.x && m.x <= r.x + r.w && m.y >= r.y && m.y <= r.y + r.h) {
        g.selected = i;
        if (g.tool === 'can') { water(g, i); fx.burst(r.x + r.w / 2, r.y + 10, '#7ec8ff', 12); }
        else if (g.tool === 'hand') { if (harvest(g, i) > 0) fx.burst(r.x + r.w / 2, r.y + 20, '#ffd94d', 16); }
        else if (plant(g, i, g.tool)) fx.burst(r.x + r.w / 2, r.y + r.h - 14, '#8be08b', 10);
        return;
      }
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') { endDay(g); e.preventDefault(); }
    if (e.key === 'r' || e.key === 'R') restart();
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= TOOLS.length - 1) g.tool = TOOLS[n - 1];
  });
}
