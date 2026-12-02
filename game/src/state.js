// Garden state and rules: beds, soil moisture, the watering can, seeds,
// the harvest basket and the day cycle. Rendering reads this state; input
// calls these actions; nothing here draws.

import { CROPS, cropsForSeason, growthStageFor } from "./crops.js";
import { isRainDay, soilCarryOver } from "./weather.js";
import { basketValue, sellPriceFor } from "./market.js";

export const BED_COUNT = 12;
export const CAN_CAPACITY = 6;

export function emptyBed() {
  return { cropId: null, growth: 0, moisture: 0, dryNights: 0 };
}

export function newGarden() {
  const state = {
    season: 0,
    day: 1,
    year: 1,
    coins: 18,
    beds: Array.from({ length: BED_COUNT }, emptyBed),
    seeds: {},
    basket: {},
    tool: "plant",
    selectedSeed: "pea",
    selectedBed: 0,
    gardenerBed: 0,
    can: CAN_CAPACITY,
    planted: 0,
    harvested: 0,
    withered: 0,
    message: "Spring begins: plant fast lettuce and peas for the day-10 festival.",
    floats: [],
    sprayBed: -1,
    burstBed: -1,
    daySummary: "",
    won: false,
  };
  grantSeasonSeeds(state);
  return state;
}

export function grantSeasonSeeds(state) {
  for (const cropId of cropsForSeason(state.season)) {
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 3;
  }
  state.selectedSeed = cropsForSeason(state.season)[0];
}

export function rainingToday(state) {
  return isRainDay(state.season, state.day);
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.selectedSeed;
  if (bed.cropId) return say(state, "That bed is already planted.");
  if ((state.seeds[cropId] ?? 0) <= 0) return say(state, `No ${CROPS[cropId].name} seeds left — buy more below.`);
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.growth = 0;
  bed.dryNights = 0;
  state.planted += 1;
  state.gardenerBed = bedIndex;
  return say(state, `${CROPS[cropId].name} planted. Water it so it grows tonight.`);
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (state.can <= 0) return say(state, "The can is empty — refill it at the well (R).");
  state.can -= 1;
  bed.moisture = 2;
  bed.dryNights = 0;
  state.gardenerBed = bedIndex;
  state.sprayBed = bedIndex;
  return say(state, `Bed ${bedIndex + 1} soaked. Soaked soil stays damp tomorrow.`);
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed.cropId) return say(state, "Nothing to harvest there yet.");
  if (growthStageFor(bed.cropId, bed.growth) !== "ready") {
    return say(state, `${CROPS[bed.cropId].name} is still growing.`);
  }
  const crop = CROPS[bed.cropId];
  state.basket[bed.cropId] = (state.basket[bed.cropId] ?? 0) + crop.yieldCount;
  state.harvested += crop.yieldCount;
  state.gardenerBed = bedIndex;
  state.burstBed = bedIndex;
  state.floats.push({ bed: bedIndex, text: `+${crop.yieldCount} ${crop.name}`, color: "#1d6b35" });
  if (crop.regrowNights > 0) {
    bed.growth = crop.nights - crop.regrowNights;
    return say(state, `${crop.name} harvested — it regrows in ${crop.regrowNights} nights.`);
  }
  state.beds[bedIndex] = { ...emptyBed(), moisture: bed.moisture };
  return say(state, `${crop.name} harvested into the basket.`);
}

export function inspectBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  state.gardenerBed = bedIndex;
  if (!bed.cropId) return say(state, `Bed ${bedIndex + 1}: empty, soil is ${["dry", "damp", "soaked"][bed.moisture]}.`);
  const crop = CROPS[bed.cropId];
  const stage = growthStageFor(bed.cropId, bed.growth);
  return say(state, `Bed ${bedIndex + 1}: ${crop.name}, ${stage}, soil ${["dry", "damp", "soaked"][bed.moisture]}.`);
}

export function applyTool(state, bedIndex) {
  state.selectedBed = bedIndex;
  if (state.tool === "plant") return plantSeed(state, bedIndex);
  if (state.tool === "water") return waterBed(state, bedIndex);
  if (state.tool === "harvest") return harvestBed(state, bedIndex);
  return inspectBed(state, bedIndex);
}

export function refillCan(state) {
  state.can = CAN_CAPACITY;
  return say(state, "Watering can refilled at the well.");
}

export function buySelectedSeed(state) {
  const crop = CROPS[state.selectedSeed];
  if (state.coins < crop.seedCost) return say(state, "Not enough coins for that seed.");
  state.coins -= crop.seedCost;
  state.seeds[state.selectedSeed] = (state.seeds[state.selectedSeed] ?? 0) + 1;
  return say(state, `Bought one ${crop.name} seed for ${crop.seedCost}c.`);
}

export function sellBasket(state) {
  const value = basketValue(state.basket, state.season, state.day);
  if (value <= 0) return say(state, "The basket is empty — harvest something first.");
  state.coins += value;
  state.basket = {};
  state.floats.push({ bed: -1, text: `+${value} coins`, color: "#b97a12" });
  return say(state, `Basket sold for ${value} coins.`);
}

export function endDay(state) {
  const rained = rainingToday(state);
  let grew = 0;
  let wiltedNow = 0;
  let becameReady = 0;
  for (const bed of state.beds) {
    const moistureAtNight = rained ? 2 : bed.moisture;
    if (bed.cropId) {
      const wasReady = growthStageFor(bed.cropId, bed.growth) === "ready";
      if (moistureAtNight >= 1) {
        bed.growth += 1;
        bed.dryNights = 0;
        grew += 1;
        if (!wasReady && growthStageFor(bed.cropId, bed.growth) === "ready") becameReady += 1;
      } else {
        bed.dryNights += 1;
        if (bed.dryNights >= 2) {
          bed.cropId = null;
          bed.growth = 0;
          bed.dryNights = 0;
          state.withered += 1;
          wiltedNow += 1;
        }
      }
    }
    bed.moisture = soilCarryOver(bed.moisture, rained);
  }
  state.daySummary = `Day ${state.day} done: ${grew} crops grew${becameReady ? `, ${becameReady} ready` : ""}${wiltedNow ? `, ${wiltedNow} wilted` : ""}.`;
  state.sprayBed = -1;
  state.burstBed = -1;
  if (state.day >= 10) return advanceSeason(state);
  state.day += 1;
  return say(state, `${state.daySummary} ${rainingToday(state) ? "Rain today waters every bed." : "Water dry beds before night."}`);
}

export function advanceSeason(state) {
  const finishedYear = state.season === 3;
  state.season = (state.season + 1) % 4;
  state.day = 1;
  if (finishedYear) {
    state.year += 1;
    if (state.coins >= 150) state.won = true;
  }
  state.beds = state.beds.map((bed) => ({ ...emptyBed(), moisture: bed.moisture }));
  grantSeasonSeeds(state);
  const names = ["Spring", "Summer", "Autumn", "Winter"];
  return say(state, `${names[state.season]} begins: new crops, same rain ledger. Festival crop sells double on day 10.`);
}

export function basketTotal(state) {
  return basketValue(state.basket, state.season, state.day);
}

export function sellPriceNow(state, cropId) {
  return sellPriceFor(cropId, state.season, state.day);
}

function say(state, text) {
  state.message = text;
  return state;
}
