# Pack editorial Jornadas Gastronómicas Huesca 2026 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generar en `output/` un pack editorial completo (carrusel, reel, caption, stories, PDF, prompts, README y QA) a partir de una única fuente JSON, sin publicar en Instagram y sin inventar datos.

**Architecture:** `data/jornadas.json` es la fuente de verdad. Un módulo compartido (`scripts/jornadas-render-lib.mjs`) carga fuentes locales, paleta y Playwright; tres scripts consumen el JSON para producir HTML→PNG (carrusel, stories, PDF), un cuarto produce el reel con ffmpeg/ffmpeg-static y audio TTS local, y un quinto audita los artefactos contra el JSON. Ningún script escribe fuera de `data/`, `output/`, `scripts/` y los dos ficheros de documento ya listados.

**Tech Stack:** Node 20+, Playwright (Chromium), `sharp`, `ffmpeg`/`ffmpeg-static`, PowerShell `System.Speech` (Helena), Vitest, CSS/SVG puro, fuentes DM Serif Display + DM Sans alojadas en local.

**Spec:** `docs/superpowers/specs/2026-11-26-jornadas-pack-editorial-design.md`

## Global Constraints

- Idioma de entrega y QA: **español**.
- Paleta exacta (corrección del usuario): `#12281b`, `#16a34a`, `#128341`, `#a7e8c4`, `#ecf3ef`, `#ffffff`, `#5d7266`. **No burdeos**. `#a7e8c4` es el token «dorado» (`--color-gold`).
- Tipografías: **DM Serif Display** para titulares y **DM Sans** para cuerpo, descargadas en local; ninguna petición externa en tiempo de render.
- Tamaños: carrusel **1080×1350**, stories y reel **1080×1920**, reel **30 fps** y **15–20 s**.
- Texto mínimo en diapositivas: **28 px**; contraste **AA**; márgenes generosos; signo `€` **pegado** al número.
- Cabeceras de listado: **«Locales»**. No usar «elegir mesa».
- Crédito literal (slide final y caption): `Fuente: jornadas.hosteleriahuesca.com · Organiza: Asociación Provincial de Hostelería y Turismo de Huesca · Patrocina: DOP Somontano`.
- Corralaza: precio literal **`por confirmar`**, sin inventar alternativa.
- Cifras oficiales: **29 locales · 38 propuestas · 6 días**; fechas **jue 26 nov – mar 1 dic 2026**.
- No copiar el cartel oficial ni el logotipo de Michelin; estrella genérica propia.
- No generar texto con IA de imagen; las imágenes son HTML/CSS/SVG.
- No publicar en Instagram ni tocar credenciales; el usuario revisa y publica.
- No tocar los archivos ya modificados en `main`: `docs/jornadas-gastronomicas-michelin-2027.md`, `public/og/gastro-michelin-2027.png`, `src/app/(public)/planes/page.tsx`, `src/lib/gastro-michelin-2027.ts`.
- Commits **locales**, sin push; `git add` siempre con rutas explícitas.

## Review Focus

| Riesgo | Prueba que lo fija |
|---|---|
| Un precio/dirección/plato del brief se pierde o se altera al transcribirlo | Task 1: `tests/jornadas-data.test.ts` compara cadenas exactas y longitudes de cada categoría |
| El HTML se desborda o recorta al exportar a PNG | Task 3: `scripts/check-carrusel.mjs` verifica `scrollWidth <= clientWidth` en el DOM renderizado y dimensiones con `sharp` |
| Fuentes externas o gigantes caen en el render | Task 2: `scripts/check-render-lib.mjs` comprueba que los WOFF2 existen y que `cssBase()` no contiene `https://fonts.googleapis.com` |
| El reel no cumple duración/resolución/fps o usa música de terceros | Task 6: `ffprobe` en `scripts/check-reel.mjs`; el guion declara audio sintetizado propio |
| La paleta o el crédito se desvían del brief corregido | Task 7: `scripts/qa-jornadas.mjs` busca los siete hex y el crédito literal, y falla si aparece `burdeos` o `elegir mesa` |
| La ruta sugerida parece oficial | Task 1 y Task 7: `itinerario.esSugerencia === true` y etiqueta visible en slide 11 |
| El README no permite regenerar todo con un comando | Task 5: comprobación de que `npm run jornadas:render` existe y que el README lo documenta |

---

### Task 1 — Fuente de datos y validación (`data-curator`)

**Files:**
- Create: `data/jornadas.json`
- Create: `scripts/validate-jornadas.mjs`
- Create: `tests/jornadas-data.test.ts`

**Interfaces:**
- Consumes: el spec y el brief del usuario (no hay tareas previas).
- Produces: `data/jornadas.json` con `{ meta, general, categorias, noche, itinerario, reel }`; `validarJornadas(datos)` lanza si faltan cadenas obligatorias; el render posterior consume `categorias[].items[]` con `{ local, direccion, propuestas: [{ nombre, precio? }], precio? }`.

- [ ] **Step 1: Write the failing test**

Crea `tests/jornadas-data.test.ts` con aserciones exactas: `meta.locales === 29`, `meta.propuestas === 38`, `meta.dias === 6`, `meta.credito` igual al literal de Global Constraints, `categorias` con ids `tapas|especialidades|menus|gala`, longitudes de items `11|9|5|5`, presencia de `La Vermouterie` con `2,70 €`, de `Corralaza` con `por confirmar`, de `Lillas Pastia` con `85 €`, de `Casa Juan` en `noche.aperturas`, y `itinerario.esSugerencia === true`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npm test -- tests/jornadas-data.test.ts`  
Expected: FAIL porque `data/jornadas.json` no existe.

- [ ] **Step 3: Implement `data/jornadas.json` y `scripts/validate-jornadas.mjs`**

Transcribe íntegramente el brief: generales, 11 tapas, 9 especialidades, 5 menús, 5 galas, noche (2 locales + 2 aperturas) e itinerario sugerido construido solo con direcciones del brief. `validarJornadas(datos)` devuelve `true` o lanza con el primer campo ausente; úsalo desde el test.

- [ ] **Step 4: Run test to verify it passes**

Run: `npm test -- tests/jornadas-data.test.ts`  
Expected: PASS con todas las aserciones.

- [ ] **Step 5: Commit**

`git add data/jornadas.json scripts/validate-jornadas.mjs tests/jornadas-data.test.ts` y commit `feat(jornadas): add official data source and validation`.

---

### Task 2 — Sistema visual, fuentes locales y librería de render (`designer`)

**Files:**
- Create: `scripts/jornadas-render-lib.mjs`
- Create: `output/assets/fonts/DM-Serif-Display-Regular.woff2`, `output/assets/fonts/DM-Sans-Variable.woff2` (Google sirve DM Sans como variable: un solo archivo cubre 400–700)
- Create: `scripts/check-render-lib.mjs`
- Modify: `package.json` (añade `jornadas:render`, `jornadas:qa`)

**Interfaces:**
- Consumes: `data/jornadas.json` y la paleta del spec.
- Produces: `export const PALETA`, `TAMANO_CAROUSEL`, `TAMANO_HISTORIA`, `TAMANO_REEL`, `export function cssBase()`, `export function escapeHtml(s)`, `export function estrellaSvg(color, tamano)`, `export function precioDe(item, propuesta)`, `export async function conNavegador(fn)`, `export async function htmlAPng(html, ruta, tamano)`, `export async function htmlAPdf(html, ruta)`. `npm run jornadas:render` llama a los tres scripts de render en orden.

- [ ] **Step 1: Write the failing check**

Crea `scripts/check-render-lib.mjs`: importa la librería, comprueba que los dos WOFF2 existen y tienen > 10 KB, que `cssBase()` no incluye `fonts.googleapis`, que `escapeHtml('<b>&')` devuelve `&lt;b&gt;&amp;`, y que `precioDe({ precio: '5 €' }, { nombre: 'x' }) === '5 €'`.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-render-lib.mjs`  
Expected: FAIL por módulo inexistente.

- [ ] **Step 3: Download fonts and implement the library**

Descarga los dos WOFF2 del subset latin desde Google Fonts con `curl.exe` y guárdalos en `output/assets/fonts/`: DM Sans variable (`rP2Yp2ywxg089UriI5-g4vlH9VoD8Cmcqbu0-K4.woff2`) con `font-weight: 400 700` y DM Serif Display (`-nFnOHM81r4j6k0gjAW3mujVU2B2G_Bx0g.woff2`). Instala Playwright y Chromium como dependencias de desarrollo (`npm i -D playwright` y `npx playwright install chromium`). Implementa la librería con CSS embebido: `@font-face` local, tokens de color, grano SVG en data-URI, cuadrícula fina, estrella genérica y reglas tipográficas de 28 px mínimo. `htmlAPng` usa `deviceScaleFactor: 1` para clavar el tamaño exacto.

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/check-render-lib.mjs`  
Expected: PASS.

- [ ] **Step 5: Commit**

`git add package.json package-lock.json scripts/jornadas-render-lib.mjs scripts/check-render-lib.mjs output/assets/fonts` y commit `feat(jornadas): add local fonts and render library`.

---

### Task 3 — Carrusel 01–11 (`designer`)

**Files:**
- Create: `scripts/render-carrusel.mjs`
- Create: `scripts/check-carrusel.mjs`
- Generate: `output/carrusel/slide-01.html` … `slide-11.html` y `.png`

**Interfaces:**
- Consumes: `data/jornadas.json`, `scripts/jornadas-render-lib.mjs`.
- Produces: 11 pares HTML/PNG. Cada HTML incluye el texto renderizado que auditará Task 7. Slide 10 lleva el crédito literal; slide 11 lleva la etiqueta «Sugerencia editorial · no es una ruta oficial».

- [ ] **Step 1: Write the failing check**

Crea `scripts/check-carrusel.mjs`: verifica que existen los 11 HTML y 11 PNG, que cada PNG mide exactamente 1080×1350 con `sharp`, y que cada HTML contiene `<div class="slide"`.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-carrusel.mjs`  
Expected: FAIL por falta de artefactos.

- [ ] **Step 3: Implement the slide renderer**

Implementa `render-carrusel.mjs`: 01 portada, 02 cómo funciona, 03/04 tapas, 05/06 especialidades, 07 menús, 08 gala, 09 noche, 10 cierre con crédito, 11 itinerario. Cada bloque de datos se reparte entre las diapositivas indicadas sin duplicar ni perder items. Usa fondo claro/oscuro alternado de la paleta, una fila por local, dirección en gris pequeño, plato a la izquierda y precio a la derecha con línea de puntos. Llama a `htmlAPng`.

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/check-carrusel.mjs`  
Expected: PASS.

- [ ] **Step 5: Commit**

`git add scripts/render-carrusel.mjs scripts/check-carrusel.mjs output/carrusel` y commit `feat(jornadas): render editorial carousel`.

---

### Task 4 — Stories y PDF (`image-gen`)

**Files:**
- Create: `scripts/render-extras.mjs`
- Create: `scripts/check-extras.mjs`
- Generate: `output/stories/story-01.png` … `story-03.png`, `output/guia.pdf`

**Interfaces:**
- Consumes: `data/jornadas.json`, librería de Task 2 y plantillas de Task 3 (reutiliza `cssBase()`).
- Produces: 3 historias 1080×1920 (cuenta atrás, tapas desde 2,70 €, guarda la guía) y un PDF con el listado completo.

- [ ] **Step 1: Write the failing check**

Crea `scripts/check-extras.mjs`: exige 3 PNG de 1080×1920 y un `guia.pdf` mayor que 20 KB.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-extras.mjs`  
Expected: FAIL por falta de artefactos.

- [ ] **Step 3: Implement stories and PDF renderer**

Implementa `render-extras.mjs` con tres composiciones 9:16 dentro de la zona segura y un HTML de impresión A4 que incluye todas las categorías y el crédito. Usa `htmlAPng` y `htmlAPdf`. No uses IA de imagen: todo es CSS/SVG con la estrella genérica.

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/check-extras.mjs`  
Expected: PASS.

- [ ] **Step 5: Commit**

`git add scripts/render-extras.mjs scripts/check-extras.mjs output/stories output/guia.pdf` y commit `feat(jornadas): add stories and printable guide`.

---

### Task 5 — Caption, prompts y README (`copywriter`)

**Files:**
- Create: `output/caption.md`, `output/prompts/image-backgrounds.md`, `output/prompts/video-clips.md`, `output/README.md`
- Create: `scripts/check-copy.mjs`

**Interfaces:**
- Consumes: `data/jornadas.json`.
- Produces: textos publicables con CTA «guarda y etiqueta», enlace oficial, hashtags y crédito literal; documentación operativa.

- [ ] **Step 1: Write the failing check**

Crea `scripts/check-copy.mjs`: lee los cuatro ficheros y exige en `caption.md` el crédito literal, `jornadas.hosteleriahuesca.com`, `Guarda`/`guarda` y `etiqueta`; exige que en ninguno aparezca `elegir mesa`; exige que `README.md` contenga `npm run jornadas:render` y la nota de contrastar horarios con la web oficial.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-copy.mjs`  
Expected: FAIL por falta de ficheros.

- [ ] **Step 3: Write the copy and docs**

Redacta el caption con gancho, emojis moderados y hashtags; los prompts de fondo/vídeo (aunque no se usó IA, para regeneración manual) y un README que explique: editar solo `data/jornadas.json`, ejecutar `npm run jornadas:render`, dónde están los artefactos, qué herramientas se usaron y qué pasos manuales quedan (elegir música en la app, publicar, borrar/republicar el carrusel anterior si el usuario quiere).

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/check-copy.mjs`  
Expected: PASS.

- [ ] **Step 5: Commit**

`git add scripts/check-copy.mjs output/caption.md output/prompts output/README.md` y commit `docs(jornadas): add caption, prompts and README`.

---

### Task 6 — Reel 1080×1920 (`video-editor`)

**Files:**
- Create: `scripts/render-reel.mjs`, `scripts/check-reel.mjs`, `scripts/tts-helena.ps1`
- Generate: `output/reel/reel.mp4`, `output/reel/guion.md`, `output/reel/voz.wav`

**Interfaces:**
- Consumes: `data/jornadas.json`, librería de Task 2, imágenes de Task 3.
- Produces: MP4 H.264 1080×1920, 30 fps, 15–20 s con voz Helena y pulse rítmico sintetizado sin derechos de terceros.

- [ ] **Step 1: Write the failing check**

Crea `scripts/check-reel.mjs`: localiza `ffprobe` (PATH, `ffmpeg-static` o la ruta conocida en `%TEMP%\opencode\ffmpeg-temp`) y exige `width=1080`, `height=1920`, `r_frame_rate=30/1` y `duration` entre 15 y 20.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/check-reel.mjs`  
Expected: FAIL porque el MP4 no existe.

- [ ] **Step 3: Implement the reel renderer**

Genera escenas PNG desde HTML (gancho, tapas, menús, gala, fechas, CTA), voice-over con `Microsoft Helena Desktop` mediante PowerShell, un pulse rítmico original con ffmpeg (`sine`/`aecho`, sin pistas externas) y compón con `zoompan` + `xfade` + overlays. Escribe `guion.md` con los tiempos y subtítulos exactos del brief.

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/check-reel.mjs`  
Expected: PASS con duración y resolución correctas.

- [ ] **Step 5: Commit**

`git add scripts/render-reel.mjs scripts/check-reel.mjs scripts/tts-helena.ps1 output/reel` y commit `feat(jornadas): render 18s vertical reel`.

---

### Task 7 — QA final contra el JSON (`qa-reviewer`)

**Files:**
- Create: `scripts/qa-jornadas.mjs`
- Generate: `output/qa-report.md`

**Interfaces:**
- Consumes: todos los artefactos y `data/jornadas.json`.
- Produces: informe con comprobaciones y dudas; exit code 1 si falta cualquier cadena obligatoria.

- [ ] **Step 1: Write the failing check**

Crea `scripts/qa-jornadas.mjs` con una lista de comprobaciones: para cada `item` del JSON, su `local`, `direccion`, cada `nombre` y cada `precio` deben aparecer en al menos un HTML del carrusel; el crédito literal y `por confirmar` deben aparecer; deben existir 11 PNG 1080×1350, 3 PNG 1080×1920, PDF, MP4, caption y README; ningún HTML debe tener `scrollWidth > clientWidth` al medirlo en Playwright; prohibidos `elegir mesa`, `burdeos` y `Michelin` como marca.

- [ ] **Step 2: Run check to verify it fails**

Run: `node scripts/qa-jornadas.mjs`  
Expected: FAIL por falta de informe/artefactos.

- [ ] **Step 3: Implement the QA script and report**

Implementa la medición de desbordes con Playwright y la comparación de cadenas. Genera `output/qa-report.md` con secciones «Comprobado» y «Dudas», incluyendo la ambigüedad controlada del recuento de 38 propuestas (cifra oficial tomada del brief) y la música manual.

- [ ] **Step 4: Run check to verify it passes**

Run: `node scripts/qa-jornadas.mjs`  
Expected: PASS y `output/qa-report.md` escrito.

- [ ] **Step 5: Commit**

`git add scripts/qa-jornadas.mjs output/qa-report.md` y commit `test(jornadas): add artifact QA against JSON`.

---

### Task 8 — Verificación del repositorio

**Files:** ninguno nuevo.

**Interfaces:** consume todos los tasks anteriores.

- [ ] **Step 1: Run the existing suite**

Run: `npm test`  
Expected: todas las pruebas pasan, incluida la nueva.

- [ ] **Step 2: Run lint**

Run: `npm run lint`  
Expected: sin errores nuevos.

- [ ] **Step 3: Verify the deliverable tree**

Run: `Get-ChildItem -Recurse output | Select-Object FullName,Length`  
Expected: todos los ficheros listados en el spec existen y tienen tamaño > 0.

- [ ] **Step 4: Report to the user**

Entrega la ruta `C:\ProyectosGit\huescahoy\output\`, resumen, herramientas usadas, pasos manuales y la lista de comprobaciones/dudas del QA. No publicar.
