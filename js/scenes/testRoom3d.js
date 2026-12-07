import * as THREE from "three";

const ROOM_HALF_SIZE = 4;
const WALL_HEIGHT = 2.6;
const WALL_THICKNESS = 0.2;
const PLAYER_MARGIN = 0.45;
const TRIGGER_CENTER_Z = -1.6;
const TRIGGER_HALF_SIZE = 0.8;

export function createTestRoomScene(context) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x16202a);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 50);
  camera.position.set(0, 1.6, 2.2);
  camera.lookAt(0, 1.6, TRIGGER_CENTER_Z);

  const geometries = [];
  const materials = [];

  function trackGeometry(geometry) {
    geometries.push(geometry);
    return geometry;
  }

  function trackMaterial(material) {
    materials.push(material);
    return material;
  }

  function addBox(width, height, depth, color, x, y, z) {
    const geometry = trackGeometry(new THREE.BoxGeometry(width, height, depth));
    const material = trackMaterial(new THREE.MeshLambertMaterial({ color }));
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }

  // Basit oda aydınlatması (gölgesiz)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff7ed, 0.65);
  dirLight.position.set(2.5, 4, 2);
  scene.add(dirLight);

  // Zemin ve tavan
  const roomSpan = ROOM_HALF_SIZE * 2;
  addBox(roomSpan, 0.1, roomSpan, 0x334155, 0, -0.05, 0);
  addBox(roomSpan, 0.1, roomSpan, 0x1e293b, 0, WALL_HEIGHT + 0.05, 0);

  // 4 duvar
  const wallColor = 0xcbd5e1;
  const sideWallColor = 0xb8c4d4;
  addBox(roomSpan, WALL_HEIGHT, WALL_THICKNESS, wallColor, 0, WALL_HEIGHT / 2, -ROOM_HALF_SIZE);
  addBox(roomSpan, WALL_HEIGHT, WALL_THICKNESS, wallColor, 0, WALL_HEIGHT / 2, ROOM_HALF_SIZE);
  addBox(WALL_THICKNESS, WALL_HEIGHT, roomSpan, sideWallColor, -ROOM_HALF_SIZE, WALL_HEIGHT / 2, 0);
  addBox(WALL_THICKNESS, WALL_HEIGHT, roomSpan, sideWallColor, ROOM_HALF_SIZE, WALL_HEIGHT / 2, 0);

  // Dekoratif renkli kutular (4 adet)
  addBox(0.9, 0.9, 0.9, 0x2563eb, -2.7, 0.45, -2.7);
  addBox(1.1, 0.6, 0.8, 0x16a34a, 2.6, 0.3, -2.5);
  addBox(0.8, 1.3, 0.8, 0xdc2626, -2.8, 0.65, 2.4);
  addBox(1.0, 0.8, 1.0, 0x9333ea, 2.6, 0.4, 2.3);

  // İlk giriş tetikleyicisi olan işaretli zemin karesi
  const triggerSpan = TRIGGER_HALF_SIZE * 2;
  addBox(triggerSpan + 0.2, 0.01, triggerSpan + 0.2, 0x0f172a, 0, 0.005, TRIGGER_CENTER_Z);
  addBox(triggerSpan, 0.02, triggerSpan, 0xf59e0b, 0, 0.015, TRIGGER_CENTER_Z);

  const bounds = {
    minX: -ROOM_HALF_SIZE + PLAYER_MARGIN,
    maxX: ROOM_HALF_SIZE - PLAYER_MARGIN,
    minZ: -ROOM_HALF_SIZE + PLAYER_MARGIN,
    maxZ: ROOM_HALF_SIZE - PLAYER_MARGIN
  };

  let hasTriggeredSquare = false;

  function isInsideTriggerSquare(x, z) {
    return (
      Math.abs(x) <= TRIGGER_HALF_SIZE &&
      Math.abs(z - TRIGGER_CENTER_Z) <= TRIGGER_HALF_SIZE
    );
  }

  function update(_dt) {
    if (hasTriggeredSquare) {
      return;
    }

    if (isInsideTriggerSquare(camera.position.x, camera.position.z)) {
      hasTriggeredSquare = true;
      const cost = context.flashlightCost;
      context.spendBattery(cost);
      context.showMessage("Fenerle odaya girdin (−%" + cost + ")");
    }
  }

  function dispose() {
    for (const geometry of geometries) {
      geometry.dispose();
    }
    for (const material of materials) {
      material.dispose();
    }
    geometries.length = 0;
    materials.length = 0;
  }

  return {
    scene,
    camera,
    bounds,
    update,
    dispose
  };
}
