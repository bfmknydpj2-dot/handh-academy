#!/bin/sh
# Gets a clean machine ready. Everything is free and runs locally.
cd "$(dirname "$0")"; mkdir -p models
python3 -c "import kokoro_onnx,soundfile" 2>/dev/null || pip install -q --break-system-packages kokoro-onnx soundfile
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in voices-v1.0.bin kokoro-v1.0.onnx; do [ -s models/$f ] || curl -fsSL -o models/$f $B/$f || exit 1; done
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; node -e "require('playwright')" 2>/dev/null || (cd .. && npm i --no-save playwright && npx playwright install chromium)
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
echo ready
