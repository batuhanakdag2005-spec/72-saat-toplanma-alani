import { createCues } from "./audioCues.js?v=6";

// Web Audio ile üretilen arka plan: dış ses dosyası yok. Kurulum kısıtlı tarayıcıda da fırlatmaz.

const STORAGE_KEY = "72saat_muted";
const MASTER_LEVEL = 0.46;
const DUCK_LEVEL = 0.25;

let context = null;
let masterGain = null;
let duckGain = null;
let musicGain = null;
let sfxGain = null;
let musicFilter = null;
let muted = readMuted();
let paused = false;
let phase = "idle";

const cues = createCues({
  context: () => context,
  musicGain: () => musicGain,
  musicFilter: () => musicFilter,
  sfxGain: () => sfxGain,
  isPaused: () => paused,
  isMuted: () => muted,
  ramp
});

function readMuted() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "true";
  } catch (_error) {
    return false;
  }
}

function writeMuted(value) {
  try {
    localStorage.setItem(STORAGE_KEY, value ? "true" : "false");
  } catch (_error) {
    // Gizli modda kayıt olmayabilir; seçim bu oturumda yine geçerli.
  }
}

function ramp(param, value, seconds) {
  const now = context.currentTime;
  const current = Number.isFinite(param.value) ? param.value : value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(current, now);
  param.linearRampToValueAtTime(value, now + seconds);
}

function resumeContext() {
  if (!context || context.state !== "suspended") return;
  const pending = context.resume();
  if (pending && typeof pending.catch === "function") pending.catch(() => {});
}

// Otomatik oynatma sesi askıda bırakırsa, sonraki tıklama veya tuş açar.
function onGestureResume() {
  if (context && context.state === "suspended") resumeContext();
}

if (typeof window !== "undefined") {
  window.addEventListener("pointerdown", onGestureResume);
  window.addEventListener("keydown", onGestureResume);
}

function ensureContext() {
  if (context) {
    resumeContext();
    return context;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  context = new AudioCtx();
  masterGain = context.createGain();
  masterGain.gain.value = muted ? 0 : MASTER_LEVEL;
  masterGain.connect(context.destination);

  duckGain = context.createGain();
  duckGain.gain.value = paused ? DUCK_LEVEL : 1;
  duckGain.connect(masterGain);

  musicFilter = context.createBiquadFilter();
  musicFilter.type = "lowpass";
  musicFilter.frequency.value = 1600;
  musicFilter.Q.value = 0.6;
  musicGain = context.createGain();
  musicGain.gain.value = 1;
  musicGain.connect(musicFilter);
  musicFilter.connect(duckGain);

  sfxGain = context.createGain();
  sfxGain.gain.value = 0.85;
  sfxGain.connect(duckGain);
  resumeContext();
  return context;
}

function safeEnsure() {
  try {
    return ensureContext();
  } catch (_error) {
    context = null;
    return null;
  }
}

function withSound(run) {
  try {
    if (muted || !safeEnsure()) return;
    run();
  } catch (_error) {
    // Efekt kurulamazsa oyun sessiz devam eder.
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = Boolean(value);
  writeMuted(muted);
  try {
    if (masterGain) ramp(masterGain.gain, muted ? 0 : MASTER_LEVEL, 0.18);
  } catch (_error) {
    // Sessize alma ses motorunu düşürmesin.
  }
}

export function toggleMute() {
  safeEnsure();
  setMuted(!muted);
  if (!muted) {
    safeEnsure();
    try {
      if (context && masterGain) {
        const now = context.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(MASTER_LEVEL, now);
      }
      cues.playTap();
    } catch (_error) {
      // Onay tıklaması olmazsa ses açık kalır.
    }
  }
  return muted;
}

export function setPaused(value) {
  paused = Boolean(value);
  try {
    if (!paused) resumeContext();
    if (duckGain) ramp(duckGain.gain, paused ? DUCK_LEVEL : 1, paused ? 0.35 : 0.45);
  } catch (_error) {
    // Kısma olmazsa müzik aynı seviyede kalır.
  }
}

export function setPhase(next) {
  try {
    if (!safeEnsure()) return;
    if (next === phase) return;
    phase = next;
    cues.stopBed(0.85);
    if (next === "house") cues.playHouse();
    else if (next === "street") cues.playStreet();
    else if (next === "result") cues.playResult();
  } catch (_error) {
    // Sahne sesi kurulamazsa oyun sessiz devam eder.
  }
}

export function playPickup() {
  withSound(() => cues.playPickup());
}

export function playDecision(correct) {
  withSound(() => cues.playDecision(Boolean(correct)));
}

export function playTremor(durationSec) {
  withSound(() => cues.playTremor(durationSec));
}
