#!/usr/bin/env python3
"""Generate one continuous Kokoro narration and align the existing beats to it."""
import json
import re
from pathlib import Path

import soundfile as sf
from kokoro import KPipeline

ROOT = Path(__file__).resolve().parent
WORK = ROOT / "work"
WORK.mkdir(parents=True, exist_ok=True)
BEATS = json.loads((ROOT / "beats.json").read_text())["beats"]
SCRIPT = " ".join(b["spoken_line"] for b in BEATS)
(WORK / "script.txt").write_text(SCRIPT + "\n")

pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
results = list(pipeline(SCRIPT, voice="af_heart", speed=1.0, split_pattern=None))
if len(results) != 1 or results[0].audio is None:
    raise RuntimeError("Expected one continuous Kokoro narration")
result = results[0]
audio = result.audio.detach().cpu().numpy()
sf.write(WORK / "voice.wav", audio, 24000, subtype="PCM_16")

tokens = [
    {"text": t.text, "start": getattr(t, "start_ts", None), "end": getattr(t, "end_ts", None)}
    for t in result.tokens or []
]
(WORK / "kokoro_words.json").write_text(json.dumps(tokens, indent=2) + "\n")


def word_list(text):
    return re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)?", text)


def normalize(token):
    token = token.lower().replace("’", "'")
    return token if re.fullmatch(r"[a-z]+(?:'[a-z]+)?", token) else ""


cursor = 0
segments = []
for beat in BEATS:
    expected = word_list(beat["spoken_line"])
    matched = []
    while cursor < len(tokens) and len(matched) < len(expected):
        token = tokens[cursor]
        cursor += 1
        if normalize(token["text"]) == normalize(expected[len(matched)]):
            matched.append(token)
    if len(matched) != len(expected):
        raise RuntimeError(f"Could not align {beat['id']} to Kokoro tokens")
    segments.append({
        "id": beat["id"],
        "text": beat["spoken_line"],
        "first_word_start": matched[0]["start"],
        "last_word_end": matched[-1]["end"],
        "tokens": matched,
    })

total_frames = round(len(audio) / 24000 * 30)
starts = []
for i, segment in enumerate(segments):
    if i == 0:
        start = 0
    else:
        start = max(starts[-1] + 1, round(segment["first_word_start"] * 30) - 2)
    starts.append(min(start, total_frames - 1))
for i, segment in enumerate(segments):
    segment["start_frame"] = starts[i]
    segment["end_frame"] = starts[i + 1] if i + 1 < len(starts) else total_frames
    segment["start_seconds"] = segment["start_frame"] / 30
    segment["end_seconds"] = segment["end_frame"] / 30

timing = {
    "voice": "Kokoro-82M / af_heart",
    "sample_rate": 24000,
    "duration_seconds": len(audio) / 24000,
    "total_frames": total_frames,
    "script": SCRIPT,
    "segments": segments,
}
(WORK / "voice_timing.json").write_text(json.dumps(timing, indent=2) + "\n")
print(f"Wrote {WORK / 'voice.wav'} ({timing['duration_seconds']:.3f}s, {total_frames} frames)")
for segment in segments:
    print(f"{segment['id']}: f{segment['start_frame']}-{segment['end_frame']} | {segment['text']}")
print(f"Wrote {WORK / 'voice_timing.json'}")
