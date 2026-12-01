// Tiny optional WebAudio feedback; visual effects always carry the same signal.
let audioContext = null;

export function playGardenTone(kind) {
  try {
    audioContext ??= new AudioContext();
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const notes = { act: 520, day: 392, harvest: 784, refill: 330, tool: 440, seed: 587, move: 262 };
    osc.frequency.value = notes[kind] ?? 440;
    osc.type = kind === 'harvest' ? 'triangle' : 'sine';
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {
    // Sound is optional; the canvas and status line already show the result.
  }
}
