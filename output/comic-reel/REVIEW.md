# Revisión del prototipo cómic-reel

## Versión actual

- Duración: **44,52 s**. Voz de Helena a `Rate 0` y `Volume 85`, sin pulso ni música; la pista del proyecto baja el volumen con `data-volume="0.7"`.
- Cinco líneas de locución con pausas medidas: `0,40–7,58`, `8,23–16,50`, `17,15–27,01`, `27,66–40,40` y `41,05–44,02`.
- Cuatro viñetas: cifras (`0–7,90`), Michelin (`7,90–16,82`), guía de seis casos (`16,82–40,72`) y CTA (`40,72–44,52`). Los cambios de viñeta caen en la mitad de las pausas de voz, para que cada frase arranque dentro de su imagen.
- La guía se reparte en dos páginas de tres casos: página A para las dos tapas y el Menú Autumnus; página B para la Coca de longaniza de Graus, el Menú Gala Estrellas y el Menú Carmen.
- Render local para revisión: `renders/comic-reel-vista-previa.mp4` (30 fps, `looks` / CRF 16).

## Llamadas creativas

- Se mantiene el estilo cómic del prototipo y se amplía de tres a seis casos; la fuente es `data/jornadas.json`, sin inventar locales ni platos.
- La voz narra cifras, Michelin, los seis casos y el CTA; los matices de precio y bebida se dejan visibles en las tarjetas para no alargar la locución ni confundir los 85 € con tapas.
- «Gala de la Guía Michelin» es el evento; «Menús de gala hasta 85 €» son comidas. Se escriben de forma distinta en la viñeta 2 y en la guía.
- Se eliminaron las olivas con brazos, las estrellas con cara, los muñecos y el teléfono con cara; los pinchos son reconocibles: cucurucho de foie, gamba con bechamel, coca de longaniza y pases de menú.
- Paleta y tipografía de la web: `#ffffff`, `#ecf3ef`, `#12281b`, `#5d7266`, `#16a34a`, `#128341` y `#a7e8c4`, con Sora y Manrope embebidas en `assets/fonts/`.
- Las animaciones SVG usan solo `opacity`, `x` e `y`; el temblor de las tarjetas es determinista (semilla fija) y el cambio de página tiene un fundido corto.
- No se construyeron las otras dos líneas argumentales que se plantearon al empezar el proyecto; el prototipo sigue siendo una sola historia.

## Texto y matices

- Todos los casos salen de `data/jornadas.json`:
  - La Vermouterie — Cucurucho de foie — 2,70 €.
  - Café Bar Roma — Gamba con bechamel — 2,80 €.
  - Restaurante Mérida — Menú Autumnus — 19 € de lunes a viernes; 25 € sábado y domingo.
  - Café del Arte — Coca de longaniza de Graus — 15 €.
  - Restaurante Martín Viejo — Menú Gala Estrellas — 50 €, con bebida.
  - Lillas Pastia — Menú Carmen, 8 pases — 85 €, sin bebida.
- La línea 3 de la voz incluye Mérida con su precio de lunes a viernes; los 85 € se presentan siempre como menú de Lillas Pastia, sin bebida, nunca como tapa.
- Las tarjetas mantienen la condición «con bebida» / «sin bebida» y el matiz de días del Menú Autumnus.
- El CTA apunta a `jornadas.hosteleriahuesca.com`.

## Verificación

- `check --json` (repetido al final): correcto, 0 errores y 0 avisos; `layout.duration: 44.52`. Informe: `.hyperframes/artifacts/checks/76923e2e-b1d4-402e-9f45-7b31469f3601.json`.
- `inspect --json --samples=16 --at-transitions` (repetido al final): correcto, `issueCount: 0` y `totalIssueCount: 0`.
- `snapshot --review`: 23 fotogramas en `.hyperframes/artifacts/snapshots/07e43123-e987-4a36-9250-40814562d605/`, con hojas `review-beats.jpg`, tres costuras y `review-phone.jpg`.
- `timeline --json`: duración 44,52 s; viñetas y audio alineadas con los tiempos reales del WAV.
- `audio ... --json` sobre el MP4: pista de 44,533 s, 48 kHz, estéreo, detectada como voz, `-24,1 LUFS`, pico `-7,7 dB`, `clipping.count: 0` y sin avisos.
- El render se hizo en local con `--quality looks`; no se ha publicado ni commiteado el prototipo.

## Pendiente de revisión humana

- El modelo ha medido la voz y comprobado la imagen con `check`, `inspect` y snapshots, pero no puede escuchar el audio ni ver las imágenes. Falta que el usuario confirme el tono de Helena, el volumen y la legibilidad de las dos páginas de tarjetas en el MP4.
- El contenido de `output/caption.md` sigue sin guardarse; el caption pegado en el chat no se ha añadido al proyecto.
