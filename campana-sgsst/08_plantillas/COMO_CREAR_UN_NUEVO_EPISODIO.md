# Cómo crear un nuevo episodio
Cada episodio se produce cambiando **solo** cuatro cosas: la actividad, los peligros, los controles y el guion. Personajes, intro, cierre, música, subtítulos y montaje se reutilizan.

## Lo que usted (Líder SGI) entrega — llene esta ficha
```
EPISODIO: EP02
TÍTULO: «...»
ACTIVIDAD (y lugar): ...
DOCUMENTOS JM: AST-___, matriz del cargo ___, procedimiento ___
SITUACIÓN PELIGROSA / OMISIÓN: ...
QUIÉN INTERVIENE: (Yesid, Martín, Elkin, ...)
QUIÉN CORRIGE Y COMPRENDE: (Wilin, Julio César, ...)
MENSAJE FINAL: ...
```

## Lo que hace el equipo de producción (Claude)
1. **Análisis SST** → copia `02_guiones/EP01_analisis_tecnico_SST.md`: etapas, peligros, consecuencias, controles por jerarquía, EPP, fuentes y requisitos legales. Nada se inventa: todo sale del AST, la matriz y los procedimientos de JM.
2. **Guion** → copia `08_plantillas/EPXX_plantilla/episodio.json` a `04_escenas/EP02/episodio.json` y reemplaza los textos. Cada línea tiene:
   - `personaje`: NARRADORA, WILIN, YESID (o los nuevos personajes cuando tengan voz asignada),
   - `texto`: lo que se ve en el subtítulo,
   - `tts` (opcional): cómo debe pronunciarlo la voz (siglas en forma fonética),
   - `escena`: intro, llegada, alto, peligros, controles, epp, correccion, cierre.
3. **Escenas** → copia `08_plantillas/EPXX_plantilla/escenas.js` a `04_escenas/EP02/escenas.js` y cambia: el escenario (funciones `edificio`, `unidad`, `tablero`...), las tarjetas de peligro (`callout`), la lista de controles (`lista`) y las etiquetas de EPP.
4. **Producción** (un solo comando):
   ```bash
   bash motor/producir_episodio.sh EP02
   ```
   Genera voces → línea de tiempo → música y efectos → subtítulos → cuadros de storyboard → video → montaje final. Si ya existía un video final, primero se guarda una copia en `07_videos_finales/respaldos/`.
5. **Control de calidad** → copia `09_documentacion/CONTROL_CALIDAD_EP01.md` y verifica cada punto.
6. **Registro** → agrega una fila en `10_registro_episodios/registro_episodios.csv`.

## Reglas fijas de la serie
- Duración 60–90 s. Diálogos cortos (máx. ~2 renglones de subtítulo por frase).
- La **narradora no lleva subtítulo abajo**: el lema «La seguridad comienza antes de trabajar con una buena planeación» y el mensaje de cierre se muestran solo una vez, como título arriba (regla aplicada automáticamente por el motor).
- Estructura de 7 pasos: actividad → omisión → intervención → peligro y daño → controles → corrección → mensaje.
- Wilin nunca es «irresponsable»: actúa por afán, confianza o desconocimiento. Quien interviene nunca es autoritario: explica y acompaña.
- Los controles se muestran por jerarquía y el EPP siempre se presenta como **la última barrera, no la única**.
- Siempre cerrar con el aviso: «Material de sensibilización. No reemplaza el AST, los permisos de trabajo, los procedimientos ni las capacitaciones obligatorias.»
- No cambiar la apariencia de los personajes (ver `01_personajes/GUIA_CONSISTENCIA_PERSONAJES.md`).
