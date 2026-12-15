#!/usr/bin/env node
// One-command production pipeline (Phase N).
// Usage: node scripts/create_short.mjs --script scenes/script.txt --voice narration.mp3 --out output/short.mp4
//
// Steps: align narration -> plan scenes -> render frames -> music bed -> mix & encode -> QC.
// If --voice is omitted, captions keep planner timing and the mix uses silence.

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const opt = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const scriptPath = opt('script');
const voice = opt('voice');
const out = opt('out') || 'output/short.mp4';
const manifestPath = opt('manifest') || 'scenes/manifest_auto.json';
const framesDir = opt('frames') || 'output/frames';
const wordsPath = 'output/words.json';

function run(cmd, cargs, opts = {}) {
  console.log(`\n>> ${cmd} ${cargs.join(' ')}`);
  const r = spawnSync(cmd, cargs, { stdio: 'inherit', ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed with ${r.status}`);
}

if (!scriptPath) { console.error('--script is required'); process.exit(1); }
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.mkdirSync(framesDir, { recursive: true });
fs.mkdirSync('output', { recursive: true });

let duration;
if (voice) {
  run('python3', ['scripts/align.py', voice, scriptPath, wordsPath]);
  const words = JSON.parse(fs.readFileSync(wordsPath, 'utf8'));
  duration = words.meta.duration;
} else {
  console.log('no narration supplied; planner will use estimate-only timing (flagged in meta)');
  const text = fs.readFileSync(scriptPath, 'utf8');
  const wc = text.split(/\s+/).filter(Boolean).length;
  duration = +(wc / 3.8).toFixed(2);
  const words = Array.from(text.matchAll(/\S+/g)).map((m, i, all) => ({
    word: m[0], start: +(i / all.length * duration).toFixed(3),
    end: +((i + 1) / all.length * duration).toFixed(3),
  }));
  fs.writeFileSync(wordsPath, JSON.stringify({ meta: { alignment: 'estimated-no-audio', duration }, words }));
}

run('node', ['scripts/plan.mjs', scriptPath, wordsPath, manifestPath, opt('title')]);

process.env.MANIFEST = path.resolve(manifestPath);
run('node', ['scripts/render.mjs', 'frames', `0-${Math.ceil(duration * 30)}`, framesDir]);

run('python3', ['scripts/audio.py', String(Math.ceil(duration) + 1), 'output/music.wav']);
const finishArgs = ['scripts/finish.sh', framesDir, voice || 'none', 'output/music.wav', out, String(duration)];
run('bash', finishArgs);

run('python3', ['scripts/qc.py', framesDir, out, 'output/qc_report.md']);
console.log(`\nDONE: ${out}`);
