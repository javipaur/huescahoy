import { readFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

/**
 * La viñeta sin texto, rasterizada y en data-URI para `ImageResponse`.
 *
 * **Se rasteriza y no se pasa el SVG tal cual.** Satori acepta SVG en un `<img>`, pero el
 * soporte cambia entre versiones de `next/og` y un fallo sale como un hueco sin log. Pasarlo
 * por `sharp` deja un PNG que se pinta igual aquí y en cualquier versión.
 *
 * **Se cachea por ruta.** Una semana toca una viñeta distinta, pero la misma se sirve en la
 * portada, en el guion y en cada reintento del workflow; convertirla cada vez sería trabajo
 * repetido para exactamente los mismos bytes.
 */
const caché = new Map<string, string>();

export async function vinetaDataUri(ruta: string): Promise<string | null> {
  const guardada = caché.get(ruta);
  if (guardada) return guardada;

  try {
    const archivo = join(process.cwd(), "public", ruta.replace(/^\/+/, ""));
    const svg = readFileSync(archivo);
    const png = await sharp(svg, { density: 144 })
      .resize(1080, 1920, { fit: "cover" })
      .png()
      .toBuffer();
    const uri = `data:image/png;base64,${png.toString("base64")}`;
    caché.set(ruta, uri);
    return uri;
  } catch {
    // Una viñeta que no se puede leer no puede tumbar el Reel: la tarjeta se pinta sin fondo
    // y con el texto encima del color de marca, que sigue siendo legible.
    return null;
  }
}
