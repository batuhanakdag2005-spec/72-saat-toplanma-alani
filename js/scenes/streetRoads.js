import {
  SEGMENTS,
  DRAW_EXTRA,
  MOUTHS,
  JUNCTIONS,
  CROSSWALKS,
  YARD,
  PARK,
  Y_POINT,
  LAYOUT_SCALE,
  toWorld
} from "./streetLayout.js?v=4";

const ASPHALT = 0x3a3d42;
const WALK = 0xc8c2b4;
const BRICK = 0xb06a4a;
const KERB = 0xdedad2;
const MEDIAN = 0x6d6a64;
const GROUND = 0x8d9078;
const STRIPE = 0xf4f1ea;

function roadBox(spawn, seg, x, z, width, color, y) {
  spawn.add("box", color, x, y, z, seg.yaw, seg.len + 0.4, 0.08, width);
}

function drawCorridor(spawn, seg) {
  const x = (seg.ax + seg.bx) / 2;
  const z = (seg.az + seg.bz) / 2;
  if (seg.divided) {
    roadBox(spawn, seg, x + seg.rx * 3.5, z + seg.rz * 3.5, 6, ASPHALT, 0.04);
    roadBox(spawn, seg, x - seg.rx * 3.5, z - seg.rz * 3.5, 6, ASPHALT, 0.04);
    roadBox(spawn, seg, x + seg.rx * 7.6, z + seg.rz * 7.6, 2.2, WALK, 0.08);
    roadBox(spawn, seg, x - seg.rx * 7.6, z - seg.rz * 7.6, 2.2, WALK, 0.08);
    for (let dist = 4; dist < seg.len - 2; dist += 8) {
      const mx = seg.ax + seg.ux * dist;
      const mz = seg.az + seg.uz * dist;
      if (Math.hypot(mx - Y_POINT.x, mz - Y_POINT.z) < 3.2) continue;
      let inPlaza = false;
      for (const joint of JUNCTIONS) {
        if (Math.hypot(mx - joint.x, mz - joint.z) < joint.r) inPlaza = true;
      }
      if (inPlaza) continue;
      spawn.add("box", MEDIAN, mx, 0.16, mz, seg.yaw, 5.2, 0.25, 1);
    }
    return;
  }
  roadBox(spawn, seg, x, z, seg.road, ASPHALT, 0.04);
  const off = seg.road / 2 + seg.walk / 2;
  const pitchSide = seg.road === 6 && seg.walk === 1.5;
  roadBox(spawn, seg, x + seg.rx * off, z + seg.rz * off, seg.walk, WALK, 0.08);
  roadBox(spawn, seg, x - seg.rx * off, z - seg.rz * off, seg.walk, pitchSide ? BRICK : WALK, 0.08);
  const kerb = seg.road / 2 + 0.12;
  roadBox(spawn, seg, x + seg.rx * kerb, z + seg.rz * kerb, 0.28, KERB, 0.1);
  roadBox(spawn, seg, x - seg.rx * kerb, z - seg.rz * kerb, 0.28, KERB, 0.1);
}

function drawMouth(spawn, mouth) {
  const x = (mouth.ax + mouth.bx) / 2;
  const z = (mouth.az + mouth.bz) / 2;
  const c = Math.cos(mouth.yaw);
  const s = Math.sin(mouth.yaw);
  const rx = s;
  const rz = c;
  spawn.add("box", ASPHALT, x, 0.04, z, mouth.yaw, mouth.len, 0.08, mouth.road);
  const off = mouth.road / 2 + mouth.walk / 2;
  spawn.add("box", WALK, x + rx * off, 0.08, z + rz * off, mouth.yaw, mouth.len, 0.08, mouth.walk);
  spawn.add("box", WALK, x - rx * off, 0.08, z - rz * off, mouth.yaw, mouth.len, 0.08, mouth.walk);
  spawn.add("box", 0x9a6a3a, mouth.barX, 0.7, mouth.barZ, mouth.barYaw, 1.2, 1.2, mouth.road + 1);
}

function drawStripes(spawn, mark) {
  for (let i = -2; i <= 2; i += 1) {
    const along = i * 0.7;
    const c = Math.cos(mark.yaw);
    const s = Math.sin(mark.yaw);
    const x = mark.x + along * c;
    const z = mark.z - along * s;
    spawn.add("box", STRIPE, x, 0.1, z, mark.yaw, 0.35, 0.02, mark.width);
  }
}

export function addRoads(spawn) {
  spawn.add("box", GROUND, 60 * LAYOUT_SCALE, -0.12, 180 * LAYOUT_SCALE, 0, 320 * LAYOUT_SCALE, 0.2, 480 * LAYOUT_SCALE);
  for (const seg of SEGMENTS) drawCorridor(spawn, seg);
  for (const seg of DRAW_EXTRA) drawCorridor(spawn, seg);
  for (const joint of JUNCTIONS) {
    spawn.add("cyl", ASPHALT, joint.x, 0.05, joint.z, 0, joint.r * 2, 0.08, joint.r * 2);
  }
  for (const mouth of MOUTHS) drawMouth(spawn, mouth);
  for (const mark of CROSSWALKS) drawStripes(spawn, mark);
  spawn.add("box", 0x4a4d52, YARD.x, 0.05, YARD.z, YARD.yaw, YARD.hx * 2, 0.08, YARD.hz * 2);
  const grass = toWorld(PARK.yaw, PARK.x, PARK.z, 0, 0);
  spawn.add("box", 0x6f8f55, grass.x, 0.12, grass.z, PARK.yaw, PARK.hx * 2, 0.1, PARK.hz * 2);
}
