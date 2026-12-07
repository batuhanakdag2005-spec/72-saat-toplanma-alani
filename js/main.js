// Şarj değerini tek merkezde tutuyoruz ki metin ve çubuk her zaman eşleşsin.
const INITIAL_BATTERY = 15;

const gameState = {
  battery: INITIAL_BATTERY
};

function renderBattery() {
  const batteryText = document.getElementById("battery-text");
  const batteryFill = document.getElementById("battery-fill");

  if (!batteryText || !batteryFill) {
    return;
  }

  batteryText.textContent = "Şarj: %" + gameState.battery;
  batteryFill.style.width = gameState.battery + "%";
}

function spendBattery(amount) {
  gameState.battery = Math.max(0, gameState.battery - amount);
  renderBattery();
}

function showScreen(screenId) {
  const screenIds = ["start-screen", "house-scene", "neighborhood-placeholder"];
  for (let i = 0; i < screenIds.length; i += 1) {
    const el = document.getElementById(screenIds[i]);
    if (el) {
      el.hidden = screenIds[i] !== screenId;
    }
  }
}

function handleStartClick() {
  showScreen("house-scene");

  const houseTitle = document.getElementById("house-title");
  if (houseTitle) {
    houseTitle.focus();
  }
}

function handleLeaveHouse(correctCount) {
  const summaryEl = document.getElementById("house-summary-count");
  if (summaryEl) {
    summaryEl.textContent = "Çantadaki doğru eşya sayısı: " + correctCount + "/10";
  }

  showScreen("neighborhood-placeholder");

  const neighborhoodTitle = document.getElementById("neighborhood-title");
  if (neighborhoodTitle) {
    neighborhoodTitle.focus();
  }
}

document.addEventListener("DOMContentLoaded", function () {
  renderBattery();

  initHouseScene({
    onSpendBattery: spendBattery,
    onLeaveHouse: handleLeaveHouse
  });

  const startButton = document.getElementById("start-button");
  if (startButton) {
    startButton.addEventListener("click", handleStartClick);
  }
});
