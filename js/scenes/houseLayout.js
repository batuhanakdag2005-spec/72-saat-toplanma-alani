// İki odalı hayali evin saf ölçüleri, yürünebilir alan ve oda tespiti (Three.js içermez).
export const WALL_HEIGHT = 2.6;
export const WALL_THICKNESS = 0.2;
export const PLAYER_MARGIN = 0.3;

export const DOORWAY_HALF_WIDTH = 0.7;
export const DOORWAY_HEIGHT = 2.1;

export const START_POSITION = Object.freeze({ x: -2, y: 1.6, z: 0 });
export const START_LOOK_AT = Object.freeze({ x: 0, y: 1.6, z: 0 });

export const EXIT_DOOR = Object.freeze({
  x: 5.1,
  z: 0,
  triggerDistance: 0.8,
  resetDistance: 1.2
});

export const ITEM_SIZE = Object.freeze({
  along: 0.5,
  across: 0.28,
  height: 0.4
});

export const ITEM_SPOTS = Object.freeze([
  // Yatak Odası
  Object.freeze({ id: "kimlik-belge-fotokopileri", x: -3.86, z: -1.2, along: "z" }),
  Object.freeze({ id: "duzenli-ilaclar", x: -3.86, z: 1.2, along: "z" }),
  Object.freeze({ id: "uyku-tulumu-battaniye", x: -2.8, z: -1.86, along: "x" }),
  Object.freeze({ id: "ilk-yardim-cantasi", x: -1.2, z: -1.86, along: "x" }),
  Object.freeze({ id: "hijyen-malzemeleri", x: -2.8, z: 1.86, along: "x" }),
  Object.freeze({ id: "sac-kurutma-makinesi", x: -1.2, z: 1.86, along: "x" }),
  Object.freeze({ id: "utu", x: -0.24, z: -1.4, along: "z" }),
  // Salon-Mutfak
  Object.freeze({ id: "icme-suyu", x: 0.24, z: 1.4, along: "z" }),
  Object.freeze({ id: "konserve-kuru-meyve", x: 1.5, z: -1.86, along: "x" }),
  Object.freeze({ id: "nakit-para", x: 3.4, z: -1.86, along: "x" }),
  Object.freeze({ id: "duduk-caki-makas", x: 1.5, z: 1.86, along: "x" }),
  Object.freeze({ id: "pilli-radyo-el-feneri", x: 3.4, z: 1.86, along: "x" }),
  Object.freeze({ id: "porselen-yemek-takimi", x: 4.96, z: -1.2, along: "z" }),
  Object.freeze({ id: "oyun-konsolu-tablet", x: 4.96, z: 1.2, along: "z" })
]);

export const ROOMS = Object.freeze([
  Object.freeze({
    id: "bedroom",
    name: "Yatak Odası",
    minX: -4.0,
    maxX: -0.1,
    minZ: -2.0,
    maxZ: 2.0
  }),
  Object.freeze({
    id: "living-kitchen",
    name: "Salon-Mutfak",
    minX: 0.1,
    maxX: 5.1,
    minZ: -2.0,
    maxZ: 2.0
  })
]);

function roundCoord(value) {
  return Math.round(value * 1000) / 1000;
}

function shrinkRect(minX, maxX, minZ, maxZ, marginX, marginZ) {
  return Object.freeze({
    minX: roundCoord(minX + marginX),
    maxX: roundCoord(maxX - marginX),
    minZ: roundCoord(minZ + marginZ),
    maxZ: roundCoord(maxZ - marginZ)
  });
}

const WALKABLE_RECTS = Object.freeze([
  // Yatak Odası (0.3 m pay düşülmüş iç alan)
  shrinkRect(-4.0, -0.1, -2.0, 2.0, PLAYER_MARGIN, PLAYER_MARGIN),
  // Salon-Mutfak (0.3 m pay düşülmüş iç alan)
  shrinkRect(0.1, 5.1, -2.0, 2.0, PLAYER_MARGIN, PLAYER_MARGIN),
  // Ortak duvardaki kapı boşluğu köprüsü (iki odayı boşluksuz bağlar)
  shrinkRect(-0.1, 0.1, -DOORWAY_HALF_WIDTH, DOORWAY_HALF_WIDTH, -PLAYER_MARGIN, PLAYER_MARGIN)
]);

function isInsideRect(x, z, rect) {
  return x >= rect.minX && x <= rect.maxX && z >= rect.minZ && z <= rect.maxZ;
}

export function isWalkable(x, z) {
  for (const rect of WALKABLE_RECTS) {
    if (isInsideRect(x, z, rect)) {
      return true;
    }
  }
  return false;
}

export function getRoomAt(x, z) {
  for (const room of ROOMS) {
    if (isInsideRect(x, z, room)) {
      return room;
    }
  }
  return null;
}
