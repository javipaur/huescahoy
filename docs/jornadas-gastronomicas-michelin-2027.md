# Paquete editorial · Jornadas Gastronómicas Gala MICHELIN 2027

Fechas: **26 de noviembre – 1 de diciembre de 2026**. Gala: **1 de diciembre**, Auditorio Carlos Saura (Palacio de Congresos, Huesca). Verificado el 26/11/2026.

## Qué está montado

| Pieza | Dónde |
| --- | --- |
| Guía especial con estilo cómic y directorio filtrable | `/jornadas-gastronomicas-michelin-2027` |
| Enlace destacado desde planes | `/planes` |
| Alta en agenda (pendiente de ejecutar con DB) | `npm run db:jornadas` |
| Datos, guion y reglas de deduplicación | `src/lib/gastro-michelin-2027.ts` |
| Paquete completo en JSON | `GET /api/gastro-michelin-2027` |
| Portada 9:16 del Reel | `GET /api/reels/gastro-michelin-2027` |
| Viñeta sin texto (SVG propio) | `public/reels/vineta-gastro-michelin.svg` |

La ilustración es vectorial hecha con código, no IA. El crédito lo dice así en la portada y en el guion.

## Fuentes

1. Cadena SER / Radio Huesca (20/11/2026): 29 establecimientos, medio centenar de propuestas previsto.
2. Heraldo de Aragón (20/11/2026): fechas de las jornadas y presentación en Fendo.
3. Excelencias Gourmet: gala el 1 de diciembre, Carmelo Bosque al frente de la propuesta gastronómica.
4. Carrusel de `@parejadedisfrutones` con `@do_somontano`: lista de perfiles. No se han copiado ni su texto ni sus fotos.

**Límites que hay que mantener en cualquier publicación:** platos, precios, horarios y reservas los publica cada local; `@alluebeatriz`, `@revolution.track`, `@lusuella` y `@merida.huesca` están marcados como «a confirmar»; `@lacorralaza` y `@lacorralaza.huesca` son el mismo sitio; `@rugaca_bar` aparecía dos veces.

## Carrusel (9 viñetas, 1080 × 1350)

Texto para superponer, nunca incrustado en el dibujo:

1. **Huesca se viste de estrella** — «26 nov · 1 dic / Jornadas gastronómicas» — pie: «Guía para guardar».
2. **Qué hay** — «Antes de la gala, tapas y menús especiales / 29 locales adheridos · medio centenar de propuestas / Lo cuenta la Asociación de Hostelería» — pie: «Dato de Cadena SER · 20/11/2026».
3. **Cómo usar esta guía** — «1 · Elige un local de la lista / 2 · Escríbele para reservar / 3 · Guarda la guía para el día» — pie: «Platos, precios y horarios: cada local».
4. **Mesas (1)** — primer bloque de cinco locales.
5. **Mesas (2)** — segundo bloque.
6. **Mesas (3)** — tercer bloque.
7. **Mesas (4)** — cuarto bloque.
8. **A confirmar** — cuatro perfiles dudosos — pie: «Comprueba con cada local antes de ir».
9. **Elige mesa** — «Gala MICHELIN 2027 · 1 diciembre / Auditorio Carlos Saura» — pie: «Guarda, comparte y etiqueta a tu plan».

El orden exacto de los nombres sale de `GET /api/gastro-michelin-2027` → `carrusel`. El diseño usa collage editorial con halftone, papel roto, cinta, globos y paneles de cómic; la paleta toma el burdeos de la referencia que aportó el usuario y lo combina con crema, mostaza, menta y tinta.

## Historias

1. Gancho: «Del 26 al 1 de diciembre, Huesca sabe a estrella. ¿Te vienes?»
2. Encuesta: «¿Tapas o menú degustación?» — opciones: `Tapas` / `Menú`.
3. Enlace: «Todos los locales de la guía en el enlace de la bio.»

## Copy del post

> Del 26 de noviembre al 1 de diciembre Huesca celebra la Gala MICHELIN 2027 con jornadas gastronómicas en bares y restaurantes de la ciudad. La Asociación de Hostelería ya cuenta 29 establecimientos adheridos. Guarda esta guía para elegir mesa: platos, precios y horarios los publica cada local.

Hashtags: `#Huesca #GalaMichelin2027 #JornadasGastronomicas #PlanesHuesca #Somontano`

Enlace de la bio: `/jornadas-gastronomicas-michelin-2027`

## Reel de 26 segundos (9:16)

**Gancho:** «Huesca se viste de estrella del 26 al 1 de diciembre»

**Cuerpo:**

1. «La Gala de la Guía MICHELIN España 2027 es el 1 de diciembre en el Auditorio Carlos Saura.»
2. «Y la ciudad se adelanta: bares y restaurantes sacan tapas y menús especiales.»
3. «La Asociación de Hostelería ya cuenta 29 establecimientos y espera medio centenar de propuestas.»

**Remate:** «Guarda la guía, elige mesa y etiqueta a quien vendría contigo.»

**Crédito:** «Guion propio e ilustración vectorial hecha con código · texto superpuesto · fuentes: Cadena SER, Heraldo y Excelencias Gourmet»

### SRT (pegar tal cual en el editor)

```srt
1
00:00:00,000 --> 00:00:04,000
Huesca se viste de estrella del 26 al 1 de diciembre

2
00:00:04,000 --> 00:00:10,000
La Gala MICHELIN España 2027 es el 1 de diciembre en el Auditorio Carlos Saura.

3
00:00:10,000 --> 00:00:16,000
Y antes: tapas y menús especiales en bares y restaurantes de la ciudad.

4
00:00:16,000 --> 00:00:22,000
29 establecimientos adheridos y medio centenar de propuestas (Cadena SER).

5
00:00:22,000 --> 00:00:26,000
Guarda la guía y etiqueta a tu plan.
```

**Montaje:** el repo no tiene renderizador de vídeo. Portada + SRT + guion se entregan listos; el montaje final se hace en CapCut o en el workflow de Reels, con revisión humana antes de subir. No se añade al cron diario de las 08:45.

## Gate antes de publicar

- [ ] Revisar los 4 perfiles «a confirmar» y decidir si se mantienen en la guía.
- [ ] Comprobar que la fecha de la gala sigue siendo 1 de diciembre.
- [ ] Verificar que las fuentes siguen enlazando.
- [ ] Leer el SRT en voz alta: 26 s, sin solapes.
- [ ] Confirmar que el crédito dice «vectorial hecha con código», no IA.
- [ ] Ejecutar `npm run db:jornadas` con `DATABASE_URL` configurada para que el evento aparezca en agenda.
- [ ] Publicar manualmente; a los 3 y 7 días revisar guardados, compartidos, clics y visitas a la guía.
