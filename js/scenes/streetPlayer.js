import * as THREE from "three";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const WALK_SPEED = 3;
const SPRINT_SPEED = 5;

function addPart(parent, geo, color, x, y, z, sx, sy, sz, materials) {
  const mat = new THREE.MeshLambertMaterial({ color });
  materials.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  parent.add(mesh);
  return mesh;
}

export function createStreetPlayer(scene, x, z) {
  const materials = [];
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  const root = new THREE.Group();
  const legs = new THREE.Group();
  const torso = new THREE.Group();
  root.add(legs);
  root.add(torso);
  scene.add(root);

  const legL = addPart(legs, box, 0x243044, -0.1, 0.5, 0, 0.12, 0.82, 0.12, materials);
  const legR = addPart(legs, box, 0x243044, 0.1, 0.5, 0, 0.12, 0.82, 0.12, materials);
  addPart(legs, box, 0x2a2a2a, -0.1, 0.06, -0.03, 0.14, 0.08, 0.18, materials);
  addPart(legs, box, 0x2a2a2a, 0.1, 0.06, -0.03, 0.14, 0.08, 0.18, materials);
  torso.position.y = 0.92;
  addPart(torso, box, 0x1d4e89, 0, 0.28, 0, 0.46, 0.52, 0.28, materials);
  addPart(torso, box, 0x1d4e89, 0, 0.5, 0, 0.52, 0.1, 0.18, materials);
  addPart(torso, cyl, 0xe0ac69, 0, 0.58, 0, 0.1, 0.1, 0.1, materials);
  addPart(torso, box, 0xe0ac69, 0, 0.74, 0, 0.22, 0.24, 0.22, materials);
  addPart(torso, box, 0x1c1c1c, 0, 0.88, 0.02, 0.24, 0.1, 0.24, materials);
  addPart(torso, box, 0x1a1a1a, -0.05, 0.76, -0.1, 0.04, 0.035, 0.02, materials);
  addPart(torso, box, 0x1a1a1a, 0.05, 0.76, -0.1, 0.04, 0.035, 0.02, materials);
  addPart(torso, box, 0x1a1a1a, 0, 0.68, -0.1, 0.07, 0.02, 0.02, materials);
  const armL = addPart(torso, box, 0x1d4e89, -0.28, 0.28, 0, 0.08, 0.42, 0.08, materials);
  const armR = addPart(torso, box, 0x1d4e89, 0.28, 0.28, 0, 0.08, 0.42, 0.08, materials);
  addPart(torso, box, 0xc45c26, 0, 0.32, 0.18, 0.28, 0.32, 0.12, materials);

  const player = {
    x, z, yaw: 0, pitch: 0, moving: false, sprinting: false,
    getWorldDirection(out) {
      const cosP = Math.cos(this.pitch);
      out.set(-Math.sin(this.yaw) * cosP, Math.sin(this.pitch), -Math.cos(this.yaw) * cosP);
      return out;
    }
  };
  let stamina = 1;
  let regenWait = 0;
  let lockedOut = false;
  let phase = 0;

  function tick(dt, crouch) {
    if (player.sprinting) {
      regenWait = 0;
      stamina = Math.max(0, stamina - dt / 6);
      if (stamina <= 0) {
        stamina = 0;
        lockedOut = true;
      }
    } else {
      regenWait += dt;
      if (regenWait >= 1) stamina = Math.min(1, stamina + dt / 8);
      if (lockedOut && stamina >= 0.3) lockedOut = false;
    }
    const swing = !reduced && player.moving && !crouch;
    phase += swing ? dt * (player.sprinting ? 14 : 8) : 0;
    const angle = swing ? Math.sin(phase) * (player.sprinting ? 0.9 : 0.5) : 0;
    legL.rotation.x = angle;
    legR.rotation.x = -angle;
    armL.rotation.x = -angle;
    armR.rotation.x = angle;
    torso.rotation.x = crouch ? 0.65 : 0;
    torso.position.y = crouch ? 0.62 : 0.92;
    legs.scale.y = crouch ? 0.62 : 1;
    root.position.set(player.x, 0, player.z);
    root.rotation.y = player.yaw;
    root.visible = player.visible !== false;
  }

  return {
    player,
    stamina: () => stamina,
    moveSpeed(forward, shift, crouch, shaking) {
      const allowed = shift && forward > 0 && !crouch && !shaking && !lockedOut && stamina > 0;
      player.sprinting = allowed;
      return allowed ? SPRINT_SPEED : WALK_SPEED;
    },
    tick,
    setVisible(on) {
      player.visible = on;
      root.visible = on;
    },
    dispose() {
      scene.remove(root);
      box.dispose();
      cyl.dispose();
      for (const mat of materials) mat.dispose();
    }
  };
}
