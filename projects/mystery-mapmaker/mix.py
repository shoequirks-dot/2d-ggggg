#!/usr/bin/env python3
import os
import subprocess
import sys
import wave

import imageio_ffmpeg
import numpy as np

ROOT = os.path.dirname(__file__)
SR = 48000
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def read_wav(path):
    with wave.open(path) as source:
        sample_rate = source.getframerate()
        channels = source.getnchannels()
        frames = source.getnframes()
        raw = source.readframes(frames)
    samples = np.frombuffer(raw, dtype='<i2').astype(np.float64) / 32768.0
    if channels > 1:
        samples = samples.reshape(-1, channels).mean(axis=1)
    return samples, sample_rate


def resample(samples, source_rate, target_rate=SR):
    if source_rate == target_rate:
        return samples
    count = int(len(samples) * target_rate / source_rate)
    return np.interp(np.linspace(0, len(samples) - 1, count), np.arange(len(samples)), samples)


def gated_rms(samples, frame=0.05, threshold_db=-45):
    width = int(frame * SR)
    count = len(samples) // width
    if count == 0:
        return float(np.sqrt(np.mean(samples ** 2)) + 1e-12)
    frames = samples[:count * width].reshape(count, width)
    mean_squares = (frames ** 2).mean(axis=1)
    db = 10 * np.log10(mean_squares + 1e-12)
    active = mean_squares[db > (db.max() + threshold_db)]
    if len(active) == 0:
        active = mean_squares
    return float(np.sqrt(active.mean()))


voice, voice_rate = read_wav(os.path.join(ROOT, 'work', 'voice.wav'))
music, music_rate = read_wav(os.path.join(ROOT, 'output', 'kokoro', 'music.wav'))
sfx, sfx_rate = read_wav(os.path.join(ROOT, 'output', 'kokoro', 'sfx.wav'))
voice = resample(voice, voice_rate)
music = resample(music, music_rate)
sfx = resample(sfx, sfx_rate)
length = max(len(voice), len(music), len(sfx))
voice = np.pad(voice, (0, length - len(voice)))
music = np.pad(music, (0, length - len(music)))
sfx = np.pad(sfx, (0, length - len(sfx)))

voice_rms = gated_rms(voice)
voice_peak = float(np.abs(voice).max())
music_rms = gated_rms(music)
sfx_rms = gated_rms(sfx)
music_gain = 0.5 * voice_rms / max(music_rms, 1e-12)
sfx_gain = min(0.5 * voice_rms / max(sfx_rms, 1e-12), 0.7 * voice_peak / max(float(np.abs(sfx).max()), 1e-12))
mix = voice + music * music_gain + sfx * sfx_gain
mix_rms = gated_rms(mix)
target_rms = 10 ** (-16.5 / 20)
master_gain = target_rms / max(mix_rms, 1e-12)
mix *= master_gain
limit = 10 ** (-1 / 20)
magnitude = np.abs(mix)
gain_reduction = np.ones_like(mix)
mask = magnitude > limit * 0.85
gain_reduction[mask] = np.clip(limit / np.maximum(magnitude[mask], 1e-12), 0, 1) ** 0.5
smoothing = int(0.004 * SR)
if smoothing > 1:
    gain_reduction = np.convolve(gain_reduction, np.ones(smoothing) / smoothing, mode='same')
mix = np.clip(mix * gain_reduction, -limit, limit)
stereo = np.stack([mix, mix], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype('<i2')
final_path = os.path.join(ROOT, 'output', 'kokoro', 'final_mix.wav')
os.makedirs(os.path.dirname(final_path), exist_ok=True)
with wave.open(final_path, 'w') as output:
    output.setnchannels(2)
    output.setsampwidth(2)
    output.setframerate(SR)
    output.writeframes(pcm.reshape(-1).tobytes())

print(f'voice gated RMS: {20 * np.log10(voice_rms):.1f} dBFS, peak {20 * np.log10(voice_peak):.1f} dBFS')
print(f'music level vs voice: {20 * np.log10(music_gain * music_rms / voice_rms):+.1f} dB (target -6.0)')
print(f'sfx level vs voice: {20 * np.log10(sfx_gain * sfx_rms / voice_rms):+.1f} dB (target <= -6.0)')
print(f'master gain: {20 * np.log10(master_gain):+.1f} dB, peaks <= {20 * np.log10(limit):.0f} dBFS')
print(f'Wrote {final_path}')

frames_dir = os.path.join(ROOT, 'output', 'frames-kokoro')
if os.path.isdir(frames_dir) and any(name.endswith('.png') for name in os.listdir(frames_dir)):
    video_path = os.path.join(ROOT, 'output', 'the-mapmaker-kokoro.mp4')
    command = [
        FFMPEG, '-y', '-framerate', '30', '-i', os.path.join(frames_dir, 'frame_%04d.png'),
        '-i', final_path, '-c:v', 'libx264', '-crf', '17', '-preset', 'slow',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k',
        '-shortest', video_path,
    ]
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0:
        print('FFMPEG ERROR:', result.stderr[-1500:])
        sys.exit(1)
    print(f'Encoded {video_path}')
else:
    print('Kokoro frame sequence not ready; mix written, encode skipped')
