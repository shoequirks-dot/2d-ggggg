#!/usr/bin/env python3
import json
import os
import wave

import numpy as np

ROOT = os.path.dirname(__file__)
with open(os.path.join(ROOT, 'work', 'voice_timing.json'), encoding='utf-8') as timing_file:
    TIMING = json.load(timing_file)

SAMPLE_RATE = 48000
DURATION = float(TIMING['duration_seconds'])
TOTAL_SAMPLES = int(round(DURATION * SAMPLE_RATE))
OUTPUT_DIR = os.path.join(ROOT, 'output', 'kokoro')
RNG = np.random.default_rng(7)


def tone(freq, duration, amplitude=0.2, wave_type='sine', fade_in=0.01, fade_out=0.1):
    count = max(1, int(SAMPLE_RATE * duration))
    time = np.arange(count) / SAMPLE_RATE
    if wave_type == 'triangle':
        signal = 2 * np.abs(2 * ((time * freq) % 1) - 1) - 1
    elif wave_type == 'soft_square':
        signal = np.tanh(3 * np.sin(2 * np.pi * freq * time))
    else:
        signal = np.sin(2 * np.pi * freq * time)
    envelope = np.ones(count)
    attack = min(count, int(fade_in * SAMPLE_RATE))
    release = min(count, int(fade_out * SAMPLE_RATE))
    if attack:
        envelope[:attack] = np.linspace(0, 1, attack)
    if release:
        envelope[-release:] *= np.linspace(1, 0, release)
    return amplitude * signal * envelope


def noise(duration, amplitude=0.1, low_pass=5):
    count = max(1, int(SAMPLE_RATE * duration))
    signal = RNG.normal(0, 1, count)
    if low_pass > 1:
        signal = np.convolve(signal, np.ones(low_pass) / low_pass, mode='same')
    envelope = np.sin(np.linspace(0, np.pi, count)) ** 2
    return amplitude * signal * envelope


def add(track, signal, start_seconds):
    start = int(round(start_seconds * SAMPLE_RATE))
    if start >= TOTAL_SAMPLES:
        return
    end = min(TOTAL_SAMPLES, start + len(signal))
    if end > start:
        track[start:end] += signal[:end - start]


def write_wav(filename, samples):
    samples = np.asarray(samples, dtype=np.float64)
    peak = float(np.max(np.abs(samples))) if samples.size else 0.0
    if peak > 0:
        samples = samples / peak * 0.9
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
    with wave.open(filename, 'w') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(SAMPLE_RATE)
        output.writeframes(pcm.tobytes())
    print(f'Wrote {filename} ({len(samples) / SAMPLE_RATE:.3f}s)')


def create_background_music():
    music = np.zeros(TOTAL_SAMPLES)
    chords = [
        [146.83, 174.61, 220.00],
        [116.54, 146.83, 174.61],
        [98.00, 116.54, 146.83],
        [110.00, 138.59, 164.81],
    ]
    segment_length = 2.4
    for index, start in enumerate(np.arange(0, DURATION, segment_length)):
        chord = chords[index % len(chords)]
        for freq in chord:
            add(music, tone(freq, min(segment_length, DURATION - start), 0.055, 'sine', 0.35, 0.55), start)
    twist = float(TIMING['segments'][5]['first_word_start'])
    ostinato = [293.66, 349.23, 440.00, 349.23, 261.63, 329.63, 392.00, 329.63]
    for index, start in enumerate(np.arange(0, twist, 0.6)):
        pluck = tone(ostinato[index % len(ostinato)], 0.48, 0.12, 'triangle', 0.005, 0.4)
        pluck *= np.exp(-np.arange(len(pluck)) / (SAMPLE_RATE * 0.16))
        add(music, pluck, start)
    fade_start = int(twist * SAMPLE_RATE)
    if fade_start < TOTAL_SAMPLES:
        fade_length = min(TOTAL_SAMPLES - fade_start, int(0.35 * SAMPLE_RATE))
        music[fade_start:fade_start + fade_length] *= np.linspace(1, 0, fade_length)
        music[fade_start + fade_length:] = 0
    for freq in [73.42, 110.00]:
        drone = tone(freq, DURATION - twist, 0.045, 'sine', 0.8, 1.2)
        add(music, drone, twist)
    return music


def create_sfx():
    sfx = np.zeros(TOTAL_SAMPLES)
    beats = TIMING['segments']
    add(sfx, noise(0.55, 0.16, 9), 0.12)
    add(sfx, tone(523.25, 0.8, 0.12, 'sine', 0.01, 0.7), beats[1]['first_word_start'])
    add(sfx, tone(783.99, 0.65, 0.07, 'sine', 0.01, 0.6), beats[1]['first_word_start'] + 0.08)
    add(sfx, noise(1.1, 0.18, 35), beats[2]['first_word_start'])
    for index in range(5):
        start = beats[3]['first_word_start'] + index * 0.55
        add(sfx, tone(82.41, 0.16, 0.16, 'sine', 0.005, 0.12), start)
        add(sfx, noise(0.12, 0.08, 12), start + 0.03)
    add(sfx, noise(2.0, 0.1, 55), beats[4]['first_word_start'])
    add(sfx, tone(196.00, 1.4, 0.07, 'sine', 0.3, 1.0), beats[5]['first_word_start'])
    add(sfx, tone(246.94, 1.2, 0.06, 'sine', 0.2, 0.9), beats[6]['first_word_start'])
    for freq in [261.63, 329.63, 392.00, 523.25]:
        add(sfx, tone(freq, 1.8, 0.055, 'sine', 0.08, 1.4), beats[7]['first_word_start'])
    return sfx


def main():
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    print(f"Generating stems for {DURATION:.3f}s at {SAMPLE_RATE} Hz")
    write_wav(os.path.join(OUTPUT_DIR, 'music.wav'), create_background_music())
    write_wav(os.path.join(OUTPUT_DIR, 'sfx.wav'), create_sfx())


if __name__ == '__main__':
    main()
