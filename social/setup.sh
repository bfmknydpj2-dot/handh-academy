#!/bin/sh
# Gets a clean machine ready. Free, no voices to download.
cd "$(dirname "$0")/.."
python3 -c "import numpy" 2>/dev/null || pip install -q --break-system-packages numpy
export NODE_PATH="${NODE_PATH:-$(npm root -g)}"; node -e "require('playwright')" 2>/dev/null || { npm i --no-save playwright && npx playwright install chromium; }
command -v ffmpeg >/dev/null || { echo "ffmpeg missing"; exit 1; }
echo ready
