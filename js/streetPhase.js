import { createControls } from "./core/controls.js";
import { createStreetScene } from "./scenes/street3d.js";

const STREET_HINT = "WASD: yürü · Fare: bak · B: çanta · T: telefon · Esc: duraklat";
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
    const bagCount = typeof env.getBagCount === "function"
      ? env.getBagCount()
      : env.streetHandoff.bagCount;
    const battery = typeof env.getBattery === "function"
      ? env.getBattery()
      : env.streetHandoff.battery;
    env.exitDialog.showAssemblyPlaceholder({ bagCount, battery });
  }, 0);
}

export function beginStreet(env) {
  env.exitDialog.hideTransition();
  env.setHint(STREET_HINT);
  env.showMessage(STREET_START_TEXT, { persistent: true });
  env.setPhase("street");

  let streetScene = null;
  streetScene = createStreetScene({
    showMessage: env.showMessage,
    isPlayActive: env.isPlayActive,
    onAssemblyReached: () => handleArrival(env, streetScene)
  });

  const controls = createControls({
    camera: streetScene.camera,
    canvas: env.canvas,
    pauseOverlay: env.pauseOverlay,
    resumeButton: env.resumeButton,
    pauseNote: env.pauseNote,
    isWalkable: streetScene.isWalkable,
    isUiPanelOpen: env.isAnyPanelOpen,
    onFirstLock: env.handleFirstLock,
    onPause: env.engine.stop,
    onResume: env.engine.start
  });

  env.setControls(controls);
  env.engine.setScene(streetScene, controls.update);
  env.engine.start();
}
