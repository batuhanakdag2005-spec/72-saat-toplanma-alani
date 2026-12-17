import { spendBattery } from "../core/battery.js?v=4";
import { onLangChange, pick, t } from "../core/i18n.js?v=4";
import { PHONE_DECISION } from "../data/streetEventData.js?v=4";
import { applyBatteryFill, phoneStyles as s } from "./phoneStyles.js?v=4";

function createEl(tag, styles) {
  const el = document.createElement(tag);
  if (styles) {
    Object.assign(el.style, styles);
  }
  return el;
}

function createLabeledCell(tag, styles, icon, label, status) {
  const cell = createEl(tag, styles);
  if (tag === "button") {
    cell.type = "button";
    cell.disabled = true;
  }
  cell.appendChild(icon);
  const labelEl = createEl("span", s.appLabel);
  labelEl.textContent = label;
  cell.labelEl = labelEl;
  cell.appendChild(labelEl);
  if (typeof status === "string") {
    const statusEl = createEl("span", s.appStatus);
    statusEl.textContent = status;
    cell.statusEl = statusEl;
    cell.appendChild(statusEl);
  }
  return cell;
}

function createFenerIcon() {
  const tile = createEl("div", Object.assign({}, s.iconTile, s.iconFener));
  tile.appendChild(createEl("div", s.bulb));
  return tile;
}

function createLockIcon() {
  const tile = createEl("div", Object.assign({}, s.iconTile, s.iconDim));
  const lock = createEl("div", s.lockWrap);
  lock.append(createEl("div", s.lockShackle), createEl("div", s.lockBody));
  tile.appendChild(lock);
  return tile;
}

function createGlyphIcon(symbol) {
  const tile = createEl("div", Object.assign({}, s.iconTile, s.iconDim));
  const mark = createEl("span", s.glyph);
  mark.textContent = symbol;
  tile.appendChild(mark);
  return tile;
}

function createPhoneOverlay(costs, onClose) {
  const overlay = createEl("div", null);
  overlay.className = "pause-overlay";
  overlay.style.zIndex = "10";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "phone-panel-title");
  overlay.hidden = true;

  const title = createEl("h2", s.srOnly);
  title.id = "phone-panel-title";
  title.textContent = "";

  const body = createEl("div", s.body);
  const notch = createEl("div", s.notch);
  notch.appendChild(createEl("div", s.cameraDot));

  const screen = createEl("div", s.screen);
  const statusBar = createEl("div", s.statusBar);
  const batteryCluster = createEl("div", s.batteryCluster);
  const batteryShell = createEl("div", s.batteryShell);
  const batteryFill = createEl("div", s.batteryFill);
  batteryShell.append(batteryFill, createEl("div", s.batteryTip));
  const chargeText = createEl("span", s.chargeText);
  batteryCluster.append(batteryShell, chargeText);
  statusBar.appendChild(batteryCluster);

  const flashlightCost = costs ? costs.FLASHLIGHT_ROOM : 1;
  const mapCost = costs ? costs.MAP : 2;

  const home = createEl("div", s.home);
  const grid = createEl("div", s.grid);
  const fener = createLabeledCell("div", s.appCell, createFenerIcon(), "", "");
  const mapButton = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createLockIcon(),
    ""
  );
  const messages = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createGlyphIcon("✉"),
    "",
    ""
  );
  const calls = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createGlyphIcon("☎"),
    "",
    ""
  );
  grid.append(fener, mapButton, messages, calls);

  const widget = createEl("div", s.widget);
  const flashlightLine = createEl("p", s.note);
  const mapNote = createEl("p", s.note);
  const streetNote = createEl("p", s.noteMuted);
  const actionText = createEl("p", s.note);
  const explain = createEl("p", s.noteMuted);
  explain.hidden = true;
  widget.append(flashlightLine, mapNote, streetNote, actionText, explain);
  home.append(grid, widget);

  const offLayer = createEl("div", s.offLayer);
  offLayer.hidden = true;
  const offText = createEl("p", s.offText);
  offLayer.appendChild(offText);

  const closeButton = createEl("button", s.closeBar);
  closeButton.type = "button";
  closeButton.addEventListener("click", onClose);

  screen.append(statusBar, home, offLayer, closeButton);
  body.append(notch, screen);
  overlay.append(title, body);

  return {
    overlay, title, chargeText, batteryFill, screen, home, offLayer, closeButton,
    messages, calls, fener, mapButton, flashlightLine, mapNote, streetNote, actionText, explain,
    offText, flashlightCost, mapCost
  };
}

export function createPhone({
  container,
  getBattery,
  onBatteryChange,
  costs,
  onPanelOpenChange,
  canOpenPanel
}) {
  let isPanelOpen = false;
  let streetMode = false;
  let smsSent = false;
  let actionKind = "";
  const smsCost = costs && costs.SMS ? costs.SMS : 1;
  const callCost = costs && costs.CALL ? costs.CALL : 3;
  const panel = createPhoneOverlay(costs, () => closePanel("button"));
  container.appendChild(panel.overlay);

  function actionCopy() {
    if (actionKind === "sms") {
      return t("I am safe, I am coming to the assembly area.", "Güvendeyim, toplanma alanına geliyorum.");
    }
    if (actionKind === "sms-done") {
      return t("SMS already sent to your family.", "Ailene SMS zaten gönderildi.");
    }
    if (actionKind === "call") {
      return t(
        "The lines are busy and the call did not connect. (Game design)",
        "Hatlar yoğun, arama bağlanamadı. (Oyun tasarımı)"
      );
    }
    return "";
  }

  function applyCopy() {
    panel.title.textContent = t("Phone", "Telefon");
    panel.closeButton.textContent = t("Close", "Kapat");
    panel.offText.textContent = t("Phone is off", "Telefon kapalı");
    panel.fener.labelEl.textContent = t("Flashlight", "Fener");
    panel.fener.statusEl.textContent = streetMode ? t("Off", "Kapalı") : t("On", "Açık");
    panel.mapButton.labelEl.textContent = t(
      "Map (−%" + panel.mapCost + ")",
      "Harita (−%" + panel.mapCost + ")"
    );
    panel.messages.labelEl.textContent = t("Messages", "Mesajlar");
    panel.calls.labelEl.textContent = t("Phone", "Telefon");
    if (streetMode) {
      panel.flashlightLine.textContent = t("The flashlight is off on the street.", "Fener sokakta kapalı.");
      panel.mapNote.textContent = t("The map is off in this version.", "Harita bu sürümde kapalı.");
      panel.streetNote.textContent = "";
      if (panel.messages.statusEl) panel.messages.statusEl.textContent = "";
      if (panel.calls.statusEl) panel.calls.statusEl.textContent = "";
    } else {
      panel.flashlightLine.textContent = t(
        "Flashlight: on. The first time you enter each room −%" + panel.flashlightCost + "; returning to the same room is free.",
        "Fener: açık. Her odaya ilk girişte −%" + panel.flashlightCost + ", aynı odaya dönmek bedava."
      );
      panel.mapNote.textContent = t(
        "The map is off at home and is used on the street.",
        "Harita evde kapalı, sokakta kullanılır."
      );
      panel.streetNote.textContent = t(
        "SMS and calls can be used on the street.",
        "SMS ve arama sokakta kullanılabilir."
      );
      if (panel.messages.statusEl) panel.messages.statusEl.textContent = t("On the street", "Sokakta");
      if (panel.calls.statusEl) panel.calls.statusEl.textContent = t("On the street", "Sokakta");
    }
    if (actionKind) panel.actionText.textContent = actionCopy();
    if (!panel.explain.hidden) panel.explain.textContent = pick(PHONE_DECISION.explanation);
  }

  function renderBattery(value) {
    const level = typeof value === "number" ? value : 0;
    panel.chargeText.textContent = t("Charge: " + level + "%", "Şarj: %" + level);
    applyBatteryFill(panel.batteryFill, level);
    const isOff = !(level > 0);
    panel.home.hidden = isOff;
    panel.offLayer.hidden = !isOff;
    // hidden, inline display varken tek başına gizlemez
    panel.home.style.display = isOff ? "none" : "flex";
    panel.offLayer.style.display = isOff ? "flex" : "none";
    panel.screen.style.backgroundColor = isOff ? "#000000" : "#1c1c1e";
    if (streetMode && !isOff) panel.calls.disabled = level < callCost;
  }

  const unsubscribeBattery =
    typeof onBatteryChange === "function" ? onBatteryChange(renderBattery) : null;

  if (!unsubscribeBattery && typeof getBattery === "function") {
    renderBattery(getBattery());
  }

  function openPanel() {
    if (isPanelOpen) {
      return;
    }
    if (typeof getBattery === "function") {
      renderBattery(getBattery());
    }
    isPanelOpen = true;
    panel.overlay.hidden = false;
    panel.closeButton.focus();
    if (typeof onPanelOpenChange === "function") {
      onPanelOpenChange(true, "open");
    }
  }

  function closePanel(reason = "toggle") {
    if (!isPanelOpen) {
      return;
    }
    isPanelOpen = false;
    panel.overlay.hidden = true;
    if (typeof onPanelOpenChange === "function") {
      onPanelOpenChange(false, reason);
    }
  }

  function showExplain(kind) {
    actionKind = kind;
    panel.actionText.textContent = actionCopy();
    if (kind === "sms-done") return;
    panel.explain.textContent = pick(PHONE_DECISION.explanation);
    panel.explain.hidden = false;
  }

  function onSms() {
    if (!streetMode || !(getBattery() > 0)) return;
    if (smsSent) {
      showExplain("sms-done");
      return;
    }
    if (getBattery() < smsCost) return;
    spendBattery(smsCost);
    smsSent = true;
    showExplain("sms");
  }

  function onCall() {
    if (!streetMode || getBattery() < callCost) return;
    spendBattery(callCost);
    showExplain("call");
  }

  panel.messages.addEventListener("click", onSms);
  panel.calls.addEventListener("click", onCall);

  function handleKeyDown(event) {
    if (event.repeat) {
      return;
    }
    if (event.code === "KeyT") {
      if (isPanelOpen) {
        closePanel("toggle");
      } else if (typeof canOpenPanel === "function" && canOpenPanel()) {
        openPanel();
      }
      return;
    }
    if (event.code === "Escape" && isPanelOpen) {
      event.preventDefault();
      closePanel("escape");
    }
  }

  function dispose() {
    stopLang();
    window.removeEventListener("keydown", handleKeyDown);
    if (typeof unsubscribeBattery === "function") {
      unsubscribeBattery();
    }
    panel.overlay.remove();
  }

  const stopLang = onLangChange(() => {
    applyCopy();
    renderBattery(typeof getBattery === "function" ? getBattery() : 0);
  });

  window.addEventListener("keydown", handleKeyDown);
  applyCopy();

  return {
    isOpen: () => isPanelOpen,
    dispose,
    hasSms: () => smsSent,
    setStreetMode(on) {
      streetMode = Boolean(on);
      if (!streetMode) return;
      panel.screen.style.overflowY = "auto";
      panel.messages.disabled = false;
      applyCopy();
      renderBattery(typeof getBattery === "function" ? getBattery() : 0);
    },
    markSmsFromChoice() {
      if (typeof getBattery === "function" && getBattery() >= smsCost) spendBattery(smsCost);
      smsSent = true;
      showExplain("sms");
    },
    markCallFromChoice() {
      if (typeof getBattery === "function" && getBattery() >= callCost) spendBattery(callCost);
      showExplain("call");
    }
  };
}
