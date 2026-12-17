import * as THREE from "three";
import { onLangChange, t } from "../core/i18n.js?v=4";

const INTERACT_DISTANCE = 2.5;

export function createHouseExit({ scene, camera, context, doorMeshes }) {
  const doorMeshSet = new Set(doorMeshes || []);
  const raycaster = new THREE.Raycaster();
  raycaster.far = INTERACT_DISTANCE;
  const screenCenter = new THREE.Vector2(0, 0);
  let isLookedAt = false;

  function setLookedAt(nextLookedAt) {
    if (isLookedAt === nextLookedAt) {
      return;
    }

    isLookedAt = nextLookedAt;
    if (typeof context.setDoorPrompt === "function") {
      context.setDoorPrompt(isLookedAt ? t("E: Leave the house", "E: Evden çık") : "");
    }
  }

  function isLookingAtDoor() {
    raycaster.setFromCamera(screenCenter, camera);
    const hits = raycaster.intersectObjects(scene.children, false);

    for (const hit of hits) {
      // Three.js r187 görünmez nesneleri de ışınla yakalayabildiği için visible kontrolü yapılır.
      if (!hit.object.visible) {
        continue;
      }
      return doorMeshSet.has(hit.object);
    }

    return false;
  }

  function update() {
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) {
      setLookedAt(false);
      return;
    }

    setLookedAt(isLookingAtDoor());
  }

  function handleKeyDown(event) {
    if (event.repeat || event.code !== "KeyE") {
      return;
    }
    if (!isLookedAt) {
      return;
    }
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) {
      return;
    }
    if (typeof context.requestExit === "function") {
      context.requestExit();
    }
  }

  const stopLang = onLangChange(() => {
    if (!isLookedAt || typeof context.setDoorPrompt !== "function") return;
    context.setDoorPrompt(t("E: Leave the house", "E: Evden çık"));
  });

  function dispose() {
    stopLang();
    window.removeEventListener("keydown", handleKeyDown);
    setLookedAt(false);
    doorMeshSet.clear();
  }

  window.addEventListener("keydown", handleKeyDown);

  return {
    update,
    dispose
  };
}
