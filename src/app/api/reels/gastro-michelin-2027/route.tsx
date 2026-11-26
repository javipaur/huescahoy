import { ImageResponse } from "next/og";
import { guionReelGastro } from "@/lib/gastro-michelin-2027";
import { paraInstagramJpeg } from "@/lib/promo-image";
import { vinetaDataUri } from "@/lib/reels-imagen";

/**
 * Portada 9:16 del Reel de las jornadas.
 *
 * **El texto se compone aquí, nunca se pide en el dibujo.** El SVG de viñetas no tiene letras:
 * si cambia una fecha, se edita `gastro-michelin-2027.ts` y no hay que regenerar nada.
 */
export const runtime = "nodejs";
export const revalidate = 3600;

const TAMANO = { width: 1080, height: 1920 };
const TINTA = "#12281b";
const DORADO = "#f2c14e";

export async function GET(request: Request) {
  const guion = guionReelGastro();
  const imagen = await vinetaDataUri(guion.imagen);

  const portada = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          position: "relative",
          width: "100%",
          height: "100%",
          background: "#f7f3e8",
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
            style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" }}
          />
        ) : null}

        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: 1080,
            display: "flex",
            flexDirection: "column",
            background: "rgba(18, 40, 27, 0.9)",
            padding: "54px 64px",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, fontWeight: 800, letterSpacing: 4, color: DORADO }}>
            HUESCA HOY · GUÍA ESPECIAL
          </div>
          <div style={{ display: "flex", fontSize: 66, fontWeight: 900, lineHeight: 1.08, marginTop: 22 }}>
            {guion.gancho}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#d8e8dd", marginTop: 16 }}>
            26 nov · 1 dic · Gala MICHELIN 2027
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 60,
            top: 1210,
            width: 960,
            display: "flex",
            justifyContent: "center",
            background: TINTA,
            borderRadius: 18,
            padding: "20px 30px",
          }}
        >
          <div style={{ display: "flex", fontSize: 38, fontWeight: 700, textAlign: "center" }}>
            {guion.subtitulos[0].texto}
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: 1080,
            display: "flex",
            flexDirection: "column",
            background: "rgba(18, 40, 27, 0.94)",
            padding: "52px 64px",
          }}
        >
          <div style={{ display: "flex", fontSize: 36, fontWeight: 800, lineHeight: 1.25 }}>
            {guion.remate}
          </div>
          <div style={{ display: "flex", fontSize: 22, lineHeight: 1.3, color: DORADO, marginTop: 20 }}>
            {guion.credito}
          </div>
          <div style={{ display: "flex", fontSize: 20, color: "#cfdcd4", marginTop: 10 }}>
            Subtítulos activados · huescahoy.javierpalacio.es
          </div>
        </div>
      </div>
    ),
    TAMANO
  );

  return paraInstagramJpeg(request, portada);
}
