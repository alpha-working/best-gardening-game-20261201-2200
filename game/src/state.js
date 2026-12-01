// Deterministic garden state and rules for Rainledger Garden.
import { CROPS, cropById, cropsForSeason, dayInSeason, rainOnDay, seasonOfDay, stageOf } from './crops.js';

export const PLOT_COUNT = 12;
export const CAN_CAPACITY = 6;
export const COIN_GOAL = 150;

function blankPlot(index) {
  return { index, crop: null, age: 0, moisture: 0, pulse: 0 };
}

function inventoryWith(values) {
  const out = {};
  for (const crop of CROPS) out[crop.id] = values[crop.id] ?? 0;
  return out;
}

export function createGardenState() {
  const state = {
    day: 4,
    coins: 18,
    can: 5,
    tool: 'water',
    selectedPlot: 0,
    selectedCrop: 'pea',
    gardener: { x: 1, y: 0, facing: 1 },
    plots: Array.from({ length: PLOT_COUNT }, (_, index) => blankPlot(index)),
    seeds: inventoryWith({ pea: 4, lettuce: 5, carrot: 3, kale: 2, tomato: 2, corn: 1, basil: 2, pumpkin: 1, beet: 2, leek: 1, garlic: 1, greens: 2 }),
    harvest: inventoryWith({ pea: 2, lettuce: 1 }),
    status: 'Spring beds are alive: water dry soil, harvest Ready crops, then end the day.',
    banner: '',
    effects: [],
    totalHarvested: 3,
    totalPlanted: 9,
    withered: 0,
  };
  setPlot(state, 0, 'pea', 3, 1);
  setPlot(state, 1, 'lettuce', 1, 2);
  setPlot(state, 2, 'carrot', 0, 1);
  setPlot(state, 4, 'pea', 2, 1);
  setPlot(state, 5, 'lettuce', 2, 0);
  setPlot(state, 6, 'carrot', 3, 2);
  setPlot(state, 8, 'pea', 0, 0);
  setPlot(state, 9, 'carrot', 4, 1);
  setPlot(state, 10, 'lettuce', 0, 2);
  return state;
}

export function setPlot(state, index, cropId, age, moisture) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.age = age;
  plot.moisture = moisture;
  plot.pulse = 0;
  return plot;
}

export function currentSeason(state) {
  return seasonOfDay(state.day);
}

export function seasonCrops(state) {
  return cropsForSeason(currentSeason(state));
}

export function selectedPlot(state) {
  return state.plots[state.selectedPlot];
}

export function moveGardenerToPlot(state, index) {
  state.selectedPlot = index;
  state.gardener.x = index % 4;
  state.gardener.y = Math.floor(index / 4);
  state.gardener.facing = state.gardener.x < 2 ? 1 : -1;
}

export function plantSeed(state, index = state.selectedPlot) {
  const plot = state.plots[index];
  const crop = cropById(state.selectedCrop);
  moveGardenerToPlot(state, index);
  if (plot.crop) return setStatus(state, `Bed ${index + 1} already holds ${cropById(plot.crop).name}.`);
  if (!crop.seasons.includes(currentSeason(state))) return setStatus(state, `${crop.name} will not plant in this season.`);
  if (state.seeds[crop.id] <= 0) return setStatus(state, `No ${crop.name} seeds left. Buy one or sell harvest first.`);
  state.seeds[crop.id] -= 1;
  state.totalPlanted += 1;
  setPlot(state, index, crop.id, 0, plot.moisture);
  plot.pulse = 18;
  addEffect(state, index, `${crop.name} planted`);
  return setStatus(state, `Planted ${crop.name} in bed ${index + 1}. Water it before the day ends.`);
}

export function waterPlot(state, index = state.selectedPlot) {
  const plot = state.plots[index];
  moveGardenerToPlot(state, index);
  if (state.can <= 0) return setStatus(state, 'The watering can is empty. Press R or use Refill at the well.');
  state.can -= 1;
  plot.moisture = 2;
  plot.pulse = 18;
  addEffect(state, index, 'soaked');
  return setStatus(state, `Bed ${index + 1} is soaked. Damp soil carries into tomorrow.`);
}

export function harvestPlot(state, index = state.selectedPlot) {
  const plot = state.plots[index];
  moveGardenerToPlot(state, index);
  if (!plot.crop) return setStatus(state, `Bed ${index + 1} is empty. Plant a seed first.`);
  const crop = cropById(plot.crop);
  if (stageOf(plot) !== 'mature') return setStatus(state, `${crop.name} needs ${crop.days - plot.age} more watered night${crop.days - plot.age === 1 ? '' : 's'}.`);
  state.harvest[crop.id] += crop.yield;
  state.totalHarvested += crop.yield;
  addEffect(state, index, `+${crop.yield} ${crop.name}`);
  if (crop.regrow && crop.seasons.includes(currentSeason(state))) {
    plot.age = Math.max(0, crop.days - crop.regrow);
    plot.pulse = 18;
    return setStatus(state, `Harvested ${crop.yield} ${crop.name}. It will regrow if kept damp.`);
  }
  setPlot(state, index, null, 0, plot.moisture);
  plot.pulse = 18;
  return setStatus(state, `Harvested ${crop.yield} ${crop.name} into the basket.`);
}

export function actOnPlot(state, index = state.selectedPlot) {
  moveGardenerToPlot(state, index);
  if (state.tool === 'plant') return plantSeed(state, index);
  if (state.tool === 'water') return waterPlot(state, index);
  if (state.tool === 'harvest') return harvestPlot(state, index);
  const plot = state.plots[index];
  if (!plot.crop) return setStatus(state, `Bed ${index + 1}: empty ${moistureName(plot.moisture)} soil.`);
  const crop = cropById(plot.crop);
  return setStatus(state, `Bed ${index + 1}: ${crop.name}, ${stageOf(plot)}, ${moistureName(plot.moisture)} soil.`);
}

export function refillCan(state) {
  state.can = CAN_CAPACITY;
  state.banner = 'Can refilled at the well';
  return setStatus(state, 'Watering can refilled at the well.');
}

export function buySeed(state, cropId = state.selectedCrop) {
  const crop = cropById(cropId);
  if (!crop.seasons.includes(currentSeason(state))) return setStatus(state, `${crop.name} seed is not sold this season.`);
  if (state.coins < crop.seedCost) return setStatus(state, `Need ${crop.seedCost} coins for ${crop.name} seed. Sell harvest first.`);
  state.coins -= crop.seedCost;
  state.seeds[crop.id] += 1;
  state.selectedCrop = crop.id;
  return setStatus(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
}

export function sellHarvest(state) {
  let gained = 0;
  for (const crop of CROPS) {
    gained += state.harvest[crop.id] * crop.value;
    state.harvest[crop.id] = 0;
  }
  if (gained <= 0) return setStatus(state, 'The harvest basket is empty.');
  state.coins += gained;
  state.banner = `Sold harvest for ${gained} coins`;
  return setStatus(state, `Sold the harvest basket for ${gained} coins.`);
}

export function endDay(state) {
  const raining = rainOnDay(state.day);
  let grew = 0;
  for (const plot of state.plots) {
    if (plot.crop && (plot.moisture > 0 || raining)) {
      plot.age += 1;
      grew += 1;
    }
    plot.moisture = raining ? Math.max(plot.moisture - 1, 1) : Math.max(0, plot.moisture - 1);
    plot.pulse = Math.max(plot.pulse, plot.crop ? 10 : 0);
  }
  const oldSeason = currentSeason(state);
  state.day += 1;
  const newSeason = currentSeason(state);
  let witheredNow = 0;
  if (newSeason !== oldSeason) {
    for (const plot of state.plots) {
      if (!plot.crop) continue;
      const crop = cropById(plot.crop);
      if (!crop.seasons.includes(newSeason) && plot.age < crop.days) {
        setPlot(state, plot.index, null, 0, 0);
        witheredNow += 1;
      }
    }
    state.withered += witheredNow;
    const first = seasonCrops(state)[0];
    if (first) state.selectedCrop = first.id;
  }
  state.banner = `Day ${dayInSeason(state.day)}: ${grew} crop${grew === 1 ? '' : 's'} grew${raining ? ' in rain' : ''}`;
  if (witheredNow > 0) state.banner += `, ${witheredNow} withered`;
  return setStatus(state, `${state.banner}. ${rainOnDay(state.day) ? 'Rain is forecast today.' : 'Water dry beds before night.'}`);
}

export function moistureName(moisture) {
  return moisture >= 2 ? 'soaked' : moisture === 1 ? 'damp' : 'dry';
}

export function harvestValue(state) {
  return CROPS.reduce((sum, crop) => sum + state.harvest[crop.id] * crop.value, 0);
}

export function addEffect(state, plotIndex, text) {
  state.effects = [{ plotIndex, text, life: 70 }];
}

export function tickEffects(state) {
  for (const plot of state.plots) plot.pulse = Math.max(0, plot.pulse - 1);
  state.effects = state.effects.filter((effect) => {
    effect.life -= 1;
    return effect.life > 0;
  });
}

function setStatus(state, text) {
  state.status = text;
  return state;
}
