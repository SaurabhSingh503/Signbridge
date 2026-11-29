#!/usr/bin/env bash
# Copies MediaPipe's runtime files and downloads the two model files into
# apps/web/public/mediapipe so the app serves everything itself.
set -euo pipefail
cd "$(dirname "$0")/../apps/web"

mkdir -p public/mediapipe/wasm public/mediapipe/models
cp -r node_modules/@mediapipe/tasks-vision/wasm/. public/mediapipe/wasm/

BASE=https://storage.googleapis.com/mediapipe-models
curl -fL --progress-bar -o public/mediapipe/models/hand_landmarker.task \
  "$BASE/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"
curl -fL --progress-bar -o public/mediapipe/models/pose_landmarker_lite.task \
  "$BASE/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task"

echo "Done:"
ls -lh public/mediapipe/models
