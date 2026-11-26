# Prompts — fondos de las diapositivas (regeneración manual)

## Cómo se generaron los fondos entregados

**No se usó IA de imagen: no había credenciales disponibles.** Los fondos del pack son composiciones en **CSS + SVG** (cuadrícula fina, grano sutil y estrella genérica de cinco puntas) renderizadas con Playwright/Chromium desde `data/jornadas.json` y exportadas a PNG con `sharp`. El texto, los precios y las direcciones se añaden después en HTML, nunca en la imagen de fondo.

Estos prompts sirven para regenerar los fondos a mano con otra herramienta de imagen. Si se usan, **el texto y los datos deben seguir añadiéndose en HTML**: la IA suele inventar letras, cifras y precios.

## Reglas comunes (todos los fondos)

- Formato: 1080 × 1350 px para el carrusel; 1080 × 1920 px para historias y escenas del reel.
- Paleta exacta, sin burdeos: verde profundo `#12281b`, verde vivo `#16a34a`, verde medio `#128341`, menta `#a7e8c4` (también usada como «dorado»), marfil `#ecf3ef`, blanco `#ffffff` y gris verdoso `#5d7266`.
- Alternar composiciones claras (fondo `#ecf3ef`, tinta `#12281b`) y oscuras (fondo `#12281b`, tinta `#a7e8c4`).
- Textura: grano muy sutil y cuadrícula fina; estrella de cinco puntas dibujada como SVG, nunca el logotipo de Michelin ni el cartel oficial.
- Sin texto legible, sin números, sin precios, sin logotipos, sin marcas de agua. Dejar amplio espacio limpio para la tipografía: DM Serif Display para titulares y DM Sans para cuerpo.
- Zona segura: márgenes de 40 px en el carrusel; en vertical, evitar la franja superior e inferior reservada por la app.

## Fondo A — portada y cierre

**Prompt:** Fondo editorial minimalista para una guía gastronómica de Huesca, 1080 × 1350, verde profundo `#12281b` con una gran estrella de cinco puntas en menta `#a7e8c4` desplazada a un lado, cuadrícula fina casi invisible, grano sutil, mucho espacio negativo en el centro para un titular serif, sensación de cartel de ciudad contemporáneo, luz suave, sin texto.

**Negativo:** texto, letras, números, precios, logotipos, cartel oficial, estrella Michelin, burdeos, fotos de comida, personas, sombras duras.

## Fondo B — tapas

**Prompt:** Fondo claro `#ecf3ef` con una retícula fina en verde `#128341`, una estrella pequeña en menta `#a7e8c4` y una textura de grano muy tenue en una esquina; composición ligera y editorial, 1080 × 1350, espacio amplio a la izquierda para bloques de texto, sin texto.

**Negativo:** platos fotografiados, cubiertos, texto, números, marcas, logotipo Michelin, burdeos, exceso de contraste.

## Fondo C — especialidades

**Prompt:** Fondo oscuro `#12281b` con degradado suave hacia `#128341`, cuadrícula fina y una estrella genérica de cinco puntas en `#a7e8c4` al fondo, textura de grano de película muy ligera, 1080 × 1350, composición sobria y gastronómica, gran zona limpia para el texto, sin texto.

**Negativo:** texto, precios, nombres de locales, fotos, logotipos, dorado metálico, burdeos, brillos saturados.

## Fondo D — menús (hasta 35 €) y menús de gala

**Prompt:** Fondo claro `#ffffff` con bandas finas horizontales en `#a7e8c4` y `#ecf3ef`, una estrella de cinco puntas dibujada en `#128341`, estética de menú impreso minimalista, mucho blanco, 1080 × 1350, jerarquía visual limpia para dos columnas de texto, sin texto.

**Negativo:** letras, cifras, sellos de premios, logotipo Michelin, fotos de platos, tonos burdeos, papel amarillento.

## Fondo E — noche

**Prompt:** Fondo oscuro `#12281b` con halo radial discreto en `#16a34a`, cuadrícula fina y pequeñas estrellas genéricas en `#a7e8c4` como luces lejanas, ambiente nocturno elegante y contenido, 1080 × 1350, espacio central despejado, sin texto.

**Negativo:** texto, cócteles fotografiados, personas, neón saturado, logotipos, burdeos, exceso de bokeh.

## Fondo F — itinerario sugerido (no oficial)

**Prompt:** Fondo claro `#ecf3ef` con una línea de puntos fina serpenteante en `#5d7266` y estrellas pequeñas en `#a7e8c4` en los puntos de parada, estética de mapa editorial muy simplificado, 1080 × 1350, amplio margen para texto, sin texto.

**Negativo:** mapa real con calles o nombres, texto, etiquetas, logotipos, iconos de marcas, burdeos, colores outside la paleta.

## Uso en el pipeline actual

`scripts/render-carrusel.mjs`, `scripts/render-extras.mjs` y `scripts/render-reel.mjs` crean sus fondos con `cssBase()` de `scripts/jornadas-render-lib.mjs`; no dependen de estos prompts. Para sustituir un fondo por una imagen generada a mano, colócala en `output/assets/` y ajusta la plantilla HTML correspondiente; vuelve a ejecutar `npm run jornadas:render` y revisa contraste y desbordes.
