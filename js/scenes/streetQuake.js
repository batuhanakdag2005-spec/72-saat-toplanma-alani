import {
  YARD,
  PITCH,
  KINDER,
  GLASS,
  PARK,
  SEGMENTS,
  JUNCTIONS,
  HAZARD,
  DAMAGE_PILES,
  OBSTACLE_A,
  OBSTACLE_B,
  toWorld
} from "./streetLayout.js?v=4";

const CHIPS = [0xb7a48a, 0x8a8078, 0xc4b49a];

function cluster(spawn, x, z, yaw) {
  for (let i = 0; i < 10; i += 1) {
    const piece = toWorld(yaw, x, z, ((i % 5) - 2) * 0.4, (i % 3) * 0.28);
    const size = 0.28 + (i % 4) * 0.16;
    spawn.add("box", CHIPS[i % 3], piece.x, 0.14 + (i % 3) * 0.1, piece.z, yaw + i * 0.35, size, 0.16, size * 0.65);
  }
}

function crack(spawn, x, z, yaw) {
  spawn.add("box", 0x1a1a1a, x, 0.1, z, yaw, 4.2, 0.03, 0.1);
  spawn.add("box", 0x1a1a1a, x, 0.1, z, yaw + 0.6, 2.2, 0.03, 0.08);
  spawn.add("box", 0x1a1a1a, x, 0.1, z, yaw - 0.45, 1.6, 0.03, 0.08);
}

function slab(spawn, x, z, yaw) {
  spawn.add("box", 0xc8c2b4, x, 0.28, z, yaw + 0.4, 1.8, 0.16, 0.7);
  spawn.add("box", 0x9a9a9a, x, 0.45, z, yaw + 0.9, 1.1, 0.08, 0.08);
}

function pole(spawn, x, z, yaw) {
  const tilt = 0.28;
  spawn.add("cyl", 0x666666, x, 1.7, z, yaw, 0.16, 3.6, 0.16, tilt);
  const tip = toWorld(yaw, x, z, 1.4, 0);
  spawn.add("box", 0x222222, tip.x, 3.6, tip.z, yaw, 2.8, 0.05, 0.05);
}

function shard(spawn, x, z, yaw) {
  for (let i = 0; i < 6; i += 1) {
    const bit = toWorld(yaw, x, z, (i - 2.5) * 0.28, 0.35);
    spawn.add("box", 0xd5eef8, bit.x, 0.05, bit.z, yaw + i, 0.24, 0.02, 0.12);
  }
  spawn.add("box", 0x1a242c, x, 1.8, z, yaw, 0.9, 0.7, 0.08);
  spawn.add("box", 0xe7f2f8, x, 1.8, z, yaw + 0.4, 0.7, 0.04, 0.04);
}

const PLAN = [
  [1, "bin", "crack"],
  [2, "pole", "debris"],
  [4, "pole", "debris"],
  [5, "slab", "crack"],
  [7, "shard", "debris"],
  [9, "pole", "bin"],
  [11, "pole", "debris"],
  [13, "shard", "debris"],
  [18, "crack", "debris"]
];

function spot(seg, along, side) {
  return toWorld(
    seg.yaw,
    seg.ax + seg.ux * along,
    seg.az + seg.uz * along,
    0,
    side * (seg.half - 0.45)
  );
}

function paint(spawn, kind, x, z, yaw) {
  if (kind === "debris") cluster(spawn, x, z, yaw);
  else if (kind === "crack") crack(spawn, x, z, yaw);
  else if (kind === "slab") slab(spawn, x, z, yaw);
  else if (kind === "pole") pole(spawn, x, z, yaw);
  else if (kind === "bin") spawn.add("box", 0x3d6b45, x, 0.4, z, yaw + 1.2, 0.7, 0.9, 0.55);
  else if (kind === "shard") shard(spawn, x, z, yaw);
}

function tallPile(spawn, pile) {
  spawn.add("box", 0xb5523b, pile.x, 0.45, pile.z, pile.yaw, 2.2, 0.8, 1.3);
  spawn.add("box", 0xf0ece4, pile.x, 1.05, pile.z, pile.yaw, 1.4, 0.55, 0.9);
  spawn.add("box", 0x8a8078, pile.x, 1.5, pile.z, pile.yaw + 0.4, 0.8, 0.4, 0.55);
}

function roadBlock(spawn, item) {
  spawn.add("box", 0xb5523b, item.x, 0.7, item.z, item.yaw, 3.4, 1.4, 2.4);
  spawn.add("box", 0xc8c2b4, item.x, 0.55, item.z, item.yaw + 0.5, 2.8, 0.25, 1.3);
}

export function addQuake(spawn) {
  for (const pile of DAMAGE_PILES) tallPile(spawn, pile);
  roadBlock(spawn, OBSTACLE_A);
  roadBlock(spawn, OBSTACLE_B);
  const yardExit = toWorld(YARD.yaw, YARD.x, YARD.z, -4.2, 1.1);
  cluster(spawn, yardExit.x, yardExit.z, YARD.yaw);
  slab(spawn, yardExit.x, yardExit.z, YARD.yaw);
  shard(spawn, toWorld(YARD.yaw, YARD.x, YARD.z, 1, -4).x, toWorld(YARD.yaw, YARD.x, YARD.z, 1, -4).z, YARD.yaw);

  for (const [index, first, second] of PLAN) {
    const seg = SEGMENTS[index];
    const a = spot(seg, seg.len * 0.35, 1);
    const b = spot(seg, seg.len * 0.7, -1);
    paint(spawn, first, a.x, a.z, seg.yaw);
    paint(spawn, second, b.x, b.z, seg.yaw);
  }

  const pitch = toWorld(PITCH.yaw, PITCH.x, PITCH.z, 2, PITCH.hz + 0.6);
  slab(spawn, pitch.x, pitch.z, PITCH.yaw);
  spawn.add("cone", 0xf08a2a, pitch.x, 0.16, pitch.z, 1.3, 0.35, 0.7, 0.35, 1.3);
  const kinder = toWorld(KINDER.yaw, KINDER.x, KINDER.z, 0, -KINDER.hz - 0.4);
  cluster(spawn, kinder.x, kinder.z, KINDER.yaw);
  const glass = toWorld(GLASS.yaw, GLASS.x, GLASS.z, 2, GLASS.hz + 0.4);
  slab(spawn, glass.x, glass.z, GLASS.yaw);
  shard(spawn, glass.x, glass.z, GLASS.yaw);

  const h = JUNCTIONS[0];
  cluster(spawn, h.x + 6, h.z - 4, 0.4);
  spawn.add("cone", 0xf08a2a, h.x + 7, 0.2, h.z - 3, 1.2, 0.35, 0.7, 0.35, 1.1);

  spawn.hazard(HAZARD.x, HAZARD.z, HAZARD.yaw);
  const branch = toWorld(PARK.yaw, PARK.x, PARK.z, -3, -3);
  spawn.add("cyl", 0x6b4a32, branch.x, 0.16, branch.z, PARK.yaw, 0.14, 2.6, 0.14, 1.15);
}

export function createBlink(meshes) {
  let time = 0;
  return function update(dt) {
    time += dt;
    const on = Math.floor(time * 2) % 2 === 0;
    for (const mesh of meshes) mesh.visible = on;
  };
}
