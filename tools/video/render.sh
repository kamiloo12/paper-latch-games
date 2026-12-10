#!/usr/bin/env bash
# Render a vertical social clip (1080x1920) on the safe-zone scene template.
#
#   tools/video/render.sh showcase  north-pole|new-year|birthday-vault|pirate-treasure  out.mp4
#   tools/video/render.sh challenge challenge-north-pole|challenge-new-year|challenge-birthday-vault|challenge-pirate-treasure|free  out.mp4
#   tools/video/render.sh etsy      out-showcase.mp4  out-etsy.mp4      # 14.6 s, silent, for Etsy listings
#
# Game page images (from the paid PDFs) are NOT in this public repo. They live in
# $PLG_HQ (default /home/user/produkty/social/video-hq/<game>/p-NN.png) and are linked in at render time.
# After rendering, run the graphics-qa skill on 6 frames of the result (see SKILL.md).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; REPO="$(cd "$HERE/../.." && pwd)"
HQ="${PLG_HQ:-/home/user/produkty/social/video-hq}"; PORT="${PLG_PORT:-8779}"
mode="$1"

if [ "$mode" = etsy ]; then
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$2")
  ffmpeg -loglevel error -y -i "$2" -an -vf "setpts=PTS*14.6/$d" -c:v libx264 -crf 20 -pix_fmt yuv420p "$3"; exit 0
fi

name="$2"; out="$3"
[ -d "$HQ" ] || { echo "missing $HQ (game page PNGs)"; exit 1; }
WORK="$(mktemp -d)"; SRV="$WORK/srv"; mkdir -p "$SRV"
for f in "$REPO"/*; do ln -s "$f" "$SRV/$(basename "$f")"; done   # live site: lock pages, assets
ln -s "$HERE/scene.html" "$SRV/scene.html"; ln -s "$HQ" "$SRV/hq"
python3 -m http.server "$PORT" --directory "$SRV" >/dev/null 2>&1 & SP=$!
trap 'kill $SP 2>/dev/null || true' EXIT
sleep 1
case "$mode" in showcase) js=showcase.js ;; challenge) js=challenge.js ;; *) echo "unknown mode $mode"; exit 2 ;; esac
PLG_URL="http://localhost:$PORT/scene.html" node "$HERE/$js" "$name" "$WORK" > "$WORK/ev.json"
read -r st du < <(python3 "$HERE/sfx.py" "$WORK/ev.json" "$WORK/sfx.wav")
ffmpeg -y -loglevel error -ss "$st" -i "$(ls "$WORK"/*.webm)" -i "$WORK/sfx.wav" -t "$du" -map 0:v -map 1:a \
  -vf "fps=30,format=yuv420p" -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 128k -movflags +faststart -shortest "$out"
echo "ok $out ($du s) – now QA 6 frames with graphics-qa"
