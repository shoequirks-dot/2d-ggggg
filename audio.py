#!/usr/bin/env python3
"""Synthesize music.wav (bed, stops at the twist) and sfx.wav for the short."""
import numpy as np, wave, sys

SR = 48000
DUR = 36.74
TWIST = 30.46          # "The real winner?" — music stops here
N = int(DUR * SR)

def write_wav(path, stereo):
    stereo = np.clip(stereo, -1, 1)
    pcm = (stereo * 32767).astype('<i2')
    with wave.open(path, 'w') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.T.reshape(-1, 2).tobytes() if stereo.shape[0] == 2 else pcm.tobytes())

def t_axis(dur): return np.arange(int(dur * SR)) / SR

def env_ad(n, a, d):
    e = np.ones(n)
    na, nd = max(1, int(a * SR)), max(1, int(d * SR))
    e[:na] = np.linspace(0, 1, na)
    e[n - nd:] *= np.linspace(1, 0, nd)
    return e

def pluck(freq, dur, vol=1.0):
    t = t_axis(dur)
    sig = (np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(4 * np.pi * freq * t)
           + 0.25 * np.sin(6 * np.pi * freq * t) + 0.12 * np.sin(8 * np.pi * freq * t))
    dec = np.exp(-t * 6.5)
    return sig * dec * vol * env_ad(len(t), 0.004, 0.02)

def kick(dur=0.16, vol=1.0):
    t = t_axis(dur)
    f = 110 * np.exp(-t * 22) + 38
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16) * vol

def snare(dur=0.14, vol=1.0):
    t = t_axis(dur)
    n = np.random.default_rng(7).standard_normal(len(t))
    n = np.diff(n, prepend=0)  # whiten
    e = np.exp(-t * 26)
    body = 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30)
    return (0.8 * n * e + body) * vol

def brass_pad(freqs, dur, vol=1.0):
    t = t_axis(dur)
    sig = np.zeros(len(t))
    for f in freqs:
        for det, amp in [(0.997, 0.3), (1.0, 0.5), (1.004, 0.3)]:
            sig += amp * np.sign(np.sin(2 * np.pi * f * det * t)) * 0.25
    # crude lowpass: moving average
    k = 48
    sig = np.convolve(sig, np.ones(k) / k, 'same')
    a = int(0.12 * SR)
    e = np.ones(len(t)); e[:a] = np.linspace(0, 1, a); e[-a:] *= np.linspace(1, 0, a)[::-1][::-1]
    return sig * e * vol

def drone(freq, dur, vol=1.0):
    t = t_axis(dur)
    sig = (np.sin(2 * np.pi * freq * t) + 0.6 * np.sin(2 * np.pi * freq * 1.5 * t)
           + 0.35 * np.sin(2 * np.pi * freq * 0.5 * t))
    trem = 0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t)
    e = env_ad(len(t), 0.4, 0.8)
    return sig * trem * e * vol

def place(buf, sig, t0, pan=0.0):
    i0 = int(t0 * SR)
    if i0 >= len(buf[0]): return
    seg = sig[:len(buf[0]) - i0]
    gl = np.sqrt(0.5 * (1 - pan)); gr = np.sqrt(0.5 * (1 + pan))
    buf[0][i0:i0 + len(seg)] += seg * gl * 1.414
    buf[1][i0:i0 + len(seg)] += seg * gr * 1.414

# ---------------- MUSIC ----------------
music = [np.zeros(N), np.zeros(N)]
BPM = 112.0
beat = 60.0 / BPM
# F major pentatonic-ish ragtime loop
F2, C3, F3, A3, C4, D4, F4, G4, A4, C5, D5, F5 = 87.31, 130.81, 174.61, 220.0, 261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 698.46
bassline = [F2, F2, C3, C3, F2, F2, C3, C3]
chords = [
    [F3, A3, C4], [F3, A3, C4], [C4, 130.81*2, 164.81], [C4, 130.81*2, 164.81],
    [F3, A3, C4], [D4, F3, A3], [C4, E4v := 164.81, G4], [C4, 164.81, G4],
]
mel_bars = [
    [F4, A4, C5, A4, F4, A4, C5, D5],
    [C5, A4, F4, A4, C5, A4, F4, 0],
    [E4v, G4, C5, G4, E4v, G4, C5, D5],
    [C5, A4, G4, A4, F4, 0, F4, 0],
]
nbars = int(TWIST / (4 * beat))
rngm = np.random.default_rng(11)
bar_full = 0
for bar in range(nbars):
    t0 = bar * 4 * beat
    if t0 >= TWIST: break
    bi = bar % 4
    for b in range(4):
        tb = t0 + b * beat
        if tb >= TWIST: break
        place(music, kick(0.16, 0.9), tb, 0.0)
        if b % 2 == 1: place(music, snare(0.14, 0.55), tb, 0.12)
        for e in range(2):
            te = tb + e * beat / 2
            if te >= TWIST: break
            bf = bassline[(b * 2 + e) % 8]
            place(music, pluck(bf, 0.42, 0.62), te, -0.15)
            m = mel_bars[bi][b * 2 + e]
            if m > 0: place(music, pluck(m, 0.34, 0.4), te, 0.22)
    place(music, brass_pad(chords[bi], 4 * beat * 0.96, 0.16), t0, 0.0)
# hard stop at twist
tw_i = int(TWIST * SR)
fade = int(0.05 * SR)
for ch in range(2):
    music[ch][tw_i - fade:tw_i] *= np.linspace(1, 0, fade)
    music[ch][tw_i:] = 0
# low drone under the night scenes
dr = drone(55.0, DUR - TWIST, 0.5)
place(music, dr, TWIST, 0.0)
write_wav('music.wav', np.stack(music))

# ---------------- SFX ----------------
sfx = [np.zeros(N), np.zeros(N)]
def rngs(s): return np.random.default_rng(s)

def engine(dur, vol=0.5, f0=52):
    t = t_axis(dur)
    wob = 1 + 0.06 * np.sin(2 * np.pi * 9 * t) + 0.04 * np.sin(2 * np.pi * 23 * t + 1)
    ph = 2 * np.pi * np.cumsum(f0 * wob) / SR
    sig = np.sign(np.sin(ph)) * 0.4 + np.sin(ph * 2) * 0.3
    sig = np.convolve(sig, np.ones(24) / 24, 'same') * env_ad(len(t), 0.08, 0.15)
    return sig * vol

def whoosh(dur=0.7, vol=1.0):
    t = t_axis(dur)
    n = rngs(3).standard_normal(len(t))
    n = np.convolve(n, np.ones(8) / 8, 'same')
    sweep = np.sin(np.pi * t / dur) ** 2
    return n * sweep * vol * 2.2

def cheer(dur, vol=1.0):
    n = rngs(5).standard_normal(int(dur * SR))
    n = np.convolve(n, np.ones(6) / 6, 'same')
    e = np.sin(np.pi * np.arange(len(n)) / len(n)) ** 0.7
    wob = 1 + 0.3 * np.sin(2 * np.pi * 5.3 * t_axis(dur))
    return n * e * wob * vol * 2.0

def pop(vol=1.0):
    t = t_axis(0.09)
    return np.sin(2 * np.pi * 1200 * t) * np.exp(-t * 60) * vol + rngs(9).standard_normal(len(t)) * np.exp(-t * 70) * vol * 0.5

def clink(vol=1.0):
    t = t_axis(0.5)
    sig = np.sin(2 * np.pi * 2450 * t) * np.exp(-t * 12) + 0.6 * np.sin(2 * np.pi * 3620 * t) * np.exp(-t * 16)
    return sig * vol

def crack(vol=1.0):
    t = t_axis(0.12)
    n = rngs(13).standard_normal(len(t)) * np.exp(-t * 55)
    th = np.sin(2 * np.pi * 320 * t) * np.exp(-t * 30) * 0.7
    return (n * 1.6 + th) * vol

def slosh(vol=1.0):
    t = t_axis(0.5)
    n = rngs(17).standard_normal(len(t))
    n = np.convolve(n, np.ones(40) / 40, 'same')
    e = np.sin(np.pi * t / 0.5)
    return n * e * vol * 2.4

def boom(vol=1.0, f0=60):
    t = t_axis(1.2)
    f = f0 * np.exp(-t * 5) + 32
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2) * vol

def sad_note(vol=1.0):
    out = np.zeros(int(1.4 * SR))
    for i, (f, d) in enumerate([(311.1, 0.45), (277.2, 0.5), (233.1, 0.6)]):
        s = pluck(f, d, 0.5) * (0.8 + 0.2 * i)
        place([out, out.copy()], s, i * 0.42) if False else None
        i0 = int(i * 0.42 * SR); out[i0:i0 + len(s)] += s[:len(out) - i0]
    return out * vol

def squeak(vol=1.0):
    t = t_axis(0.35)
    f = 2600 + 900 * np.sin(2 * np.pi * 11 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * vol * 0.5

def whistle(vol=1.0):
    t = t_axis(0.55)
    return (np.sin(2 * np.pi * 2100 * t) + 0.4 * np.sin(2 * np.pi * 2740 * t)) * env_ad(len(t), 0.01, 0.12) * vol * 0.5

def gasp(vol=1.0):
    t = t_axis(0.9)
    n = rngs(21).standard_normal(len(t))
    n = np.convolve(n, np.ones(10) / 10, 'same')
    e = np.exp(-((t - 0.18) ** 2) / 0.012) + 0.5 * np.exp(-((t - 0.42) ** 2) / 0.02)
    return n * e * vol * 2.2

def snap(vol=1.0):
    t = t_axis(0.1)
    return (rngs(25).standard_normal(len(t)) * np.exp(-t * 90) * 2.0
            + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 60) * 0.8) * vol

# cue table (times in seconds, from words.json)
place(sfx, engine(6.3, 0.40), 0.0, 0.1)                    # hook: idling car
place(sfx, whistle(0.6), 6.9, 0.0)                          # start line
place(sfx, cheer(4.4, 0.42), 6.95, 0.1)                     # crowd murmur swell
place(sfx, boom(0.9, 45) * 0.5, 11.85, -0.1)                # cramp thud
place(sfx, engine(5.9, 0.30, 58), 11.9, 0.25)               # car approaching
place(sfx, clink(0.7) * 0.4, 13.28, 0.3)                    # horn-ish honk
for i, f_ in enumerate([2200, 1800]):
    t = t_axis(0.2)
    place(sfx, np.sin(2 * np.pi * f_ * t) * env_ad(len(t), 0.01, 0.1) * 0.3, 13.30 + i * 0.18, 0.3)
place(sfx, whoosh(0.8, 0.9), 14.5, 0.15)                    # ride: car sweeps in
place(sfx, engine(3.2, 0.42, 64), 14.55, 0.1)               # cruising
place(sfx, cheer(2.7, 0.6), 17.9, 0.0)                      # stadium cheer swell
place(sfx, snap(1.0), 19.68, 0.0)                           # tape breaks
place(sfx, pop(0.9), 21.00, 0.2)                            # camera flashes
place(sfx, pop(0.9), 21.53, -0.2)
place(sfx, sad_note(0.5), 23.28, 0.0)                       # judges: low "hmm"
place(sfx, squeak(0.8), 24.90, 0.3)                         # the rat
place(sfx, gasp(0.8), 25.40, 0.0)                           # confession gasp
place(sfx, sad_note(0.4), 27.50, 0.1)
place(sfx, boom(1.4, 55), 30.46, 0.0)                       # TWIST sting
place(sfx, clink(0.6), 31.65, 0.2)                          # bottle on table
place(sfx, crack(0.9), 33.30, -0.2)                         # raw egg
place(sfx, slosh(0.8), 34.45, 0.15)                         # brandy pour
place(sfx, boom(1.0, 40) * 0.8, 35.85, 0.0)                 # final hit
write_wav('sfx.wav', np.stack(sfx))
print('stems written: music.wav, sfx.wav')
