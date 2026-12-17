import {
  BUILDINGS,
  YARD,
  KINDER,
  GLASS,
  SEGMENTS,
  JUNCTIONS,
  LAYOUT_SCALE,
  toWorld
} from "./streetLayout.js?v=4";

const WINDOW = 0x8ea4b4;
const WINDOW_DARK = 0x243038;
const GROUND = 0x5c564e;
const ROOF = 0xd9d0c4;
const BALCONY = 0xc8c2b4;
const AWNINGS = [0xc45c4a, 0xe2c14a, 0x3d6ea8, 0x3d9a62];

function placeBuilding(spawn, item, index) {
  const h = item.floors * 3;
  spawn.add("box", item.color, item.x, h / 2, item.z, item.yaw, item.hx * 2, h, item.hz * 2);
  const face = toWorld(item.yaw, item.x, item.z, 0, item.side * (item.hz + 0.04));
  spawn.add("box", GROUND, face.x, 1.5, face.z, item.yaw, item.hx * 1.7, 3, 0.12);
  const roof = toWorld(item.yaw, item.x, item.z, 0, item.side * (item.hz + 0.02));
  spawn.add("box", ROOF, roof.x, h - 0.4, roof.z, item.yaw, item.hx * 2.05, 0.7, item.hz * 2.05);
  for (let floor = 1; floor < item.floors; floor += 1) {
    const y = 1.5 + floor * 3;
    spawn.add("box", floor % 2 ? WINDOW : WINDOW_DARK, face.x, y, face.z, item.yaw, item.hx * 1.35, 1.05, 0.08);
    if (floor % 2 === 0) {
      const slab = toWorld(item.yaw, item.x, item.z, 0, item.side * (item.hz + 0.45));
      spawn.add("box", BALCONY, slab.x, y - 0.7, slab.z, item.yaw, item.hx * 1.2, 0.1, 0.7);
    }
  }
  if (item.shop) {
    const shop = toWorld(item.yaw, item.x, item.z, 0, item.side * (item.hz + 0.55));
    spawn.add("box", AWNINGS[index % AWNINGS.length], shop.x, 2.6, shop.z, item.yaw, item.hx * 1.15, 0.14, 1.05);
  }
}

function addYard(spawn) {
  const back = toWorld(YARD.yaw, YARD.x, YARD.z, 6.2, 0);
  const apt = toWorld(YARD.yaw, YARD.x, YARD.z, 1.2, -5.4);
  const slope = toWorld(YARD.yaw, YARD.x, YARD.z, -1, 5.6);
  spawn.add("box", 0xe7d7c1, back.x, 2.3, back.z, YARD.yaw, 1.1, 4.6, 11);
  spawn.add("box", 0xe4d3b4, back.x, 10.2, back.z, YARD.yaw, 8, 12, 10);
  spawn.add("box", 0xe7d7c1, apt.x, 7.5, apt.z, YARD.yaw, 8, 15, 6);
  for (let i = 0; i < 3; i += 1) {
    const slab = toWorld(YARD.yaw, apt.x, apt.z, 0, 3.3);
    spawn.add("box", BALCONY, slab.x, 4 + i * 3, slab.z, YARD.yaw, 6, 0.12, 1.1);
  }
  spawn.add("box", 0xb7b1a4, slope.x, 0.7, slope.z, YARD.yaw, 8, 1.3, 0.45);
  spawn.add("box", 0xa33b32, slope.x, 1.4, slope.z, YARD.yaw, 8, 0.18, 0.5);
  const grass = toWorld(YARD.yaw, slope.x, slope.z, 0, 1.4);
  spawn.add("box", 0x6f8f55, grass.x, 1.1, grass.z, YARD.yaw, 8, 1.6, 2.2);
}

function addKinder(spawn) {
  spawn.add("box", 0xffb000, KINDER.x, 3.2, KINDER.z, KINDER.yaw, 10, 6.4, 8);
  const green = toWorld(KINDER.yaw, KINDER.x, KINDER.z, -2.4, -4.15);
  const blue = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 2.4, -4.15);
  const yellow = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 0, -4.2);
  spawn.add("box", 0x7cde6a, green.x, 2.2, green.z, KINDER.yaw, 3.2, 3.2, 0.28);
  spawn.add("box", 0x4aa3ff, blue.x, 4.2, blue.z, KINDER.yaw, 3.2, 2.4, 0.28);
  spawn.add("box", 0xffe14a, yellow.x, 5.5, yellow.z, KINDER.yaw, 4.2, 1.1, 0.28);
  const frame = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 0, -4.1);
  spawn.add("box", 0xe23b3b, frame.x, 3.2, frame.z, KINDER.yaw, 7.4, 2.4, 0.16);
  const wall = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 0, -4.05);
  spawn.add("box", 0xc8c2b4, wall.x, 0.7, wall.z, KINDER.yaw, 12, 1.3, 0.4);
  spawn.add("box", 0x2f6a32, wall.x, 1.55, wall.z, KINDER.yaw, 11, 0.7, 0.7);
  for (const side of [-1, 1]) {
    const post = toWorld(KINDER.yaw, KINDER.x, KINDER.z, side * 1.4, -4.05);
    spawn.add("box", 0x8a4034, post.x, 1.3, post.z, KINDER.yaw, 0.4, 2.6, 0.4);
  }
  spawn.add("box", 0x2a2a2a, KINDER.x, 1.2, wall.z, KINDER.yaw, 1.6, 1.5, 0.08);
  const pin = toWorld(KINDER.yaw, KINDER.x, KINDER.z, -4, -2);
  spawn.add("cyl", 0x3d6ea8, pin.x, 3.5, pin.z, 0, 0.36, 7, 0.36);
  for (let i = 0; i < 4; i += 1) {
    const arm = toWorld(KINDER.yaw + i * 1.57, pin.x, pin.z, 1.6, 0);
    spawn.add("box", i % 2 ? 0xc43b3b : 0x3d6ea8, arm.x, 6.6, arm.z, KINDER.yaw + i, 3, 0.12, 0.36);
  }
  const slide = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 6, 1);
  spawn.add("box", 0xffe14a, slide.x, 1.1, slide.z, KINDER.yaw, 2.2, 0.2, 1, 0.6);
  const swing = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 6, -2);
  spawn.add("box", 0xf4f4f4, swing.x, 2.2, swing.z, KINDER.yaw, 2.4, 0.1, 0.1);
}

function addGlass(spawn) {
  spawn.add("box", 0x14304f, GLASS.x, 8.5, GLASS.z, GLASS.yaw, 22, 17, 10);
  spawn.add("box", 0x14304f, GLASS.x, 16.2, GLASS.z, GLASS.yaw, 12, 4, 7);
  for (let band = 1; band <= 5; band += 1) {
    spawn.add("box", 0x6fa8d8, GLASS.x, band * 2.8, GLASS.z, GLASS.yaw, 22.3, 0.4, 10.3);
  }
  const terrace = toWorld(GLASS.yaw, GLASS.x, GLASS.z, 0, 6.2);
  spawn.add("box", 0xd9d3c8, terrace.x, 0.25, terrace.z, GLASS.yaw, 14, 0.3, 4);
  const stairs = toWorld(GLASS.yaw, GLASS.x, GLASS.z, 6, 6.2);
  spawn.add("box", 0xc8c2b4, stairs.x, 0.4, stairs.z, GLASS.yaw, 3, 0.5, 3);
  for (let i = -2; i <= 2; i += 1) {
    const tree = toWorld(GLASS.yaw, GLASS.x, GLASS.z, i * 3, 7.2);
    spawn.add("cyl", 0x6b4a32, tree.x, 1.1, tree.z, 0, 0.22, 2, 0.22);
    spawn.add("box", i === 0 ? 0x7a2e2e : 0x3f6b3a, tree.x, 2.4, tree.z, GLASS.yaw, 1.2, 1, 1.2);
  }
  const palm = toWorld(GLASS.yaw, GLASS.x, GLASS.z, 8, 5);
  spawn.add("cyl", 0x8a6a3b, palm.x, 2.2, palm.z, 0, 0.28, 4.4, 0.28);
  spawn.add("cone", 0x2f6a32, palm.x, 5, palm.z, 0, 1.8, 2, 1.8);
  const seg = SEGMENTS[7];
  const banded = toWorld(seg.yaw, seg.ax + seg.ux * 62 * LAYOUT_SCALE, seg.az + seg.uz * 62 * LAYOUT_SCALE, 0, -18);
  spawn.add("box", 0xd8c4a4, banded.x, 3, banded.z, seg.yaw, 16, 6, 8);
  spawn.add("box", 0xa8a29a, banded.x, 6.2, banded.z, seg.yaw, 16.2, 0.5, 8.2);
  spawn.add("box", 0x8a7a90, banded.x, 7.2, banded.z, seg.yaw, 16.2, 1.2, 8.2);
}

function addFlagRow(spawn) {
  const seg = SEGMENTS[13];
  const p = toWorld(seg.yaw, seg.ax + seg.ux * 22 * LAYOUT_SCALE, seg.az + seg.uz * 22 * LAYOUT_SCALE, 0, -(seg.half + 7));
  spawn.add("box", 0xd8cfc4, p.x, 4.2, p.z, seg.yaw, 20, 8.4, 7);
  for (let i = -4; i <= 4; i += 1) {
    const flag = toWorld(seg.yaw, p.x, p.z, i * 2.1, 3.6);
    spawn.add("box", 0xc43b3b, flag.x, 8.6, flag.z, seg.yaw, 0.55, 0.4, 0.08);
  }
  const h = JUNCTIONS[0];
  const stair = toWorld(seg.yaw, h.x, h.z, 6, -14);
  spawn.add("box", 0xd0d0d0, stair.x, 0.35, stair.z, seg.yaw, 6, 0.4, 4);
  spawn.add("box", 0xb0b0b0, stair.x, 0.9, stair.z, seg.yaw, 0.1, 0.8, 4);
}

function addDistant(spawn) {
  const ring = [
    [-40, 40], [180, 20], [190, 180], [160, 330], [-30, 300], [40, 400]
  ].map(([x, z]) => [x * LAYOUT_SCALE, z * LAYOUT_SCALE]);
  for (const [x, z] of ring) {
    spawn.add("box", 0xcfc6b8, x, 14, z, 0.4, 16, 28, 12);
  }
}

export function addBuildings(spawn) {
  BUILDINGS.forEach((item, index) => placeBuilding(spawn, item, index));
  addYard(spawn);
  addKinder(spawn);
  addGlass(spawn);
  addFlagRow(spawn);
  addDistant(spawn);
}
