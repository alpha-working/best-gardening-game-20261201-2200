// Sunpatch Garden — crop catalogue, seasons and prices (one clear job: data).
export const SEASON_DAYS = 28;
export const GOAL_COINS = 320;

// Each crop pays off on its own schedule: quick radish money, slow pumpkin jackpots.
export const CROPS = [
  { id: 'radish',    name: 'Pip Radish',    seedCost: 4,  growDays: 2, basePrice: 11, color: '#e5484d', leaf: '#3f9e4d' },
  { id: 'tomato',    name: 'Ember Tomato',  seedCost: 9,  growDays: 4, basePrice: 26, color: '#f2622e', leaf: '#2e7d46' },
  { id: 'sunflower', name: 'Honey Sunflower', seedCost: 14, growDays: 5, basePrice: 40, color: '#f7b731', leaf: '#4c9a52' },
  { id: 'pumpkin',   name: 'Dusk Pumpkin',  seedCost: 20, growDays: 7, basePrice: 74, color: '#e07b24', leaf: '#357a3e' },
];

// Four weeks, four moods. demand multiplies a crop's price that week.
export const WEEKS = [
  { name: 'Bloomtide', sky: ['#7ec8e3', '#dff3e4'], demand: { radish: 1.4, tomato: 1.0, sunflower: 1.1, pumpkin: 0.8 } },
  { name: 'Suntide',   sky: ['#5db9e8', '#fdf3c9'], demand: { radish: 1.0, tomato: 1.5, sunflower: 1.4, pumpkin: 0.9 } },
  { name: 'Harvestide', sky: ['#e8a15d', '#fdeeda'], demand: { radish: 0.9, tomato: 1.1, sunflower: 1.0, pumpkin: 1.6 } },
  { name: 'Frostide',  sky: ['#8fa8c8', '#eef3f7'], demand: { radish: 1.2, tomato: 0.8, sunflower: 0.9, pumpkin: 1.3 } },
];

export function weekOf(day) { return WEEKS[Math.min(3, Math.floor((day - 1) / 7))]; }
export function priceOf(crop, day) { return Math.round(crop.basePrice * weekOf(day).demand[crop.id]); }
