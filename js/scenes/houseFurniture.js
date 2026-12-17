import * as THREE from "three";
import { FURNITURE_FOOTPRINTS } from "./houseLayout.js?v=4";

const MATTRESS = 0xd9d3c7;
const HEADBOARD = 0x4a3728;
const NIGHTSTAND = 0x7a5a3a;
const WARDROBE = 0x5c4033;
const DRESSER = 0x9a7b5a;
const COUNTER = 0xb0a090;
const FRIDGE = 0xd5dde3;
const TABLE = 0x6e4b32;
const CHAIR = 0x3f4f63;
const SOFA = 0x3d5a4c;
const COFFEE = 0x6a503c;
const TV_CABINET = 0x2c3338;
const TV_SCREEN = 0x1a1d22;

function footprintById(id) {
  return FURNITURE_FOOTPRINTS.find((footprint) => footprint.id === id);
}

function addBox(group, trackGeometry, trackMaterial, width, height, depth, x, y, z, color) {
  const mesh = new THREE.Mesh(
    trackGeometry(new THREE.BoxGeometry(width, height, depth)),
    trackMaterial(new THREE.MeshLambertMaterial({ color }))
  );
  mesh.position.set(x, y, z);
  group.add(mesh);
}

function addBed(group, trackGeometry, trackMaterial) {
  const bed = footprintById("bed");
  const centerX = (bed.minX + bed.maxX) / 2;
  const width = bed.maxX - bed.minX;
  addBox(group, trackGeometry, trackMaterial, width, 1.05, 0.08, centerX, 0.525, -1.96, HEADBOARD);
  addBox(group, trackGeometry, trackMaterial, width, 0.45, 0.82, centerX, 0.225, -1.51, MATTRESS);
}

function addNightstand(group, trackGeometry, trackMaterial) {
  const spot = footprintById("nightstand");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 0.55, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.275, (spot.minZ + spot.maxZ) / 2,
    NIGHTSTAND
  );
}

function addWardrobe(group, trackGeometry, trackMaterial) {
  const spot = footprintById("wardrobe");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 1.85, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.925, (spot.minZ + spot.maxZ) / 2,
    WARDROBE
  );
}

function addDresser(group, trackGeometry, trackMaterial) {
  const spot = footprintById("dresser");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 0.78, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.39, (spot.minZ + spot.maxZ) / 2,
    DRESSER
  );
}

function addCounter(group, trackGeometry, trackMaterial) {
  const spot = footprintById("counter");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 0.9, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.45, (spot.minZ + spot.maxZ) / 2,
    COUNTER
  );
}

function addFridge(group, trackGeometry, trackMaterial) {
  const spot = footprintById("fridge");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 1.75, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.875, (spot.minZ + spot.maxZ) / 2,
    FRIDGE
  );
}

function addDining(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, 0.5, 0.06, 0.4, 4.15, 0.71, -1.28, TABLE);
  const legY = 0.34;
  const legSpots = [
    [3.95, -1.43],
    [4.35, -1.43],
    [3.95, -1.13],
    [4.35, -1.13]
  ];
  for (const [x, z] of legSpots) {
    addBox(group, trackGeometry, trackMaterial, 0.06, 0.68, 0.06, x, legY, z, TABLE);
  }
  addBox(group, trackGeometry, trackMaterial, 0.18, 0.08, 0.28, 3.79, 0.4, -1.28, CHAIR);
  addBox(group, trackGeometry, trackMaterial, 0.06, 0.45, 0.28, 3.73, 0.665, -1.28, CHAIR);
  addBox(group, trackGeometry, trackMaterial, 0.18, 0.08, 0.28, 4.51, 0.4, -1.28, CHAIR);
  addBox(group, trackGeometry, trackMaterial, 0.06, 0.45, 0.28, 4.57, 0.665, -1.28, CHAIR);
}

function addSofa(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, 2, 0.42, 0.47, 1.9, 0.21, 1.485, SOFA);
  addBox(group, trackGeometry, trackMaterial, 2, 0.85, 0.28, 1.9, 0.425, 1.86, SOFA);
}

function addCoffee(group, trackGeometry, trackMaterial) {
  const spot = footprintById("coffee");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 0.4, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.2, (spot.minZ + spot.maxZ) / 2,
    COFFEE
  );
}

function addTv(group, trackGeometry, trackMaterial) {
  const spot = footprintById("tv");
  addBox(
    group, trackGeometry, trackMaterial,
    spot.maxX - spot.minX, 0.48, spot.maxZ - spot.minZ,
    (spot.minX + spot.maxX) / 2, 0.24, (spot.minZ + spot.maxZ) / 2,
    TV_CABINET
  );
  addBox(group, trackGeometry, trackMaterial, 0.1, 0.67, 0.7, 5.05, 0.815, 1.325, TV_SCREEN);
}

export function createHouseFurniture({ scene, trackGeometry, trackMaterial }) {
  const group = new THREE.Group();
  addBed(group, trackGeometry, trackMaterial);
  addNightstand(group, trackGeometry, trackMaterial);
  addWardrobe(group, trackGeometry, trackMaterial);
  addDresser(group, trackGeometry, trackMaterial);
  addCounter(group, trackGeometry, trackMaterial);
  addFridge(group, trackGeometry, trackMaterial);
  addDining(group, trackGeometry, trackMaterial);
  addSofa(group, trackGeometry, trackMaterial);
  addCoffee(group, trackGeometry, trackMaterial);
  addTv(group, trackGeometry, trackMaterial);
  scene.add(group);

  function dispose() {
    group.removeFromParent();
  }

  return { group, dispose };
}
