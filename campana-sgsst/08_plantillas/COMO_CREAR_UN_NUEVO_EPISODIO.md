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
   - `personaje`: NARRADORA, WILIN, YESID, MARTIN (o los nuevos personajes cuando tengan voz asignada en `voces`; `tono` < 1 hace la voz más grave y `nombre` es como aparece en el subtítulo, p. ej. «Martín»),
   - `texto`: lo que se ve en el subtítulo,
   - `tts` (opcional): cómo debe pronunciarlo la voz (siglas en forma fonética),
   - `escena`: intro, llegada, alto, peligros, controles, epp, correccion, cierre.
   - Además, en el mismo archivo: `musica` (momentos de silencio y tensión) y `efectos` (qué sonido va en qué frase y en qué fracción de ella). Ver `04_escenas/EP02/episodio.json` como ejemplo.
3. **Escenas** → copia el `escenas.js` del episodio más parecido (EP01: exterior con equipo y tablero; EP02: sala eléctrica con cubículos) y cambia: el escenario (funciones `edificio`, `unidad`, `tablero`...), las tarjetas de peligro (`callout`), la lista de controles (`lista`) y las etiquetas de EPP. EPP disponible en los personajes: gafas, auditiva, guantes (nitrilo, dieléctricos `C.dielectrico`, anticorte `C.anticorte`), delantal, botasCaucho, botasDielec, trajeArco y careta. La función `alcanzar()` del EP02 calcula los brazos para que la mano llegue a un punto exacto (manija, bornera).
4. **Producción** (un solo comando):
   ```bash
   bash motor/producir_episodio.sh EP02
   ```
   Genera voces → línea de tiempo → música y efectos → subtítulos → cuadros de storyboard → video → montaje final. Si ya existía un video final, primero se guarda una copia en `07_videos_finales/respaldos/`.
5. **Control de calidad** → copia `09_documentacion/CONTROL_CALIDAD_EP02.md` y verifica cada punto.
6. **Registro** → agrega una fila en `10_registro_episodios/registro_episodios.csv`.

## Reglas fijas de la serie
- Duración 60–90 s. Diálogos cortos (máx. ~2 renglones de subtítulo por frase).
- La **narradora no lleva subtítulo abajo**: el lema «La seguridad comienza antes de trabajar con una buena planeación» y el mensaje de cierre se muestran solo una vez, como título arriba (regla aplicada automáticamente por el motor).
- Estructura de 7 pasos: actividad → omisión → intervención → peligro y daño → controles → corrección → mensaje.
- Wilin nunca es «irresponsable»: actúa por afán, confianza o desconocimiento. Quien interviene nunca es autoritario: explica y acompaña.
- Los controles se muestran por jerarquía y el EPP siempre se presenta como **la última barrera, no la única**.
- Siempre cerrar con el aviso: «Material de sensibilización. No reemplaza el AST, los permisos de trabajo, los procedimientos ni las capacitaciones obligatorias.»
- No cambiar la apariencia de los personajes (ver `01_personajes/GUIA_CONSISTENCIA_PERSONAJES.md`).

## Textos que no se salen de su recuadro
- El motor ajusta automáticamente los textos que se pasan **un poco** (hasta 25 %) de su recuadro (`JM.ajustarTextos`).
- Antes de producir, revisa: `node motor/revisar_textos.mjs EP0X 0.25`. Si aparece alguna línea «sale de caja», agranda el recuadro o acorta el texto en `escenas.js`. Las líneas «fuera de pantalla» suelen ser solo escenografía que la cámara recorta (normal), pero conviene mirarlas.
