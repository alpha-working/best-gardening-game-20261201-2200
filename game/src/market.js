// Market: each season celebrates one festival crop that sells for double
// on day 10. Planting slow crops early enough to ripen for the festival is
// the season's big decision; fast crops keep coins flowing meanwhile.

import { CROPS } from "./crops.js";

export const FESTIVAL_CROPS = ["pea", "tomato", "pumpkin", "garlic"];
export const FESTIVAL_DAY = 10;
export const GOAL_COINS = 150;

export function festivalCropFor(seasonIndex) {
  return FESTIVAL_CROPS[seasonIndex % 4];
}

export function festivalDemandMultiplier(cropId, seasonIndex, day) {
  return day === FESTIVAL_DAY && cropId === festivalCropFor(seasonIndex) ? 2 : 1;
}

export function sellPriceFor(cropId, seasonIndex, day) {
  return CROPS[cropId].sellPrice * festivalDemandMultiplier(cropId, seasonIndex, day);
}

export function basketValue(basket, seasonIndex, day) {
  return Object.entries(basket).reduce(
    (sum, [cropId, count]) => sum + sellPriceFor(cropId, seasonIndex, day) * count,
    0,
  );
}
