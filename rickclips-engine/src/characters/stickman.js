import * as THREE from '/node_modules/three/build/three.module.js';
import { toonMat } from '../core/engine.js';
import { rng } from '../core/math.js';

const WHITE = 0xffffff, BLACK = 0x141418;

const EXPRESSIONS = {
  neutral:  { browY: 0, browTilt: 0, mouth: 'line' },
  happy:    { browY: 2, browTilt: 0, mouth: 'smile' },
  smiling:  { browY: 2, browTilt: 0, mouth: 'smile' },
  grin:     { browY: 3, browTilt: 0, mouth: 'grin' },
  shocked:  { browY: -4, browTilt: -6, mouth: 'o' },
  surprised:{ browY: -4, browTilt: -4, mouth: 'o' },
  worried:  { browY: -1, browTilt: 8, mouth: 'frown' },
  confused: { browY: -2, browTilt: 6, mouth: 'wavy' },
  angry:    { browY: -3, browTilt: -16, mouth: 'frown' },
  sad:      { browY: -2, browTilt: 10, mouth: 'frown' },
  excited:  { browY: 4, browTilt: 0, mouth: 'grin' },
  scared:   { browY: -5, browTilt: 8, mouth: 'o' },
  talking:  { browY: 1, browTilt: 0, mouth: 'talk' },
};

function drawFace(ctx, W, H, ex) {
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
  const e = EXPRESSIONS[ex] || EXPRESSIONS.neutral;
  const cx = W * 0.5, cy = H * 0.52;
  const eyeDX = W * 0.09, eyeY = cy - H * 0.04;
  ctx.fillStyle = '#101014';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + s * eyeDX, eyeY, W * 0.022, W * (e.mouth === 'o' ? 0.035 : 0.026), 0, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = '#101014'; ctx.lineWidth = W * 0.016; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const bx = cx + s * eyeDX, by = eyeY - H * 0.045 + e.browY;
    ctx.beginPath();
    ctx.moveTo(bx - s * W * 0.035, by + s * e.browTilt * 0.5);
    ctx.lineTo(bx + s * W * 0.035, by - s * e.browTilt * 0.5);
    ctx.stroke();
  }
  const my = cy + H * 0.09;
  ctx.lineWidth = W * 0.018;
  ctx.beginPath();
  if (e.mouth === 'smile') { ctx.arc(cx, my - 4, W * 0.06, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
  else if (e.mouth === 'grin') {
    ctx.arc(cx, my - 4, W * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#101014';
    ctx.beginPath(); ctx.arc(cx, my - 1, W * 0.055, 0.15 * Math.PI, 0.85 * Math.PI); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - W * 0.05, my - 3, W * 0.1, W * 0.018);
  } else if (e.mouth === 'frown') { ctx.arc(cx, my + 8, W * 0.055, 1.25 * Math.PI, 1.75 * Math.PI); ctx.stroke(); }
  else if (e.mouth === 'o') {
    ctx.fillStyle = '#101014';
    ctx.beginPath(); ctx.ellipse(cx, my, W * 0.026, W * 0.034, 0, 0, 7); ctx.fill();
  } else if (e.mouth === 'wavy') {
    ctx.moveTo(cx - W * 0.05, my);
    for (let i = 0; i <= 8; i++) ctx.lineTo(cx - W * 0.05 + i * W * 0.0125, my + (i % 2 ? 3 : -3));
    ctx.stroke();
  } else if (e.mouth === 'talk') {
    ctx.fillStyle = '#101014';
    ctx.beginPath(); ctx.ellipse(cx, my, W * 0.032, W * 0.02, 0, 0, 7); ctx.fill();
  } else { ctx.moveTo(cx - W * 0.045, my); ctx.lineTo(cx + W * 0.045, my); ctx.stroke(); }
}

export function buildStickman(spec) {
  const r = rng(spec.id);
  const group = new THREE.Group();
  group.name = spec.id;
  const black = toonMat(spec.limbColor || BLACK);
  const white = toonMat(WHITE);
  const outfit = toonMat(spec.outfit.color);
  const joints = {};

  const pelvis = new THREE.Group(); pelvis.position.y = 0.92; group.add(pelvis);
  joints.pelvis = pelvis;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.34, 4, 12), outfit);
  torso.position.y = 0.21; torso.castShadow = true; pelvis.add(torso);

  const neck = new THREE.Group(); neck.position.y = 0.46; pelvis.add(neck);
  joints.neck = neck;
  const headG = new THREE.Group(); headG.position.y = 0.14; neck.add(headG);
  joints.head = headG;
  const HW = 512, HH = 256;
  const fc = document.createElement('canvas'); fc.width = HW; fc.height = HH;
  const fctx = fc.getContext('2d');
  drawFace(fctx, HW, HH, spec.face || 'neutral');
  const ftex = new THREE.CanvasTexture(fc);
  ftex.colorSpace = THREE.SRGBColorSpace;
  const headMat = new THREE.MeshToonMaterial({ color: WHITE, gradientMap: white.gradientMap, map: ftex });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 40, 28), headMat);
  head.position.y = 0.22; head.castShadow = true; headG.add(head);
  ftex.wrapS = THREE.RepeatWrapping;
  ftex.offset.set(0.25, 0); ftex.repeat.set(1, 1);
  const face = { canvas: fc, ctx: fctx, tex: ftex, current: spec.face || 'neutral',
    set(ex) {
      if (this.current === ex) return;
      this.current = ex;
      drawFace(this.ctx, HW, HH, ex);
      this.tex.needsUpdate = true;
    } };

  const limb = (len, rad, mat) => {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len - rad * 2, 3, 10), mat || black);
    m.position.y = -len / 2; m.castShadow = true;
    return m;
  };
  const mkArm = (side) => {
    const shoulder = new THREE.Group(); shoulder.position.set(side * 0.105, 0.4, 0); pelvis.add(shoulder);
    const upper = limb(0.32, 0.03); shoulder.add(upper);
    const elbow = new THREE.Group(); elbow.position.y = -0.32; shoulder.add(elbow);
    const lower = limb(0.3, 0.028); elbow.add(lower);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), black);
    hand.position.y = -0.32; hand.castShadow = true; elbow.add(hand);
    return { shoulder, elbow, upper, lower, hand };
  };
  const mkLeg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.075, 0, 0); pelvis.add(hip);
    const upper = limb(0.44, 0.038); hip.add(upper);
    const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee);
    const lower = limb(0.46, 0.034); knee.add(lower);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.19), black);
    foot.position.set(0, -0.47, 0.045); foot.castShadow = true; knee.add(foot);
    return { hip, knee, upper, lower, foot };
  };
  joints.armL = mkArm(-1); joints.armR = mkArm(1);
  joints.legL = mkLeg(-1); joints.legR = mkLeg(1);

  if (spec.outfit.headgear === 'cap') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2.4), outfit);
    cap.position.y = 0.24; headG.add(cap);
    const brim = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20, Math.PI, Math.PI), toonMat(spec.outfit.color));
    brim.rotation.x = -Math.PI / 2; brim.position.set(0, 0.27, 0.22); headG.add(brim);
  } else if (spec.outfit.headgear === 'helmet') {
    const helm = new THREE.Mesh(new THREE.SphereGeometry(0.295, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), toonMat(0xf2c218));
    helm.position.y = 0.23; headG.add(helm);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.025, 24), toonMat(0xf2c218));
    brim.position.y = 0.235; headG.add(brim);
  } else if (spec.outfit.headgear === 'policecap') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.09, 20), toonMat(0x22335a));
    cap.position.y = 0.36; headG.add(cap);
    const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 20), toonMat(0x101828));
    visor.position.y = 0.315; headG.add(visor);
  }

  if (spec.outfit.belt) {
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.045, 14), toonMat(spec.outfit.belt));
    belt.position.y = 0.02; pelvis.add(belt);
  }

  group.userData.joints = joints;
  group.userData.face = face;
  group.userData.spec = spec;
  return { group, joints, face, spec };
}
