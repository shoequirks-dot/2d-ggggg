import { clamp, lerp } from '../core/math.js';
const D = Math.PI / 180;
export function idle(rig, f, seed = 0) {
  const t = f / 30;
  const j = rig.joints;
  const sway = Math.sin(t * 1.7 + seed) * 2.2 * D;
  const breathe = Math.sin(t * 2.1 + seed) * 0.012;
  j.pelvis.rotation.z = sway * 0.4;
  j.neck.rotation.z = -sway * 0.6;
  j.pelvis.position.y = 0.92 + breathe;
  j.armL.shoulder.rotation.x = Math.sin(t * 1.7 + seed) * 3 * D;
  j.armR.shoulder.rotation.x = -Math.sin(t * 1.7 + seed) * 3 * D;
}
export function walk(rig, phase, speed = 1) {
  const j = rig.joints;
  const a = 0.62 * speed;
  const s = Math.sin(phase), c = Math.sin(phase + Math.PI);
  j.legL.hip.rotation.x = s * a;
  j.legR.hip.rotation.x = c * a;
  j.legL.knee.rotation.x = Math.max(0, -Math.sin(phase - 0.9)) * 0.9 * speed;
  j.legR.knee.rotation.x = Math.max(0, -Math.sin(phase + Math.PI - 0.9)) * 0.9 * speed;
  j.armL.shoulder.rotation.x = c * a * 0.8;
  j.armR.shoulder.rotation.x = s * a * 0.8;
  j.armL.elbow.rotation.x = -0.25 - Math.max(0, c) * 0.4;
  j.armR.elbow.rotation.x = -0.25 - Math.max(0, s) * 0.4;
  j.pelvis.position.y = 0.92 + Math.abs(Math.sin(phase)) * 0.03 * speed;
  j.pelvis.rotation.z = Math.sin(phase) * 2 * D;
}
export function run(rig, phase) {
  const j = rig.joints;
  const a = 0.95;
  const s = Math.sin(phase), c = Math.sin(phase + Math.PI);
  j.legL.hip.rotation.x = s * a;
  j.legR.hip.rotation.x = c * a;
  j.legL.knee.rotation.x = Math.max(0, -Math.sin(phase - 1.1)) * 1.5;
  j.legR.knee.rotation.x = Math.max(0, -Math.sin(phase + Math.PI - 1.1)) * 1.5;
  j.armL.shoulder.rotation.x = c * 1.1; j.armR.shoulder.rotation.x = s * 1.1;
  j.armL.elbow.rotation.x = -1.2; j.armR.elbow.rotation.x = -1.2;
  j.pelvis.rotation.x = 0.14;
  j.pelvis.position.y = 0.92 + Math.abs(Math.sin(phase)) * 0.05;
  j.neck.rotation.x = -0.1;
}
export function pose(rig, name, t, f, seed = 0) {
  const j = rig.joints;
  switch (name) {
    case 'point': {
      const p = Math.min(1, t / 8);
      const osc = Math.sin(f / 30 * 2) * 2 * D;
      j.armR.shoulder.rotation.x = lerp(0, -95 * D, p) + osc;
      j.armR.elbow.rotation.x = lerp(0, -8 * D, p);
      break;
    }
    case 'wave': {
      j.armR.shoulder.rotation.z = -130 * D;
      j.armR.elbow.rotation.z = Math.sin(f / 30 * 9) * 22 * D;
      j.armR.shoulder.rotation.x = -8 * D;
      break;
    }
    case 'cheer': {
      j.armL.shoulder.rotation.z = 150 * D + Math.sin(f / 30 * 7 + seed) * 12 * D;
      j.armR.shoulder.rotation.z = -150 * D - Math.sin(f / 30 * 7 + seed) * 12 * D;
      break;
    }
    case 'react': {
      const p = Math.exp(-t * 3.5);
      j.pelvis.position.z = -0.09 * p;
      j.pelvis.rotation.x = -0.22 * p;
      j.armL.shoulder.rotation.x = -1.1 * p;
      j.armR.shoulder.rotation.x = -1.1 * p;
      j.neck.rotation.x = 0.18 * p;
      break;
    }
    case 'sit': {
      j.legL.hip.rotation.x = -1.45; j.legR.hip.rotation.x = -1.45;
      j.legL.knee.rotation.x = 1.5; j.legR.knee.rotation.x = 1.5;
      j.pelvis.position.y = 0.52;
      break;
    }
    case 'talk': {
      const p = Math.min(1, t / 10);
      j.armR.shoulder.rotation.x = -0.5 * p + Math.sin(f / 30 * 5.2 + seed) * 0.14 * p;
      j.armR.elbow.rotation.x = -0.9 * p;
      j.neck.rotation.x = Math.sin(f / 30 * 4.6 + seed) * 0.05;
      break;
    }
    case 'look-around': {
      j.neck.rotation.y = Math.sin(f / 30 * 1.4 + seed) * 0.5;
      break;
    }
    case 'crash': {
      const p = Math.min(1, t / 12);
      j.pelvis.rotation.x = -0.5 * p;
      j.pelvis.position.y = 0.92 - 0.3 * p;
      j.legL.hip.rotation.x = -0.9 * p; j.legR.hip.rotation.x = -0.6 * p;
      j.armL.shoulder.rotation.x = -1.4 * p; j.armR.shoulder.rotation.x = -1.4 * p;
      break;
    }
    default: break;
  }
}
export function clearPose(rig) {
  const j = rig.joints;
  const parts = [j.pelvis, j.neck, j.armL.shoulder, j.armR.shoulder, j.armL.elbow, j.armR.elbow, j.legL.hip, j.legR.hip, j.legL.knee, j.legR.knee];
  for (const p of parts) { p.rotation.set(0, 0, 0); }
  j.pelvis.position.set(0, 0.92, 0);
}
