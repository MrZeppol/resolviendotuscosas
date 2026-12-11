# Informe de herramientas de IA, costos y limitaciones
*Fecha: 11 de diciembre de 2026*

## 1. Qué se usó realmente para el Episodio 1 (costo: $0)
| Necesidad | Herramienta usada | Licencia / costo | Qué hizo |
|---|---|---|---|
| Voces en español | **Kokoro TTS v1.0** (modelo de voz neuronal abierto, ejecutado localmente con `kokoro-onnx`) | Apache 2.0 · gratis | Generó las 13 líneas de diálogo (voces `ef_dora`, `em_santa`, `em_alex`) |
| Sincronización de labios | Motor propio: lee la envolvente de cada voz cuadro a cuadro y abre la boca del personaje | Propio · gratis | Lip-sync automático |
| Personajes y escenas | Motor de animación propio (SVG + JavaScript), personajes articulados | Propio · gratis | Personajes idénticos en todas las escenas; poses, gestos, parpadeo, cámara, zoom |
| Render de cuadros | Chromium + Playwright | Código abierto · gratis | 2.066 cuadros 1920×1080 |
| Música y efectos | Sintetizados por código (Python/NumPy): cama musical, golpe, zumbido eléctrico, motor, chorro, candado, campanas | Propio · gratis, **sin derechos de terceros** | Banda sonora con «ducking» bajo los diálogos |
| Edición y montaje | FFmpeg | LGPL/GPL · gratis | Video H.264 + audio AAC, 25 fps |
| Tipografías | Montserrat y Nunito | SIL Open Font License · gratis | Títulos y subtítulos |
| Documentos de JM | Conector de Google Drive | — | Lectura de AST-390, FR-SGI-46, PR-SGI-25, FR-SGI-43 y el logo |

**No se contrató ningún servicio ni se generó ningún gasto.**

## 2. Herramientas de IA generativa evaluadas (de pago)
| Herramienta | Para qué serviría | Costo de referencia* | Limitaciones |
|---|---|---|---|
| **IMG.LY CoDesign** (conector disponible en esta sesión: Veo 3.1, Kling v3, Seedance, ElevenLabs v3, música MiniMax) | Video 3D semirrealista, voces más naturales, música | Créditos (1 crédito = USD 0,001). Voz: ~20 créditos por frase (≈ USD 0,02). Video: no lo probé, cuesta mucho más que una imagen | Requiere cuenta IMG.LY. **El inicio de sesión no funcionó desde este entorno en la nube** (la página de retorno apunta a un servidor local del contenedor). Funcionaría desde el computador del usuario. |
| **Google Veo 3.1 Fast** (API) | Clips de video 3D con audio, 8 s por clip | ≈ USD 0,10–0,12 por segundo (720p–1080p) según intermediarios; precio oficial no verificado | Un episodio de 80 s ≈ USD 8–10 por toma, y se necesitan varias tomas por escena. **La consistencia del personaje entre clips no está garantizada**; hay que usar imágenes de referencia. |
| **Kling AI** | Video 3D desde imagen de referencia (mejor consistencia) | Planes de ~USD 7–10/mes (660 créditos) a ~USD 26–37/mes (3.000 créditos) según la fuente | Los créditos vencen cada mes. Fuentes con precios contradictorios: confirmar en kling.ai |
| **ElevenLabs** | Voces más naturales, acento latino; clonación de voz | Starter USD 6/mes (30.000 créditos ≈ 30 min); Creator USD 22/mes | Acento colombiano depende de las voces de la biblioteca. Clonar voces reales requiere autorización escrita de la persona. |

\*Precios tomados de fuentes de terceros en diciembre de 2026; **deben confirmarse en la página oficial antes de pagar**.

Fuentes consultadas: [OpenRouter – Veo 3.1 Fast](https://openrouter.ai/google/veo-3.1-fast), [WaveSpeed – precios Veo 3](https://wavespeed.ai/blog/cost-and-billing/google-veo-3-pricing/), [JSON2Video – Veo 3.1 Fast](https://json2video.com/video-models/veo-3.1-fast/), [eesel – precios Kling](https://www.eesel.ai/en/blog/kling-ai-pricing), [Luma – Kling pricing](https://lumalabs.ai/news/kling-pricing), [ElevenLabs – precios](https://elevenlabs.io/pricing/agents), [saascrmreview – ElevenLabs](https://saascrmreview.com/elevenlabs-pricing/).

## 3. Limitaciones honestas del Episodio 1
1. **Estilo visual:** el video es **animación 2.5D vectorial** (ilustración con sombreado y cámara), **no animación 3D semirrealista**. Con las herramientas gratuitas disponibles en este entorno no fue posible producir 3D cinematográfico. A cambio, se logra lo más difícil de la IA de video: **personajes 100 % consistentes** y cambios rápidos y gratuitos.
2. **Acento:** las voces son en español neutro/peninsular, **no colombiano**. Las expresiones del diálogo («parce», «hermano», «rapidito») sí son colombianas.
3. **Lip-sync:** se basa en la intensidad del audio (abre y cierra la boca), no en fonemas.
4. No probé generación de video con IA (requiere pago y cuenta).

## 4. Opciones para subir de nivel (requieren su autorización)
| Opción | Qué mejora | Costo estimado por episodio | Recomendación |
|---|---|---|---|
| A. **Voces ElevenLabs** (plan Starter) | Voces latinas más naturales | USD 6/mes alcanza para ~15 episodios | **Recomendada primero**: mayor impacto por menor costo. Solo cambia el archivo de voces; el resto del proyecto sigue igual. |
| B. **Planos 3D con Kling o Veo** a partir de las hojas de personaje | Tomas 3D semirrealistas | USD 20–60 por episodio (varias tomas por escena) | Usarla como «planos de apoyo» (p. ej. el chorro de agua o el tablero) dentro del montaje actual. |
| C. **Locutores reales** de JM o profesionales | Acento colombiano auténtico | Desde $0 (voluntarios de JM) | Muy buena opción: graban con el celular y se reemplazan los archivos WAV. |

Para cualquiera de estas opciones solo necesito su autorización y, en A y B, que cree la cuenta e inicie sesión desde su computador.
