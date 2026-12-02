// Weather and soil: rain is forecast on the season calendar so the player
// can plan watering around it. Soil moisture carries between days: soaked
// soil stays damp tomorrow, damp soil dries out.

export const MOISTURE_NAMES = ["dry", "damp", "soaked"];
export const MOISTURE_SOIL_COLORS = ["#b08954", "#7d5533", "#4c3220"];

// Deterministic rain pattern per season (day numbers, 1-based).
const RAIN_DAYS = [
  [3, 7],
  [3, 6, 9],
  [2, 5, 8],
  [4, 8],
];

export function isRainDay(seasonIndex, day) {
  return RAIN_DAYS[seasonIndex % 4].includes(day);
}

export function forecastRain(seasonIndex, day) {
  return isRainDay(seasonIndex, day) ? "rain" : "sun";
}

export function nextRainDay(seasonIndex, day) {
  for (let d = day; d <= 10; d += 1) {
    if (isRainDay(seasonIndex, d)) return d;
  }
  return null;
}

// One night of soil: rain soaks every bed, then moisture steps down one
// level so yesterday's watering still helps tomorrow.
export function soilCarryOver(moisture, rainedToday) {
  const soaked = rainedToday ? 2 : moisture;
  return Math.max(0, soaked - 1);
}

export function moisturePips(moisture) {
  return moisture; // 0, 1 or 2 filled droplets drawn on the bed
}
