#!/bin/sh
# Voice 1, the lively voice Sabbir chose on 30 December 2026. Free. Run setup-voice.sh first. About 9 GB and 3 to 6 minutes: run it in the background and wait for "voice 1 ready".
cd "$(dirname "$0")"; mkdir -p models
command -v uv >/dev/null || pip install -q --break-system-packages uv
[ -x models/live/bin/python ] || uv venv -q --python 3.11 models/live || exit 1
models/live/bin/python -c "import chatterbox,sherpa_onnx,pyworld" 2>/dev/null || uv pip install -q --python models/live/bin/python chatterbox-tts "setuptools<81" sherpa-onnx pyworld soundfile || { rm -rf models/live; echo "voice 1 NOT ready"; exit 1; }
models/live/bin/python -c "
from huggingface_hub import snapshot_download as s
s('ResembleAI/chatterbox',allow_patterns=['ve.safetensors','t3_cfg.safetensors','s3gen.safetensors','tokenizer.json','conds.pt'])" 2>/dev/null || { rm -rf models/live; echo "voice 1 NOT ready"; exit 1; }
echo voice 1 ready
