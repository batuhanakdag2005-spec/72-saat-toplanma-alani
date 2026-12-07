import { BATTERY_COSTS, spendBattery } from "./core/battery.js";
import { clearMessage, initHud, setHint, showMessage } from "./core/hud.js";
import { createEngine } from "./core/engine.js";
import { createControls } from "./core/controls.js";
import { createHouseScene } from "./scenes/house3d.js";

let isGameStarted = false;

function startGame() {
  if (isGameStarted) {
    return;
  }
  isGameStarted = true;

  const startScreen = document.getElementById("start-screen");
  const gameView = document.getElementById("game-view");
  const canvas = document.getElementById("game-canvas");
  const pauseOverlay = document.getElementById("pause-overlay");
  const resumeButton = document.getElementById("resume-button");
  const pauseNote = document.getElementById("pause-note");

  if (!startScreen || !gameView || !canvas || !pauseOverlay || !resumeButton) {
    return;
  }

  startScreen.hidden = true;
  gameView.hidden = false;
  document.body.classList.add("in-game");

  setHint("WASD: yürü · Fare: bak · Esc: duraklat");
  showMessage("Başlamak için ekrana tıkla", { persistent: true });

  let hasLockedOnce = false;
  let pendingMessage = null;

  // İlk fare kilidine kadar "ekrana tıkla" mesajını ezmeden son sahne mesajını bekletir.
  function showSceneMessage(text, options) {
    if (!hasLockedOnce) {
      pendingMessage = { text, options };
      return;
    }
    showMessage(text, options);
  }

  function handleFirstLock() {
    hasLockedOnce = true;
    clearMessage();
    if (pendingMessage) {
      showMessage(pendingMessage.text, pendingMessage.options);
      pendingMessage = null;
    }
  }

  const engine = createEngine(canvas);
  const houseScene = createHouseScene({
    spendBattery,
    showMessage: showSceneMessage,
    flashlightCost: BATTERY_COSTS.FLASHLIGHT_ROOM
  });

  const controls = createControls({
    camera: houseScene.camera,
    canvas,
    pauseOverlay,
    resumeButton,
    pauseNote,
    isWalkable: houseScene.isWalkable,
    onFirstLock: handleFirstLock,
    onPause: engine.stop,
    onResume: engine.start
  });

  engine.setScene(houseScene, controls.update);
  engine.start();
}

function init() {
  initHud();

  const startButton = document.getElementById("start-button");
  if (startButton) {
    startButton.addEventListener("click", startGame);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
