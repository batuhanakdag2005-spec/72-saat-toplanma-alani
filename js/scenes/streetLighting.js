import * as THREE from "three";

// Akşamüstü (t=0) → gün batımı (t=0.5) → akşam (t=1). Yaklaşık 150 saniye.
// dt yalnızca motor akarken gelir; duraklatınca ışık ilerlemez.
const DURATION = 150;

// Dolgu ışığı gün batımında sıcak kalır, akşama doğru ay ışığına döner.
const STAGES = [
  {
    sky: 0xe8a87c,
    sun: 0xffae63,
    sunIntensity: 1.7,
    sunY: 18,
    hemiSky: 0xf4b584,
    hemiGround: 0x6e5c4f,
    hemiIntensity: 0.75,
    ambient: 0xffe4cc,
    ambientIntensity: 0.28
  },
  {
    sky: 0x6b4c6e,
    sun: 0xff7847,
    sunIntensity: 0.95,
    sunY: 8,
    hemiSky: 0x9b729c,
    hemiGround: 0x3f3545,
    hemiIntensity: 0.55,
    ambient: 0xffe4cc,
    ambientIntensity: 0.28
  },
  {
    sky: 0x17233b,
    sun: 0x7fa6d6,
    sunIntensity: 0.45,
    sunY: 28,
    hemiSky: 0x3a527a,
    hemiGround: 0x1c2433,
    hemiIntensity: 0.48,
    ambient: 0x9ab4d9,
    ambientIntensity: 0.32
  }
];

function lerp(a, b, u) {
  return a + (b - a) * u;
}

export function addStreetLights(scene) {
  const start = STAGES[0];
  const ambient = new THREE.AmbientLight(start.ambient, start.ambientIntensity);
  const hemi = new THREE.HemisphereLight(start.hemiSky, start.hemiGround, start.hemiIntensity);
  const sun = new THREE.DirectionalLight(start.sun, start.sunIntensity);
  sun.position.set(-60, start.sunY, 40);
  scene.add(ambient, hemi, sun);

  const skyColor = new THREE.Color(start.sky);
  const fogColor = new THREE.Color(start.sky);
  const from = new THREE.Color();
  const to = new THREE.Color();
  let elapsed = 0;

  function mixColor(out, a, b, u) {
    from.setHex(a);
    to.setHex(b);
    out.copy(from).lerp(to, u);
  }

  function apply(t) {
    const clamped = Math.min(1, Math.max(0, t));
    const stageIndex = clamped < 0.5 ? 0 : 1;
    const u = stageIndex === 0 ? clamped / 0.5 : (clamped - 0.5) / 0.5;
    const a = STAGES[stageIndex];
    const b = STAGES[stageIndex + 1];

    mixColor(skyColor, a.sky, b.sky, u);
    fogColor.copy(skyColor);
    mixColor(ambient.color, a.ambient, b.ambient, u);
    ambient.intensity = lerp(a.ambientIntensity, b.ambientIntensity, u);
    mixColor(hemi.color, a.hemiSky, b.hemiSky, u);
    mixColor(hemi.groundColor, a.hemiGround, b.hemiGround, u);
    hemi.intensity = lerp(a.hemiIntensity, b.hemiIntensity, u);
    mixColor(sun.color, a.sun, b.sun, u);
    sun.intensity = lerp(a.sunIntensity, b.sunIntensity, u);
    sun.position.y = lerp(a.sunY, b.sunY, u);
  }

  apply(0);

  return {
    lights: [ambient, hemi, sun],
    skyColor,
    fogColor,
    update(dt) {
      const step = dt > 0 ? dt : 0;
      elapsed = Math.min(DURATION, elapsed + step);
      apply(elapsed / DURATION);
    }
  };
}
