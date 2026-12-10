import * as THREE from "three";

const SURFACE_Y = -0.2;
const HALF_TURN = Math.PI / 2;

let boundTrack = null;
const sharedGeos = new Map();

function sharedGeo(trackGeometry, key, build) {
  if (boundTrack !== trackGeometry) {
    boundTrack = trackGeometry;
    sharedGeos.clear();
  }
  let geometry = sharedGeos.get(key);
  if (!geometry) {
    geometry = trackGeometry(build());
    sharedGeos.set(key, geometry);
  }
  return geometry;
}

function makeMat(trackMaterial, color) {
  return trackMaterial(new THREE.MeshLambertMaterial({ color }));
}

function addBox(group, trackGeometry, trackMaterial, size, x, y, z, color, rotY) {
  const key = "b" + size.join(",");
  const mesh = new THREE.Mesh(
    sharedGeo(trackGeometry, key, () => new THREE.BoxGeometry(size[0], size[1], size[2])),
    makeMat(trackMaterial, color)
  );
  mesh.position.set(x, y, z);
  if (rotY) {
    mesh.rotation.y = rotY;
  }
  group.add(mesh);
}

function addCyl(group, trackGeometry, trackMaterial, radius, height, x, y, z, color, rot) {
  const key = "c" + radius + "x" + height;
  const mesh = new THREE.Mesh(
    sharedGeo(trackGeometry, key, () => new THREE.CylinderGeometry(radius, radius, height, 10)),
    makeMat(trackMaterial, color)
  );
  mesh.position.set(x, y, z);
  if (rot === "x") {
    mesh.rotation.x = HALF_TURN;
  } else if (rot === "z") {
    mesh.rotation.z = HALF_TURN;
  }
  group.add(mesh);
}

function addConeCyl(group, trackGeometry, trackMaterial, radiusTop, radiusBottom, height, x, y, z, color, rot) {
  const key = "k" + radiusTop + "x" + radiusBottom + "x" + height;
  const mesh = new THREE.Mesh(
    sharedGeo(
      trackGeometry,
      key,
      () => new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 10)
    ),
    makeMat(trackMaterial, color)
  );
  mesh.position.set(x, y, z);
  if (rot === "z") {
    mesh.rotation.z = HALF_TURN;
  }
  group.add(mesh);
}

function addRing(group, trackGeometry, trackMaterial, radius, tube, x, y, z, color, rot) {
  const key = "t" + radius + "x" + tube;
  const mesh = new THREE.Mesh(
    sharedGeo(trackGeometry, key, () => new THREE.TorusGeometry(radius, tube, 6, 10)),
    makeMat(trackMaterial, color)
  );
  mesh.position.set(x, y, z);
  if (rot === "x") {
    mesh.rotation.x = HALF_TURN;
  } else if (rot === "y") {
    mesh.rotation.y = HALF_TURN;
  }
  group.add(mesh);
}

function buildWater(group, trackGeometry, trackMaterial) {
  addCyl(group, trackGeometry, trackMaterial, 0.07, 0.24, 0, SURFACE_Y + 0.12, 0, 0x7ec8e3);
  addCyl(group, trackGeometry, trackMaterial, 0.035, 0.06, 0, SURFACE_Y + 0.27, 0, 0x9fd4ea);
  addCyl(group, trackGeometry, trackMaterial, 0.04, 0.04, 0, SURFACE_Y + 0.32, 0, 0x4aa3c7);
}

function buildCans(group, trackGeometry, trackMaterial) {
  const spots = [-0.15, -0.03];
  for (const x of spots) {
    addCyl(group, trackGeometry, trackMaterial, 0.05, 0.13, x, SURFACE_Y + 0.065, 0, 0xc5cdd6);
    addCyl(group, trackGeometry, trackMaterial, 0.052, 0.016, x, SURFACE_Y + 0.138, 0, 0xe8eef2);
  }
  addBox(group, trackGeometry, trackMaterial, [0.16, 0.14, 0.12], 0.14, SURFACE_Y + 0.07, 0, 0xc4a574);
}

function buildPapers(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.36, 0.09, 0.24], 0, SURFACE_Y + 0.045, 0, 0xd7c4a3);
  addBox(group, trackGeometry, trackMaterial, [0.3, 0.012, 0.2], 0.015, SURFACE_Y + 0.096, 0.01, 0xf4f1ea);
  addBox(group, trackGeometry, trackMaterial, [0.28, 0.012, 0.18], -0.01, SURFACE_Y + 0.108, -0.008, 0xf7f4ee);
}

function buildMedicine(group, trackGeometry, trackMaterial) {
  const boxes = [
    { x: -0.13, stripe: 0x5b8def },
    { x: 0.02, stripe: 0xe07a3d }
  ];
  for (const box of boxes) {
    addBox(group, trackGeometry, trackMaterial, [0.13, 0.16, 0.09], box.x, SURFACE_Y + 0.08, 0, 0xf2f2f2);
    addBox(group, trackGeometry, trackMaterial, [0.132, 0.035, 0.012], box.x, SURFACE_Y + 0.08, 0.051, box.stripe);
  }
  addCyl(group, trackGeometry, trackMaterial, 0.032, 0.18, 0.16, SURFACE_Y + 0.09, 0, 0xf7f7f7);
}

function buildMoney(group, trackGeometry, trackMaterial) {
  const colors = [0x7dcea0, 0x6fbf8a, 0x8ed4a8, 0x74c49a];
  for (let i = 0; i < colors.length; i += 1) {
    addBox(
      group, trackGeometry, trackMaterial,
      [0.36, 0.03, 0.18],
      (i - 1.5) * 0.006,
      SURFACE_Y + 0.015 + i * 0.03,
      (i - 1.5) * 0.004,
      colors[i]
    );
  }
}

function buildFirstAid(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.36, 0.22, 0.22], 0, SURFACE_Y + 0.11, 0, 0xf5f5f5);
  addBox(group, trackGeometry, trackMaterial, [0.16, 0.02, 0.055], 0, SURFACE_Y + 0.23, 0, 0xd64545);
  addBox(group, trackGeometry, trackMaterial, [0.055, 0.02, 0.16], 0, SURFACE_Y + 0.23, 0, 0xd64545);
  addBox(group, trackGeometry, trackMaterial, [0.14, 0.04, 0.03], 0, SURFACE_Y + 0.24, 0.07, 0xd0d0d0);
}

function buildRadioSet(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.18, 0.14, 0.12], -0.14, SURFACE_Y + 0.07, 0, 0x8aa0b4);
  addCyl(group, trackGeometry, trackMaterial, 0.04, 0.012, -0.14, SURFACE_Y + 0.08, 0.066, 0x6d7c8a, "x");
  addCyl(group, trackGeometry, trackMaterial, 0.035, 0.16, 0.04, SURFACE_Y + 0.05, 0, 0xf0d78c, "z");
  addCyl(group, trackGeometry, trackMaterial, 0.05, 0.05, 0.145, SURFACE_Y + 0.05, 0, 0xf7f3e8, "z");
  addCyl(group, trackGeometry, trackMaterial, 0.018, 0.07, 0.21, SURFACE_Y + 0.035, 0.04, 0xd0d5da);
  addCyl(group, trackGeometry, trackMaterial, 0.018, 0.07, 0.21, SURFACE_Y + 0.035, -0.04, 0xd0d5da);
}

function buildTools(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.1, 0.04, 0.04], -0.18, SURFACE_Y + 0.02, 0, 0xf2f2f2);
  addCyl(group, trackGeometry, trackMaterial, 0.012, 0.04, -0.11, SURFACE_Y + 0.02, 0, 0xdedede, "z");
  addBox(group, trackGeometry, trackMaterial, [0.13, 0.022, 0.045], -0.02, SURFACE_Y + 0.011, 0, 0xc45c4a);
  addBox(group, trackGeometry, trackMaterial, [0.12, 0.01, 0.018], 0.12, SURFACE_Y + 0.012, 0.01, 0xd5d8dc, 0.35);
  addBox(group, trackGeometry, trackMaterial, [0.12, 0.01, 0.018], 0.12, SURFACE_Y + 0.02, -0.01, 0xcfd4da, -0.35);
  addRing(group, trackGeometry, trackMaterial, 0.018, 0.005, 0.05, SURFACE_Y + 0.018, 0.028, 0xcfd4da, "x");
  addRing(group, trackGeometry, trackMaterial, 0.018, 0.005, 0.05, SURFACE_Y + 0.018, -0.028, 0xd5d8dc, "x");
}

function buildSleepingBag(group, trackGeometry, trackMaterial) {
  addCyl(group, trackGeometry, trackMaterial, 0.1, 0.44, 0, SURFACE_Y + 0.1, 0, 0x8fbfa8, "z");
  addRing(group, trackGeometry, trackMaterial, 0.088, 0.012, -0.12, SURFACE_Y + 0.1, 0, 0x6a8f7a, "y");
  addRing(group, trackGeometry, trackMaterial, 0.088, 0.012, 0.12, SURFACE_Y + 0.1, 0, 0x6a8f7a, "y");
}

function buildHygiene(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.12, 0.045, 0.08], -0.16, SURFACE_Y + 0.022, 0, 0xf3e6c8);
  addCyl(group, trackGeometry, trackMaterial, 0.035, 0.16, -0.02, SURFACE_Y + 0.08, 0, 0x8fd0c6);
  addCyl(group, trackGeometry, trackMaterial, 0.012, 0.045, -0.02, SURFACE_Y + 0.182, 0, 0xf7f7f7);
  addCyl(group, trackGeometry, trackMaterial, 0.055, 0.1, 0.14, SURFACE_Y + 0.055, 0, 0xf4f4f4, "z");
}

function buildDryer(group, trackGeometry, trackMaterial) {
  addCyl(group, trackGeometry, trackMaterial, 0.05, 0.24, -0.02, SURFACE_Y + 0.17, 0, 0xf0f0f2, "z");
  addConeCyl(group, trackGeometry, trackMaterial, 0.045, 0.028, 0.1, 0.15, SURFACE_Y + 0.17, 0, 0xd7dbe0, "z");
  addCyl(group, trackGeometry, trackMaterial, 0.02, 0.12, -0.06, SURFACE_Y + 0.06, 0, 0xc5cad1);
}

function buildTablet(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.28, 0.05, 0.2], -0.08, SURFACE_Y + 0.025, 0, 0x9aa3ad);
  addBox(group, trackGeometry, trackMaterial, [0.24, 0.012, 0.16], -0.08, SURFACE_Y + 0.056, 0, 0xc5d4e0);
  addBox(group, trackGeometry, trackMaterial, [0.14, 0.07, 0.06], 0.14, SURFACE_Y + 0.035, 0, 0xb7c0c9);
  addBox(group, trackGeometry, trackMaterial, [0.05, 0.06, 0.045], 0.14, SURFACE_Y + 0.03, 0.05, 0xaeb6bf);
  addBox(group, trackGeometry, trackMaterial, [0.05, 0.06, 0.045], 0.14, SURFACE_Y + 0.03, -0.05, 0xaeb6bf);
}

function buildDishes(group, trackGeometry, trackMaterial) {
  for (let i = 0; i < 3; i += 1) {
    addCyl(group, trackGeometry, trackMaterial, 0.09, 0.016, -0.1, SURFACE_Y + 0.008 + i * 0.016, 0, 0xf7f7f5);
  }
  addCyl(group, trackGeometry, trackMaterial, 0.035, 0.1, 0.06, SURFACE_Y + 0.05, 0, 0xfbfbfb);
  addConeCyl(group, trackGeometry, trackMaterial, 0.055, 0.04, 0.05, 0.16, SURFACE_Y + 0.025, 0, 0xe7eef2);
}

function buildIron(group, trackGeometry, trackMaterial) {
  addBox(group, trackGeometry, trackMaterial, [0.2, 0.07, 0.14], -0.03, SURFACE_Y + 0.035, 0, 0xd5d8dc);
  addBox(group, trackGeometry, trackMaterial, [0.1, 0.06, 0.1], 0.12, SURFACE_Y + 0.03, 0, 0xc5c9ce, Math.PI / 4);
  addBox(group, trackGeometry, trackMaterial, [0.12, 0.05, 0.03], -0.03, SURFACE_Y + 0.12, 0, 0x8eb4d4);
}

const BUILDERS = {
  "icme-suyu": buildWater,
  "konserve-kuru-meyve": buildCans,
  "kimlik-belge-fotokopileri": buildPapers,
  "duzenli-ilaclar": buildMedicine,
  "nakit-para": buildMoney,
  "ilk-yardim-cantasi": buildFirstAid,
  "pilli-radyo-el-feneri": buildRadioSet,
  "duduk-caki-makas": buildTools,
  "uyku-tulumu-battaniye": buildSleepingBag,
  "hijyen-malzemeleri": buildHygiene,
  "sac-kurutma-makinesi": buildDryer,
  "oyun-konsolu-tablet": buildTablet,
  "porselen-yemek-takimi": buildDishes,
  utu: buildIron
};

export function createItemModel(itemId, { trackGeometry, trackMaterial }) {
  const group = new THREE.Group();
  const build = BUILDERS[itemId];
  if (build) {
    build(group, trackGeometry, trackMaterial);
  }
  return group;
}
