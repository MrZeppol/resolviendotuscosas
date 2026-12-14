# Campaña audiovisual SG-SST – JM Electricidad y Refrigeración Ltda.
## «La seguridad comienza antes de trabajar con una buena planeación»

Serie de videos cortos (60–90 s) de prevención de accidentes y enfermedades laborales, con personajes recurrentes del equipo JM.

### ▶ Para ver el Episodio 1
- **Video final (único, listo para WhatsApp):** `07_videos_finales/EP01_FINAL_WhatsApp.mp4` (84,6 s, 1080p, ~10,8 MB, subtítulos visibles en los diálogos; el lema y el mensaje de cierre se muestran una sola vez, como título arriba)
- Cada episodio genera **un solo video**: liviano, en 1080p y compatible con WhatsApp, celulares, PC y TV. Las versiones anteriores quedan en `07_videos_finales/respaldos/` (no se comparten).
- Subtítulos sueltos: `07_videos_finales/EP01_subtitulos_es.srt`
- **EP02 «¡En OFF no basta! Verifica antes de tocar»:** `07_videos_finales/EP02_FINAL_WhatsApp.mp4` (89,5 s, 1080p, ~10,1 MB) · subtítulos `07_videos_finales/EP02_subtitulos_es.srt` · control de calidad `09_documentacion/CONTROL_CALIDAD_EP02.md`

### 📁 Organización
| Carpeta | Contenido |
|---|---|
| `01_personajes/` | Hojas oficiales de Wilin y Yesid, elenco completo y **guía de consistencia** |
| `02_guiones/` | Guion técnico del EP01 y **análisis técnico SST** (peligros, controles, fuentes, normas) |
| `03_storyboards/` | Storyboard del EP01 (un cuadro por línea de diálogo) |
| `04_escenas/EP01/` | Archivos editables del episodio: `episodio.json` (guion y voces), `escenas.js` (animación), `timeline.json` (tiempos calculados) |
| `05_audio/` | Voces por línea (`voces/EP01/`), música, efectos y mezcla final (WAV) |
| `06_recursos_graficos/` | Logo JM y tipografías |
| `07_videos_finales/` | Videos terminados y subtítulos |
| `08_plantillas/` | **Plantilla para nuevos episodios** y guía paso a paso |
| `09_documentacion/` | Informe de herramientas y costos, control de calidad |
| `10_registro_episodios/` | Registro de episodios producidos (CSV para Excel) |
| `motor/` | Motor de producción (técnico, no es necesario abrirlo) |

### 🔁 Cómo se produce un episodio
1. El Líder SGI define la actividad, la situación peligrosa, quién interviene y quién corrige (ficha en `08_plantillas/COMO_CREAR_UN_NUEVO_EPISODIO.md`).
2. Se elabora el análisis SST con los documentos de JM (AST, matriz, procedimientos).
3. Se escribe el guion en `episodio.json` y se ajustan las escenas.
4. Un solo comando produce todo: `bash motor/producir_episodio.sh EP02`
5. Control de calidad y validación del Líder SGI antes de difundir.

### ⚙️ Arquitectura técnica (resumen)
- **Voces:** Kokoro TTS (modelo abierto, local, gratuito).
- **Animación:** personajes articulados en SVG/JavaScript (`motor/engine.js`), renderizados cuadro a cuadro con Chromium; lip-sync a partir del audio.
- **Música y efectos:** sintetizados por código, sin derechos de terceros.
- **Montaje:** FFmpeg.
- Instalación de dependencias en otro equipo: `bash motor/instalar.sh`.

> **Aviso:** los videos son material de sensibilización. No sustituyen el AST, los permisos de trabajo, los procedimientos, las capacitaciones obligatorias ni la evaluación de riesgos.
