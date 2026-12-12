export const LAYOUT_SCALE = 0.57;

export const WALL_COLORS = Object.freeze([
  0xe7d7c1, 0xb7b7b7, 0xf4f4f4, 0xe2b48a, 0xd7a7a7, 0xa35b4a
]);

export function yawFromDir(ux, uz) {
  return Math.atan2(-uz, ux);
}

export function toWorld(yaw, x, z, lx, lz) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: x + lx * c + lz * s, z: z - lx * s + lz * c };
}

export function inRect(px, pz, cx, cz, yaw, hx, hz) {
  const dx = px - cx;
  const dz = pz - cz;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return Math.abs(lx) <= hx && Math.abs(lz) <= hz;
}

function pt(x, z) {
  return { x: x * LAYOUT_SCALE, z: z * LAYOUT_SCALE };
}

function makeSeg(a, b, road, walk, divided) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len;
  const uz = dz / len;
  const isDivided = Boolean(divided);
  return {
    ax: a.x, az: a.z, bx: b.x, bz: b.z,
    ux, uz, len,
    rx: -uz, rz: ux,
    road, walk,
    half: isDivided ? 0.5 + road + walk : (road + 2 * walk) / 2,
    divided: isDivided,
    yaw: yawFromDir(ux, uz)
  };
}

const S = pt(-10, -18);
const J1 = pt(0, 0);
const P46 = pt(46, 68);
const P84 = pt(84, 99);
const JB = pt(92, 131);
const C = pt(21, -8);
const P62 = pt(62, 43);
const P106 = pt(106, 85);
const P143 = pt(143, 142);
const H = pt(147, 151);
const P43 = pt(43, 161);
const K = pt(14, 175);
const P34 = pt(34, 206);
const Y = pt(45, 223);
const A100 = pt(100, 178);
const A66 = pt(66, 206);
const A8 = pt(8, 266);
const Sj = pt(0, 288);
const ASM_BEND = pt(83, 367);
const ASM_END = pt(114, 388);

function chain(points, road, walk, divided) {
  const list = [];
  for (let i = 1; i < points.length; i += 1) {
    list.push(makeSeg(points[i - 1], points[i], road, walk, divided));
  }
  return list;
}

const asmDx = ASM_BEND.x - Sj.x;
const asmDz = ASM_BEND.z - Sj.z;
const asmFull = Math.hypot(asmDx, asmDz) || 1;
const asmUx = asmDx / asmFull;
const asmUz = asmDz / asmFull;
const parkAlong = 76 * LAYOUT_SCALE;
const tailAlong = parkAlong + 11 + 12;
const tailOnBend = Math.max(0, tailAlong - asmFull);
const tailUx = (ASM_END.x - ASM_BEND.x) / (Math.hypot(ASM_END.x - ASM_BEND.x, ASM_END.z - ASM_BEND.z) || 1);
const tailUz = (ASM_END.z - ASM_BEND.z) / (Math.hypot(ASM_END.x - ASM_BEND.x, ASM_END.z - ASM_BEND.z) || 1);
const tailPoint = {
  x: ASM_BEND.x + tailUx * Math.max(tailOnBend, 1),
  z: ASM_BEND.z + tailUz * Math.max(tailOnBend, 1)
};

export const SEGMENTS = Object.freeze([
  ...chain([S, J1, P46, P84, JB], 5, 1.2, false),
  ...chain([J1, C], 4, 1, false),
  ...chain([C, P62, P106, P143, H], 6, 1.5, false),
  ...chain([JB, P43, K], 5, 1.2, false),
  ...chain([K, P34, Y], 5, 1.2, false),
  ...chain([H, A100, A66, Y, A8, Sj], 6, 2.2, true),
  ...chain([Sj, ASM_BEND, tailPoint], 7, 1.5, false)
]);

const backLen = Math.hypot(S.x, S.z) || 1;
const bux = S.x / backLen;
const buz = S.z / backLen;
const yardYaw = yawFromDir(bux, buz);
const startBack = 10.3 * LAYOUT_SCALE;

export const START_POSITION = Object.freeze({
  x: S.x + bux * startBack,
  y: 1.6,
  z: S.z + buz * startBack
});
export const START_LOOK_AT = Object.freeze({ x: J1.x, y: 1.6, z: J1.z });

export const YARD = Object.freeze({
  x: S.x + bux * 6,
  z: S.z + buz * 6,
  yaw: yardYaw,
  hx: 7,
  hz: 6
});

const pitchSeg = SEGMENTS[5];
const pitchAt = 29 * LAYOUT_SCALE;
export const PITCH = Object.freeze({
  x: pitchSeg.ax + pitchSeg.ux * pitchAt + pitchSeg.rx * -16,
  z: pitchSeg.az + pitchSeg.uz * pitchAt + pitchSeg.rz * -16,
  yaw: pitchSeg.yaw,
  hx: 15,
  hz: 9
});

const kinderSeg = SEGMENTS[7];
const kinderAt = 9.7 * LAYOUT_SCALE;
export const KINDER = Object.freeze({
  x: kinderSeg.ax + kinderSeg.ux * kinderAt + kinderSeg.rx * 14,
  z: kinderSeg.az + kinderSeg.uz * kinderAt + kinderSeg.rz * 14,
  yaw: kinderSeg.yaw,
  hx: 8,
  hz: 6
});

const glassAt = 48 * LAYOUT_SCALE;
export const GLASS = Object.freeze({
  x: kinderSeg.ax + kinderSeg.ux * glassAt + kinderSeg.rx * -16,
  z: kinderSeg.az + kinderSeg.uz * glassAt + kinderSeg.rz * -16,
  yaw: kinderSeg.yaw,
  hx: 14,
  hz: 9
});

const parkRoad = { x: Sj.x + asmUx * parkAlong, z: Sj.z + asmUz * parkAlong };
export const PARK = Object.freeze({
  x: parkRoad.x + (-asmUz) * 12,
  z: parkRoad.z + asmUx * 12,
  yaw: yawFromDir(asmUx, asmUz),
  hx: 11,
  hz: 8
});

export const JUNCTIONS = Object.freeze([
  { x: H.x, z: H.z, r: 10 },
  { x: Sj.x, z: Sj.z, r: 9 }
]);

export const Y_POINT = Object.freeze({ x: Y.x, z: Y.z });
export const CROSSWALKS = Object.freeze([
  { x: Y.x, z: Y.z, yaw: SEGMENTS[15].yaw, width: 18 },
  { x: Sj.x, z: Sj.z, yaw: SEGMENTS[17].yaw, width: 18 },
  {
    x: kinderSeg.ax + kinderSeg.ux * kinderAt,
    z: kinderSeg.az + kinderSeg.uz * kinderAt,
    yaw: kinderSeg.yaw,
    width: 8
  }
]);

function mouth(seg, dist, side) {
  const along = Math.max(4, Math.min(seg.len - 4, dist));
  const ux = seg.rx * side;
  const uz = seg.rz * side;
  const x = seg.ax + seg.ux * along + ux * seg.half;
  const z = seg.az + seg.uz * along + uz * seg.half;
  const len = 12;
  return {
    ax: x, az: z, bx: x + ux * len, bz: z + uz * len,
    ux, uz, len, road: 5, walk: 1, yaw: yawFromDir(ux, uz),
    barX: x + ux * 6, barZ: z + uz * 6, barYaw: yawFromDir(seg.ux, seg.uz)
  };
}

export const DRAW_EXTRA = Object.freeze([
  makeSeg(tailPoint, ASM_END, 7, 1.5, false)
]);

const jbhDx = H.x - JB.x;
const jbhDz = H.z - JB.z;
const jbhLen = Math.hypot(jbhDx, jbhDz) || 1;

export const MOUTHS = Object.freeze([
  mouth(SEGMENTS[1], SEGMENTS[1].len - 16 * LAYOUT_SCALE, 1),
  mouth(SEGMENTS[10], SEGMENTS[10].len - 10 * LAYOUT_SCALE, -1),
  mouth(SEGMENTS[14], 30 * LAYOUT_SCALE, -1),
  mouth(SEGMENTS[16], 22 * LAYOUT_SCALE, -1),
  {
    ax: JB.x, az: JB.z,
    bx: JB.x + (jbhDx / jbhLen) * 12,
    bz: JB.z + (jbhDz / jbhLen) * 12,
    len: 12, road: 6, walk: 1,
    yaw: yawFromDir(jbhDx / jbhLen, jbhDz / jbhLen),
    barX: JB.x + (jbhDx / jbhLen) * 6,
    barZ: JB.z + (jbhDz / jbhLen) * 6,
    barYaw: yawFromDir(jbhDx / jbhLen, jbhDz / jbhLen)
  }
]);

export const BARRIER = Object.freeze({
  x: tailPoint.x,
  z: tailPoint.z,
  yaw: yawFromDir(tailUx, tailUz)
});
