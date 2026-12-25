# The Mapmaker of Impossible Places

A 24-second vertical (9:16) code-only animated short created with HTML5 Canvas and JavaScript.

## Concept

A documentary-style short about Elias Vane, a mapmaker who charts places that don't exist — impossible cities, looping streets, and horizons that shouldn't be there.

## Atlas Terms Used

Every visual element maps to PromptingAtlas terminology:

- **Character**: Lanky Proportions, Mentor Figure, Side-Eye, Asymmetric Smile, Signature Prop (brass compass)
- **Environment**: Dark Academia, Clerestory windows, Wainscoting, Perimeter Blocks, Gridiron Plan, U-Shaped Valley
- **Animation**: Anticipation, Ease In and Out, Eye Dart, Delayed Blink, Orbit Motion
- **Color**: Analogous Colors (deep blues/purples), Warm Palette accents, Monochromatic
- **Illustration**: Line Art, Hatching, Cross-Hatching, Stippling
- **Art History**: Surrealism, Tenebrism

## Files

- `_brain/skill-manifest.md` — Skill inventory
- `_brain/prompting-atlas-skill.md` — Atlas term library
- `_brain/atlas-rules.json` — Enforcement rules
- `beats.json` — Shot-by-shot plan with Atlas terms
- `src/index.html` — Canvas animation with audio (open in browser)
- `audio.py` — Audio generation script (numpy synthesis)
- `serve.py` — Local HTTP server
- `output/audio/` — Generated audio files (music, sfx, narration, mix)

## Run

```bash
python3 serve.py
# Open http://localhost:8090/src/index.html
```

## Controls

- **Play** — Start animation (with audio if enabled)
- **Pause** — Pause animation and audio
- **Reset** — Return to frame 0
- **Audio On/Off** — Toggle synthesized soundtrack

## Audio

Generated with numpy synthesis (`audio.py`):
- **Music**: Dark Academia ambient — C minor pedal point, ostinato arpeggios, shimmer notes
- **SFX**: Paper rustle, chimes, low rumble, echoing footsteps, wind, magical hum
- **Narration**: Syllabic tone patterns following spoken line rhythm (not TTS)

Audio files: `output/audio/{music,sfx,narration,final_mix}.wav` (44.1kHz, 24s)

## Technical Notes

- 540x960 canvas (9:16 aspect ratio, scales to 1080x1920)
- 30 FPS, 720 total frames (24 seconds)
- Deterministic rendering (same frame = same output)
- Ink outline style: 3px uniform dark outlines
- Safe zone: x: 15-85%, y: 20-75%
- Caption band: lower third (y: 70-95%)

## Limitations

- Narration is synthesized tones, not TTS speech (no TTS engine in sandbox)
- No video encoding (browser-only playback, no ffmpeg)
- Simplified character rig (basic shapes, not full skeletal)
- No YouTube reference analysis (network restricted)
