import {
  LAMPS,
  TREES,
  CARS,
  YARD,
  PITCH,
  PARK,
  PARK_TREES,
  PARK_EDGE,
  Y_POINT,
  JUNCTIONS,
  SEGMENTS,
  TAXI,
  LAYOUT_SCALE,
  NEIGHBOUR,
  toWorld
} from "./streetLayout.js?v=4";

function addLamp(spawn, lamp) {
  spawn.add("cyl", 0x5c5c5c, lamp.x, 2.4, lamp.z, 0, 0.16, 4.8, 0.16);
  spawn.add("box", 0x3a3a3a, lamp.x, 4.7, lamp.z, lamp.yaw, 0.9, 0.18, 0.35);
}

function addTree(spawn, tree, crown) {
  spawn.add("cyl", 0x6b4a32, tree.x, 1.3, tree.z, 0, 0.28, 2.6, 0.28);
  spawn.add("box", crown, tree.x, 3.1, tree.z, tree.yaw, 1.8, 1.6, 1.8);
}

function addCar(spawn, car, color) {
  spawn.add("box", color, car.x, 0.55, car.z, car.yaw, 4.2, 0.7, 1.7);
  spawn.add("box", 0x8fb4cc, car.x, 1.15, car.z, car.yaw, 2.1, 0.55, 1.5);
}

function addStop(spawn, x, z, yaw) {
  spawn.add("cyl", 0xb9b9b9, x, 1.1, z, 0, 0.12, 2.2, 0.12);
  spawn.add("cyl", 0xc43b3b, x, 2.15, z, yaw, 0.7, 0.08, 0.7);
}

function addPitch(spawn) {
  spawn.add("box", 0x2fd04a, PITCH.x, 0.1, PITCH.z, PITCH.yaw, PITCH.hx * 2, 0.1, PITCH.hz * 2);
  spawn.add("box", 0xffffff, PITCH.x, 0.16, PITCH.z, PITCH.yaw, 0.2, 0.04, PITCH.hz * 2);
  spawn.add("box", 0xffffff, PITCH.x, 0.16, PITCH.z, PITCH.yaw, PITCH.hx * 2, 0.04, 0.2);
  const fenceZ = PITCH.hz + 2.5;
  for (const side of [-1, 1]) {
    const line = toWorld(PITCH.yaw, PITCH.x, PITCH.z, 0, side * fenceZ);
    spawn.add("box", 0x222222, line.x, 0.35, line.z, PITCH.yaw, PITCH.hx * 2, 0.35, 0.28);
    spawn.add("box", 0xf2f2f2, line.x, 0.7, line.z, PITCH.yaw, PITCH.hx * 2, 0.28, 0.28);
    spawn.add("box", 0x3dff6a, line.x, 3, line.z, PITCH.yaw, PITCH.hx * 2, 4, 0.08, 0, true);
    for (let i = -3; i <= 3; i += 1) {
      const post = toWorld(PITCH.yaw, PITCH.x, PITCH.z, i * 4, side * fenceZ);
      spawn.add("box", 0xb0b0b0, post.x, 2.6, post.z, PITCH.yaw, 0.14, 5.2, 0.14);
      spawn.add("box", 0xfff4e0, post.x, 5.4, post.z, PITCH.yaw, 0.8, 0.25, 0.5);
    }
  }
  for (const end of [-1, 1]) {
    const goal = toWorld(PITCH.yaw, PITCH.x, PITCH.z, end * (PITCH.hx - 1), 0);
    spawn.add("box", 0xf2f2f2, goal.x, 1.1, goal.z, PITCH.yaw, 0.08, 2.2, 3.2);
  }
  for (let i = 0; i < 6; i += 1) {
    const cone = toWorld(PITCH.yaw, PITCH.x, PITCH.z, -6 + i * 2.2, 4);
    spawn.add("cone", 0xf08a2a, cone.x, 0.35, cone.z, 0, 0.35, 0.7, 0.35);
  }
}

function addPark(spawn) {
  for (const tree of PARK_TREES) {
    addTree(spawn, { x: tree.x, z: tree.z, yaw: PARK.yaw }, tree.red ? 0x7a2e2e : 0x3f6b3a);
  }
  const bush = toWorld(PARK.yaw, PARK.x, PARK.z, 2, 3);
  spawn.add("box", 0xd98aa8, bush.x, 0.55, bush.z, PARK.yaw, 1.1, 0.7, 1);
  const pathA = toWorld(PARK.yaw, PARK.x, PARK.z, -2, 1);
  const pathB = toWorld(PARK.yaw, PARK.x, PARK.z, 3, -1);
  spawn.add("box", 0xd5d2cc, pathA.x, 0.16, pathA.z, PARK.yaw + 0.5, 8, 0.05, 1.2);
  spawn.add("box", 0xd5d2cc, pathB.x, 0.16, pathB.z, PARK.yaw - 0.4, 7, 0.05, 1.1);
  for (const spot of [[-3, -1], [3, -1], [-3, 2], [3, 2]]) {
    const bench = toWorld(PARK.yaw, PARK.x, PARK.z, spot[0], spot[1]);
    spawn.add("box", 0x8a6a3b, bench.x, 0.45, bench.z, PARK.yaw, 1.6, 0.12, 0.45);
  }
  const bin = toWorld(PARK.yaw, PARK.x, PARK.z, -6, -2);
  spawn.add("box", 0x2f5f8a, bin.x, 0.7, bin.z, PARK.yaw, 0.7, 1.2, 0.55);
  spawn.add("box", 0xf4f4f4, bin.x, 0.7, bin.z, PARK.yaw, 0.3, 1.2, 0.56);
  const board = toWorld(PARK.yaw, PARK.x, PARK.z, 8, -2);
  spawn.add("cyl", 0x666666, board.x, 3.5, board.z, 0, 0.12, 7, 0.12);
  spawn.add("box", 0x2f9e4a, board.x, 6.2, board.z, PARK.yaw, 2.4, 1.6, 0.1);
  spawn.add("box", 0xf4f4f4, board.x, 6.2, board.z, PARK.yaw, 1.8, 1.1, 0.12);
  for (const block of PARK_EDGE) {
    spawn.add("box", 0x8d8d8d, block.x, 0.35, block.z, PARK.yaw, 0.7, 0.5, 0.45);
  }
}

function nearRoad(seg, x, z, width) {
  let along = (x - seg.ax) * seg.ux + (z - seg.az) * seg.uz;
  along = Math.max(-6, Math.min(seg.len + 6, along));
  const cx = seg.ax + seg.ux * along;
  const cz = seg.az + seg.uz * along;
  return Math.hypot(x - cx, z - cz) < width;
}

function addPlazaEdge(spawn) {
  const h = JUNCTIONS[0];
  const pitch = SEGMENTS[8];
  const avenue = SEGMENTS[13];
  const radius = h.r - 0.6;
  for (let i = 0; i < 28; i += 1) {
    const angle = (i / 28) * Math.PI * 2;
    const x = h.x + Math.cos(angle) * radius;
    const z = h.z + Math.sin(angle) * radius;
    if (nearRoad(pitch, x, z, 5.5) || nearRoad(avenue, x, z, 8)) continue;
    spawn.add("box", 0xc8c2b4, x, 0.16, z, angle, 1.35, 0.2, 0.32);
    if (i % 2 === 0) spawn.add("cyl", 0x4a4a4a, x, 0.45, z, 0, 0.32, 0.9, 0.32);
  }
}

function addJunctionKit(spawn, point, yaw, busColor, busAt) {
  const busLx = busAt ? busAt[0] : 0;
  const busLz = busAt ? busAt[1] : 6;
  const bus = toWorld(yaw, point.x, point.z, busLx, busLz);
  spawn.add("box", busColor, bus.x, 1.5, bus.z, yaw, 8, 2.6, 2.4);
  const stop = toWorld(yaw, point.x, point.z, 6, 7.2);
  spawn.add("box", 0x6d6a64, stop.x, 1.3, stop.z, yaw, 3.2, 0.12, 1.4);
  spawn.add("box", 0x555555, stop.x, 2.3, stop.z, yaw, 0.12, 2.2, 0.12);
  for (const side of [-1, 1]) {
    let lz = side * 5;
    const lx = side * 4;
    if (Math.abs(lx - busLx) < 4 && Math.abs(lz - busLz) < 1.2) lz = busLz + (busLz < 0 ? -2.4 : 2.4);
    const pole = toWorld(yaw, point.x, point.z, lx, lz);
    spawn.add("cyl", 0x2a2a2a, pole.x, 2.2, pole.z, 0, 0.18, 4.4, 0.18);
    spawn.add("box", 0x1a1a1a, pole.x, 4.3, pole.z, yaw, 0.5, 0.9, 0.25);
  }
}

export function addProps(spawn) {
  for (const lamp of LAMPS) addLamp(spawn, lamp);
  TREES.forEach((tree, index) => addTree(spawn, tree, index % 5 === 0 ? 0x7a2e2e : 0x3f6b3a));
  for (const car of CARS) addCar(spawn, car, car.color || 0x4d6270);
  const yardStop = toWorld(YARD.yaw, YARD.x, YARD.z, -2, -4);
  addStop(spawn, yardStop.x, yardStop.z, YARD.yaw);
  const slopeSeg = SEGMENTS[2];
  const slope = toWorld(slopeSeg.yaw, slopeSeg.ax + slopeSeg.ux * 16 * LAYOUT_SCALE, slopeSeg.az + slopeSeg.uz * 16 * LAYOUT_SCALE, 0, slopeSeg.half + 3);
  spawn.add("box", 0x6f8f55, slope.x, 1.2, slope.z, slopeSeg.yaw, 6, 2.2, 4);
  spawn.add("box", 0xb7b1a4, slope.x, 0.6, slope.z, slopeSeg.yaw, 6, 1.1, 0.4);
  spawn.add("box", 0xe2c14a, slope.x, 2.4, slope.z, slopeSeg.yaw, 2.2, 1.1, 1.2);
  const bare = toWorld(PITCH.yaw, PITCH.x, PITCH.z, 4, -(PITCH.hz + 6));
  spawn.add("cyl", 0x6b4a32, bare.x, 2.2, bare.z, 0, 0.35, 4.4, 0.35);
  spawn.add("box", 0x6b4a32, bare.x, 4.2, bare.z, PITCH.yaw, 0.12, 1.4, 0.12);
  const pineSeg = SEGMENTS[14];
  const pine = toWorld(pineSeg.yaw, pineSeg.ax + pineSeg.ux * 18 * LAYOUT_SCALE, pineSeg.az + pineSeg.uz * 18 * LAYOUT_SCALE, 0, pineSeg.half - 0.4);
  spawn.add("cyl", 0x5c4030, pine.x, 2.4, pine.z, pineSeg.yaw, 0.3, 5, 0.3, 0.35);
  spawn.add("cone", 0x1f4d28, pine.x, 5.2, pine.z, 0, 2.2, 3.2, 2.2);
  addCar(spawn, TAXI, 0xe2c14a);
  addPitch(spawn);
  addPark(spawn);
  addPlazaEdge(spawn);
  addJunctionKit(spawn, Y_POINT, SEGMENTS[15].yaw, 0xe2c14a, [-6, -6]);
  addJunctionKit(spawn, JUNCTIONS[1], SEGMENTS[17].yaw, 0xd8d4cc);
  spawn.add("box", 0xd8c4a4, NEIGHBOUR.x, 2.4, NEIGHBOUR.z, NEIGHBOUR.yaw, 3.2, 4.8, 1.2);
  spawn.add("box", 0xe2c14a, NEIGHBOUR.x, 3.2, NEIGHBOUR.z, NEIGHBOUR.yaw, 3.6, 0.2, 1.6);
  spawn.add("box", 0xe2c14a, NEIGHBOUR.x, 5.2, NEIGHBOUR.z, NEIGHBOUR.yaw, 0.35, 1.6, 0.35);
  spawn.add("box", 0xe2c14a, NEIGHBOUR.x, 4.5, NEIGHBOUR.z, NEIGHBOUR.yaw, 0.9, 0.28, 0.2);
  const sj = JUNCTIONS[1];
  const shop = toWorld(SEGMENTS[17].yaw, sj.x, sj.z, -10, 12);
  spawn.add("box", 0xf0e6d4, shop.x, 2.2, shop.z, SEGMENTS[17].yaw, 8, 4.4, 6);
  spawn.add("box", 0xc43b3b, shop.x, 2.7, shop.z, SEGMENTS[17].yaw, 6, 0.16, 1.2);
}
