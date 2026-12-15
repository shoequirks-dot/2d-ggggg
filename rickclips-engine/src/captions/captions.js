import * as THREE from '/node_modules/three/build/three.module.js';
export function initCaptions() {
  const W = 1080, H = 300;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0, 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(W, H), mat);
  quad.frustumCulled = false;
  quad.position.y = -60;
  scene.add(quad);
  let current = '';
  function drawWord(word) {
    ctx.clearRect(0, 0, W, H);
    if (word) {
      let fs = 92;
      ctx.font = `900 ${fs}px Verdana, "DejaVu Sans", sans-serif`;
      const tw = ctx.measureText(word).width;
      if (tw > 900) { fs = Math.floor(fs * 900 / tw); ctx.font = `900 ${fs}px Verdana, "DejaVu Sans", sans-serif`; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.strokeStyle = '#000000'; ctx.lineWidth = 16;
      ctx.strokeText(word, W / 2, H / 2);
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(word, W / 2, H / 2);
    }
    tex.needsUpdate = true;
  }
  return {
    scene, cam,
    wordAt(words, f) {
      for (const w of words) if (f >= w.f0 && f < w.f1) return w;
      return null;
    },
    set(words, f) {
      const w = this.wordAt(words, f);
      const text = w ? w.text : '';
      if (text !== current) { current = text; drawWord(text); }
    },
  };
}
export function wordAt(words, f) {
  for (const w of words) if (f >= w.f0 && f < w.f1) return w;
  return null;
}
