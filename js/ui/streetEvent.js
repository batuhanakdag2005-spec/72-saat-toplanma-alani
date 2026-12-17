import { playDecision } from "../core/audio.js?v=6";
import { onLangChange, pick, t } from "../core/i18n.js?v=4";

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function situationText(data) {
  let text = pick(data.situation);
  if (typeof data.battery === "number" && text.indexOf("%15") !== -1) {
    text = text.replace("%15", "%" + data.battery);
  }
  return text;
}

export function createStreetEvent({ container, onPanelOpenChange }) {
  let root = null;
  let card = null;
  let isPanelOpen = false;
  let view = null;

  function close(reason) {
    if (root) root.remove();
    root = null;
    card = null;
    view = null;
    isPanelOpen = false;
    onPanelOpenChange(false, reason);
  }

  function openShell() {
    root = createEl("div", "pause-overlay");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "street-event-title");
    card = createEl("div", "pause-card");
    root.append(card);
    container.append(root);
    return card;
  }

  function render(shouldFocus) {
    if (!view || !card) return;
    card.replaceChildren();
    const headingText = view.kind === "decision"
      ? t("Decision", "Karar")
      : (view.data.correct ? t("✓ Correct", "✓ Doğru") : t("✕ Wrong", "✕ Yanlış"));
    const heading = createEl("h2", null, headingText);
    heading.id = "street-event-title";
    card.append(heading);
    if (view.kind === "decision") {
      card.append(createEl("p", null, situationText(view.data)));
      const buttons = view.data.options.map((option) => {
        const button = createEl("button", "pause-button", pick(option.text));
        button.type = "button";
        button.addEventListener("click", () => {
          const answered = view.onAnswered;
          close("button");
          answered(option.id, Boolean(option.correct));
        });
        return button;
      });
      card.append(...buttons);
      if (shouldFocus && buttons[0]) buttons[0].focus();
      return;
    }
    card.append(createEl("p", null, pick(view.data.explanation)));
    const button = createEl("button", "pause-button", t("Continue", "Devam et"));
    button.type = "button";
    button.addEventListener("click", () => {
      const done = view.onClose;
      close("button");
      if (done) done();
    });
    card.append(button);
    if (shouldFocus) button.focus();
  }

  const stopLang = onLangChange(() => {
    if (isPanelOpen) render(false);
  });

  function openDecision(data, onAnswered) {
    if (isPanelOpen) return;
    isPanelOpen = true;
    onPanelOpenChange(true, "open");
    openShell();
    view = { kind: "decision", data, onAnswered };
    render(true);
  }

  function openFeedback(data, onClose) {
    if (isPanelOpen) return;
    isPanelOpen = true;
    onPanelOpenChange(true, "open");
    openShell();
    view = { kind: "feedback", data, onClose };
    render(true);
    playDecision(Boolean(data && data.correct));
  }

  return {
    openDecision,
    openFeedback,
    isOpen() { return isPanelOpen; },
    dispose() {
      stopLang();
      if (root) root.remove();
      root = null;
      card = null;
      view = null;
      isPanelOpen = false;
    }
  };
}
