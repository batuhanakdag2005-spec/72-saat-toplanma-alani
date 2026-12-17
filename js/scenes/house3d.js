import * as THREE from "three";
import { pick, t } from "../core/i18n.js?v=4";
import {
  DOORWAY_HALF_WIDTH,
  DOORWAY_HEIGHT,
  EXIT_DOOR,
  START_LOOK_AT,
  START_POSITION,
  WALL_HEIGHT,
  WALL_THICKNESS,
  getRoomAt,
  isWalkable
} from "./houseLayout.js?v=4";
import { createHouseItems } from "./houseItems.js?v=4";
import { createHouseExit } from "./houseExit.js?v=4";
import { createHouseLighting } from "./houseLighting.js?v=4";
import { createHouseFurniture } from "./houseFurniture.js?v=4";

export function createHouseScene(context) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111827);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 50);
  camera.position.set(START_POSITION.x, START_POSITION.y, START_POSITION.z);
  camera.lookAt(START_LOOK_AT.x, START_LOOK_AT.y, START_LOOK_AT.z);

  const geometries = new Set();
  const materials = new Set();

  function trackGeometry(geometry) {
    geometries.add(geometry);
    return geometry;
  }

  function trackMaterial(material) {
    materials.add(material);
    return material;
  }

  function addBox(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  const lighting = createHouseLighting({ scene, camera });
  const furniture = createHouseFurniture({ scene, trackGeometry, trackMaterial });

  // Oda paletleri (iki odayı görsel olarak kolayca ayırmak için)
  const bedroomFloorMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x475569 }));
  const bedroomCeilingMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x1e293b }));
  const bedroomWallMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x94a3b8 }));
  const bedroomSideWallMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x8596ab }));
  const bedroomRugMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x3b6790 }));

  const livingFloorMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x5c4b3b }));
  const livingCeilingMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x2c241d }));
  const livingWallMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0xd6cbbd }));
  const livingSideWallMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0xc5b8a6 }));
  const livingRugMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x8c6239 }));

  // Yatak Odası zemin, tavan ve halı (x: -4..0, z: -2..2)
  const bedroomFloorGeo = trackGeometry(new THREE.BoxGeometry(4.0, 0.1, 4.0));
  addBox(bedroomFloorGeo, bedroomFloorMat, -2.0, -0.05, 0);
  addBox(bedroomFloorGeo, bedroomCeilingMat, -2.0, WALL_HEIGHT + 0.05, 0);
  addBox(trackGeometry(new THREE.BoxGeometry(2.0, 0.01, 1.6)), bedroomRugMat, -2.0, 0.005, 0);

  // Salon-Mutfak zemin, tavan ve halı (x: 0..5.1, z: -2..2)
  const livingFloorGeo = trackGeometry(new THREE.BoxGeometry(5.1, 0.1, 4.0));
  addBox(livingFloorGeo, livingFloorMat, 2.55, -0.05, 0);
  addBox(livingFloorGeo, livingCeilingMat, 2.55, WALL_HEIGHT + 0.05, 0);
  addBox(trackGeometry(new THREE.BoxGeometry(2.4, 0.01, 1.8)), livingRugMat, 2.6, 0.005, 0);

  // Dış duvarlar
  const wallCenterY = WALL_HEIGHT / 2;
  const bedroomLongWallGeo = trackGeometry(new THREE.BoxGeometry(4.0, WALL_HEIGHT, WALL_THICKNESS));
  addBox(bedroomLongWallGeo, bedroomWallMat, -2.0, wallCenterY, -2.1);
  addBox(bedroomLongWallGeo, bedroomWallMat, -2.0, wallCenterY, 2.1);

  const livingLongWallGeo = trackGeometry(new THREE.BoxGeometry(5.1, WALL_HEIGHT, WALL_THICKNESS));
  addBox(livingLongWallGeo, livingWallMat, 2.55, wallCenterY, -2.1);
  addBox(livingLongWallGeo, livingWallMat, 2.55, wallCenterY, 2.1);

  const endWallGeo = trackGeometry(new THREE.BoxGeometry(WALL_THICKNESS, WALL_HEIGHT, 4.4));
  addBox(endWallGeo, bedroomSideWallMat, -4.1, wallCenterY, 0);
  addBox(endWallGeo, livingSideWallMat, 5.2, wallCenterY, 0);

  // Ortak bölme duvarı (x = 0): her oda tarafında kendi duvar rengini göstermek için iki yarı katman
  const halfWallThickness = WALL_THICKNESS / 2;
  const sideSegmentDepth = 2.0 - DOORWAY_HALF_WIDTH;
  const sideSegmentCenterZ = DOORWAY_HALF_WIDTH + sideSegmentDepth / 2;
  const sharedSideGeo = trackGeometry(
    new THREE.BoxGeometry(halfWallThickness, WALL_HEIGHT, sideSegmentDepth)
  );
  addBox(sharedSideGeo, bedroomSideWallMat, -halfWallThickness / 2, wallCenterY, -sideSegmentCenterZ);
  addBox(sharedSideGeo, bedroomSideWallMat, -halfWallThickness / 2, wallCenterY, sideSegmentCenterZ);
  addBox(sharedSideGeo, livingSideWallMat, halfWallThickness / 2, wallCenterY, -sideSegmentCenterZ);
  addBox(sharedSideGeo, livingSideWallMat, halfWallThickness / 2, wallCenterY, sideSegmentCenterZ);

  const lintelHeight = WALL_HEIGHT - DOORWAY_HEIGHT;
  const lintelCenterY = DOORWAY_HEIGHT + lintelHeight / 2;
  const lintelGeo = trackGeometry(
    new THREE.BoxGeometry(halfWallThickness, lintelHeight, DOORWAY_HALF_WIDTH * 2)
  );
  addBox(lintelGeo, bedroomSideWallMat, -halfWallThickness / 2, lintelCenterY, 0);
  addBox(lintelGeo, livingSideWallMat, halfWallThickness / 2, lintelCenterY, 0);

  // Doğu duvarındaki çıkış kapısı (Salon-Mutfak)
  const doorMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0x9a3412 }));
  const doorHandleMat = trackMaterial(new THREE.MeshLambertMaterial({ color: 0xfbbf24 }));
  const doorMesh = addBox(
    trackGeometry(new THREE.BoxGeometry(0.06, 2.1, 0.9)),
    doorMat,
    EXIT_DOOR.x - 0.03,
    1.05,
    EXIT_DOOR.z
  );
  const doorHandleMesh = addBox(
    trackGeometry(new THREE.BoxGeometry(0.04, 0.06, 0.14)),
    doorHandleMat,
    EXIT_DOOR.x - 0.07,
    1.0,
    EXIT_DOOR.z + 0.3
  );

  // Eşya ve kapı nişangâh satırlarının birbirini ezmesini önlemek için ayrı tutulur.
  let itemPrompt = "";
  let doorPrompt = "";

  function syncLookPrompt() {
    const promptText = itemPrompt || doorPrompt;
    if (typeof context.setLookPrompt === "function") {
      context.setLookPrompt(promptText);
    } else if (typeof context.setDoorPrompt === "function") {
      context.setDoorPrompt(promptText);
    }
  }

  const items = createHouseItems({
    scene,
    camera,
    context: {
      ...context,
      setLookPrompt: (text) => {
        itemPrompt = text || "";
        syncLookPrompt();
      }
    },
    trackGeometry,
    trackMaterial
  });

  const exit = createHouseExit({
    scene,
    camera,
    context: {
      ...context,
      setDoorPrompt: (text) => {
        doorPrompt = text || "";
        syncLookPrompt();
      }
    },
    doorMeshes: [doorMesh, doorHandleMesh]
  });

  const visitedRooms = new Set();

  function update(_dt) {
    const { x, z } = camera.position;

    const currentRoom = getRoomAt(x, z);
    if (currentRoom && !visitedRooms.has(currentRoom.id)) {
      visitedRooms.add(currentRoom.id);
      const cost = context.flashlightCost;
      context.spendBattery(cost);
      context.showMessage(
        pick(currentRoom.name) + t(
          ": You entered with the flashlight (−%" + cost + ")",
          ": Fenerle odaya girdin (−%" + cost + ")"
        )
      );
    }

    items.update();
    exit.update();
  }

  function dispose() {
    lighting.dispose();
    furniture.dispose();
    items.dispose();
    exit.dispose();
    for (const geometry of geometries) {
      geometry.dispose();
    }
    for (const material of materials) {
      material.dispose();
    }
    geometries.clear();
    materials.clear();
  }

  return {
    scene,
    camera,
    isWalkable,
    setItemInRoom: items.setItemInRoom,
    update,
    dispose
  };
}
