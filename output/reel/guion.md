# Guion del reel — Jornadas Gastronómicas de Huesca (2026)

Vertical 1080×1920 · 30 fps · 18,50 s · voz Microsoft Helena Desktop (SAPI 5, rate 2) ·
pulso rítmico original sintetizado con ffmpeg (`sine` + `aecho`), sin pistas de terceros.

| Tiempo real de locución | Subtítulo (literal del brief) | Locución (Helena) |
|---|---|---|
| 0,35–6,13 s | «29 sitios. 38 platos. Tapas desde 2,70 €.» | 29 sitios. 38 platos. Tapas desde 2,70 euros. |
| 6,68–15,00 s | tapas, menús desde 19 €, gala hasta 85 € y fechas. | Tapas, menús desde 19 euros, gala hasta 85 euros. Del jueves 26 de noviembre al martes 1 de diciembre de 2026. |
| 15,55–17,95 s | «GUARDA ESTA GUÍA 📌 y etiqueta con quién vas» | Guarda esta guía y etiqueta con quién vas. |

Fechas en pantalla: jue 26 nov – mar 1 dic 2026.
Cifras: 29 sitios · 38 platos · 6 días.
Tapas desde 2,70 € · menús desde 19 € · gala hasta 85 €.

Notas de render:
- La locución se mide de los WAV generados y se encadena con 0,55 s de silencio
  entre líneas (0,35 s de entrada y 0,45 s de salida).
  Antes los retardos eran fijos (0/2/14 s) y la primera línea se solapaba con la segunda.
- Los momentos originales del brief (0–2, 2–14 y 14–18 s) siguen en `data/jornadas.json`;
  la tabla de arriba muestra el tiempo real de audio, no el del guion editorial.
- Los subtítulos se hornean como overlays de texto en seis escenas PNG generadas desde HTML
  con las fuentes locales DM Serif Display / DM Sans y la paleta exacta del spec.
- `€` pegado mediante U+00A0 en el render; este guion conserva el literal del JSON.
- El pulse se sintetiza en el momento del render: no se usa música ni audio de terceros.
- Corralaza, si aparece en la guía, se muestra como `por confirmar`.
- Publicación manual: el usuario revisa y publica; este render no publica nada.
