# Prompts — clips del reel (regeneración manual)

## Cómo se generó el vídeo entregado

**No se usó IA de vídeo: no había credenciales disponibles.** El reel se montó con fotogramas HTML/CSS/SVG renderizados con Playwright/Chromium desde `data/jornadas.json`, voz en español sintetizada con `Microsoft Helena Desktop` y un pulse rítmico **original** creado con ffmpeg (`sine`/`aecho`, sin pistas de terceros). La composición se hizo con `zoompan`, `xfade` y overlays a 1080 × 1920, 30 fps y 18,5 s. La locución se mide de los WAV y se encadena con 0,55 s de silencio entre líneas (rate 2 de Helena) para que ninguna voz se pise. La música definitiva se elige manualmente en la app.

Estos prompts describen los mismos clips para quien quiera regenerarlos con una herramienta de vídeo. Mantén los subtítulos y los datos como capas externas tomadas de `output/reel/guion.md`; no pidas a la IA que escriba texto en la imagen.

## Reglas comunes (todos los clips)

- Vertical 9:16, 1080 × 1920 px, 30 fps. Duración total 15–20 s (el montaje actual es de 18,5 s, calculado a partir de la locución).
- Movimiento lento y continuo: paneo suave o zoom muy leve; cortes secos al ritmo y transiciones `xfade` cortas. Nada de flashes ni vibración.
- Paleta exacta sin burdeos: `#12281b`, `#16a34a`, `#128341`, `#a7e8c4`, `#ecf3ef`, `#ffffff`, `#5d7266`. Grano sutil, cuadrícula fina y estrella genérica de cinco puntas; nunca el logotipo de Michelin ni el cartel oficial.
- Sin texto incrustado en los fotogramas: los subtítulos se superponen después en la zona segura, con tipografía grande y contraste AA.
- Sin música ni efectos de terceros. Si se genera audio, debe ser una base original y silenciosa: la voz y la música se ajustan en la app.

## Clip 1 — gancho (0–2 s)

**Prompt:** Plano vertical 9:16 de una estrella de cinco puntas en menta `#a7e8c4` sobre verde profundo `#12281b`, cuadrícula fina, acercamiento muy lento, fondo limpio en la zona central para un subtítulo grande, estética editorial gastronómica, 2 s, sin texto.

**Negativo:** texto, números, logotipos, estrella Michelin, burdeos, comida fotografiada, movimiento brusco.

## Clip 2 — tapas (2–6 s)

**Prompt:** Plano vertical con fondo claro `#ecf3ef`, retícula fina en `#128341` y pequeñas estrellas genéricas que aparecen una a una como puntos de una lista; paneo lateral muy suave, aireado, zona amplia para subtítulos, 4 s, sin texto.

**Negativo:** platos reales, manos, texto, precios, marcas, tonos burdeos, transiciones llamativas.

## Clip 3 — menús (6–10 s)

**Prompt:** Plano vertical con fondo oscuro `#12281b` y una banda fina en `#16a34a` que se desplaza lentamente, estrella de cinco puntas en `#a7e8c4`, grano sutil, sensación de cartel impreso en movimiento, espacio libre para subtítulos, 4 s, sin texto.

**Negativo:** letras, cifras, sellos, logotipo Michelin, fotos de platos, burdeos, destellos.

## Clip 4 — gala y fechas (10–14 s)

**Prompt:** Plano vertical con fondo marfil `#ecf3ef`, líneas finas en `#5d7266` y una estrella grande en `#128341` que crece muy lentamente, composición equilibrada y elegante, zona segura despejada para las fechas y el texto, 4 s, sin texto.

**Negativo:** texto horneado, dorado metálico, confeti, logotipos, burdeos, personas, ritmo acelerado.

## Clip 5 — cierre y CTA (14–18 s)

**Prompt:** Plano vertical con fondo verde profundo `#12281b`, estrella genérica en `#a7e8c4` y cuadrícula fina; zoom saliente muy suave que termina en calma, amplio espacio inferior para el subtítulo de guardado y etiquetado, 4 s, sin texto.

**Negativo:** texto, iconos de guardado generados, marcas de agua, logotipos, burdeos, cortes bruscos, audio externo.

## Verificación tras una regeneración

Ejecuta `npm run jornadas:render` y comprueba el resultado con `node scripts/check-reel.mjs` (debe dar 1080 × 1920, 30 fps y 15–20 s). Escucha la voz: entre las tres líneas debe haber silencio (0,55 s) y ninguna puede solaparse. Revisa después en el móvil que los subtítulos no queden bajo la interfaz de la app y que el contraste siga siendo legible.
