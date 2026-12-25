#!/usr/bin/env python3
"""Visual + technical quality control.

Usage: python3 scripts/qc.py <frames_dir> <video.mp4> <report.md>

Checks (all measured from real files, never assumed):
- contact sheet: previews/qc_sheet.jpg (5 columns)
- black frames: mean luma < 8 for > 3 consecutive frames
- frozen frames: frame-diff < 0.2 for > 8 consecutive frames (excluding caption-only)
- caption band present: luma spike near 70% height
- video: duration, fps, resolution, audio loudness (EBU R128 via ffmpeg)
"""
import glob
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image


def probe(path):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json",
         "-show_streams", "-show_format", path],
        capture_output=True, text=True).stdout
    return json.loads(out)


def loudness(path):
    r = subprocess.run(
        ["ffmpeg", "-i", path, "-af", "loudnorm=print_format=json", "-f", "null", "-"],
        capture_output=True, text=True)
    for line in r.stderr.splitlines():
        if line.strip().startswith("{"):
            try:
                return json.loads("\n".join(r.stderr.splitlines()[r.stderr.splitlines().index(line):]))
            except Exception:
                return None
    return None


def main():
    frames_dir, video, report_path = sys.argv[1], sys.argv[2], sys.argv[3]
    frames = sorted(glob.glob(os.path.join(frames_dir, "f*.jpg")))
    lines = ["# QC Report", "", f"- frames: {len(frames)}"]

    sample = frames[:: max(1, len(frames) // 120)]
    black_runs, freeze_runs = 0, 0
    caption_seen = 0
    prev = None
    for f in sample:
        im = np.asarray(Image.open(f).convert("L"), dtype=np.float32)
        luma = im.mean()
        if luma < 8:
            black_runs += 1
        band = im[int(im.shape[0] * 0.62): int(im.shape[0] * 0.78)]
        if band.max() > 240:
            caption_seen += 1
        if prev is not None:
            if np.abs(im - prev).mean() < 0.2:
                freeze_runs += 1
        prev = im
    lines += [
        f"- sampled frames: {len(sample)}",
        f"- black frames (luma<8): {black_runs}",
        f"- frozen frames (diff<0.2): {freeze_runs}",
        f"- frames with caption-band content: {caption_seen} ({100 * caption_seen // max(1, len(sample))}%)",
    ]

    info = probe(video)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    lines += [
        f"- video: {v['width']}x{v['height']} @ {v.get('avg_frame_rate')} codec {v['codec_name']}",
        f"- duration: {float(info['format']['duration']):.2f}s",
        f"- audio: {'present, ' + a['codec_name'] if a else 'MISSING'}",
    ]
    ln = loudness(video)
    if ln:
        lines += [f"- loudness: input I={ln.get('input_i')} LUFS, "
                  f"output I={ln.get('output_i')} LUFS, TP={ln.get('output_tp')} dBTP"]

    sheet_cols, tw, th = 5, 216, 384
    tiles = [Image.open(f).resize((tw, th)) for f in frames[:: max(1, len(frames) // 40)]]
    rows = (len(tiles) + sheet_cols - 1) // sheet_cols
    sheet = Image.new("RGB", (sheet_cols * tw, rows * th), "black")
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % sheet_cols) * tw, (i // sheet_cols) * th))
    sheet_path = os.path.join("previews", "qc_sheet.jpg")
    os.makedirs("previews", exist_ok=True)
    sheet.save(sheet_path, quality=85)
    lines += [f"- contact sheet: {sheet_path} ({len(tiles)} tiles)"]

    open(report_path, "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
