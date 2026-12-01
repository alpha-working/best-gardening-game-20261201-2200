// Rainledger Garden boot, HUD sync, screenshot states, and main loop.
import { SEASONS, cropById, dayInSeason, daysLeft, rainOnDay, seasonOfDay, stageOf, yearOfDay } from './crops.js';
import { buySeed, createGardenState, currentSeason, endDay, harvestPlot, harvestValue, moistureName, plantSeed, refillCan, seasonCrops, selectedPlot, sellHarvest, setPlot, tickEffects, waterPlot } from './state.js';
import { drawGarden } from './render.js';
import { bindGardenInput } from './input.js';
import { playGardenTone } from './audio.js';

const canvas = document.querySelector('#garden');
const ctx = canvas.getContext('2d');
const state = createGardenState();
applyShotState(new URLSearchParams(location.search).get('shot'));
let frame = 0;

bindGardenInput(canvas, state, (kind) => {
  playGardenTone(kind);
  syncHud();
});
bindButtons();
syncHud();
requestAnimationFrame(loop);

function loop() {
  frame += 1;
  tickEffects(state);
  drawGarden(ctx, state, frame);
  requestAnimationFrame(loop);
}

function bindButtons() {
  for (const button of document.querySelectorAll('[data-tool]')) {
    button.addEventListener('click', () => {
      state.tool = button.dataset.tool;
      playGardenTone('tool');
      syncHud();
    });
  }
  document.querySelector('#end-day').addEventListener('click', () => { endDay(state); playGardenTone('day'); syncHud(); });
  document.querySelector('#refill').addEventListener('click', () => { refillCan(state); playGardenTone('refill'); syncHud(); });
  document.querySelector('#buy-seed').addEventListener('click', () => { buySeed(state); playGardenTone('seed'); syncHud(); });
  document.querySelector('#sell').addEventListener('click', () => { sellHarvest(state); playGardenTone('harvest'); syncHud(); });
  document.querySelector('#reset').addEventListener('click', () => { Object.assign(state, createGardenState()); playGardenTone('day'); syncHud(); });
}

function syncHud() {
  const season = SEASONS[currentSeason(state)];
  const plot = selectedPlot(state);
  const crop = cropById(state.selectedCrop);
  setText('#season-badge', `${season.name} · Day ${dayInSeason(state.day)}/10 · Year ${yearOfDay(state.day)}`);
  setText('#goal', `Coins ${state.coins} / 150 · Basket value ${harvestValue(state)}`);
  setText('#status', state.status);
  setText('#footer-date', `${season.name} Day ${dayInSeason(state.day)} · ${rainOnDay(state.day) ? 'Rain today' : 'No rain today'} · ${10 - dayInSeason(state.day)} days left this season`);
  setText('#plot-info', plot.crop ? `Bed ${plot.index + 1}: ${cropById(plot.crop).name}, ${stageOf(plot)}, ${moistureName(plot.moisture)} soil${stageOf(plot) === 'mature' ? ', ready to harvest' : `, ${daysLeft(plot)} watered nights left`}` : `Bed ${plot.index + 1}: empty, ${moistureName(plot.moisture)} soil`);
  setText('#crop-info', `${crop.name}: ${crop.days} nights, yield ${crop.yield}, seed ${crop.seedCost}c, sells ${crop.value}c${crop.regrow ? `, regrows in ${crop.regrow}` : ''}`);
  setText('#can-info', `Watering can ${state.can}/6 · Tool ${state.tool}`);
  renderCalendar();
  renderInventory();
  for (const button of document.querySelectorAll('[data-tool]')) button.classList.toggle('active', button.dataset.tool === state.tool);
}

function renderCalendar() {
  const season = currentSeason(state);
  const today = dayInSeason(state.day);
  const dots = Array.from({ length: 10 }, (_, i) => {
    const day = state.day - today + i + 1;
    const cls = i + 1 === today ? 'today' : i + 1 < today ? 'past' : '';
    return `<span class="day-dot ${cls}" title="Day ${i + 1}${rainOnDay(day) ? ' rain' : ''}">${i + 1}${rainOnDay(day) ? '☂' : ''}</span>`;
  }).join('');
  document.querySelector('#calendar').innerHTML = `<strong>${SEASONS[season].name} calendar</strong><div class="day-row">${dots}</div><p>${seasonCrops(state).map((c) => c.name).join(' · ')}</p><p>${rainOnDay(state.day) ? 'Rain waters every bed tonight.' : 'No rain: soaked soil stays damp tomorrow.'}</p>`;
}

function renderInventory() {
  const seasonCropsList = seasonCrops(state);
  document.querySelector('#seeds').innerHTML = seasonCropsList.map((crop) => `<button class="seed ${state.selectedCrop === crop.id ? 'active' : ''}" data-seed="${crop.id}" aria-label="Select ${crop.name} seed">${crop.name} seed ×${state.seeds[crop.id]}</button>`).join('');
  for (const button of document.querySelectorAll('[data-seed]')) {
    button.addEventListener('click', () => {
      state.selectedCrop = button.dataset.seed;
      state.tool = 'plant';
      playGardenTone('seed');
      syncHud();
    });
  }
  const harvestRows = Object.entries(state.harvest).filter(([, n]) => n > 0).map(([id, n]) => `${cropById(id).name} ×${n}`).join(' · ') || 'basket empty';
  setText('#harvest', `Harvest: ${harvestRows}`);
  setText('#totals', `Planted ${state.totalPlanted} · Harvested ${state.totalHarvested} · Withered ${state.withered}`);
}

function setText(selector, text) {
  document.querySelector(selector).textContent = text;
}

function applyShotState(shot) {
  if (shot === 'harvest') {
    state.tool = 'harvest';
    harvestPlot(state, 0);
    harvestPlot(state, 5);
    state.selectedCrop = 'lettuce';
    plantSeed(state, 3);
    waterPlot(state, 8);
    endDay(state);
    state.banner = 'After harvest: new sprouts, basket fuller';
  }
  if (shot === 'season') {
    state.day = 11;
    state.coins = 54;
    state.can = 6;
    state.tool = 'water';
    state.selectedCrop = 'tomato';
    state.selectedPlot = 1;
    for (let i = 0; i < 12; i += 1) setPlot(state, i, null, 0, i % 3);
    setPlot(state, 0, 'tomato', 5, 1);
    setPlot(state, 1, 'corn', 2, 2);
    setPlot(state, 2, 'basil', 0, 1);
    setPlot(state, 4, 'tomato', 1, 2);
    setPlot(state, 5, 'corn', 6, 1);
    setPlot(state, 6, 'basil', 2, 0);
    setPlot(state, 8, 'tomato', 3, 1);
    setPlot(state, 9, 'corn', 0, 2);
    state.harvest.pea = 4;
    state.harvest.carrot = 3;
    state.status = 'Summer begins: tomato, corn and basil replace spring beds.';
    state.banner = 'Summer Day 1: new crops, same rain ledger';
  }
}
