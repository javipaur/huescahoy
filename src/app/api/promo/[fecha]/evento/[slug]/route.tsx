import { ImageResponse } from "next/og";
import { getCategoriesAdmin, getEventBySlug, getEvents } from "@/lib/db";
import {
  MAX_DIAPOSITIVAS,
  PALETA_PROMO,
  TAMANO_PROMO,
  etiquetaTemporalPromo,
  imagenPromoEmbebida,
  recortarTextoPromo,
  shortTimePromo,
  ventanaDelDia,
} from "@/lib/promo";
import { paraInstagramJpeg } from "@/lib/promo-image";
import { CabeceraPromo } from "@/lib/promo-marca";
import { seleccionarParaPromo } from "@/lib/promo-seleccion";

export const runtime = "nodejs";
export const revalidate = 1800;

type Ctx = { params: Promise<{ fecha: string; slug: string }> };

/*
 * **La foto va con `objectFit: "contain"` y no con `cover`, y eso es una decisión sobre el
 * dato, no sobre el gusto.**
 *
 * En una foto de prensa el recorte no se nota; en un **cartel** sí: los carteles de concierto
 * llevan el nombre del grupo y la fecha impresos cerca del borde, y recortarlos deja una
 * imagen que ya no dice quién toca. La diapositiva de evento es justo donde el póster es el
 * contenido, así que aquí se encaja entero sobre el marco.
 *
 * La portada hace lo contrario a propósito —`cover`— porque allí el título se reescribe en
 * tipografía y la foto solo tiene que llenar.
 */
export async function GET(request: Request, { params }: Ctx) {
  const { slug, fecha } = await params;

  // `getEventBySlug` devuelve el evento suelto, o `null`.
  const evento = await getEventBySlug(slug);

  // 404 y no una tarjeta vacía: el enlace de una diapositiva ya publicada tiene que poder
  // romperse de forma visible, no servir un rectángulo que no dice nada.
  if (!evento) return new Response("no encontrado", { status: 404 });

  // Se incrusta la imagen como data URI para evitar tarjetas en blanco si la URL remota
  // falla al renderizarse; solo se pinta si se pudo obtener una imagen real.
  const imagen = await imagenPromoEmbebida(evento.image);

  /*
   * **El puesto en el carrusel se calcula con el mismo selector que lo ordenó.**
   *
   * No se recibe por parámetro porque la imagen se pide por URL y la URL no lleva el orden:
   * si se pasara, un post republicado desde un enlace viejo seguiría diciendo «Nº 3» con el
   * carrusel de hoy. Se recalcula, y si el evento ya no está entre los seleccionados de esa
   * ventana no se pinta número: un número inventado es peor que ninguno.
   */
  const [puesto, categorias] = await Promise.all([
    puestoEnElCarrusel(slug, fecha),
    getCategoriesAdmin(),
  ]);

  // La categoría entra como nombre y no como id, porque es lo que lee el pie de la tarjeta.
  const categoria =
    evento.categoryId == null
      ? ""
      : categorias.find((c) => c.id === evento.categoryId)?.name ?? "";

  // La misma ventana que usa el selector: sin ella, un plan que empieza mañana se pintaría
  // como «HOY» solo porque la URL se pidió hoy.
  let desde = fecha;
  let hasta = fecha;
  try {
    const ventana = ventanaDelDia(fecha);
    if (ventana) {
      desde = ventana.desde;
      hasta = ventana.hasta;
    }
  } catch {
    // Una fecha mal formada en el enlace no puede tumbar la imagen del evento.
  }

  const hora = shortTimePromo(evento.startTime);
  const etiqueta = etiquetaTemporalPromo(evento, { desde, hasta });
  const cuando = hora ? `${etiqueta} · ${hora}` : etiqueta;
  const titulo = recortarTextoPromo(evento.title, 96);
  const sitio = recortarTextoPromo(evento.location, 64);
  const descripcion = recortarTextoPromo(evento.description, 110);
  const precio = recortarTextoPromo(evento.price, 40);

  const imagenPromo = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: PALETA_PROMO.papel,
          color: PALETA_PROMO.tinta,
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <CabeceraPromo
          extra={
            puesto ? (
              <div
                style={{
                  display: "flex",
                  fontSize: 28,
                  fontWeight: 800,
                  letterSpacing: 3,
                  color: PALETA_PROMO.acento,
                }}
              >
                {puesto}
              </div>
            ) : null
          }
        />

        <div
          style={{
            display: "flex",
            height: 1,
            background: PALETA_PROMO.filete,
            marginTop: 22,
            marginBottom: 30,
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 952,
            height: 560,
            borderRadius: 20,
            background: PALETA_PROMO.marco,
          }}
        >
          {imagen ? (
            <img
              src={imagen}
              alt=""
              width={952}
              height={560}
              style={{ objectFit: "contain", borderRadius: 20 }}
            />
          ) : (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
                fontWeight: 700,
                letterSpacing: 2,
                color: PALETA_PROMO.tintaSuave,
              }}
            >
              IMAGEN NO DISPONIBLE
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 3,
            color: PALETA_PROMO.acentoSuave,
            marginTop: 30,
          }}
        >
          {cuando}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            marginTop: 14,
          }}
        >
          {titulo}
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 30,
            color: PALETA_PROMO.tintaSuave,
            marginTop: 14,
          }}
        >
          {sitio}
        </div>

        {descripcion ? (
          <div
            style={{
              display: "flex",
              fontSize: 26,
              lineHeight: 1.35,
              color: PALETA_PROMO.tintaSuave,
              marginTop: 10,
            }}
          >
            {descripcion}
          </div>
        ) : null}

        {precio ? (
          <div
            style={{
              display: "flex",
              fontSize: 34,
              fontWeight: 800,
              color: PALETA_PROMO.acento,
              marginTop: 14,
            }}
          >
            {precio}
          </div>
        ) : null}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            marginTop: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              height: 1,
              background: PALETA_PROMO.filete,
              marginBottom: 20,
            }}
          />
          <div
            style={{
              display: "flex",
              width: "100%",
              justifyContent: "space-between",
              alignItems: "flex-end",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 26,
                fontWeight: 700,
                color: PALETA_PROMO.tintaSuave,
              }}
            >
              {categoria}
            </div>
            <div style={{ display: "flex", fontSize: 26, color: PALETA_PROMO.tintaSuave }}>
              huescahoy.javierpalacio.es
            </div>
          </div>
        </div>
      </div>
    ),
    TAMANO_PROMO
  );

  return paraInstagramJpeg(request, imagenPromo);
}

/**
 * «Nº 3», o `null` si el evento no está en el carrusel de esa ventana.
 *
 * Se devuelve la cadena entera y no el número: interpolar `{puesto}` con un `number | null`
 * dentro de un `<div>` es exactamente la forma que rompe Satori.
 */
async function puestoEnElCarrusel(slug: string, fecha: string): Promise<string | null> {
  let desde = fecha;
  let hasta = fecha;
  try {
    const ventana = ventanaDelDia(fecha);
    if (ventana) {
      desde = ventana.desde;
      hasta = ventana.hasta;
    }
  } catch {
    // Una fecha mal formada en el enlace no puede tumbar la imagen del evento.
  }

  const eventos = await getEvents({ from: desde, to: hasta, limit: 200 });
  const lista = seleccionarParaPromo(eventos, { desde, hasta, limite: MAX_DIAPOSITIVAS });
  const indice = lista.findIndex((e) => e.slug === slug);

  return indice >= 0 ? `Nº ${indice + 1}` : null;
}
