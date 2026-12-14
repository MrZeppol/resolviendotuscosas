# Guía de consistencia de personajes
Los personajes **no se dibujan de nuevo en cada episodio**: están definidos una sola vez en `motor/engine.js` (objeto `PERSONAJES`). Por eso se ven exactamente iguales en todas las escenas y episodios: mismo rostro, proporciones, colores, uniforme y casco. Hojas de referencia: `WILIN_hoja_personaje.png`, `YESID_hoja_personaje.png`, `ELENCO_completo.png`.

## Uniforme común JM
- Camisa **verde JM `#1E9E4A`** manga larga, bandas reflectivas en pecho, cintura y antebrazos, logo JM (naranja `#F57C1F`) en el pecho y placa con el nombre.
- Pantalón azul `#26324a` con banda reflectiva, cinturón negro.
- Casco con logo JM. **Política de JM: todo el personal usa casco BLANCO; Kriss usa casco VERDE.** Como el casco ya no distingue a los personajes, se diferencian por rasgos fijos (bigote, cabello rizado, barba, canas), estatura y la etiqueta con el nombre en el chaleco.
- Calzado de seguridad café (por defecto). El EPP adicional se activa por escena: gafas, protección auditiva (tapones), guantes de nitrilo (azules), guantes dieléctricos (amarillos), delantal impermeable (amarillo), botas de caucho (negras con borde amarillo).

## Personajes oficiales
### WILIN — Auxiliar técnico de refrigeración
- **Rasgos fijos:** piel morena `#a8724b`, cabello corto negro, **bigote**, complexión robusta, estatura media. **Casco BLANCO.**
- **Personalidad:** experimentado, espontáneo, alegre, con afán. Se equivoca por exceso de confianza, nunca por irresponsabilidad. Escucha y corrige.
- **Voz:** Kokoro `em_santa`, velocidad 1,04. Frases cortas y coloquiales («parce», «hermano», «rapidito»).
- **Actividades (FR-SGI-46):** mantenimiento, revisión e instalación de aires acondicionados, ajuste de refrigerante, soldadura de tubería, uso de herramientas y equipos.

### YESID — Auxiliar de montajes
- **Rasgos fijos:** piel trigueña `#c99068`, **cabello rizado**, sin bigote, delgado y más alto. **Casco BLANCO** (se distingue de Wilin por el cabello rizado, sin bigote y más alto). Siempre con gafas de seguridad en campo.
- **Personalidad:** amigable, respetuoso, educativo y participativo. Detiene, explica con calma y ayuda a corregir. Nunca regaña.
- **Voz:** Kokoro `em_alex`, velocidad 1,00.

## Personajes recurrentes PROVISIONALES (pendientes de validar con JM)
| Personaje | Cargo | Diseño provisional | Pendiente |
|---|---|---|---|
| JULIO CÉSAR | Maestro de construcción / ayudante | Piel oscura, cabello y bigote canosos, robusto. **Casco BLANCO** | Foto o descripción real, voz |
| MARTÍN | Gerente · electricista líder autorizado por SierraCol | Barba corta, complexión media. **Casco BLANCO** (se distingue por la barba). En EP01 hace el corte, bloqueo y verificación de tensión con guantes dieléctricos. En EP02 es protagonista: traje contra arco **azul** con careta, etiqueta «ARC 40 cal/cm²», guantes dieléctricos amarillos y botas dieléctricas. **Voz provisional:** em_santa con tono 0,9 (más grave que Wilin) | Foto o descripción real de su apariencia; voz definitiva |
| KRISS | Apoyo administrativo (oficina) | Cabello largo. **Casco VERDE** cuando sale a campo; su labor es principalmente de oficina en JM | Vestuario de oficina real, voz femenina, matriz «Aux. Administrativa» |
| ELKIN | Líder SGI | Cabello corto, sin vello facial. **Casco BLANCO** | Foto o descripción real, voz |

> Para fijar estos personajes envíen una foto o una descripción (tono de piel, cabello, barba/bigote, contextura, color de casco que usan). No se usarán rostros reales sin autorización de la persona.

## Reglas
1. No cambiar colores ni rasgos de un personaje oficial sin actualizar esta guía y regenerar las hojas (`node motor/model_sheet.mjs`).
2. Cada personaje conserva su misma voz en toda la serie.
3. El EPP de cada escena debe corresponder al AST de la actividad.
