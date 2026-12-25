#!/usr/bin/env python3
"""Generate a light, upbeat royalty-free-style music bed (procedural).

Usage: python3 scripts/audio.py <duration_s> <out.wav>
Synthesizes a quiet marimba-ish pluck pattern + soft bass, 120 BPM.
Voice level is preserved by mixing at -20 dBFS (ducking happens in mix.py).
"""
import sys
import wave

import numpy as np

SR = 44100


def pluck(freq, dur, vol=1.0):
    t = np.linspace(0, dur, int(SR * dur), False)
    env = np.exp(-t * 6.0) * (1 - np.exp(-t * 400))
    tone = (np.sin(2 * np.pi * freq * t)
            + 0.35 * np.sin(4 * np.pi * freq * t)
            + 0.12 * np.sin(6 * np.pi * freq * t))
    return tone * env * vol


def note_hz(semi):
    return 440.0 * 2 ** (semi / 12.0)


def main():
    dur = float(sys.argv[1])
    out = sys.argv[2]
    bpm = 120.0
    beat = 60.0 / bpm
    total = int(SR * dur)
    mix = np.zeros(total)

    # C major-ish progression: C G Am F (2 bars each), plucks on 8ths
    chords = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]
    bar = beat * 4
    t = 0.0
    ci = 0
    rng = np.random.default_rng(7)
    while t < dur:
        ch = chords[ci % len(chords)]
        for e in range(8):
            start = t + e * beat / 2
            if start >= dur:
                break
            semi = 12 + ch[e % 3] + (12 if e % 4 == 3 else 0)
            s = int(start * SR)
            tone = pluck(note_hz(semi), 0.45, 0.5 + 0.2 * rng.random())
            endk = min(total, s + len(tone))
            mix[s:endk] += tone[: endk - s]
        for e in range(4):
            start = t + e * beat
            if start >= dur:
                break
            s = int(start * SR)
            tone = pluck(note_hz(ch[0] - 24), 0.5, 0.6)
            endk = min(total, s + len(tone))
            mix[s:endk] += tone[: endk - s]
        t += bar * 2
        ci += 1

    peak = np.abs(mix).max() or 1.0
    mix = mix / peak * 0.2  # quiet bed
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "w") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"music bed {dur:.1f}s -> {out}")


if __name__ == "__main__":
    main()
