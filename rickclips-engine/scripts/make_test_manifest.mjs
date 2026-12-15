import fs from 'fs';
const fps = 30;
const script = fs.readFileSync('scenes/script_runner.txt', 'utf8').trim().replace(/\s+/g, ' ');
const ABBR = /(St|Mr|Mrs|Dr|Ms|Jr|Sr|No|vs|etc)\.$/;
let raw = script.match(/[^.!?]+[.!?]+["']?/g).map(s => s.trim());
const sentences = [];
for (const seg of raw) {
  const prev = sentences[sentences.length - 1];
  if (prev && ABBR.test(prev)) sentences[sentences.length - 1] = prev + ' ' + seg;
  else sentences.push(seg);
}
const scenesDef = [
  { env: 'stadium', light: 'daylight', dur: 150, sIdx: [0, 1], seed: 3, flashAt: undefined },
  { env: 'street', light: 'night', dur: 120, sIdx: [2], seed: 5 },
  { env: 'nature', light: 'daylight', dur: 120, sIdx: [3], seed: 7 },
  { env: 'nature', light: 'daylight', dur: 120, sIdx: [4, 5], seed: 9 },
  { env: 'stadium', light: 'daylight', dur: 150, sIdx: [6, 7, 8, 9], seed: 11 },
  { env: 'street', light: 'daylight', dur: 105, sIdx: [10, 11], seed: 13 },
  { env: 'stadium', light: 'dramatic', dur: 75, sIdx: [12], seed: 15 },
  { env: 'nature', light: 'sunset', dur: 90, sIdx: [13, 14], seed: 17 },
];
let f = 0;
const scenes = [], wordList = [];
scenesDef.forEach((d, i) => {
  const sc = { id: `scene_${String(i + 1).padStart(3, '0')}`, env: d.env, seed: d.seed, light: d.light, f0: f, f1: f + d.dur, camera: [], characters: [], props: [] };
  const lines = d.sIdx.map(k => sentences[k]);
  const totalWords = lines.join(' ').split(' ').filter(Boolean).length;
  let wf = f;
  const per = d.dur / Math.max(1, totalWords);
  for (const line of lines) {
    for (const w of line.split(' ').filter(Boolean)) {
      const f0 = Math.round(wf), f1 = Math.round(wf + per);
      wordList.push({ text: w.replace(/[^A-Za-z0-9'\u2019-]/g, '') || w, f0, f1: Math.max(f0 + 2, f1) });
      wf += per;
    }
  }
  scenes.push(sc);
  f += d.dur;
});
const S = scenes;
function shots(...a) { return a.map(([f0, f1, def]) => ({ f0, f1, ...def })); }
Object.assign(S[0], {
  characters: [{ id: 'lorz', role: 'runner', rotY: 0, actions: [
    { type: 'run', f0: 0, f1: 95, rate: 0.42, path: [0, -8, 0, 6] },
    { type: 'cheer', f0: 96, f1: 150, face: 'excited' },
  ] }],
  props: [],
  camera: shots(
    [0, 90, { from: [0, 1.6, 11.5], to: [0, 1.35, 8.2], look: [0, 1.2, 2], focus: 7, dof: 0.55 }],
    [90, 150, { from: [2.6, 1.5, 9.2], to: [1.8, 1.55, 7.6], look: [0.4, 1.25, 0], follow: 'lorz', focus: 4.5, dof: 0.7 }]),
});
Object.assign(S[1], {
  characters: [{ id: 'lorz', role: 'runner', actions: [
    { type: 'walk', f0: 0, f1: 120, rate: 0.24, path: [-3.4, 14, -3.4, -10] },
  ] }],
  camera: shots([0, 120, { from: [-7.5, 1.7, 8], to: [-6.2, 1.6, -4], look: [-3.4, 1.15, 2], focus: 6, dof: 0.5 }]),
});
Object.assign(S[2], {
  characters: [{ id: 'lorz', role: 'runner', actions: [
    { type: 'run', f0: 0, f1: 55, rate: 0.4, path: [0, 14, 0, 2] },
    { type: 'crash', f0: 55, f1: 120, face: 'sad' },
  ] }],
  camera: shots(
    [0, 60, { from: [4.5, 1.6, 18], to: [3.6, 1.5, 9], look: [0, 1.1, 8], focus: 8, dof: 0.45 }],
    [60, 120, { from: [2.8, 1.4, 4.4], to: [2.3, 1.45, 3.4], look: [0, 0.85, 0], follow: 'lorz', focus: 3.2, dof: 0.75 }]),
});
Object.assign(S[3], {
  characters: [{ id: 'lorz', role: 'runner', actions: [
    { type: 'wave', f0: 60, f1: 120, face: 'happy' },
  ] }],
  props: [{ type: 'car', key: 'car', color: 0x27408c, pos: [1.6, 2], rotY: Math.PI,
    drive: [{ f0: 0, f1: 90, from: [1.6, -26], to: [1.6, 2], rotY: Math.PI }] }],
  camera: shots([0, 120, { from: [-5.5, 1.8, 6.5], to: [-4.2, 1.6, 3.4], look: [0.5, 1.1, 0], follow: 'car', focus: 6, dof: 0.5 }]),
});
Object.assign(S[4], {
  characters: [{ id: 'lorz', role: 'runner', actions: [
    { type: 'run', f0: 0, f1: 60, rate: 0.4, path: [0, -6, 0, 6] },
    { type: 'cheer', f0: 61, f1: 120, face: 'excited' },
    { type: 'tapeBreak', f0: 58, f1: 120, at: 2 },
  ] }],
  camera: shots(
    [0, 70, { from: [0, 1.6, 12.5], to: [0, 1.4, 9.5], look: [0, 1.2, 0], follow: 'lorz', focus: 7, dof: 0.5 }],
    [70, 150, { from: [0, 2.2, 10.5], to: [0, 1.6, 7.5], look: [0, 1.3, 6], follow: 'lorz', focus: 5, dof: 0.6 }]),
});
Object.assign(S[5], {
  characters: [
    { id: 'lorz', role: 'runner', pos: [-1.1, 0], rotY: 0.5, actions: [{ type: 'look-around', f0: 0, f1: 105, face: 'shocked' }] },
    { id: 'spec1', role: 'crowd', pos: [1.3, 0.6], rotY: -0.4, actions: [{ type: 'point', f0: 12, f1: 105, face: 'angry' }] },
    { id: 'spec2', role: 'crowd', pos: [2.0, -0.7], rotY: -0.2, actions: [{ type: 'point', f0: 30, f1: 105, face: 'worried' }] },
  ],
  camera: shots(
    [0, 55, { from: [0.6, 1.5, 5.2], to: [0.3, 1.45, 3.8], look: [0.4, 1.3, 0.3], focus: 4.2, dof: 0.65 }],
    [55, 105, { from: [-0.4, 1.5, 3.2], to: [-0.7, 1.45, 2.5], look: [-0.6, 1.35, 0.1], focus: 3.0, dof: 0.8 }]),
});
Object.assign(S[6], {
  characters: [
    { id: 'lorz', role: 'runner', pos: [-1.2, 0.2], rotY: 0.4, actions: [{ type: 'talk', f0: 8, f1: 90, face: 'grin' }] },
    { id: 'official1', role: 'official', pos: [1.2, 0], rotY: -0.5, actions: [{ type: 'point', f0: 0, f1: 90, face: 'angry' }] },
  ],
  camera: shots([0, 75, { from: [0.1, 1.5, 4.4], to: [-0.1, 1.42, 3.2], look: [0, 1.35, 0.2], focus: 3.8, dof: 0.7 }]),
});
Object.assign(S[7], {
  characters: [{ id: 'lorz', role: 'runner', actions: [
    { type: 'run', f0: 0, f1: 75, rate: 0.38, path: [0, -10, 0, 4] },
  ] }],
  camera: shots([0, 90, { from: [0, 1.1, 9.5], to: [0, 1.3, 6.6], look: [0, 1.35, 0], follow: 'lorz', focus: 7, dof: 0.5 }]),
});
const total = f;
fs.writeFileSync('scenes/manifest_runner.json', JSON.stringify({
  fps, totalFrames: total, scenes,
  captions: { words: wordList },
  meta: { script, sentences, note: 'word timings are scene-even placeholders; replace via align.py' },
}, null, 1));
console.log('manifest written:', scenes.length, 'scenes,', total, 'frames,', wordList.length, 'caption words');
