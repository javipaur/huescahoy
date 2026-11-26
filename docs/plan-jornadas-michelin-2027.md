# Plan de ejecución · Jornadas Gastronómicas Gala MICHELIN 2027

Estado: montado y verificado; en fase de rediseño visual y publicación en Instagram. Alcance aprobado el 26/11/2026; el usuario pidió «más explicación y bonito» y autorizó publicar y mostrar el resultado.

## Tareas

- [x] Cargar skills de proceso y diseño; consultar guía moderna de layout/cards.
- [x] Extraer el carrusel de Instagram y contrastar fechas con fuentes públicas.
- [x] Verificar y deduplicar locales; separar «confirmado» de «a confirmar».
- [x] Test (RED) del modelo de datos de la guía y del guion del Reel.
- [x] Página especial con estilo cómic/historia animada, SEO y JSON-LD.
- [x] Script idempotente de alta en agenda enlazado a la página especial (`npm run db:jornadas`; sin `DATABASE_URL` local no se ha ejecutado).
- [x] Test (GREEN): 29 ficheros / 235 pruebas. Build y lint sin errores.
- [x] Paquete de Instagram: portada Reel 9:16, guion + SRT, carrusel e historias.
- [x] Carrusel publicado con el primer diseño (ID `DgM1XMpADp3`).
- [ ] Rediseñar carrusel, historias y Reel con estilo cómic/póster del referente y más texto útil.
- [ ] Sustituir el carrusel publicado, subir las 3 historias y publicar el Reel.
- [ ] Verificar IDs/URLs, mostrar MP4 y capturas al usuario y cerrar con su revisión.

## Decisiones

- Estilo: viñeta de cómic, paleta cálida, trazo limpio, animación suave.
- Idioma: español.
- El texto se compone fuera de las imágenes; si falla la IA se usa placeholder SVG declarado.
- No se publica nada automáticamente: queda gate humano.
