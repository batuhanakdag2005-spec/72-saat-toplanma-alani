import { BATTERY_COSTS, spendBattery } from "./core/battery.js";
import { clearMessage, initHud, setHint, showMessage } from "./core/hud.js";
import { createEngine } from "./core/engine.js";
import { createControls } from "./core/controls.js";
import { createTestRoomScene } from "./scenes/testRoom3d.js";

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

  const engine = createEngine(canvas);
  const testScene = createTestRoomScene({
    spendBattery,
    showMessage,
    flashlightCost: BATTERY_COSTS.FLASHLIGHT_ROOM
  });

  const controls = createControls({
    camera: testScene.camera,
    canvas,
    pauseOverlay,
    resumeButton,
    pauseNote,
    bounds: testScene.bounds,
    onFirstLock: clearMessage,
    onPause: engine.stop,
    onResume: engine.start
  });

  engine.setScene(testScene, controls.update);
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
