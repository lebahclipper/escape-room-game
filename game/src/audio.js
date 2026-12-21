// audio.js — every sound is synthesized with WebAudio; no audio files, no network.
let ctx = null;
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
function tone(freq, dur, type = "sine", gain = 0.12, when = 0, slideTo = null) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}
function noise(dur, gain = 0.06, when = 0) {
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + when;
  const buf = ac.createBuffer(1, Math.max(1, ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buf;
  const g = ac.createGain(); g.gain.value = gain;
  const filter = ac.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 900;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}
/** Play one named cue from puzzle-state ("none" stays silent). */
export function playCue(cue) {
  switch (cue) {
    case "click": tone(620, 0.06, "triangle", 0.08); break;
    case "beep": tone(880, 0.09, "square", 0.05); break;
    case "buzz": tone(140, 0.28, "sawtooth", 0.09, 0, 90); break;
    case "rattle": noise(0.16, 0.1); tone(180, 0.12, "square", 0.05, 0.03); break;
    case "rustle": noise(0.3, 0.07); break;
    case "pickup": tone(740, 0.1, "triangle", 0.1); tone(1108, 0.16, "triangle", 0.1, 0.08); break;
    case "unlock": tone(392, 0.12, "triangle", 0.12); tone(587, 0.2, "triangle", 0.12, 0.1); noise(0.08, 0.05, 0.02); break;
    case "tick": tone(1250, 0.045, "square", 0.045); break;
    case "chime": [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.7, "sine", 0.11, i * 0.16)); break;
    default: break;
  }
}
