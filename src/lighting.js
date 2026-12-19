import * as THREE from 'three';

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp01(v) { return Math.max(0, Math.min(1, v)); }

export function setupLighting(scene, tex, venueMats, floodMeshes) {
  const skyGeo = new THREE.SphereGeometry(120, 24, 16);
  const skyUniforms = {
    uTop: { value: new THREE.Color(0x528ed4) },
    uHorizon: { value: new THREE.Color(0xdfe8f0) },
  };
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      varying vec3 vDir;
      void main() {
        float h = pow(clamp(vDir.y, 0.0, 1.0), 0.55);
        gl_FragColor = vec4(mix(uHorizon, uTop, h), 1.0);
      }
    `,
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  // Hemisphere bounce fills BOTH upper steel trusses (sky color) & concrete floor bounce (warm grey!)
  const hemi = new THREE.HemisphereLight(0xf2efe8, 0x8e8475, 1.15);
  scene.add(hemi);

  // Soft low-cost ambient interior floor lift so the vaulted roof never collapses to black when looking +Z!
  const ambient = new THREE.AmbientLight(0xd9d2c5, 0.24);
  scene.add(ambient);

  // Single shadow-casting directional sun/moon entering open far arch (tightened frustum covers full arch!)
  const sun = new THREE.DirectionalLight(0xfff5e2, 1.85);
  sun.position.set(12, 24, 52);
  sun.castShadow = true;
  const isMobile = typeof window !== 'undefined' && window.innerWidth <= 820;
  sun.shadow.mapSize.set(isMobile ? 1024 : 1536, isMobile ? 1024 : 1536);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 115;
  sun.shadow.camera.left = -28;
  sun.shadow.camera.right = 28;
  sun.shadow.camera.top = 34;
  sun.shadow.camera.bottom = -24;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  // Overhead 6500K stadium floodlight washes — balanced so cream stucco & maroon signs STAY rich (zero blowout!)
  const floodLights = [];
  const floodCoords = [
    [0,    12.4,  6.5, 1.12],
    [-4.6, 12.2, 18.0, 0.9],
    [ 4.6, 12.2, 18.0, 0.9],
    [0,    12.2, 30.0, 0.85],
  ];
  floodCoords.forEach(([x, y, z, mult]) => {
    const fl = new THREE.PointLight(0xe4eeff, 0, 40, 1.55);
    fl.position.set(x, y, z);
    fl.userData.mult = mult;
    scene.add(fl);
    floodLights.push(fl);
  });

  // Crisp moderate flood halo sprites (no giant white fog blobs!)
  const floodHaloMat = new THREE.SpriteMaterial({
    map: tex.glowCool,
    color: 0xd8e8ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  floodMeshes.forEach((fm) => {
    const sp = new THREE.Sprite(floodHaloMat);
    sp.position.copy(fm.position);
    sp.position.y -= 0.14;
    sp.scale.setScalar(1.45);
    scene.add(sp);
  });

  scene.fog = new THREE.FogExp2(0xd9e1e8, 0.0042);

  const cTopNoon = new THREE.Color(0x4e8ad0);
  const cHorNoon = new THREE.Color(0xdce6f0);
  const cTopDusk = new THREE.Color(0x283663);
  const cHorDusk = new THREE.Color(0xe69764);
  const cTopNight = new THREE.Color(0x0a1020);
  const cHorNight = new THREE.Color(0x1b233a);
  const cSunNoon = new THREE.Color(0xfff5e2);
  const cSunDusk = new THREE.Color(0xffb478);
  const cSunNight = new THREE.Color(0x4f6894);
  const cSkyDay = new THREE.Color(0x4676ab);
  const cSkyNight = new THREE.Color(0x0c172b);
  const tmpTop = new THREE.Color();
  const tmpHor = new THREE.Color();

  function apply(hour, floodsOn) {
    const duskT = clamp01((hour - 15.8) / 2.0);
    const nightT = clamp01((hour - 17.5) / 1.4);
    const darkness = clamp01(duskT * 0.45 + nightT * 0.55);

    tmpTop.copy(cTopNoon).lerp(cTopDusk, duskT).lerp(cTopNight, nightT);
    tmpHor.copy(cHorNoon).lerp(cHorDusk, duskT).lerp(cHorNight, nightT);
    skyUniforms.uTop.value.copy(tmpTop);
    skyUniforms.uHorizon.value.copy(tmpHor);
    scene.fog.color.copy(tmpHor);
    scene.fog.density = lerp(0.004, 0.0068, nightT);

    // Sun sweeps down through open arch
    sun.position.set(lerp(12, 8, duskT), lerp(24, 3.0, duskT), lerp(50, 66, duskT));
    sun.color.copy(cSunNoon).lerp(cSunDusk, duskT).lerp(cSunNight, nightT);
    sun.intensity = lerp(1.9, 0.22, nightT);

    // Realistic evening stadium floodlights — cull PointLights when OFF so GPU skips BRDF loops!
    const floodPower = floodsOn ? clamp01((hour - 16.5) / 1.4) : 0;
    const flIntensity = floodPower * 54;
    const flActive = floodPower > 0.01;
    floodLights.forEach((fl) => {
      fl.visible = flActive;
      fl.intensity = flIntensity * fl.userData.mult;
    });
    venueMats.floodFixture.emissiveIntensity = floodPower > 0.05 ? 2.1 * floodPower : 0.0;
    floodHaloMat.opacity = floodPower * 0.42;

    // Ground & vault fill keeps steel trusses readable from BOTH Hero (-Z) and Arch (+Z) views!
    hemi.intensity = lerp(1.15, floodsOn ? 0.58 : 0.34, nightT);
    ambient.intensity = lerp(0.28, floodsOn ? 0.22 : 0.14, nightT);

    venueMats.windowGlass.emissive.setHex(0xffb45c);
    venueMats.windowGlass.emissiveIntensity = nightT * (floodsOn ? 0.08 : 0.24);

    // Skylight triangle darkens naturally to night indigo after sunset!
    venueMats.skylightBlue.color.copy(cSkyDay).lerp(cSkyNight, nightT);
    venueMats.skylightBlue.emissive.copy(cSkyDay).lerp(cSkyNight, nightT);
    venueMats.skylightBlue.emissiveIntensity = lerp(0.22, 0.08, nightT);

    return { darkness, floodPower };
  }

  return { apply };
}
