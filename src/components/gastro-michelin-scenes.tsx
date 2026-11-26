"use client";

import { motion, useReducedMotion } from "motion/react";
import { BookmarkCheck, Sparkles, UtensilsCrossed } from "lucide-react";

const SCENAS = [
  {
    numero: "01",
    Icono: Sparkles,
    fondo: "bg-[#f7f3e8]",
    acento: "text-[#b8860b]",
    titulo: "Llegan las estrellas",
    texto: "El 1 de diciembre, Huesca acoge por primera vez en Aragón la Gala de la Guía MICHELIN España 2027.",
  },
  {
    numero: "02",
    Icono: UtensilsCrossed,
    fondo: "bg-[#dcefe2]",
    acento: "text-brand-dark",
    titulo: "Seis días de mesa",
    texto: "Del 26 de noviembre al 1 de diciembre, bares y restaurantes sacan tapas y menús especiales.",
  },
  {
    numero: "03",
    Icono: BookmarkCheck,
    fondo: "bg-[#f6d9c9]",
    acento: "text-[#b4472f]",
    titulo: "Elige tu sitio",
    texto: "Guarda la guía, mira cada perfil y reserva. La cuenta atrás empieza en la mesa.",
  },
];

/** Tres viñetas de cómic: la historia contada en voz alta antes del listado. */
export function GastroMichelinScenes() {
  const reduce = useReducedMotion();

  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {SCENAS.map(({ numero, Icono, fondo, acento, titulo, texto }, i) => (
        <motion.figure
          key={numero}
          className={`relative overflow-hidden rounded-2xl border-[3px] border-ink p-5 shadow-[6px_6px_0_#12281b] ${fondo}`}
          initial={reduce ? false : { opacity: 0, y: 30, rotate: i % 2 === 0 ? -2 : 2 }}
          whileInView={{ opacity: 1, y: 0, rotate: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: i * 0.12, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="absolute right-4 top-3 font-display text-5xl font-black text-ink/10">
            {numero}
          </span>
          <span className={`inline-grid h-12 w-12 place-items-center rounded-xl border-2 border-ink bg-white ${acento}`}>
            <Icono className="h-6 w-6" strokeWidth={2.4} />
          </span>
          <figcaption className="mt-4 font-display text-lg font-extrabold leading-tight text-ink">
            {titulo}
          </figcaption>
          <p className="mt-2 text-sm leading-relaxed text-choco-muted">{texto}</p>
        </motion.figure>
      ))}
    </div>
  );
}
