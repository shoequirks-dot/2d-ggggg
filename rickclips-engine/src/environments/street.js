import * as THREE from '/node_modules/three/build/three.module.js';
import { toonMat } from '../core/engine.js';
import { makeTex } from './paint.js';
import { asphalt, concrete, plaster, brick, windows } from './paint.js';
import { buildTree, buildCloud, buildStreetlight } from './props.js';

export function buildStreet(seed = 1) {
  const g = new THREE.Group();
  const anchors = {};
  const roadTex = makeTex(() => asphalt(), 2, 30);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 90), toonMat(0xffffff, { map: roadTex }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -10); road.receiveShadow = true;
  g.add(road);
  const dashTex = makeTex(() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#e8e2c8'; x.fillRect(12, 20, 8, 88); return c; }, 1, 22);
  const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 90), toonMat(0xffffff, { map: dashTex }));
  dash.rotation.x = -Math.PI / 2; dash.position.set(0, 0.02, -10); g.add(dash);
  const walkTex = makeTex(() => concrete('#b8b0a0'), 6, 60);
  for (const side of [-1, 1]) {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.24, 90), toonMat(0xffffff, { map: walkTex }));
    walk.position.set(side * 5.2, 0.12, -10); walk.receiveShadow = true; g.add(walk);
    for (let i = 0; i < 5; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(6.5, 7 + (i * 1.7) % 6, 6.5),
        toonMat(0xffffff, { map: makeTex(() => i % 2 ? plaster(['#c8a878', '#a8b8c0', '#c8b090'][i % 3]) : brick(), 3, 5) }));
      b.position.set(side * (10.5 + (i % 2) * 3), b.geometry.parameters.height / 2, -34 + i * 14);
      b.castShadow = true; b.receiveShadow = true;
      const winTex = makeTex(() => windows(), 4, 6);
      const winSide = new THREE.Mesh(new THREE.PlaneGeometry(4.4, b.geometry.parameters.height * 0.72), toonMat(0xffffff, { map: winTex }));
      winSide.position.set(side * (10.5 + (i % 2) * 3) - side * 3.28, b.geometry.parameters.height / 2, -34 + i * 14);
      winSide.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(b, winSide);
    }
    for (let i = 0; i < 4; i++) {
      const sl = buildStreetlight();
      sl.position.set(side * 4.4, 0.24, -30 + i * 18);
      sl.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      g.add(sl);
    }
    for (let i = 0; i < 3; i++) {
      const t = buildTree(seed + i);
      t.position.set(side * 7.6, 0.24, -20 + i * 16);
      g.add(t);
    }
  }
  for (let i = 0; i < 5; i++) {
    const cl = buildCloud();
    cl.position.set(-30 + i * 15, 16 + (i % 3) * 3, -40 + i * 12);
    cl.rotation.y = 0.5;
    g.add(cl);
  }
  anchors.roadMid = [0, 0, 0]; anchors.roadSouth = [0, 0, 8]; anchors.roadNorth = [0, 0, -14];
  anchors.sidewalkW = [-4.6, 0.24, 0]; anchors.sidewalkE = [4.6, 0.24, 0];
  g.userData.anchors = anchors;
  g.userData.update = (f) => {};
  return g;
}
