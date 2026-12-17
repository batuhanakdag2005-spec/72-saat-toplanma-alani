import * as THREE from "three";
import { START_LOOK_AT, START_POSITION, inRect, isInsideAssemblyZone, isWalkable } from "./streetLayout.js?v=4";
import { addStreetLights } from "./streetLighting.js?v=4";
import { addRoads } from "./streetRoads.js?v=4";
import { addBuildings } from "./streetBuildings.js?v=4";
import { addProps } from "./streetProps.js?v=4";
import { addQuake, createBlink } from "./streetQuake.js?v=4";
import { addDamage } from "./streetDamage.js?v=4";
import { createStreetPeople } from "./streetPeople.js?v=4";
import { createStreetEvents } from "./streetEvents.js?v=5";
import { createStreetAtmosphere } from "./streetAtmosphere.js?v=4";
import { createStreetPlayer } from "./streetPlayer.js?v=4";
import { placeFollowCamera } from "../core/followCamera.js?v=4";
import { createMinimap } from "../ui/minimap.js?v=4";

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
  const lighting = addStreetLights(scene);
  scene.background = lighting.skyColor.clone();
  scene.fog = new THREE.Fog(lighting.fogColor, 90, 260);

  const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 320);
  camera.position.set(START_POSITION.x, START_POSITION.y, START_POSITION.z);
  camera.lookAt(START_LOOK_AT.x, START_LOOK_AT.y, START_LOOK_AT.z);

  const geometries = new Set();
  const materials = new Set();
  const spawn = createSpawner(scene, (geo) => geometries.add(geo), (mat) => materials.add(mat));
  addRoads(spawn);
  addBuildings(spawn);
  addProps(spawn);
  addQuake(spawn);
  addDamage(spawn);
  spawn.build();

  let fired = false;
  let viewMode = "third";
  const avatar = createStreetPlayer(scene, START_POSITION.x, START_POSITION.z);
  const look = new THREE.Euler(0, 0, 0, "YXZ");
  look.setFromQuaternion(camera.quaternion, "YXZ");
  avatar.player.yaw = look.y;
  avatar.player.pitch = look.x;
  const people = createStreetPeople(scene, (geo) => geometries.add(geo), (mat) => materials.add(mat));
  const events = createStreetEvents(avatar.player, context, people);
  const atmosphere = createStreetAtmosphere(scene, context);
  const camDist = { value: 3.53 };
  const gameView = document.getElementById("game-view");
  const minimap = gameView ? createMinimap(gameView) : null;

  function onKeyV(event) {
    if (event.code !== "KeyV" || event.repeat) return;
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) return;
    viewMode = viewMode === "third" ? "first" : "third";
    avatar.setVisible(viewMode === "third");
  }
  window.addEventListener("keydown", onKeyV);

  function update(dt) {
    lighting.update(dt);
    if (scene.background && scene.background.isColor) scene.background.copy(lighting.skyColor);
    if (scene.fog) scene.fog.color.copy(lighting.fogColor);
    spawn.update(dt);
    events.update(dt);
    atmosphere.update(dt, {
      x: avatar.player.x,
      z: avatar.player.z,
      walked: events.getWalked(),
      blocked: events.atmosphereBlocked()
    });
    const crouch = events.isCrouching() || atmosphere.isCrouching();
    avatar.tick(dt, crouch);
    if (minimap) minimap.update(avatar.player);
    people.update(dt, avatar.player, events.peopleState());
    const quake = events.shakeOffset();
    const air = atmosphere.shakeOffset();
    placeFollowCamera(
      camera, avatar.player, dt, viewMode, crouch,
      { x: quake.x + air.x, z: quake.z + air.z },
      isWalkable, camDist
    );
    if (fired) return;
    if (typeof context.isPlayActive === "function" && !context.isPlayActive()) return;
    if (!isInsideAssemblyZone(avatar.player.x, avatar.player.z)) return;
    if (events.blocksAssembly()) return;
    if (typeof context.isPanelOpen === "function" && context.isPanelOpen()) return;
    fired = true;
    if (typeof context.onAssemblyReached === "function") context.onAssemblyReached();
  }

  avatar.tick(0, false);
  placeFollowCamera(camera, avatar.player, 0, viewMode, false, { x: 0, z: 0 }, isWalkable, camDist);

  function dispose() {
    if (minimap) minimap.dispose();
    window.removeEventListener("keydown", onKeyV);
    atmosphere.dispose();
    avatar.dispose();
    events.dispose();
    for (const light of lighting.lights) {
      scene.remove(light);
      light.dispose();
    }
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
    player: avatar.player,
    moveSpeed: (forward, shift) => avatar.moveSpeed(
      forward, shift, events.isCrouching() || atmosphere.isCrouching(), events.blocksWalking()
    ),
    getEventResults: () => events.getResults(),
    blocksAssembly: () => events.blocksAssembly() ||
      (typeof context.isPanelOpen === "function" && context.isPanelOpen())
  };
}
