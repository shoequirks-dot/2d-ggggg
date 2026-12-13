// "The Runner Who Rode a Car" — flat 2D bean-head toon renderer, 1080x1920 @ 30fps.
// Pure functions of the frame. Original visuals.
'use strict';
const W = 1080, H = 1920, FPS = 30;
const N = 1102;                       // round(36.74 * 30)
const INK = '#3d2545';                // plum ink
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

// ---------- utils ----------
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);                       // smoothstep
const easeOut = t => 1 - Math.pow(1 - t, 3);
const smooth = (a, b, t) => ease(clamp((t - a) / (b - a), 0, 1));
function rnd(seed) { const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function rng(seed) { // deterministic sequence
  let s = Math.floor(seed * 1000) % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = s * 16807 % 2147483647) / 2147483647;
}
function seg(f, a, b) { return clamp((f - a) / (b - a), 0, 1); } // 0..1 in span
function stroke(ctx2, w, col) { ctx2.strokeStyle = col || INK; ctx2.lineWidth = w; ctx2.lineJoin = 'round'; ctx2.lineCap = 'round'; ctx2.stroke(); }

// ---------- lights ----------
const LIGHTS = {
  golden: { skyTop: '#7fb2e8', skyMid: '#ffd9a0', skyBot: '#ffb36b', sun: '#fff2c8', ground: '#d9a86b', tint: 'rgba(255,170,80,0.10)', vig: 0.30 },
  day:    { skyTop: '#5aa7e8', skyMid: '#a8d8f8', skyBot: '#eaf6ff', sun: '#fffbe8', ground: '#e0c084', tint: 'rgba(255,220,150,0.06)', vig: 0.24 },
  dull:   { skyTop: '#8fa8bd', skyMid: '#c3d2dd', skyBot: '#e2e9ee', sun: '#f4f4f0', ground: '#c8b596', tint: 'rgba(140,150,165,0.10)', vig: 0.30 },
  over:   { skyTop: '#7c8fa3', skyMid: '#aebcc9', skyBot: '#dde4ea', sun: '#f0f0ea', ground: '#bfae92', tint: 'rgba(120,132,150,0.14)', vig: 0.34 },
  night:  { skyTop: '#0d1830', skyMid: '#1a2b52', skyBot: '#35508c', sun: '#cfe0ff', ground: '#3a4560', tint: 'rgba(30,50,110,0.16)', vig: 0.46 },
};
function lightAt(f) {
  if (f < 753) return LIGHTS.day;
  if (f < 906) return LIGHTS.over;
  return LIGHTS.night;
}

// ---------- shots ----------
const SHOTS = [
  { id: 'hook',    a: 0,   b: 180 },
  { id: 'start',   a: 180, b: 345 },
  { id: 'cramp',   a: 345, b: 432 },
  { id: 'ride',    a: 432, b: 531 },
  { id: 'tape',    a: 531, b: 618 },
  { id: 'grin',    a: 618, b: 689 },
  { id: 'judges',  a: 689, b: 753 },
  { id: 'confess', a: 753, b: 906 },
  { id: 'winner',  a: 906, b: 939 },
  { id: 'table',   a: 939, b: 1017 },
  { id: 'brandy',  a: 1017, b: 1102 },
];
function shotAt(f) { for (const s of SHOTS) if (f >= s.a && f < s.b) return s; return SHOTS[SHOTS.length - 1]; }

// camera keys per shot: [frame(shot-local), x, y, zoom, rot]
const CAMS = {
  hook:    { keys: [[0, -60, 1210, 1.7, 0], [180, 0, 1290, 1.18, 0]], creep: 0.0016 },
  start:   { keys: [[0, -1250, 1350, 0.92, 0], [165, -150, 1350, 0.92, 0]], creep: 0.0012 },
  cramp:   { keys: [[0, -100, 1400, 1.12, 0], [87, 150, 1380, 1.32, 0]], creep: 0.0014 },
  ride:    { keys: [[0, -150, 1420, 1.0, 0], [99, 300, 1420, 1.0, 0]], creep: 0.0010 },
  tape:    { keys: [[0, 0, 1420, 0.88, 0], [87, 60, 1430, 1.28, 0]], creep: 0.0014 },
  grin:    { keys: [[0, 0, 980, 1.12, -0.005], [71, 0, 920, 1.42, 0.045]], creep: 0.0018 },
  judges:  { keys: [[0, 0, 1330, 1.02, 0], [64, 0, 1300, 1.12, -0.02]], creep: 0.0013 },
  confess: { keys: [[0, -120, 1400, 0.84, 0], [153, 60, 1400, 1.12, 0]], creep: 0.0012 },
  winner:  { keys: [[0, 0, 1360, 0.95, 0], [33, 0, 1280, 1.25, 0]], creep: 0.0020 },
  table:   { keys: [[0, -280, 1200, 1.12, 0], [78, 280, 1200, 1.22, 0]], creep: 0.0016 },
  brandy:  { keys: [[0, 40, 1300, 0.95, 0], [85, -60, 1260, 1.32, 0]], creep: 0.0018 },
};
function camAt(f) {
  const s = shotAt(f), c = CAMS[s.id], lf = f - s.a;
  let k0 = c.keys[0], k1 = c.keys[c.keys.length - 1];
  for (let i = 0; i < c.keys.length - 1; i++) {
    if (lf >= c.keys[i][0] && lf <= c.keys[i + 1][0]) { k0 = c.keys[i]; k1 = c.keys[i + 1]; break; }
  }
  const t = ease(seg(lf, k0[0], k1[0]));
  const idle = Math.sin((f + s.a * 7) * 0.05) * 6 + Math.sin((f + s.a * 3) * 0.023) * 10;
  return {
    x: lerp(k0[1], k1[1], t) + idle * c.creep * 300,
    y: lerp(k0[2], k1[2], t) + Math.sin(f * 0.041) * 4,
    z: lerp(k0[3], k1[3], t),
    r: lerp(k0[4], k1[4], t) + Math.sin(f * 0.017) * 0.002,
  };
}
function applyCam(c, par) {
  ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.rotate(c.r);
  ctx.translate(-c.x * par, -c.y * par);
}

// ---------- painted textures (cached patterns) ----------
function makeTex(w, h, painter) {
  const t = document.createElement('canvas'); t.width = w; t.height = h;
  painter(t.getContext('2d'), w, h);
  return t;
}
const texDirt = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d9b077'; g.fillRect(0, 0, w, h);
  const r = rng(7);
  for (let i = 0; i < 900; i++) {
    const x = r() * w, y = r() * h, s = 1 + r() * 3;
    g.fillStyle = ['#c89c5f', '#e6c58c', '#b98c50', '#cfa76b'][Math.floor(r() * 4)];
    g.globalAlpha = 0.5; g.fillRect(x, y, s, s);
  }
  g.globalAlpha = 1;
});
const patDirt = ctx.createPattern(texDirt, 'repeat');

// ---------- sky & backdrop ----------
function sky(g, L, f) {
  const gr = g.createLinearGradient(0, -400, 0, H + 400);
  gr.addColorStop(0, L.skyTop); gr.addColorStop(0.55, L.skyMid); gr.addColorStop(1, L.skyBot);
  g.fillStyle = gr; g.fillRect(-2600, -1500, 6400, 4400);
}
function sunDisc(g, L, x, y, f) {
  g.save(); g.fillStyle = L.sun; g.globalAlpha = 0.9;
  g.beginPath(); g.arc(x, y, 85, 0, 7); g.fill();
  g.globalAlpha = 0.25; g.beginPath(); g.arc(x, y, 130, 0, 7); g.fill();
  g.restore();
}
function cloud(g, x, y, s, seed, drift) {
  g.save(); g.translate(x + drift, y); g.scale(s, s);
  g.fillStyle = 'rgba(255,255,255,0.88)';
  g.beginPath();
  g.arc(-70, 10, 42, 0, 7); g.arc(0, -14, 58, 0, 7); g.arc(76, 8, 46, 0, 7); g.arc(8, 18, 52, 0, 7);
  g.fill();
  g.fillStyle = 'rgba(210,220,235,0.5)';
  g.beginPath(); g.arc(20, 34, 40, 0, 7); g.fill();
  g.restore();
}
function hillBand(g, y, col, seed, amp, xoff) {
  g.fillStyle = col; g.beginPath(); g.moveTo(-2600 + xoff, y + 300);
  for (let x = -2600; x <= 3800; x += 120) {
    const k = Math.floor((x + xoff) / 120);
    g.lineTo(x + xoff, y - (rnd(k + seed) * amp + Math.sin((x + xoff) * 0.0016) * amp * 0.6));
  }
  g.lineTo(3800 + xoff, y + 300); g.closePath(); g.fill();
}
function tree(g, x, y, s, seed, L) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#7a4a2c'; g.fillRect(-9, -90, 18, 92); stroke(g, 5);
  const dark = L === LIGHTS.night ? '#1e4a2e' : '#3e7d3a', lite = L === LIGHTS.night ? '#2a5c3c' : '#5aa34e';
  g.fillStyle = dark;
  g.beginPath(); g.arc(0, -128, 62, 0, 7); g.arc(-44, -104, 44, 0, 7); g.arc(46, -106, 46, 0, 7); g.fill();
  g.fillStyle = lite;
  g.beginPath(); g.arc(-18, -140, 34, 0, 7); g.arc(30, -128, 28, 0, 7); g.fill();
  g.restore();
}
function building(g, x, y, w, h, seed, L) {
  const r = rnd(seed);
  const wall = L === LIGHTS.night ? '#3c3a55' : ['#e8d5b0', '#dfc49a', '#d9c7a4', '#e3d0ac'][Math.floor(r * 4)];
  g.save(); g.translate(x, y);
  g.fillStyle = wall; g.fillRect(-w / 2, -h, w, h); stroke(g, 5);
  g.fillStyle = L === LIGHTS.night ? '#4a4868' : '#b98d5c';
  g.beginPath(); g.moveTo(-w / 2 - 8, -h); g.lineTo(0, -h - 34 - r * 22); g.lineTo(w / 2 + 8, -h); g.closePath(); g.fill(); stroke(g, 5);
  const cols = Math.max(1, Math.floor(w / 58)), rows = Math.max(1, Math.floor(h / 78));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = L === LIGHTS.night && rnd(seed + i * 13 + j * 7) > 0.5;
    g.fillStyle = lit ? '#ffd98c' : (L === LIGHTS.night ? '#2c2a44' : '#8a6a48');
    g.fillRect(-w / 2 + 14 + i * (w - 28) / cols + 4, -h + 18 + j * (h - 30) / rows, (w - 28) / cols - 14, (h - 30) / rows - 22);
    if (!lit) stroke(g, 3.5);
  }
  g.restore();
}

// ---------- characters (bean-head toon) ----------
// draw guy: feet at (x,y), height h, lean rad, pose, face, outfit, phase for bobs
function guy(g, o) {
  const { x, y, h, pose = 'stand', face = 'calm', outfit = 'runner', flip = 1, phase = 0, bobA = 1 } = o;
  const s = h / 1000;                    // design units: 1000 tall
  g.save(); g.translate(x, y - Math.abs(Math.sin(phase)) * 26 * s * bobA); g.scale(flip * s, s);
  g.rotate(o.lean || 0);
  g.lineJoin = 'round'; g.lineCap = 'round';

  const skin = o.skin || '#f2c297';
  let shirt = '#e8e4d8', pants = '#6b5a4a', hair = '#4a3220', hat = null, mustache = false, medal = false, sash = null, headband = false, coat = null;
  if (outfit === 'runner') { shirt = '#f0ede2'; pants = '#7a4a5a'; hair = '#4a3220'; sash = '#c8402e'; headband = true; }
  if (outfit === 'hicks')  { shirt = '#e5e0d0'; pants = '#5a4a55'; hair = '#33241a'; sash = '#3a6ea8'; }
  if (outfit === 'driver') { shirt = '#b3763f'; pants = '#4a3a30'; hair = '#2e2418'; hat = 'cap'; }
  if (outfit === 'judge')  { shirt = '#3a3a44'; pants = '#2e2e38'; hair = '#3a3a3a'; hat = 'bowler'; mustache = true; }
  if (outfit === 'judge2') { shirt = '#4a4438'; pants = '#33302a'; hair = '#555'; hat = 'bowler'; mustache = true; }
  if (outfit === 'trainer'){ shirt = '#f4f2ea'; pants = '#5a5248'; hair = '#6a6a6a'; mustache = false; coat = 'vest'; }
  if (o.medal) medal = true;

  // pose joints (design units, feet at 0, up = -y)
  let hipY = -330, shY = -560, headY = -675;
  let legL = [[-40, hipY], [-70, -170], [-60, 0]], legR = [[40, hipY], [80, -170], [55, 0]];
  let armL = [[-70, shY + 30], [-120, shY + 190], [-90, shY + 350]], armR = [[70, shY + 30], [120, shY + 190], [95, shY + 350]];
  let leanB = 0, headTilt = 0, sitting = false;

  if (pose === 'run' || pose === 'jog') {
    const p = phase, A = pose === 'run' ? 1 : 0.62;
    legL = [[-40, hipY], [-40 - 170 * Math.sin(p) * A, hipY / 2], [-40 - 250 * Math.sin(p) * A, -10]];
    legR = [[40, hipY], [40 - 170 * Math.sin(p + Math.PI) * A, hipY / 2], [40 - 250 * Math.sin(p + Math.PI) * A, -10]];
    armL = [[-70, shY + 30], [-130 - 60 * Math.sin(p + Math.PI), shY + 150], [-110 - 80 * Math.sin(p + Math.PI), shY + 240]];
    armR = [[70, shY + 30], [130 - 60 * Math.sin(p), shY + 150], [110 - 80 * Math.sin(p), shY + 240]];
    leanB = pose === 'run' ? 0.16 : 0.07;
  } else if (pose === 'cramp') {
    leanB = 0.55; headTilt = 0.2;
    legL = [[-40, hipY], [-60, -160], [-70, 0]];
    legR = [[40, hipY], [90, -160], [70, 0]];
    armL = [[-60, shY + 40], [-40, shY + 260], [10, shY + 320]];
    armR = [[70, shY + 40], [110, shY + 240], [60, shY + 300]];
  } else if (pose === 'flag') {
    leanB = 0.30;
    legL = [[-40, hipY], [-60, -160], [-70, 0]]; legR = [[40, hipY], [90, -160], [70, 0]];
    armL = [[-60, shY + 40], [-90, shY + 220], [-80, shY + 340]];
    armR = [[70, shY + 40], [190, shY - 60], [250, shY - 190]];
  } else if (pose === 'walk') {
    const p = phase, A = 0.5;
    legL = [[-40, hipY], [-40 - 120 * Math.sin(p) * A, hipY / 2], [-40 - 160 * Math.sin(p) * A, -10]];
    legR = [[40, hipY], [40 - 120 * Math.sin(p + Math.PI) * A, hipY / 2], [40 - 160 * Math.sin(p + Math.PI) * A, -10]];
    armL = [[-70, shY + 30], [-110, shY + 200], [-100, shY + 340]];
    armR = [[70, shY + 30], [110, shY + 200], [100, shY + 340]];
  } else if (pose === 'stagger') {
    const p = phase;
    leanB = 0.12 + Math.sin(p) * 0.06;
    legL = [[-40, hipY], [-80, -180], [-95, 0]]; legR = [[40, hipY], [60, -170], [80, 0]];
    armL = [[-70, shY + 30], [-150, shY + 160], [-170, shY + 260]];
    armR = [[70, shY + 30], [140, shY + 170], [160, shY + 270]];
  } else if (pose === 'tape') {
    leanB = 0.1;
    legL = [[-40, hipY], [-90, -170], [-110, 0]]; legR = [[40, hipY], [100, -170], [120, 0]];
    armL = [[-70, shY + 30], [-170, shY + 40], [-240, shY + 20]];
    armR = [[70, shY + 30], [170, shY + 40], [240, shY + 20]];
  } else if (pose === 'shrug') {
    armL = [[-70, shY + 30], [-140, shY + 60], [-150, shY - 30]];
    armR = [[70, shY + 30], [140, shY + 60], [150, shY - 30]];
    headTilt = 0.08;
  } else if (pose === 'cross') {
    armL = [[-70, shY + 30], [-40, shY + 170], [60, shY + 130]];
    armR = [[70, shY + 30], [40, shY + 170], [-60, shY + 140]];
  } else if (pose === 'sit') {
    sitting = true;
    legL = [[-40, -290], [-150, -170], [-230, -30]];
    legR = [[40, -290], [150, -170], [220, -25]];
    armL = [[-70, shY + 30], [-130, shY + 200], [-80, shY + 330]];
    armR = [[70, shY + 30], [140, shY + 190], [100, shY + 330]];
  } else if (pose === 'point') {
    armR = [[70, shY + 30], [160, shY + 10], [250, shY - 40]];
    armL = [[-70, shY + 30], [-110, shY + 200], [-100, shY + 340]];
  } else if (pose === 'slump') {
    sitting = true; leanB = 0.35; headTilt = 0.28;
    legL = [[-40, -280], [-140, -160], [-220, -20]];
    legR = [[40, -280], [130, -165], [210, -18]];
    armL = [[-70, shY + 40], [-120, shY + 250], [-70, shY + 380]];
    armR = [[70, shY + 40], [120, shY + 250], [70, shY + 380]];
  } else if (pose === 'sip') {
    sitting = true; headTilt = -0.06;
    legL = [[-40, -280], [-140, -160], [-220, -20]];
    legR = [[40, -280], [130, -165], [210, -18]];
    armL = [[-70, shY + 40], [-110, shY + 200], [-60, shY + 330]];
    armR = [[70, shY + 40], [130, shY + 60], [90, shY - 90]];
  } else if (pose === 'offer') {
    armR = [[70, shY + 30], [180, shY + 40], [260, shY + 80]];
    armL = [[-70, shY + 30], [-110, shY + 210], [-100, shY + 350]];
  }

  g.rotate(leanB);
  const TY = sitting ? 60 : 0;

  // back arm
  const limb = (j, w, col) => {
    g.beginPath(); g.moveTo(j[0][0], j[0][1] + TY);
    g.lineTo(j[1][0], j[1][1] + TY); g.lineTo(j[2][0], j[2][1] + TY);
    stroke(g, w * 1.28); stroke(g, w, col);
  };
  limb(armL, 34 * 1, shirt === '#3a3a44' || shirt === '#4a4438' ? shirt : skin);
  // legs
  limb(legR, 38, pants);
  // torso
  g.beginPath();
  g.moveTo(-95, hipY + 40 + TY);
  g.bezierCurveTo(-120, hipY - 120 + TY, -108, shY + 60 + TY, -78, shY + 20 + TY);
  g.lineTo(78, shY + 20 + TY);
  g.bezierCurveTo(108, shY + 60 + TY, 120, hipY - 120 + TY, 95, hipY + 40 + TY);
  g.closePath();
  g.fillStyle = shirt; g.fill(); stroke(g, 9);
  limb(legL, 38, pants);
  if (sash) { g.fillStyle = sash; g.fillRect(-95, shY + 120 + TY, 190, 64); stroke(g, 7); }
  if (coat === 'vest') { g.fillStyle = '#8a7a5a'; g.beginPath(); g.moveTo(-95, hipY + 40 + TY); g.bezierCurveTo(-118, hipY - 120 + TY, -104, shY + 70 + TY, -78, shY + 20 + TY); g.lineTo(-20, shY + 20 + TY); g.lineTo(-30, hipY + 40 + TY); g.closePath(); g.fill(); stroke(g, 8); }
  if (medal) { g.fillStyle = '#e8b23c'; g.beginPath(); g.arc(0, shY + 130 + TY, 34, 0, 7); g.fill(); stroke(g, 7); g.fillStyle = '#c8902a'; g.fillRect(-10, shY + 60 + TY, 20, 40); }
  // front arm
  limb(armR, 34, shirt === '#3a3a44' || shirt === '#4a4438' ? shirt : skin);
  // shoes
  for (const [j, fx] of [[legL, -1], [legR, 1]]) {
    const px = j[2][0], py = j[2][1] + TY;
    g.fillStyle = '#2e2418'; g.beginPath(); g.ellipse(px + fx * 14, py + 6, 42, 22, 0, 0, 7); g.fill(); stroke(g, 7);
  }
  // head
  g.save(); g.translate(0, headY + TY); g.rotate(headTilt);
  const hx = o.lookX || 0, hy = o.lookY || 0;
  // bean head
  g.beginPath();
  g.moveTo(-118, 30);
  g.bezierCurveTo(-150, -110, -60, -196, 6, -192);
  g.bezierCurveTo(76, -188, 138, -104, 108, 26);
  g.bezierCurveTo(88, 96, -70, 100, -118, 30);
  g.closePath();
  g.fillStyle = skin; g.fill(); stroke(g, 9);
  // ear
  g.beginPath(); g.ellipse(-102, 12, 13, 19, 0, 0, 7); g.fillStyle = skin; g.fill(); stroke(g, 6);
  // hair
  g.beginPath();
  g.moveTo(-120, -30);
  g.bezierCurveTo(-130, -140, -30, -205, 40, -196);
  g.bezierCurveTo(100, -188, 132, -140, 122, -70);
  g.bezierCurveTo(90, -130, 20, -150, -40, -120);
  g.bezierCurveTo(-80, -104, -100, -70, -120, -30);
  g.closePath();
  g.fillStyle = hair; g.fill(); stroke(g, 8);
  // hat
  if (hat === 'bowler') {
    g.fillStyle = '#2e2e36';
    g.beginPath(); g.ellipse(0, -170, 128, 26, 0, 0, 7); g.fill(); stroke(g, 8);
    g.beginPath(); g.arc(0, -172, 74, Math.PI, 0); g.closePath(); g.fill(); stroke(g, 8);
  } else if (hat === 'cap') {
    g.fillStyle = '#7a4a2c';
    g.beginPath(); g.arc(0, -160, 86, Math.PI, 0); g.closePath(); g.fill(); stroke(g, 8);
    g.beginPath(); g.ellipse(70, -150, 62, 16, -0.12, 0, 7); g.fill(); stroke(g, 7);
  }
  if (headband) { g.fillStyle = '#c8402e'; g.fillRect(-116, -96, 232, 30); stroke(g, 6); }
  // face
  const ex = 44, ey = -52;
  const blink = (o.blink && o.blink > 0) ? 1 : 0;
  for (const sgn of [-1, 1]) {
    if (face === 'droop' || blink) {
      g.beginPath(); g.moveTo(sgn * ex - 20 + hx, ey + hy); g.lineTo(sgn * ex + 20 + hx, ey + hy); stroke(g, 8);
    } else {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sgn * ex + hx, ey + hy, 26, face === 'shock' ? 32 : 26, 0, 0, 7); g.fill(); stroke(g, 6);
      g.fillStyle = INK; g.beginPath(); g.arc(sgn * ex + hx + (o.pupilX || 6), ey + hy + (o.pupilY || 2), 11, 0, 7); g.fill();
    }
  }
  // brows
  const bw = face === 'worry' ? -8 : face === 'grimace' ? 10 : face === 'droop' ? 4 : 0;
  g.beginPath(); g.moveTo(-ex - 22 + hx, ey - 36 + hy + bw); g.lineTo(-ex + 18 + hx, ey - 44 + hy - bw); stroke(g, 9);
  g.beginPath(); g.moveTo(ex - 18 + hx, ey - 44 + hy - bw); g.lineTo(ex + 22 + hx, ey - 36 + hy + bw); stroke(g, 9);
  // nose
  g.beginPath(); g.arc(6 + hx, -8 + hy, 12, 0, 7); stroke(g, 7);
  // mustache
  if (mustache) { g.fillStyle = hair; g.beginPath(); g.ellipse(6 + hx, 26 + hy, 46, 16, 0, 0, 7); g.fill(); stroke(g, 6); }
  // mouth
  g.beginPath();
  if (face === 'grin') { g.moveTo(-52 + hx, 40 + hy); g.quadraticCurveTo(6 + hx, 104 + hy, 62 + hx, 36 + hy); g.quadraticCurveTo(6 + hx, 66 + hy, -52 + hx, 40 + hy); g.fillStyle = '#8c3038'; g.fill(); stroke(g, 8); }
  else if (face === 'smirk') { g.moveTo(-30 + hx, 44 + hy); g.quadraticCurveTo(10 + hx, 74 + hy, 58 + hx, 34 + hy); stroke(g, 8); }
  else if (face === 'grimace') { g.moveTo(-42 + hx, 42 + hy); g.quadraticCurveTo(-20 + hx, 30 + hy, 0 + hx, 42 + hy); g.quadraticCurveTo(20 + hx, 54 + hy, 44 + hx, 40 + hy); stroke(g, 8); }
  else if (face === 'shock') { g.fillStyle = '#8c3038'; g.beginPath(); g.ellipse(6 + hx, 48 + hy, 20, 26, 0, 0, 7); g.fill(); stroke(g, 7); }
  else if (face === 'worry') { g.fillStyle = '#8c3038'; g.beginPath(); g.ellipse(6 + hx, 48 + hy, 12, 14, 0, 0, 7); g.fill(); stroke(g, 6); }
  else if (face === 'droop') { g.moveTo(-30 + hx, 48 + hy); g.quadraticCurveTo(6 + hx, 40 + hy, 44 + hx, 50 + hy); stroke(g, 8); }
  else { g.moveTo(-24 + hx, 44 + hy); g.quadraticCurveTo(6 + hx, 58 + hy, 38 + hx, 44 + hy); stroke(g, 8); }
  if (face === 'sheepish') { g.fillStyle = 'rgba(230,120,110,0.45)'; g.beginPath(); g.ellipse(-70 + hx, 12 + hy, 26, 15, 0, 0, 7); g.ellipse(76 + hx, 12 + hy, 26, 15, 0, 0, 7); g.fill(); }
  g.restore();
  g.restore();
}

// ---------- props ----------
function car1904(g, x, y, s, wheelRot, occupants) {
  g.save(); g.translate(x, y); g.scale(s, s);
  // dust behind
  const body = '#a83c2e', trim = '#c8a23c';
  // wheels
  const wheel = (wx, r) => {
    g.save(); g.translate(wx, -r); g.rotate(wheelRot);
    g.fillStyle = '#2e2418'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = '#c8b088'; g.lineWidth = 7;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(i * 1.047) * (r - 12), Math.sin(i * 1.047) * (r - 12)); g.stroke(); }
    g.fillStyle = '#c8a23c'; g.beginPath(); g.arc(0, 0, 16, 0, 7); g.fill();
    g.restore();
  };
  wheel(-150, 92); wheel(170, 118);
  // body tub
  g.beginPath();
  g.moveTo(-235, -170); g.lineTo(-235, -300); g.quadraticCurveTo(-230, -350, -160, -352);
  g.lineTo(150, -360); g.quadraticCurveTo(240, -358, 246, -300); g.lineTo(250, -240);
  g.quadraticCurveTo(250, -180, 190, -172); g.closePath();
  g.fillStyle = body; g.fill(); stroke(g, 10);
  // hood + radiator
  g.fillStyle = '#8c2e24';
  g.beginPath(); g.moveTo(140, -172); g.lineTo(150, -300); g.quadraticCurveTo(152, -330, 180, -332); g.lineTo(252, -332); g.lineTo(252, -172); g.closePath(); g.fill(); stroke(g, 9);
  g.fillStyle = trim; g.fillRect(250, -345, 24, 180); stroke(g, 8);
  // seat back
  g.fillStyle = '#5a3a28'; g.fillRect(-190, -520, 40, 165); stroke(g, 8);
  // tiller
  g.beginPath(); g.moveTo(150, -380); g.lineTo(120, -500); stroke(g, 14, '#4a3220');
  // lamp
  g.fillStyle = trim; g.beginPath(); g.arc(278, -380, 20, 0, 7); g.fill(); stroke(g, 7);
  if (occupants) occupants();
  g.restore();
}
function bottle(g, x, y, s, label, col) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = col || '#5a7a4a';
  g.beginPath(); g.moveTo(-34, 0); g.lineTo(-34, -150); g.quadraticCurveTo(-34, -176, -12, -182); g.lineTo(-12, -208); g.lineTo(12, -208); g.lineTo(12, -182); g.quadraticCurveTo(34, -176, 34, -150); g.lineTo(34, 0); g.closePath(); g.fill(); stroke(g, 8);
  g.fillStyle = '#e8e0cc'; g.fillRect(-26, -130, 52, 84); stroke(g, 5);
  g.fillStyle = INK; g.font = 'bold 17px Toon'; g.textAlign = 'center';
  const lines = label.split('\n');
  lines.forEach((ln, i) => g.fillText(ln, 0, -100 + i * 20));
  g.fillStyle = '#3a2a1a'; g.fillRect(-14, -222, 28, 18); stroke(g, 5);
  g.restore();
}
function egg(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#f4efe2'; g.beginPath(); g.ellipse(0, -34, 34, 44, 0, 0, 7); g.fill(); stroke(g, 7);
  g.fillStyle = 'rgba(200,190,170,0.5)'; g.beginPath(); g.ellipse(-10, -48, 10, 14, 0.4, 0, 7); g.fill();
  g.restore();
}
function brandyGlass(g, x, y, s, fill) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-30, 0); g.lineTo(-30, -70); g.quadraticCurveTo(-30, -108, 0, -110); g.quadraticCurveTo(30, -108, 30, -70); g.lineTo(30, 0); g.closePath(); g.fillStyle = 'rgba(230,240,250,0.35)'; g.fill(); stroke(g, 6);
  if (fill > 0) { g.fillStyle = '#8c5a2e'; g.beginPath(); g.moveTo(-27, -34 - fill * 30); g.quadraticCurveTo(0, -26 - fill * 30, 27, -34 - fill * 30); g.lineTo(27, -50); g.quadraticCurveTo(0, -58, -27, -50); g.closePath(); g.fill(); }
  g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.moveTo(0, 0); g.lineTo(0, -20); g.stroke();
  g.restore();
}
function rat(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip * s, s);
  g.fillStyle = '#4a4452';
  g.beginPath(); g.ellipse(0, -22, 44, 22, 0, 0, 7); g.fill(); stroke(g, 6);
  g.beginPath(); g.arc(40, -30, 16, 0, 7); g.fill(); stroke(g, 6);
  g.beginPath(); g.moveTo(-40, -22); g.quadraticCurveTo(-86, -10, -96, -34); stroke(g, 5, '#4a4452');
  g.beginPath(); g.arc(46, -46, 7, 0, 7); g.fill();
  g.fillStyle = INK; g.beginPath(); g.arc(46, -34, 3, 0, 7); g.fill();
  g.restore();
}
function dustPuff(g, x, y, t, seed, s0, col) {
  const r = rng(seed + Math.floor(t * 10));
  for (let i = 0; i < 5; i++) {
    const p = clamp(t * (1.1 + r() * 0.5) - i * 0.08, 0, 1.4);
    if (p <= 0 || p >= 1.3) continue;
    const a = (1 - p) * 0.5;
    g.fillStyle = col || 'rgba(214,178,120,' + a.toFixed(3) + ')';
    g.beginPath(); g.arc(x + (r() - 0.5) * 120 * p, y - p * (40 + r() * 70), (14 + r() * 22) * (0.5 + p), 0, 7); g.fill();
  }
}
function heatDash(g, x, y, f, seed) {
  const ph = (f * 0.03 + rnd(seed) * 10) % 1;
  g.strokeStyle = 'rgba(255,255,255,' + (0.28 * (1 - ph)).toFixed(3) + ')'; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y - ph * 130);
  g.quadraticCurveTo(x + 14 * Math.sin(ph * 9 + seed), y - ph * 130 - 22, x, y - ph * 130 - 44); g.stroke();
}
function sweat(g, x, y, t, seed) {
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.9 + rnd(seed + i) ) % 1;
    g.fillStyle = 'rgba(120,190,240,' + (0.8 * (1 - p)).toFixed(3) + ')';
    g.beginPath(); g.ellipse(x + (rnd(seed + i * 3) - 0.5) * 120, y - p * 60, 8, 12, 0.3, 0, 7); g.fill();
  }
}
function sparkle(g, x, y, r, a) {
  g.strokeStyle = 'rgba(255,240,180,' + a + ')'; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke();
}
function crowdRow(g, x0, y, n, gap, f, seed, scale, cols) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = x0 + i * gap, bob = Math.sin(f * 0.15 + i * 1.7) * 5;
    const c = cols[Math.floor(rnd(seed + i) * cols.length)];
    g.fillStyle = c;
    g.beginPath(); g.arc(bx, y - 34 * scale + bob * 0.3, 20 * scale, 0, 7); g.fill();
    g.fillRect(bx - 16 * scale, y - 16 * scale + bob * 0.3, 32 * scale, 40 * scale);
  }
}

// ---------- card helper (billboard-ish shadow) ----------
function contactShadow(g, x, y, w, a) {
  g.fillStyle = 'rgba(60,40,60,' + (a || 0.25) + ')';
  g.beginPath(); g.ellipse(x, y, w, w * 0.22, 0, 0, 7); g.fill();
}

// ---------- scenes ----------
const GY = 1360;   // default ground line in world coords

function sceneHook(g, f, c) {
  const L = lightAt(f), t = f / FPS;
  sky(g, L, f);
  sunDisc(g, L, -330, 480, f);
  cloud(g, -420, 380, 1.1, 3, Math.sin(f * 0.01) * 8);
  cloud(g, 480, 260, 0.8, 9, Math.sin(f * 0.008 + 2) * 10);
  hillBand(g, 980, L === LIGHTS.night ? '#26406b' : '#a8b878', 4, 90, 0);
  hillBand(g, 1120, L === LIGHTS.night ? '#1e3456' : '#8ba05e', 11, 70, 200);
  // distant fair buildings
  building(g, -620, 1180, 190, 300, 21, L); building(g, 640, 1200, 150, 220, 33, L);
  tree(g, -880, 1260, 1.25, 5, L); tree(g, 860, 1270, 1.1, 8, L);
  // ground
  g.fillStyle = L.ground; g.fillRect(-2600, 1270, 6400, 900);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.75; g.fillRect(-2600, 1270, 6400, 260); g.restore();
  // road
  g.fillStyle = '#c8a068'; g.beginPath(); g.moveTo(-2600, 1620); g.lineTo(3800, 1620); g.lineTo(3800, 2100); g.lineTo(-2600, 2100); g.closePath(); g.fill();
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.6; g.fillRect(-2600, 1620, 6400, 480); g.restore();
  // heat
  for (let i = 0; i < 5; i++) heatDash(g, -600 + i * 300, 1560, f, i + 1);
  // car with Fred
  const bounce = Math.sin(f * 0.4) * 3;
  contactShadow(g, 40, 1685, 320, 0.28);
  car1904(g, 40, 1680 + bounce, 1.05, f * 0.02, () => {
    // driver at tiller
    guy(g, { x: 130, y: -350, h: 620, pose: 'sit', face: 'calm', outfit: 'driver', lookX: 2, blink: (f % 210) < 4 ? 1 : 0 });
    // Fred, seated, grinning, waving cap on word "car" (t≈5.6s → f≈168)
    const celebrate = f > 160;
    guy(g, { x: -60, y: -350, h: 680, pose: 'sit', face: f > 96 ? 'grin' : 'smirk', outfit: 'runner', lookX: -2, blink: (f % 187) < 4 ? 1 : 0, phase: celebrate ? f * 0.3 : 0 });
    if (celebrate) { // cap wave
      g.save(); g.translate(-60 + Math.sin(f * 0.3) * 30, -350 - 680 * 0.9 - 40 + Math.sin(f * 0.3) * 10);
      g.fillStyle = '#f0ede2'; g.beginPath(); g.ellipse(0, 0, 56, 22, Math.sin(f * 0.3) * 0.4, 0, 7); g.fill(); stroke(g, 8); g.restore();
    }
  });
  // foreground dust motes
  const r = rng(31);
  for (let i = 0; i < 12; i++) {
    const mx = -700 + r() * 1500 + Math.sin(f * 0.02 + i) * 30, my = 900 + r() * 700 + Math.cos(f * 0.017 + i * 2) * 40;
    g.fillStyle = 'rgba(255,235,200,0.35)'; g.beginPath(); g.arc(mx, my, 5 + r() * 4, 0, 7); g.fill();
  }
}

function sceneStart(g, f, c) {
  const L = lightAt(f), t = f / FPS;
  sky(g, L, f);
  sunDisc(g, L, 620, 380, f);
  cloud(g, -300, 300, 1.0, 2, Math.sin(f * 0.01) * 8); cloud(g, 700, 420, 0.7, 6, Math.sin(f * 0.009 + 1) * 10);
  hillBand(g, 1000, '#9cb06a', 6, 80, 0);
  // town row
  for (let i = 0; i < 7; i++) building(g, -1400 + i * 480, 1230, 200 + rnd(i) * 120, 260 + rnd(i + 9) * 200, i * 3 + 1, L);
  for (let i = 0; i < 4; i++) tree(g, -1100 + i * 700, 1245, 1.0 + rnd(i + 4) * 0.4, i + 2, L);
  g.fillStyle = L.ground; g.fillRect(-2600, 1230, 6400, 940);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.7; g.fillRect(-2600, 1230, 6400, 300); g.restore();
  // road
  g.fillStyle = '#c8a068'; g.fillRect(-2600, 1530, 6400, 640);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.55; g.fillRect(-2600, 1530, 6400, 640); g.restore();
  // crowd behind rope
  const cols = ['#c85a4a', '#4a6a9a', '#c8a23c', '#5a8a4a', '#8a5a8a', '#d0d0d0'];
  crowdRow(g, -1800, 1500, 26, 120, f, 12, 1.05, cols);
  g.strokeStyle = '#7a5a3a'; g.lineWidth = 12; g.beginPath(); g.moveTo(-2000, 1518); g.lineTo(2600, 1518); g.stroke();
  // start post + banner
  g.fillStyle = '#7a5a3a'; g.fillRect(-1500, 1130, 26, 400); stroke(g, 7);
  g.fillStyle = '#e8dcc0'; g.fillRect(-1465, 1150, 420, 110); stroke(g, 8);
  g.fillStyle = INK; g.font = 'bold 58px Toon'; g.textAlign = 'center'; g.fillText('MARATHON', -1255, 1224);
  // runners (5 cards) starting to run
  for (let i = 0; i < 5; i++) {
    const bx = -1050 + i * 470 + f * 3.1, ph = f * 0.22 + i * 1.3;
    const straggle = i >= 3 ? 1 : 0;
    contactShadow(g, bx, 1880, 150, 0.22);
    guy(g, { x: bx, y: 1870, h: 700, pose: f > 210 + i * 6 ? (straggle ? 'jog' : 'run') : 'stand', phase: ph, face: i === 0 ? 'calm' : (i === 2 ? 'worry' : 'calm'), outfit: i === 4 ? 'hicks' : 'runner', flip: 1, blink: ((f + i * 97) % 230) < 4 ? 1 : 0, lookX: 4 });
    if (f > 240) dustPuff(g, bx - 120, 1885, ((f - 240) / 40 + i * 0.3) % 1.2, i + 40, 1);
  }
  // heat dashes
  for (let i = 0; i < 6; i++) heatDash(g, -1300 + i * 420, 1470, f, i + 3);
}

function sceneCramp(g, f, c) {
  const L = lightAt(f), t = f / FPS;
  sky(g, L, f);
  sunDisc(g, L, 560, 360, f);
  cloud(g, -380, 300, 0.9, 4, 0);
  hillBand(g, 1010, '#9cb06a', 8, 80, 100);
  building(g, -980, 1230, 210, 280, 14, L); building(g, 950, 1240, 170, 240, 27, L);
  tree(g, 620, 1250, 1.2, 3, L); tree(g, -660, 1255, 0.9, 5, L);
  g.fillStyle = L.ground; g.fillRect(-2600, 1230, 6400, 940);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.7; g.fillRect(-2600, 1230, 6400, 300); g.restore();
  g.fillStyle = '#c8a068'; g.fillRect(-2600, 1530, 6400, 640);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.55; g.fillRect(-2600, 1530, 6400, 640); g.restore();
  // Fred cramping (bent), then flag
  const flag = f > 390;   // "flags a ride" ≈ f387
  const ph = f * 0.1;
  contactShadow(g, -80, 1850, 170, 0.25);
  guy(g, { x: -80, y: 1840, h: 760, pose: flag ? 'flag' : 'cramp', phase: ph, face: flag ? 'worry' : 'grimace', outfit: 'runner', blink: (f % 190) < 4 ? 1 : 0, lookX: flag ? 6 : 2, lookY: flag ? 0 : 4 });
  if (!flag) { sweat(g, -80, 1500, f / 30, 5); }
  // car rolls in from right, stops behind
  const carX = flag ? lerp(1500, 560, easeOut(seg(f, 385, 425))) : 1700;
  const wheelRot = f * 0.06;
  contactShadow(g, carX, 1810, 300, 0.25);
  car1904(g, carX, 1805, 0.92, wheelRot, () => {
    guy(g, { x: 130, y: -350, h: 600, pose: 'sit', face: 'calm', outfit: 'driver', lookX: -4 });
    guy(g, { x: -60, y: -350, h: 650, pose: 'sit', face: 'smirk', outfit: 'runner', lookX: 4 });
  });
  if (flag && f > 415) { // honk lines at the car's horn
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 8; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(carX + 300, 1420 + i * 46 - 100, 60 + i * 40, -0.5, 0.5); g.stroke(); }
  }
  // heat
  for (let i = 0; i < 4; i++) heatDash(g, -1200 + i * 500, 1470, f, i + 6);
}

function sceneRide(g, f, c) {
  const L = lightAt(f), t = f / FPS;
  sky(g, L, f);
  sunDisc(g, L, -520, 340, f);
  cloud(g, 200, 280, 1.0, 5, 0); cloud(g, 900, 380, 0.7, 8, 0);
  hillBand(g, 1000, '#9cb06a', 3, 80, -f * 6);
  for (let i = 0; i < 6; i++) building(g, -1500 + i * 560 - (f * 5.4) % 3360 + 560, 1240, 180 + rnd(i) * 120, 240 + rnd(i + 7) * 200, i * 5 + 2, L);
  for (let i = 0; i < 5; i++) tree(g, -1300 + i * 620 - (f * 7) % 3100, 1250, 1.0 + rnd(i) * 0.4, i + 3, L);
  g.fillStyle = L.ground; g.fillRect(-2600, 1230, 6400, 940);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.7; g.fillRect(-2600, 1230, 6400, 300); g.restore();
  g.fillStyle = '#c8a068'; g.fillRect(-2600, 1560, 6400, 610);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.55; g.fillRect(-2600, 1560, 6400, 610); g.restore();
  // speed lines
  for (let i = 0; i < 7; i++) {
    const sy = 1300 + i * 130 + rnd(i) * 40;
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 7; g.lineCap = 'round';
    const sx = ((f * 34 + i * 430) % 4200) - 2600;
    g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 150, sy); g.stroke();
  }
  // walkers being passed
  for (let i = 0; i < 3; i++) {
    const bx = -1250 + i * 900 + (f * 4.5) % 2700;
    contactShadow(g, bx, 1850, 140, 0.22);
    guy(g, { x: bx, y: 1840, h: 680, pose: 'stagger', phase: f * 0.12 + i * 2, face: i === 1 ? 'shock' : 'droop', outfit: i === 1 ? 'hicks' : 'runner', blink: ((f + i * 130) % 250) < 4 ? 1 : 0 });
    sweat(g, bx, 1450, f / 30 + i, i + 8);
  }
  // hero car gliding
  const carX = -500 + f * 2.0, bounce = Math.sin(f * 0.35) * 3;
  // dust trail
  for (let i = 0; i < 4; i++) dustPuff(g, carX - 320 - i * 60, 1840, ((f / 26) + i * 0.25) % 1.1, i + 60, 1);
  contactShadow(g, carX, 1845, 320, 0.28);
  car1904(g, carX, 1840 + bounce, 1.08, f * 0.09, () => {
    guy(g, { x: 130, y: -350, h: 620, pose: 'sit', face: 'calm', outfit: 'driver', lookX: 4 });
    guy(g, { x: -60, y: -350, h: 680, pose: 'sit', face: 'smirk', outfit: 'runner', lookX: -4, blink: (f % 210) < 4 ? 1 : 0 });
  });
}

function sceneTape(g, f, c) {
  const L = lightAt(f), t = f / FPS;
  sky(g, L, f);
  sunDisc(g, L, 480, 320, f);
  cloud(g, -400, 300, 0.9, 6, 0); cloud(g, 750, 250, 0.7, 2, 0);
  // stadium: stands arc
  g.fillStyle = L.ground; g.fillRect(-2600, 1240, 6400, 940);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.5; g.fillRect(-2600, 1240, 6400, 260); g.restore();
  // track
  g.fillStyle = '#b5713f'; g.beginPath(); g.ellipse(0, 2600, 3400, 1150, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#c8a068'; g.beginPath(); g.ellipse(0, 2600, 2600, 850, 0, Math.PI, 0); g.fill();
  // stands
  g.save(); g.translate(0, 0);
  g.fillStyle = '#8a7a68'; g.beginPath(); g.ellipse(0, 2380, 3700, 1320, 0, Math.PI, 0); g.fill(); stroke(g, 10);
  const cols = ['#c85a4a', '#4a6a9a', '#c8a23c', '#5a8a4a', '#8a5a8a', '#e0e0e0', '#d07a4a'];
  for (let row = 0; row < 3; row++) crowdRow(g, -2200 + row * 120, 2050 - row * 190, 26 - row * 3, 190, f, row + 20, 1.15 - row * 0.12, cols);
  g.restore();
  // finish posts
  g.fillStyle = '#7a5a3a'; g.fillRect(-320, 1210, 30, 560); stroke(g, 8); g.fillRect(300, 1210, 30, 560); stroke(g, 8);
  // tape: intact until f≈590, then two flying pieces
  if (f < 590) {
    g.strokeStyle = '#d8d8e0'; g.lineWidth = 14; g.beginPath(); g.moveTo(-305, 1330); g.quadraticCurveTo(0, 1355, 305, 1330); g.stroke();
  } else {
    const bt = (f - 590) / 22;
    for (const sgn of [-1, 1]) {
      g.save(); g.translate(sgn * (330 + bt * 260), 1300 - bt * bt * 30 + bt * 120); g.rotate(sgn * bt * 1.2);
      g.strokeStyle = '#d8d8e0'; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sgn * 60, 26, sgn * 130, 10); g.stroke(); g.restore();
    }
  }
  // finish line on track
  g.fillStyle = '#f0ead8'; g.fillRect(-360, 1755, 730, 26);
  // Fred jogging through
  const fx = lerp(-1500, 320, easeOut(seg(f, 531, 610)));
  const jogging = f < 590;
  contactShadow(g, fx, 1830, 150, 0.25);
  guy(g, { x: fx, y: 1820, h: 740, pose: jogging ? 'jog' : 'tape', phase: f * (jogging ? 0.2 : 0.05), face: 'grin', outfit: 'runner', flip: 1, blink: (f % 200) < 4 ? 1 : 0, lookX: 4 });
  if (f > 588 && f < 640) { sparkle(g, fx + 120, 1500 - (f - 588) * 4, 26, 0.8 * (1 - (f - 588) / 52)); sparkle(g, fx - 140, 1580 - (f - 588) * 3, 20, 0.7 * (1 - (f - 588) / 52)); }
  // crowd front row cheering
  crowdRow(g, -2400, 1900, 12, 200, f, 30, 1.25, cols2);
  // confetti
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const cf = (f * 1.4 + r() * 900) % 1100, cx = -900 + r() * 2000 + Math.sin(f * 0.05 + i) * 40, cy = 700 + cf;
    g.fillStyle = ['#c85a4a', '#c8a23c', '#4a6a9a', '#e0e0e0'][i % 4];
    g.save(); g.translate(cx, cy); g.rotate(f * 0.1 + i); g.fillRect(-9, -6, 18, 12); g.restore();
  }
}
const cols2 = ['#c85a4a', '#4a6a9a', '#c8a23c', '#5a8a4a', '#8a5a8a', '#e0e0e0'];

function sceneGrin(g, f, c) {
  const L = lightAt(f);
  sky(g, L, f);
  g.fillStyle = L.ground; g.fillRect(-2600, 1500, 6400, 700);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.4; g.fillRect(-2600, 1500, 6400, 300); g.restore();
  // stands bokeh
  g.fillStyle = 'rgba(200,170,140,0.5)'; g.beginPath(); g.ellipse(0, 1500, 2400, 500, 0, Math.PI, 0); g.fill();
  crowdRow(g, -1800, 1450, 14, 260, f, 9, 1.5, cols2);
  // big Fred
  const wob = Math.sin(f * 0.12) * 8;
  contactShadow(g, 0, 1700, 300, 0.2);
  guy(g, { x: 0, y: 1700 + wob * 0.2, h: 1250, pose: 'stand', face: 'grin', outfit: 'runner', phase: f * 0.06, blink: (f % 170) < 5 ? 1 : 0, lookX: 2, medal: false });
  // sparkles
  const r = rng(55);
  for (let i = 0; i < 6; i++) {
    const sp = (f * 0.03 + rnd(i + 20)) % 1;
    sparkle(g, -420 + r() * 840, 700 + r() * 700 - sp * 120, 18 + rnd(i) * 22, 0.7 * Math.sin(sp * Math.PI));
  }
  // flashes handled in fx overlay
}

function sceneJudges(g, f, c) {
  const L = lightAt(f);
  sky(g, L, f);
  cloud(g, -300, 320, 1.0, 6, 0);
  hillBand(g, 1050, '#93a868', 9, 60, 0);
  building(g, -1000, 1250, 220, 260, 5, L); building(g, 1020, 1260, 180, 230, 8, L);
  g.fillStyle = L.ground; g.fillRect(-2600, 1250, 6400, 920);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.6; g.fillRect(-2600, 1250, 6400, 280); g.restore();
  // judges' little stand
  g.fillStyle = '#8a7260'; g.fillRect(-720, 1520, 1500, 340); stroke(g, 10);
  g.fillStyle = '#6e5a4a'; g.fillRect(-760, 1470, 1580, 60); stroke(g, 9);
  g.fillStyle = '#e8dcc0'; g.fillRect(-560, 1560, 400, 130); stroke(g, 7);
  g.fillStyle = INK; g.font = 'bold 62px Toon'; g.textAlign = 'center'; g.fillText('JUDGES', -360, 1648);
  // two judges behind the stand
  const sniff = f > 720;  // "smell" ≈ f724
  guy(g, { x: -420, y: 1560, h: 660, pose: sniff ? 'point' : 'cross', face: 'worry', outfit: 'judge', blink: (f % 220) < 4 ? 1 : 0, lookX: 6, phase: f * 0.05 });
  guy(g, { x: 420, y: 1560, h: 640, pose: 'cross', face: 'grimace', outfit: 'judge2', blink: ((f + 90) % 240) < 4 ? 1 : 0, lookX: -4, phase: f * 0.04 + 2 });
  if (sniff && f < 745) { // sniff lines
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 7; g.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const p = ((f - 720) * 0.1 + i * 0.3) % 1; g.beginPath(); g.moveTo(-380 + i * 30, 1050 - p * 90); g.quadraticCurveTo(-360 + i * 30, 1010 - p * 90, -390 + i * 30, 975 - p * 90); g.stroke(); }
  }
  // the rat gag: scurries along the base on "rat" ≈ f750
  if (f > 738) {
    const rp = seg(f, 738, 753);
    rat(g, lerp(700, -800, easeOut(rp)), 1815, 1.1, 1);
  }
}

function sceneConfess(g, f, c) {
  const L = lightAt(f);
  sky(g, L, f);
  cloud(g, -350, 300, 1.1, 3, 0); cloud(g, 600, 260, 0.8, 7, 0);
  hillBand(g, 1060, '#8fa060', 2, 60, 0);
  building(g, -1050, 1260, 200, 250, 6, L);
  g.fillStyle = L.ground; g.fillRect(-2600, 1260, 6400, 900);
  g.save(); g.fillStyle = patDirt; g.globalAlpha = 0.55; g.fillRect(-2600, 1260, 6400, 260); g.restore();
  // officials' table
  g.fillStyle = '#7a5f45'; g.fillRect(-900, 1580, 1800, 60); stroke(g, 9);
  g.fillStyle = '#5e4a35'; g.fillRect(-830, 1640, 70, 220); g.fillRect(760, 1640, 70, 220); stroke(g, 8);
  g.fillStyle = '#e8e0cc'; g.fillRect(-330, 1470, 660, 115); stroke(g, 8);
  g.fillStyle = INK; g.font = 'bold 58px Toon'; g.textAlign = 'center'; g.fillText('OFFICIALS', 0, 1548);
  // Fred confessing (shrug), timing: shrug on "joke" ≈ f861
  const shrug = f > 858;
  contactShadow(g, -450, 1830, 160, 0.25);
  guy(g, { x: -450, y: 1820, h: 730, pose: shrug ? 'shrug' : 'stand', face: shrug ? 'sheepish' : 'worry', outfit: 'runner', blink: (f % 200) < 4 ? 1 : 0, lookX: 5, phase: f * 0.04 });
  // judges facing him
  guy(g, { x: 300, y: 1810, h: 690, pose: 'cross', face: 'grimace', outfit: 'judge', blink: ((f + 60) % 230) < 4 ? 1 : 0, lookX: -5, phase: f * 0.035 + 1 });
  guy(g, { x: 640, y: 1800, h: 660, pose: 'point', face: 'worry', outfit: 'judge2', blink: ((f + 150) % 250) < 4 ? 1 : 0, lookX: -6, phase: f * 0.035 + 3 });
  // disqualified scribble on paper
  if (f > 880) {
    g.save(); g.translate(120, 1620); g.rotate(-0.1);
    g.fillStyle = '#f4efe0'; g.fillRect(-70, -90, 140, 180); stroke(g, 6);
    g.strokeStyle = '#b03030'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-50, -50); g.lineTo(50, 50); g.moveTo(50, -50); g.lineTo(-50, 50); g.stroke();
    g.restore();
  }
}

function sceneWinner(g, f, c) {
  const L = LIGHTS.night;
  sky(g, L, f);
  // stars
  const r = rng(99);
  for (let i = 0; i < 40; i++) {
    const sx = -1200 + r() * 2400, sy = -300 + r() * 900, tw = 0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i));
    g.fillStyle = 'rgba(220,230,255,' + (tw * 0.8).toFixed(2) + ')'; g.fillRect(sx, sy, 5, 5);
  }
  // empty stadium silhouette
  g.fillStyle = '#131f3c'; g.beginPath(); g.ellipse(0, 2350, 3800, 1350, 0, Math.PI, 0); g.fill(); stroke(g, 8, '#0c1428');
  g.fillStyle = '#0f1a33'; g.fillRect(-2600, 1300, 6400, 900);
  // moonlit track
  g.fillStyle = '#3a4560'; g.beginPath(); g.ellipse(0, 2500, 3200, 1050, 0, Math.PI, 0); g.fill();
  // cot with Hicks sitting on its edge
  contactShadow(g, 0, 1820, 330, 0.35);
  g.fillStyle = '#5a4a3a'; g.fillRect(-300, 1640, 620, 46); stroke(g, 8);
  g.strokeStyle = '#4a3c2e'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-260, 1686); g.lineTo(-260, 1790); g.moveTo(280, 1686); g.lineTo(280, 1790); g.stroke();
  // blanket
  g.fillStyle = '#6a7a8a'; g.fillRect(-260, 1596, 480, 48); stroke(g, 7);
  guy(g, { x: 60, y: 1820, h: 700, pose: 'slump', face: 'droop', outfit: 'hicks', medal: true, blink: (f % 260) < 6 ? 1 : 0, lookX: -4, lookY: 6 });
  // cold blue foreground vignette handled by grade
}

function sceneTable(g, f, c) {
  const L = LIGHTS.night;
  sky(g, L, f);
  const r = rng(99);
  for (let i = 0; i < 30; i++) { const sx = -1200 + r() * 2400, sy = -300 + r() * 800; g.fillStyle = 'rgba(220,230,255,0.6)'; g.fillRect(sx, sy, 4, 4); }
  g.fillStyle = '#0f1a33'; g.fillRect(-2600, 1200, 6400, 1000);
  // table under warm lamp
  const lampX = 0;
  // lamp glow
  const gr = g.createRadialGradient(lampX, 1050, 60, lampX, 1500, 1000);
  gr.addColorStop(0, 'rgba(255,210,130,0.5)'); gr.addColorStop(1, 'rgba(255,210,130,0)');
  g.fillStyle = gr; g.fillRect(-1600, 700, 3200, 1700);
  // lamp
  g.strokeStyle = '#2e2a26'; g.lineWidth = 12; g.beginPath(); g.moveTo(lampX, 700); g.lineTo(lampX, 980); g.stroke();
  g.fillStyle = '#e8b96a'; g.beginPath(); g.moveTo(lampX - 130, 1080); g.quadraticCurveTo(lampX, 930, lampX + 130, 1080); g.closePath(); g.fill(); stroke(g, 8);
  g.fillStyle = 'rgba(255,220,150,0.85)'; g.beginPath(); g.arc(lampX, 1105, 26, 0, 7); g.fill();
  // table top
  g.fillStyle = '#6e5138'; g.fillRect(-1300, 1560, 2600, 80); stroke(g, 10);
  g.fillStyle = '#57402c'; g.fillRect(-1200, 1640, 90, 420); g.fillRect(1110, 1640, 90, 420); stroke(g, 8);
  // items: bottle STRYCHNINE, egg, brandy glass
  bottle(g, -340, 1560, 1.35, 'STRYCH\nNINE', '#5a7a4a');
  egg(g, 60, 1550, 1.5);
  const pour = seg(f, 990, 1015);       // trainer hand tips the glass near end of shot
  brandyGlass(g, 420, 1560, 1.5, pour * 0.8);
  // trainer's hand entering from right (offer pose at shot end)
  const hp = seg(f, 962, 1000);
  if (hp > 0) {
    g.save(); g.translate(lerp(1150, 620, easeOut(hp)), lerp(1520, 1470, easeOut(hp)));
    g.rotate(lerp(0.5, -0.15, easeOut(hp)));
    // forearm + hand
    g.fillStyle = '#f2c297'; g.beginPath(); g.ellipse(0, 0, 130, 62, 0, 0, 7); g.fill(); stroke(g, 9);
    g.fillStyle = '#f4f2ea'; g.fillRect(-60, -46, 220, 92); stroke(g, 8);
    g.restore();
  }
}

function sceneBrandy(g, f, c) {
  const L = LIGHTS.night;
  sky(g, L, f);
  const r = rng(99);
  for (let i = 0; i < 30; i++) { const sx = -1200 + r() * 2400, sy = -300 + r() * 800; g.fillStyle = 'rgba(220,230,255,0.6)'; g.fillRect(sx, sy, 4, 4); }
  g.fillStyle = '#0f1a33'; g.fillRect(-2600, 1200, 6400, 1000);
  const gr = g.createRadialGradient(0, 1000, 60, 0, 1500, 1100);
  gr.addColorStop(0, 'rgba(255,210,130,0.5)'); gr.addColorStop(1, 'rgba(255,210,130,0)');
  g.fillStyle = gr; g.fillRect(-1600, 700, 3200, 1700);
  g.strokeStyle = '#2e2a26'; g.lineWidth = 12; g.beginPath(); g.moveTo(-620, 660); g.lineTo(-620, 960); g.stroke();
  g.fillStyle = '#e8b96a'; g.beginPath(); g.moveTo(-750, 1060); g.quadraticCurveTo(-620, 910, -490, 1060); g.closePath(); g.fill(); stroke(g, 8);
  // bench/cot
  g.fillStyle = '#5a4a3a'; g.fillRect(-760, 1640, 1300, 46); stroke(g, 8);
  g.strokeStyle = '#4a3c2e'; g.lineWidth = 16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-700, 1686); g.lineTo(-700, 1790); g.moveTo(480, 1686); g.lineTo(480, 1790); g.stroke();
  g.fillStyle = '#6a7a8a'; g.fillRect(-720, 1596, 900, 48); stroke(g, 7);
  // Hicks sipping — sip lands on "trainers." f≈1079
  const sip = f > 1058;
  contactShadow(g, -100, 1830, 300, 0.35);
  guy(g, { x: -100, y: 1820, h: 740, pose: sip ? 'sip' : 'slump', face: sip ? 'worry' : 'droop', outfit: 'hicks', medal: true, blink: (f % 240) < 6 ? 1 : 0, lookX: 4 });
  // glass in his hand
  if (sip) { g.save(); g.translate(-33, 1349); g.rotate(-0.5); brandyGlass(g, 0, 0, 0.9, 0.7); g.restore(); }
  else { g.save(); g.translate(-4, 1460); g.rotate(0.15); brandyGlass(g, 0, 0, 0.9, 0.7); g.restore(); }
  // trainer beside, offering — warm smile on the irony
  const offer = f > 1035;
  contactShadow(g, 380, 1820, 150, 0.3);
  guy(g, { x: 380, y: 1810, h: 700, pose: offer ? 'offer' : 'stand', face: 'smirk', outfit: 'trainer', blink: ((f + 80) % 220) < 5 ? 1 : 0, lookX: -5, phase: f * 0.04 });
  if (offer) { sparkle(g, 670, 1290, 20, 0.5 + 0.3 * Math.sin(f * 0.2)); }
  // final fade handled in fx
}

const SCENES = { hook: sceneHook, start: sceneStart, cramp: sceneCramp, ride: sceneRide, tape: sceneTape, grin: sceneGrin, judges: sceneJudges, confess: sceneConfess, winner: sceneWinner, table: sceneTable, brandy: sceneBrandy };

// ---------- fx & grade ----------
function fxAt(g, f) {
  // camera flash pops on "grins for the cameras" (f≈630, 646)
  for (const pf of [630, 646]) {
    const d = f - pf;
    if (d >= 0 && d < 5) { g.fillStyle = 'rgba(255,255,250,' + (0.85 * (1 - d / 5)).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  }
  // tape-break kick shake (f 590-600)
  if (f >= 590 && f < 601) { /* handled via camera kick below */ }
  // hard-cut white flash into night (f 906)
  if (f >= 906 && f < 912) { g.fillStyle = 'rgba(235,240,255,' + (0.7 * (1 - (f - 906) / 6)).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  // final fade to black
  if (f >= N - 10) { g.fillStyle = 'rgba(5,5,10,' + seg(f, N - 10, N - 1).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
}
function grade(g, f) {
  const L = lightAt(f);
  // tint
  g.fillStyle = L.tint; g.fillRect(0, 0, W, H);
  // vignette
  const vg = g.createRadialGradient(W / 2, H * 0.46, H * 0.34, W / 2, H * 0.55, H * 0.85);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,5,15,' + L.vig + ')');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}

// ---------- main ----------
window.ready = true;
window.renderFrame = function (f) {
  const s = shotAt(f), c = camAt(f);
  // impact kick on tape break
  if (f >= 590 && f < 601) { const k = (601 - f) / 11; c.x += Math.sin(f * 2.2) * 14 * k; c.y += Math.cos(f * 1.9) * 10 * k; c.r += Math.sin(f * 1.7) * 0.012 * k; }
  ctx.save();
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  applyCam(c, 1);
  SCENES[s.id](ctx, f, c);
  ctx.restore();
  grade(ctx, f);
  fxAt(ctx, f);
};
