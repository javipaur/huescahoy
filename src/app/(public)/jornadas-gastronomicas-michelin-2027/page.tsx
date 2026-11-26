import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays, ExternalLink, MapPin, Sparkles, UtensilsCrossed } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { GastroMichelinDirectory } from "@/components/gastro-michelin-directory";
import { GastroMichelinScenes } from "@/components/gastro-michelin-scenes";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import {
  FECHA_FIN,
  FECHA_INICIO,
  FUENTES,
  LLOCALES_2027,
  jsonLdGuia,
} from "@/lib/gastro-michelin-2027";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const RUTA = "/jornadas-gastronomicas-michelin-2027";
const URL = `${site.url}${RUTA}`;

export const metadata: Metadata = {
  title: "Jornadas Gastronómicas Gala MICHELIN 2027 · Guía de Huesca",
  description:
    "Del 26 de noviembre al 1 de diciembre, bares y restaurantes de Huesca ofrecen tapas y menús especiales con motivo de la Gala MICHELIN 2027. Guía de locales participantes.",
  alternates: { canonical: RUTA },
  openGraph: {
    type: "article",
    locale: site.locale,
    title: "Huesca se viste de estrella: guía de las jornadas gastronómicas",
    description:
      "Seis días de tapas y menús especiales en Huesca antes de la Gala MICHELIN 2027. Todos los locales, en una guía para guardar.",
    url: URL,
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Jornadas Gastronómicas Gala MICHELIN 2027 · Huesca",
    description: "Guía de los locales que participan del 26 de noviembre al 1 de diciembre.",
    images: ["/opengraph-image"],
  },
};

export default function JornadasGastronomicasPage() {
  const conf = LLOCALES_2027.filter((local) => local.estado === "confirmado").length;
  const dudosos = LLOCALES_2027.filter((local) => local.estado === "a-confirmar").length;

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={jsonLdGuia()} />
      <Breadcrumbs
        items={[
          { label: "Inicio", href: "/" },
          { label: "Planes", href: "/planes" },
          { label: "Jornadas gastronómicas MICHELIN 2027" },
        ]}
      />

      {/* La cabecera es la primera viñeta: papel crema, trazo grueso y sombra dura. */}
      <header className="relative overflow-hidden rounded-3xl border-[3px] border-ink bg-[#f7f3e8] p-6 text-ink shadow-[8px_8px_0_#12281b] sm:p-10">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rotate-12 rounded-full border-[3px] border-ink bg-[#f2c14e]/50"
        />
        <span className="relative inline-flex items-center gap-2 rounded-full border-2 border-ink bg-[#a7e8c4] px-3 py-1 text-xs font-black uppercase tracking-wider">
          <Sparkles className="h-3.5 w-3.5" />
          Guía especial · Huesca Hoy
        </span>
        <h1 className="relative mt-5 max-w-3xl font-display text-4xl font-black leading-[1.05] tracking-tight sm:text-6xl">
          Huesca se viste de estrella del 26 al 1 de diciembre
        </h1>
        <p className="relative mt-5 max-w-2xl text-lg leading-relaxed text-ink/75">
          La Gala de la Guía MICHELIN España 2027 llega el 1 de diciembre al Auditorio Carlos
          Saura. Antes, la ciudad se adelanta: bares y restaurantes preparan tapas y menús
          especiales para que la fiesta empiece en la mesa.
        </p>
        <div className="relative mt-7 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold shadow-[3px_3px_0_#12281b]">
            <CalendarDays className="h-4 w-4" />
            26 nov — 1 dic 2026
          </span>
          <span className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-3 py-2 text-sm font-bold shadow-[3px_3px_0_#12281b]">
            <MapPin className="h-4 w-4" />
            Huesca capital
          </span>
          <a
            href="#locales"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-[#f2c14e] px-4 py-2 text-sm font-black shadow-[3px_3px_0_#12281b] transition hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-none"
          >
            Ver los locales
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </header>

      <section className="mt-10 grid gap-4 sm:grid-cols-3" aria-label="La cifra de las jornadas">
        {[
          { numero: "29", etiqueta: "establecimientos ya anunciados" },
          { numero: "6", etiqueta: "días de tapas y menús" },
          { numero: "1", etiqueta: "gala el 1 de diciembre" },
        ].map((dato) => (
          <div key={dato.numero} className="rounded-2xl border-2 border-ink bg-white p-5 shadow-[4px_4px_0_#a7e8c4]">
            <p className="font-display text-4xl font-black text-brand-dark">{dato.numero}</p>
            <p className="mt-1 text-sm font-semibold text-choco-muted">{dato.etiqueta}</p>
          </div>
        ))}
      </section>

      <Reveal className="mt-14">
        <section aria-labelledby="historia">
          <h2 id="historia" className="font-display text-2xl font-black sm:text-3xl">
            La historia en tres viñetas
          </h2>
          <p className="mt-2 text-choco-muted">
            Lo que pasa, cuándo pasa y qué puedes hacer tú al respecto.
          </p>
          <div className="mt-6">
            <GastroMichelinScenes />
          </div>
        </section>
      </Reveal>

      <section id="locales" className="mt-16 scroll-mt-8" aria-labelledby="locales-titulo">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="locales-titulo" className="font-display text-2xl font-black sm:text-3xl">
              Los locales de la guía
            </h2>
            <p className="mt-2 max-w-2xl text-choco-muted">
              {LLOCALES_2027.length} perfiles anunciados en el carrusel original, sin repetidos.
              {conf} tienen una fuente periodística que los nombra; {dudosos} están pendientes
              de confirmar. El plato, el precio y el horario los publica cada local.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-[#f6d9c9] px-3 py-1 text-xs font-bold text-ink">
            <UtensilsCrossed className="h-3.5 w-3.5" />
            Guía para guardar
          </span>
        </div>
        <div className="mt-7">
          <GastroMichelinDirectory locales={LLOCALES_2027} />
        </div>
      </section>

      <section className="mt-16 rounded-3xl border-2 border-ink bg-[#dcefe2] p-6 shadow-[6px_6px_0_#12281b] sm:p-8" aria-labelledby="una-noche">
        <h2 id="una-noche" className="font-display text-2xl font-black sm:text-3xl">
          Si solo tienes una noche
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {[
            "Mira el perfil del local y comprueba si publica menú de las jornadas y a qué hora se sirve.",
            "Reserva o escribile antes: hay establecimientos que reconfiguran equipos y horarios estos días.",
            "Pregunta por alergias e intolerancias. No hay una lista oficial de opciones sin gluten.",
          ].map((paso, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-[#f2c14e] font-display text-sm font-black">
                {i + 1}
              </span>
              <p className="text-sm leading-relaxed text-ink/80">{paso}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16" aria-labelledby="preguntas">
        <h2 id="preguntas" className="font-display text-2xl font-black sm:text-3xl">
          Preguntas frecuentes
        </h2>
        <div className="mt-5 divide-y divide-sand overflow-hidden rounded-2xl border border-sand bg-white">
          <details className="group p-5">
            <summary className="cursor-pointer font-display font-bold text-ink">
              ¿Cuándo son las jornadas?
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-choco-muted">
              Del {FECHA_INICIO} al {FECHA_FIN} de 2026. La gala es el 1 de diciembre en el
              Auditorio Carlos Saura del Palacio de Congresos de Huesca; antes se celebran
              también actos paralelos para profesionales del sector.
            </p>
          </details>
          <details className="group p-5">
            <summary className="cursor-pointer font-display font-bold text-ink">
              ¿Hace falta reservar?
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-choco-muted">
              Cada establecimiento gestiona sus reservas. Conviene escribirle antes, sobre todo
              el fin de semana y el 1 de diciembre.
            </p>
          </details>
          <details className="group p-5">
            <summary className="cursor-pointer font-display font-bold text-ink">
              ¿Hay opciones sin gluten?
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-choco-muted">
              No hay una relación oficial publicada. Pregúntalo al local: en el carrusel original
              también lo preguntaban antes de reservar.
            </p>
          </details>
          <details className="group p-5">
            <summary className="cursor-pointer font-display font-bold text-ink">
              ¿La oferta es la misma todos los días?
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-choco-muted">
              No necesariamente. Algunos locales cambian carta según el día o el turno y la
              Asociación de Hostelería espera ampliar el número de propuestas. Consulta siempre
              el perfil del establecimiento antes de salir.
            </p>
          </details>
        </div>
      </section>

      <section className="mt-14 rounded-2xl border border-sand bg-white p-6" aria-labelledby="fuentes">
        <h2 id="fuentes" className="font-display text-lg font-black">
          Fuentes y verificación
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-choco-muted">
          Guía revisada el 26 de noviembre de 2026. Los nombres y las fechas proceden de estas
          fuentes; los perfiles de Instagram se han tomado del carrusel citado y no se han
          usado ni sus fotos ni su texto. Si un local cambia su propuesta, prevalece lo que
          publique él mismo.
        </p>
        <ul className="mt-4 space-y-2 text-sm">
          {FUENTES.map((fuente) => (
            <li key={fuente.url}>
              <a
                href={fuente.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-start gap-1.5 font-semibold text-brand-dark underline decoration-2 underline-offset-4 hover:text-brand"
              >
                <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {fuente.nombre}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <aside className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ink bg-ink p-6 text-white">
        <div>
          <p className="font-display text-xl font-black">Sigue moviéndote por Huesca</p>
          <p className="mt-1 text-sm text-white/70">
            Todo lo que pasa hoy, y lo que viene, en un solo sitio.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/agenda" className="rounded-xl bg-[#a7e8c4] px-4 py-2 text-sm font-black text-ink hover:bg-white">
            Ver agenda
          </Link>
          <Link href="/restaurantes" className="rounded-xl border-2 border-white px-4 py-2 text-sm font-black hover:bg-white hover:text-ink">
            Dónde comer
          </Link>
        </div>
      </aside>
    </article>
  );
}
