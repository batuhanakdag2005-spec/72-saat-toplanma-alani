// Yatak, vuruş ve kısa efektler. Ses grafiği audio.js içinde kurulur.

function stopNode(node) {
  try {
    if (typeof node.stop === "function") node.stop();
  } catch (_error) {
    // Zaten durmuş olabilir.
  }
  try {
    node.disconnect();
  } catch (_error) {
    // Bağlantı kopmuş olabilir.
  }
}

function addOsc(context, nodes, dest, partial) {
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = partial.type || "sine";
  osc.frequency.value = partial.freq;
  osc.detune.value = partial.detune || 0;
  gain.gain.value = partial.level;
  osc.connect(gain);
  gain.connect(dest);
  osc.start();
  nodes.push(osc);
}

function at(context, when) {
  return Math.max(when, context.currentTime + 0.005);
}

function blip(context, dest, when, freq, dur, level) {
  const start = at(context, when);
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.72), start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  osc.stop(start + dur + 0.03);
}

function chime(context, dest, freq, when, dur, level) {
  const start = at(context, when);
  const osc = context.createOscillator();
  const bright = context.createOscillator();
  const gain = context.createGain();
  const brightGain = context.createGain();
  osc.type = "sine";
  bright.type = "sine";
  osc.frequency.setValueAtTime(freq * 1.45, start);
  osc.frequency.exponentialRampToValueAtTime(freq, start + 0.07);
  bright.frequency.value = freq * 2.4;
  brightGain.gain.setValueAtTime(0.28, start);
  brightGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  bright.connect(brightGain);
  brightGain.connect(gain);
  osc.connect(gain);
  gain.connect(dest);
  osc.start(start);
  bright.start(start);
  const end = start + dur + 0.04;
  osc.stop(end);
  bright.stop(end);
}

export function createCues(kit) {
  let bed = null;
  let rumbleBuffer = null;

  function stopBed(seconds) {
    const old = bed;
    if (!old) return;
    bed = null;
    if (old.timer) window.clearInterval(old.timer);
    try {
      kit.ramp(old.gain.gain, 0.0001, seconds);
    } catch (_error) {
      // Eski yatak kapanmış olabilir.
    }
    window.setTimeout(() => {
      old.nodes.forEach(stopNode);
      stopNode(old.gain);
    }, seconds * 1000 + 80);
  }

  function startBed(partials, level, filterHz, settle) {
    const context = kit.context();
    const gain = context.createGain();
    const nodes = [];
    gain.connect(kit.musicGain());
    partials.forEach((partial) => addOsc(context, nodes, gain, partial));
    const now = context.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(level, now + 1.15);
    if (typeof settle === "number") {
      gain.gain.linearRampToValueAtTime(settle, now + 7.5);
    }
    try {
      kit.ramp(kit.musicFilter().frequency, filterHz, 1.1);
    } catch (_error) {
      // Filtre yoksa yatak yine çalar.
    }
    bed = { gain, nodes, timer: 0 };
    return bed;
  }

  function bindPulse(part, bpm, hit) {
    const context = kit.context();
    const beat = 60 / bpm;
    let next = context.currentTime + 0.2;
    part.timer = window.setInterval(() => {
      try {
        if (bed !== part) return;
        if (kit.isPaused() || kit.isMuted()) {
          next = kit.context().currentTime + 0.06;
          return;
        }
        const now = kit.context().currentTime;
        if (next < now) next = now + 0.02;
        while (next < now + 0.32) {
          hit(part.gain, next);
          next += beat;
        }
      } catch (_error) {
        // Vuruş planı oyunu durdurmasın.
      }
    }, 90);
  }

  function makeRumble(context) {
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, rate * 2, rate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      last = last * 0.985 + (Math.random() * 2 - 1) * 0.015;
      data[i] = last * 8;
    }
    return buffer;
  }

  return {
    stopBed,
    playHouse() {
      const part = startBed(
        [
          { freq: 55, level: 0.72 },
          { freq: 82.41, level: 0.28, detune: 6 }
        ],
        0.5,
        480
      );
      bindPulse(part, 72, (dest, when) => blip(kit.context(), dest, when, 92, 0.2, 0.07));
    },
    playStreet() {
      const part = startBed(
        [
          { freq: 55, level: 0.62 },
          { freq: 82.41, level: 0.34, detune: -5 },
          { freq: 110, type: "triangle", level: 0.16, detune: 4 },
          { freq: 130.81, level: 0.22 }
        ],
        0.58,
        760
      );
      bindPulse(part, 88, (dest, when) => {
        const context = kit.context();
        blip(context, dest, when, 64, 0.16, 0.11);
        blip(context, dest, when + 0.17, 48, 0.2, 0.06);
      });
    },
    playResult() {
      startBed(
        [
          { freq: 87.31, level: 0.5 },
          { freq: 110, level: 0.32 },
          { freq: 130.81, level: 0.4 },
          { freq: 174.61, level: 0.22 }
        ],
        0.46,
        880,
        0.3
      );
    },
    playPickup() {
      const context = kit.context();
      const now = context.currentTime;
      const dest = kit.sfxGain();
      chime(context, dest, 523.25, now, 0.28, 0.16);
      chime(context, dest, 783.99, now + 0.09, 0.34, 0.11);
    },
    playDecision(correct) {
      const context = kit.context();
      const now = context.currentTime;
      const dest = kit.sfxGain();
      if (correct) {
        chime(context, dest, 392, now, 0.32, 0.13);
        chime(context, dest, 493.88, now + 0.09, 0.36, 0.11);
        chime(context, dest, 587.33, now + 0.16, 0.42, 0.09);
        return;
      }
      chime(context, dest, 196, now, 0.24, 0.12);
      chime(context, dest, 155.56, now + 0.14, 0.3, 0.1);
    },
    playTremor(durationSec) {
      const context = kit.context();
      const dur = Math.max(0.3, Math.min(8, Number(durationSec) || 1));
      const now = context.currentTime + 0.01;
      const attack = Math.min(0.2, dur * 0.2);
      const gain = context.createGain();
      const filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 150;
      filter.Q.value = 0.65;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.42, now + attack);
      gain.gain.linearRampToValueAtTime(0.28, now + dur * 0.65);
      gain.gain.linearRampToValueAtTime(0.0001, now + dur);
      filter.connect(gain);
      gain.connect(kit.sfxGain());

      if (!rumbleBuffer) rumbleBuffer = makeRumble(context);
      const noise = context.createBufferSource();
      noise.buffer = rumbleBuffer;
      noise.loop = true;
      noise.connect(filter);
      noise.start(now);
      noise.stop(now + dur + 0.05);

      const osc = context.createOscillator();
      const oscGain = context.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(46, now);
      osc.frequency.linearRampToValueAtTime(32, now + dur);
      oscGain.gain.value = 0.55;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }
  };
}
