import { createControls } from "./core/controls.js";
import { createStreetScene } from "./scenes/street3d.js?v=3";
import { createStreetEvent } from "./ui/streetEvent.js";
import { createResultScreen } from "./ui/resultScreen.js";

const STREET_HINT = "WASD: yürü · Fare: bak · V: kamera · Shift: koş · B: çanta · T: telefon · Esc: duraklat";
const CAMERA_HINT = "V: kamera değiştir · Shift: koş";
const STREET_START_TEXT = "Mahalleye çıktın. Başlamak için ekrana tıkla";

function handleArrival(env, streetScene) {
  env.setPhase("arrived");
  // Aynı karenin render'ı bitmeden sahne silinmesin.
  window.setTimeout(() => {
    env.engine.stop();
    const controls = env.getControls();
    if (controls) {
      controls.dispose();
      env.setControls(null);
    }
    if (document.pointerLockElement) document.exitPointerLock();
    if (env.pauseOverlay) env.pauseOverlay.hidden = true;
    streetScene.dispose();
    env.engine.setScene(null);
    const battery = typeof env.getBattery === "function"
      ? env.getBattery()
      : env.streetHandoff.battery;
    const events = streetScene.getEventResults ? streetScene.getEventResults() : {};
    if (env.streetHandoff) env.streetHandoff.events = events;
    if (env.resultScreen) {
      env.resultScreen.show({
        items: typeof env.getItems === "function" ? env.getItems() : [],
        battery,
        events,
        smsSent: typeof env.phone.hasSms === "function" ? env.phone.hasSms() : false
      });
    }
    if (typeof env.disposeStreetEvent === "function") env.disposeStreetEvent();
  }, 0);
}

export function beginStreet(env) {
  env.exitDialog.hideTransition();
  if (env.bag && env.bag.setStreetMode) env.bag.setStreetMode(true);
  if (env.phone && env.phone.setStreetMode) env.phone.setStreetMode(true);
  env.resultScreen = createResultScreen(env.gameView);
  env.setHint(CAMERA_HINT);
  env.showMessage(STREET_START_TEXT, { persistent: true });
  env.setPhase("street");

  const streetEvent = createStreetEvent({
    container: env.gameView,
    onPanelOpenChange: env.handlePanelOpenChange
  });
  if (typeof env.setStreetEvent === "function") env.setStreetEvent(streetEvent);

  let streetScene = null;
  streetScene = createStreetScene({
    showMessage: env.showMessage,
    setHint: env.setHint,
    streetHint: STREET_HINT,
    isPlayActive: env.isPlayActive,
    getBattery: env.getBattery,
    isPanelOpen: () => streetEvent.isOpen() || env.isAnyPanelOpen(),
    openDecision: (data, onAnswered) => streetEvent.openDecision(data, onAnswered),
    openFeedback: (data, onClose) => streetEvent.openFeedback(data, onClose),
    hasSms: () => env.phone.hasSms(),
    markSmsFromChoice: () => env.phone.markSmsFromChoice(),
    markCallFromChoice: () => env.phone.markCallFromChoice(),
    onAssemblyReached: () => handleArrival(env, streetScene)
  });

  const controls = createControls({
    camera: streetScene.camera,
    canvas: env.canvas,
    pauseOverlay: env.pauseOverlay,
    resumeButton: env.resumeButton,
    pauseNote: env.pauseNote,
    isWalkable: streetScene.isWalkable,
    body: streetScene.player,
    getSpeed: streetScene.moveSpeed,
    isUiPanelOpen: env.isAnyPanelOpen,
    onFirstLock: () => {
      env.setHint(STREET_HINT);
      env.handleFirstLock();
    },
    onPause: env.engine.stop,
    onResume: env.engine.start
  });

  env.setControls(controls);
  env.engine.setScene(streetScene, controls.update);
  env.engine.start();
}
