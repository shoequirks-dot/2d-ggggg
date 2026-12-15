import * as THREE from '/node_modules/three/build/three.module.js';
import { toonMat } from '../core/engine.js';
import { makeTex } from './paint.js';
import { asphalt, planks, metal } from './paint.js';

export function buildCar(opts = {}) {
  const g = new THREE.Group();
  const bodyMat = toonMat(opts.color || 0x8c1f28);
  const darkMat = toonMat(0x1a1a20);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.5, 0.9), bodyMat);
  hood.position.set(0.85, 0.62, 0); hood.castShadow = true; g.add(hood);
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.98), bodyMat);
  cabin.position.set(-0.65, 0.78, 0); cabin.castShadow = true; g.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 1.02), darkMat);
  roof.position.set(-0.65, 1.16, 0); g.add(roof);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.9), toonMat(0xbfe0ea));
  windshield.position.set(0.06, 0.95, 0); g.add(windshield);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.95), darkMat);
  chassis.position.set(0, 0.38, 0); chassis.castShadow = true; g.add(chassis);
  const wheels = [];
  for (const [wx, wz] of [[1.05, 0.48], [1.05, -0.48], [-1.0, 0.48], [-1.0, -0.48]]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.16, 18), darkMat);
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(wx, 0.36, wz);
    wheel.castShadow = true;
    g.add(wheel); wheels.push(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 12), toonMat(0xc8b890));
    hub.rotation.x = Math.PI / 2; hub.position.copy(wheel.position); g.add(hub);
  }
  g.userData.wheels = wheels;
  return g;
}
export function buildTree(seed = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.6, 8), toonMat(0x6a4a2a));
  trunk.position.y = 0.8; trunk.castShadow = true; g.add(trunk);
  const greens = [0x4f8a3a, 0x5c9a44, 0x447a34];
  for (let i = 0; i < 3; i++) {
    const blob = new THREE.Mesh(new THREE.SphereGeometry(0.75 + Math.random() * 0.35, 14, 10), toonMat(greens[i % 3]));
    blob.position.set((Math.random() - .5) * 0.7, 1.7 + i * 0.5, (Math.random() - .5) * 0.7);
    blob.castShadow = true; g.add(blob);
  }
  return g;
}
export function buildCloud() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [px, py, r] of [[70, 80, 34], [120, 62, 44], [175, 78, 36], [100, 88, 30], [150, 92, 28]]) {
    x.beginPath(); x.arc(px, py, r, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5),
    new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.userData.noNormalPass = true;
  return m;
}
export function buildStreetlight() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.2, 8), toonMat(0x2e3438));
  pole.position.y = 2.6; pole.castShadow = true; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.08, 0.08), toonMat(0x2e3438));
  arm.position.set(0.5, 5.15, 0); g.add(arm);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), toonMat(0xfff2c0));
  lamp.position.set(1.0, 5.05, 0); g.add(lamp);
  return g;
}
