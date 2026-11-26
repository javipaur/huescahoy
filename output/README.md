# Pack editorial — Jornadas Gastronómicas de Huesca (2026)

Guía guardable para `@huesca.hoy`: 29 locales, 38 propuestas, Huesca capital, jue 26 nov – mar 1 dic 2026. El pack es una guía editorial, no la fuente oficial.

## Actualizar el pack

1. Edita **solo `data/jornadas.json`**. Es la única fuente de verdad: precios, direcciones, propuestas, fechas, crédito y textos del reel están ahí. No edites los HTML/PNG resultantes a mano: se sobrescribirán.
2. Ejecuta `npm run jornadas:render`. Un solo comando regenera el carrusel, las historias, el PDF y el reel a partir del JSON.
3. Verifica con `node scripts/check-copy.mjs`, `node scripts/check-carrusel.mjs`, `node scripts/check-extras.mjs`, `node scripts/check-reel.mjs` y `npm run jornadas:qa` (cuando los correspondientes scripts estén presentes).

Si solo cambia una dirección o un precio, no hace falta tocar ninguna plantilla: cambia el JSON y vuelve a renderizar.

## Dónde están los artefactos

- `output/carrusel/slide-01.html` … `slide-11.html` y sus `.png`: 11 diapositivas de 1080 × 1350. La 11 es el itinerario sugerido, etiquetado como no oficial.
- `output/stories/story-01.png` … `story-03.png`: 3 historias verticales de 1080 × 1920.
- `output/guia.pdf`: resumen imprimible en A4 con el listado completo.
- `output/reel/reel.mp4`: vídeo vertical de 1080 × 1920, 30 fps, 15–20 s; con `guion.md` y `voz.wav` en la misma carpeta.
- `output/caption.md`: caption listo para publicar, con enlace oficial, hashtags y crédito literal.
- `output/prompts/image-backgrounds.md` y `output/prompts/video-clips.md`: prompts para regenerar fondos y clips a mano.
- `output/assets/fonts/`: DM Sans variable y DM Serif Display en local (sin dependencias de Google Fonts en runtime).
- `output/qa-report.md`: comprobaciones y dudas del control de calidad.

## Herramientas usadas

- **Node.js ≥ 20** y los scripts de `scripts/`: `jornadas-render-lib.mjs`, `render-carrusel.mjs`, `render-extras.mjs`, `render-reel.mjs`.
- **Playwright/Chromium** para renderizar los HTML a imagen y **sharp** para exportar PNG y medir tamaños.
- **ffmpeg** para el pulse rítmico original (`sine`/`aecho`) y el montaje del reel (`zoompan`, `xfade`, overlays); **PowerShell** con `Microsoft Helena Desktop` para la voz en español.
- **CSS + SVG** para las composiciones, la estrella genérica, el grano y la cuadrícula. **No se usó IA de imagen ni de vídeo: no había credenciales disponibles.** Los prompts de `output/prompts/` se dejaron solo para regeneración manual; el texto y los precios se añaden siempre en HTML, nunca generados dentro de una imagen.

## Pasos manuales que quedan

1. **Revisa los artefactos antes de publicar**: textos, tildes, precios, contraste y que los subtítulos del reel no queden tapados por la interfaz del móvil.
2. **Elige la música en la app**: el reel lleva un pulse sintetizado propio como guía, pero la pista final se selecciona manualmente en Instagram. No uses audio de terceros sin derechos.
3. **Publica tú**: este pack no publica nada automáticamente. Sube el carrusel con el caption de `output/caption.md` y el reel como publicación independiente.
4. **Si quieres sustituir un carrusel anterior**: Instagram no permite editar una publicación ya subida; bórrala y vuelve a publicarla con las imágenes y el caption nuevos. Hazlo solo si quieres reemplazarlo; deja el antiguo si prefieres conservarlo.

## Aviso antes de publicar

Antes de publicar, **contrasta horarios y cambios con la web oficial** (https://jornadas.hosteleriahuesca.com) y con cada local: las reservas y las alergias las gestiona cada establecimiento, el precio de Corralaza está `por confirmar` y el itinerario de la diapositiva 11 es una sugerencia editorial, no una ruta oficial. No afirmes disponibilidad ni horarios que no aparezcan en esa fuente.
