"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import type { EstadoLocal, LocalGastro } from "@/lib/gastro-michelin-2027";
import { urlInstagram } from "@/lib/gastro-michelin-2027";

type Filtro = "todos" | EstadoLocal;

const FILTROS: { valor: Filtro; etiqueta: string }[] = [
  { valor: "todos", etiqueta: "Todos" },
  { valor: "confirmado", etiqueta: "Con fuente propia" },
  { valor: "anunciado", etiqueta: "Anunciados" },
  { valor: "a-confirmar", etiqueta: "A confirmar" },
];

const ETIQUETA_ESTADO: Record<EstadoLocal, string> = {
  confirmado: "Fuente contrastada",
  anunciado: "En el carrusel",
  "a-confirmar": "A confirmar",
};

/** Directorio filtrable. El dato que no sabemos no se disfraza de dato confirmado. */
export function GastroMichelinDirectory({ locales }: { locales: LocalGastro[] }) {
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busqueda, setBusqueda] = useState("");

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return locales.filter((local) => {
      const pasaFiltro = filtro === "todos" || local.estado === filtro;
      const pasaBusqueda =
        !q || `${local.nombre} ${local.handle}`.toLowerCase().includes(q);
      return pasaFiltro && pasaBusqueda;
    });
  }, [filtro, busqueda, locales]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar locales">
          {FILTROS.map(({ valor, etiqueta }) => (
            <button
              key={valor}
              type="button"
              onClick={() => setFiltro(valor)}
              aria-pressed={filtro === valor}
              className={`min-h-11 rounded-full border-2 border-ink px-4 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 ${
                filtro === valor
                  ? "bg-ink text-white shadow-[3px_3px_0_#a7e8c4]"
                  : "bg-white text-ink hover:bg-sand"
              }`}
            >
              {etiqueta}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Buscar por nombre o Instagram</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-choco-muted" />
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar un local…"
            className="w-full rounded-xl border-2 border-ink bg-white py-2 pl-9 pr-3 text-sm text-ink outline-none placeholder:text-choco-muted focus:ring-2 focus:ring-brand/40"
          />
        </label>
      </div>

      <p aria-live="polite" className="mt-4 text-sm font-semibold text-choco-muted">
        {visibles.length} {visibles.length === 1 ? "local" : "locales"}
        {filtro !== "todos" && ` · filtro: ${FILTROS.find((f) => f.valor === filtro)?.etiqueta}`}
        {busqueda.trim() && ` · búsqueda: «${busqueda.trim()}»`}
      </p>

      {visibles.length === 0 ? (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-ink/30 p-8 text-center text-choco-muted">
          No hay locales con ese nombre. Prueba con otra búsqueda o vuelve a «Todos».
        </p>
      ) : (
        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visibles.map((local, i) => (
            <li
              key={local.handle}
              className="relative flex h-full flex-col rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_#12281b]"
              style={{ transform: i % 3 === 1 ? "rotate(0.4deg)" : undefined }}
            >
              <span
                className={`self-start rounded-full border border-ink px-2 py-0.5 text-[10px] font-black uppercase tracking-wide ${
                  local.estado === "a-confirmar"
                    ? "bg-[#f6d9c9] text-[#8d3a26]"
                    : local.estado === "confirmado"
                      ? "bg-[#a7e8c4] text-ink"
                      : "bg-sand text-choco-muted"
                }`}
              >
                {ETIQUETA_ESTADO[local.estado]}
              </span>
              <h3 className="mt-3 font-display text-base font-extrabold leading-tight text-ink">
                {local.nombre}
              </h3>
              <p className="mt-1 flex-1 text-sm leading-relaxed text-choco-muted">{local.detalle}</p>
              {local.nota && (
                <p className="mt-2 text-xs italic leading-snug text-choco-muted/80">{local.nota}</p>
              )}
              <a
                href={urlInstagram(local.handle)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1 self-start text-sm font-bold text-brand-dark underline decoration-2 underline-offset-4 hover:text-brand"
              >
                {local.handle}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
