import { guionDeLaSemana, esFechaIso, semanaDe, type SubtituloVineta } from "@/lib/reels-vinetas";

/**
 * El guion y los subtítulos del Reel de esa semana.
 *
 * **Devuelve el SRT ya hecho y no solo los tiempos.** El editor de vídeo (CapCut, el n8n o
 * quien revise) pega el archivo sin convertir nada: una conversión a mano es un sitio más
 * donde una coma se convierte en un subtítulo desplazado.
 *
 * **Este endpoint no publica nada.** Solo entrega los datos; la publicación va por el gate
 * humano descrito en `docs/reels-vinetas.md`.
 */
export const runtime = "nodejs";
export const revalidate = 3600;

type Ctx = { params: Promise<{ fecha: string }> };

/** `HH:MM:SS,mmm`, el formato que exige SRT. */
function marcaDeTiempo(segundos: number): string {
  const ms = Math.round(segundos * 1000);
  const horas = Math.floor(ms / 3_600_000);
  const minutos = Math.floor((ms % 3_600_000) / 60_000);
  const seg = Math.floor((ms % 60_000) / 1000);
  const milis = ms % 1000;
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(seg).padStart(2, "0")},${String(milis).padStart(3, "0")}`;
}

export function aSrt(subtitulos: SubtituloVineta[]): string {
  return subtitulos
    .map(
      (sub, indice) =>
        `${indice + 1}\n${marcaDeTiempo(sub.desde)} --> ${marcaDeTiempo(sub.hasta)}\n${sub.texto}\n`
    )
    .join("\n");
}

export async function GET(_request: Request, { params }: Ctx) {
  const { fecha } = await params;

  // 400 y no un guion con `semana: 0`: el workflow tiene que fallar donde se ve.
  if (!esFechaIso(fecha)) {
    return Response.json(
      { error: "fecha no válida; se espera YYYY-MM-DD" },
      { status: 400 }
    );
  }

  const guion = guionDeLaSemana(fecha);

  return Response.json({
    ...guion,
    semana: semanaDe(fecha),
    srt: aSrt(guion.subtitulos),
    portada: `/api/reels/${fecha}?format=jpeg`,
  });
}
