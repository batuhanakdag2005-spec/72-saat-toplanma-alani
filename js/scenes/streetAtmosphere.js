import * as THREE from "three";
import { pick } from "../core/i18n.js?v=4";
import { SEGMENTS, FALLEN_TREES, TIP_TREES, SWAY_LAMPS, toWorld } from "./streetLayout.js?v=4";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PLASTER = {
  en: "There was a light tremor. Pieces fell from the building front.",
  tr: "Hafif bir sarsıntı oldu. Bina cephesinden parçalar düştü."
};
const LAMP_TEXT = {
  en: "A nearby pole leaned in the tremor! C: crouch, then pass on the open side.",
  tr: "Yakındaki direk sarsıntıyla eğildi! C: çömel, sonra açık taraftan geç."
};
const LAMP_OK = {
  en: "✓ You crouched. Now pass on the open side.",
  tr: "✓ Eğildin, şimdi açık taraftan geç."
};
const TREE_TEXT = {
  en: "The tree ahead of you fell sideways.",
  tr: "Önündeki ağaç yana devrildi."
};

function nearest(x, z) {
  let best = null;
  for (const seg of SEGMENTS) {
    let along = (x - seg.ax) * seg.ux + (z - seg.az) * seg.uz;
    along = Math.max(0, Math.min(seg.len, along));
    const cx = seg.ax + seg.ux * along;
    const cz = seg.az + seg.uz * along;
    const dist = Math.hypot(x - cx, z - cz);
    if (!best || dist < best.dist) best = { seg, along, cx, cz, dist };
  }
  return best;
}

export function createStreetAtmosphere(scene, context) {
  const mats = [];
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
  const cone = new THREE.ConeGeometry(0.5, 1, 6);
  const groups = [];
  let shakeLeft = 0;
  let shakeAmp = 0;
  let shake = { x: 0, z: 0 };
  let msgHold = 0;
  let lampLeft = 0;
  let lampHeld = 0;
  let lampCrouch = false;
  let lampPraised = false;
  let plasterArmed = false;
  let plasterOn = false;
  const bits = [];

  function color(hex) {
    const mat = new THREE.MeshLambertMaterial({ color: hex });
    mats.push(mat);
    return mat;
  }

  function treeGroup(spot, tilt) {
    const group = new THREE.Group();
    group.position.set(spot.x, 0.2, spot.z);
    group.rotation.order = "YXZ";
    group.rotation.y = spot.yaw;
    group.rotation.z = tilt;
    const trunk = new THREE.Mesh(cyl, color(0x6b4a32));
    trunk.position.y = 1.5;
    trunk.scale.set(0.26, 3, 0.26);
    const crown = new THREE.Mesh(cone, color(0x2f6b3a));
    crown.position.y = 3.2;
    crown.scale.set(1.3, 1.5, 1.3);
    group.add(trunk, crown);
    scene.add(group);
    groups.push(group);
    return group;
  }

  function lampGroup(spot) {
    const group = new THREE.Group();
    group.position.set(spot.x, 0, spot.z);
    group.rotation.order = "YXZ";
    group.rotation.y = spot.yaw;
    const pole = new THREE.Mesh(cyl, color(0x5c5c5c));
    pole.position.y = 2.1;
    pole.scale.set(0.14, 4.2, 0.14);
    const head = new THREE.Mesh(box, color(0x3a3a3a));
    head.position.y = 4.3;
    head.scale.set(0.7, 0.14, 0.28);
    group.add(pole, head);
    scene.add(group);
    groups.push(group);
    return group;
  }

  for (const spot of FALLEN_TREES) treeGroup(spot, Math.PI / 2);
  const lamps = SWAY_LAMPS.map((spot) => ({ spot, group: lampGroup(spot), age: -1, final: -spot.side * 0.31 }));
  const falls = TIP_TREES.map((spot) => ({ spot, group: treeGroup(spot, reduced ? Math.PI / 2 : 0.35), age: -1 }));
  if (reduced) {
    for (const lamp of lamps) lamp.group.rotation.x = lamp.final;
  }

  function speak(text) {
    context.showMessage(text);
    msgHold = 3;
  }

  function onLampKey(event) {
    if (event.code !== "KeyC" || event.repeat || lampLeft <= 0) return;
    lampCrouch = event.type === "keydown";
  }

  function clearLampCrouch() {
    lampCrouch = false;
  }

  window.addEventListener("keydown", onLampKey);
  window.addEventListener("keyup", onLampKey);
  window.addEventListener("blur", clearLampCrouch);

  function canSpeak(blocked) {
    return msgHold <= 0 && !blocked;
  }

  function rumble(seconds, amp) {
    if (reduced) return;
    shakeLeft = seconds;
    shakeAmp = amp;
  }

  function dropBits(x, z) {
    const near = nearest(x, z);
    if (!near) return;
    const lat = (x - near.cx) * near.seg.rx + (z - near.cz) * near.seg.rz;
    const side = lat >= 0 ? 1 : -1;
    const edge = side * (near.seg.half - 0.25);
    const base = toWorld(near.seg.yaw, near.cx, near.cz, 0, edge);
    const offs = [[0, 0], [0.45, 0.15], [-0.4, 0.2], [0.2, -0.35], [-0.3, -0.15]];
    offs.forEach((off, index) => {
      const mesh = new THREE.Mesh(box, color(index % 2 ? 0xd8d2c8 : 0xb7b1a4));
      const at = toWorld(near.seg.yaw, base.x, base.z, off[0], off[1] * 0.2);
      mesh.position.set(at.x, reduced ? 0.12 : 5.2 + index * 0.12, at.z);
      mesh.scale.set(0.28, 0.14, 0.22);
      mesh.rotation.y = near.seg.yaw;
      scene.add(mesh);
      groups.push(mesh);
      bits.push({ mesh, vy: 0, ground: 0.1 + index * 0.02 });
    });
  }

  return {
    update(dt, info) {
      if (msgHold > 0) msgHold -= dt;
      if (lampLeft > 0) {
        lampLeft -= dt;
        if (lampCrouch) lampHeld += dt;
        if (!lampPraised && lampHeld >= 0.5) {
          lampPraised = true;
          speak(pick(LAMP_OK));
        }
        if (lampLeft <= 0) {
          lampLeft = 0;
          lampCrouch = false;
        }
      }
      if (shakeLeft > 0) {
        shakeLeft -= dt;
        const amp = shakeAmp * Math.max(shakeLeft, 0);
        shake = { x: Math.sin(shakeLeft * 46) * amp, z: Math.cos(shakeLeft * 37) * amp };
      } else shake = { x: 0, z: 0 };
      if (!plasterOn && info.walked >= 28) plasterArmed = true;
      if (plasterArmed && !plasterOn && canSpeak(info.blocked)) {
        plasterOn = true;
        dropBits(info.x, info.z);
        rumble(1.4, 0.018);
        speak(pick(PLASTER));
      }
      if (!reduced) {
        for (const bit of bits) {
          if (bit.mesh.position.y <= bit.ground) continue;
          bit.vy -= 9.8 * dt;
          bit.mesh.position.y += bit.vy * dt;
          if (bit.mesh.position.y < bit.ground) bit.mesh.position.y = bit.ground;
        }
      }
      for (const lamp of lamps) {
        const dist = Math.hypot(info.x - lamp.spot.x, info.z - lamp.spot.z);
        if (lamp.age < 0 && dist < 18) lamp.armed = true;
        if (lamp.armed && lamp.age < 0 && canSpeak(info.blocked)) {
          lamp.age = reduced ? 1.2 : 0;
          if (reduced) lamp.group.rotation.x = lamp.final;
          lampLeft = 3;
          lampHeld = 0;
          lampCrouch = false;
          lampPraised = false;
          speak(pick(LAMP_TEXT));
        }
        if (lamp.age >= 0 && lamp.age < 1.2) {
          lamp.age += dt;
          const t = Math.min(lamp.age / 1.2, 1);
          const wobble = Math.sin(t * 14) * (1 - t) * 0.12;
          lamp.group.rotation.x = lamp.final * t * t + wobble;
        }
      }
      for (const fall of falls) {
        const dist = Math.hypot(info.x - fall.spot.x, info.z - fall.spot.z);
        if (fall.age < 0 && dist < 20) fall.armed = true;
        if (fall.armed && fall.age < 0 && canSpeak(info.blocked)) {
          fall.age = reduced ? 1.2 : 0;
          if (reduced) fall.group.rotation.z = Math.PI / 2;
          speak(pick(TREE_TEXT));
        }
        if (!reduced && fall.age >= 0 && fall.age < 1.2) {
          fall.age += dt;
          const t = Math.min(fall.age / 1.2, 1);
          fall.group.rotation.z = 0.35 + (Math.PI / 2 - 0.35) * t * t;
          if (t >= 1) rumble(0.25, 0.02);
        }
      }
    },
    shakeOffset() {
      return shake;
    },
    isCrouching() {
      return lampLeft > 0 && lampCrouch;
    },
    dispose() {
      window.removeEventListener("keydown", onLampKey);
      window.removeEventListener("keyup", onLampKey);
      window.removeEventListener("blur", clearLampCrouch);
      for (const group of groups) scene.remove(group);
      box.dispose();
      cyl.dispose();
      cone.dispose();
      for (const mat of mats) mat.dispose();
    }
  };
}
