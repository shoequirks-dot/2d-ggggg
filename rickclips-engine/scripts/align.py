#!/usr/bin/env python3
"""Word-level caption alignment.

Usage: python3 scripts/align.py <narration.mp3> <script.txt> <out.json>

Method 1 (preferred): faster-whisper word timestamps (real ASR alignment).
Method 2 (fallback): energy-based pause detection; words are distributed
within detected speech runs (never across silences), weighted by word
length. The output records which method ran in meta.alignment so the
pipeline never silently passes estimates off as ASR output.
"""
import json
import sys

import numpy as np


def load_audio(path):
    import subprocess
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000",
           "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)


def normalize_words(script):
    words = []
    for line in script.splitlines():
        line = line.strip()
        if not line:
            continue
        for w in line.split():
            words.append(w.strip(".,!?;:\"'()"))
    return words


def align_whisper(audio_path, script_words, duration=None):
    from faster_whisper import WhisperModel
    model = WhisperModel("base.en", device="cpu", compute_type="int8")
    segments, info = model.transcribe(audio_path, word_timestamps=True,
                                      language="en", beam_size=5)
    asr = []
    for seg in segments:
        for w in (seg.words or []):
            asr.append({"word": w.word.strip(), "start": round(w.start, 3),
                        "end": round(w.end, 3)})
    if not asr:
        return None
    return reconcile(script_words, asr, duration)


def reconcile(script_words, asr, duration=None):
    """Attach script words to ASR words in order (ASR may drop/mangle some)."""
    out = []
    if len(asr) == len(script_words):
        for sw, a in zip(script_words, asr):
            out.append({"word": sw, "start": a["start"], "end": a["end"]})
    else:
        ai = 0
        n = len(asr)
        for sw in script_words:
            best, best_score = None, -1.0
            for j in range(ai, min(n, ai + 4)):
                a = asr[j]["word"].lower().strip(".,!?;:\"'()")
                s = sw.lower()
                if not a:
                    continue
                inter = sum(1 for ch in set(a) & set(s))
                score = inter / max(len(set(a) | set(s)), 1)
                if score > best_score:
                    best_score, best = score, j
            if best is not None and best_score >= 0.25:
                out.append({"word": sw, "start": asr[best]["start"],
                            "end": asr[best]["end"]})
                ai = best + 1
            elif out:
                prev = out[-1]
                out.append({"word": sw, "start": prev["end"], "end": prev["end"] + 0.12})
            else:
                out.append({"word": sw, "start": 0.0, "end": 0.12})
    for i in range(1, len(out)):
        if out[i]["start"] < out[i - 1]["end"]:
            out[i]["start"] = out[i - 1]["end"]
            out[i]["end"] = max(out[i]["end"], out[i]["start"] + 0.06)
    if duration:
        for w in out:
            w["start"] = min(w["start"], duration - 0.05)
            w["end"] = min(w["end"], duration)
    return out


def align_energy(audio, script_words, sr=16000):
    """Fallback: split on silences, distribute words inside speech runs."""
    win = int(sr * 0.02)
    n = len(audio) // win
    energy = np.abs(audio[: n * win].reshape(n, win)).mean(axis=1)
    thresh = max(energy.max() * 0.06, 1e-4)
    voiced = energy > thresh
    runs = []
    i = 0
    while i < n:
        if voiced[i]:
            j = i
            gap = 0
            while j < n and gap < 12:
                gap = gap + 1 if not voiced[j] else 0
                j += 1
            end = j - gap
            if (end - i) * 0.02 > 0.15:
                runs.append((i * 0.02, end * 0.02))
            i = j
        else:
            i += 1
    if not runs:
        runs = [(0.0, len(audio) / sr)]
    total_chars = sum(max(len(w), 1) for w in script_words)
    out = []
    idx = 0
    dur = sum(r[1] - r[0] for r in runs)
    for r0, r1 in runs:
        share = (r1 - r0) / dur
        k = max(1, round(share * len(script_words)))
        k = min(k, len(script_words) - idx)
        if k <= 0:
            break
        chunk = script_words[idx: idx + k]
        cchars = sum(max(len(w), 1) for w in chunk)
        t = r0
        for w in chunk:
            d = (r1 - r0) * max(len(w), 1) / cchars
            out.append({"word": w, "start": round(t, 3), "end": round(t + d, 3)})
            t += d
        idx += k
    while idx < len(script_words):
        out.append({"word": script_words[idx], "start": out[-1]["end"],
                    "end": out[-1]["end"] + 0.12})
        idx += 1
    return out


def main():
    audio_path, script_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    script_words = normalize_words(open(script_path).read())
    audio = load_audio(audio_path)
    method = "whisper"
    words = None
    try:
        words = align_whisper(audio_path, script_words, len(audio) / 16000)
    except Exception as e:
        print(f"whisper failed ({e}); falling back to energy aligner", file=sys.stderr)
    if not words:
        method = "energy"
        words = align_energy(audio, script_words)
    json.dump({"meta": {"alignment": method, "fps": 30,
                        "duration": round(len(audio) / 16000, 3)},
               "words": words},
              open(out_path, "w"), indent=1)
    print(f"aligned {len(words)} words via {method} -> {out_path}")


if __name__ == "__main__":
    main()
