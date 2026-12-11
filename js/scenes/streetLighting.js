import * as THREE from "three";

export function addStreetLights(scene) {
  const ambient = new THREE.AmbientLight(0xffffff, 0.25);
  const sky = new THREE.HemisphereLight(0xbcd4f0, 0x8a7a66, 0.7);
  const sun = new THREE.DirectionalLight(0xffd2a0, 1.6);
  sun.position.set(-60, 45, 40);
  scene.add(ambient, sky, sun);
  return [ambient, sky, sun];
}
