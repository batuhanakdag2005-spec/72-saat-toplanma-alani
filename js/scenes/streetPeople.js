import * as THREE from "three";
import {
  SEGMENTS,
  JUNCTIONS,
  PARK,
  toWorld,
  yawFromDir
} from "./streetPaths.js";

const COUNT = 53;
const SKIN = [0xc68642, 0x8d5524, 0xe0ac69, 0x6b3a2a, 0xa86b45];
const SHIRT = [0x3d5a80, 0x6b705c, 0x9a8c98, 0xb5838d, 0x4a5759];
const PANT = [0x2b2d42, 0x3d405b, 0x5c4d3c];
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function onRoad(index, along, lateral) {
  const seg = SEGMENTS[index];
  const dist = Math.max(0, Math.min(seg.len, along));
  const point = toWorld(seg.yaw, seg.ax + seg.ux * dist, seg.az + seg.uz * dist, 0, lateral);
  return { x: point.x, z: point.z, yaw: seg.yaw };
}

function addCluster(figs, blocks, x, z, yaw, count) {
  const offs = [[0.7, 0.3], [-0.6, 0.5], [0.4, -0.6], [-0.5, -0.4], [0.2, 0.7], [-0.2, -0.8]];
  for (let i = 0; i < count; i += 1) {
    const off = offs[i];
    const point = toWorld(yaw, x, z, off[0], off[1]);
    figs.push({
      role: "stand", x: point.x, z: point.z, state: "stand", phase: figs.length,
      yaw: yawFromDir(x - point.x, z - point.z)
    });
  }
  blocks.push({ x, z, yaw, hx: 1.1, hz: 1.0 });
}

function buildFigs() {
  const figs = [];
  const blocks = [];
  const lanes = [[13, 2, 1], [14, 2, -1], [10, 1, 1], [11, 1, -1], [16, 2, 1], [17, 2, 1]];
  let n = 0;
  for (const [index, count, side] of lanes) {
    const seg = SEGMENTS[index];
    const end = index === 16 ? 18 : seg.len * 0.75;
    const lateral = side * (seg.divided ? 7.2 : seg.half - 0.7);
    for (let i = 0; i < count; i += 1) {
      const start = Math.min(seg.len * (0.18 + i * 0.14), end - 3);
      const from = onRoad(index, start, lateral);
      const goal = onRoad(index, end - i, lateral);
      figs.push({
        role: "walk", x: from.x, z: from.z, yaw: from.yaw,
        gx: goal.x, gz: goal.z, speed: 1.1 + (n % 4) * 0.1,
        state: "wait", phase: n
      });
      n += 1;
    }
  }
  const avenue = SEGMENTS[13];
  const plaza = JUNCTIONS[0];
  addCluster(figs, blocks, plaza.x + avenue.rx * 6, plaza.z + avenue.rz * 6, avenue.yaw, 4);
  const besideY = onRoad(16, 6, 7.2);
  addCluster(figs, blocks, besideY.x, besideY.z, besideY.yaw, 4);
  const meet = JUNCTIONS[1];
  const asm = SEGMENTS[18];
  addCluster(figs, blocks, meet.x - asm.ux * 6, meet.z - asm.uz * 6, asm.yaw, 4);
  const roadA = SEGMENTS[6];
  const groupA = onRoad(6, roadA.len * 0.3, -(roadA.half - 0.8));
  addCluster(figs, blocks, groupA.x, groupA.z, groupA.yaw, 4);
  const roadB = SEGMENTS[9];
  const groupB = onRoad(9, roadB.len * 0.45, roadB.half - 0.8);
  addCluster(figs, blocks, groupB.x, groupB.z, groupB.yaw, 4);
  for (const spot of [[-6, 4, 6], [0, 4, 5], [6, 4, 5]]) {
    const grass = toWorld(PARK.yaw, PARK.x, PARK.z, spot[0], spot[1]);
    addCluster(figs, blocks, grass.x, grass.z, PARK.yaw, spot[2]);
  }
  for (let i = 0; i < 6; i += 1) {
    figs.push({ role: "crowd", x: 0, z: 0, yaw: 0, state: "hidden", speed: 5, phase: i, run: 0, ux: 1, uz: 0 });
  }
  figs.push({ role: "elder", x: 0, z: 0, yaw: 0, state: "hidden", speed: 1, phase: 0, stuck: 0, mode: "wait" });
  return { figs, blocks };
}

function stepToward(fig, tx, tz, speed, dt, isWalkable) {
  const dx = tx - fig.x;
  const dz = tz - fig.z;
  const dist = Math.hypot(dx, dz) || 1;
  const step = Math.min(speed * dt, dist);
  const nx = fig.x + (dx / dist) * step;
  const nz = fig.z + (dz / dist) * step;
  const free = !isWalkable;
  if (free || isWalkable(nx, nz)) { fig.x = nx; fig.z = nz; fig.stuck = 0; }
  else if (isWalkable(nx, fig.z)) { fig.x = nx; fig.stuck = 0; }
  else if (isWalkable(fig.x, nz)) { fig.z = nz; fig.stuck = 0; }
  else { fig.stuck = (fig.stuck || 0) + dt; return false; }
  fig.yaw = yawFromDir(dx, dz);
  return true;
}

export function createStreetPeople(scene, trackGeometry, trackMaterial) {
  const { figs, blocks } = buildFigs();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const mat = new THREE.MeshLambertMaterial();
  trackMaterial(mat);
  const geos = {
    body: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
    head: new THREE.BoxGeometry(1, 1, 1),
    leg: new THREE.BoxGeometry(1, 1, 1),
    cane: new THREE.CylinderGeometry(0.5, 0.5, 1, 6)
  };
  for (const geo of Object.values(geos)) trackGeometry(geo);
  const body = new THREE.InstancedMesh(geos.body, mat, COUNT);
  const head = new THREE.InstancedMesh(geos.head, mat.clone(), COUNT);
  const legL = new THREE.InstancedMesh(geos.leg, mat.clone(), COUNT);
  const legR = new THREE.InstancedMesh(geos.leg, mat.clone(), COUNT);
  const cane = new THREE.InstancedMesh(geos.cane, mat.clone(), COUNT);
  for (const mesh of [head, legL, legR, cane]) trackMaterial(mesh.material);
  figs.forEach((fig, index) => {
    const elder = fig.role === "elder";
    color.setHex(elder ? 0x9a9a9a : SKIN[index % SKIN.length]);
    head.setColorAt(index, color);
    color.setHex(SHIRT[index % SHIRT.length]);
    body.setColorAt(index, color);
    color.setHex(PANT[index % PANT.length]);
    legL.setColorAt(index, color);
    legR.setColorAt(index, color);
    color.setHex(0x2a2a2a);
    cane.setColorAt(index, color);
  });
  for (const mesh of [body, head, legL, legR, cane]) {
    scene.add(mesh);
    mesh.instanceColor.needsUpdate = true;
  }

  function put(mesh, index, x, y, z, yaw, rx, sx, sy, sz) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx || 0, yaw, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
  }

  function paint() {
    figs.forEach((fig, index) => {
      const hidden = fig.state === "hidden";
      const elder = fig.role === "elder";
      const moving = fig.state === "walk" || fig.state === "run" || fig.mode === "follow" || fig.mode === "leave";
      const bob = !reduced && moving ? Math.sin(fig.phase) * (fig.state === "run" ? 0.06 : 0.04) : 0;
      const swing = !reduced && moving ? Math.sin(fig.phase) * (fig.state === "run" ? 0.8 : 0.45) : 0;
      const s = hidden ? 0 : 1;
      const bodyY = elder ? 0.9 : 1.0;
      const side = toWorld(fig.yaw, fig.x, fig.z, 0.12, 0);
      const other = toWorld(fig.yaw, fig.x, fig.z, -0.12, 0);
      put(body, index, fig.x, bodyY + bob, fig.z, fig.yaw, elder ? 0.15 : 0, 0.5 * s, (elder ? 0.75 : 0.9) * s, 0.5 * s);
      put(head, index, fig.x, (elder ? 1.42 : 1.58) + bob, fig.z, fig.yaw, 0, 0.28 * s, 0.28 * s, 0.28 * s);
      put(legL, index, side.x, 0.28 + bob, side.z, fig.yaw, swing, 0.12 * s, 0.55 * s, 0.12 * s);
      put(legR, index, other.x, 0.28 + bob, other.z, fig.yaw, -swing, 0.12 * s, 0.55 * s, 0.12 * s);
      const caneSide = toWorld(fig.yaw, fig.x, fig.z, 0.28, 0);
      put(cane, index, caneSide.x, 0.45, caneSide.z, fig.yaw, 0.25, elder && !hidden ? 0.06 : 0, elder && !hidden ? 0.9 : 0, elder && !hidden ? 0.06 : 0);
    });
    for (const mesh of [body, head, legL, legR, cane]) mesh.instanceMatrix.needsUpdate = true;
  }

  function elderFig() {
    return figs.find((fig) => fig.role === "elder");
  }

  paint();

  return {
    blocks,
    update(dt, camera, state) {
      const mode = state && state.mode ? state.mode : "wait";
      const canWalk = state ? state.isWalkable : null;
      for (const fig of figs) {
        if (fig.role === "walk" && fig.state === "wait" && Math.hypot(camera.position.x - fig.x, camera.position.z - fig.z) < 40) fig.state = "walk";
        if (fig.role === "walk" && fig.state === "walk") {
          if (Math.hypot(fig.gx - fig.x, fig.gz - fig.z) < 0.4) fig.state = "stand";
          else stepToward(fig, fig.gx, fig.gz, fig.speed, dt, null);
        }
        if (fig.role === "crowd" && fig.state === "run") {
          fig.x += fig.ux * fig.speed * dt;
          fig.z += fig.uz * fig.speed * dt;
          fig.run += fig.speed * dt;
          if (fig.run >= 25) fig.state = "hidden";
        }
        if (fig.state === "walk" || fig.state === "run" || fig.mode === "follow" || fig.mode === "leave") {
          fig.phase += dt * (fig.state === "run" ? 14 : 8);
        }
      }
      const elder = elderFig();
      if (elder && elder.state !== "hidden") {
        elder.mode = mode;
        if (mode === "follow") {
          const dir = new THREE.Vector3();
          camera.getWorldDirection(dir);
          const gap = Math.hypot(camera.position.x - elder.x, camera.position.z - elder.z);
          const moved = stepToward(elder, camera.position.x - dir.x * 2.5, camera.position.z - dir.z * 2.5, gap > 10 ? 2.6 : 1.6, dt, canWalk);
          if (!moved && elder.stuck > 2 && canWalk) {
            for (const back of [2.5, 3.5, 4.5, 6]) {
              const sx = camera.position.x - dir.x * back;
              const sz = camera.position.z - dir.z * back;
              if (!canWalk(sx, sz)) continue;
              elder.x = sx;
              elder.z = sz;
              elder.stuck = 0;
              break;
            }
          }
        } else if (mode === "leave") stepToward(elder, PARK.x, PARK.z, 1, dt, canWalk);
      }
      paint();
    },
    startCrowd(camera) {
      let best = null;
      for (const seg of SEGMENTS) {
        let along = (camera.position.x - seg.ax) * seg.ux + (camera.position.z - seg.az) * seg.uz;
        along = Math.max(0, Math.min(seg.len, along));
        const cx = seg.ax + seg.ux * along;
        const cz = seg.az + seg.uz * along;
        if (Math.hypot(camera.position.x - cx, camera.position.z - cz) <= 12 && (!best || seg.len > best.seg.len)) best = { seg, along };
      }
      if (!best) return false;
      const seg = best.seg;
      const cx = seg.ax + seg.ux * best.along;
      const cz = seg.az + seg.uz * best.along;
      const playerLat = (camera.position.x - cx) * seg.rx + (camera.position.z - cz) * seg.rz;
      let sign = playerLat >= 0 ? -1 : 1;
      const edge = Math.max(1, seg.half - 0.5);
      if (Math.abs(playerLat + sign * 2.5) > edge) sign *= -1;
      let i = 0;
      for (const fig of figs) {
        if (fig.role !== "crowd") continue;
        const lateral = Math.max(-edge, Math.min(edge, playerLat + sign * (2.5 + i * 0.35)));
        const point = toWorld(seg.yaw, seg.ax + seg.ux * Math.max(1, best.along - 12 - i * 0.6), seg.az + seg.uz * Math.max(1, best.along - 12 - i * 0.6), 0, lateral);
        Object.assign(fig, { x: point.x, z: point.z, yaw: seg.yaw, ux: seg.ux, uz: seg.uz, run: 0, state: "run" });
        i += 1;
      }
      return true;
    },
    crowdBusy() { return figs.some((fig) => fig.role === "crowd" && fig.state === "run"); },
    setElder(x, z, yaw) {
      const elder = elderFig();
      elder.x = x; elder.z = z; elder.yaw = yaw; elder.state = "stand"; elder.mode = "wait";
    },
    elderPos() {
      const elder = elderFig();
      return { x: elder.x, z: elder.z, yaw: elder.yaw };
    }
  };
}
