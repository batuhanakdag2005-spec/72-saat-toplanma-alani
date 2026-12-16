import * as THREE from "three";

const EYE_HEIGHT = 1.6;
const CROUCH_EYE = 1.0;
const HEAD_HEIGHT = 1.65;
const CAMERA_UP = 1.0;
const BACK = 3.5;
const SHOULDER = 0.45;
const MIN_DIST = 1;
const euler = new THREE.Euler(0, 0, 0, "YXZ");
const right = new THREE.Vector3();

export function moveStreetBody(body, camera, dt, forward, rightInput, speed, isWalkable) {
  euler.setFromQuaternion(camera.quaternion, "YXZ");
  body.yaw = euler.y;
  body.pitch = euler.x;
  if (forward === 0 && rightInput === 0) {
    body.moving = false;
    return;
  }
  const len = Math.hypot(forward, rightInput);
  const step = speed * dt;
  const f = forward / len;
  const r = rightInput / len;
  right.set(1, 0, 0).applyQuaternion(camera.quaternion);
  const oldX = body.x;
  const oldZ = body.z;
  body.x += (right.z * f + right.x * r) * step;
  body.z += (-right.x * f + right.z * r) * step;
  if (typeof isWalkable === "function" && !isWalkable(body.x, body.z)) {
    if (isWalkable(body.x, oldZ)) body.z = oldZ;
    else if (isWalkable(oldX, body.z)) body.x = oldX;
    else {
      body.x = oldX;
      body.z = oldZ;
    }
  }
  body.moving = Math.hypot(body.x - oldX, body.z - oldZ) > 0.0001;
  if (!body.moving) body.sprinting = false;
}

function freeDistance(px, pz, dx, dz, full, isWalkable) {
  let allowed = MIN_DIST;
  for (let dist = full; dist >= MIN_DIST - 0.001; dist -= 0.4) {
    const t = dist / full;
    if (isWalkable(px + dx * t, pz + dz * t)) {
      allowed = dist;
      break;
    }
  }
  return allowed;
}

export function placeFollowCamera(camera, player, dt, mode, crouch, shake, isWalkable, distanceState) {
  const eye = crouch ? CROUCH_EYE : EYE_HEIGHT;
  euler.set(player.pitch, player.yaw, 0);
  camera.quaternion.setFromEuler(euler);
  if (mode === "first") {
    camera.position.set(player.x, eye, player.z);
  } else {
    const backX = Math.sin(player.yaw);
    const backZ = Math.cos(player.yaw);
    const sideX = Math.cos(player.yaw);
    const sideZ = -Math.sin(player.yaw);
    const dx = backX * BACK + sideX * SHOULDER;
    const dz = backZ * BACK + sideZ * SHOULDER;
    const full = Math.hypot(dx, dz) || 1;
    const allowed = freeDistance(player.x, player.z, dx, dz, full, isWalkable);
    const blend = dt > 0 ? 1 - Math.exp(-dt * 8) : 1;
    distanceState.value += (allowed - distanceState.value) * blend;
    const t = distanceState.value / full;
    const head = crouch ? CROUCH_EYE : HEAD_HEIGHT;
    camera.position.set(player.x + dx * t, head + CAMERA_UP, player.z + dz * t);
  }
  camera.position.x += shake.x;
  camera.position.z += shake.z;
}
