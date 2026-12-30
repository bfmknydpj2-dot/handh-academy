#!/bin/sh
# Only for videos with "voice": true. Gets the free voices (about 350 MB).
cd "$(dirname "$0")"; mkdir -p models
python3 -c "import kokoro_onnx,pyworld" 2>/dev/null || pip install -q --break-system-packages kokoro-onnx pyworld
B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in voices-v1.0.bin kokoro-v1.0.onnx; do [ -s models/$f ] || curl -fsSL -o models/$f $B/$f || exit 1; done
python3 -c "import sherpa_onnx" 2>/dev/null || pip install -q --break-system-packages sherpa-onnx
[ -d models/sherpa-onnx-whisper-base.en ] || curl -fsSL https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-base.en.tar.bz2 | tar xj -C models || echo "listening check not available"
echo voices ready
