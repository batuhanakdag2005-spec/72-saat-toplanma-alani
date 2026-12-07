import * as THREE from "three";

const MAX_PIXEL_RATIO = 1.5;
const MAX_DELTA_SECONDS = 0.1;

export function createEngine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
  renderer.shadowMap.enabled = false;

  let activeScene = null;
  let frameHandler = null;
  let animationFrameId = null;
  let running = false;
  let lastTime = 0;

  function handleResize() {
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    if (width <= 0 || height <= 0) {
      return;
    }

    if (activeScene && activeScene.camera) {
      activeScene.camera.aspect = width / height;
      activeScene.camera.updateProjectionMatrix();
    }

    renderer.setSize(width, height, false);
  }

  function renderCurrentFrame() {
    if (!activeScene) {
      return;
    }
    renderer.render(activeScene.scene, activeScene.camera);
  }

  function tick(now) {
    if (!running) {
      return;
    }

    const rawDt = (now - lastTime) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), MAX_DELTA_SECONDS);
    lastTime = now;

    if (frameHandler) {
      frameHandler(dt);
    }

    if (activeScene) {
      activeScene.update(dt);
      renderer.render(activeScene.scene, activeScene.camera);
    }

    if (running) {
      animationFrameId = window.requestAnimationFrame(tick);
    }
  }

  function setScene(sceneObj, onFrame) {
    activeScene = sceneObj;
    frameHandler = typeof onFrame === "function" ? onFrame : null;
    handleResize();
    renderCurrentFrame();
  }

  function start() {
    if (running) {
      return;
    }

    running = true;
    lastTime = performance.now();
    animationFrameId = window.requestAnimationFrame(tick);
  }

  function stop() {
    if (!running) {
      return;
    }

    running = false;
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  }

  function dispose() {
    stop();
    window.removeEventListener("resize", handleResize);
    activeScene = null;
    frameHandler = null;
    renderer.dispose();
  }

  window.addEventListener("resize", handleResize);

  return {
    setScene,
    start,
    stop,
    resize: handleResize,
    dispose
  };
}
