export {
  START_POSITION,
  START_LOOK_AT,
  WALL_COLORS,
  yawFromDir,
  toWorld,
  inRect,
  SEGMENTS,
  DRAW_EXTRA,
  MOUTHS,
  JUNCTIONS,
  CROSSWALKS,
  YARD,
  PITCH,
  KINDER,
  GLASS,
  PARK,
  Y_POINT,
  LAYOUT_SCALE,
  BARRIER
} from "./streetPaths.js?v=4";

import {
  SEGMENTS,
  MOUTHS,
  JUNCTIONS,
  YARD,
  PITCH,
  KINDER,
  GLASS,
  PARK,
  Y_POINT,
  LAYOUT_SCALE,
  BARRIER,
  toWorld,
  inRect
} from "./streetPaths.js?v=4";

const MARGIN = 0.3;

function mulberry32(seed) {
  let state = seed;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function segDist(seg, x, z) {
  let along = (x - seg.ax) * seg.ux + (z - seg.az) * seg.uz;
  along = Math.max(0, Math.min(seg.len, along));
  const cx = seg.ax + seg.ux * along;
  const cz = seg.az + seg.uz * along;
  return Math.hypot(x - cx, z - cz);
}

function nearSpecial(x, z) {
  if (inRect(x, z, PITCH.x, PITCH.z, PITCH.yaw, PITCH.hx + 2, PITCH.hz + 2)) return true;
  if (inRect(x, z, KINDER.x, KINDER.z, KINDER.yaw, KINDER.hx + 2, KINDER.hz + 2)) return true;
  if (inRect(x, z, GLASS.x, GLASS.z, GLASS.yaw, GLASS.hx + 2, GLASS.hz + 2)) return true;
  if (inRect(x, z, PARK.x, PARK.z, PARK.yaw, PARK.hx + 2, PARK.hz + 2)) return true;
  if (inRect(x, z, YARD.x, YARD.z, YARD.yaw, YARD.hx + 2, YARD.hz + 2)) return true;
  for (const mouthPoint of MOUTHS) {
    if (Math.hypot(x - mouthPoint.ax, z - mouthPoint.az) < 14) return true;
  }
  for (const joint of JUNCTIONS) {
    if (Math.hypot(x - joint.x, z - joint.z) < joint.r + 6) return true;
  }
  return false;
}

function overlapsCorridor(x, z, yaw, hx, hz) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const corners = [[0, 0], [hx, hz], [hx, -hz], [-hx, hz], [-hx, -hz]];
  for (const [lx, lz] of corners) {
    const wx = x + lx * c + lz * s;
    const wz = z - lx * s + lz * c;
    for (const seg of SEGMENTS) {
      if (segDist(seg, wx, wz) < seg.half - 0.2) return true;
    }
  }
  return false;
}

const rand = mulberry32(20261211);
export const BUILDINGS = [];
export const BLOCKS = [];

function addBlock(x, z, yaw, hx, hz) {
  BLOCKS.push({ x, z, yaw, hx, hz });
}

function styleFor(index) {
  if (index <= 3) return { colors: [0xe7d7c1, 0xd0d0d0, 0xf7f7f7, 0xd7a0c0, 0xc44b4b], floors: [4, 6], step: 16, gap: 2.4, shop: false };
  if (index === 4) return { colors: [0xe7d7c1, 0xf4f4f4], floors: [2, 4], step: 14, gap: 1.2, shop: false };
  if (index <= 8) return { colors: [0xe7d3b0, 0xf0e2c8, 0xf7f4ee], floors: [4, 5], step: 13, gap: 0.4, shop: true };
  if (index <= 12) return { colors: [0xc8c8c8, 0xf4f4f4, 0xe07a3d, 0xd7a7a7], floors: [4, 5], step: 12, gap: 0.35, shop: true };
  if (index <= 17) return { colors: [0xd8c4a4, 0xa8a29a, 0x8a6a52], floors: [5, 6], step: 12, gap: 0.15, shop: true };
  return { colors: [0xf2efe8, 0xe4dccd], floors: [6, 8], step: 15, gap: 1.2, shop: false };
}

SEGMENTS.forEach((seg, index) => {
  const style = styleFor(index);
  if (seg.len < 10) return;
  const margin = seg.len < 18 ? 2.5 : 8;
  for (let dist = margin; dist < seg.len - margin; dist += style.step) {
    for (const side of [-1, 1]) {
      const w = seg.len < 18 ? 6 : Math.max(8, style.step - style.gap);
      const d = 9 + rand() * 2;
      const floors = style.floors[0] + Math.floor(rand() * (style.floors[1] - style.floors[0] + 1));
      const hx = w / 2;
      const hz = d / 2;
      const x = seg.ax + seg.ux * dist + seg.rx * side * (seg.half + 0.3 + hz);
      const z = seg.az + seg.uz * dist + seg.rz * side * (seg.half + 0.3 + hz);
      if (nearSpecial(x, z) || overlapsCorridor(x, z, seg.yaw, hx, hz)) continue;
      let crowded = false;
      for (const other of BUILDINGS) {
        if (Math.hypot(other.x - x, other.z - z) < other.hx + hx + 0.4) crowded = true;
      }
      if (crowded) continue;
      BUILDINGS.push({
        x, z, yaw: seg.yaw, side, hx, hz, floors,
        color: style.colors[Math.floor(rand() * style.colors.length)],
        shop: style.shop
      });
      addBlock(x, z, seg.yaw, hx, hz);
    }
  }
});

export const LAMPS = [];
export const TREES = [];
export const CARS = [];

function scatter(list, seg, step, sideOffset, extra) {
  for (let dist = step * 0.5; dist < seg.len - 4; dist += step) {
    for (const side of extra.sides) {
      const x = seg.ax + seg.ux * dist + seg.rx * side * sideOffset(seg);
      const z = seg.az + seg.uz * dist + seg.rz * side * sideOffset(seg);
      if (nearSpecial(x, z)) continue;
      list.push({ x, z, yaw: seg.yaw + (extra.spin || 0), side });
    }
  }
}

for (const seg of SEGMENTS) {
  scatter(LAMPS, seg, 34, (segItem) => segItem.half - 0.55, { sides: [-1, 1] });
  if (!seg.divided && seg.len > 24) {
    scatter(TREES, seg, 46, (segItem) => segItem.half - 0.7, { sides: [1] });
    scatter(CARS, seg, 52, (segItem) => segItem.half - 0.9, { sides: [-1], spin: 0.18 });
  }
}

const yardRight = toWorld(YARD.yaw, YARD.x, YARD.z, -1.5, 3.2);
const yardLeft = toWorld(YARD.yaw, YARD.x, YARD.z, 1.2, -3.2);
CARS.push(
  { x: yardRight.x, z: yardRight.z, yaw: YARD.yaw, color: 0xc43b3b, yard: true },
  { x: yardLeft.x, z: yardLeft.z, yaw: YARD.yaw + 0.2, color: 0xf2f2f2, yard: true }
);

for (const lamp of LAMPS) addBlock(lamp.x, lamp.z, lamp.yaw, 0.2, 0.2);
for (const tree of TREES) addBlock(tree.x, tree.z, tree.yaw, 0.25, 0.25);
for (const car of CARS) addBlock(car.x, car.z, car.yaw, 2.1, 0.9);
const hazardSeg = SEGMENTS[13];
const hazardPoint = toWorld(
  hazardSeg.yaw,
  hazardSeg.ax + hazardSeg.ux * 36 * LAYOUT_SCALE,
  hazardSeg.az + hazardSeg.uz * 36 * LAYOUT_SCALE,
  0,
  6
);
export const HAZARD = Object.freeze({ x: hazardPoint.x, z: hazardPoint.z, yaw: hazardSeg.yaw });
addBlock(HAZARD.x, HAZARD.z, HAZARD.yaw, 2.1, 0.9);
const taxiPoint = toWorld(hazardSeg.yaw, JUNCTIONS[0].x, JUNCTIONS[0].z, 0, 9);
export const TAXI = Object.freeze({ x: taxiPoint.x, z: taxiPoint.z, yaw: hazardSeg.yaw });
addBlock(TAXI.x, TAXI.z, TAXI.yaw, 2.3, 1);

function nearRoad(seg, x, z, width) {
  let along = (x - seg.ax) * seg.ux + (z - seg.az) * seg.uz;
  along = Math.max(-6, Math.min(seg.len + 6, along));
  const cx = seg.ax + seg.ux * along;
  const cz = seg.az + seg.uz * along;
  return Math.hypot(x - cx, z - cz) < width;
}

const plaza = JUNCTIONS[0];
for (let i = 0; i < 48; i += 1) {
  const angle = (i / 48) * Math.PI * 2;
  const x = plaza.x + Math.cos(angle) * (plaza.r - 0.8);
  const z = plaza.z + Math.sin(angle) * (plaza.r - 0.8);
  if (nearRoad(SEGMENTS[8], x, z, 5.5) || nearRoad(SEGMENTS[13], x, z, 8)) continue;
  addBlock(x, z, 0, 0.7, 0.7);
}
addBlock(PITCH.x, PITCH.z, PITCH.yaw, PITCH.hx, PITCH.hz);
addBlock(KINDER.x, KINDER.z, KINDER.yaw, KINDER.hx, KINDER.hz);
addBlock(GLASS.x, GLASS.z, GLASS.yaw, GLASS.hx, GLASS.hz);

const yardBack = toWorld(YARD.yaw, YARD.x, YARD.z, 6.2, 0);
const yardSide = toWorld(YARD.yaw, YARD.x, YARD.z, 0, 5.2);
addBlock(yardBack.x, yardBack.z, YARD.yaw, 0.4, 5.5);
addBlock(yardSide.x, yardSide.z, YARD.yaw, 5, 0.5);
export const PARK_TREES = [];
for (let i = 0; i < 7; i += 1) {
  const tree = toWorld(PARK.yaw, PARK.x, PARK.z, -9 + i * 3, -4);
  PARK_TREES.push({ x: tree.x, z: tree.z, red: i === 2 || i === 5 });
  addBlock(tree.x, tree.z, PARK.yaw, 0.3, 0.3);
}
for (const side of [-1, 1]) {
  const bench = toWorld(PARK.yaw, PARK.x, PARK.z, side * 3, -1);
  addBlock(bench.x, bench.z, PARK.yaw, 0.8, 0.25);
}
export const PARK_EDGE = [];
for (const lx of [-7.2, -5, -2.5, 2.5, 5, 7.2]) {
  const block = toWorld(PARK.yaw, PARK.x, PARK.z, lx, -6);
  PARK_EDGE.push(block);
  addBlock(block.x, block.z, PARK.yaw, 0.4, 0.3);
}
const triggerCenter = toWorld(PARK.yaw, PARK.x, PARK.z, 0, -0.2);
export const ASSEMBLY_TRIGGER = Object.freeze({
  x: triggerCenter.x,
  z: triggerCenter.z,
  yaw: PARK.yaw,
  hx: PARK.hx,
  hz: 8.34
});
for (const gate of MOUTHS) addBlock(gate.barX, gate.barZ, gate.barYaw, 0.6, 3.2);

addBlock(BARRIER.x, BARRIER.z, BARRIER.yaw, 0.8, 6);

function edgePile(seg, t, side) {
  const dist = Math.max(2, Math.min(seg.len - 2, seg.len * t));
  const p = toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, side * (seg.half - 0.7));
  return { x: p.x, z: p.z, yaw: seg.yaw };
}

export const DAMAGE_PILES = [];
for (const index of [0, 1, 2, 4, 5, 6, 7, 8, 9, 11, 13, 18]) {
  const seg = SEGMENTS[index];
  if (!seg || seg.len < 8) continue;
  for (const spot of [0.35, 0.72]) {
    const pile = edgePile(seg, spot, spot < 0.5 ? 1 : -1);
    DAMAGE_PILES.push(pile);
    addBlock(pile.x, pile.z, pile.yaw, 1.2, 0.7);
  }
}

function obstacleAt(seg, t, side) {
  const dist = seg.len * t;
  const p = toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, side * 1.8);
  return { x: p.x, z: p.z, yaw: seg.yaw, side };
}

export const OBSTACLE_A = obstacleAt(SEGMENTS[6], 0.6, 1);
export const OBSTACLE_B = obstacleAt(SEGMENTS[11], 0.5, 1);
addBlock(OBSTACLE_A.x, OBSTACLE_A.z, OBSTACLE_A.yaw, 2.2, 1.5);
addBlock(OBSTACLE_B.x, OBSTACLE_B.z, OBSTACLE_B.yaw, 2.2, 1.5);
const neighbourSeg = SEGMENTS[18];
const neighbourPoint = toWorld(
  neighbourSeg.yaw,
  neighbourSeg.ax + neighbourSeg.ux * 18,
  neighbourSeg.az + neighbourSeg.uz * 18,
  0,
  -6
);
export const NEIGHBOUR = Object.freeze({
  x: neighbourPoint.x,
  z: neighbourPoint.z,
  yaw: neighbourSeg.yaw
});

function medianBlocks(x, z) {
  if (Math.hypot(x - Y_POINT.x, z - Y_POINT.z) < 2.5) return false;
  for (const joint of JUNCTIONS) {
    if (Math.hypot(x - joint.x, z - joint.z) < joint.r) return false;
  }
  for (const seg of SEGMENTS) {
    if (!seg.divided) continue;
    if (segDist(seg, x, z) <= 0.5 + MARGIN) return true;
  }
  return false;
}

export function isInsideAssemblyZone(x, z) {
  return inRect(
    x, z,
    ASSEMBLY_TRIGGER.x, ASSEMBLY_TRIGGER.z, ASSEMBLY_TRIGGER.yaw,
    ASSEMBLY_TRIGGER.hx, ASSEMBLY_TRIGGER.hz
  );
}

export function isWalkable(x, z) {
  let inside = inRect(x, z, YARD.x, YARD.z, YARD.yaw, YARD.hx - MARGIN, YARD.hz - MARGIN)
    || isInsideAssemblyZone(x, z);
  if (!inside) {
    for (const joint of JUNCTIONS) {
      if (Math.hypot(x - joint.x, z - joint.z) <= joint.r - MARGIN) inside = true;
    }
  }
  if (!inside) {
    for (const seg of SEGMENTS) {
      if (segDist(seg, x, z) <= seg.half - MARGIN) {
        inside = true;
        break;
      }
    }
  }
  if (!inside || medianBlocks(x, z)) return false;
  for (const block of BLOCKS) {
    if (inRect(x, z, block.x, block.z, block.yaw, block.hx, block.hz)) return false;
  }
  return true;
}

const busPoint = toWorld(SEGMENTS[15].yaw, Y_POINT.x, Y_POINT.z, -6, -6);
addBlock(busPoint.x, busPoint.z, SEGMENTS[15].yaw, 4, 1.2);

function edgeSpot(index, along, side) {
  const seg = SEGMENTS[index];
  const lateral = side * (seg.half + 0.15);
  const point = toWorld(seg.yaw, seg.ax + seg.ux * along, seg.az + seg.uz * along, 0, lateral);
  return { x: point.x, z: point.z, yaw: seg.yaw, index, along, side };
}

export const FALLEN_TREES = [
  edgeSpot(0, 6, 1),
  edgeSpot(5, 18, -1),
  edgeSpot(1, 22, 1),
  edgeSpot(18, 8, 1)
];
export const TIP_TREES = [edgeSpot(6, 28, 1), edgeSpot(3, 8, -1)];
export const SWAY_LAMPS = [edgeSpot(5, 30, -1), edgeSpot(1, 42, 1)];
for (const tree of FALLEN_TREES) addBlock(tree.x, tree.z, tree.yaw, 1.8, 0.45);
for (const tree of TIP_TREES) addBlock(tree.x, tree.z, tree.yaw, 1.6, 0.45);

function warnClosedRoads() {
  for (let index = 0; index < SEGMENTS.length; index += 1) {
    const seg = SEGMENTS[index];
    for (let along = 0; along <= seg.len; along += 1) {
      let open = false;
      for (let step = 0; step <= 4; step += 1) {
        const lateral = (step / 4 - 0.5) * 2 * (seg.half - MARGIN);
        const point = toWorld(seg.yaw, seg.ax + seg.ux * along, seg.az + seg.uz * along, 0, lateral);
        if (isWalkable(point.x, point.z)) open = true;
      }
      if (!open) console.warn("Yol kapalı:", index, along);
    }
  }
}

warnClosedRoads();

