import * as THREE from '/node_modules/three/build/three.module.js';
import { clamp } from './math.js';

let renderer, scene, camera, rtColour, rtNormal, quadScene, quadCam, quadMat;
let W = 1080, H = 1920;
const gradientMap = (() => {
  const c = new Uint8Array([70, 150, 215, 255]);
  const t = new THREE.DataTexture(c, 4, 1, THREE.RedFormat);
  t.needsUpdate = true; t.minFilter = t.magFilter = THREE.NearestFilter;
  return t;
})();

export function initEngine(canvas, width = 1080, height = 1920) {
  W = width; H = height;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 600);
  rtColour = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 0, depthBuffer: true });
  const depthTex = new THREE.DepthTexture(W, H);
  rtNormal = new THREE.WebGLRenderTarget(W, H, {
    type: THREE.HalfFloatType, depthBuffer: true,
  });
  rtNormal.depthTexture = depthTex;
  quadMat = makeQuadMaterial();
  quadScene = new THREE.Scene();
  quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  quad.frustumCulled = false;
  quadScene.add(quad);
  return { renderer, scene, camera };
}

export function toonMat(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap });
  if (opts.map) m.map = opts.map;
  return m;
}
export function paintMat(canvasTex, color = 0xffffff) {
  const m = new THREE.MeshToonMaterial({ color, gradientMap, map: canvasTex });
  return m;
}

export function makeNormalOverride() { return new THREE.MeshNormalMaterial(); }

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tColour, tNormal, tDepth;
uniform vec2 resolution;
uniform float nearClip, farClip;
uniform float focusDist, dofStrength;
uniform float saturation, exposure, vignette, flash, inkStrength;
uniform vec3 inkColor;
float readDepth(vec2 uv){ return texture2D(tDepth, uv).x; }
float viewZ(float d){ float z_ndc = d*2.0-1.0; return (2.0*nearClip*farClip)/(farClip+nearClip-z_ndc*(farClip-nearClip)); }
void main(){
  vec2 texel = 1.0/resolution;
  vec2 uv = vUv;
  float d = readDepth(uv);
  float z = viewZ(d);
  vec3 nC = texture2D(tNormal, uv).xyz*2.0-1.0;
  float ink = 0.0;
  vec2 offs[4];
  offs[0]=vec2(1.6,0.0); offs[1]=vec2(-1.6,0.0); offs[2]=vec2(0.0,1.6); offs[3]=vec2(0.0,-1.6);
  for(int i=0;i<4;i++){
    vec2 uv2 = uv + offs[i]*texel;
    float d2 = readDepth(uv2);
    float z2 = viewZ(d2);
    vec3 n2 = texture2D(tNormal, uv2).xyz*2.0-1.0;
    float dz = abs(z - z2);
    float depthEdge = dz > (0.0022*z + 0.02 + 0.0008*z*z) ? 1.0 : 0.0;
    float crease = (1.0 - max(dot(nC,n2),0.0)) > 0.42 ? 1.0 : 0.0;
    ink = max(ink, max(depthEdge, crease));
  }
  float distFade = 1.0 - smoothstep(80.0, 220.0, z);
  ink *= distFade * inkStrength;
  vec3 col = texture2D(tColour, uv).rgb;
  if(dofStrength > 0.001){
    float coc = clamp(abs(z - focusDist)/ (focusDist*0.55 + 1.0), 0.0, 1.0) * dofStrength;
    if(coc > 0.02){
      vec3 acc = vec3(0.0); float wsum = 0.0;
      const int N = 14;
      for(int i=0;i<N;i++){
        float fi = float(i);
        float ang = fi*2.39996323;
        float rad = sqrt((fi+0.5)/float(N));
        vec2 off = vec2(cos(ang),sin(ang))*rad*coc*22.0*texel;
        float w = 1.0;
        acc += texture2D(tColour, uv+off).rgb*w; wsum += w;
      }
      col = mix(col, acc/wsum, clamp(coc*1.6,0.0,1.0));
    }
  }
  col = mix(col, inkColor, clamp(ink,0.0,1.0));
  float lum = dot(col, vec3(0.2126,0.7152,0.0722));
  col = mix(vec3(lum), col, saturation);
  col *= exposure;
  float r = length(vUv - vec2(0.5, 0.5)) * vec2(1.0, 1.35).x;
  float vig = 1.0 - vignette*smoothstep(0.55, 1.05, r);
  col *= vig;
  col = mix(col, vec3(1.0), clamp(flash,0.0,1.0));
  col = max(col, vec3(0.0));
  vec3 srgb = mix(col*12.92, pow(col, vec3(1.0/2.4))*1.055 - 0.055, step(0.0031308, col));
  gl_FragColor = vec4(srgb, 1.0);
}`;

function makeQuadMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG,
    uniforms: {
      tColour: { value: rtColour.texture },
      tNormal: { value: rtNormal.texture },
      tDepth: { value: rtNormal.depthTexture },
      resolution: { value: new THREE.Vector2(W, H) },
      nearClip: { value: 0.1 }, farClip: { value: 600 },
      focusDist: { value: 8 }, dofStrength: { value: 0 },
      saturation: { value: 1.18 }, exposure: { value: 1.0 },
      vignette: { value: 0.22 }, flash: { value: 0 },
      inkStrength: { value: 1.0 }, inkColor: { value: new THREE.Color(0x0d0a14) },
    },
    depthTest: false, depthWrite: false,
  });
}

let normalOverride = null;
export function renderFramePasses(opts = {}) {
  const { focus = 8, dofStrength = 0, flash = 0, saturation = 1.18, exposure = 1, vignette = 0.22 } = opts;
  const hidden = [];
  scene.traverse(o => { if (o.userData.noNormalPass && o.visible) { hidden.push(o); o.visible = false; } });
  if (!normalOverride) normalOverride = makeNormalOverride();
  scene.overrideMaterial = normalOverride;
  renderer.setRenderTarget(rtNormal);
  renderer.setClearColor(0x8080ff, 1);
  renderer.clear();
  renderer.render(scene, camera);
  scene.overrideMaterial = null;
  for (const o of hidden) o.visible = true;
  renderer.setRenderTarget(rtColour);
  renderer.setClearColor(scene.background instanceof THREE.Color ? scene.background : 0x87b5e0, 1);
  renderer.clear();
  renderer.render(scene, camera);
  const u = quadMat.uniforms;
  u.tDepth.value = rtNormal.depthTexture;
  u.tNormal.value = rtNormal.texture;
  u.nearClip.value = camera.near; u.farClip.value = camera.far;
  u.focusDist.value = focus; u.dofStrength.value = dofStrength;
  u.flash.value = flash; u.saturation.value = saturation;
  u.exposure.value = exposure; u.vignette.value = vignette;
  renderer.setRenderTarget(null);
  renderer.render(quadScene, quadCam);
}
export function getScene(){return scene}
export function getCamera(){return camera}
export function getRenderer(){return renderer}
export function setSky(c){scene.background=new THREE.Color(c)}
export function setFog(c,near,far){scene.fog=new THREE.Fog(c,near,far)}
