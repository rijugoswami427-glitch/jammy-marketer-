/**
 * Lightweight Web Audio synthesizer for tactile jar pops and pill taps.
 * Respects user mute toggle and only unlocks AudioContext on user gesture.
 */

let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled) return null;
  if (!ctx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

export function setSoundEnabled(val) {
  enabled = Boolean(val);
}

export function isSoundEnabled() {
  return enabled;
}

export function playTap() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.055);
}

export function playJarPop() {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime;

  // Vacuum lid "pop"
  const pop = c.createOscillator();
  const popGain = c.createGain();
  pop.type = 'sine';
  pop.frequency.setValueAtTime(190, now);
  pop.frequency.exponentialRampToValueAtTime(720, now + 0.08);
  pop.frequency.exponentialRampToValueAtTime(240, now + 0.16);
  popGain.gain.setValueAtTime(0.22, now);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  pop.connect(popGain);
  popGain.connect(c.destination);
  pop.start(now);
  pop.stop(now + 0.19);

  // Bright chord sparkle right after lid pop
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    const t = now + 0.12 + idx * 0.055;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.08, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  });
}
