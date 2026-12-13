#!/usr/bin/env python3
"""Mix voice + music + sfx at the skill's level spec, master, and encode the MP4.
Music: exactly 50% of voice gated RMS (-6 dB). SFX: 50%, peaks capped at 0.7x voice peak.
Master: one linear gain toward -14 LUFS (RMS proxy -18 dBFS) + -1 dBFS peak limiter."""
import numpy as np, wave, subprocess, sys, os

SR = 48000
FFMPEG = __import__('imageio_ffmpeg').get_ffmpeg_exe()

def read_wav(path):
    with wave.open(path) as w:
        sr, nch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768.0
    if nch > 1: a = a.reshape(-1, nch).mean(axis=1)
    return a, sr

def resample(a, sr0, sr1=SR):
    if sr0 == sr1: return a
    m = int(len(a) * sr1 / sr0)
    return np.interp(np.linspace(0, len(a) - 1, m), np.arange(len(a)), a)

def gated_rms(a, frame=0.05, thresh_db=-45):
    win = int(frame * SR)
    n = len(a) // win
    fr = a[:n * win].reshape(n, win)
    ms = (fr ** 2).mean(axis=1)
    db = 10 * np.log10(ms + 1e-12)
    act = ms[db > (db.max() + thresh_db)]
    if len(act) == 0: act = ms
    return float(np.sqrt(act.mean()))

voice, sr_v = read_wav('voice.wav')
voice = resample(voice, sr_v)
music, sr_m = read_wav('music.wav'); music = resample(music, sr_m)
sfx, sr_s = read_wav('sfx.wav'); sfx = resample(sfx, sr_s)

L = max(len(voice), len(music), len(sfx))
def pad(a): return np.pad(a, (0, L - len(a)))
voice, music, sfx = pad(voice), pad(music), pad(sfx)

vrms = gated_rms(voice)
vpeak = np.abs(voice).max()
mrms = gated_rms(music)
srms = gated_rms(sfx)
gm = 0.5 * vrms / mrms
gs = min(0.5 * vrms / srms, 0.7 * vpeak / max(np.abs(sfx).max(), 1e-9))

mix = voice + music * gm + sfx * gs

# master: one linear gain toward target, then peak limiter at -1 dBFS
mrms_mix = gated_rms(mix)
target = 10 ** (-18 / 20)          # RMS proxy for -14 LUFS
gain = target / mrms_mix
mix *= gain
LIMIT = 10 ** (-1 / 20)
over = np.abs(mix) > LIMIT
if over.any():
    # simple look-ahead-free limiter with smooth knee
    m = np.abs(mix)
    gr = np.ones_like(m)
    mask = m > LIMIT * 0.85
    gr[mask] = np.clip(LIMIT / np.maximum(m[mask], 1e-9), 0, 1) ** 0.5
    # smooth the gain reduction curve
    k = int(0.004 * SR)
    gr = np.convolve(gr, np.ones(k) / k, 'same')
    mix *= gr
mix = np.clip(mix, -LIMIT, LIMIT)

stereo = np.stack([mix, mix])
pcm = (np.clip(stereo, -1, 1) * 32767).astype('<i2')
with wave.open('final_mix.wav', 'w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.T.reshape(-1, 2).tobytes())

print(f'voice gated RMS: {20*np.log10(vrms):.1f} dBFS, peak {20*np.log10(vpeak):.1f} dBFS')
print(f'music level vs voice: {20*np.log10(gm*mrms/vrms):+.1f} dB (target -6.0)')
print(f'sfx   level vs voice: {20*np.log10(gs*srms/vrms):+.1f} dB (target <= -6.0)')
print(f'master gain: {20*np.log10(gain):+.1f} dB, peaks <= {20*np.log10(LIMIT):.0f} dBFS')

# encode
if os.path.isdir('frames') and len(os.listdir('frames')) > 0:
    cmd = [FFMPEG, '-y', '-framerate', '30', '-i', 'frames/f%04d.jpg',
           '-i', 'final_mix.wav', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
           '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
           '-c:a', 'aac', '-b:a', '192k', '-shortest', 'out/the-runner-who-rode-a-car.mp4']
    os.makedirs('out', exist_ok=True)
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print('FFMPEG ERROR:', r.stderr[-1500:]); sys.exit(1)
    print('encoded: out/the-runner-who-rode-a-car.mp4')
else:
    print('frames/ not ready — mix written, encode skipped')
