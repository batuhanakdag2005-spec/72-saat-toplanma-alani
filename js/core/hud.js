import { onBatteryChange } from "./battery.js";

const MESSAGE_DURATION_MS = 3000;

let batteryTextEl = null;
let batteryFillEl = null;
let hintEl = null;
let messageEl = null;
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
