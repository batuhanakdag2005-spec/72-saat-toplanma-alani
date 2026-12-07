const MAX_BAG_SIZE = 10;

function getUniqueRooms(items) {
  const rooms = [];
  for (let i = 0; i < items.length; i += 1) {
    if (!rooms.includes(items[i].room)) {
      rooms.push(items[i].room);
    }
  }
  return rooms;
}

function createStatusBadge(isCorrect, suffixText) {
  const badge = document.createElement("span");
  badge.className = isCorrect ? "status-badge is-correct" : "status-badge is-wrong";
  const label = isCorrect ? "✓ Doğru" : "✕ Yanlış";
  badge.textContent = suffixText ? label + " (" + suffixText + ")" : label;
  return badge;
}

function initHouseScene(callbacks) {
  const rooms = getUniqueRooms(HOUSE_ITEMS);
  const houseState = {
    currentRoom: rooms[0] || "",
    bag: []
  };

  const roomListEl = document.getElementById("room-list");
  const itemListEl = document.getElementById("item-list");
  const feedbackEl = document.getElementById("house-feedback");
  const bagCountEl = document.getElementById("bag-count");
  const bagItemsEl = document.getElementById("bag-items");
  const bagEmptyEl = document.getElementById("bag-empty");
  const leaveButtonEl = document.getElementById("leave-house-button");

  function isInBag(itemId) {
    return houseState.bag.some(function (entry) {
      return entry.id === itemId;
    });
  }

  function showFeedback(type, itemOrMessage) {
    if (!feedbackEl) {
      return;
    }

    feedbackEl.replaceChildren();
    feedbackEl.className = "house-feedback";

    if (type === "item") {
      feedbackEl.classList.add(itemOrMessage.isCorrect ? "feedback-correct" : "feedback-wrong");
      feedbackEl.appendChild(createStatusBadge(itemOrMessage.isCorrect, ""));

      const textEl = document.createElement("p");
      textEl.className = "feedback-text";
      textEl.textContent = itemOrMessage.feedback;
      feedbackEl.appendChild(textEl);
      return;
    }

    feedbackEl.classList.add("feedback-neutral");
    const infoEl = document.createElement("p");
    infoEl.className = "feedback-text";
    infoEl.textContent = itemOrMessage;
    feedbackEl.appendChild(infoEl);
  }

  function renderRooms() {
    if (!roomListEl) {
      return;
    }
    roomListEl.replaceChildren();

    for (let i = 0; i < rooms.length; i += 1) {
      const roomName = rooms[i];
      const button = document.createElement("button");
      button.type = "button";
      button.className = "room-button";
      button.textContent = roomName;
      button.setAttribute("aria-pressed", String(roomName === houseState.currentRoom));

      button.addEventListener("click", function () {
        houseState.currentRoom = roomName;
        renderRooms();
        renderItems();
      });

      roomListEl.appendChild(button);
    }
  }

  function renderItems() {
    if (!itemListEl) {
      return;
    }
    itemListEl.replaceChildren();

    const roomItems = HOUSE_ITEMS.filter(function (item) {
      return item.room === houseState.currentRoom;
    });

    for (let i = 0; i < roomItems.length; i += 1) {
      const item = roomItems[i];
      const picked = isInBag(item.id);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "item-button";
      button.setAttribute("aria-pressed", String(picked));

      if (picked) {
        button.classList.add(item.isCorrect ? "item-picked-correct" : "item-picked-wrong");
      }

      const nameEl = document.createElement("span");
      nameEl.className = "item-name";
      nameEl.textContent = item.name;
      button.appendChild(nameEl);

      if (picked) {
        button.appendChild(createStatusBadge(item.isCorrect, "Çantada"));
      } else {
        const hintEl = document.createElement("span");
        hintEl.className = "item-hint";
        hintEl.textContent = "Çantaya ekle";
        button.appendChild(hintEl);
      }

      button.addEventListener("click", function () {
        toggleItem(item);
      });

      itemListEl.appendChild(button);
    }
  }

  function renderBag() {
    if (bagCountEl) {
      bagCountEl.textContent = "Çanta: " + houseState.bag.length + "/" + MAX_BAG_SIZE;
    }

    if (!bagItemsEl || !bagEmptyEl) {
      return;
    }

    bagItemsEl.replaceChildren();
    bagEmptyEl.hidden = houseState.bag.length > 0;

    for (let i = 0; i < houseState.bag.length; i += 1) {
      const item = houseState.bag[i];
      const listItem = document.createElement("li");

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "bag-chip";
      removeBtn.classList.add(item.isCorrect ? "chip-correct" : "chip-wrong");
      removeBtn.setAttribute("aria-label", item.name + " eşyasını çantadan çıkar");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = (item.isCorrect ? "✓ " : "✕ ") + item.name;
      removeBtn.appendChild(nameSpan);

      const removeHint = document.createElement("span");
      removeHint.className = "chip-remove";
      removeHint.textContent = "Çıkar";
      removeBtn.appendChild(removeHint);

      removeBtn.addEventListener("click", function () {
        toggleItem(item);
      });

      listItem.appendChild(removeBtn);
      bagItemsEl.appendChild(listItem);
    }
  }

  function toggleItem(item) {
    if (isInBag(item.id)) {
      houseState.bag = houseState.bag.filter(function (entry) {
        return entry.id !== item.id;
      });
      // Eşya çıkarmak şarj harcamaz ve harcanan şarjı geri vermez.
      showFeedback("neutral", item.name + " çantadan çıkarıldı.");
      renderItems();
      renderBag();
      return;
    }

    if (houseState.bag.length >= MAX_BAG_SIZE) {
      showFeedback(
        "neutral",
        "Çanta dolu (10/10). Yeni eşya eklemek için çantadaki bir eşyayı çıkarabilirsin."
      );
      return;
    }

    houseState.bag.push(item);
    callbacks.onSpendBattery(1);
    showFeedback("item", item);
    renderItems();
    renderBag();
  }

  if (leaveButtonEl) {
    leaveButtonEl.addEventListener("click", function () {
      const correctCount = houseState.bag.filter(function (item) {
        return item.isCorrect;
      }).length;
      callbacks.onLeaveHouse(correctCount, houseState.bag.length);
    });
  }

  renderRooms();
  renderItems();
  renderBag();
}
