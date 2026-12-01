// Crop and season data for Rainledger Garden.
export const SEASON_DAYS = 10;
export const SEASONS = [
  { name: 'Spring', short: 'Spr', sky: '#bfe7c8', accent: '#3f9d4e' },
  { name: 'Summer', short: 'Sum', sky: '#ffe9a8', accent: '#e09f2d' },
  { name: 'Autumn', short: 'Aut', sky: '#f4c48d', accent: '#b85c2e' },
  { name: 'Winter', short: 'Win', sky: '#cfe6f5', accent: '#5b84a8' },
];

export const CROPS = [
  { id: 'pea', name: 'Pea', seasons: [0], days: 3, yield: 2, seedCost: 3, value: 4, kind: 'vine', leaf: '#4da653', fruit: '#9be15d' },
  { id: 'lettuce', name: 'Lettuce', seasons: [0], days: 2, yield: 1, seedCost: 2, value: 3, kind: 'rosette', leaf: '#69c24a', fruit: '#b7e986' },
  { id: 'carrot', name: 'Carrot', seasons: [0], days: 4, yield: 3, seedCost: 4, value: 3, kind: 'root', leaf: '#3e9b4f', fruit: '#f28c28' },
  { id: 'tomato', name: 'Tomato', seasons: [1], days: 5, yield: 2, seedCost: 6, value: 7, regrow: 2, kind: 'fruit', leaf: '#3f9d4e', fruit: '#e23b2e' },
  { id: 'corn', name: 'Corn', seasons: [1, 2], days: 6, yield: 3, seedCost: 7, value: 5, kind: 'stalk', leaf: '#67a83a', fruit: '#f6c945' },
  { id: 'basil', name: 'Basil', seasons: [1], days: 2, yield: 2, seedCost: 3, value: 3, regrow: 1, kind: 'rosette', leaf: '#2f9e63', fruit: '#7ed491' },
  { id: 'pumpkin', name: 'Pumpkin', seasons: [2], days: 6, yield: 2, seedCost: 8, value: 11, kind: 'fruit', leaf: '#4d8f3a', fruit: '#f07d18' },
  { id: 'kale', name: 'Kale', seasons: [0, 2, 3], days: 3, yield: 2, seedCost: 3, value: 4, regrow: 2, kind: 'rosette', leaf: '#2e7d5b', fruit: '#57b77a' },
  { id: 'beet', name: 'Beet', seasons: [2], days: 4, yield: 3, seedCost: 4, value: 4, kind: 'root', leaf: '#7a4a8f', fruit: '#b8325f' },
  { id: 'leek', name: 'Leek', seasons: [3], days: 5, yield: 3, seedCost: 5, value: 5, kind: 'stalk', leaf: '#5da46a', fruit: '#e8f3d8' },
  { id: 'garlic', name: 'Garlic', seasons: [3], days: 6, yield: 4, seedCost: 6, value: 4, kind: 'root', leaf: '#7fae6d', fruit: '#f3ead2' },
  { id: 'greens', name: 'Winter Greens', seasons: [3], days: 3, yield: 2, seedCost: 3, value: 4, regrow: 2, kind: 'rosette', leaf: '#3f8f6f', fruit: '#8fd0a8' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? CROPS[0];
}

export function seasonOfDay(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length;
}

export function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

export function yearOfDay(day) {
  return Math.floor((day - 1) / (SEASON_DAYS * SEASONS.length)) + 1;
}

export function cropsForSeason(season) {
  return CROPS.filter((crop) => crop.seasons.includes(season));
}

export function rainOnDay(day) {
  return [3, 7, 12, 16, 23, 27, 34, 38].includes(((day - 1) % 40) + 1);
}

export function stageOf(plot) {
  if (!plot.crop) return 'empty';
  const crop = cropById(plot.crop);
  if (plot.age >= crop.days) return 'mature';
  if (plot.age <= 0) return 'seed';
  if (plot.age === 1) return 'sprout';
  return 'growing';
}

export function daysLeft(plot) {
  if (!plot.crop) return 0;
  return Math.max(0, cropById(plot.crop).days - plot.age);
}
