import { onBatteryChange } from "./battery.js";

const MESSAGE_DURATION_MS = 3000;

let batteryTextEl = null;
let batteryFillEl = null;
let hintEl = null;
let messageEl = null;
let staminaRoot = null;
let staminaFill = null;
let messageTimerId = null;
let unsubscribeBattery = null;

function renderBattery(value) {
  if (!batteryTextEl || !batteryFillEl) {
    return;
  }

  batteryTextEl.textContent = "Şarj: %" + value;
  batteryFillEl.style.width = value + "%";
}

export function initHud() {
  batteryTextEl = document.getElementById("battery-text");
  batteryFillEl = document.getElementById("battery-fill");
  hintEl = document.getElementById("hud-hint");
  messageEl = document.getElementById("hud-message");

  if (unsubscribeBattery) {
    unsubscribeBattery();
  }
  unsubscribeBattery = onBatteryChange(renderBattery);

  const gameView = document.getElementById("game-view");
  if (!gameView || staminaRoot) return;
  staminaRoot = document.createElement("div");
  staminaRoot.className = "stamina-bar is-resting";
  staminaRoot.hidden = true;
  staminaRoot.setAttribute("role", "meter");
  staminaRoot.setAttribute("aria-label", "Stamina");
  staminaRoot.setAttribute("aria-valuemin", "0");
  staminaRoot.setAttribute("aria-valuemax", "100");
  staminaRoot.setAttribute("aria-valuenow", "100");
  staminaFill = document.createElement("div");
  staminaFill.className = "stamina-fill";
  staminaRoot.appendChild(staminaFill);
  gameView.appendChild(staminaRoot);
}

export function setStamina(value, sprinting) {
  if (!staminaRoot || !staminaFill) return;
  if (value === null || value === undefined) {
    staminaRoot.hidden = true;
    return;
  }
  staminaRoot.hidden = false;
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  staminaFill.style.width = pct + "%";
  staminaRoot.setAttribute("aria-valuenow", String(pct));
  staminaRoot.classList.toggle("is-resting", value >= 0.999 && !sprinting);
}

export function setHint(text) {
  if (!hintEl) {
    return;
  }

  hintEl.textContent = text || "";
}

export function clearMessage() {
  if (messageTimerId !== null) {
    window.clearTimeout(messageTimerId);
    messageTimerId = null;
  }

  if (!messageEl) {
    return;
  }

  messageEl.textContent = "";
  messageEl.hidden = true;
}

export function showMessage(text, options = {}) {
  if (messageTimerId !== null) {
    window.clearTimeout(messageTimerId);
    messageTimerId = null;
  }

  if (!messageEl) {
    return;
  }

  if (!text) {
    clearMessage();
    return;
  }

  messageEl.textContent = text;
  messageEl.hidden = false;

  // İlk tık mesajı gibi kalıcı mesajlar açıkça temizlenene kadar ekranda kalır.
  if (!options.persistent) {
    messageTimerId = window.setTimeout(() => {
      messageTimerId = null;
      if (messageEl) {
        messageEl.textContent = "";
        messageEl.hidden = true;
      }
    }, MESSAGE_DURATION_MS);
  }
}
