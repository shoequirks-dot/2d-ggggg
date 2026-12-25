#!/usr/bin/env python3
"""
Audio generation for 'The Mapmaker of Impossible Places'
Creates synthesized music, SFX, and narration tones using numpy.

Atlas Terms mapped to audio:
- Sound Design: Reverb, Delay, Low-Pass Filter, Ambient textures
- Music Composition: Ostinato, Pedal Point, Minor Triad, Crescendo
- Animation timing: beats synchronized to visual beats
"""
import numpy as np
import wave
import struct
import os

SAMPLE_RATE = 44100
DURATION = 24.0  # seconds (720 frames @ 30fps)
TOTAL_SAMPLES = int(SAMPLE_RATE * DURATION)

# Note frequencies
NOTE_FREQS = {
    'C2': 65.41, 'D2': 73.42, 'E2': 82.41, 'F2': 87.31, 'G2': 98.00, 'A2': 110.00, 'B2': 123.47,
    'C3': 130.81, 'D3': 146.83, 'E3': 164.81, 'F3': 174.61, 'G3': 196.00, 'A3': 220.00, 'B3': 246.94,
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
    'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
    'C6': 1046.50, 'D6': 1174.66, 'E6': 1318.51
}


def generate_tone(freq, duration, amplitude=0.3, wave_type='sine', fade_in=0.01, fade_out=0.1):
    """Generate a tone with ADSR envelope."""
    t = np.linspace(0, duration, int(SAMPLE_RATE * duration))
    
    if wave_type == 'sine':
        signal = np.sin(2 * np.pi * freq * t)
    elif wave_type == 'triangle':
        signal = 2 * np.abs(2 * ((freq * t) % 1) - 1) - 1
    elif wave_type == 'sawtooth':
        signal = 2 * ((freq * t) % 1) - 1
    elif wave_type == 'square':
        signal = np.sign(np.sin(2 * np.pi * freq * t))
    else:
        signal = np.sin(2 * np.pi * freq * t)
    
    # Apply envelope
    envelope = np.ones_like(t)
    fade_in_samples = int(fade_in * SAMPLE_RATE)
    fade_out_samples = int(fade_out * SAMPLE_RATE)
    
    if fade_in_samples > 0:
        envelope[:fade_in_samples] = np.linspace(0, 1, fade_in_samples)
    if fade_out_samples > 0:
        envelope[-fade_out_samples:] = np.linspace(1, 0, fade_out_samples)
    
    return signal * envelope * amplitude


def generate_noise(duration, amplitude=0.1, filter_type='lowpass', cutoff=1000):
    """Generate noise with filtering."""
    n_samples = int(SAMPLE_RATE * duration)
    noise = np.random.randn(n_samples)
    
    # Simple low-pass filter (moving average)
    if filter_type == 'lowpass':
        window_size = max(1, int(SAMPLE_RATE / cutoff))
        noise = np.convolve(noise, np.ones(window_size) / window_size, mode='same')
    
    return noise * amplitude


def add_reverb(signal, decay=0.3, delays=[0.03, 0.07, 0.11]):
    """Simple reverb using delayed copies."""
    output = signal.copy()
    for delay in delays:
        delay_samples = int(delay * SAMPLE_RATE)
        if delay_samples < len(signal):
            delayed = np.zeros_like(signal)
            delayed[delay_samples:] = signal[:-delay_samples] * decay
            output += delayed
    return output


def create_background_music():
    """Create ambient background music - Dark Academia / Liminal Space mood."""
    music = np.zeros(TOTAL_SAMPLES)
    
    # Pedal Point: sustained low C note throughout
    pedal = generate_tone(NOTE_FREQS['C2'], DURATION, amplitude=0.15, wave_type='sine', fade_in=2.0, fade_out=2.0)
    music[:len(pedal)] += pedal
    
    # Ostinato pattern: repeating minor chord arpeggio
    # C minor triad: C, Eb, G
    chord_notes = [NOTE_FREQS['C3'], NOTE_FREQS['E3'] * 0.89, NOTE_FREQS['G3']]  # C, Eb (approximated), G
    
    # Play arpeggio every 2 seconds
    for i in range(0, int(DURATION), 2):
        start_sample = int(i * SAMPLE_RATE)
        for j, freq in enumerate(chord_notes):
            note_start = start_sample + int(j * 0.3 * SAMPLE_RATE)
            note_duration = 0.8
            note = generate_tone(freq, note_duration, amplitude=0.1, wave_type='triangle', fade_in=0.05, fade_out=0.3)
            note_end = min(note_start + len(note), TOTAL_SAMPLES)
            if note_end > note_start:
                music[note_start:note_end] += note[:note_end - note_start]
    
    # Add high shimmer notes (mystical atmosphere)
    shimmer_notes = [NOTE_FREQS['C5'], NOTE_FREQS['E5'], NOTE_FREQS['G5'], NOTE_FREQS['C6']]
    for i in range(0, int(DURATION), 4):
        start_sample = int(i * SAMPLE_RATE)
        freq = shimmer_notes[(i // 4) % len(shimmer_notes)]
        shimmer = generate_tone(freq, 1.5, amplitude=0.05, wave_type='sine', fade_in=0.5, fade_out=1.0)
        shimmer = add_reverb(shimmer, decay=0.4)
        shimmer_end = min(start_sample + len(shimmer), TOTAL_SAMPLES)
        if shimmer_end > start_sample:
            music[start_sample:shimmer_end] += shimmer[:shimmer_end - start_sample]
    
    return music


def create_sfx():
    """Create sound effects synchronized to beats."""
    sfx = np.zeros(TOTAL_SAMPLES)
    
    # Beat 1 (0-3s): Paper rustle
    paper_noise = generate_noise(1.0, amplitude=0.15, filter_type='lowpass', cutoff=2000)
    paper_env = np.exp(-np.linspace(0, 5, len(paper_noise)))
    paper_rustle = paper_noise * paper_env
    sfx[int(0.5 * SAMPLE_RATE):int(0.5 * SAMPLE_RATE) + len(paper_rustle)] += paper_rustle[:TOTAL_SAMPLES - int(0.5 * SAMPLE_RATE)]
    
    # Beat 2 (3-6s): Soft chime as lines glow
    chime = generate_tone(NOTE_FREQS['E5'], 1.0, amplitude=0.2, wave_type='sine', fade_in=0.01, fade_out=0.8)
    chime = add_reverb(chime, decay=0.5)
    sfx[int(4.0 * SAMPLE_RATE):int(4.0 * SAMPLE_RATE) + len(chime)] += chime[:TOTAL_SAMPLES - int(4.0 * SAMPLE_RATE)]
    
    # Beat 3 (6-9s): Low rumble (city emerging)
    rumble = generate_tone(NOTE_FREQS['C2'], 2.0, amplitude=0.25, wave_type='sine', fade_in=0.5, fade_out=1.0)
    rumble += generate_noise(2.0, amplitude=0.1, filter_type='lowpass', cutoff=200)
    sfx[int(6.5 * SAMPLE_RATE):int(6.5 * SAMPLE_RATE) + len(rumble)] += rumble[:TOTAL_SAMPLES - int(6.5 * SAMPLE_RATE)]
    
    # Beat 4 (9-12s): Echoing footsteps
    for i in range(3):
        footstep_time = 9.5 + i * 0.8
        footstep = generate_noise(0.1, amplitude=0.2, filter_type='lowpass', cutoff=500)
        footstep_env = np.exp(-np.linspace(0, 10, len(footstep)))
        footstep = footstep * footstep_env
        # Add echo
        footstep = add_reverb(footstep, decay=0.3, delays=[0.15, 0.3])
        start = int(footstep_time * SAMPLE_RATE)
        end = min(start + len(footstep), TOTAL_SAMPLES)
        if end > start:
            sfx[start:end] += footstep[:end - start]
    
    # Beat 5 (12-15s): Wind howling
    wind = generate_noise(3.0, amplitude=0.12, filter_type='lowpass', cutoff=800)
    # Modulate wind with slow LFO
    t_wind = np.linspace(0, 3.0, len(wind))
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * 0.3 * t_wind)
    wind = wind * lfo
    wind_env = np.sin(np.linspace(0, np.pi, len(wind)))
    wind = wind * wind_env
    sfx[int(12.5 * SAMPLE_RATE):int(12.5 * SAMPLE_RATE) + len(wind)] += wind[:TOTAL_SAMPLES - int(12.5 * SAMPLE_RATE)]
    
    # Beat 6 (15-18s): Music swell (crescendo)
    swell_notes = [NOTE_FREQS['C4'], NOTE_FREQS['E4'], NOTE_FREQS['G4'], NOTE_FREQS['C5']]
    for i, freq in enumerate(swell_notes):
        swell_time = 15.0 + i * 0.4
        swell = generate_tone(freq, 1.5, amplitude=0.15 + i * 0.03, wave_type='triangle', fade_in=0.3, fade_out=0.5)
        start = int(swell_time * SAMPLE_RATE)
        end = min(start + len(swell), TOTAL_SAMPLES)
        if end > start:
            sfx[start:end] += swell[:end - start]
    
    # Beat 7 (18-21s): Magical hum
    hum_freq = NOTE_FREQS['A4']
    hum = generate_tone(hum_freq, 2.5, amplitude=0.12, wave_type='sine', fade_in=0.5, fade_out=1.0)
    # Add slight vibrato
    t_hum = np.linspace(0, 2.5, len(hum))
    vibrato = 1 + 0.02 * np.sin(2 * np.pi * 5 * t_hum)
    hum = hum * vibrato
    hum = add_reverb(hum, decay=0.4)
    sfx[int(18.5 * SAMPLE_RATE):int(18.5 * SAMPLE_RATE) + len(hum)] += hum[:TOTAL_SAMPLES - int(18.5 * SAMPLE_RATE)]
    
    # Beat 8 (21-24s): Music resolve
    resolve_chord = [NOTE_FREQS['C3'], NOTE_FREQS['E3'], NOTE_FREQS['G3'], NOTE_FREQS['C4']]
    for freq in resolve_chord:
        note = generate_tone(freq, 2.5, amplitude=0.1, wave_type='triangle', fade_in=0.1, fade_out=1.5)
        start = int(21.0 * SAMPLE_RATE)
        end = min(start + len(note), TOTAL_SAMPLES)
        if end > start:
            sfx[start:end] += note[:end - start]
    
    return sfx


def create_narration_tones():
    """Create narration-like tones following the spoken line rhythm.
    Since TTS is unavailable, we create melodic 'voice-like' tones
    that follow the cadence of each spoken line."""
    narration = np.zeros(TOTAL_SAMPLES)
    
    # Spoken lines with approximate timing (from beats.json)
    spoken_lines = [
        {"text": "In the quiet corners of forgotten atlases...", "start": 1.0, "duration": 2.5, "pitch": NOTE_FREQS['A3']},
        {"text": "...he mapped places that were never there.", "start": 4.0, "duration": 2.0, "pitch": NOTE_FREQS['C4']},
        {"text": "A city built on a creation myth...", "start": 7.0, "duration": 2.0, "pitch": NOTE_FREQS['D4']},
        {"text": "Streets that loop back on themselves...", "start": 10.0, "duration": 2.0, "pitch": NOTE_FREQS['E4']},
        {"text": "And a horizon that shouldn't exist.", "start": 13.0, "duration": 2.0, "pitch": NOTE_FREQS['G4']},
        {"text": "The mapmaker knew: some places...", "start": 16.0, "duration": 2.0, "pitch": NOTE_FREQS['A4']},
        {"text": "...are real, if you know where to look.", "start": 19.0, "duration": 2.0, "pitch": NOTE_FREQS['C5']},
        {"text": "The Mapmaker of Impossible Places.", "start": 22.0, "duration": 1.5, "pitch": NOTE_FREQS['E5']},
    ]
    
    for line in spoken_lines:
        start_sample = int(line['start'] * SAMPLE_RATE)
        duration = line['duration']
        base_freq = line['pitch']
        
        # Create syllabic rhythm - short notes with gaps
        num_syllables = max(3, len(line['text'].split()) * 2)
        syllable_duration = duration / num_syllables
        
        for i in range(num_syllables):
            syl_start = start_sample + int(i * syllable_duration * SAMPLE_RATE)
            # Vary pitch slightly for natural cadence
            pitch_variation = 1 + 0.1 * np.sin(i * 0.5)
            freq = base_freq * pitch_variation
            
            # Short tone burst for each syllable
            syl_dur = syllable_duration * 0.7
            tone = generate_tone(freq, syl_dur, amplitude=0.08, wave_type='sawtooth', fade_in=0.02, fade_out=0.05)
            # Low-pass to soften
            tone = np.convolve(tone, np.ones(5) / 5, mode='same')
            
            syl_end = min(syl_start + len(tone), TOTAL_SAMPLES)
            if syl_end > syl_start:
                narration[syl_start:syl_end] += tone[:syl_end - syl_start]
    
    return narration


def write_wav(filename, samples, sample_rate=SAMPLE_RATE):
    """Write numpy array to WAV file."""
    # Normalize to prevent clipping
    max_val = np.max(np.abs(samples))
    if max_val > 0:
        samples = samples / max_val * 0.95
    
    # Convert to 16-bit PCM
    samples_int16 = (samples * 32767).astype(np.int16)
    
    with wave.open(filename, 'w') as wf:
        wf.setnchannels(1)  # Mono
        wf.setsampwidth(2)  # 16-bit
        wf.setframerate(sample_rate)
        wf.writeframes(samples_int16.tobytes())
    
    print(f"Wrote {filename} ({len(samples) / sample_rate:.1f}s)")


def main():
    output_dir = os.path.join(os.path.dirname(__file__), 'output', 'audio')
    os.makedirs(output_dir, exist_ok=True)
    
    print("Generating audio for 'The Mapmaker of Impossible Places'...")
    print(f"Sample rate: {SAMPLE_RATE} Hz, Duration: {DURATION}s")
    print()
    
    # Generate tracks
    print("1. Background music (Dark Academia ambient)...")
    music = create_background_music()
    write_wav(os.path.join(output_dir, 'music.wav'), music)
    
    print("2. Sound effects (paper, chimes, wind, footsteps)...")
    sfx = create_sfx()
    write_wav(os.path.join(output_dir, 'sfx.wav'), sfx)
    
    print("3. Narration tones (syllabic rhythm following spoken lines)...")
    narration = create_narration_tones()
    write_wav(os.path.join(output_dir, 'narration.wav'), narration)
    
    # Create mixed track
    print("4. Creating final mix...")
    # Mix with different levels
    mix = music * 0.4 + sfx * 0.6 + narration * 0.5
    # Apply gentle limiting
    mix = np.tanh(mix * 1.2) * 0.9
    write_wav(os.path.join(output_dir, 'final_mix.wav'), mix)
    
    print()
    print("Done! Audio files created in output/audio/")
    print("Note: These are synthesized tones, not TTS narration.")
    print("To use with video: mux with ffmpeg when available.")


if __name__ == '__main__':
    main()
