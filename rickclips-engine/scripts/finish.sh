#!/usr/bin/env bash
# Final mix + encode: narration (front), ducked music bed, video frames -> MP4.
# Usage: scripts/finish.sh <frames_dir> <narration.mp3|none> <music.wav> <out.mp4> <duration_s>
set -euo pipefail
FRAMES="$1"; NARR="$2"; MUSIC="$3"; OUT="$4"; DUR="$5"
FFMPEG="$(command -v ffmpeg || echo "$HOME/.local/bin/ffmpeg")"

FPS=30
if [ "$NARR" = "none" ]; then
  VOICE=("-f" "lavfi" "-i" "anullsrc=r=44100:cl=mono" "-t" "$DUR")
  FILTER="[1:a]volume=1.0[voice];[2:a]volume=1.0[music];[voice][music]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.89[aout]"
else
  VOICE=("-i" "$NARR")
  FILTER="[1:a]loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100,asplit=2[voice][voice2];[2:a]volume=1.0[bed];[bed][voice]sidechaincompress=threshold=0.05:ratio=6:attack=20:release=300[ducked];[voice2][ducked]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.89[aout]"
fi

# shellcheck disable=SC2086
"$FFMPEG" -y -framerate "$FPS" -i "$FRAMES/f%04d.jpg" \
  "${VOICE[@]}" -i "$MUSIC" \
  -filter_complex "$FILTER" \
  -map 0:v -map "[aout]" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart \
  -t "$DUR" "$OUT"
echo "encoded $OUT"
