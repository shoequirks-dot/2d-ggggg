# rickclips-engine — Technical Architecture

Goal: `script.txt` + `narration.mp3` → polished 1080×1920@30fps vertical Short with real
3D environments, consistent white 3D stickman characters, cinematic continuous camera,
word-level captions, synthesized music/SFX, QC loop, MP4 out.

## Pipeline (single command)
```
scripts/create_short.mjs --script script.txt --voice narration.mp3 [--quality preview|final]
  1. plan      scripts/plan.mjs        script → sentences → scene manifest (JSON)
  2. align     scripts/align.py        narration → word timestamps (whisper; DP fallback w/ script)
  3. build     src/*                   three.js world: environments + cast + fx per manifest
  4. render    scripts/render.mjs      Playwright → deterministic frame stepping → frames/*.jpg
  5. captions  src/captions.js         word-by-word DOM overlay at 70% height (in-render)
  6. audio     scripts/audio.py        stems: music.wav + sfx.wav (synthesized)
  7. mix       scripts/mix.py          narration master + stems (music −6 dB rel. gated RMS)
  8. finish    scripts/finish.sh       encode H.264 CRF17/AAC, −14 LUFS + −1 dBFS limiter, QA
  9. qc        scripts/qc.py           contact sheet, freeze/black/loudness/caption-timing reports
```

## Module map (src/)
- core/engine.js      renderer, toon materials, ink (normal+depth edge pass), grade, DOF, flash
- core/math.js        easing (smootherstep, easeOut burst, back, spring), seeded RNG
- characters/registry.js  stable character IDs → deterministic seeds
- characters/stickman.js  sphere head + face canvas + limb rig + outfits
- characters/poses.js     walk/run/jump/point/wave/sit/react/talk procedural animation
- environments/*.js   set builders (factory, street, lab, interior, nature, stadium, garage)
- environments/paint.js   canvas texture painters (planks, brick, concrete, metal, grass…)
- camera/director.js  shot graph, continuous moves, flash transitions, framing rules
- lighting/presets.js warm interior / daylight / night city / industrial / lab / sunset / dramatic
- captions/captions.js word-by-word overlay
- fx/sprites.js       canvas sprite effects (dust, speed lines, impact glow, splashes)
- rendering/overlay.js caption + vignette composition for capture

## Determinism
- Every scene/character parameter derives from a seed = hash(characterId|sceneId).
- render.mjs steps frames explicitly (no rAF timing); renderFrame(f) is a pure function of f.
- Same inputs → same frames (validated by QC hash comparison).

## Rendering path
three.js WebGLRenderer (SwiftShader CPU in sandbox, GPU on user machines), 1080×1920,
MSAA off + supersampled colour RT, passes: colour → normal/depth → ink+grade+flash →
DOF → screen. Frame capture: canvas.toDataURL('image/jpeg', .95) per frame via Playwright.

## Story intelligence (Phase 8)
plan.mjs segments the script into sentences, tags nouns/locations/actions with a small
keyword→set-type mapping table (extensible JSON config), picks environments, characters
(from registry), actions, camera moves, lighting beats and props → scenes/manifest.json.
It is rule-based and deterministic; no LLM needed at render time.

## Non-goals / honest alternatives
- No skeletal-import glTF animation; procedural rig is deterministic and dependency-free.
- Whisper word timestamps preferred; if models can't download, the DP aligner (script
  phrases vs silence-detected speech segments) is the fallback — same approach as the
  proven kit. Caption timing is never estimated per-word without alignment.
