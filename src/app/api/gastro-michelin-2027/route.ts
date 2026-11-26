import {
  FECHA_FIN,
  FECHA_INICIO,
  FUENTES,
  LLOCALES_2027,
  deduplicarLocales,
  guionReelGastro,
  paqueteInstagram,
  srtDeGuion,
} from "@/lib/gastro-michelin-2027";
import { LOCALIDADES_CARRUSEL } from "@/lib/gastro-michelin-2027";

/**
 * El paquete completo de difusión de las jornadas: guion, SRT, carrusel, historias y locales.
 *
 * **Esto no publica nada.** Entrega los materiales para que una persona los revise y los suba,
 * igual que el paquete diario de `/api/promo` y el guion semanal de `/api/reels/[fecha]/guion`.
 * Publicar desde aquí convertiría un cambio de última hora en un post ya colgado.
 */
export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  const guion = guionReelGastro();
  return Response.json({
    guia: "/jornadas-gastronomicas-michelin-2027",
    fechas: { desde: FECHA_INICIO, hasta: FECHA_FIN },
    verificada: FECHA_INICIO,
    guion,
    srt: srtDeGuion(guion.subtitulos),
    portada: "/api/reels/gastro-michelin-2027",
    ...paqueteInstagram(),
    locales: LLOCALES_2027,
    localesCarrusel: LOCALIDADES_CARRUSEL.length,
    localesUnicos: deduplicarLocales(LOCALIDADES_CARRUSEL).length,
    fuentes: FUENTES,
    nota: "Los planos, precios y horarios los publica cada establecimiento. Revisión humana antes de publicar.",
  });
}
