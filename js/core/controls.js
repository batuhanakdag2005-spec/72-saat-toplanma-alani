import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import { moveStreetBody } from "./followCamera.js?v=4";
import { onLangChange, t } from "./i18n.js?v=4";

const EYE_HEIGHT = 1.6;
const WALK_SPEED = 3.0;
function lockErrorText() {
  return t(
    "Pointer lock failed. Press Continue again.",
    "Fare kilidi alınamadı. Tekrar 'Devam et' düğmesine bas."
  );
}

export function createControls({
  camera,
  canvas,
  pauseOverlay,
  resumeButton,
  pauseNote,
  isWalkable,
  body,
  getSpeed,
  isUiPanelOpen,
  onPause,
  onResume,
  onFirstLock
}) {
  const pointerLock = new PointerLockControls(camera, canvas);
  const pressedKeys = new Set();
  let hasLockedOnce = false;
  let lockError = false;

  function clearKeys() {
    pressedKeys.clear();
  }

  function setPauseNote(text) {
    if (!pauseNote) {
      return;
    }

    if (!text) {
      pauseNote.textContent = "";
      pauseNote.hidden = true;
      return;
    }

    pauseNote.textContent = text;
    pauseNote.hidden = false;
  }

  function showPauseOverlay() {
    if (pauseOverlay) {
      pauseOverlay.hidden = false;
    }
    if (resumeButton) {
      resumeButton.focus();
    }
  }

  function hidePauseOverlay() {
    if (pauseOverlay) {
      pauseOverlay.hidden = true;
    }
    lockError = false;
    setPauseNote("");
  }

  function requestLock() {
    if (pointerLock.isLocked) {
      return;
    }

    try {
      pointerLock.lock();
    } catch (_error) {
      handlePointerLockError();
    }
  }

  function isPanelOpen() {
    return typeof isUiPanelOpen === "function" && isUiPanelOpen();
  }

  function handleCanvasClick() {
    if (isPanelOpen()) {
      return;
    }
    if (pauseOverlay && !pauseOverlay.hidden) {
      return;
    }
    requestLock();
  }

  function handleResumeClick() {
    setPauseNote("");
    requestLock();
  }

  function handleLock() {
    hidePauseOverlay();
    if (!hasLockedOnce) {
      hasLockedOnce = true;
      if (typeof onFirstLock === "function") {
        onFirstLock();
      }
    }
    if (typeof onResume === "function") {
      onResume();
    }
  }

  function pause() {
    clearKeys();
    if (typeof onPause === "function") {
      onPause();
    }
    showPauseOverlay();
  }

  function handleUnlock() {
    clearKeys();
    if (typeof onPause === "function") {
      onPause();
    }
    if (isPanelOpen()) {
      return;
    }
    showPauseOverlay();
  }

  function handlePointerLockError() {
    clearKeys();
    if (typeof onPause === "function") {
      onPause();
    }
    lockError = true;
    setPauseNote(lockErrorText());
    showPauseOverlay();
  }

  function handleVisibilityChange() {
    if (!document.hidden) {
      return;
    }

    clearKeys();
    if (typeof onPause === "function") {
      onPause();
    }
    showPauseOverlay();

    if (pointerLock.isLocked) {
      pointerLock.unlock();
    }
  }

  function handleKeyDown(event) {
    pressedKeys.add(event.code);
  }

  function handleKeyUp(event) {
    pressedKeys.delete(event.code);
  }

  function update(dt) {
    if (!pointerLock.isLocked) {
      return;
    }

    let forward = 0;
    let right = 0;

    if (pressedKeys.has("KeyW") || pressedKeys.has("ArrowUp")) {
      forward += 1;
    }
    if (pressedKeys.has("KeyS") || pressedKeys.has("ArrowDown")) {
      forward -= 1;
    }
    if (pressedKeys.has("KeyD") || pressedKeys.has("ArrowRight")) {
      right += 1;
    }
    if (pressedKeys.has("KeyA") || pressedKeys.has("ArrowLeft")) {
      right -= 1;
    }

    if (body) {
      const shift = pressedKeys.has("ShiftLeft") || pressedKeys.has("ShiftRight");
      const speed = typeof getSpeed === "function" ? getSpeed(forward, shift) : WALK_SPEED;
      moveStreetBody(body, camera, dt, forward, right, speed, isWalkable);
      return;
    }

    const oldX = camera.position.x;
    const oldZ = camera.position.z;

    if (forward !== 0 || right !== 0) {
      const length = Math.hypot(forward, right);
      const step = WALK_SPEED * dt;
      pointerLock.moveForward((forward / length) * step);
      pointerLock.moveRight((right / length) * step);
    }

    const newX = camera.position.x;
    const newZ = camera.position.z;

    if (typeof isWalkable === "function" && !isWalkable(newX, newZ)) {
      if (isWalkable(newX, oldZ)) {
        camera.position.z = oldZ;
      } else if (isWalkable(oldX, newZ)) {
        camera.position.x = oldX;
      } else {
        camera.position.x = oldX;
        camera.position.z = oldZ;
      }
    }
    camera.position.y = EYE_HEIGHT;
  }

  const stopLang = onLangChange(() => {
    if (lockError) setPauseNote(lockErrorText());
  });

  function dispose() {
    stopLang();
    clearKeys();
    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);
    window.removeEventListener("blur", clearKeys);
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    document.removeEventListener("pointerlockerror", handlePointerLockError);
    canvas.removeEventListener("click", handleCanvasClick);
    if (resumeButton) {
      resumeButton.removeEventListener("click", handleResumeClick);
    }
    pointerLock.removeEventListener("lock", handleLock);
    pointerLock.removeEventListener("unlock", handleUnlock);
    pointerLock.dispose();
  }

  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", clearKeys);
  document.addEventListener("visibilitychange", handleVisibilityChange);
  document.addEventListener("pointerlockerror", handlePointerLockError);
  canvas.addEventListener("click", handleCanvasClick);
  if (resumeButton) {
    resumeButton.addEventListener("click", handleResumeClick);
  }
  pointerLock.addEventListener("lock", handleLock);
  pointerLock.addEventListener("unlock", handleUnlock);

  function releaseLock() {
    if (pointerLock.isLocked) {
      pointerLock.unlock();
    }
  }

  return {
    update,
    dispose,
    isLocked: () => pointerLock.isLocked,
    releaseLock,
    resumeLock: requestLock,
    pause
  };
}
