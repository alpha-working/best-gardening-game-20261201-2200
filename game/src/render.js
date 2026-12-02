// Rendering: the canvas garden scene plus the DOM panels (calendar,
// market, inventory, tools). Plants are drawn per crop and per stage so
// every crop is recognisable at a glance, even shrunk small.

import { CROPS, SEASONS, cropsForSeason, growthStageFor, stageLabel, cropScheduleText } from "./crops.js";
import { MOISTURE_SOIL_COLORS, forecastRain } from "./weather.js";
import { festivalCropFor, FESTIVAL_DAY, GOAL_COINS } from "./market.js";
import { basketTotal, sellPriceNow } from "./state.js";

export const SCENE_W = 860;
export const SCENE_H = 524;
const BED_X = 26;
const BED_Y = 106;
const BED_W = 192;
const BED_H = 126;
const BED_GAP = 10;
export const WELL_RECT = { x: 772, y: 26, w: 64, h: 56 };

const SEASON_SKY = [
  ["#cdeec9", "#eef9e4"],
  ["#ffe9a8", "#fff6d8"],
  ["#f7cf9b", "#fdeed3"],
  ["#cfe0f2", "#eef4fb"],
];

export function bedRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: BED_X + col * (BED_W + BED_GAP),
    y: BED_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function bedIndexAt(x, y) {
  for (let i = 0; i < 12; i += 1) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function drawScene(ctx, state, t) {
  drawSky(ctx, state);
  drawFence(ctx);
  drawGrass(ctx, state);
  state.beds.forEach((bed, i) => drawBed(ctx, state, bed, i, t));
  drawWell(ctx, state);
  drawGardener(ctx, state, t);
  if (state.sprayBed >= 0) drawSpray(ctx, state, t);
  if (state.burstBed >= 0) drawBurst(ctx, state, t);
  drawFloats(ctx, state, t);
  if (forecastRain(state.season, state.day) === "rain") drawRain(ctx, t);
  drawSceneTitle(ctx, state);
}

function drawSky(ctx, state) {
  const [top, bottom] = SEASON_SKY[state.season];
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const raining = forecastRain(state.season, state.day) === "rain";
  ctx.fillStyle = raining ? "#9fb3c8" : "#ffd94d";
  ctx.beginPath();
  ctx.arc(700, 52, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = raining ? "#8fa5ba" : "#ffffff";
  for (const [cx, cy, s] of [[180, 44, 1], [430, 34, 0.8], [610, 58, 0.7]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26 * s, cy + 4 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFence(ctx) {
  ctx.fillStyle = "#b98d5e";
  for (let x = 8; x < SCENE_W - 8; x += 42) {
    ctx.fillRect(x, 82, 10, 22);
  }
  ctx.fillRect(0, 90, SCENE_W, 6);
}

function drawGrass(ctx, state) {
  ctx.fillStyle = state.season === 3 ? "#b9cdb4" : "#79c25f";
  ctx.fillRect(0, 98, SCENE_W, SCENE_H - 98);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let i = 0; i < 40; i += 1) {
    ctx.fillRect((i * 173) % SCENE_W, 130 + ((i * 97) % 400), 22, 4);
  }
}

function drawSceneTitle(ctx, state) {
  ctx.fillStyle = "#14532d";
  ctx.font = "700 26px system-ui, sans-serif";
  ctx.fillText(`${SEASONS[state.season]} garden`, 26, 40);
  ctx.font = "600 16px system-ui, sans-serif";
  ctx.fillStyle = "#2f5d3a";
  const rain = forecastRain(state.season, state.day) === "rain";
  ctx.fillText(`Day ${state.day} of 10 · ${rain ? "rain today" : "dry forecast"}`, 26, 64);
  if (state.day === FESTIVAL_DAY) {
    ctx.fillStyle = "#b45309";
    ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText(`Festival: ${CROPS[festivalCropFor(state.season)].name} x2`, 300, 40);
  }
}

function drawWell(ctx, state) {
  const { x, y, w, h } = WELL_RECT;
  ctx.fillStyle = "#8a94a6";
  roundRect(ctx, x, y + 22, w, h - 22, 6);
  ctx.fill();
  ctx.fillStyle = "#5b8fd6";
  ctx.fillRect(x + 6, y + 30, w - 12, 8);
  ctx.fillStyle = "#6b4f35";
  ctx.fillRect(x + 4, y, 6, 24);
  ctx.fillRect(x + w - 10, y, 6, 24);
  ctx.fillRect(x, y - 4, w, 7);
  ctx.fillStyle = "#14532d";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("well", x + w / 2, y - 8);
  ctx.textAlign = "left";
}

function drawBed(ctx, state, bed, index, t) {
  const r = bedRect(index);
  ctx.fillStyle = MOISTURE_SOIL_COLORS[bed.moisture];
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = index === state.selectedBed ? "#f5b301" : "#5d4028";
  ctx.lineWidth = index === state.selectedBed ? 4 : 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.stroke();
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let i = 0; i < 3; i += 1) ctx.fillRect(r.x + 14, r.y + 26 + i * 26, r.w - 28, 5);
  if (bed.moisture === 2) {
    ctx.fillStyle = "rgba(180,220,255,0.35)";
    ctx.fillRect(r.x + 10, r.y + 8, r.w - 20, 6);
  }
  drawMoisturePips(ctx, r, bed.moisture);
  if (bed.cropId) {
    drawCropByStage(ctx, bed.cropId, growthStageFor(bed.cropId, bed.growth), r, t);
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "600 15px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("plant here", r.x + r.w / 2, r.y + 58);
    ctx.textAlign = "left";
  }
  const label = bed.cropId
    ? `${CROPS[bed.cropId].name} · ${stageLabel(bed.cropId, bed.growth)}`
    : `Empty · ${["dry", "damp", "soaked"][bed.moisture]}`;
  ctx.fillStyle = "rgba(20,40,24,0.88)";
  roundRect(ctx, r.x + 10, r.y + r.h - 30, r.w - 20, 22, 8);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 13px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 15);
  ctx.textAlign = "left";
  if (bed.cropId && growthStageFor(bed.cropId, bed.growth) === "ready") {
    ctx.fillStyle = "#f5b301";
    roundRect(ctx, r.x + r.w / 2 - 34, r.y + 6, 68, 20, 9);
    ctx.fill();
    ctx.fillStyle = "#3a2a00";
    ctx.font = "800 12px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("READY", r.x + r.w / 2, r.y + 20);
    ctx.textAlign = "left";
  }
}

function drawMoisturePips(ctx, r, moisture) {
  for (let i = 0; i < 2; i += 1) {
    const x = r.x + r.w - 34 + i * 16;
    const y = r.y + 12;
    ctx.fillStyle = i < moisture ? "#4db2ff" : "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 6, y + 9, x, y + 13);
    ctx.quadraticCurveTo(x - 6, y + 9, x, y);
    ctx.fill();
  }
}

// --- Crop drawing: one recognisable silhouette per crop and stage ---

export function drawCropByStage(ctx, cropId, stage, r, t) {
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 38;
  if (stage === "seed") {
    ctx.fillStyle = "#e8d9a0";
    for (const dx of [-22, 0, 22]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx, base - 4, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === "sprout") {
    drawSprout(ctx, cx, base);
    return;
  }
  const s = stage === "ready" ? 1 : 0.68;
  const draw = CROP_DRAWERS[cropId] ?? drawLeafyBush;
  draw(ctx, cx, base, s, stage === "ready", t);
}

function drawSprout(ctx, cx, base) {
  ctx.strokeStyle = "#3f8f3f";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - 24);
  ctx.stroke();
  ctx.fillStyle = "#57b06a";
  leaf(ctx, cx - 4, base - 26, 18, -0.7);
  leaf(ctx, cx + 4, base - 28, 18, 0.7);
}

function leaf(ctx, x, y, len, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawLeafyBush(ctx, cx, base, s, ready, t) {
  ctx.fillStyle = "#3f9e4d";
  ctx.beginPath();
  ctx.ellipse(cx, base - 26 * s, 34 * s, 26 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  if (ready) sparkle(ctx, cx + 26 * s, base - 46 * s, t);
}

function drawPea(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 3;
  for (const dx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * s, base);
    ctx.lineTo(cx + dx * s, base - 62 * s);
    ctx.stroke();
  }
  ctx.strokeStyle = "#3f9e4d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 20 * s, base - 8);
  ctx.quadraticCurveTo(cx, base - 34 * s, cx + 20 * s, base - 52 * s);
  ctx.stroke();
  ctx.fillStyle = "#57b06a";
  leaf(ctx, cx - 14 * s, base - 30 * s, 20 * s, -0.6);
  leaf(ctx, cx + 10 * s, base - 44 * s, 20 * s, 0.5);
  if (ready) {
    ctx.fillStyle = "#8be04e";
    for (const [dx, dy] of [[-16, -36], [6, -52], [20, -28]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, base + dy * s, 6 * s, 14 * s, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    sparkle(ctx, cx + 28 * s, base - 58 * s, t);
  }
}

function drawLettuce(ctx, cx, base, s, ready, t) {
  const leaves = [
    [-24, -10, 0.5, "#8fd95e"],
    [24, -10, -0.5, "#8fd95e"],
    [-12, -20, 0.25, "#a5e878"],
    [12, -20, -0.25, "#a5e878"],
    [0, -26, 0, "#c4f09a"],
  ];
  for (const [dx, dy, rot, c] of leaves) {
    ctx.fillStyle = c;
    ctx.save();
    ctx.translate(cx + dx * s, base + dy * s);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 15 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  if (ready) sparkle(ctx, cx + 28 * s, base - 40 * s, t);
}

function drawCarrot(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#3f9e4d";
  ctx.lineWidth = 4;
  for (const a of [-0.5, -0.2, 0.1, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(cx, base - 10 * s);
    ctx.quadraticCurveTo(cx + Math.sin(a) * 24 * s, base - 36 * s, cx + Math.sin(a) * 36 * s, base - 56 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#f08a24";
  for (const dx of [-18, 0, 18]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * s - 8 * s, base - 8 * s);
    ctx.lineTo(cx + dx * s + 8 * s, base - 8 * s);
    ctx.lineTo(cx + dx * s, base + 5 * s);
    ctx.closePath();
    ctx.fill();
  }
  if (ready) sparkle(ctx, cx + 26 * s, base - 46 * s, t);
}

function drawBasil(ctx, cx, base, s, ready, t) {
  ctx.fillStyle = "#57b06a";
  ctx.beginPath();
  ctx.ellipse(cx, base - 20 * s, 28 * s, 20 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8e6cc8";
  if (ready) {
    for (const [dx, dy] of [[-12, -32], [2, -40], [14, -30]]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, base + dy * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    sparkle(ctx, cx + 24 * s, base - 36 * s, t);
  }
}

function drawTomato(ctx, cx, base, s, ready, t) {
  ctx.fillStyle = "#2e8b57";
  ctx.beginPath();
  ctx.ellipse(cx, base - 26 * s, 36 * s, 28 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ready ? "#e64533" : "#9fd356";
  for (const [dx, dy] of [[-16, -22], [4, -34], [16, -16]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, base + dy * s, (ready ? 9 : 6) * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ready) sparkle(ctx, cx + 28 * s, base - 44 * s, t);
}

function drawCorn(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#3f9e4d";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.lineTo(cx, base - 66 * s);
  ctx.stroke();
  ctx.fillStyle = "#57b06a";
  leaf(ctx, cx, base - 30 * s, 30 * s, -0.5);
  leaf(ctx, cx, base - 44 * s, 30 * s, 0.5);
  if (ready) {
    ctx.fillStyle = "#f2c230";
    ctx.beginPath();
    ctx.ellipse(cx + 8 * s, base - 38 * s, 7 * s, 15 * s, 0.3, 0, Math.PI * 2);
    ctx.fill();
    sparkle(ctx, cx + 22 * s, base - 58 * s, t);
  }
}

function drawWheat(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 3;
  for (const dx of [-18, -6, 6, 18]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * s, base);
    ctx.lineTo(cx + dx * s, base - 52 * s);
    ctx.stroke();
    ctx.fillStyle = "#eec25e";
    ctx.beginPath();
    ctx.ellipse(cx + dx * s, base - 56 * s, 4 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  if (ready) sparkle(ctx, cx + 24 * s, base - 52 * s, t);
}

function drawKale(ctx, cx, base, s, ready, t) {
  for (const [dx, dy, r] of [[-16, -14, 16], [16, -14, 16], [0, -26, 20]]) {
    ctx.fillStyle = "#2e7d5b";
    ctx.beginPath();
    ctx.ellipse(cx + dx * s, base + dy * s, r * s, r * 0.7 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#57b06a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx + dx * s, base + dy * s, r * 0.6 * s, r * 0.4 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (ready) sparkle(ctx, cx + 24 * s, base - 36 * s, t);
}

function drawPumpkin(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#3f9e4d";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - 30 * s, base - 4);
  ctx.quadraticCurveTo(cx, base - 16 * s, cx + 26 * s, base - 6);
  ctx.stroke();
  ctx.fillStyle = "#57b06a";
  leaf(ctx, cx - 24 * s, base - 14 * s, 22 * s, -0.4);
  if (ready) {
    ctx.fillStyle = "#ef7d1a";
    ctx.beginPath();
    ctx.ellipse(cx + 6 * s, base - 16 * s, 24 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c65d0e";
    ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath();
      ctx.ellipse(cx + 6 * s + dx * s, base - 16 * s, 5 * s, 16 * s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    sparkle(ctx, cx + 30 * s, base - 30 * s, t);
  } else {
    ctx.fillStyle = "#f2c230";
    ctx.beginPath();
    ctx.arc(cx + 10 * s, base - 18 * s, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSpinach(ctx, cx, base, s, ready, t) {
  ctx.fillStyle = "#4da35a";
  for (const a of [-0.9, -0.4, 0, 0.4, 0.9]) {
    leaf(ctx, cx, base - 8 * s, 30 * s, a - Math.PI / 2 + 0.9);
  }
  if (ready) sparkle(ctx, cx + 24 * s, base - 26 * s, t);
}

function drawTurnip(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#3f9e4d";
  ctx.lineWidth = 3;
  for (const a of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    ctx.moveTo(cx, base - 12 * s);
    ctx.lineTo(cx + Math.sin(a) * 22 * s, base - 40 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#f3eef7";
  ctx.beginPath();
  ctx.ellipse(cx, base - 8 * s, 14 * s, 10 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#b07cc6";
  ctx.beginPath();
  ctx.ellipse(cx, base - 13 * s, 13 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  if (ready) sparkle(ctx, cx + 20 * s, base - 34 * s, t);
}

function drawGarlic(ctx, cx, base, s, ready, t) {
  ctx.strokeStyle = "#57b06a";
  ctx.lineWidth = 3;
  for (const a of [-0.3, 0, 0.3]) {
    ctx.beginPath();
    ctx.moveTo(cx, base - 14 * s);
    ctx.lineTo(cx + Math.sin(a) * 16 * s, base - 48 * s);
    ctx.stroke();
  }
  ctx.fillStyle = "#f5f1e6";
  ctx.beginPath();
  ctx.ellipse(cx, base - 10 * s, 11 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d8cfb8";
  ctx.beginPath();
  ctx.moveTo(cx, base - 22 * s);
  ctx.lineTo(cx, base);
  ctx.stroke();
  if (ready) sparkle(ctx, cx + 18 * s, base - 40 * s, t);
}

const CROP_DRAWERS = {
  pea: drawPea,
  lettuce: drawLettuce,
  carrot: drawCarrot,
  basil: drawBasil,
  tomato: drawTomato,
  corn: drawCorn,
  wheat: drawWheat,
  kale: drawKale,
  pumpkin: drawPumpkin,
  spinach: drawSpinach,
  turnip: drawTurnip,
  garlic: drawGarlic,
};

function sparkle(ctx, x, y, t) {
  const r = 5 + Math.sin(t * 3) * 1.5;
  ctx.fillStyle = "#ffe066";
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.3, y - r * 0.3);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.3, y + r * 0.3);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.3, y + r * 0.3);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.3, y - r * 0.3);
  ctx.closePath();
  ctx.fill();
}

function drawGardener(ctx, state, t) {
  const r = bedRect(state.gardenerBed);
  const x = r.x + 6;
  const ground = r.y + r.h - 34;
  // boots and legs
  ctx.fillStyle = "#5b4636";
  ctx.fillRect(x + 2, ground - 16, 8, 16);
  ctx.fillRect(x + 14, ground - 16, 8, 16);
  // body (overalls)
  ctx.fillStyle = "#2f6db3";
  roundRect(ctx, x, ground - 44, 24, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#f2c230";
  ctx.fillRect(x, ground - 44, 24, 8);
  // head + hat
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath();
  ctx.arc(x + 12, ground - 54, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8a13a";
  ctx.fillRect(x - 2, ground - 64, 28, 5);
  ctx.fillRect(x + 4, ground - 72, 16, 9);
  // arm + watering can in hand, spout pointing into the bed
  ctx.strokeStyle = "#f2c49b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 22, ground - 38);
  ctx.lineTo(x + 34, ground - 30);
  ctx.stroke();
  ctx.fillStyle = "#3a8fd6";
  roundRect(ctx, x + 32, ground - 38, 22, 16, 4);
  ctx.fill();
  ctx.strokeStyle = "#3a8fd6";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 54, ground - 34);
  ctx.lineTo(x + 66, ground - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 43, ground - 40, 7, Math.PI, 0);
  ctx.stroke();
}

function drawSpray(ctx, state, t) {
  const r = bedRect(state.sprayBed);
  const sx = r.x + 72;
  const sy = r.y + r.h - 60;
  ctx.fillStyle = "#7ec8ff";
  for (let i = 0; i < 14; i += 1) {
    const p = (i / 14 + t * 0.7) % 1;
    const dx = 10 + p * 70;
    const dy = p * p * 26 - p * 6;
    ctx.beginPath();
    ctx.arc(sx + dx, sy + dy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBurst(ctx, state, t) {
  const r = bedRect(state.burstBed);
  const cx = r.x + r.w / 2;
  const cy = r.y + 44;
  ctx.fillStyle = "#ffe066";
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + t * 0.4;
    const d = 22 + ((i * 7) % 12);
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloats(ctx, state, t) {
  ctx.font = "800 17px system-ui, sans-serif";
  ctx.textAlign = "center";
  state.floats.forEach((f, i) => {
    const r = f.bed >= 0 ? bedRect(f.bed) : { x: 600, y: 60, w: 160 };
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, r.x + r.w / 2, (f.bed >= 0 ? r.y + 62 : 60) - (i % 2) * 4);
  });
  ctx.textAlign = "left";
}

function drawRain(ctx, t) {
  ctx.strokeStyle = "rgba(90,140,200,0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 70; i += 1) {
    const x = ((i * 137) % SCENE_W) + Math.sin(t + i) * 2;
    const y = ((i * 89 + Math.floor(t * 160)) % SCENE_H);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y + 16);
    ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// --- DOM panels ---

export function renderPanels(state, els) {
  els.seasonPill.textContent = `${SEASONS[state.season]} · Day ${state.day}/10 · Year ${state.year}`;
  els.coinPill.textContent = `Coins ${state.coins} / ${GOAL_COINS} · Basket value ${basketTotal(state)}`;
  els.coinBar.style.width = `${Math.min(100, (state.coins / GOAL_COINS) * 100)}%`;
  els.message.textContent = state.message;
  els.summary.textContent = state.daySummary;
  els.summary.style.display = state.daySummary ? "block" : "none";
  renderCalendar(state, els.calendar);
  renderMarket(state, els.market);
  renderInventory(state, els.inventory);
  renderTools(state, els);
  const bed = state.beds[state.selectedBed];
  els.bedInfo.textContent = bed.cropId
    ? `Can ${state.can}/6 · Bed ${state.selectedBed + 1}: ${CROPS[bed.cropId].name}, ${stageLabel(bed.cropId, bed.growth)}, soil ${["dry", "damp", "soaked"][bed.moisture]}`
    : `Can ${state.can}/6 · Bed ${state.selectedBed + 1}: empty, soil ${["dry", "damp", "soaked"][bed.moisture]}`;
  els.canInfo.textContent = "";
  els.canInfo.style.display = "none";
  els.seedInfo.textContent = `${cropScheduleText(state.selectedSeed)} · Planted ${state.planted} · Harvested ${state.harvested} · Withered ${state.withered}`;
  els.stats.textContent = "";
  els.stats.style.display = "none";
}

function renderCalendar(state, el) {
  const fest = festivalCropFor(state.season);
  let html = `<div class="panel-title">Season calendar</div><div class="cal-grid">`;
  for (let d = 1; d <= 10; d += 1) {
    const rain = forecastRain(state.season, d) === "rain";
    const cls = ["cal-day", d === state.day ? "today" : "", d === FESTIVAL_DAY ? "festival" : ""].join(" ");
    html += `<div class="${cls}">${d}<span class="${rain ? "rain-tag" : "sun-tag"}">${rain ? "rain" : "sun"}${d === FESTIVAL_DAY ? " ★" : ""}</span></div>`;
  }
  html += `</div><div class="panel-note">${cropsForSeason(state.season).map((id) => CROPS[id].name).join(" · ")}</div>`;
  html += `<div class="panel-note">★ Day 10 festival: ${CROPS[fest].name} sells x2. Rain waters every bed.</div>`;
  el.innerHTML = html;
}

function renderMarket(state, el) {
  const fest = festivalCropFor(state.season);
  let html = `<div class="panel-title">Market board</div>`;
  for (const id of cropsForSeason(state.season)) {
    const c = CROPS[id];
    const price = sellPriceNow(state, id);
    const tag = id === fest ? `<span class="fest-tag">★ x2</span>` : "";
    html += `<div class="market-row"><span class="dot" style="background:${c.hue}"></span><b>${c.name}</b><span>${c.nights} nights</span><span>sells ${price}c</span>${tag}</div>`;
  }
  html += `<div class="panel-note">Goal: reach ${GOAL_COINS} coins by the end of Winter.</div>`;
  el.innerHTML = html;
}

function renderInventory(state, el) {
  const basketText = Object.entries(state.basket)
    .filter(([, n]) => n > 0)
    .map(([id, n]) => `${CROPS[id].name} ×${n}`)
    .join(" · ") || "empty";
  let html = `<div class="panel-title">Seed + harvest inventory</div><div class="panel-note">Harvest: ${basketText}</div><div class="seed-grid">`;
  for (const id of cropsForSeason(state.season)) {
    const sel = id === state.selectedSeed ? " selected" : "";
    html += `<button class="seed-btn${sel}" data-seed="${id}"><span class="dot" style="background:${CROPS[id].hue}"></span>${CROPS[id].name} seed ×${state.seeds[id] ?? 0}</button>`;
  }
  html += `</div>`;
  el.innerHTML = html;
}

function renderTools(state, els) {
  els.toolButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tool === state.tool);
  });
}
