# Control de calidad – EP02 «¡En OFF no basta! Verifica antes de tocar»
*Revisión v1: 14/12/2026 · Archivo: `07_videos_finales/EP02_FINAL_WhatsApp.mp4` (único video final)*

## A. Técnico / audiovisual
| Verificación | Resultado |
|---|---|
| Duración 60–90 s | ✅ 89,5 s (se acortaron 3 frases y la pausa final para no pasar de 90 s) |
| Formato 16:9 1080p | ✅ 1920×1080, H.264, 25 fps, yuv420p, inicio rápido · **10,1 MB**, listo para WhatsApp |
| Audio | ✅ AAC 48 kHz, 128 kbps · volumen medio −18,9 dB, pico −0,7 dB (sin saturación) |
| Subtítulos en español | ✅ Quemados en los diálogos + `EP02_subtitulos_es.srt`. El lema y el cierre de la narradora solo como título arriba |
| Nombre con tilde | ✅ «Martín:» en subtítulos y en el SRT |
| Música y efectos | ✅ Silencio y tensión en el ¡ALTO!, zumbido en el arco eléctrico, clic de la manija, candado, campanas de la lista |
| Intro y cierre | ✅ «EPISODIO 2 · ¡En OFF no basta! Verifica antes de tocar»; cierre con mensaje, lema, logo y aviso |
| Consistencia de personajes | ✅ Yesid y Martín con el mismo modelo del EP01; Martín con traje contra arco solo durante las maniobras |
| Textos legibles | ✅ Revisados ~30 cuadros. Se corrigieron: «Martin» sin tilde, pose de Yesid «abrazando» el cubículo, letrero «Así podría pasar» tapado, panel «Probar · Verificar · Probar» cortado, etiqueta del tapete bajo los subtítulos, etiqueta «aguas arriba» tapada, mano de Martín midiendo en la manija en vez de la bornera, puntas del multímetro en la bornera durante la prueba del medidor |
| Escucha humana del audio | ⚠️ **Pendiente**: no puedo escuchar el audio. Revisar en especial «breaker» y «OFF» (pronunciación forzada a «bréiker» y «of») y la voz de Martín |

## B. Contenido preventivo (SG-SST)
| Verificación | Resultado |
|---|---|
| Estructura de 7 pasos | ✅ Ver `02_guiones/EP02_guion_tecnico.md` |
| Peligros y controles tomados de documentos | ✅ AST-0421; procedimiento del cliente 60.450.004 PR (pasos 20–27, 30); PR-SGI-25 v6 |
| Controles por jerarquía | ✅ Coordinar desenergización y aislamiento → bloqueo y tarjeta → probar·verificar·probar → maniobra a un costado → EPP contra arco |
| EPP coincide con el AST | ✅ Casco, gafas, protección auditiva, traje contra arco 40 cal/cm² con careta, guantes dieléctricos clase 0, botas dieléctricas, tapete dieléctrico, guantes anticorte |
| Quién hace las maniobras | ✅ Martín (validado por el Líder SGI) |
| No se inventaron requisitos | ✅ La forma de probar el medidor no se detalla; el arco se presenta como «Así podría pasar» |
| Yesid no es irresponsable / Martín no es autoritario | ✅ Yesid actúa por confianza («Me confié»); Martín detiene, explica y hace el trabajo con él |
| Validación del Líder SGI | ⚠️ Pendiente ver la v1 – puntos en la sección 5 de `02_guiones/EP02_analisis_tecnico_SST.md` |

## Corrección v1.1 (14/12/2026) – textos que se salían de su recuadro
Solicitada por el Líder SGI. Se agrandaron los recuadros del título del episodio (intro), del rótulo «Conexionado en cubículos · SWG480», de la tarjeta «PELIGRO – NO OPERAR – Bloqueado: Martín» y del parche «ARC 40 cal/cm²», y se ajustó «PRUEBA OK» en el multímetro. El motor ahora reduce automáticamente cualquier texto que se pase un poco de su caja, y `motor/revisar_textos.mjs` revisa el video completo cada 0,25 s: **0 textos fuera de su recuadro**. Se aplicó lo mismo al EP01 (título de la intro, ON/OFF del tablero, etiqueta del limpiador y tarjeta de bloqueo). Videos anteriores guardados en `07_videos_finales/respaldos/`.
