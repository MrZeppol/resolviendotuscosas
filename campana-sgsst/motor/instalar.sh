#!/usr/bin/env bash
# Instalación única de dependencias (gratuitas). Requiere Python 3, Node.js, FFmpeg y Chromium/Playwright.
set -euo pipefail
cd "$(dirname "$0")"
pip install kokoro-onnx soundfile numpy
npm install
npx playwright install chromium || true
mkdir -p modelos
for f in kokoro-v1.0.onnx voices-v1.0.bin; do
  [ -f "modelos/$f" ] || curl -L -o "modelos/$f" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$f"
done
echo "Instalación completa."
