function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

export function createStreetEvent({ container, onPanelOpenChange }) {
  let root = null;
  let isPanelOpen = false;

  function close(reason) {
    if (root) root.remove();
    root = null;
    isPanelOpen = false;
    onPanelOpenChange(false, reason);
  }

  function openShell(title) {
    root = createEl("div", "pause-overlay");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    const card = createEl("div", "pause-card");
    const heading = createEl("h2", null, title);
    heading.id = "street-event-title";
    root.setAttribute("aria-labelledby", heading.id);
    card.append(heading);
    root.append(card);
    container.append(root);
    return card;
  }

  function openDecision(data, onAnswered) {
    if (isPanelOpen) return;
    isPanelOpen = true;
    onPanelOpenChange(true, "open");
    const card = openShell("Karar");
    card.append(createEl("p", null, data.situation));
    const buttons = data.options.map((option) => {
      const button = createEl("button", "pause-button", option.text);
      button.type = "button";
      button.addEventListener("click", () => {
        close("button");
        onAnswered(option.id, Boolean(option.correct));
      });
      return button;
    });
    card.append(...buttons);
    buttons[0].focus();
  }

  function openFeedback(data, onClose) {
    if (isPanelOpen) return;
    isPanelOpen = true;
    onPanelOpenChange(true, "open");
    const card = openShell(data.correct ? "✓ Doğru" : "✕ Yanlış");
    card.append(createEl("p", null, data.explanation));
    const button = createEl("button", "pause-button", "Devam et");
    button.type = "button";
    button.addEventListener("click", () => {
      close("button");
      if (onClose) onClose();
    });
    card.append(button);
    button.focus();
  }

  return {
    openDecision,
    openFeedback,
    isOpen() { return isPanelOpen; },
    dispose() {
      if (root) root.remove();
      root = null;
      isPanelOpen = false;
    }
  };
}
