import * as THREE from "three";
import {
  SEGMENTS,
  JUNCTIONS,
  PARK,
  toWorld,
  yawFromDir
} from "./streetPaths.js";
import { createPeoplePainter } from "./streetPeopleDraw.js";
import { isWalkable } from "./streetLayout.js";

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

function crowdLineClear(px, pz, fx, fz, rx, rz, sign, dist) {
  for (let i = 0; i < 6; i += 1) {
    const lateral = sign * (2.5 + i * 0.35);
    for (let ahead = dist - i * 0.6; ahead >= -12; ahead -= 1) {
      if (!isWalkable(px + fx * ahead + rx * lateral, pz + fz * ahead + rz * lateral)) return false;
    }
    if (!isWalkable(px + fx * -12 + rx * lateral, pz + fz * -12 + rz * lateral)) return false;
  }
  return true;
}

function stepToward(fig, tx, tz, speed, dt, canWalk) {
  const dx = tx - fig.x;
  const dz = tz - fig.z;
  const dist = Math.hypot(dx, dz) || 1;
  const step = Math.min(speed * dt, dist);
  const nx = fig.x + (dx / dist) * step;
  const nz = fig.z + (dz / dist) * step;
  const free = !canWalk;
  if (free || canWalk(nx, nz)) { fig.x = nx; fig.z = nz; fig.stuck = 0; }
  else if (canWalk(nx, fig.z)) { fig.x = nx; fig.stuck = 0; }
  else if (canWalk(fig.x, nz)) { fig.z = nz; fig.stuck = 0; }
  else { fig.stuck = (fig.stuck || 0) + dt; return false; }
  fig.yaw = yawFromDir(dx, dz);
  return true;
}

export function createStreetPeople(scene, trackGeometry, trackMaterial) {
  const { figs, blocks } = buildFigs();
  const painter = createPeoplePainter(scene, trackGeometry, trackMaterial);
  const look = new THREE.Vector3();
  let moveX = 0;
  let moveZ = 0;
  let seenX = null;
  let seenZ = null;

  function elderFig() {
    return figs.find((fig) => fig.role === "elder");
  }

  painter.paint(figs);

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
          fig.run += dt;
          const ahead = (fig.x - camera.position.x) * fig.fx + (fig.z - camera.position.z) * fig.fz;
          if (ahead <= -12 || fig.run >= 6) fig.state = "hidden";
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
        } else if (mode === "leave") stepToward(elder, PARK.x, PARK.z, 0.8, dt, canWalk);
      }
      if (seenX !== null) {
        const dx = camera.position.x - seenX;
        const dz = camera.position.z - seenZ;
        if (Math.hypot(dx, dz) > 0.02) { moveX = dx; moveZ = dz; }
      }
      seenX = camera.position.x;
      seenZ = camera.position.z;
      painter.paint(figs);
    },
    startCrowd(camera) {
      camera.getWorldDirection(look);
      let len = Math.hypot(look.x, look.z);
      let fx = look.x;
      let fz = look.z;
      if (len < 0.2) {
        len = Math.hypot(moveX, moveZ);
        fx = moveX;
        fz = moveZ;
      }
      if (len < 0.02) return false;
      fx /= len;
      fz /= len;
      const rx = -fz;
      const rz = fx;
      const px = camera.position.x;
      const pz = camera.position.z;
      let choice = null;
      for (const dist of [16, 14, 12, 10, 8]) {
        for (const sign of [1, -1]) {
          if (!crowdLineClear(px, pz, fx, fz, rx, rz, sign, dist)) continue;
          choice = { dist, sign };
          break;
        }
        if (choice) break;
      }
      if (!choice) {
        choice = { dist: 8, sign: 1 };
        console.info("Kalabalık yedek 8 m");
      }
      const yaw = yawFromDir(-fx, -fz);
      let i = 0;
      for (const fig of figs) {
        if (fig.role !== "crowd") continue;
        const ahead = choice.dist - i * 0.6;
        const lateral = choice.sign * (2.5 + i * 0.35);
        Object.assign(fig, {
          x: px + fx * ahead + rx * lateral,
          z: pz + fz * ahead + rz * lateral,
          yaw, ux: -fx, uz: -fz, fx, fz, run: 0, state: "run"
        });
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
