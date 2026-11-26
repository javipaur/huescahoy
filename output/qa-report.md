# QA final — pack editorial de las Jornadas Gastronómicas de Huesca (2026)

Estado: **PASS** · 120 comprobaciones · 0 fallos.

## Comprobado

- **Literales del brief, no sólo el JSON:** `task-1-data.md` contiene todos los literales y `data/jornadas.json` coincide con ellos, locales, direcciones, nombres de propuesta y precios incluidos. Se normalizan U+00A0 → espacio y entidades HTML (`&amp;`) antes de comparar.
- **Carrusel:** para cada `item` del JSON y para cada entrada literal del brief, su `local`, `direccion`, cada `nombre` y cada `precio` aparecen en al menos un HTML de `output/carrusel/`. Presentes el crédito exacto, `por confirmar`, `29 locales`, `38 propuestas`, `6 días` y la frase factual permitida «Coincide con la gala de la Guía Michelin».
- **Formatos:** 11 HTML + 11 PNG a 1080×1350, 3 stories HTML + 3 PNG a 1080×1920, `guia.pdf` (>20 KB), `reel.mp4`, `caption.md` y `README.md`, todos presentes y no vacíos.
- **Desbordes:** medidos con Playwright en los 21 HTML (carrusel, stories, escenas del reel y guía); ninguno tiene `scrollWidth > clientWidth` en el documento ni en sus elementos.
- **Reel:** los tres textos del guion/caption coinciden con los literales del brief, incluidos los guillemetes en `data/jornadas.json`.
- **Prohibiciones:** ni «elegir mesa» ni el color de la paleta anterior aparecen en el texto publicable. «Michelin» se acepta únicamente en la frase de coincidencia del brief; no hay afirmaciones de endorsement, premio, recomendación ni sello oficial sobre @huesca.hoy. En `output/prompts/` el color antiguo aparece sólo en listas negativas de generación, no en la paleta aplicada.
- **Checks previos integrados:** render-lib 27/27, carrusel 11/11, extras 20/20, copy 14/14 y reel 1080×1920 / 30 fps / 18,000 s.

## Dudas

- **Recuento de propuestas:** se mantiene `38 propuestas` porque es la cifra oficial literal del brief. El desglose itemizado da entre **37–40** según cómo se cuenten las bebidas incluidas en tapas y menús; es una ambigüedad controlada, no un error de transcripción.
- **Música del reel:** se sintetizó un pulso original como referencia, pero la **música final se elige manualmente en la app** de publicación. No se publica nada automáticamente.
- **Corralaza:** `por confirmar` se respeta literalmente; hay que contrastar el precio con el local antes de publicar.
- **Itinerario:** la diapositiva 11 está etiquetada como sugerencia **no oficial**; horarios y disponibilidad deben verificarse con cada local y con la web oficial.
- **Observaciones menores del carrusel (no bloqueantes):** el índice de local empieza en 00 y el eyebrow de slide 11 sale en mayúsculas por CSS. Son decisiones de maquetación, sin pérdida de información.
- Se recomienda una **revisión visual humana** porque el modelo no puede ver imágenes: antes de publicar conviene revisar personalmente los PNG, el PDF y el MP4 (legibilidad, contraste y ritmo), además de contrastar horarios y cambios con la web oficial.
