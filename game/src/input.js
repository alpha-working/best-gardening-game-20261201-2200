// Input: mouse clicks on beds and the well, keyboard for tools, seeds,
// movement and the day cycle. Every action answers at once with a sound
// and a redraw.

import { applyTool, buySelectedSeed, endDay, refillCan, sellBasket, newGarden } from "./state.js";
import { cropsForSeason } from "./crops.js";
import { bedIndexAt, WELL_RECT } from "./render.js";
import { soundDayEnd, soundHarvest, soundPlant, soundWater, toggleMute } from "./audio.js";

export function attachInput(state, els, redraw) {
  const canvas = els.canvas;

  canvas.addEventListener("click", (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((ev.clientY - rect.top) / rect.height) * canvas.height;
    if (x >= WELL_RECT.x && x <= WELL_RECT.x + WELL_RECT.w && y >= WELL_RECT.y && y <= WELL_RECT.y + WELL_RECT.h + 30) {
      refillCan(state);
      soundWater();
      redraw();
      return;
    }
    const idx = bedIndexAt(x, y);
    if (idx >= 0) {
      actOnBed(state, idx);
      redraw();
    }
  });

  els.toolButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tool = btn.dataset.tool;
      redraw();
    });
  });

  els.inventory.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-seed]");
    if (btn) {
      state.selectedSeed = btn.dataset.seed;
      state.tool = "plant";
      redraw();
    }
  });

  els.endDayBtn.addEventListener("click", () => {
    endDay(state);
    soundDayEnd();
    redraw();
  });
  els.refillBtn.addEventListener("click", () => {
    refillCan(state);
    soundWater();
    redraw();
  });
  els.buyBtn.addEventListener("click", () => {
    buySelectedSeed(state);
    redraw();
  });
  els.sellBtn.addEventListener("click", () => {
    sellBasket(state);
    soundHarvest();
    redraw();
  });
  els.newBtn.addEventListener("click", () => {
    Object.assign(state, newGarden());
    redraw();
  });
  els.muteBtn.addEventListener("click", () => {
    els.muteBtn.textContent = toggleMute() ? "Sound: off" : "Sound: on";
  });

  window.addEventListener("keydown", (ev) => {
    const key = ev.key.toLowerCase();
    const col = state.selectedBed % 4;
    const row = Math.floor(state.selectedBed / 4);
    if (key === "arrowleft" || key === "a") state.selectedBed = row * 4 + Math.max(0, col - 1);
    else if (key === "arrowright" || key === "d") state.selectedBed = row * 4 + Math.min(3, col + 1);
    else if (key === "arrowup" || key === "w") state.selectedBed = Math.max(0, row - 1) * 4 + col;
    else if (key === "arrowdown" || key === "s") state.selectedBed = Math.min(2, row + 1) * 4 + col;
    else if (key === "1") state.tool = "plant";
    else if (key === "2") state.tool = "water";
    else if (key === "3") state.tool = "harvest";
    else if (key === "4") state.tool = "inspect";
    else if (key === "q" || key === "e") cycleSeed(state, key === "e" ? 1 : -1);
    else if (key === " ") {
      ev.preventDefault();
      actOnBed(state, state.selectedBed);
    } else if (key === "enter") {
      endDay(state);
      soundDayEnd();
    } else if (key === "r") {
      refillCan(state);
      soundWater();
    } else return;
    state.gardenerBed = state.selectedBed;
    redraw();
  });
}

function actOnBed(state, idx) {
  const before = state.message;
  applyTool(state, idx);
  if (state.tool === "plant") soundPlant();
  else if (state.tool === "water") soundWater();
  else if (state.tool === "harvest") soundHarvest();
  return before !== state.message;
}

function cycleSeed(state, dir) {
  const list = cropsForSeason(state.season);
  const i = list.indexOf(state.selectedSeed);
  state.selectedSeed = list[(i + dir + list.length) % list.length];
}
