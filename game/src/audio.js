// Tiny original synth sounds: short blips for plant, water, harvest and
// the day-end chime. No audio files, no network.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function blip(freq, dur, type = "sine", gain = 0.05, delay = 0) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export function soundPlant() {
  blip(420, 0.09, "triangle");
}

export function soundWater() {
  blip(300, 0.12, "sine", 0.04);
  blip(520, 0.1, "sine", 0.03, 0.05);
}

export function soundHarvest() {
  blip(660, 0.09, "triangle");
  blip(880, 0.12, "triangle", 0.05, 0.07);
}

export function soundDayEnd() {
  blip(392, 0.14, "sine", 0.04);
  blip(523, 0.18, "sine", 0.04, 0.1);
}

export function soundError() {
  blip(160, 0.12, "square", 0.03);
}
