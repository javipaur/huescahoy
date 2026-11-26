# «Huesca en viñetas» — Reels semanales

Línea editorial semanal de Reels para Huesca Hoy. **Separada del carrusel diario**: no la publica el n8n de promo diaria, sino un flujo propio con revisión humana.

## Formato

- **Cadencia**: 1 Reel por semana.
- **Dos series alternas por semana ISO**:
  - **A — «¿Sabías que…?»**: dato curioso con gancho de aventura/humor, tono cercano.
  - **B — «Huesca en la historia»**: relato histórico breve, tono respetuoso.
- **Duración objetivo**: 30 s.
- **Formato**: 9:16, 1080×1920.
- **Texto**: siempre como capa encima (gancho, subtítulos, crédito). **Nunca incrustado en la imagen generada**.
- **Subtítulos**: obligatorios; el endpoint de guion entrega SRT listo para pegar.
- **Crédito**: visible en portada y en copy. Debe declarar si la ilustración es IA o placeholder y citar las fuentes de datos.
- **Revisión humana**: obligatoria antes de publicar. No hay autopublicación.

## Endpoints

- `GET /api/reels/[fecha]?format=jpeg`  
  Portada 9:16 del Reel de la semana ISO de `fecha` (`YYYY-MM-DD`). Usa `ImageResponse` + `sharp`; el texto va encima de la ilustración.
- `GET /api/reels/[fecha]/guion`  
  Devuelve el guion completo: serie, gancho, cuerpo, remate, subtítulos, fuentes, notas de contraste, crédito, estado de la ilustración, `srt` y ruta de portada.

Ambos endpoints responden **400** si `fecha` no es una fecha real en formato `YYYY-MM-DD` (`2026-02-30` incluida: JavaScript la normalizaría al 2 de marzo sin avisar). Preferimos que el workflow falle a que publique el guion de otra semana.

Ejemplo:

```bash
curl "https://huescahoy.javierpalacio.es/api/reels/2026-11-23/guion"
```

## Assets

- `public/reels/vineta-a.svg` — viñeta serie A, **sin texto**.
- `public/reels/vineta-b.svg` — viñeta serie B, **sin texto**.
- `src/lib/reels-vinetas.ts` — guiones, alternancia semanal, fuentes, notas de contraste, crédito.
- `src/lib/reels-imagen.ts` — rasteriza la viñeta a PNG data URI para `ImageResponse`.
- `src/app/api/reels/[fecha]/route.tsx` — portada 9:16.
- `src/app/api/reels/[fecha]/guion/route.ts` — guion + SRT.

## Estado actual de las ilustraciones

La generación IA falló en esta sesión por credencial inválida del proveedor (`experimental_image_generate`, error `Invalid credential`). Los assets actuales son **placeholders SVG vectoriales de línea clara dibujados con código**, sin texto, para mantener el flujo funcional. 

Por eso `estadoIlustracion` es `placeholder` y el crédito dice:

> Ilustración vectorial de línea clara hecha con código · pendiente de regenerar con IA · datos: ...

Cuando se regeneren con IA:

1. Sustituir `public/reels/vineta-a.svg` y/o `vineta-b.svg` por el asset final (idealmente PNG/WebP/SVG sin texto).
2. Cambiar `estadoIlustracion` a `"ia"` en el guion correspondiente.
3. Actualizar `credito` para declarar explícitamente “Ilustración generada con IA”.
4. Mantener el texto fuera de la imagen.
5. Pasar revisión humana antes de publicar.

## Prompts para regenerar con IA (sin texto)

Usar estos prompts cuando la credencial de imagen esté operativa. **No incluir texto, letras, carteles, marcas de agua ni logos en la imagen.**

### Serie A — «¿Sabías que…?» / Grial en Huesca

> Comic-book illustration, clear line art, flat colors, warm medieval palette, adventure-humor tone. Exterior of San Pedro el Viejo monastery in Huesca, Aragon, Spain, stylized but recognizable. A small glowing golden chalice appears as a legendary relic being carefully carried by a medieval monk; a curious modern tourist with a magnifying glass looks amazed. No text, no letters, no captions, no watermark, no logo. Vertical composition 9:16, clean background areas for overlay text at top and bottom.

Datos a contrastar antes de publicar: tradición del envío por San Lorenzo, paso por San Pedro el Viejo/Jaca/San Juan de la Peña, traslado a Zaragoza 1399 y a Valencia 1437.

### Serie B — «Huesca en la historia» / Alcoraz 1096

> Comic-book historical illustration, clear line art, flat colors, respectful epic tone. Battle of Alcoraz near Huesca, November 1096: King Peter I of Aragon on horseback with a red cross banner, Aragonese medieval soldiers, distant walls of Wasqa/Huesca and Pyrenean hills in background. No blood gore, no graphic violence. No text, no letters, no captions, no watermark, no logo. Vertical composition 9:16, clean background areas for overlay text at top and bottom.

Datos a contrastar antes de publicar: fecha exacta discutida (15/18/19 noviembre 1096 según fuentes); el guion usa “noviembre de 1096”. La relación Cruz de Alcoraz/batalla es tradición discutida; contarlo como tradición.

## Gate humano

Antes de publicar cualquier Reel:

1. Revisar guion en `/api/reels/[fecha]/guion`.
2. Comprobar `fuentes` y `notasContraste`.
3. Verificar que la imagen **no contiene texto** y que el crédito es correcto.
4. Verificar que la ilustración no falsifica una foto real; debe ser claramente ilustración.
5. Revisar subtítulos SRT y duración.
6. Aprobar manualmente en el flujo n8n (`docs/n8n/reels-huesca-vinetas.json`) o en el editor usado.
7. Solo tras aprobación: publicar.

## n8n

El workflow está en `docs/n8n/reels-huesca-vinetas.json`. Es **separado** de `promo-instagram-huesca.json`.

Flujo previsto:

1. Cron semanal (lunes 09:00 Europe/Madrid, ajustable).
2. GET guion de la semana.
3. Preparar paquete: portada, SRT, copy, fuentes, notas de contraste.
4. Enviar a revisión humana (Slack/Telegram/email/WhatsApp según credenciales disponibles).
5. Esperar aprobación.
6. Solo si se aprueba: entregar paquete para montaje/publicación manual o automatizada posterior.

> Nota: este repo no incluye actualmente un renderizador de vídeo con ffmpeg/Remotion. El workflow entrega guion, portada, SRT y checklist; el montaje final del vídeo puede hacerse en CapCut/editor o automatizarse después.
