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

function handleStartClick() {
  const statusMessage = document.getElementById("status-message");

  if (!statusMessage) {
    return;
  }

  statusMessage.textContent = "Hazırlık aşamaları bir sonraki adımda eklenecek.";
}

document.addEventListener("DOMContentLoaded", function () {
  renderBattery();

  const startButton = document.getElementById("start-button");
  if (startButton) {
    startButton.addEventListener("click", handleStartClick);
  }
});
