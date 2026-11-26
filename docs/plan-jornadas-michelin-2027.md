# Plan de ejecución · Jornadas Gastronómicas Gala MICHELIN 2027

Estado: montado y verificado; pendiente de revisión final del usuario y de alta en agenda con base de datos. Alcance aprobado el 26/11/2026.

## Tareas

- [x] Cargar skills de proceso y diseño; consultar guía moderna de layout/cards.
- [x] Extraer el carrusel de Instagram y contrastar fechas con fuentes públicas.
- [x] Verificar y deduplicar locales; separar «confirmado» de «a confirmar».
- [x] Test (RED) del modelo de datos de la guía y del guion del Reel.
- [x] Página especial con estilo cómic/historia animada, SEO y JSON-LD.
- [x] Script idempotente de alta en agenda enlazado a la página especial (`npm run db:jornadas`; sin `DATABASE_URL` local no se ha ejecutado).
- [x] Test (GREEN): 29 ficheros / 235 pruebas. Build y lint sin errores.
- [x] Paquete de Instagram: portada Reel 9:16, guion + SRT, carrusel e historias.
- [ ] Revisión final de todo el branch (fresh review) y entrega al usuario.

## Decisiones

- Estilo: viñeta de cómic, paleta cálida, trazo limpio, animación suave.
- Idioma: español.
- El texto se compone fuera de las imágenes; si falla la IA se usa placeholder SVG declarado.
- No se publica nada automáticamente: queda gate humano.
