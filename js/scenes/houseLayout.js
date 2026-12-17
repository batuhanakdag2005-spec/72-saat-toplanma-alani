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
  z: 0
});

export const ITEM_SIZE = Object.freeze({
  along: 0.5,
  across: 0.28,
  height: 0.4
});

export const ITEM_SPOTS = Object.freeze([
  // Yatak Odası
  Object.freeze({ id: "uyku-tulumu-battaniye", x: -3.1, z: -1.28, baseY: 0.45, along: "x" }),
  Object.freeze({ id: "duzenli-ilaclar", x: -1.8, z: -1.72, baseY: 0.55, along: "x" }),
  Object.freeze({ id: "kimlik-belge-fotokopileri", x: -2.25, z: 1.69, baseY: 0.78, along: "x" }),
  Object.freeze({ id: "hijyen-malzemeleri", x: -1.7, z: 1.69, baseY: 0.78, along: "x" }),
  Object.freeze({ id: "ilk-yardim-cantasi", x: -3.68, z: 0.95, along: "x" }),
  Object.freeze({ id: "utu", x: -3.12, z: 0.95, along: "x" }),
  Object.freeze({ id: "sac-kurutma-makinesi", x: -0.72, z: 1.5, along: "z" }),
  // Salon-Mutfak
  Object.freeze({ id: "icme-suyu", x: 0.9, z: -1.59, baseY: 0.9, along: "x" }),
  Object.freeze({ id: "konserve-kuru-meyve", x: 1.5, z: -1.59, baseY: 0.9, along: "x" }),
  Object.freeze({ id: "duduk-caki-makas", x: 2.15, z: -1.59, baseY: 0.9, along: "x" }),
  Object.freeze({ id: "porselen-yemek-takimi", x: 4.15, z: -1.22, baseY: 0.74, along: "x" }),
  Object.freeze({ id: "nakit-para", x: 1.8, z: 0.72, baseY: 0.4, along: "x" }),
  Object.freeze({ id: "pilli-radyo-el-feneri", x: 4.86, z: 1.08, baseY: 0.48, along: "z" }),
  Object.freeze({ id: "oyun-konsolu-tablet", x: 4.86, z: 1.58, baseY: 0.48, along: "z" })
]);

export const FURNITURE_FOOTPRINTS = Object.freeze([
  Object.freeze({ id: "bed", minX: -3.95, maxX: -2.2, minZ: -2, maxZ: -1.1 }),
  Object.freeze({ id: "nightstand", minX: -2.05, maxX: -1.55, minZ: -2, maxZ: -1.58 }),
  Object.freeze({ id: "wardrobe", minX: -3.95, maxX: -3.05, minZ: 1.42, maxZ: 2 }),
  Object.freeze({ id: "dresser", minX: -2.6, maxX: -1.3, minZ: 1.55, maxZ: 2 }),
  Object.freeze({ id: "counter", minX: 0.4, maxX: 2.6, minZ: -2, maxZ: -1.45 }),
  Object.freeze({ id: "fridge", minX: 2.75, maxX: 3.5, minZ: -2, maxZ: -1.38 }),
  Object.freeze({ id: "dining", minX: 3.7, maxX: 4.6, minZ: -1.6, maxZ: -0.9 }),
  Object.freeze({ id: "sofa", minX: 0.9, maxX: 2.9, minZ: 1.25, maxZ: 2 }),
  Object.freeze({ id: "coffee", minX: 1.3, maxX: 2.3, minZ: 0.55, maxZ: 1.05 }),
  Object.freeze({ id: "tv", minX: 4.68, maxX: 5.1, minZ: 0.8, maxZ: 1.85 })
]);

export const ROOMS = Object.freeze([
  Object.freeze({
    id: "bedroom",
    name: { en: "Bedroom", tr: "Yatak Odası" },
    minX: -4.0,
    maxX: -0.1,
    minZ: -2.0,
    maxZ: 2.0
  }),
  Object.freeze({
    id: "living-kitchen",
    name: { en: "Living room and kitchen", tr: "Salon-Mutfak" },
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

function isInsideRooms(x, z) {
  for (const rect of WALKABLE_RECTS) {
    if (isInsideRect(x, z, rect)) {
      return true;
    }
  }
  return false;
}

function isBlockedByFurniture(x, z) {
  for (const footprint of FURNITURE_FOOTPRINTS) {
    if (
      x >= footprint.minX - PLAYER_MARGIN &&
      x <= footprint.maxX + PLAYER_MARGIN &&
      z >= footprint.minZ - PLAYER_MARGIN &&
      z <= footprint.maxZ + PLAYER_MARGIN
    ) {
      return true;
    }
  }
  return false;
}

export function isWalkable(x, z) {
  return isInsideRooms(x, z) && !isBlockedByFurniture(x, z);
}

export function getRoomAt(x, z) {
  for (const room of ROOMS) {
    if (isInsideRect(x, z, room)) {
      return room;
    }
  }
  return null;
}
