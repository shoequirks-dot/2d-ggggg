import * as THREE from '/node_modules/three/build/three.module.js';
import { toonMat } from '../core/engine.js';
import { makeTex } from './paint.js';
import { grass, concrete, dirt } from './paint.js';

export function buildStadium(seed = 1) {
  const g = new THREE.Group();
  const anchors = {};
  const fieldTex = makeTex(() => grass('#4f8a3f'), 8, 14);
  const field = new THREE.Mesh(new THREE.PlaneGeometry(26, 40), toonMat(0xffffff, { map: fieldTex }));
  field.rotation.x = -Math.PI / 2; field.position.set(0, 0.01, -6); field.receiveShadow = true; g.add(field);
  const trackTex = makeTex(() => dirt('#c08050'), 4, 10);
  const track = new THREE.Mesh(new THREE.RingGeometry(12.4, 16.5, 40), toonMat(0xffffff, { map: trackTex }));
  track.rotation.x = -Math.PI / 2; track.position.set(0, 0.02, -6); track.receiveShadow = true; g.add(track);
  const standMat = toonMat(0xffffff, { map: makeTex(() => concrete('#8e8e96'), 8, 2) });
  const crowdColors = [0xd94f30, 0x3a5a8c, 0x8c5a9c, 0x6a8f3f, 0xd8b23a, 0x9c5a4f];
  const crowdGeo = new THREE.CapsuleGeometry(0.15, 0.3, 3, 6);
  const crowdMat = new THREE.MeshToonMaterial({ color: 0xffffff });
  const crowd = new THREE.InstancedMesh(crowdGeo, crowdMat, 420);
  const headGeo = new THREE.SphereGeometry(0.15, 10, 8);
  const heads = new THREE.InstancedMesh(headGeo, new THREE.MeshToonMaterial({ color: 0xffffff, gradientMap: crowdMat.gradientMap }), 420);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let ci = 0;
  for (let tier = 0; tier < 2; tier++) {
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const rr = 17.5 + tier * 1.9;
      const stand = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.8 + tier * 0.85, 2.2), standMat);
      stand.position.set(Math.cos(ang) * rr, (0.4 + tier * 0.9), -6 + Math.sin(ang) * (rr * 1.15));
      stand.lookAt(0, stand.position.y, -6);
      g.add(stand);
      for (let k = 0; k < 6 && ci < 420; k++) {
        const cr = rr + (k % 3) * 0.72 - 0.55;
        const cy = 1.18 + tier * 1.5 + Math.sin(ci * 2.4) * 0.05;
        dummy.position.set(Math.cos(ang) * cr, cy, -6 + Math.sin(ang) * (cr * 1.15));
        dummy.updateMatrix();
        crowd.setMatrixAt(ci, dummy.matrix);
        color.setHex(crowdColors[ci % crowdColors.length]);
        crowd.setColorAt(ci, color);
        dummy.position.y = cy + 0.32;
        dummy.updateMatrix();
        heads.setMatrixAt(ci, dummy.matrix);
        ci++;
      }
    }
  }
  crowd.count = ci; heads.count = ci;
  crowd.instanceMatrix.needsUpdate = true;
  heads.instanceMatrix.needsUpdate = true;
  g.add(heads);
  if (crowd.instanceColor) crowd.instanceColor.needsUpdate = true;
  g.add(crowd);
  const postMat = toonMat(0xd8d0c0);
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 0.1), postMat);
    post.position.set(side * 2.5, 1.1, 6); post.castShadow = true; g.add(post);
  }
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.09), toonMat(0xf4f0e0));
  tape.position.set(0, 1.06, 6); tape.userData.isTape = true; g.add(tape);
  const banner = new THREE.Mesh(new THREE.BoxGeometry(7, 1.3, 0.15), toonMat(0xf2f2ee));
  banner.position.set(0, 3.6, 11.5); g.add(banner);
  const bc = document.createElement('canvas'); bc.width = 512; bc.height = 96;
  const bx = bc.getContext('2d');
  bx.fillStyle = '#f2f2ee'; bx.fillRect(0, 0, 512, 96);
  bx.fillStyle = '#1a2440'; bx.font = '900 52px Verdana, sans-serif'; bx.textAlign = 'center';
  bx.fillText('OLYMPIC GAMES', 256, 66);
  const bt = new THREE.CanvasTexture(bc); bt.colorSpace = THREE.SRGBColorSpace;
  const bFace = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 1.25), new THREE.MeshBasicMaterial({ map: bt }));
  bFace.position.set(0, 3.6, 11.42); bFace.rotation.y = Math.PI; bFace.userData.noNormalPass = true;
  g.add(bFace);
  anchors.finishLine = [0, 0, 6]; anchors.tape = [0, 1.0, 6];
  anchors.field = [0, 0, -2]; anchors.crowdNear = [8, 0, 9];
  g.userData.anchors = anchors;
  g.userData.tape = tape;
  g.userData.update = (f, localF, st) => {
    if (st && st.tapeBroken !== undefined) {
      const t = tape.userData.broken;
      tape.visible = !tape.userData.broken;
    }
  };
  return g;
}
