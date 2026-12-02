// Boot: builds the garden state, wires input, runs the render loop.
// Screenshot states (?shot=cover|harvest|rain|festival) pose the real game
// at four moments so the maker's screenshots show growth, harvest payoff,
// rain and the season festival.

import { newGarden, emptyBed } from "./state.js";
import { drawScene, renderPanels, SCENE_W, SCENE_H } from "./render.js";
import { attachInput } from "./input.js";

const canvas = document.getElementById("scene");
canvas.width = SCENE_W;
canvas.height = SCENE_H;
const ctx = canvas.getContext("2d");

const els = {
  canvas,
  seasonPill: document.getElementById("season-pill"),
  coinPill: document.getElementById("coin-pill"),
  coinBar: document.getElementById("coin-bar"),
  message: document.getElementById("message"),
  summary: document.getElementById("summary"),
  calendar: document.getElementById("calendar"),
  market: document.getElementById("market"),
  inventory: document.getElementById("inventory"),
  bedInfo: document.getElementById("bed-info"),
  stats: document.getElementById("stats"),
  seedInfo: document.getElementById("seed-info"),
  canInfo: document.getElementById("can-info"),
  toolButtons: [...document.querySelectorAll("[data-tool]")],
  endDayBtn: document.getElementById("end-day"),
  refillBtn: document.getElementById("refill"),
  buyBtn: document.getElementById("buy-seed"),
  sellBtn: document.getElementById("sell-harvest"),
  newBtn: document.getElementById("new-garden"),
  muteBtn: document.getElementById("mute"),
};

const state = newGarden();
const shot = new URLSearchParams(location.search).get("shot");
if (shot) poseShot(state, shot);

let dirty = true;
function redraw() {
  dirty = true;
}

attachInput(state, els, redraw);
renderPanels(state, els);

let start = performance.now();
function frame(now) {
  const t = shot ? 0.6 : (now - start) / 1000;
  drawScene(ctx, state, t);
  if (dirty) {
    renderPanels(state, els);
    dirty = false;
  }
  if (!shot) requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function setBed(state, i, cropId, growth, moisture) {
  state.beds[i] = { ...emptyBed(), cropId, growth, moisture };
}

function poseShot(state, name) {
  if (name === "cover") {
    state.day = 4;
    state.coins = 34;
    setBed(state, 0, "pea", 3, 1);
    setBed(state, 1, "lettuce", 1, 2);
    setBed(state, 2, "carrot", 2, 1);
    setBed(state, 4, "pea", 2, 1);
    setBed(state, 5, "lettuce", 2, 0);
    setBed(state, 6, "carrot", 0, 2);
    setBed(state, 8, "carrot", 4, 1);
    setBed(state, 9, "lettuce", 1, 1);
    setBed(state, 10, "pea", 0, 0);
    state.basket = { pea: 2, lettuce: 1 };
    state.tool = "water";
    state.selectedBed = 0;
    state.gardenerBed = 0;
    state.sprayBed = 0;
    state.can = 5;
    state.planted = 9;
    state.harvested = 3;
    state.message = "Spring beds are alive: water dry soil, harvest Ready crops, then end the day.";
  } else if (name === "harvest") {
    state.day = 6;
    state.coins = 47;
    setBed(state, 1, "lettuce", 2, 1);
    setBed(state, 2, "carrot", 1, 0);
    setBed(state, 3, "lettuce", 0, 0);
    setBed(state, 4, "pea", 3, 0);
    setBed(state, 6, "carrot", 4, 1);
    setBed(state, 8, "pea", 1, 2);
    setBed(state, 9, "carrot", 4, 0);
    setBed(state, 10, "lettuce", 1, 1);
    state.basket = { pea: 4, lettuce: 2, carrot: 3 };
    state.tool = "harvest";
    state.selectedBed = 6;
    state.gardenerBed = 6;
    state.burstBed = 6;
    state.floats = [{ bed: 6, text: "+3 Carrot", color: "#1d6b35" }];
    state.can = 4;
    state.planted = 11;
    state.harvested = 9;
    state.daySummary = "Day 5 done: 7 crops grew, 2 ready.";
    state.message = "Harvest burst: basket is filling for the day-10 pea festival.";
  } else if (name === "rain") {
    state.season = 1;
    state.day = 3;
    state.coins = 58;
    state.seeds = { basil: 3, tomato: 2, corn: 2 };
    state.selectedSeed = "tomato";
    setBed(state, 0, "tomato", 3, 2);
    setBed(state, 1, "corn", 1, 2);
    setBed(state, 2, "basil", 2, 2);
    setBed(state, 4, "tomato", 1, 2);
    setBed(state, 5, "corn", 4, 2);
    setBed(state, 6, "basil", 0, 2);
    setBed(state, 8, "tomato", 5, 2);
    setBed(state, 9, "corn", 0, 2);
    setBed(state, 10, "basil", 1, 2);
    for (const i of [3, 7, 11]) state.beds[i].moisture = 2;
    state.basket = { basil: 2 };
    state.tool = "inspect";
    state.selectedBed = 0;
    state.gardenerBed = 0;
    state.can = 6;
    state.planted = 9;
    state.harvested = 2;
    state.message = "Rain today: every bed is soaked for free. Save the can for dry days.";
  } else if (name === "festival") {
    state.season = 2;
    state.day = 10;
    state.coins = 132;
    state.seeds = { wheat: 2, kale: 1, pumpkin: 1 };
    state.selectedSeed = "pumpkin";
    setBed(state, 0, "pumpkin", 7, 1);
    setBed(state, 1, "wheat", 3, 1);
    setBed(state, 2, "kale", 4, 2);
    setBed(state, 4, "pumpkin", 7, 2);
    setBed(state, 5, "wheat", 1, 0);
    setBed(state, 6, "kale", 2, 1);
    setBed(state, 8, "pumpkin", 7, 1);
    setBed(state, 9, "wheat", 3, 2);
    setBed(state, 10, "pumpkin", 5, 1);
    state.basket = { pumpkin: 2, wheat: 3 };
    state.tool = "harvest";
    state.selectedBed = 0;
    state.gardenerBed = 0;
    state.burstBed = 0;
    state.floats = [{ bed: 0, text: "+2 Pumpkin", color: "#b45309" }];
    state.can = 3;
    state.planted = 14;
    state.harvested = 18;
    state.daySummary = "Festival day: pumpkins sell x2 today only.";
    state.message = "Autumn festival: sell pumpkins today for double coins.";
  }
}
