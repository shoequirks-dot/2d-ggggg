import * as THREE from '/node_modules/three/build/three.module.js';

function mkCanvas(w = 256, h = 256) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function tex(canvas, repX = 1, repY = 1) {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}
function noise(ctx, w, h, alpha, dark = true) {
  for (let i = 0; i < w * h / 28; i++) {
    const x = Math.random() * w, y = Math.random() * h;
    ctx.fillStyle = dark ? `rgba(0,0,20,${Math.random() * alpha})` : `rgba(255,255,255,${Math.random() * alpha})`;
    ctx.fillRect(x, y, 1.6, 1.6);
  }
}
export function planks(base = '#8a5a33', seams = '#4a2c15', vertical = false, w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  const n = 6, s = vertical ? w / n : h / n;
  for (let i = 0; i < n; i++) {
    x.strokeStyle = seams; x.lineWidth = 3;
    x.beginPath();
    if (vertical) { x.moveTo(i * s, 0); x.lineTo(i * s, h); } else { x.moveTo(0, i * s); x.lineTo(w, i * s); }
    x.stroke();
    x.fillStyle = `rgba(255,235,200,${0.05 + Math.random() * 0.07})`;
    if (vertical) x.fillRect(i * s + 2, 0, s - 4, h); else x.fillRect(0, i * s + 2, w, s - 4);
  }
  noise(x, w, h, 0.10);
  return c;
}
export function brick(base = '#a4502f', mortar = '#c9b7a2', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = mortar; x.fillRect(0, 0, w, h);
  const bw = 62, bh = 26;
  for (let r = 0; r * bh < h; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let col = -1; col * bw + off < w + bw; col++) {
      const shade = 0.85 + Math.random() * 0.3;
      x.fillStyle = shadeRGB(base, shade);
      x.fillRect(col * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
    }
  }
  noise(x, w, h, 0.12);
  return c;
}
export function concrete(base = '#9aa0a6', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    x.fillStyle = `rgba(0,0,30,${0.03 + Math.random() * 0.05})`;
    x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 8 + Math.random() * 30, Math.random() * 3, 0, 7); x.fill();
  }
  noise(x, w, h, 0.09);
  return c;
}
export function metal(base = '#6b7480', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < h; i += 4) { x.fillStyle = `rgba(255,255,255,${0.03 + Math.random() * 0.05})`; x.fillRect(0, i, w, 1.5); }
  x.strokeStyle = 'rgba(10,10,25,0.35)'; x.lineWidth = 2;
  x.strokeRect(4, 4, w - 8, h - 8);
  for (const [px, py] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) {
    x.fillStyle = 'rgba(20,20,35,0.55)'; x.beginPath(); x.arc(px, py, 4, 0, 7); x.fill();
  }
  noise(x, w, h, 0.06);
  return c;
}
export function grass(base = '#5c8f3f', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 300; i++) {
    const px = Math.random() * w, py = Math.random() * h;
    x.strokeStyle = shadeRGB(base, 0.7 + Math.random() * 0.6); x.lineWidth = 1.4;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + (Math.random() - .5) * 4, py - 4 - Math.random() * 5); x.stroke();
  }
  noise(x, w, h, 0.05);
  return c;
}
export function dirt(base = '#8c6a45', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    x.fillStyle = `rgba(60,40,20,${0.05 + Math.random() * 0.1})`;
    x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 4 + Math.random() * 16, 3 + Math.random() * 10, Math.random() * 3, 0, 7); x.fill();
  }
  noise(x, w, h, 0.08);
  return c;
}
export function asphalt(base = '#565b61', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  noise(x, w, h, 0.14);
  for (let i = 0; i < 12; i++) {
    x.fillStyle = 'rgba(20,20,30,0.12)';
    x.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 60, 2 + Math.random() * 6);
  }
  return c;
}
export function tiles(base = '#cfc4ae', seam = '#7d7461', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = seam; x.fillRect(0, 0, w, h);
  const s = 64;
  for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) {
    x.fillStyle = shadeRGB(base, 0.9 + Math.random() * 0.2);
    x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  noise(x, w, h, 0.05);
  return c;
}
export function plaster(base = '#d8c9a8', w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 18; i++) {
    x.fillStyle = `rgba(120,90,60,${0.03 + Math.random() * 0.05})`;
    x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, 15 + Math.random() * 40, 0, 0, 7); x.fill();
  }
  noise(x, w, h, 0.06);
  return c;
}
export function windows(base = '#2c3844', frame = '#e8e0d0', rows = 4, cols = 4, lit = 0.25, w = 256, h = 256) {
  const c = mkCanvas(w, h); const x = c.getContext('2d');
  x.fillStyle = frame; x.fillRect(0, 0, w, h);
  const cw = w / cols, ch = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const isLit = Math.random() < lit;
    x.fillStyle = isLit ? '#ffd98a' : base;
    x.fillRect(i * cw + 6, j * ch + 6, cw - 12, ch - 12);
    if (isLit) { x.fillStyle = 'rgba(255,255,220,0.5)'; x.fillRect(i * cw + 6, j * ch + 6, cw - 12, (ch - 12) / 2); }
  }
  return c;
}
export function shadeRGB(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * f) | 0, g = Math.min(255, ((n >> 8) & 255) * f) | 0, b = Math.min(255, (n & 255) * f) | 0;
  return `rgb(${r},${g},${b})`;
}
export function makeTex(painter, repX = 1, repY = 1) { return tex(painter(), repX, repY); }
