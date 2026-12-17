import { onLangChange, t } from "../core/i18n.js?v=4";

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

function createConfirmOverlay(onConfirmClick, onCancelClick) {
  const overlay = createEl("div", "pause-overlay", { zIndex: "10" });
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "exit-dialog-title");
  overlay.hidden = true;

  const card = createEl("div", "pause-card", { maxWidth: "28rem" });

  const title = createEl("h2", "pause-title");
  title.id = "exit-dialog-title";
  title.textContent = "";

  const message = createEl("p", "", {
    margin: "0 0 1.4rem",
    color: "#16202a"
  });

  const actions = createEl("div", "actions", { gap: "0.75rem" });

  const yesButton = createEl("button", "start-button");
  yesButton.type = "button";
  yesButton.textContent = "";
  yesButton.addEventListener("click", onConfirmClick);

  const noButton = createEl("button", "start-button", {
    backgroundColor: "#f1f5f9",
    color: "#16202a",
    borderColor: "#cbd5e1"
  });
  noButton.type = "button";
  noButton.textContent = "";
  noButton.addEventListener("click", onCancelClick);

  actions.append(yesButton, noButton);
  card.append(title, message, actions);
  overlay.appendChild(card);

  return { overlay, message, noButton, yesButton, title };
}

export function createExitDialog({ container, onPanelOpenChange, onConfirm }) {
  let isPanelOpen = false;
  let isTransitionVisible = false;
  let openCount = 0;
  let screenMode = "";
  let placeholderSummary = null;

  const confirm = createConfirmOverlay(handleConfirmClick, () => close("button"));

  const screenOverlay = createEl("div", "pause-overlay", {
    zIndex: "20",
    backgroundColor: "#16202a"
  });
  screenOverlay.hidden = true;
  const screenCard = createEl("div", "pause-card", { maxWidth: "28rem" });
  screenOverlay.appendChild(screenCard);

  container.append(confirm.overlay, screenOverlay);

  function applyConfirmCopy() {
    confirm.title.textContent = t("Leave the house", "Evden çık");
    confirm.yesButton.textContent = t("Yes", "Evet");
    confirm.noButton.textContent = t("No", "Hayır");
    confirm.message.textContent = t(
      "Your bag has " + openCount + "/10 items. Do you want to leave the house?",
      "Çantanda " + openCount + "/10 eşya var. Evden çıkmak istiyor musun?"
    );
  }

  function open(bagCount) {
    if (isPanelOpen || isTransitionVisible) {
      return;
    }
    openCount = typeof bagCount === "number" ? bagCount : 0;
    applyConfirmCopy();
    isPanelOpen = true;
    confirm.overlay.hidden = false;
    confirm.noButton.focus();
    if (typeof onPanelOpenChange === "function") {
      onPanelOpenChange(true, "open");
    }
  }

  function close(reason = "button") {
    if (!isPanelOpen) {
      return;
    }
    isPanelOpen = false;
    confirm.overlay.hidden = true;
    if (typeof onPanelOpenChange === "function") {
      onPanelOpenChange(false, reason);
    }
  }

  function handleConfirmClick() {
    if (!isPanelOpen) {
      return;
    }
    isPanelOpen = false;
    confirm.overlay.hidden = true;
    if (typeof onConfirm === "function") {
      onConfirm();
    }
  }

  function showLeaving() {
    isPanelOpen = false;
    confirm.overlay.hidden = true;
    isTransitionVisible = true;

    const statusLine = createEl("p", "", {
      margin: "0",
      fontSize: "1.2rem",
      fontWeight: "700",
      color: "#16202a"
    });
    statusLine.setAttribute("role", "status");
    statusLine.setAttribute("aria-live", "polite");
    statusLine.textContent = t("Leaving the house…", "Evden çıkıyorsun…");
    statusLine.dataset.leaving = "1";

    screenCard.replaceChildren(statusLine);
    screenOverlay.hidden = false;
    screenMode = "leaving";
  }

  function hideTransition() {
    isTransitionVisible = false;
    screenOverlay.hidden = true;
    screenCard.replaceChildren();
    screenMode = "";
  }

  function showAssemblyPlaceholder(summary) {
    isPanelOpen = false;
    confirm.overlay.hidden = true;
    isTransitionVisible = true;

    const bagCount = summary && typeof summary.bagCount === "number" ? summary.bagCount : 0;
    const battery = summary && typeof summary.battery === "number" ? summary.battery : 0;
    placeholderSummary = { bagCount, battery };

    const title = createEl("h2", "pause-title");
    title.textContent = t("You reached the assembly area", "Toplanma alanına ulaştın");

    const intro = createEl("p", "", {
      margin: "0 0 1rem",
      color: "#394856"
    });
    intro.textContent = t(
      "The family scene is not built yet. This is a temporary screen.",
      "Aile sahnesi henüz yapılmadı. Bu geçici bir ekrandır."
    );

    const bagLine = createEl("p", "", {
      margin: "0 0 0.4rem",
      fontWeight: "700",
      color: "#16202a"
    });
    bagLine.textContent = t(
      "In the bag: " + bagCount + "/10 items",
      "Çantada: " + bagCount + "/10 eşya"
    );

    const batteryLine = createEl("p", "", {
      margin: "0 0 1.1rem",
      fontWeight: "700",
      color: "#16202a"
    });
    batteryLine.textContent = t("Charge: " + battery + "%", "Şarj: %" + battery);

    const reloadNote = createEl("p", "", {
      margin: "0",
      fontSize: "0.95rem",
      color: "#64748b"
    });
    reloadNote.textContent = t(
      "Refresh the page to start over (F5).",
      "Baştan başlamak için sayfayı yenile (F5)."
    );

    screenCard.replaceChildren(title, intro, bagLine, batteryLine, reloadNote);
    screenOverlay.hidden = false;
    screenMode = "placeholder";
  }

  function handleKeyDown(event) {
    if (event.repeat || !isPanelOpen) {
      return;
    }
    if (event.code === "Escape") {
      event.preventDefault();
      close("escape");
    }
  }

  const stopLang = onLangChange(() => {
    applyConfirmCopy();
    if (screenMode === "leaving") showLeaving();
    else if (screenMode === "placeholder" && placeholderSummary) {
      showAssemblyPlaceholder(placeholderSummary);
    }
  });

  function dispose() {
    stopLang();
    window.removeEventListener("keydown", handleKeyDown);
    confirm.overlay.remove();
    screenOverlay.remove();
  }

  window.addEventListener("keydown", handleKeyDown);

  return {
    open,
    close,
    isOpen: () => isPanelOpen,
    showLeaving,
    hideTransition,
    showAssemblyPlaceholder,
    dispose
  };
}
