import {
  SEGMENTS,
  NEIGHBOUR,
  CARS,
  DAMAGE_PILES,
  BLOCKS,
  toWorld
} from "./streetLayout.js?v=4";

function spot(index, along, lateral) {
  const seg = SEGMENTS[index];
  const dist = Math.max(1, Math.min(seg.len - 1, along));
  return toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, lateral);
}

function inward(pile) {
  let best = null;
  for (const seg of SEGMENTS) {
    let along = (pile.x - seg.ax) * seg.ux + (pile.z - seg.az) * seg.uz;
    if (along < -2 || along > seg.len + 2) continue;
    const lat = (pile.x - seg.ax) * seg.rx + (pile.z - seg.az) * seg.rz;
    const dist = Math.abs(lat);
    if (!best || dist < best.dist) best = { seg, lat, dist };
  }
  return best;
}

export function addDamage(spawn) {
  for (const pile of DAMAGE_PILES) {
    const near = inward(pile);
    if (!near || near.dist < 2.2) continue;
    const sign = near.lat >= 0 ? -1 : 1;
    for (let k = 1; k <= 3; k += 1) {
      const bit = toWorld(near.seg.yaw, pile.x, pile.z, (k - 2) * 0.35, sign * k * 0.4);
      spawn.add("box", k % 2 ? 0xb5523b : 0xf0ece4, bit.x, 0.1, bit.z, near.seg.yaw, 0.32, 0.16, 0.24);
    }
  }

  CARS.filter((car) => !car.yard).slice(0, 4).forEach((car) => {
    spawn.add("box", 0xc8c2b4, car.x, 1.35, car.z, car.yaw, 1.4, 0.16, 0.8, 0.45);
    spawn.add("box", 0x8a8078, car.x, 1.5, car.z, car.yaw, 0.4, 0.25, 0.35);
    spawn.add("box", 0xffffff, car.x, 1.15, car.z, car.yaw, 0.7, 0.03, 0.04);
  });

  const walls = [[1, 14, 1], [5, 12, -1], [10, 8, 1], [13, 10, -1], [16, 8, -1]];
  for (const [index, along, side] of walls) {
    const seg = SEGMENTS[index];
    const point = spot(index, along, side * (seg.half - 0.45));
    spawn.add("box", 0xc8c2b4, point.x, 0.28, point.z, seg.yaw + 0.4, 2, 0.35, 0.7, 1.1);
    spawn.add("box", 0x9a9a9a, point.x, 0.16, point.z, seg.yaw, 0.35, 0.12, 0.3);
    BLOCKS.push({ x: point.x, z: point.z, yaw: seg.yaw, hx: 1, hz: 0.4 });
  }

  for (const [index, along, lateral] of [[14, 12, 2.2], [9, 8, 1.6]]) {
    const puddle = spot(index, along, lateral);
    const seg = SEGMENTS[index];
    spawn.add("box", 0x2f6fbf, puddle.x, 0.04, puddle.z, seg.yaw, 4, 0.04, 2.5, 0, true);
    const pipe = spot(index, along, Math.sign(lateral) * (seg.half - 0.4));
    spawn.add("cyl", 0x666666, pipe.x, 0.2, pipe.z, seg.yaw, 0.16, 0.4, 0.16, 1.2);
  }

  tapeAt(spawn, NEIGHBOUR.x, NEIGHBOUR.z, NEIGHBOUR.yaw);
  for (const [index, along, side] of [[6, 8, 1], [7, 18, -1], [13, 8, -1]]) {
    const seg = SEGMENTS[index];
    const door = spot(index, along, side * (seg.half - 0.3));
    tapeAt(spawn, door.x, door.z, seg.yaw);
  }

  for (const [index, along, side] of [[1, 10, 1], [5, 16, -1], [7, 20, -1], [13, 16, 1], [14, 8, -1], [16, 12, -1]]) {
    const seg = SEGMENTS[index];
    const tile = spot(index, along, side * (seg.half - 0.2));
    spawn.add("box", 0xa35b4a, tile.x, 0.06, tile.z, seg.yaw + 0.3, 0.45, 0.05, 0.32);
    spawn.add("box", 0xb5523b, tile.x, 0.06, tile.z, seg.yaw - 0.4, 0.28, 0.05, 0.22);
  }

  for (const [index, along, side] of [[6, 4, -1], [9, 6, 1], [16, 5, -1], [1, 20, 1]]) {
    const seg = SEGMENTS[index];
    const item = spot(index, along, side * (seg.half - 0.6));
    spawn.add("box", 0x8a6a3b, item.x, 0.2, item.z, seg.yaw, 0.45, 0.28, 0.3);
    spawn.add("box", 0x4d6270, item.x, 0.16, item.z, seg.yaw + 0.4, 0.28, 0.2, 0.22);
  }

  for (const [index, along, side] of [[1, 18, 1], [2, 10, -1], [5, 8, 1], [7, 14, 1], [9, 12, -1], [13, 18, -1], [14, 14, 1], [16, 10, -1]]) {
    const seg = SEGMENTS[index];
    const win = spot(index, along, side * (seg.half + 0.15));
    spawn.add("box", 0x1a242c, win.x, 1.6, win.z, seg.yaw, 0.7, 0.55, 0.06);
    spawn.add("box", 0xf4f4f4, win.x, 1.6, win.z, seg.yaw + 0.4, 0.5, 0.03, 0.07);
    spawn.add("box", 0xd5eef8, win.x, 0.05, win.z, seg.yaw, 0.2, 0.02, 0.12);
  }

  for (const [index, along, side] of [[5, 20, 1], [10, 6, -1], [13, 14, 1], [16, 14, -1]]) {
    const seg = SEGMENTS[index];
    const sign = spot(index, along, side * (seg.half - 0.35));
    spawn.add("cyl", 0x666666, sign.x, 1.3, sign.z, seg.yaw, 0.08, 2.4, 0.08, 0.28);
    spawn.add("box", 0xe2c14a, sign.x, 2.2, sign.z, seg.yaw, 0.7, 0.45, 0.06, 0.28);
  }
}

function tapeAt(spawn, x, z, yaw) {
  for (const side of [-1.3, 1.3]) {
    const post = toWorld(yaw, x, z, side, 0.2);
    spawn.add("cyl", 0x666666, post.x, 0.6, post.z, 0, 0.06, 1.2, 0.06);
  }
  for (let i = 0; i < 6; i += 1) {
    const band = toWorld(yaw, x, z, -1.05 + i * 0.42, 0.2);
    spawn.add("box", i % 2 ? 0xc43b3b : 0xffffff, band.x, 1, band.z, yaw, 0.4, 0.06, 0.04);
  }
}
