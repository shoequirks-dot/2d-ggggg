import { smootherstep, easeOut, lerp, clamp } from '../core/math.js';
const V = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export function shotAt(shots, f) {
  let s = shots[0];
  for (const shot of shots) if (f >= shot.f0) s = shot;
  return s;
}
export function camAt(shots, f) {
  const s = shotAt(shots, f);
  const dur = s.f1 - s.f0;
  const u = clamp((f - s.f0) / Math.max(1, dur), 0, 1);
  const mv = s.move === undefined ? 1 : s.move;
  let p;
  if (dur <= 20 || mv === 0) p = mv === 0 ? 0 : easeOut(u);
  else p = smootherstep(u);
  const from = s.from, to = s.to || s.from;
  const pos = V(from, to, p);
  const creep = s.creep === undefined ? 0.018 : s.creep;
  const look = s.lookTo ? V(s.look, s.lookTo, p) : s.look.slice();
  if (creep > 0) {
    const dl = [look[0] - pos[0], look[1] - pos[1], look[2] - pos[2]];
    const len = Math.hypot(dl[0], dl[1], dl[2]) || 1;
    pos[0] += dl[0] / len * creep * u; pos[1] += dl[1] / len * creep * u; pos[2] += dl[2] / len * creep * u;
  }
  const roll = s.roll ? s.roll * p : 0;
  const fov = s.fovTo ? lerp(s.fov || 50, s.fovTo, p) : (s.fov || 50);
  return { pos, look, roll, fov, focus: s.focus || 8, dof: s.dof === undefined ? 0 : s.dof, flash: s.flash || 0, follow: s.follow || null, shot: s };
}
