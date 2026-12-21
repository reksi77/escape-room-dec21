// audio.js — every sound is a WebAudio oscillator or filtered noise burst.
// No audio files: clicks with weight, a key's clink, water, the lock's thunk.

let ctx = null;

function ensureContext() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, seconds, { type = "sine", gain = 0.12, slideTo = null, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.02);
}

function noiseBurst(seconds, { gain = 0.1, lowpass = 900, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.max(1, ac.sampleRate * seconds), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sounds = {
  click() { tone(660, 0.06, { type: "triangle", gain: 0.07 }); noiseBurst(0.04, { gain: 0.04, lowpass: 2400 }); },
  pickup() { tone(880, 0.12, { type: "triangle", gain: 0.1 }); tone(1320, 0.16, { type: "triangle", gain: 0.08, delay: 0.07 }); },
  clink() { tone(2400, 0.18, { gain: 0.06 }); tone(3100, 0.12, { gain: 0.04, delay: 0.05 }); },
  lever() { noiseBurst(0.35, { gain: 0.12, lowpass: 500 }); tone(90, 0.4, { type: "sawtooth", gain: 0.05, slideTo: 55 }); },
  water() { noiseBurst(1.6, { gain: 0.07, lowpass: 700 }); },
  keypadBeep() { tone(1180, 0.07, { type: "square", gain: 0.035 }); },
  denied() { tone(190, 0.22, { type: "square", gain: 0.06 }); tone(160, 0.28, { type: "square", gain: 0.06, delay: 0.16 }); },
  dialTurn() { noiseBurst(0.07, { gain: 0.08, lowpass: 1600 }); tone(420, 0.06, { type: "triangle", gain: 0.06 }); },
  lockOpen() {
    tone(140, 0.3, { type: "sine", gain: 0.22, slideTo: 70 });
    noiseBurst(0.12, { gain: 0.14, lowpass: 1200 });
    tone(1560, 0.25, { gain: 0.05, delay: 0.1 });
  },
  doorOpen() {
    noiseBurst(1.1, { gain: 0.1, lowpass: 420 });
    tone(392, 0.7, { type: "triangle", gain: 0.1, delay: 0.15 });
    tone(523, 0.7, { type: "triangle", gain: 0.1, delay: 0.35 });
    tone(784, 1.0, { type: "triangle", gain: 0.11, delay: 0.55 });
  },
  page() { noiseBurst(0.18, { gain: 0.05, lowpass: 3000 }); },
};
