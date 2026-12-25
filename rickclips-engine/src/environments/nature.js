import * as THREE from '/node_modules/three/build/three.module.js';
import { toonMat } from '../core/engine.js';
import { makeTex } from './paint.js';
import { grass, dirt } from './paint.js';
import { buildTree, buildCloud } from './props.js';

export function buildNature(seed = 1) {
  const g = new THREE.Group();
  const anchors = {};
  const groundTex = makeTex(() => grass('#5c8f3f'), 14, 20);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 140), toonMat(0xffffff, { map: groundTex }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, -20); ground.receiveShadow = true; g.add(ground);
  const roadTex = makeTex(() => dirt(), 3, 24);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 110), toonMat(0xffffff, { map: roadTex }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -20); road.receiveShadow = true; g.add(road);
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const t = buildTree(seed + i * 7);
    t.position.set(side * (5 + Math.random() * 6), 0, 24 - i * 7 - Math.random() * 4);
    const s = 0.8 + Math.random() * 0.7;
    t.scale.setScalar(s);
    g.add(t);
  }
  for (let i = 0; i < 6; i++) {
    const rock = new THREE.Mesh(new THREE.SphereGeometry(0.3 + Math.random() * 0.4, 8, 6), toonMat(0x8e8e8a));
    rock.position.set((Math.random() - .5) * 14, 0.18, 20 - i * 9 - Math.random() * 5);
    rock.scale.y = 0.6; rock.castShadow = true; g.add(rock);
  }
  for (let i = 0; i < 0; i++) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + i * 4, 18, 12), toonMat(0x8fb46a));
    hill.position.set(-45 + i * 30, -6 - i, -55 - i * 8);
    hill.scale.y = 0.55; g.add(hill);
  }
  for (let i = 0; i < 4; i++) {
    const cl = buildCloud();
    cl.position.set(-25 + i * 17, 15 + (i % 3) * 2.5, -35 + i * 10);
    cl.rotation.y = 0.4;
    g.add(cl);
  }
  anchors.roadMid = [0, 0, 0]; anchors.roadSouth = [0, 0, 10]; anchors.roadNorth = [0, 0, -12];
  anchors.roadside = [3.4, 0, -2];
  g.userData.anchors = anchors;
  g.userData.update = (f) => {};
  return g;
}
