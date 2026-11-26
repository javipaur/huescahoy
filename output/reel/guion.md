# Guion del reel — Jornadas Gastronómicas de Huesca (2026)

Vertical 1080×1920 · 30 fps · 18 s · voz Microsoft Helena Desktop (SAPI 5) ·
pulso rítmico original sintetizado con ffmpeg (`sine` + `aecho`), sin pistas de terceros.

| Tiempo | Subtítulo (literal del brief) | Locución (Helena) |
|---|---|---|
| 0–2 s | «29 sitios. 38 platos. Tapas desde 2,70 €.» | 29 sitios. 38 platos. Tapas desde 2,70 euros. |
| 2–14 s | tapas, menús desde 19 €, gala hasta 85 € y fechas. | Tapas, menús desde 19 euros, gala hasta 85 euros. Del jueves 26 de noviembre al martes 1 de diciembre de 2026. |
| 14–18 s | «GUARDA ESTA GUÍA 📌 y etiqueta con quién vas» | Guarda esta guía y etiqueta con quién vas. |

Fechas en pantalla: jue 26 nov – mar 1 dic 2026.
Cifras: 29 sitios · 38 platos · 6 días.
Tapas desde 2,70 € · menús desde 19 € · gala hasta 85 €.

Notas de render:
- Los subtítulos se hornean como overlays de texto en seis escenas PNG generadas desde HTML
  con las fuentes locales DM Serif Display / DM Sans y la paleta exacta del spec.
- `€` pegado mediante U+00A0 en el render; este guion conserva el literal del JSON.
- El pulse se sintetiza en el momento del render: no se usa música ni audio de terceros.
- Corralaza, si aparece en la guía, se muestra como `por confirmar`.
- Publicación manual: el usuario revisa y publica; este render no publica nada.
