import * as THREE from "three";
import { toWorld } from "./streetPaths.js?v=4";

const COUNT = 53;
const SKIN = [0xc68642, 0x8d5524, 0xe0ac69, 0x6b3a2a, 0xa86b45];
const SHIRT = [0x3d5a80, 0x6b705c, 0x9a8c98, 0xb5838d, 0x4a5759];
const PANT = [0x2b2d42, 0x3d405b, 0x5c4d3c];
const HAIR = [0x2a241c, 0x4a3728, 0x1c1c1c, 0xc4a574, 0x6b3a2a, 0x3a2a22];
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mesh(geo, mat, count, trackMaterial) {
  const item = new THREE.InstancedMesh(geo, mat.clone(), count);
  trackMaterial(item.material);
  return item;
}

export function createPeoplePainter(scene, trackGeometry, trackMaterial) {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const lambert = new THREE.MeshLambertMaterial();
  trackMaterial(lambert);
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  trackGeometry(box);
  trackGeometry(cyl);
  const body = mesh(cyl, lambert, COUNT, trackMaterial);
  const head = mesh(box, lambert, COUNT, trackMaterial);
  const legL = mesh(box, lambert, COUNT, trackMaterial);
  const legR = mesh(box, lambert, COUNT, trackMaterial);
  const cane = mesh(cyl, lambert, COUNT, trackMaterial);
  const shoulder = mesh(box, lambert, COUNT, trackMaterial);
  const neck = mesh(cyl, lambert, COUNT, trackMaterial);
  const hair = mesh(box, lambert, COUNT, trackMaterial);
  const arms = mesh(box, lambert, COUNT * 2, trackMaterial);
  const eyes = mesh(box, lambert, COUNT * 2, trackMaterial);
  const mouth = mesh(box, lambert, COUNT, trackMaterial);
  const shoes = mesh(box, lambert, COUNT * 2, trackMaterial);
  const parts = [body, head, legL, legR, cane, shoulder, neck, hair, arms, eyes, mouth, shoes];

  for (let index = 0; index < COUNT; index += 1) {
    const elder = index === COUNT - 1;
    color.setHex(elder ? 0xd8d2c8 : SKIN[index % SKIN.length]);
    head.setColorAt(index, color);
    neck.setColorAt(index, color);
    color.setHex(SHIRT[index % SHIRT.length]);
    body.setColorAt(index, color);
    shoulder.setColorAt(index, color);
    arms.setColorAt(index * 2, color);
    arms.setColorAt(index * 2 + 1, color);
    color.setHex(PANT[index % PANT.length]);
    legL.setColorAt(index, color);
    legR.setColorAt(index, color);
    color.setHex(elder ? 0xf4f4f4 : HAIR[index % HAIR.length]);
    hair.setColorAt(index, color);
    color.setHex(0x1a1a1a);
    eyes.setColorAt(index * 2, color);
    eyes.setColorAt(index * 2 + 1, color);
    mouth.setColorAt(index, color);
    color.setHex(0x2a2a2a);
    cane.setColorAt(index, color);
    shoes.setColorAt(index * 2, color);
    shoes.setColorAt(index * 2 + 1, color);
  }
  for (const item of parts) {
    scene.add(item);
    if (item.instanceColor) item.instanceColor.needsUpdate = true;
  }

  function put(item, index, x, y, z, yaw, rx, sx, sy, sz) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx || 0, yaw, 0);
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();
    item.setMatrixAt(index, dummy.matrix);
  }

  function paint(figs) {
    figs.forEach((fig, index) => {
      const hidden = fig.state === "hidden";
      const elder = fig.role === "elder";
      const moving = fig.state === "walk" || fig.state === "run" || fig.mode === "follow" || fig.mode === "leave";
      const bob = !reduced && moving ? Math.sin(fig.phase) * (fig.state === "run" ? 0.05 : 0.03) : 0;
      const legSwing = !reduced && moving ? Math.sin(fig.phase) * (fig.state === "run" ? 0.9 : 0.5) : 0;
      const s = hidden ? 0 : 1;
      const showHair = s > 0 && (elder || index % 7 !== 0);
      const legH = elder ? 0.7 : 0.82;
      const bodyH = elder ? 0.58 : 0.5;
      const bodyW = elder ? 0.56 : 0.44;
      const tilt = elder ? 0.2 : 0;
      const footY = 0.04 + bob;
      const legY = footY + legH * 0.5;
      const bodyY = footY + legH + bodyH * 0.5;
      const shoulderY = bodyY + bodyH * 0.45;
      const headY = shoulderY + (elder ? 0.12 : 0.18);
      const left = toWorld(fig.yaw, fig.x, fig.z, 0, -0.1);
      const right = toWorld(fig.yaw, fig.x, fig.z, 0, 0.1);
      put(body, index, fig.x, bodyY, fig.z, fig.yaw, tilt, bodyW * s, bodyH * s, (elder ? 0.34 : 0.28) * s);
      put(shoulder, index, fig.x, shoulderY, fig.z, fig.yaw, tilt, (elder ? 0.52 : 0.46) * s, 0.08 * s, 0.16 * s);
      put(neck, index, fig.x, shoulderY + 0.06, fig.z, fig.yaw, tilt, 0.1 * s, 0.08 * s, 0.1 * s);
      put(head, index, fig.x, headY, fig.z, fig.yaw, elder ? 0.35 : 0, 0.2 * s, 0.22 * s, 0.2 * s);
      put(hair, index, fig.x, headY + 0.12, fig.z, fig.yaw, elder ? 0.35 : 0, showHair ? 0.22 : 0, showHair ? 0.08 : 0, showHair ? 0.2 : 0);
      put(legL, index, left.x, legY, left.z, fig.yaw, legSwing, 0.1 * s, legH * s, 0.1 * s);
      put(legR, index, right.x, legY, right.z, fig.yaw, -legSwing, 0.1 * s, legH * s, 0.1 * s);
      const shoeL = toWorld(fig.yaw, left.x, left.z, 0.04, 0);
      const shoeR = toWorld(fig.yaw, right.x, right.z, 0.04, 0);
      put(shoes, index * 2, shoeL.x, footY, shoeL.z, fig.yaw, 0, 0.16 * s, 0.06 * s, 0.1 * s);
      put(shoes, index * 2 + 1, shoeR.x, footY, shoeR.z, fig.yaw, 0, 0.16 * s, 0.06 * s, 0.1 * s);
      const armL = toWorld(fig.yaw, fig.x, fig.z, 0, -0.24);
      const armR = toWorld(fig.yaw, fig.x, fig.z, 0, 0.24);
      const armRx = -legSwing * (fig.state === "run" ? 1.15 : 1);
      put(arms, index * 2, armL.x, shoulderY - 0.16, armL.z, fig.yaw, armRx, 0.06 * s, 0.38 * s, 0.06 * s);
      put(arms, index * 2 + 1, armR.x, shoulderY - 0.16, armR.z, fig.yaw, elder ? 0.7 : -armRx, 0.06 * s, 0.38 * s, 0.06 * s);
      const eyeY = headY + 0.02;
      const eyeL = toWorld(fig.yaw, fig.x, fig.z, 0.11, -0.045);
      const eyeR = toWorld(fig.yaw, fig.x, fig.z, 0.11, 0.045);
      const lip = toWorld(fig.yaw, fig.x, fig.z, 0.11, 0);
      put(eyes, index * 2, eyeL.x, eyeY, eyeL.z, fig.yaw, elder ? 0.35 : 0, 0.035 * s, 0.03 * s, 0.02 * s);
      put(eyes, index * 2 + 1, eyeR.x, eyeY, eyeR.z, fig.yaw, elder ? 0.35 : 0, 0.035 * s, 0.03 * s, 0.02 * s);
      put(mouth, index, lip.x, headY - 0.05, lip.z, fig.yaw, elder ? 0.35 : 0, 0.06 * s, 0.015 * s, 0.02 * s);
      const caneSide = toWorld(fig.yaw, fig.x, fig.z, 0.08, 0.26);
      put(cane, index, caneSide.x, 0.48, caneSide.z, fig.yaw, 0.35, elder && !hidden ? 0.05 : 0, elder && !hidden ? 0.9 : 0, elder && !hidden ? 0.05 : 0);
    });
    for (const item of parts) item.instanceMatrix.needsUpdate = true;
  }

  return { paint };
}
