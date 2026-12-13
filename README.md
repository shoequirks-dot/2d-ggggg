# The Runner Who Rode a Car

A 37 s vertical (1080×1920, 30 fps) animated cartoon short about the 1904 Olympic
marathon in St. Louis, where Fred Lorz rode a car for eleven miles — and the actual
winner was fed strychnine, raw eggs and brandy by his own trainers. Flat bean-head
characters, painted 2D world, original music bed and sound effects mixed at 50 % of
the voiceover level.

## Files

- `out/the-runner-who-rode-a-car.mp4` — the finished video
- `voice.wav` — the narration (untouched), `final_mix.wav` — full mixed soundtrack
- `web/render.js` — the whole renderer: characters, scenes, cameras, effects
- `render.mjs` — frame renderer (`node render.mjs frames "0-1101" frames`)
- `audio.py` — synthesizes `music.wav` + `sfx.wav` stems
- `mix.py` — level-locked mix, master, and MP4 encode
- `sheet.py` — contact-sheet builder for look checks
- `work/PLAN.md` — shot plan with frame-accurate timings, `work/words.json` — word timestamps

## Rebuild

```bash
npm install canvas
python3 audio.py            # stems
node render.mjs frames "0-1101" frames   # ~1 min
python3 mix.py              # mix + encode to out/
```

Requires Node 22+, Python 3 with numpy/Pillow/imageio-ffmpeg (matplotlib for fonts).
