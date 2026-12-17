import { playPickup } from "../core/audio.js?v=5";
import { onLangChange, pick, t } from "../core/i18n.js?v=4";

const MAX_BAG_SIZE = 10;
const FEEDBACK_DURATION_MS = 7000;
const BAG_FULL_MESSAGE = {
  en: "The bag is full (10/10). To add a new item, you can take one out of the bag.",
  tr: "Çanta dolu (10/10). Yeni eşya eklemek için çantadaki bir eşyayı çıkarabilirsin."
};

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

function createStatusBadge(isCorrect) {
  const badge = createEl("span", isCorrect ? "status-badge is-correct" : "status-badge is-wrong");
  badge.textContent = isCorrect ? t("✓ Correct", "✓ Doğru") : t("✕ Wrong", "✕ Yanlış");
  return badge;
}

function createBagOverlay(onClose) {
  const overlay = createEl("div", "pause-overlay", { zIndex: "10" });
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "bag-panel-title");
  overlay.hidden = true;

  const card = createEl("div", "pause-card", {
    maxWidth: "32rem",
    maxHeight: "85vh",
    overflowY: "auto",
    textAlign: "left"
  });

  const title = createEl("h2", "pause-title", { textAlign: "center" });
  title.id = "bag-panel-title";

  const emptyText = createEl("p", "bag-empty", { textAlign: "center" });
  emptyText.textContent = "";

  const streetNote = createEl("p", "", {
    margin: "0 0 0.8rem",
    color: "#64748b",
    fontSize: "0.92rem"
  });
  streetNote.textContent = "";
  streetNote.hidden = true;

  const list = createEl("ul", "bag-items");
  const actions = createEl("div", "actions");
  const closeButton = createEl("button", "start-button");
  closeButton.type = "button";
  closeButton.textContent = "";
  closeButton.addEventListener("click", onClose);
  actions.appendChild(closeButton);

  card.append(title, streetNote, emptyText, list, actions);
  overlay.appendChild(card);
  return { overlay, title, emptyText, list, closeButton, streetNote };
}

export function createBag({ container, topBar, onRemoved, onPanelOpenChange, canOpenPanel }) {
  let bag = [];
  let isPanelOpen = false;
  let streetMode = false;
  let feedbackTimerId = null;
  let lastFeedback = null;

  const counterWrapper = createEl("div", "battery-status", { marginRight: "0.75rem" });
  counterWrapper.setAttribute("role", "status");
  counterWrapper.setAttribute("aria-live", "polite");
  const counterText = createEl("span", "battery-text");
  counterWrapper.appendChild(counterText);
  if (topBar) {
    topBar.insertBefore(counterWrapper, topBar.querySelector(".battery-status"));
  }

  const crosshairEl = createEl("div", "", {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
    color: "#f8fafc",
    fontSize: "1.35rem",
    fontWeight: "700",
    lineHeight: "1",
    textShadow: "0 1px 3px rgba(0, 0, 0, 0.9)",
    pointerEvents: "none",
    userSelect: "none",
    zIndex: "2"
  });
  crosshairEl.textContent = "+";
  crosshairEl.setAttribute("aria-hidden", "true");

  const promptEl = createEl("p", "hud-hint", { bottom: "3.4rem", zIndex: "2" });
  promptEl.hidden = true;

  const feedbackEl = createEl("div", "house-feedback", {
    position: "absolute",
    left: "50%",
    bottom: "6.2rem",
    transform: "translateX(-50%)",
    width: "min(90%, 34rem)",
    marginBottom: "0",
    pointerEvents: "none",
    zIndex: "3",
    boxShadow: "0 8px 24px rgba(15, 23, 42, 0.25)"
  });
  feedbackEl.setAttribute("role", "status");
  feedbackEl.setAttribute("aria-live", "polite");
  feedbackEl.hidden = true;

  const panel = createBagOverlay(() => closePanel("button"));
  container.append(crosshairEl, promptEl, feedbackEl, panel.overlay);

  function applyBagChrome() {
    panel.emptyText.textContent = t("Nothing in the bag yet.", "Henüz çantaya eşya eklenmedi.");
    panel.streetNote.textContent = t(
      "Items cannot be taken out of the bag on the street.",
      "Sokakta çantadan eşya çıkarılamaz."
    );
    panel.closeButton.textContent = t("Close", "Kapat");
  }

  function showFeedback(type, itemOrMessage) {
    lastFeedback = { type, itemOrMessage };
    if (feedbackTimerId !== null) {
      window.clearTimeout(feedbackTimerId);
      feedbackTimerId = null;
    }

    feedbackEl.replaceChildren();
    feedbackEl.className = "house-feedback";

    if (type === "item") {
      feedbackEl.classList.add(itemOrMessage.isCorrect ? "feedback-correct" : "feedback-wrong");
      feedbackEl.appendChild(createStatusBadge(itemOrMessage.isCorrect));

      const textEl = createEl("p", "feedback-text");
      textEl.textContent = pick(itemOrMessage.feedback);
      feedbackEl.appendChild(textEl);
    } else {
      feedbackEl.classList.add("feedback-neutral");
      const infoEl = createEl("p", "feedback-text");
      infoEl.textContent = pick(itemOrMessage);
      feedbackEl.appendChild(infoEl);
    }

    feedbackEl.hidden = false;
    feedbackTimerId = window.setTimeout(() => {
      feedbackTimerId = null;
      feedbackEl.hidden = true;
    }, FEEDBACK_DURATION_MS);
  }

  function renderBag(focusIndex = null) {
    applyBagChrome();
    const label = t("Bag: ", "Çanta: ") + bag.length + "/" + MAX_BAG_SIZE;
    counterText.textContent = label;
    panel.title.textContent = label;
    panel.emptyText.hidden = bag.length > 0;
    panel.list.replaceChildren();

    const removeButtons = [];
    bag.forEach((item, index) => {
      const row = createEl(
        "li",
        "bag-chip " + (item.isCorrect ? "chip-correct" : "chip-wrong"),
        { cursor: "default" }
      );
      const nameSpan = createEl("span");
      nameSpan.textContent = (item.isCorrect ? "✓ " : "✕ ") + pick(item.name);
      row.appendChild(nameSpan);

      if (!streetMode) {
        const removeBtn = createEl("button", "chip-remove", {
          background: "transparent",
          border: "1px solid currentColor",
          borderRadius: "6px",
          padding: "0.2rem 0.55rem",
          color: "inherit",
          fontWeight: "700",
          textDecoration: "none",
          cursor: "pointer"
        });
        removeBtn.type = "button";
        removeBtn.textContent = t("Remove", "Çıkar");
        removeBtn.setAttribute("aria-label", pick(item.name) + t(" — remove from bag", " eşyasını çantadan çıkar"));
        removeBtn.addEventListener("click", () => removeItem(item.id, index));
        row.appendChild(removeBtn);
        removeButtons.push(removeBtn);
      }

      panel.list.appendChild(row);
    });

    if (focusIndex !== null && isPanelOpen) {
      if (removeButtons.length > 0) {
        removeButtons[Math.min(focusIndex, removeButtons.length - 1)].focus();
      } else {
        panel.closeButton.focus();
      }
    }
  }

  function tryAdd(item) {
    if (bag.some((entry) => entry.id === item.id)) {
      return "already";
    }
    if (bag.length >= MAX_BAG_SIZE) {
      showFeedback("neutral", BAG_FULL_MESSAGE);
      return "full";
    }

    bag.push(item);
    renderBag();
    showFeedback("item", item);
    playPickup();
    return "added";
  }

  function removeItem(itemId, focusIndex = 0) {
    const removed = bag.find((entry) => entry.id === itemId);
    if (!removed) {
      return;
    }

    bag = bag.filter((entry) => entry.id !== itemId);
    showFeedback("neutral", {
      en: removed.name.en + " was taken out of the bag.",
      tr: removed.name.tr + " çantadan çıkarıldı."
    });
    renderBag(focusIndex);
    if (typeof onRemoved === "function") {
      onRemoved(removed);
    }
  }

  function openPanel() {
    if (isPanelOpen) {
      return;
    }
    isPanelOpen = true;
    panel.overlay.hidden = false;
    renderBag(0);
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
    if (event.code === "KeyB") {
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

  function setPrompt(text) {
    promptEl.textContent = text || "";
    promptEl.hidden = !text;
  }

  function dispose() {
    stopLang();
    window.removeEventListener("keydown", handleKeyDown);
    if (feedbackTimerId !== null) {
      window.clearTimeout(feedbackTimerId);
      feedbackTimerId = null;
    }
    counterWrapper.remove();
    crosshairEl.remove();
    promptEl.remove();
    feedbackEl.remove();
    panel.overlay.remove();
  }

  const stopLang = onLangChange(() => {
    renderBag(null);
    if (lastFeedback && !feedbackEl.hidden) {
      showFeedback(lastFeedback.type, lastFeedback.itemOrMessage);
    }
  });

  window.addEventListener("keydown", handleKeyDown);
  renderBag();

  return {
    setStreetMode(on) {
      streetMode = Boolean(on);
      panel.streetNote.hidden = !streetMode;
      if (isPanelOpen) renderBag(0);
    },
    tryAdd,
    getItems: () => bag.slice(),
    setPrompt,
    isOpen: () => isPanelOpen,
    dispose
  };
}
