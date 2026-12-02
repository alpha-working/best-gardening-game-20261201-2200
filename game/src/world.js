// Sunpatch Garden — the garden simulation: plots, water, soil, days (pure logic, testable).
import { CROPS, SEASON_DAYS, GOAL_COINS, priceOf } from './config.js';
import { makeRng } from './random.js';

export const BEDS = 3;
export const PER_BED = 4;

export function newGarden(seed = 1) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < BEDS * PER_BED; i++) {
    plots.push({ crop: null, age: 0, moisture: 1, richness: 2, fed: 0 });
  }
  const weather = [];
  for (let d = 0; d < SEASON_DAYS + 3; d++) weather.push(rng() < 0.3 ? 'rain' : (rng() < 0.5 ? 'sun' : 'cloud'));
  return {
    day: 1, coins: 60, plots, weather, over: false, won: false,
    seeds: { radish: 4, tomato: 2, sunflower: 1, pumpkin: 1 },
    harvested: { radish: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    earned: 0, tool: 'radish', selected: -1, message: 'Pick a seed, tap a bed. Water daily!',
  };
}

export function stageOf(plot) {
  if (!plot.crop) return -1;
  const c = CROPS.find((x) => x.id === plot.crop);
  const t = plot.age / c.growDays;
  return t >= 1 ? 3 : t >= 0.55 ? 2 : t >= 0.25 ? 1 : 0;
}

export function plant(g, i, cropId) {
  const p = g.plots[i];
  const c = CROPS.find((x) => x.id === cropId);
  if (g.over || p.crop || g.seeds[cropId] <= 0) return false;
  g.seeds[cropId]--; p.crop = cropId; p.age = 0; p.fed = 0;
  g.message = `${c.name} planted. Keep it watered!`;
  return true;
}

export function water(g, i) {
  const p = g.plots[i];
  if (g.over) return false;
  p.moisture = Math.min(3, p.moisture + 2);
  g.message = p.crop ? 'Watered. Watch it grow tonight.' : 'Soil soaked and ready.';
  return true;
}

export function harvest(g, i) {
  const p = g.plots[i];
  if (g.over || stageOf(p) !== 3) return 0;
  const c = CROPS.find((x) => x.id === p.crop);
  const richBonus = p.richness >= 2 ? 1.25 : 1;
  const coins = Math.round(priceOf(c, g.day) * richBonus);
  g.coins += coins; g.earned += coins; g.harvested[p.crop]++;
  p.crop = null; p.age = 0; p.richness = Math.max(0, p.richness - 1); // soil tires, fallow restores it
  g.message = `${c.name} sold for ${coins} coins!`;
  return coins;
}

export function buySeed(g, cropId) {
  const c = CROPS.find((x) => x.id === cropId);
  if (g.over || g.coins < c.seedCost) return false;
  g.coins -= c.seedCost; g.seeds[cropId]++;
  g.message = `Bought ${c.name} seed.`;
  return true;
}

// A day ends cleanly: rain waters, thirsty crops stall, fed crops grow, fallow soil recovers.
export function endDay(g) {
  if (g.over) return g;
  const rain = g.weather[g.day - 1] === 'rain';
  for (const p of g.plots) {
    if (rain) p.moisture = Math.min(3, p.moisture + 1);
    if (p.crop) {
      if (p.moisture > 0) { p.age++; p.fed++; }
      p.moisture = Math.max(0, p.moisture - 1);
    } else {
      p.richness = Math.min(3, p.richness + 1);
      p.moisture = Math.max(0, p.moisture - 1);
    }
  }
  g.day++;
  if (g.day > SEASON_DAYS) {
    g.over = true; g.won = g.earned >= GOAL_COINS;
    g.message = g.won ? 'Season complete — Sunpatch thrives!' : 'Season over. The garden rests.';
  } else {
    g.message = rain ? 'Rain watered the beds overnight.' : `Day ${g.day} dawns over Sunpatch.`;
  }
  return g;
}

export function gardenDigest(g) {
  return g.plots.map((p) => `${p.crop || '.'}:${p.age}:${p.moisture}:${p.richness}`).join('|') + `#${g.day}#${g.coins}#${g.earned}`;
}
