import { spendBattery } from "../core/battery.js";
import { PHONE_DECISION } from "../data/streetEventData.js";
import { applyBatteryFill, phoneStyles as s } from "./phoneStyles.js";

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
  cell.appendChild(labelEl);
  if (status) {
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
  title.textContent = "Telefon";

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
  const fener = createLabeledCell("div", s.appCell, createFenerIcon(), "Fener", "Açık");
  const mapButton = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createLockIcon(),
    "Harita (−%" + mapCost + ")",
    ""
  );
  const messages = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createGlyphIcon("✉"),
    "Mesajlar",
    "Sokakta"
  );
  const calls = createLabeledCell(
    "button",
    Object.assign({}, s.appCell, s.appCellDisabled),
    createGlyphIcon("☎"),
    "Telefon",
    "Sokakta"
  );
  grid.append(fener, mapButton, messages, calls);

  const widget = createEl("div", s.widget);
  const flashlightLine = createEl("p", s.note);
  flashlightLine.textContent =
    "Fener: açık. Her odaya ilk girişte −%" + flashlightCost + ", aynı odaya dönmek bedava.";
  const mapNote = createEl("p", s.note);
  mapNote.textContent = "Harita evde kapalı, sokakta kullanılır.";
  const streetNote = createEl("p", s.noteMuted);
  streetNote.textContent = "SMS ve arama sokakta kullanılabilir.";
  const actionText = createEl("p", s.note);
  const explain = createEl("p", s.noteMuted);
  explain.hidden = true;
  widget.append(flashlightLine, mapNote, streetNote, actionText, explain);
  home.append(grid, widget);

  const offLayer = createEl("div", s.offLayer);
  offLayer.hidden = true;
  const offText = createEl("p", s.offText);
  offText.textContent = "Telefon kapalı";
  offLayer.appendChild(offText);

  const closeButton = createEl("button", s.closeBar);
  closeButton.type = "button";
  closeButton.textContent = "Kapat";
  closeButton.addEventListener("click", onClose);

  screen.append(statusBar, home, offLayer, closeButton);
  body.append(notch, screen);
  overlay.append(title, body);

  return {
    overlay, chargeText, batteryFill, screen, home, offLayer, closeButton,
    messages, calls, fener, flashlightLine, mapNote, streetNote, actionText, explain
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
  const smsCost = costs && costs.SMS ? costs.SMS : 1;
  const callCost = costs && costs.CALL ? costs.CALL : 3;
  const panel = createPhoneOverlay(costs, () => closePanel("button"));
  container.appendChild(panel.overlay);

  function renderBattery(value) {
    const level = typeof value === "number" ? value : 0;
    panel.chargeText.textContent = "Şarj: %" + level;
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

  function showExplain(lead) {
    panel.actionText.textContent = lead;
    panel.explain.textContent = PHONE_DECISION.explanation;
    panel.explain.hidden = false;
  }

  function onSms() {
    if (!streetMode || !(getBattery() > 0)) return;
    if (smsSent) {
      panel.actionText.textContent = "Ailene SMS zaten gönderildi.";
      return;
    }
    if (getBattery() < smsCost) return;
    spendBattery(smsCost);
    smsSent = true;
    showExplain("Güvendeyim, toplanma alanına geliyorum.");
  }

  function onCall() {
    if (!streetMode || getBattery() < callCost) return;
    spendBattery(callCost);
    showExplain("Hatlar yoğun, arama bağlanamadı. (Oyun tasarımı)");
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
    window.removeEventListener("keydown", handleKeyDown);
    if (typeof unsubscribeBattery === "function") {
      unsubscribeBattery();
    }
    panel.overlay.remove();
  }

  window.addEventListener("keydown", handleKeyDown);

  return {
    isOpen: () => isPanelOpen,
    dispose,
    hasSms: () => smsSent,
    setStreetMode(on) {
      streetMode = Boolean(on);
      if (!streetMode) return;
      panel.screen.style.overflowY = "auto";
      panel.fener.statusEl.textContent = "Kapalı";
      panel.flashlightLine.textContent = "Fener sokakta kapalı.";
      panel.mapNote.textContent = "Harita bu sürümde kapalı.";
      panel.streetNote.textContent = "";
      panel.messages.disabled = false;
      if (panel.messages.statusEl) panel.messages.statusEl.textContent = "";
      renderBattery(typeof getBattery === "function" ? getBattery() : 0);
    },
    markSmsFromChoice() {
      if (typeof getBattery === "function" && getBattery() >= smsCost) spendBattery(smsCost);
      smsSent = true;
      showExplain("Güvendeyim, toplanma alanına geliyorum.");
    },
    markCallFromChoice() {
      if (typeof getBattery === "function" && getBattery() >= callCost) spendBattery(callCost);
      showExplain("Hatlar yoğun, arama bağlanamadı. (Oyun tasarımı)");
    }
  };
}
