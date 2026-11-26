# Pack editorial de las Jornadas Gastronómicas de Huesca (2026)

**Estado:** aprobado por el usuario mediante el brief recibido el 26/11/2026.  
**Fuente de datos:** `jornadas.hosteleriahuesca.com`, listado consultado el 23/11/2026 y recopilado por @parejadedisfrutones.

## Intento

Publicar en `@huesca.hoy` una guía guardable de las Jornadas Gastronómicas de Huesca (capital, jue 26 nov – mar 1 dic 2026) que coinciden con la gala de la Guía Michelin. El pack debe servir para decidir dónde comer, guardarlo y compartirlo; no sustituye la información oficial ni inventa datos.

## Objetivos

- Un carrusel de 10 diapositivas (+ una extra de itinerario) con todos los precios, platos y direcciones del brief.
- Un reel vertical de 15–20 s con gancho, ritmo y CTA.
- Caption, prompts de regeneración, README operativo y QA verificable.
- Un solo fichero de datos (`data/jornadas.json`) como fuente de verdad; cambiarlo y re-renderizar debe bastar para actualizar todo.

## No objetivos / antíobjetivos

- No copiar el cartel oficial ni el logotipo de Michelin.
- No generar texto con IA de imagen (inventa letras y precios).
- No publicar automáticamente en Instagram: el usuario revisa y publica.
- No afirmar horarios, disponibilidad ni precios fuera de lo que dice el brief.
- No usar burdeos: el usuario corrigió la paleta a la de la web.

## Decisiones cerradas

| Tema | Decisión |
|---|---|
| Paleta | Web real: `#12281b`, `#16a34a`, `#128341`, `#a7e8c4`, `#ecf3ef`, `#ffffff`, `#5d7266`. Alternar claro/oscuro de esa paleta; `#a7e8c4` hace las veces de «dorado» (`--color-gold`). |
| Tipografía | Serif display de alto contraste para titulares (DM Serif Display) y sans limpia para cuerpo (DM Sans), descargadas en local. |
| Cabeceras de listado | «Locales», no «Restaurantes» ni «elegir mesa». |
| Crédito exacto | `Fuente: jornadas.hosteleriahuesca.com · Organiza: Asociación Provincial de Hostelería y Turismo de Huesca · Patrocina: DOP Somontano` |
| Corralaza | Precio literal: `por confirmar`. |
| Estrella | Icono genérico dibujado en CSS/SVG; nunca el logo Michelin. |
| Textura | Grano sutil, cuadrícula fina y estrella recurrente adaptada al token dorado de la web. |
| Mínimo de texto | 28 px en las diapositivas; contraste AA; márgenes generosos; `€` pegado al número. |
| Publicación | Solo después de aprobación explícita del usuario. |

## Datos que deben aparecer

- Generales: Huesca capital, 26 nov – 1 dic 2026, 29 locales, 38 propuestas, 6 días, estrella LED en la puerta de cada local, reservas y alergias las gestiona cada local.
- Tapas: 11 locales con sus direcciones, propuestas y precios (desde 2,70 €).
- Especialidades: 9 locales, incluido Corralaza «por confirmar».
- Menús hasta 35 €: 5 locales (desde 19 €).
- Menús de gala: 5 locales (hasta 85 €).
- Noche: Calabria Club, Revolution Track y aperturas especiales de Calabria Club y Casa Juan.
- El listado detallado y literal está en el mensaje del usuario y se transcribe íntegro a `data/jornadas.json`.

## Entregables

- `output/carrusel/slide-01.png` … `slide-10.png` (1080×1350) y sus HTML fuente.
- `output/carrusel/slide-11.png` + HTML: itinerario sugerido, claramente etiquetado como no oficial.
- `output/reel/reel.mp4` (1080×1920, 30 fps, 15–20 s) y guion/subtítulos.
- `output/caption.md`.
- `output/prompts/` con prompts de imagen y vídeo usados/para regenerar.
- `output/README.md` con instrucciones de edición y re-renderizado en un comando.
- `output/stories/` con 3 historias 9:16 y `output/guia.pdf` (opcionales pero incluidos).
- `output/qa-report.md` con lo comprobado y las dudas.

## Estructura del reel

- 0–2 s: «29 sitios. 38 platos. Tapas desde 2,70 €.»
- 2–14 s: tapas, menús desde 19 €, gala hasta 85 € y fechas.
- 14–18 s: «GUARDA ESTA GUÍA 📌 y etiqueta con quién vas».
- Subtítulos grandes dentro de la zona segura; cortes al ritmo; transiciones suaves.
- Sin pistas de terceros: música sintetizada propia o paso manual en la app.

## QA obligatorio

- Cada precio, dirección y plato de los PNG debe corresponder al JSON.
- Sin desbordes ni líneas cortadas; tildes y ñ correctas; `€` pegado.
- Contraste AA y legibilidad en móvil.
- El informe final debe listar comprobaciones y dudas.

## Aviso operativo

El README debe recordar que hay que contrastar horarios y cambios con la web oficial antes de publicar.
