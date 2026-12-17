import * as THREE from "three";
import { onLangChange, pick, t } from "../core/i18n.js?v=4";
import { HOUSE_ITEMS } from "../data/houseData.js?v=4";
import { ITEM_SIZE, ITEM_SPOTS } from "./houseLayout.js?v=4";
import { createItemModel } from "./itemModels.js?v=4";

const ITEM_COLOR = 0xd9a441;
const HIGHLIGHT_EMISSIVE = 0x554411;
const INTERACT_DISTANCE = 2.5;

export function createHouseItems({ scene, camera, context, trackGeometry, trackMaterial }) {
  const itemsById = new Map(HOUSE_ITEMS.map((item) => [item.id, item]));
  const entriesById = new Map();
  const entriesByMesh = new Map();

  // Doğru/yanlış renklerden anlaşılmaması için tüm kutular aynı boyutta ve aynı renktedir.
  const geoAlongX = trackGeometry(
    new THREE.BoxGeometry(ITEM_SIZE.along, ITEM_SIZE.height, ITEM_SIZE.across)
  );
  const geoAlongZ = trackGeometry(
    new THREE.BoxGeometry(ITEM_SIZE.across, ITEM_SIZE.height, ITEM_SIZE.along)
  );

  for (const spot of ITEM_SPOTS) {
    const item = itemsById.get(spot.id);
    if (!item) {
      continue;
    }

    const material = trackMaterial(new THREE.MeshLambertMaterial({
      color: ITEM_COLOR,
      visible: false
    }));
    const geometry = spot.along === "x" ? geoAlongX : geoAlongZ;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(spot.x, (spot.baseY || 0) + ITEM_SIZE.height / 2, spot.z);
    scene.add(mesh);

    const model = createItemModel(item.id, { trackGeometry, trackMaterial });
    if (spot.along === "z") {
      model.rotation.y = Math.PI / 2;
    }
    mesh.add(model);

    const modelMaterials = [];
    model.traverse((child) => {
      if (child.isMesh && child.material) {
        modelMaterials.push(child.material);
      }
    });

    const entry = { item, mesh, modelMaterials };
    entriesById.set(item.id, entry);
    entriesByMesh.set(mesh, entry);
  }

  const raycaster = new THREE.Raycaster();
  raycaster.far = INTERACT_DISTANCE;
  const screenCenter = new THREE.Vector2(0, 0);
  let lookedAtEntry = null;

  function setLookedAt(nextEntry) {
    if (lookedAtEntry === nextEntry) {
      return;
    }

    if (lookedAtEntry) {
      for (const partMaterial of lookedAtEntry.modelMaterials) {
        partMaterial.emissive.setHex(0x000000);
      }
    }

    lookedAtEntry = nextEntry;

    if (lookedAtEntry) {
      for (const partMaterial of lookedAtEntry.modelMaterials) {
        partMaterial.emissive.setHex(HIGHLIGHT_EMISSIVE);
      }
      if (typeof context.setLookPrompt === "function") {
        context.setLookPrompt(t("E: Take — ", "E: Al — ") + pick(lookedAtEntry.item.name));
      }
    } else if (typeof context.setLookPrompt === "function") {
      context.setLookPrompt("");
    }
  }

  function setItemInRoom(itemId, inRoom) {
    const entry = entriesById.get(itemId);
    if (!entry) {
      return;
    }

    const visible = Boolean(inRoom);
    entry.mesh.visible = visible;
    if (!visible && lookedAtEntry === entry) {
      setLookedAt(null);
    }
  }

  function findLookedAtEntry() {
    raycaster.setFromCamera(screenCenter, camera);
    const hits = raycaster.intersectObjects(scene.children, false);

    for (const hit of hits) {
      // Three.js r187 görünmez nesneleri de ışınla yakalayabildiği için visible kontrolü yapılır.
      if (!hit.object.visible) {
        continue;
      }
      return entriesByMesh.get(hit.object) || null;
    }

    return null;
  }

  function update() {
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) {
      setLookedAt(null);
      return;
    }

    setLookedAt(findLookedAtEntry());
  }

  function handleKeyDown(event) {
    if (event.repeat || event.code !== "KeyE") {
      return;
    }
    if (!lookedAtEntry) {
      return;
    }
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) {
      return;
    }
    if (typeof context.pickUpItem !== "function") {
      return;
    }

    const result = context.pickUpItem(lookedAtEntry.item);
    if (result === "added") {
      setItemInRoom(lookedAtEntry.item.id, false);
    }
  }

  const stopLang = onLangChange(() => {
    if (!lookedAtEntry || typeof context.setLookPrompt !== "function") return;
    context.setLookPrompt(t("E: Take — ", "E: Al — ") + pick(lookedAtEntry.item.name));
  });

  function dispose() {
    stopLang();
    window.removeEventListener("keydown", handleKeyDown);
    setLookedAt(null);
    entriesById.clear();
    entriesByMesh.clear();
  }

  window.addEventListener("keydown", handleKeyDown);

  return {
    update,
    setItemInRoom,
    dispose
  };
}
