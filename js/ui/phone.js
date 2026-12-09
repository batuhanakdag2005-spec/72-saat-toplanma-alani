function createEl(tag, className, styles) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (styles) {
    Object.assign(el.style, styles);
  }
  return el;
}

function createPhoneOverlay(costs, onClose) {
  const overlay = createEl("div", "pause-overlay", { zIndex: "10" });
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "phone-panel-title");
  overlay.hidden = true;

  const card = createEl("div", "pause-card", {
    maxWidth: "28rem",
    textAlign: "left"
  });

  const title = createEl("h2", "pause-title", { textAlign: "center" });
  title.id = "phone-panel-title";
  title.textContent = "Telefon";

  const batteryLine = createEl("p", "", {
    margin: "0 0 0.75rem",
    fontWeight: "700",
    color: "#16202a"
  });

  const offLine = createEl("p", "", {
    margin: "0 0 0.75rem",
    fontWeight: "700",
    color: "#991b1b"
  });
  offLine.textContent = "Telefon kapalı";
  offLine.hidden = true;

  const flashlightCost = costs ? costs.FLASHLIGHT_ROOM : 1;
  const flashlightLine = createEl("p", "", {
    margin: "0 0 0.9rem",
    color: "#16202a"
  });
  flashlightLine.textContent =
    "Fener: açık. Her odaya ilk girişte −%" + flashlightCost + ", aynı odaya dönmek bedava.";

  const mapCost = costs ? costs.MAP : 2;
  const mapButton = createEl("button", "start-button", {
    width: "100%",
    marginBottom: "0.4rem",
    backgroundColor: "#64748b",
    opacity: "0.65",
    cursor: "not-allowed"
  });
  mapButton.type = "button";
  mapButton.disabled = true;
  mapButton.textContent = "Harita (−%" + mapCost + ")";

  const mapNote = createEl("p", "", {
    margin: "0 0 0.9rem",
    fontSize: "0.92rem",
    color: "#394856"
  });
  mapNote.textContent = "Harita evde kapalı, sokakta kullanılır.";

  const streetNote = createEl("p", "", {
    margin: "0 0 1.25rem",
    fontSize: "0.92rem",
    color: "#64748b"
  });
  streetNote.textContent = "SMS ve arama sokakta kullanılabilir.";

  const actions = createEl("div", "actions");
  const closeButton = createEl("button", "start-button");
  closeButton.type = "button";
  closeButton.textContent = "Kapat";
  closeButton.addEventListener("click", onClose);
  actions.appendChild(closeButton);

  card.append(
    title,
    batteryLine,
    offLine,
    flashlightLine,
    mapButton,
    mapNote,
    streetNote,
    actions
  );
  overlay.appendChild(card);

  return { overlay, batteryLine, offLine, closeButton };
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
  const panel = createPhoneOverlay(costs, () => closePanel("button"));
  container.appendChild(panel.overlay);

  function renderBattery(value) {
    const level = typeof value === "number" ? value : 0;
    panel.batteryLine.textContent = "Şarj: %" + level;
    panel.offLine.hidden = level > 0;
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
    dispose
  };
}
