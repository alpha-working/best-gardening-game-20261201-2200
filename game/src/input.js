// Keyboard and mouse input mapping for Rainledger Garden.
import { plotAtPoint, VIEW } from './render.js';
import { actOnPlot, endDay, moveGardenerToPlot, refillCan, seasonCrops } from './state.js';

export function bindGardenInput(canvas, state, onChange) {
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (VIEW.width / rect.width);
    const y = (event.clientY - rect.top) * (VIEW.height / rect.height);
    const index = plotAtPoint(x, y);
    if (index >= 0) {
      actOnPlot(state, index);
      onChange('act');
    }
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    const tools = { 1: 'plant', 2: 'water', 3: 'harvest', 4: 'inspect' };
    if (tools[key]) {
      state.tool = tools[key];
      onChange('tool');
      return;
    }
    if (key === 'q' || key === 'e') {
      cycleSeed(state, key === 'e' ? 1 : -1);
      onChange('seed');
      return;
    }
    if (key === ' ' || key === 'spacebar') {
      event.preventDefault();
      actOnPlot(state, state.selectedPlot);
      onChange('act');
      return;
    }
    if (key === 'enter' || key === 'n') {
      endDay(state);
      onChange('day');
      return;
    }
    if (key === 'r') {
      refillCan(state);
      onChange('refill');
      return;
    }
    const moves = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] };
    if (moves[key]) {
      event.preventDefault();
      const [dx, dy] = moves[key];
      const col = Math.min(3, Math.max(0, (state.selectedPlot % 4) + dx));
      const row = Math.min(2, Math.max(0, Math.floor(state.selectedPlot / 4) + dy));
      moveGardenerToPlot(state, row * 4 + col);
      onChange('move');
    }
  });
}

export function cycleSeed(state, delta) {
  const crops = seasonCrops(state);
  const at = Math.max(0, crops.findIndex((crop) => crop.id === state.selectedCrop));
  state.selectedCrop = crops[(at + delta + crops.length) % crops.length].id;
  state.tool = 'plant';
}
