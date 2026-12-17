import { setPaused as setAudioPaused, setPhase as setAudioPhase } from "./core/audio.js?v=5";
import { onLangChange, t } from "./core/i18n.js?v=4";
import { createControls } from "./core/controls.js?v=4";
import { createStreetScene } from "./scenes/street3d.js?v=5";
import { createStreetEvent } from "./ui/streetEvent.js?v=5";
import { createResultScreen } from "./ui/resultScreen.js?v=4";

function streetHintText() {
  return t(
    "WASD: walk · Mouse: look · V: camera · Shift: sprint · B: bag · T: phone · Esc: pause",
    "WASD: yürü · Fare: bak · V: kamera · Shift: koş · B: çanta · T: telefon · Esc: duraklat"
  );
}

function cameraHintText() {
  return t("V: switch camera · Shift: sprint", "V: kamera değiştir · Shift: koş");
}

function streetStartText() {
  return t(
    "You are out in the neighborhood. Click the screen to begin",
    "Mahalleye çıktın. Başlamak için ekrana tıkla"
  );
}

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
    setAudioPaused(false);
    setAudioPhase("result");
    if (typeof env.disposeStreetEvent === "function") env.disposeStreetEvent();
  }, 0);
}

export function beginStreet(env) {
  env.exitDialog.hideTransition();
  if (env.bag && env.bag.setStreetMode) env.bag.setStreetMode(true);
  if (env.phone && env.phone.setStreetMode) env.phone.setStreetMode(true);
  env.resultScreen = createResultScreen(env.gameView);
  env.setHint(cameraHintText());
  env.showMessage(streetStartText(), { persistent: true });
  env.setPhase("street");
  setAudioPhase("street");
  setAudioPaused(false);

  const streetEvent = createStreetEvent({
    container: env.gameView,
    onPanelOpenChange: env.handlePanelOpenChange
  });
  if (typeof env.setStreetEvent === "function") env.setStreetEvent(streetEvent);

  let streetScene = null;
  let streetLockedOnce = false;
  streetScene = createStreetScene({
    showMessage: env.showMessage,
    setHint: env.setHint,
    streetHint: streetHintText,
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
      streetLockedOnce = true;
      env.setHint(streetHintText());
      env.handleFirstLock();
    },
    onPause: () => {
      env.engine.stop();
      setAudioPaused(true);
    },
    onResume: () => {
      env.engine.start();
      setAudioPaused(false);
    }
  });

  env.setControls(controls);
  env.engine.setScene(streetScene, controls.update);
  env.engine.start();

  onLangChange(() => {
    if (streetLockedOnce) return;
    env.setHint(cameraHintText());
    env.showMessage(streetStartText(), { persistent: true });
  });
}
