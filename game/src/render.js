// Canvas rendering for Rainledger Garden: beds, crops, gardener, weather.
import { SEASONS, cropById, dayInSeason, daysLeft, rainOnDay, seasonOfDay, stageOf } from './crops.js';
import { moistureName } from './state.js';

export const VIEW = { width: 860, height: 540, bedX: 36, bedY: 112, bedW: 164, bedH: 104, gapX: 20, gapY: 22 };

export function plotRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return { x: VIEW.bedX + col * (VIEW.bedW + VIEW.gapX), y: VIEW.bedY + row * (VIEW.bedH + VIEW.gapY), w: VIEW.bedW, h: VIEW.bedH, col, row };
}

export function plotAtPoint(x, y) {
  for (let index = 0; index < 12; index += 1) {
    const r = plotRect(index);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return index;
  }
  return -1;
}

export function drawGarden(ctx, state, frame) {
  const season = SEASONS[seasonOfDay(state.day)];
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, season, state, frame);
  drawGround(ctx, season);
  drawWell(ctx, state);
  for (const plot of state.plots) drawBed(ctx, state, plot, frame);
  drawGardener(ctx, state, frame);
  drawEffects(ctx, state);
  drawBanner(ctx, state);
}

function drawSky(ctx, season, state, frame) {
  const grad = ctx.createLinearGradient(0, 0, 0, 150);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, '#fff7d6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, 150);
  ctx.fillStyle = '#f7c948';
  ctx.beginPath(); ctx.arc(780, 52, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  cloud(ctx, 120 + Math.sin(frame / 80) * 4, 48, 1);
  cloud(ctx, 560, 38, 0.8);
  ctx.fillStyle = '#274e13';
  ctx.font = '700 24px system-ui, sans-serif';
  ctx.fillText(`${season.name} garden`, 28, 42);
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`Day ${dayInSeason(state.day)} of 10 · ${rainOnDay(state.day) ? 'rain today' : 'dry forecast'}`, 28, 66);
  if (rainOnDay(state.day)) drawRain(ctx, frame);
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * s, 16 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 28 * s, y + 3 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 30 * s, y + 4 * s, 30 * s, 12 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRain(ctx, frame) {
  ctx.strokeStyle = 'rgba(64,132,196,.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 42; i += 1) {
    const x = (i * 53 + frame * 3) % VIEW.width;
    const y = (i * 37 + frame * 7) % 150;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
  }
}

function drawGround(ctx, season) {
  ctx.fillStyle = '#79b657';
  ctx.fillRect(0, 118, VIEW.width, VIEW.height - 118);
  ctx.fillStyle = '#d9bd8a';
  ctx.fillRect(0, 104, VIEW.width, 18);
  ctx.fillStyle = '#a9783f';
  for (let x = 8; x < VIEW.width; x += 42) ctx.fillRect(x, 96, 10, 28);
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  for (let i = 0; i < 70; i += 1) ctx.fillRect((i * 97) % VIEW.width, 150 + ((i * 61) % 430), 3, 8);
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, VIEW.height - 18, VIEW.width, 18);
}

function drawWell(ctx, state) {
  ctx.fillStyle = '#8b8f98'; ctx.fillRect(776, 132, 54, 42);
  ctx.fillStyle = '#5d6673'; ctx.fillRect(770, 122, 66, 12);
  ctx.fillStyle = '#6db7e8'; ctx.fillRect(784, 144, 38, 10);
  ctx.fillStyle = '#20351f'; ctx.font = '700 12px system-ui, sans-serif'; ctx.fillText('well', 788, 192);
  ctx.fillText(`can ${state.can}/6`, 776, 208);
}

function drawBed(ctx, state, plot, frame) {
  const r = plotRect(plot.index);
  const selected = state.selectedPlot === plot.index;
  ctx.fillStyle = '#7a4b24'; roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14); ctx.fill();
  ctx.fillStyle = plot.moisture >= 2 ? '#54331f' : plot.moisture === 1 ? '#6f4527' : '#8a5a33';
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = selected ? '#ffd84d' : 'rgba(0,0,0,.18)';
  ctx.lineWidth = selected ? 5 : 2;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.stroke();
  if (plot.pulse > 0) {
    ctx.strokeStyle = `rgba(255,216,77,${plot.pulse / 24})`; ctx.lineWidth = 3;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  for (let i = 0; i < 5; i += 1) ctx.fillRect(r.x + 14 + i * 32, r.y + 16, 18, 3);
  drawCrop(ctx, plot, r, frame);
  drawPlotLabel(ctx, plot, r);
}

function drawPlotLabel(ctx, plot, r) {
  ctx.fillStyle = 'rgba(24,38,20,.88)';
  roundRect(ctx, r.x + 8, r.y + r.h - 30, r.w - 16, 22, 7); ctx.fill();
  ctx.fillStyle = '#fffbe8'; ctx.font = '700 12px system-ui, sans-serif'; ctx.textAlign = 'center';
  const label = plot.crop ? `${cropById(plot.crop).name} · ${stageLabel(plot)}${stageOf(plot) === 'mature' ? '' : ` ${daysLeft(plot)}d`} · ${moistureName(plot.moisture)}` : `Empty · ${moistureName(plot.moisture)}`;
  ctx.fillText(label, r.x + r.w / 2, r.y + r.h - 15);
  ctx.textAlign = 'left';
}

function stageLabel(plot) {
  const stage = stageOf(plot);
  return stage === 'mature' ? 'Ready' : stage[0].toUpperCase() + stage.slice(1);
}

function drawCrop(ctx, plot, r, frame) {
  if (!plot.crop) {
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.font = '600 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('plant here', r.x + r.w / 2, r.y + 58); ctx.textAlign = 'left'; return;
  }
  const crop = cropById(plot.crop);
  const stage = stageOf(plot);
  const cx = r.x + r.w / 2;
  const base = r.y + 78;
  const sway = Math.sin(frame / 18 + plot.index) * 1.5;
  if (stage === 'seed') {
    ctx.fillStyle = '#f5d76e';
    for (const dx of [-22, 0, 22]) { ctx.beginPath(); ctx.ellipse(cx + dx, base - 8, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); }
    return;
  }
  ctx.strokeStyle = crop.leaf; ctx.lineWidth = stage === 'sprout' ? 3 : 5;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.quadraticCurveTo(cx + sway, base - 22, cx + sway, base - (stage === 'sprout' ? 28 : 48)); ctx.stroke();
  leaf(ctx, cx - 14 + sway, base - 28, crop.leaf, -0.7);
  leaf(ctx, cx + 14 + sway, base - 32, crop.leaf, 0.7);
  if (stage === 'sprout') return;
  ctx.fillStyle = crop.leaf;
  for (const [dx, dy, rad] of [[-26, -38, 18], [0, -52, 22], [26, -38, 18], [-10, -28, 16], [12, -28, 16]]) {
    ctx.beginPath(); ctx.arc(cx + dx + sway, base + dy, rad, 0, Math.PI * 2); ctx.fill();
  }
  if (crop.kind === 'stalk') {
    ctx.fillStyle = crop.fruit; roundRect(ctx, cx - 6 + sway, base - 58, 12, 34, 6); ctx.fill();
  }
  if (stage === 'mature') {
    ctx.fillStyle = crop.fruit;
    const fruits = crop.kind === 'root' ? [[-18, -8], [0, -4], [18, -8]] : [[-24, -42], [0, -58], [24, -42]];
    for (const [dx, dy] of fruits) { ctx.beginPath(); ctx.arc(cx + dx + sway, base + dy, crop.kind === 'fruit' ? 10 : 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#fff3a6'; ctx.font = '700 16px system-ui, sans-serif'; ctx.fillText('✦', cx + 34, base - 58);
  }
}

function leaf(ctx, x, y, color, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

function drawGardener(ctx, state, frame) {
  const r = plotRect(state.selectedPlot);
  const x = r.x + r.w - 18;
  const y = r.y + 42 + Math.sin(frame / 12) * 1.5;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 48, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#315c8a'; roundRect(ctx, x - 12, y + 12, 24, 34, 8); ctx.fill();
  ctx.fillStyle = '#f2c48d'; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0b429'; ctx.fillRect(x - 17, y - 12, 34, 7); ctx.fillRect(x - 10, y - 20, 20, 9);
  ctx.strokeStyle = '#f2c48d'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 10, y + 20); ctx.lineTo(x + 24, y + 30); ctx.stroke();
  drawWateringCan(ctx, x + 30, y + 32);
  if (state.tool === 'water' && state.effects.length) drawDroplets(ctx, x + 42, y + 42, frame);
}

function drawWateringCan(ctx, x, y) {
  ctx.fillStyle = '#2f80ed'; roundRect(ctx, x - 15, y - 10, 32, 24, 6); ctx.fill();
  ctx.strokeStyle = '#2f80ed'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x + 15, y); ctx.lineTo(x + 32, y - 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 15, y - 5); ctx.quadraticCurveTo(x - 27, y - 20, x - 10, y - 22); ctx.stroke();
  ctx.fillStyle = '#bfe3ff'; ctx.fillRect(x - 10, y - 6, 22, 5);
}

function drawDroplets(ctx, x, y, frame) {
  ctx.fillStyle = 'rgba(80,170,255,.85)';
  for (let i = 0; i < 8; i += 1) ctx.beginPath(), ctx.arc(x + i * 4, y + ((frame + i * 5) % 18), 2.4, 0, Math.PI * 2), ctx.fill();
}

function drawEffects(ctx, state) {
  for (const effect of state.effects) {
    const r = plotRect(effect.plotIndex);
    ctx.fillStyle = 'rgba(255,248,190,.96)'; roundRect(ctx, r.x + 28, r.y + 8, r.w - 56, 24, 12); ctx.fill();
    ctx.fillStyle = '#274e13'; ctx.font = '700 13px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(effect.text, r.x + r.w / 2, r.y + 24); ctx.textAlign = 'left';
  }
}

function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.fillStyle = 'rgba(39,78,19,.92)'; roundRect(ctx, 238, 82, 384, 30, 15); ctx.fill();
  ctx.fillStyle = '#fffbe8'; ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(state.banner, 430, 102); ctx.textAlign = 'left';
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
