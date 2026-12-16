import * as THREE from "three";
import { START_LOOK_AT, START_POSITION, inRect, isInsideAssemblyZone, isWalkable } from "./streetLayout.js";
import { addStreetLights } from "./streetLighting.js";
import { addRoads } from "./streetRoads.js";
import { addBuildings } from "./streetBuildings.js";
import { addProps } from "./streetProps.js";
import { addQuake, createBlink } from "./streetQuake.js";
import { addDamage } from "./streetDamage.js";
import { createStreetPeople } from "./streetPeople.js";
import { createStreetEvents } from "./streetEvents.js";

function createSpawner(scene, trackGeometry, trackMaterial) {
  const box = new THREE.BoxGeometry(1, 1, 1);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
  const cone = new THREE.ConeGeometry(0.5, 1, 8);
  trackGeometry(box);
  trackGeometry(cyl);
  trackGeometry(cone);
  const geos = { box, cyl, cone };
  const dummy = new THREE.Object3D();
  const buckets = new Map();
  const blinks = [];
  const blinkMat = new THREE.MeshBasicMaterial({ color: 0xff8a00 });
  trackMaterial(blinkMat);
  let meshCount = 0;

  function material(color, basic) {
    const mat = basic
      ? new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 })
      : new THREE.MeshLambertMaterial({ color });
    trackMaterial(mat);
    return mat;
  }

  function add(shape, color, x, y, z, yaw, sx, sy, sz, rx, basic) {
    const key = (basic ? "basic:" : "lambert:") + shape + ":" + color;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push({ x, y, z, yaw: yaw || 0, sx, sy, sz, rx: rx || 0, basic: Boolean(basic) });
  }

  function hazard(x, z, yaw) {
    add("box", 0xd0d4d8, x, 0.55, z, yaw, 4.2, 0.7, 1.7);
    add("box", 0x1c242c, x, 1.15, z, yaw, 2.0, 0.55, 1.45);
    add("box", 0xe7f2f8, x, 1.22, z, yaw, 0.85, 0.03, 0.05);
    add("box", 0xe7f2f8, x, 1.22, z, yaw + 0.5, 0.45, 0.03, 0.04);
    const c = Math.cos(yaw);
    const s = Math.sin(yaw);
    for (const lx of [1.65, -1.65]) {
      for (const side of [0.78, -0.78]) {
        const light = new THREE.Mesh(box, blinkMat);
        light.position.set(x + lx * c + side * s, 0.92, z - lx * s + side * c);
        light.scale.set(0.22, 0.14, 0.16);
        scene.add(light);
        blinks.push(light);
        meshCount += 1;
      }
    }
  }

  function build() {
    for (const [key, items] of buckets) {
      if (items.length === 0) continue;
      const basic = key.startsWith("basic:");
      const body = basic ? key.slice(6) : key.slice(8);
      const shape = body.slice(0, body.indexOf(":"));
      const color = Number(body.slice(body.indexOf(":") + 1));
      const mesh = new THREE.InstancedMesh(geos[shape], material(color, basic), items.length);
      items.forEach((item, index) => {
        dummy.position.set(item.x, item.y, item.z);
        dummy.rotation.set(item.rx, item.yaw, 0);
        dummy.scale.set(item.sx, item.sy, item.sz);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      scene.add(mesh);
      meshCount += 1;
    }
    return meshCount;
  }

  return { add, hazard, build, update: createBlink(blinks) };
}

export function createStreetScene(context) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9cc3e8);
  scene.fog = new THREE.Fog(0xc9d8e6, 90, 260);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 320);
  camera.position.set(START_POSITION.x, START_POSITION.y, START_POSITION.z);
  camera.lookAt(START_LOOK_AT.x, START_LOOK_AT.y, START_LOOK_AT.z);

  const geometries = new Set();
  const materials = new Set();
  const lights = addStreetLights(scene);
  const spawn = createSpawner(scene, (geo) => geometries.add(geo), (mat) => materials.add(mat));
  addRoads(spawn);
  addBuildings(spawn);
  addProps(spawn);
  addQuake(spawn);
  addDamage(spawn);
  spawn.build();

  let fired = false;
  const people = createStreetPeople(scene, (geo) => geometries.add(geo), (mat) => materials.add(mat));
  const events = createStreetEvents(camera, context, people);
  let prevShake = { x: 0, z: 0 };

  function update(dt) {
    camera.position.x -= prevShake.x;
    camera.position.z -= prevShake.z;
    prevShake = { x: 0, z: 0 };
    spawn.update(dt);
    events.update(dt);
    people.update(dt, camera, events.peopleState());
    const offset = events.shakeOffset();
    camera.position.x += offset.x;
    camera.position.z += offset.z;
    prevShake = offset;
    if (events.isCrouching()) camera.position.y = 1.0;
    if (fired) return;
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) return;
    if (!isInsideAssemblyZone(camera.position.x, camera.position.z)) return;
    fired = true;
    if (typeof context.onAssemblyReached === "function") context.onAssemblyReached();
  }

  function dispose() {
    events.dispose();
    for (const light of lights) scene.remove(light);
    scene.traverse((obj) => {
      if (obj.isInstancedMesh || obj.isMesh) {
        if (obj.geometry && !geometries.has(obj.geometry)) obj.geometry.dispose();
        if (obj.material && !materials.has(obj.material)) obj.material.dispose();
      }
    });
    for (const geo of geometries) geo.dispose();
    for (const mat of materials) mat.dispose();
    scene.clear();
    scene.fog = null;
  }

  function walkable(x, z) {
    if (events.blocksWalking()) return false;
    if (!isWalkable(x, z)) return false;
    for (const block of people.blocks) {
      if (inRect(x, z, block.x, block.z, block.yaw, block.hx, block.hz)) return false;
    }
    return true;
  }

  return {
    scene,
    camera,
    update,
    dispose,
    isWalkable: walkable,
    getEventResults: () => events.getResults()
  };
}
