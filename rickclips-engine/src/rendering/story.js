import * as THREE from '/node_modules/three/build/three.module.js';
import { initEngine, getScene, getCamera, getRenderer, renderFramePasses, toonMat } from '../core/engine.js';
import { camAt, shotAt } from '../camera/director.js';
import { applyLight, focusShadow } from '../lighting/presets.js';
import { initCaptions } from '../captions/captions.js';
import { idle, walk, run, pose, clearPose } from '../characters/poses.js';
import { buildStickman } from '../characters/stickman.js';
import { specFor } from '../characters/registry.js';
import { buildStreet } from '../environments/street.js';
import { buildStadium } from '../environments/stadium.js';
import { buildNature } from '../environments/nature.js';
import { buildCar } from '../environments/props.js';
import { hashStr, rng } from '../core/math.js';

const ENV = { street: buildStreet, stadium: buildStadium, nature: buildNature };

export function buildStory(manifest, container) {
  const fps = manifest.fps || 30;
  const { scene, camera } = initEngine(container.querySelector('#gl'), 1080, 1920);
  const captions = initCaptions();
  const charCache = new Map();
  const getChar = (id, role) => {
    if (!charCache.has(id)) {
      const inst = buildStickman(specFor(id, role));
      scene.add(inst.group);
      charCache.set(id, inst);
    }
    return charCache.get(id);
  };
  const scenes = manifest.scenes.map((sc, idx) => {
    const raw = ENV[sc.env](sc.seed || idx + 1);
    const envKey = sc.env;
    const env = raw.isObject3D ? { group: raw, userData: raw.userData } : raw;
    scene.add(env.group);
    const props = (sc.props || []).map(p => {
      if (p.type === 'car') {
        const car = buildCar({ color: p.color });
        scene.add(car);
        return { def: p, obj: car, key: p.key || ('prop_' + idx + '_' + (p.type)) };
      }
      return null;
    }).filter(Boolean);
    return { ...sc, env, envKey, props, f0: sc.f0, f1: sc.f1 };
  });
  let curIdx = -1, curLight = null;
  const lightRig = { current: null };
  const words = (manifest.captions && manifest.captions.words) || [];

  function renderFrame(f) {
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) if (f >= scenes[i].f0) idx = i;
    const sc = scenes[idx];
    const activeIds = new Set((sc.characters || []).map(c => c.id));
    for (const [cid, rig] of charCache) rig.group.visible = activeIds.has(cid);
    if (idx !== curIdx) {
      for (let i = 0; i < scenes.length; i++) scenes[i].env.group.visible = (i === idx);
      for (let i = 0; i < scenes.length; i++) for (const p of scenes[i].props) p.obj.visible = (i === idx);
      curIdx = idx;
    }
    if (sc.light !== curLight) { applyLight(scene, sc.light, THREE); curLight = sc.light; }
    for (const c of (sc.characters || [])) {
      const rig = getChar(c.id, c.role);
      const g = rig.group;
      const localF = f - sc.f0;
      clearPose(rig);
      idle(rig, f, hashStr(c.id) % 97);
      for (const a of (c.actions || [])) {
        if (f >= a.f0 + sc.f0 && f < (a.f1 !== undefined ? a.f1 + sc.f0 : sc.f1)) {
          const t = f - (a.f0 + sc.f0);
          if (a.type === 'walk') {
            walk(rig, t * (a.rate || 0.32), a.speed || 1);
            if (a.path) {
              const u = t / Math.max(1, (a.f1 || sc.f1 - sc.f0));
              const u2 = Math.min(1, u);
              g.position.x = a.path[0] + (a.path[2] - a.path[0]) * u2;
              g.position.z = a.path[1] + (a.path[3] - a.path[1]) * u2;
            }
          } else if (a.type === 'run') {
            run(rig, t * (a.rate || 0.5));
            if (a.path) {
              const u2 = Math.min(1, t / Math.max(1, (a.f1 || sc.f1 - sc.f0)));
              g.position.x = a.path[0] + (a.path[2] - a.path[0]) * u2;
              g.position.z = a.path[1] + (a.path[3] - a.path[1]) * u2;
            }
          } else if (a.type === 'tapeBreak') {
            if (sc.env.userData.tape) sc.env.userData.tape.visible = t > (a.at || 0);
          } else {
            pose(rig, a.type, t, f, hashStr(c.id) % 31);
          }
          if (a.face) rig.face.set(a.face);
        }
      }
      if (c.pos) { g.position.x = c.pos[0]; g.position.z = c.pos[1]; }
      if (c.rotY !== undefined) g.rotation.y = c.rotY;
      if (c.y !== undefined) g.position.y = c.y;
      else g.position.y = 0;
      if (!c.pos && !c.actions?.some(a => a.path)) { }
    }
    for (const p of sc.props) {
      const d = p.def, o = p.obj;
      o.visible = true;
      let px = d.pos[0], pz = d.pos[1], rotY = d.rotY || 0, moving = false;
      if (d.drive) {
        for (const dr of d.drive) {
          const a0 = dr.f0 + sc.f0, a1 = (dr.f1 !== undefined ? dr.f1 : sc.f1 - sc.f0) + sc.f0;
          if (f >= a0 && f < a1) {
            const u = Math.min(1, (f - a0) / Math.max(1, a1 - a0));
            px = dr.from[0] + (dr.to[0] - dr.from[0]) * u;
            pz = dr.from[1] + (dr.to[1] - dr.from[1]) * u;
            rotY = dr.rotY !== undefined ? dr.rotY : rotY;
            moving = true;
          } else if (f >= a1) { px = dr.to[0]; pz = dr.to[1]; rotY = dr.rotY !== undefined ? dr.rotY : rotY; }
        }
      }
      if (d.passengers) {
        for (const pid of d.passengers) {
          const rig = charCache.get(pid);
          if (rig) {
            rig.group.position.set(px - 0.55, 0.55, pz + 0.15);
            rig.group.rotation.y = rotY;
          }
        }
      }
      o.position.set(px, 0, pz);
      o.rotation.y = rotY;
      if (moving && o.userData.wheels) for (const w of o.userData.wheels) w.rotation.y += 0.35;
    }
    sc.env.userData.update && sc.env.userData.update(f, f - sc.f0, sc);
    const cm = camAt(sc.camera, f);
    const look = cm.look.slice();
    if (cm.follow) {
      const rig = charCache.get(cm.follow);
      const prop = sc.props.find(pr => pr.key === cm.follow);
      const target = rig ? rig.group.position : (prop ? prop.obj.position : null);
      if (target) { look[0] += target.x; look[1] = cm.look[1]; look[2] += target.z; }
    }
    camera.position.set(cm.pos[0], cm.pos[1], cm.pos[2]);
    camera.lookAt(look[0], look[1], look[2]);
    camera.rotation.z += cm.roll * Math.PI / 180;
    if (camera.fov !== cm.fov) { camera.fov = cm.fov; camera.updateProjectionMatrix(); }
    let flash = cm.flash || 0;
    if (sc.flashAt !== undefined) {
      const df = f - (sc.flashAt + sc.f0);
      if (df >= 0 && df < 7) flash = Math.max(flash, 1 - df / 7);
    }
    captions.set(words, f);
    renderFramePasses({ focus: cm.focus, dofStrength: cm.dof, flash });
    const renderer = getRenderer();
    renderer.autoClear = false;
    renderer.render(captions.scene, captions.cam);
    renderer.autoClear = true;
  }
  window.debugAt = (f) => {
    renderFrame(f);
    let idx = 0;
    for (let i = 0; i < scenes.length; i++) if (f >= scenes[i].f0) idx = i;
    const sc = scenes[idx];
    const cm = camAt(sc.camera, f);
    const chars = (sc.characters || []).map(c => {
      const rig = charCache.get(c.id);
      return { id: c.id, pos: rig ? rig.group.position.toArray() : null, visible: rig ? rig.group.visible : null, scale: rig ? rig.group.scale.toArray() : null };
    });
    return { idx, env: sc.envKey, f0: sc.f0, cam: { pos: cm.pos.map(v => +v.toFixed(2)), look: cm.look.map(v => +v.toFixed(2)), fov: cm.fov }, chars, props: sc.props.map(p => ({ key: p.key, pos: p.obj.position.toArray().map(v => +v.toFixed(2)), visible: p.obj.visible })) };
  };
  return { renderFrame, totalFrames: manifest.totalFrames, scenes };
}
