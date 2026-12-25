export const PRESETS = {
  daylight: { sky: 0x8fc3ea, fog: 0x9cc8e8, fogNear: 60, fogFar: 260,
    hemi: [0xbfd9ff, 0x6d7a58, 0.85], sun: { dir: [4, 9, 3], color: 0xfff1d6, i: 2.4 } },
  sunset: { sky: 0xf2b06a, fog: 0xe8a86a, fogNear: 50, fogFar: 220,
    hemi: [0xffc9a0, 0x5a4a3a, 0.7], sun: { dir: [-7, 2.6, 4], color: 0xff9d5c, i: 2.0 } },
  night: { sky: 0x1a2440, fog: 0x1c2642, fogNear: 40, fogFar: 180,
    hemi: [0x3a4a7a, 0x141c30, 0.5], sun: { dir: [-3, 8, -4], color: 0x9ab8ff, i: 0.9 } },
  warmInterior: { sky: 0x3a2f28, fog: 0x40332a, fogNear: 30, fogFar: 120,
    hemi: [0xffe0b8, 0x4a382a, 0.75], sun: { dir: [2, 7, 5], color: 0xffd9a0, i: 2.2 } },
  industrial: { sky: 0x4a4a52, fog: 0x504f56, fogNear: 40, fogFar: 160,
    hemi: [0xd8dce8, 0x3a3a40, 0.7], sun: { dir: [5, 8, -2], color: 0xeef2ff, i: 2.0 } },
  lab: { sky: 0xdde8f0, fog: 0xe2ecf2, fogNear: 40, fogFar: 160,
    hemi: [0xffffff, 0x8a9aa8, 0.95], sun: { dir: [0, 9, 4], color: 0xffffff, i: 2.1 } },
  dramatic: { sky: 0x241a2e, fog: 0x2a1f36, fogNear: 30, fogFar: 140,
    hemi: [0x6a5a9a, 0x1a1420, 0.55], sun: { dir: [-5, 6, 6], color: 0xffb070, i: 2.6 } },
};
export function applyLight(scene, name, THREE) {
  const p = PRESETS[name] || PRESETS.daylight;
  for (const child of [...scene.children]) if (child.userData.isLightRig) scene.remove(child);
  const rig = new THREE.Group(); rig.userData.isLightRig = true;
  scene.background = new THREE.Color(p.sky);
  scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
  const hemi = new THREE.HemisphereLight(p.hemi[0], p.hemi[1], p.hemi[2]);
  rig.add(hemi);
  const sun = new THREE.DirectionalLight(p.sun.color, p.sun.i);
  sun.position.set(...p.sun.dir);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -18; sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
  sun.shadow.camera.far = 220; sun.shadow.camera.left = -60; sun.shadow.camera.right = 60; sun.shadow.camera.top = 60; sun.shadow.camera.bottom = -60;
  sun.shadow.bias = -0.0004;
  rig.add(sun);
  const target = new THREE.Object3D(); target.position.set(0, 0, 0);
  rig.add(target); sun.target = target;
  scene.add(rig);
  return rig;
}
export function focusShadow(rig, center) {
  const sun = rig.children.find(c => c.isDirectionalLight);
  if (sun && sun.target) { sun.target.position.set(center[0], 0, center[2]); sun.target.updateMatrixWorld(); }
}
