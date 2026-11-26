import { ImageResponse } from "next/og";
import { PALETA_PROMO } from "@/lib/promo";
import { vinetaDataUri } from "@/lib/reels-imagen";
import { guionDeLaSemana, esFechaIso, serieDe, semanaDe } from "@/lib/reels-vinetas";
import { paraInstagramJpeg } from "@/lib/promo-image";

/**
 * La portada 9:16 de «Huesca en viñetas».
 *
 * **El texto se compone aquí, nunca se pide en la imagen.** El archivo de la viñeta no tiene
 * una sola letra: el gancho, el subtítulo de muestra y el crédito son nodos del JSX que van
 * encima. Si el modelo de imagen incluyera texto, cambiar una coma obligaría a regenerar el
 * dibujo; así basta con editar `reels-vinetas.ts`.
 *
 * **Ruta separada del carrusel diario.** Esta imagen no la toca el n8n de todos los días: el
 * Reel se publica una vez por semana y pasa por revisión humana antes de subirse.
 */
export const runtime = "nodejs";
export const revalidate = 3600;

const TAMANO = { width: 1080, height: 1920 };

type Ctx = { params: Promise<{ fecha: string }> };

export async function GET(request: Request, { params }: Ctx) {
  const { fecha } = await params;

  // Mismo criterio que el endpoint de guion: una fecha imposible no pinta una portada «S0».
  if (!esFechaIso(fecha)) {
    return new Response("fecha no válida; se espera YYYY-MM-DD", { status: 400 });
  }

  const guion = guionDeLaSemana(fecha);
  const imagen = await vinetaDataUri(guion.imagen);
  const serie = serieDe(fecha);
  const semana = semanaDe(fecha);

  const portada = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          background: PALETA_PROMO.tinta,
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        {imagen ? (
          <img
            src={imagen}
            alt=""
            width={1080}
            height={1920}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1080,
              height: 1920,
              objectFit: "cover",
            }}
          />
        ) : null}

        {/* Faja superior: la etiqueta de la serie y el gancho. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            height: 470,
            display: "flex",
            flexDirection: "column",
            background: "rgba(18, 40, 27, 0.86)",
            padding: 64,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: 4,
              color: PALETA_PROMO.dorado,
            }}
          >
            HUESCA EN VIÑETAS · SERIE {serie} · S{semana}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 62,
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              marginTop: 26,
            }}
          >
            {guion.gancho}
          </div>
        </div>

        {/* El subtítulo de muestra: en el vídeo es una capa con tiempo, aquí solo abre el Reel. */}
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 1290,
            width: 960,
            display: "flex",
            justifyContent: "center",
            background: "rgba(18, 40, 27, 0.88)",
            borderRadius: 18,
            padding: "22px 32px",
          }}
        >
          <div style={{ display: "flex", fontSize: 40, fontWeight: 700, textAlign: "center" }}>
            {guion.subtitulos[0].texto}
          </div>
        </div>

        {/* Pie: remate y crédito declarado de la ilustración. */}
        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 1080,
            display: "flex",
            flexDirection: "column",
            background: "rgba(18, 40, 27, 0.92)",
            padding: 64,
          }}
        >
          <div style={{ display: "flex", fontSize: 34, fontWeight: 800, lineHeight: 1.25 }}>
            {guion.remate}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              lineHeight: 1.3,
              color: PALETA_PROMO.dorado,
              marginTop: 22,
            }}
          >
            {guion.credito}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              color: "#cfdcd4",
              marginTop: 12,
            }}
          >
            Subtítulos activados · huescahoy.javierpalacio.es
          </div>
        </div>
      </div>
    ),
    TAMANO
  );

  return paraInstagramJpeg(request, portada);
}
