# rickclips-engine

An automated 3D stickman Shorts production engine inspired by the broad visual
production language of Rick's Clips (@RicksClips3000). Turns a script plus a
narration MP3 into a fully animated, cinematic 1080x1920 vertical MP4 with
word-by-word captions — all scenes rendered as real 3D (Three.js), not slides.

## Pipeline

```
script.txt ─┐
            ├─ align.py (whisper word timings) ─ plan.mjs ─ render.mjs (Three.js, WebGL)
narration ──┘                                              │
                                                    output/frames/*.jpg
                                                            │
              audio.py (music bed) ── finish.sh (FFmpeg mix + H.264 encode)
                                                            │
                                              output/short.mp4 + qc_report.md
```

## Requirements

- Node.js 22+
- Python 3.12 with `numpy`, `Pillow`, `faster-whisper`
- ffmpeg on PATH (or `~/.local/bin/ffmpeg`)
- A WebGL-capable Chromium; `scripts/render.mjs` launches Playwright with
  SwiftShader flags automatically.

Install:

```bash
npm install three playwright   # deps used by the renderer
pip install numpy pillow faster-whisper
```

## One-command production

```bash
npm run create-short -- --script scenes/script_runner.txt --voice narration.mp3 \
                        --title "The Runner Who Rode a Car" --out output/short.mp4
```

Steps run automatically: forced alignment of every narration word, scene
planning from the script, 3D environment construction, character animation,
camera direction, frame rendering, music bed synthesis, sidechain-ducked mix,
H.264/AAC encoding, and a QC report (`output/qc_report.md` + `previews/qc_sheet.jpg`).

## Individual stages

```bash
npm run align    -- narration.mp3 scenes/script.txt output/words.json
npm run plan     -- scenes/script.txt output/words.json scenes/manifest.json "Title"
npm run render   -- frames 0-929 output/frames        # MANIFEST env var selects manifest
npm run render   -- stills "20,450,865" previews/stills
npm run render   -- debug "700,450"                   # dump camera/character state
npm run qc       -- output/frames output/short.mp4 output/qc_report.md
```

## Determinism

- Environments, character poses, and cameras are driven by the manifest and
  seeded RNGs (`src/core/math.js`). Same manifest -> same frames.
- Word timings come from real ASR alignment (`scripts/align.py`), never from
  sentence-duration estimates. If ASR is unavailable, the fallback is flagged
  in `meta.alignment` as `energy` (pause-aware) or `estimated-no-audio`.

## Layout

- `src/core/` — engine, toon material, post pipeline (ink edges, DOF, grade)
- `src/characters/` — stickman rig, 13 expressions, poses, character registry
- `src/environments/` — stadium, street, nature sets + procedural textures
- `src/lighting/` — 7 lighting presets with shadow rigs
- `src/camera/director.js` — shot interpolation, follow cams, FOV control
- `src/captions/` — word-by-word caption overlay (auto-fit, 70% height)
- `src/rendering/story.js` — scene manifest -> animated movie
- `scripts/` — render, align, plan, audio, mix/encode, QC
- `scenes/` — script and scene manifests
- `REFERENCE_ANALYSIS/`, `SKILL_INTEGRATION_REPORT.md`, `ARCHITECTURE.md`

## Output spec

1080x1920, 30 fps, H.264 + AAC, narration at -14 LUFS with ducked music bed.
