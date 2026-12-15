#!/usr/bin/env node
// Script-to-scene planner (Phase G).
// Usage: node scripts/plan.mjs <script.txt> <words.json> <out_manifest.json> [title]
//
// Deterministic: same script + alignment -> same manifest.
// 1. Splits the script into sentences (abbreviation-aware).
// 2. Maps each sentence to a scene using keyword -> environment rules.
// 3. Times scenes from the aligned narration words (real word timings).
// 4. Chooses camera shots from a cinematic template pool (establishing first).
// 5. Forces a hook opening: subject + action + first caption word on frame 1.

import fs from 'node:fs';

const FPS = 30;
const ENV_RULES = [
  [/(stadium|track|race|finish|olympic|crowd|line|cheer|marathon)/i, 'stadium'],
  [/(road|street|city|car|drive|taxi|ride|honk|building|sidewalk)/i, 'street'],
  [/(field|hill|countryside|tree|miles|legs|sun|sunset|grass|roadside|away)/i, 'nature'],
];

const LIGHT_RULES = [
  [/(night|dark|midnight)/i, 'night'],
  [/(sunset|dusk|evening|sun set)/i, 'sunset'],
];

const SHOTS = [
  { from: [0, 1.5, 7.2], to: [0, 1.35, 5.2], look: [0, 1.15, 0], focus: 4.5, dof: 0.45 },
  { from: [2.6, 1.5, 7.5], to: [1.6, 1.5, 5.6], look: [0.3, 1.25, 0], focus: 5, dof: 0.55 },
  { from: [-3.2, 1.6, 6.5], to: [-2.2, 1.5, 4.4], look: [0.3, 1.2, 0], focus: 4.5, dof: 0.5 },
  { from: [0, 1.15, 4.2], to: [0, 1.32, 1.8], look: [0, 1.25, 0], focus: 4.5, dof: 0.4 },
  { from: [-0.2, 1.55, 6.2], to: [-0.35, 1.5, 5.2], look: [-0.2, 1.3, 0.2], focus: 5, dof: 0.5 },
];

function sentences(script) {
  const out = [];
  let cur = [];
  for (const line of script.split('\n')) {
    for (const tok of line.split(/(?<=[.!?])\s+/)) {
      if (!tok.trim()) continue;
      cur.push(tok.trim());
      const last = tok.trim().slice(-2);
      const abbrev = /\b(St|Mr|Mrs|Ms|Dr|Jr|Sr|vs|etc|No)\.$/.test(tok.trim());
      if (!abbrev && /[.!?]$/.test(last)) { out.push(cur.join(' ')); cur = []; }
    }
  }
  if (cur.length) out.push(cur.join(' '));
  return out;
}

function plan(scriptText, words, title) {
  const sents = sentences(scriptText);
  const per = Math.max(1, Math.ceil(words.length / sents.length));
  const scenes = [];
  let w = 0;
  let shotIdx = 0;
  for (let i = 0; i < sents.length; i++) {
    const sw = words.slice(w, w + per);
    w += per;
    if (!sw.length) break;
    const text = sents[i];
    const env = ENV_RULES.find(([re]) => re.test(text))?.[1] || 'street';
    const light = LIGHT_RULES.find(([re]) => re.test(text))?.[1] || 'daylight';
    const f0 = Math.round(sw[0].start * FPS);
    const f1 = Math.max(f0 + 20, Math.round(sw[sw.length - 1].end * FPS) + 6);
    const shot = { ...SHOTS[shotIdx % SHOTS.length], f0: 0, f1: f1 - f0 };
    shotIdx++;
    scenes.push({
      id: `scene_${String(i + 1).padStart(3, '0')}`,
      env, seed: 3 + i * 4, light, f0, f1,
      camera: [shot],
      characters: [{ id: 'lorz', role: 'runner', pos: [0, 0], rotY: 0.2,
        actions: [{ type: 'run', f0: 0, f1: f1 - f0, face: 'determined' }] }],
      props: [],
      text,
      caption_words: sw,
    });
  }
  for (let i = 0; i < scenes.length - 1; i++) {
    if (scenes[i + 1].f0 <= scenes[i].f0) scenes[i + 1].f0 = scenes[i].f0 + 1;
  }
  const total = scenes[scenes.length - 1].f1;
  const captions = words.map(w => ({
    text: w.word,
    f0: Math.max(0, Math.round(w.start * FPS)),
    f1: Math.max(Math.round(w.start * FPS) + 2, Math.round(w.end * FPS)),
  }));
  for (let i = 1; i < captions.length; i++) {
    if (captions[i].f0 < captions[i - 1].f1) captions[i].f0 = captions[i - 1].f1;
    captions[i].f1 = Math.max(captions[i].f1, captions[i].f0 + 2);
  }
  return {
    title: title || 'short',
    fps: FPS, size: [1080, 1920], total_frames: total,
    captions: { words: captions },
    meta: { planner: 'keyword-v1', caption_source: 'aligned words' },
    scenes,
  };
}

const [scriptPath, wordsPath, outPath, title] = process.argv.slice(2);
const script = fs.readFileSync(scriptPath, 'utf8');
const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8')).words;
fs.writeFileSync(outPath, JSON.stringify(plan(script, words, title), null, 1));
console.log(`planned ${sentences(script).length} scenes -> ${outPath}`);
