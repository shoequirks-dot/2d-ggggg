import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';

const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head><body>
<script type="module">
import * as THREE from '/node_modules/three/build/three.module.js';
const canvas = document.createElement('canvas');
canvas.width = 540; canvas.height = 960;
document.body.appendChild(canvas);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87b5e0);
const cam = new THREE.PerspectiveCamera(40, 540/960, .1, 100);
cam.position.set(0, 1.4, 4); cam.lookAt(0, 1, 0);
const mat = new THREE.MeshToonMaterial({ color: 0xffffff });
const g = new THREE.SphereGeometry(0.6, 32, 24);
const head = new THREE.Mesh(g, mat); head.position.y = 1.6; scene.add(head);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.7, 4, 12), new THREE.MeshToonMaterial({ color: 0x222222 }));
body.position.y = 0.7; scene.add(body);
const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 32), new THREE.MeshToonMaterial({ color: 0x4a7c3f }));
floor.rotation.x = -Math.PI/2; scene.add(floor);
scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const dl = new THREE.DirectionalLight(0xfff2d9, 2.2); dl.position.set(3, 6, 4); scene.add(dl);
window.ready = true;
window.snap = () => renderer.render(scene, cam) || canvas.toDataURL('image/jpeg', .9);
</script></body></html>`;
fs.writeFileSync('test/smoke.html', html);

const server = http.createServer((req, res) => {
  const p = path.join(process.cwd(), decodeURIComponent(req.url.split('?')[0]));
  try { const d = fs.readFileSync(p); res.setHeader('Content-Type', p.endsWith('.html') ? 'text/html' : 'application/javascript'); res.end(d); }
  catch { res.statusCode = 404; res.end('nf'); }
});
await new Promise(r => server.listen(8899, r));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 540, height: 960 } });
page.on('console', m => console.log('[console]', m.text()));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto('http://localhost:8899/test/smoke.html');
await page.waitForFunction('window.ready === true', null, { timeout: 30000 });
const t0 = Date.now();
const dataUrl = await page.evaluate(() => window.snap());
const ms = Date.now() - t0;
const b64 = dataUrl.split(',')[1];
fs.writeFileSync('test/smoke.jpg', Buffer.from(b64, 'base64'));
// check not black
const { execSync } = await import('child_process');
const out = execSync(`$HOME/.local/bin/ffmpeg -i test/smoke.jpg -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 | grep YAVG | head -1`).toString();
console.log('render_ms', ms, 'len', b64.length, out.trim());
await browser.close(); server.close();
