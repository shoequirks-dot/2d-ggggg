import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';

const root = path.resolve(process.cwd());
const args = process.argv.slice(2);
const mode = args[0];
const spec = args[1];
const outDir = path.resolve(args[2] || 'output/frames');
fs.mkdirSync(outDir, { recursive: true });
const manifest = process.env.MANIFEST || '/scenes/manifest.json';

const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  try {
    const d = fs.readFileSync(p);
    const ext = path.extname(p);
    res.setHeader('Content-Type', ext === '.html' ? 'text/html' : ext === '.json' ? 'application/json' : ext === '.mjs' || ext === '.js' ? 'application/javascript' : 'text/plain');
    res.end(d);
  } catch { res.statusCode = 404; res.end('nf'); }
});
await new Promise(r => server.listen(8901, r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 560, height: 996 } });
page.on('pageerror', e => console.log('[pageerror]', e.message));
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
await page.goto(`http://localhost:8901/web/index.html?manifest=${manifest}`);
try {
  await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
} catch {
  const err = await page.evaluate('window.error');
  throw new Error('page failed: ' + err);
}
const total = await page.evaluate('window.totalFrames');
const t0 = Date.now();
const snap = async (f) => page.evaluate((ff) => { window.renderFrame(ff); return document.getElementById('gl').toDataURL('image/jpeg', 0.92); }, f);
if (mode === 'debug') {
  for (const f of spec.split(',').map(Number)) {
    const d = await page.evaluate((ff) => { try { return JSON.stringify(window.debugAt(ff)); } catch (e) { return 'ERR ' + e.message; } }, f);
    console.log('f=' + f, JSON.stringify(d));
  }
} else if (mode === 'stills') {
  const frames = spec.split(',').map(Number);
  for (const f of frames) {
    const data = await snap(f);
    fs.writeFileSync(path.join(outDir, `still_f${String(f).padStart(4, '0')}.jpg`), Buffer.from(data.split(',')[1], 'base64'));
    console.log('still', f, `${Date.now() - t0}ms`);
  }
} else {
  const m = spec.match(/(\d+)-(\d+)/);
  let start = Number(m[1]), end = Number(m[2]);
  const RESUME = process.env.RESUME === '1';
  if (RESUME) {
    while (start <= end && fs.existsSync(path.join(outDir, `f${String(start).padStart(4, '0')}.jpg`))) start++;
  }
  for (let f = start; f <= end; f++) {
    const file = path.join(outDir, `f${String(f).padStart(4, '0')}.jpg`);
    if (!(RESUME && fs.existsSync(file))) {
      const data = await snap(f);
      fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
    }
    if ((f - start) % 20 === 0) console.log(`frame ${f}/${end} ${(Date.now() - t0) / 1000 | 0}s`);
  }
  console.log('done', end - start + 1, 'frames in', `${((Date.now() - t0) / 1000 | 0)}s`);
}
await browser.close(); server.close();
