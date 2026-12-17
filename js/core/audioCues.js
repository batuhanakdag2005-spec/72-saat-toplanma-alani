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

function tone(context, dest, when, freq, dur, level, type, endFreq, filterHz) {
  const start = at(context, when);
  const osc = context.createOscillator();
  const gain = context.createGain();
  const attack = Math.min(0.02, Math.max(0.008, dur * 0.22));
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(level, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(gain);
  if (filterHz) {
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(filterHz, start);
    filter.Q.value = 0.7;
    gain.connect(filter);
    filter.connect(dest);
  } else {
    gain.connect(dest);
  }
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
          { freq: 220, type: "sine", level: 0.32 },
          { freq: 261.63, type: "triangle", level: 0.24 },
          { freq: 329.63, type: "sine", level: 0.18 },
          { freq: 110, type: "sine", level: 0.26 }
        ],
        0.38,
        1400
      );
      const beat = 60 / 84;
      let step = 0;
      bindPulse(part, 84, (_dest, when) => {
        const bus = kit.musicGain();
        const freq = step % 2 === 0 ? 220 : 196;
        step += 1;
        tone(kit.context(), bus, when, freq, 0.22, 0.28, "triangle", 0, 1100);
        tone(kit.context(), bus, when + beat * 0.5, 520, 0.06, 0.1, "sine");
      });
    },
    playStreet() {
      const part = startBed(
        [
          { freq: 110, type: "triangle", level: 0.3 },
          { freq: 220, type: "sine", level: 0.28 },
          { freq: 261.63, type: "triangle", level: 0.22 },
          { freq: 329.63, type: "sine", level: 0.18 }
        ],
        0.42,
        1850
      );
      const steps = [220, 261.63, 329.63, 261.63, 293.66, 329.63, 392, 329.63];
      let step = 0;
      bindPulse(part, 104, (_dest, when) => {
        const bus = kit.musicGain();
        const freq = steps[step % steps.length];
        step += 1;
        tone(kit.context(), bus, when, freq, 0.24, 0.3, "triangle", 0, 1500);
        tone(kit.context(), bus, when, 165, 0.15, 0.32, "triangle", 95);
      });
    },
    playResult() {
      startBed(
        [
          { freq: 174.61, type: "sine", level: 0.28 },
          { freq: 220, type: "sine", level: 0.22 },
          { freq: 261.63, type: "triangle", level: 0.2 },
          { freq: 329.63, type: "sine", level: 0.16 },
          { freq: 349.23, type: "sine", level: 0.14 }
        ],
        0.42,
        1800,
        0.25
      );
    },
    playTap() {
      const context = kit.context();
      if (!context) return;
      tone(context, kit.sfxGain(), context.currentTime, 740, 0.09, 0.24, "sine");
    },
    playPickup() {
      const context = kit.context();
      const now = context.currentTime;
      const dest = kit.sfxGain();
      chime(context, dest, 523.25, now, 0.28, 0.34);
      chime(context, dest, 783.99, now + 0.09, 0.34, 0.3);
    },
    playDecision(correct) {
      const context = kit.context();
      const now = context.currentTime;
      const dest = kit.sfxGain();
      if (correct) {
        chime(context, dest, 392, now, 0.32, 0.34);
        chime(context, dest, 493.88, now + 0.09, 0.36, 0.31);
        chime(context, dest, 587.33, now + 0.16, 0.42, 0.28);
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
      filter.frequency.value = 340;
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

      const body = context.createOscillator();
      const bodyGain = context.createGain();
      body.type = "triangle";
      body.frequency.setValueAtTime(110, now);
      body.frequency.exponentialRampToValueAtTime(75, now + dur);
      bodyGain.gain.value = 0.58;
      body.connect(bodyGain);
      bodyGain.connect(filter);
      body.start(now);
      body.stop(now + dur + 0.05);
    }
  };
}
