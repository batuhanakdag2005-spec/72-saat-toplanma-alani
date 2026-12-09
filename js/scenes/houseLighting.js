import * as THREE from "three";

export function createHouseLighting({ scene, camera }) {
  // Renderer ışıkları yalnızca sahne ağacında toplar.
  scene.add(camera);

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.12);
  ambientLight.castShadow = false;
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xfff7ed, 0.05);
  dirLight.position.set(2.5, 4, 2);
  dirLight.castShadow = false;
  scene.add(dirLight);

  const spotLight = new THREE.SpotLight(0xfff4e0, 8, 9, 0.5, 0.5, 2);
  spotLight.castShadow = false;
  // Kamera yerel -Z'ye bakar; hedef çocuk olunca fener bakışı izler.
  spotLight.target.position.set(0, 0, -1);
  camera.add(spotLight);
  camera.add(spotLight.target);

  function dispose() {
    spotLight.removeFromParent();
    spotLight.target.removeFromParent();
    ambientLight.removeFromParent();
    dirLight.removeFromParent();
    spotLight.dispose();
    ambientLight.dispose();
    dirLight.dispose();
  }

  return { dispose };
}
