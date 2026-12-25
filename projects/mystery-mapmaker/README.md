# The Mapmaker of Impossible Places

An original 18.9-second vertical (9:16) code-only animated short with continuous Kokoro narration.

## Deliverable

- `output/the-mapmaker-kokoro.mp4` — 1080×1920, 30 fps, H.264/AAC, 567 frames.
- `output/qc-sheet-kokoro.jpg` — contact sheet extracted from the final MP4.
- `work/voice.wav` — continuous Kokoro-82M / af_heart narration at 24 kHz.
- `output/kokoro/final_mix.wav` — locked stereo mix at 48 kHz.

The earlier `output/the-mapmaker.mp4` is the previous fallback cut and is not the Kokoro-timed deliverable.

## Pipeline

1. `generate_voice.py` generates one continuous narration take with the official `hexgrad/Kokoro-82M` repository and writes `work/voice_timing.json` and `work/kokoro_words.json`.
2. `beats.json` and `oner-beats.json` contain the eight Atlas-informed shots retimed to that take.
3. `audio.py` writes only music and SFX stems to `output/kokoro/`; it does not synthesize narration.
4. `mix.py` locks music to −6 dB versus voice gated RMS, caps SFX, applies one linear master gain and a peak limiter, and can encode the frame sequence.
5. `render_video.py` renders the 567 frames to a separate `output/frames-kokoro/` directory and encodes the MP4.

The packaged cartoon skill kit was unavailable, so this project uses the existing deterministic PIL renderer as a disclosed fallback. No external stock or AI image/video generation is used.

## Run

```bash
cd projects/mystery-mapmaker
python3 audio.py
python3 mix.py
python3 render_video.py
```

`generate_voice.py` requires the Kokoro virtual environment and its model dependencies; the narration is already checked in, so it does not need to be regenerated for a picture or mix revision.

## QC

The final encoded MP4 was checked with FFmpeg:

- Duration: 18.90 seconds; 567 video frames; 1080×1920 at 30 fps.
- Black detection: no events.
- Freeze detection (`n=0.001`, `d=0.4`): no events.
- EBU R128 integrated loudness: −13.9 LUFS.
- True peak: −1.0 dBFS.
- Final contact sheet reviewed for readable captions, visible heads, and absence of the debug frame overlay.

## Reference note

The supplied YouTube reference Shorts were not accessible, so no reference-video analysis is claimed. See `reference-breakdown.md`.
