// Crop catalogue: every crop pays off on a different schedule.
// Fast crops fund the early days, slow and regrowing crops reward planning
// ahead for the season festival.

export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"];

export const CROPS = {
  lettuce: { name: "Lettuce", season: 0, nights: 2, seedCost: 2, sellPrice: 3, yieldCount: 2, regrowNights: 0, hue: "#7ec850" },
  pea: { name: "Pea", season: 0, nights: 3, seedCost: 3, sellPrice: 5, yieldCount: 2, regrowNights: 0, hue: "#3f9e4d" },
  carrot: { name: "Carrot", season: 0, nights: 4, seedCost: 3, sellPrice: 7, yieldCount: 3, regrowNights: 0, hue: "#f08a24" },
  basil: { name: "Basil", season: 1, nights: 2, seedCost: 2, sellPrice: 4, yieldCount: 2, regrowNights: 0, hue: "#57b06a" },
  tomato: { name: "Tomato", season: 1, nights: 5, seedCost: 6, sellPrice: 9, yieldCount: 2, regrowNights: 2, hue: "#e64533" },
  corn: { name: "Corn", season: 1, nights: 6, seedCost: 5, sellPrice: 12, yieldCount: 3, regrowNights: 0, hue: "#f2c230" },
  wheat: { name: "Wheat", season: 2, nights: 3, seedCost: 2, sellPrice: 5, yieldCount: 3, regrowNights: 0, hue: "#d9a441" },
  kale: { name: "Kale", season: 2, nights: 4, seedCost: 4, sellPrice: 8, yieldCount: 2, regrowNights: 3, hue: "#2e7d5b" },
  pumpkin: { name: "Pumpkin", season: 2, nights: 7, seedCost: 8, sellPrice: 18, yieldCount: 2, regrowNights: 0, hue: "#ef7d1a" },
  spinach: { name: "Spinach", season: 3, nights: 2, seedCost: 2, sellPrice: 4, yieldCount: 2, regrowNights: 0, hue: "#4da35a" },
  turnip: { name: "Turnip", season: 3, nights: 3, seedCost: 3, sellPrice: 6, yieldCount: 2, regrowNights: 0, hue: "#b07cc6" },
  garlic: { name: "Garlic", season: 3, nights: 6, seedCost: 6, sellPrice: 14, yieldCount: 2, regrowNights: 0, hue: "#e8e3d5" },
};

export function cropsForSeason(seasonIndex) {
  return Object.keys(CROPS).filter((id) => CROPS[id].season === seasonIndex);
}

export function growthStageFor(cropId, growthNights) {
  if (!cropId) return "empty";
  const crop = CROPS[cropId];
  if (growthNights >= crop.nights) return "ready";
  if (growthNights <= 0) return "seed";
  if (growthNights === 1) return "sprout";
  return "growing";
}

export function stageLabel(cropId, growthNights) {
  const stage = growthStageFor(cropId, growthNights);
  if (stage === "empty") return "Empty";
  if (stage === "ready") return "Ready";
  const left = CROPS[cropId].nights - growthNights;
  return `${stage[0].toUpperCase()}${stage.slice(1)} ${left}d`;
}

export function cropScheduleText(cropId) {
  const crop = CROPS[cropId];
  const regrow = crop.regrowNights ? `, regrows in ${crop.regrowNights}` : "";
  return `${crop.nights} nights, yield ${crop.yieldCount}, seed ${crop.seedCost}c, sells ${crop.sellPrice}c${regrow}`;
}
