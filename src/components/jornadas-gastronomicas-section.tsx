import type { VideoHTMLAttributes } from "react";
import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { SLUG_GUIA } from "@/lib/gastro-michelin-2027";
import { site } from "@/lib/site";

const RUTA_GUIA = `/${SLUG_GUIA}`;
const URL_GUIA = `${site.url}${RUTA_GUIA}`;

/**
 * Bloque indexable en /planes: el vídeo se sirve desde /public con carga diferida
 * y la ficha del evento se expone como VideoObject + BreadcrumbList.
 */
const diferido = { loading: "lazy" } as VideoHTMLAttributes<HTMLVideoElement>;

export function JornadasGastronomicasSection() {
  const video = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VideoObject",
        name: "Jornadas Gastronómicas de la Gala MICHELIN 2027 en Huesca",
        description:
          "Del 26 de noviembre al 1 de diciembre de 2026, Huesca se viste de estrella: tapas y menús especiales antes de la Gala MICHELIN 2027.",
        thumbnailUrl: `${site.url}/reels/gastro-michelin-2027-portada.jpg`,
        contentUrl: `${site.url}/reels/gastro-michelin-2027.mp4`,
        uploadDate: "2026-11-26",
        duration: "PT18.5S",
        publisher: { "@type": "Organization", name: site.name, url: site.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Inicio", item: site.url },
          { "@type": "ListItem", position: 2, name: "Planes", item: `${site.url}/planes` },
          { "@type": "ListItem", position: 3, name: "Jornadas gastronómicas MICHELIN 2027", item: URL_GUIA },
        ],
      },
    ],
  };

  return (
    <section
      aria-labelledby="jornadas-reel-titulo"
      className="mx-auto max-w-6xl px-4 pb-12 sm:px-6"
    >
      <JsonLd data={video} />
      <div className="grid items-center gap-8 rounded-3xl border-2 border-ink bg-[#f7f3e8] p-6 text-ink shadow-[8px_8px_0_#12281b] sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f2c14e] px-3 py-1 text-[11px] font-black uppercase tracking-wide">
            <Sparkles className="h-3 w-3" />
            Ahora en Huesca
          </span>
          <h2
            id="jornadas-reel-titulo"
            className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl"
          >
            Jornadas gastronómicas de la Gala MICHELIN 2027
          </h2>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-choco-muted">
            26 de noviembre al 1 de diciembre de 2026. Seis días de tapas y menús
            especiales en los bares y restaurantes de la ciudad: una guía para
            elegir local y reservar.
          </p>
          <p className="mt-2 text-sm leading-relaxed text-choco-muted">
            <strong>Datos y límites:</strong> 29 establecimientos según la
            Asociación de Hostelería. Platos, precios, horarios y reservas los
            publica cada local; cuatro perfiles están pendientes de confirmar.
          </p>
          <Link
            href={RUTA_GUIA}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-95"
          >
            Ver la guía completa
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mx-auto w-full max-w-[300px]">
          <video
            {...diferido}
            src="/reels/gastro-michelin-2027.mp4"
            poster="/reels/gastro-michelin-2027-portada.jpg"
            width={1080}
            height={1920}
            controls
            playsInline
            preload="none"
            className="aspect-[9/16] w-full rounded-2xl border-2 border-ink bg-ink shadow-[5px_5px_0_#12281b]"
            aria-label="Vídeo vertical de las jornadas gastronómicas de la Gala MICHELIN 2027 en Huesca"
          >
            Tu navegador no puede reproducir este vídeo. Consulta la{" "}
            <Link href={RUTA_GUIA} className="underline">
              guía de las jornadas gastronómicas
            </Link>
            .
          </video>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-choco-muted">
            <Play className="h-3.5 w-3.5" />
            18,5 s · locución en español · sin música de terceros
          </p>
        </div>
      </div>
    </section>
  );
}
