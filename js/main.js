import { isMuted, setPaused as setAudioPaused, setPhase as setAudioPhase, toggleMute } from "./core/audio.js?v=5";
import { BATTERY_COSTS, getBattery, onBatteryChange, spendBattery } from "./core/battery.js?v=4";
import { initI18n, onLangChange, t } from "./core/i18n.js?v=4";
import { clearMessage, initHud, setHint, showMessage } from "./core/hud.js?v=4";
import { createEngine } from "./core/engine.js?v=4";
import { createControls } from "./core/controls.js?v=4";
import { createHouseScene } from "./scenes/house3d.js?v=4";
import { createBag } from "./ui/bag.js?v=5";
import { createPhone } from "./ui/phone.js?v=4";
import { createExitDialog } from "./ui/exitDialog.js?v=4";
import { beginStreet } from "./streetPhase.js?v=5";

const LEAVING_CARD_MS = 1500;
let isGameStarted = false;

function startGame() {
  if (isGameStarted) {
    return;
  }
  isGameStarted = true;

  const startScreen = document.getElementById("start-screen");
  const gameView = document.getElementById("game-view");
  const topBar = document.querySelector(".top-bar");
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
  setAudioPhase("house");
  setAudioPaused(false);

  function houseHint() {
    return t(
      "WASD: walk · Mouse: look · E: take item / door · B: bag · T: phone · Esc: pause",
      "WASD: yürü · Fare: bak · E: eşya al / kapı · B: çanta · T: telefon · Esc: duraklat"
    );
  }

  function clickToStart() {
    return t("Click the screen to begin", "Başlamak için ekrana tıkla");
  }

  setHint(houseHint());
  showMessage(clickToStart(), { persistent: true });

  let phase = "house";
  let streetHandoff = null;
  let leavingTimerId = null;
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

  let controls = null;
  let houseScene = null;
  let bag = null;
  let phone = null;
  let exitDialog = null;
  let streetEvent = null;

  function isAnyPanelOpen() {
    return Boolean(
      (bag && bag.isOpen()) ||
      (phone && phone.isOpen()) ||
      (exitDialog && exitDialog.isOpen()) ||
      (streetEvent && streetEvent.isOpen())
    );
  }

  function isPlayActive() {
    const inPlay = phase === "house" || phase === "street";
    return Boolean(inPlay && controls && controls.isLocked() && !isAnyPanelOpen());
  }

  function handlePanelOpenChange(isOpen, reason) {
    if (!controls || (phase !== "house" && phase !== "street")) {
      return;
    }
    if (isOpen) {
      controls.releaseLock();
    } else if (reason === "escape") {
      controls.pause();
    } else {
      controls.resumeLock();
    }
  }

  const engine = createEngine(canvas);

  function handleExitConfirm() {
    phase = "leaving";

    const items = bag.getItems();
    const bagCount = items.length;
    const battery = getBattery();
    streetHandoff = { items, bagCount, battery };

    bag.setPrompt("");
    clearMessage();
    engine.stop();
    engine.setScene(null);

    if (houseScene) {
      houseScene.dispose();
      houseScene = null;
    }
    if (controls) {
      controls.dispose();
      controls = null;
    }

    exitDialog.showLeaving();
    if (leavingTimerId !== null) {
      window.clearTimeout(leavingTimerId);
    }
    leavingTimerId = window.setTimeout(() => {
      leavingTimerId = null;
      beginStreet({
        engine,
        canvas,
        pauseOverlay,
        resumeButton,
        pauseNote,
        exitDialog,
        streetHandoff,
        getBagCount: () => bag.getItems().length,
        getItems: () => bag.getItems(),
        bag,
        phone,
        getBattery,
        gameView,
        handlePanelOpenChange,
        setStreetEvent: (next) => {
          streetEvent = next;
        },
        disposeStreetEvent: () => {
          if (streetEvent) streetEvent.dispose();
          streetEvent = null;
        },
        setHint,
        showMessage,
        handleFirstLock,
        isAnyPanelOpen,
        isPlayActive,
        setPhase: (next) => {
          phase = next;
        },
        getControls: () => controls,
        setControls: (next) => {
          controls = next;
        }
      });
    }, LEAVING_CARD_MS);
  }

  bag = createBag({
    container: gameView,
    topBar,
    onRemoved: (item) => {
      if (houseScene) {
        houseScene.setItemInRoom(item.id, true);
      }
    },
    onPanelOpenChange: handlePanelOpenChange,
    canOpenPanel: isPlayActive
  });

  phone = createPhone({
    container: gameView,
    getBattery,
    onBatteryChange,
    costs: BATTERY_COSTS,
    onPanelOpenChange: handlePanelOpenChange,
    canOpenPanel: isPlayActive
  });

  exitDialog = createExitDialog({
    container: gameView,
    onPanelOpenChange: handlePanelOpenChange,
    onConfirm: handleExitConfirm
  });

  houseScene = createHouseScene({
    spendBattery,
    showMessage: showSceneMessage,
    flashlightCost: BATTERY_COSTS.FLASHLIGHT_ROOM,
    setLookPrompt: bag.setPrompt,
    setDoorPrompt: bag.setPrompt,
    pickUpItem: bag.tryAdd,
    requestExit: () => {
      if (isPlayActive()) {
        exitDialog.open(bag.getItems().length);
      }
    },
    isPlayActive
  });

  controls = createControls({
    camera: houseScene.camera,
    canvas,
    pauseOverlay,
    resumeButton,
    pauseNote,
    isWalkable: houseScene.isWalkable,
    isUiPanelOpen: isAnyPanelOpen,
    onFirstLock: handleFirstLock,
    onPause: () => {
      engine.stop();
      setAudioPaused(true);
    },
    onResume: () => {
      engine.start();
      setAudioPaused(false);
    }
  });

  engine.setScene(houseScene, controls.update);
  engine.start();

  onLangChange(() => {
    if (phase !== "house") return;
    setHint(houseHint());
    if (!hasLockedOnce) showMessage(clickToStart(), { persistent: true });
  });
}

function renderMuteButton() {
  const button = document.getElementById("mute-button");
  if (!button) return;
  const soundOn = !isMuted();
  button.textContent = soundOn ? "🔊" : "🔇";
  button.setAttribute("aria-pressed", soundOn ? "false" : "true");
  const label = t("Sound On / Mute", "Ses Açık / Sessize Al");
  button.setAttribute("aria-label", label);
  button.title = label;
}

function initMuteButton() {
  const button = document.getElementById("mute-button");
  if (!button) return;
  button.addEventListener("click", () => {
    toggleMute();
    renderMuteButton();
  });
  onLangChange(renderMuteButton);
  renderMuteButton();
}

function init() {
  initI18n();
  initHud();
  initMuteButton();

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
