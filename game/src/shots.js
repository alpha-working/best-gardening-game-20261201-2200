// Sunpatch Garden — deterministic screenshot scenes (?shot=cover|plant|harvest|finale).
import { plant, water, endDay, harvest } from './world.js';

function grow(g, days) { for (let d = 0; d < days; d++) { g.plots.forEach((p, i) => { if (p.crop) water(g, i); }); endDay(g); } }

export function applyShot(g, name) {
  g.seeds = { radish: 8, tomato: 6, sunflower: 5, pumpkin: 5 };
  if (name === 'plant') {
    plant(g, 0, 'radish'); plant(g, 1, 'tomato'); plant(g, 5, 'sunflower');
    g.tool = 'can'; g.selected = 1; g.message = 'Day 1: first seeds in warm soil.';
    return { x: 210, y: 190 };
  }
  if (name === 'harvest') {
    plant(g, 0, 'radish'); plant(g, 1, 'radish'); plant(g, 2, 'tomato'); plant(g, 4, 'tomato');
    plant(g, 5, 'sunflower'); plant(g, 8, 'sunflower'); plant(g, 9, 'pumpkin'); plant(g, 10, 'radish');
    grow(g, 5);
    harvest(g, 0); harvest(g, 10); g.tool = 'hand'; g.selected = 1;
    g.message = 'Harvest day — ripe crops pay coins!';
    return null;
  }
  if (name === 'finale') {
    plant(g, 0, 'pumpkin'); plant(g, 1, 'tomato'); plant(g, 2, 'sunflower'); plant(g, 3, 'radish');
    plant(g, 4, 'pumpkin'); plant(g, 6, 'tomato'); plant(g, 9, 'sunflower'); plant(g, 10, 'radish');
    grow(g, 12);
    g.plots.forEach((p, i) => { if (p.crop) harvest(g, i); });
    plant(g, 0, 'pumpkin'); plant(g, 1, 'sunflower'); plant(g, 2, 'tomato'); plant(g, 3, 'radish');
    plant(g, 4, 'tomato'); plant(g, 5, 'pumpkin'); plant(g, 6, 'radish'); plant(g, 7, 'sunflower');
    plant(g, 8, 'sunflower'); plant(g, 9, 'pumpkin'); plant(g, 10, 'tomato'); plant(g, 11, 'radish');
    grow(g, 3); water(g, 5);
    g.tool = 'can'; g.selected = 5; g.message = 'Harvestide gold — one week left!';
    return { x: 420, y: 300 };
  }
  // cover: a rich mid-season garden, every growth stage on show, can in hand
  plant(g, 0, 'pumpkin'); plant(g, 1, 'tomato'); plant(g, 4, 'sunflower'); plant(g, 8, 'radish');
  grow(g, 4);
  plant(g, 2, 'radish'); plant(g, 5, 'tomato'); plant(g, 9, 'sunflower'); plant(g, 10, 'pumpkin');
  grow(g, 2);
  plant(g, 3, 'radish'); plant(g, 6, 'tomato'); plant(g, 7, 'sunflower'); plant(g, 11, 'pumpkin');
  water(g, 6); water(g, 2);
  g.tool = 'can'; g.selected = 6; g.message = 'Watering the Ember Tomatoes.';
  return { x: 330, y: 262 };
}
