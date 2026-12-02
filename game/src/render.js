// Sunpatch Garden — canvas rendering: sky, beds, plants, can, calendar, inventory.
import { CROPS, SEASON_DAYS, GOAL_COINS, weekOf, priceOf } from './config.js';
import { BEDS, PER_BED, stageOf } from './world.js';

export const BED_X = 36, BED_Y = 148, BED_W = 596, BED_H = 96, BED_GAP = 14;
export function plotRect(i) {
  const bed = Math.floor(i / PER_BED), col = i % PER_BED;
  const w = (BED_W - 24) / PER_BED;
  return { x: BED_X + 12 + col * w, y: BED_Y + bed * (BED_H + BED_GAP) + 10, w: w - 8, h: BED_H - 20 };
}
export const TOOLS = ['radish', 'tomato', 'sunflower', 'pumpkin', 'can', 'hand', 'endday'];
export function toolRect(t) { return { x: 36 + t * 88, y: 492, w: 80, h: 38 }; }

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, color, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

function drawSky(ctx, g, t) {
  const wk = weekOf(Math.min(g.day, SEASON_DAYS));
  const grad = ctx.createLinearGradient(0, 0, 0, 540);
  grad.addColorStop(0, wk.sky[0]); grad.addColorStop(0.55, wk.sky[1]); grad.addColorStop(0.56, '#79b657'); grad.addColorStop(1, '#4e8a3d');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 960, 540);
  ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(880, 52, 26, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 260 + t * 6) % 1050) - 40, cy = 34 + (i % 2) * 26;
    ctx.beginPath(); ctx.ellipse(cx, cy, 44, 13, 0, 0, 7); ctx.ellipse(cx + 26, cy + 4, 30, 10, 0, 0, 7); ctx.fill();
  }
  // picket fence
  ctx.fillStyle = '#a4713f';
  for (let x = 8; x < 960; x += 34) { ctx.fillRect(x, 116, 16, 34); ctx.beginPath(); ctx.moveTo(x, 116); ctx.lineTo(x + 8, 106); ctx.lineTo(x + 16, 116); ctx.fill(); }
  ctx.fillRect(0, 126, 960, 6);
  // flowers along the fence
  const cols = ['#ff6b9d', '#ffd94d', '#c084fc', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = cols[i % 4];
    const fx = 18 + i * 37, fy = 156 + ((i * 13) % 7);
    ctx.beginPath(); ctx.arc(fx, fy, 3.4, 0, 7); ctx.fill();
  }
}

function drawPlant(ctx, crop, stage, cx, baseY, s) {
  const leaf = crop.leaf;
  ctx.strokeStyle = '#2f6b33'; ctx.lineWidth = 3 * s;
  ctx.beginPath(); ctx.moveTo(cx, baseY); ctx.lineTo(cx, baseY - 14 * s - stage * 7 * s); ctx.stroke();
  const topY = baseY - 14 * s - stage * 7 * s;
  ctx.fillStyle = leaf;
  const leaves = 2 + stage;
  for (let i = 0; i < leaves; i++) {
    const a = -0.9 + i * (1.8 / Math.max(1, leaves - 1));
    ctx.beginPath(); ctx.ellipse(cx + Math.sin(a) * 12 * s, topY + 4 * s - Math.abs(Math.cos(a)) * 3 * s, 9 * s, 4.5 * s, a, 0, 7); ctx.fill();
  }
  if (stage === 0) { ctx.fillStyle = '#8be08b'; ctx.beginPath(); ctx.arc(cx, topY - 3 * s, 3.5 * s, 0, 7); ctx.fill(); return; }
  if (stage === 2) { ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(cx, topY - 5 * s, 5 * s, 0, 7); ctx.fill(); return; }
  if (stage !== 3) return;
  // ripe, recognisable per crop
  if (crop.id === 'radish') {
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.arc(cx, baseY - 6 * s, 9 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx - 3 * s, baseY - 9 * s, 3 * s, 0, 7); ctx.fill();
  } else if (crop.id === 'tomato') {
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(cx - 7 * s, topY + 2 * s, 6.5 * s, 0, 7); ctx.arc(cx + 7 * s, topY + 4 * s, 6 * s, 0, 7); ctx.arc(cx, topY - 4 * s, 6 * s, 0, 7); ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = crop.color;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * 9 * s, topY - 6 * s + Math.sin(a) * 9 * s, 5 * s, 2.6 * s, a, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(cx, topY - 6 * s, 6 * s, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = crop.color; ctx.beginPath(); ctx.ellipse(cx, baseY - 8 * s, 13 * s, 9 * s, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,.5)'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.ellipse(cx, baseY - 8 * s, 6 * s, 8.5 * s, 0, 0, 7); ctx.stroke();
  }
}

function drawBeds(ctx, g) {
  for (let b = 0; b < BEDS; b++) {
    const y = BED_Y + b * (BED_H + BED_GAP);
    ctx.fillStyle = '#8a5a33'; rr(ctx, BED_X, y, BED_W, BED_H, 10); ctx.fill();
    ctx.fillStyle = '#6e4525'; rr(ctx, BED_X + 5, y + 5, BED_W - 10, BED_H - 10, 8); ctx.fill();
    ctx.fillStyle = '#5d3a1e'; rr(ctx, BED_X + 10, y + 10, BED_W - 20, BED_H - 20, 6); ctx.fill();
  }
  g.plots.forEach((p, i) => {
    const r = plotRect(i);
    ctx.fillStyle = p.moisture > 0 ? '#4a2d16' : '#7a5636';
    rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    if (i === g.selected) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3; rr(ctx, r.x, r.y, r.w, r.h, 6); ctx.stroke(); }
    // moisture pips + richness dots
    for (let m = 0; m < 3; m++) { ctx.fillStyle = m < p.moisture ? '#53b7e8' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(r.x + 10 + m * 10, r.y + r.h - 8, 3, 0, 7); ctx.fill(); }
    for (let m = 0; m < 3; m++) { ctx.fillStyle = m < p.richness ? '#c9a227' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(r.x + r.w - 10 - m * 10, r.y + r.h - 8, 3, 0, 7); ctx.fill(); }
    if (p.crop) {
      const crop = CROPS.find((c) => c.id === p.crop);
      const st = stageOf(p);
      if (st >= 1) {
        drawPlant(ctx, crop, st, r.x + r.w / 2 - 30, r.y + r.h - 14, 0.95);
        drawPlant(ctx, crop, st, r.x + r.w / 2 + 30, r.y + r.h - 14, 0.95);
      }
      drawPlant(ctx, crop, st, r.x + r.w / 2, r.y + r.h - 14, 1.4);
      if (st === 3) text(ctx, 'READY', r.x + r.w / 2, r.y + 9, 10, '#ffd94d', 'center');
    } else {
      text(ctx, '·', r.x + r.w / 2, r.y + r.h / 2 - 4, 22, 'rgba(255,255,255,.35)', 'center');
    }
  });
}

function drawCan(ctx, x, y, pouring) {
  // watering can in hand: glove + can + droplets when pouring
  ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.arc(x - 16, y - 18, 9, 0, 7); ctx.fill(); // glove
  ctx.fillStyle = '#3f8fbf'; rr(ctx, x - 14, y - 16, 30, 20, 5); ctx.fill();
  ctx.strokeStyle = '#2c6a8f'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 16, y - 12); ctx.lineTo(x + 30, y - 2); ctx.stroke(); // spout
  ctx.beginPath(); ctx.arc(x + 1, y - 20, 9, Math.PI, 0); ctx.stroke(); // handle
  if (pouring) {
    ctx.strokeStyle = 'rgba(120,200,255,.9)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 30 + i * 2, y); ctx.lineTo(x + 34 + i * 3, y + 16 + (i % 3) * 5); ctx.stroke(); }
  }
}

function drawPanel(ctx, g) {
  const wk = weekOf(Math.min(g.day, SEASON_DAYS));
  ctx.fillStyle = 'rgba(23,53,31,.92)'; rr(ctx, 648, 66, 292, 414, 12); ctx.fill();
  ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; rr(ctx, 648, 66, 292, 414, 12); ctx.stroke();
  text(ctx, 'SEASON CALENDAR', 794, 88, 15, '#ffd94d', 'center');
  text(ctx, `${wk.name} · Day ${Math.min(g.day, SEASON_DAYS)} of ${SEASON_DAYS}`, 794, 110, 14, '#ffffff', 'center');
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const cx = 672 + ((d - 1) % 7) * 40, cy = 134 + Math.floor((d - 1) / 7) * 30;
    ctx.fillStyle = d < g.day ? '#4e8a3d' : d === g.day ? '#ffd94d' : 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7); ctx.fill();
    text(ctx, String(d), cx, cy, 10, d === g.day ? '#17351f' : '#ffffff', 'center');
  }
  const fc = [0, 1, 2].map((k) => g.weather[Math.min(g.day - 1 + k, g.weather.length - 1)]);
  text(ctx, `Forecast: ${fc.map((w) => w === 'rain' ? 'Rain' : w === 'sun' ? 'Sun' : 'Cloud').join(' · ')}`, 794, 268, 13, '#bfe3ff', 'center');
  text(ctx, 'SEED & HARVEST INVENTORY', 794, 296, 14, '#ffd94d', 'center');
  const short = { radish: 'Radish', tomato: 'Tomato', sunflower: 'Sunflower', pumpkin: 'Pumpkin' };
  CROPS.forEach((c, i) => {
    const y = 318 + i * 34;
    drawPlant(ctx, c, 3, 676, y + 8, 0.5);
    text(ctx, short[c.id], 696, y, 13, '#ffffff');
    text(ctx, `seeds ${g.seeds[c.id]}`, 842, y, 12, '#bfe3ff', 'right');
    text(ctx, `sold ${g.harvested[c.id]} · ${priceOf(c, Math.min(g.day, SEASON_DAYS))}c`, 930, y, 12, '#ffd94d', 'right');
  });
  text(ctx, `Goal: earn ${GOAL_COINS} coins — ${g.earned} so far`, 794, 462, 13, '#ffffff', 'center');
}

function drawHud(ctx, g) {
  ctx.fillStyle = 'rgba(23,53,31,.92)'; rr(ctx, 24, 12, 912, 44, 10); ctx.fill();
  text(ctx, 'SUNPATCH GARDEN', 40, 34, 20, '#ffd94d');
  text(ctx, `Coins ${g.coins}`, 470, 34, 17, '#ffffff', 'center');
  text(ctx, g.message, 920, 34, 13, '#dff3e4', 'right', '600');
}

function drawTools(ctx, g) {
  TOOLS.forEach((tool, t) => {
    const r = toolRect(t);
    const active = g.tool === tool;
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(23,53,31,.92)'; rr(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    const col = active ? '#17351f' : '#ffffff';
    if (tool === 'endday') { text(ctx, 'END DAY', r.x + r.w / 2, r.y + 19, 13, col, 'center'); return; }
    if (tool === 'can') { drawCan(ctx, r.x + 18, r.y + 24, false); text(ctx, 'Water', r.x + 56, r.y + 19, 11, col, 'center'); return; }
    if (tool === 'hand') { text(ctx, 'Harvest', r.x + r.w / 2, r.y + 19, 13, col, 'center'); return; }
    const c = CROPS.find((x) => x.id === tool);
    drawPlant(ctx, c, 3, r.x + 16, r.y + 30, 0.5);
    text(ctx, `${c.name.split(' ')[1]} ${g.seeds[c.id]}`, r.x + 50, r.y + 19, 11, col, 'center');
  });
}

export function render(ctx, g, particles, mouse, t) {
  drawSky(ctx, g, t);
  drawBeds(ctx, g);
  drawPanel(ctx, g);
  drawHud(ctx, g);
  drawTools(ctx, g);
  if (g.tool === 'can' && mouse) drawCan(ctx, mouse.x, mouse.y, particles.length > 0);
  for (const p of particles) {
    ctx.fillStyle = p.color; ctx.globalAlpha = Math.max(0, p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
  if (g.over) {
    ctx.fillStyle = 'rgba(10,30,16,.72)'; ctx.fillRect(0, 0, 960, 540);
    text(ctx, g.won ? 'SEASON COMPLETE!' : 'SEASON OVER', 480, 230, 40, '#ffd94d', 'center');
    text(ctx, `You earned ${g.earned} coins in Sunpatch Garden`, 480, 278, 19, '#ffffff', 'center');
    text(ctx, 'Press R to garden again', 480, 318, 15, '#bfe3ff', 'center');
  }
}
