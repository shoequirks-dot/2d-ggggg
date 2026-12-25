import { hashStr } from '../core/math.js';
const CATALOG = {
  runner:   { outfit: { color: 0xd94f30, headgear: null, belt: 0x7a2a18 } },
  manager:  { outfit: { color: 0x3a5a8c, headgear: 'cap', belt: 0x1d3050 } },
  official: { outfit: { color: 0x2f2f38, headgear: 'policecap', belt: 0x14141c } },
  worker:   { outfit: { color: 0xf2c218, headgear: 'helmet', belt: 0x4a3a08 } },
  scientist:{ outfit: { color: 0xe8e8ee, headgear: null, belt: 0x8888a0 } },
  doctor:   { outfit: { color: 0xf4f4f8, headgear: null, belt: 0x9ab8c8 } },
  cop:      { outfit: { color: 0x2c3e6e, headgear: 'policecap', belt: 0x101828 } },
  explorer: { outfit: { color: 0x6a8f3f, headgear: 'cap', belt: 0x3a4a20 } },
  student:  { outfit: { color: 0x8c5a9c, headgear: null, belt: 0x4a2a58 } },
  crowd:    { outfit: { color: 0x9c7a4f, headgear: 'cap', belt: 0x5a3a20 } },
};
export function specFor(id, role) {
  const base = CATALOG[role] || CATALOG.crowd;
  return { id, role, outfit: { ...base.outfit }, face: 'neutral' };
}
const cache = new Map();
export function getCharacter(THREEmod, id, role) {
  if (cache.has(id)) return cache.get(id);
  const { buildStickman } = globalThis.__stickmanMod;
  const inst = buildStickman(specFor(id, role));
  cache.set(id, inst);
  return inst;
}
export function registerBuilder(mod) { globalThis.__stickmanMod = mod; }
export function resetCache() { cache.clear(); }
