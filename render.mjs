// Frame renderer via node-canvas: node render.mjs stills "5,40,..." [outdir] | node render.mjs frames "0-1101" [outdir]
import canvasPkg from 'canvas';
const { createCanvas, Canvas, GlobalFonts } = canvasPkg;
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { execSync } from 'child_process';

const fontDir = execSync('python3 -c "import matplotlib,os;print(os.path.join(os.path.dirname(matplotlib.__file__),\'mpl-data\',\'fonts\',\'ttf\'))"').toString().trim();
canvasPkg.registerFont(path.join(fontDir, 'DejaVuSans-Bold.ttf'), { family: 'Toon', weight: 'bold' });
canvasPkg.registerFont(path.join(fontDir, 'DejaVuSans.ttf'), { family: 'Toon', weight: 'normal' });

const mode = process.argv[2] || 'stills';
const spec = process.argv[3] || '0';
const outDir = process.argv[4] || (mode === 'stills' ? 'stills' : 'frames');
fs.mkdirSync(outDir, { recursive: true });

let frames = [];
if (mode === 'stills') {
  frames = spec.split(',').map(Number).filter(n => !isNaN(n));
} else {
  const [a, b] = spec.split('-').map(Number);
  for (let f = a; f <= b; f++) frames.push(f);
}

const main = createCanvas(1080, 1920);
const mctx = main.getContext('2d');

const sandbox = {
  console,
  Math,
  document: {
    getElementById: () => ({ getContext: () => mctx, width: 1080, height: 1920 }),
    createElement: (tag) => createCanvas(300, 150),
  },
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
const src = fs.readFileSync('web/render.js', 'utf8');
vm.runInContext(src, sandbox, { filename: 'render.js' });

const t0 = Date.now();
for (const f of frames) {
  sandbox.renderFrame(f);
  const out = path.join(outDir, 'f' + String(f).padStart(4, '0') + '.jpg');
  fs.writeFileSync(out, main.toBuffer('image/jpeg', 0.92));
  if (process.env.PROGRESS && f % 50 === 0) {
    const el = (Date.now() - t0) / 1000;
    console.log(`frame ${f}  ${el.toFixed(0)}s elapsed`);
  }
}
console.log(`done: ${frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
