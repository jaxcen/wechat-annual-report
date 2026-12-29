#!/usr/bin/env bash
# Export a 864x1836 30fps H.264 + AAC MP4 video of the 20-page WeChat Annual Report on macOS
# (zero ffmpeg required — uses Headless Chrome CDP + Python numpy BGM + Swift AVFoundation)
#
# Usage:
#   bash scripts/export_video/export.sh <web_dir> <output.mp4>
set -euo pipefail

WEB_DIR="${1:-web}"
OUT_MP4="${2:-private/2026微信年度使用报告.mp4}"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/wx-video.XXXXXX")"
PORT="${PORT:-8791}"

cleanup() {
  if [[ -n "${SERVER_PID:-}" ]]; then kill "$SERVER_PID" 2>/dev/null || true; fi
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

mkdir -p "$(dirname "$OUT_MP4")"

echo "[1/4] Serving $WEB_DIR on http://127.0.0.1:$PORT ..."
python3 -m http.server "$PORT" --bind 127.0.0.1 --directory "$WEB_DIR" >/dev/null 2>&1 &
SERVER_PID=$!
sleep 1

echo "[2/4] Recording choreographed 20-page screencast ..."
node "$SCRIPT_DIR/record.mjs" --url "http://127.0.0.1:$PORT/?video=1" --out "$WORK_DIR"

DUR="$(python3 -c "import json; print(json.load(open('$WORK_DIR/frames.json'))['duration'])")"
echo "[3/4] Rendering stereo ambient BGM (${DUR}s) ..."
python3 "$SCRIPT_DIR/bgm.py" "$DUR" "$WORK_DIR/bgm.wav"

echo "[4/4] Compiling AVFoundation muxer & encoding MP4 ..."
swiftc -O "$SCRIPT_DIR/encode.swift" -o "$WORK_DIR/encode"
"$WORK_DIR/encode" "$WORK_DIR/frames.json" "$WORK_DIR/bgm.wav" "$OUT_MP4"
echo "Done -> $OUT_MP4"
