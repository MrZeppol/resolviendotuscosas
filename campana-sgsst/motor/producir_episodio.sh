#!/usr/bin/env bash
# Produce un episodio completo:  bash motor/producir_episodio.sh EP01
# Requisitos (una sola vez): bash motor/instalar.sh
set -euo pipefail
cd "$(dirname "$0")/.."
EP="${1:-EP01}"; DIR="04_escenas/$EP"
[ -f "$DIR/episodio.json" ] || { echo "No existe $DIR/episodio.json"; exit 1; }
# Copia de seguridad del video anterior (no se sobrescriben originales)
# Se entrega UN SOLO video final, liviano y listo para WhatsApp: ${EP}_FINAL_WhatsApp.mp4
FINAL="07_videos_finales/${EP}_FINAL_WhatsApp.mp4"
if [ -f "$FINAL" ]; then
  mkdir -p 07_videos_finales/respaldos
  cp "$FINAL" "07_videos_finales/respaldos/${EP}_FINAL_WhatsApp_$(date +%Y%m%d_%H%M%S).mp4"
fi
echo "1/4 Voces, línea de tiempo, música, efectos y subtítulos"
python3 motor/build_audio.py "$DIR"
echo "2/4 Cuadros de storyboard (vista previa)"
node motor/render.mjs "$DIR" --preview "$(python3 -c "import json;t=json.load(open('$DIR/timeline.json'));print(','.join(str(round(l['start']+l['dur']*0.6,2)) for l in t['lineas']))")"
python3 motor/storyboard.py "$DIR"
echo "3/4 Render del video (1920x1080, 25 fps)"
node motor/render.mjs "$DIR"
echo "4/4 Montaje final con audio (un solo archivo, liviano, compatible con WhatsApp)"
# 1080p H.264 + AAC, inicio rápido (faststart): se reproduce en celulares, PC y TV. ~10-12 MB por minuto y medio.
ffmpeg -y -loglevel error -i "07_videos_finales/${EP}_video_sin_audio.mp4" -i "05_audio/${EP}_mezcla_final.wav" \
  -c:v libx264 -profile:v high -level 4.0 -preset slow -crf 25 -pix_fmt yuv420p \
  -c:a aac -b:a 128k -ar 48000 -shortest -movflags +faststart "$FINAL"
rm -f "07_videos_finales/${EP}_video_sin_audio.mp4"
echo "Listo: $FINAL"
