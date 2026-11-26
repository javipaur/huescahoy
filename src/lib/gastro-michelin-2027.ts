/**
 * Guía editorial de las Jornadas Gastronómicas en torno a la Gala MICHELIN 2027.
 *
 * **Los datos se publican con su procedencia y con sus límites.** El carrusel que dio pie a
 * esta guía anuncia locales, pero no detalla platos, precios ni horarios: aquí no inventamos
 * ninguno. Los perfiles dudosos se marcan como «a confirmar» y las cifras se atribuyen a la
 * fuente que las publicó (Cadena SER, 20/11/2026).
 *
 * **El texto nunca vive dentro de la ilustración.** El carrusel y el Reel componen sus textos
 * como capas, igual que la línea de «Huesca en viñetas»: cambiar una coma no obliga a
 * regenerar el dibujo.
 */

import type { SubtituloVineta } from "@/lib/reels-vinetas";
import { site } from "@/lib/site";

export const SLUG_GUIA = "jornadas-gastronomicas-michelin-2027";
export const FECHA_INICIO = "2026-11-26";
export const FECHA_FIN = "2026-12-01";
export const FECHA_GALA = "2026-12-01";

export type EstadoLocal = "anunciado" | "confirmado" | "a-confirmar";

export type LocalGastro = {
  nombre: string;
  handle: string;
  estado: EstadoLocal;
  detalle: string;
  nota?: string;
};

export type FuenteGastro = {
  nombre: string;
  url: string;
};

export const FUENTES: FuenteGastro[] = [
  {
    nombre: "Cadena SER · Radio Huesca (20/11/2026): 29 establecimientos y medio centenar de propuestas",
    url: "https://cadenaser.com/aragon/2026/11/20/jornadas-gastronomicas-y-una-cena-dedicada-al-sector-en-el-casino-de-cara-a-la-gran-gala-michelin-en-huesca-radio-huesca",
  },
  {
    nombre: "Heraldo de Aragón (20/11/2026): jornadas del 26 de noviembre al 1 de diciembre",
    url: "https://www.heraldo.es/noticias/gastronomia/2026/11/20/restaurantes-bares-huesca-se-vuelcan-con-antesala-gala-michelin-con-menus-tapas-especiales-2070327.html",
  },
  {
    nombre: "Excelencias Gourmet: gala el 1 de diciembre y propuesta gastronómica de Carmelo Bosque",
    url: "https://www.excelenciasgourmet.com/es/noticias/gala-michelin-2027-huesca",
  },
  {
    nombre: "Carrusel original de @parejadedisfrutones con @do_somontano (26/11/2026)",
    url: "https://www.instagram.com/p/DgIS1TBAkiX/?evlk=Z2k3cXFvNnI4Ymxh&img_index=3",
  },
];

const DETALLE_ANUNCIADO =
  "Tapa o menú especial durante las jornadas. Plato, precio y horario: en su perfil de Instagram.";
const DETALLE_DUDOSO =
  "Aparece en el carrusel; pendiente de confirmar que sea establecimiento adherido a las jornadas.";

/**
 * Los perfiles tal como aparecen en el carrusel, sin deduplicar. `@rugaca_bar` se repite y
 * `@lacorralaza` / `@lacorralaza.huesca` son el mismo sitio con dos cuentas.
 */
export const LOCALIDADES_CARRUSEL: LocalGastro[] = [
  { nombre: "Brutal. Qué barbaridad", handle: "@brutal_quebarbaridad", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Tabularasa Gastrobar", handle: "@tabularasagastrobar", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Duquesa Café Bar", handle: "@duquesacafebar", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Restaurante Antillón", handle: "@restaurante_antillon", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "El Punto Huesca", handle: "@elpuntohuesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Rugaca Bar", handle: "@rugaca_bar", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Café del Arte Huesca", handle: "@cafedelarte_huesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "La Corralaza", handle: "@lacorralaza", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "La Goyosa", handle: "@lagoyosa", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "La Vicaría", handle: "@la_vicaria_", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Mérida Huesca", handle: "@merida.huesca", estado: "a-confirmar", detalle: DETALLE_DUDOSO },
  { nombre: "Allué Beatriz", handle: "@alluebeatriz", estado: "a-confirmar", detalle: DETALLE_DUDOSO },
  { nombre: "Restaurante Martín Viejo", handle: "@restaurantemartinviejo", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Taberna El Fosko", handle: "@taberna_el_fosko", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  {
    nombre: "Fendo Restaurante",
    handle: "@fendo.restaurante",
    estado: "confirmado",
    detalle: "Sede de la presentación de las jornadas; menú ejecutivo, degustación y menú nocturno «Nuei».",
    nota: "Confirmado como anfitrión de la rueda de prensa del 20/11/2026 (Cadena SER y Heraldo).",
  },
  { nombre: "Olluko Huesca", handle: "@olluko.huesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  {
    nombre: "Lillas Pastia",
    handle: "@lillaspastiahuesca",
    estado: "confirmado",
    detalle: "Carmelo Bosque dirige la propuesta gastronómica de la Gala de los Restaurantes 2027.",
    nota: "Confirmado por Excelencias Gourmet; no equivale a un menú abierto al público.",
  },
  { nombre: "Granja Anita Huesca", handle: "@granjaanitahuesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Abadía de los Templarios", handle: "@abadia_templarios", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Casa Juan Huesca", handle: "@casajuanhuesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "La Vermouterie", handle: "@lavermouterie", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  {
    nombre: "La Corralaza (cuenta oficial)",
    handle: "@lacorralaza.huesca",
    estado: "anunciado",
    detalle: DETALLE_ANUNCIADO,
  },
  { nombre: "La Fábrica Huesca", handle: "@lafabricahuesca", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Revolution Track", handle: "@revolution.track", estado: "a-confirmar", detalle: DETALLE_DUDOSO },
  { nombre: "Rugaca Bar (repetido)", handle: "@rugaca_bar", estado: "anunciado", detalle: DETALLE_ANUNCIADO },
  { nombre: "Lu Suella", handle: "@lusuella", estado: "a-confirmar", detalle: DETALLE_DUDOSO },
];

/** Alias de cuentas que son el mismo establecimiento. */
const ALIAS: Record<string, string> = {
  lacorralaza: "@lacorralaza.huesca",
};

/** Quita repetidos y fusiona alias conservando el orden del carrusel. */
export function deduplicarLocales(locales: LocalGastro[]): LocalGastro[] {
  const porClave = new Map<string, LocalGastro>();
  for (const local of locales) {
    const clave = local.handle.replace(/^@/, "").toLowerCase();
    const canonico = ALIAS[clave] ?? local.handle;
    const claveFinal = canonico.replace(/^@/, "").toLowerCase();
    const anterior = porClave.get(claveFinal);
    if (!anterior) {
      porClave.set(claveFinal, { ...local, handle: canonico });
      continue;
    }
    // La cuenta oficial gana a la antigua; un dato confirmado gana a uno anunciado.
    const gana = canonico !== local.handle || local.estado === "confirmado";
    if (gana) porClave.set(claveFinal, { ...local, handle: canonico });
  }
  return [...porClave.values()];
}

export const LLOCALES_2027 = deduplicarLocales(LOCALIDADES_CARRUSEL);

export function urlInstagram(handle: string): string {
  return `https://www.instagram.com/${handle.replace(/^@/, "")}/`;
}

export type GuionGastro = {
  titulo: string;
  gancho: string;
  cuerpo: string[];
  remate: string;
  subtitulos: SubtituloVineta[];
  fuentes: FuenteGastro[];
  notasContraste: string[];
  credito: string;
  imagen: string;
  duracionSegundos: number;
};

export function guionReelGastro(): GuionGastro {
  return {
    titulo: "Huesca se viste de estrella",
    gancho: "Huesca se viste de estrella del 26 al 1 de diciembre",
    cuerpo: [
      "La Gala de la Guía MICHELIN España 2027 es el 1 de diciembre en el Auditorio Carlos Saura.",
      "Y la ciudad se adelanta: bares y restaurantes sacan tapas y menús especiales.",
      "La Asociación de Hostelería ya cuenta con 29 establecimientos y espera medio centenar de propuestas.",
    ],
    remate: "Guarda la guía, elige mesa y etiqueta a quien vendría contigo.",
    subtitulos: [
      { desde: 0, hasta: 4, texto: "Huesca se viste de estrella del 26 al 1 de diciembre" },
      {
        desde: 4,
        hasta: 10,
        texto: "La Gala MICHELIN España 2027 es el 1 de diciembre en el Auditorio Carlos Saura.",
      },
      {
        desde: 10,
        hasta: 16,
        texto: "Y antes: tapas y menús especiales en bares y restaurantes de la ciudad.",
      },
      {
        desde: 16,
        hasta: 22,
        texto: "29 establecimientos adheridos y medio centenar de propuestas (Cadena SER).",
      },
      { desde: 22, hasta: 26, texto: "Guarda la guía y etiqueta a tu plan." },
    ],
    fuentes: [FUENTES[0], FUENTES[1], FUENTES[2]],
    notasContraste: [
      "La cifra de 29 establecimientos es la confirmada el 20 de noviembre; se espera llegar a medio centenar de propuestas.",
      "Platos, precios, horarios y reserva los publica cada local: consúltalos antes de salir.",
      "La gala cambió de fecha: es 1 de diciembre, no 24 de noviembre.",
    ],
    credito:
      "Guion propio e ilustración vectorial hecha con código · texto superpuesto · fuentes: Cadena SER, Heraldo y Excelencias Gourmet",
    imagen: "/reels/vineta-gastro-michelin.svg",
    duracionSegundos: 26,
  };
}

/** `HH:MM:SS,mmm`, el formato que exige SRT. */
function marcaDeTiempo(segundos: number): string {
  const ms = Math.round(segundos * 1000);
  const horas = Math.floor(ms / 3_600_000);
  const minutos = Math.floor((ms % 3_600_000) / 60_000);
  const seg = Math.floor((ms % 60_000) / 1000);
  return `${String(horas).padStart(2, "0")}:${String(minutos).padStart(2, "0")}:${String(seg).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`;
}

export function srtDeGuion(subtitulos: SubtituloVineta[]): string {
  return subtitulos
    .map(
      (s, i) =>
        `${i + 1}\n${marcaDeTiempo(s.desde)} --> ${marcaDeTiempo(s.hasta)}\n${s.texto}`
    )
    .join("\n\n");
}

export type SlideCarrusel = {
  numero: number;
  titulo: string;
  texto: string;
  pie: string;
};

export type HistoriaInstagram = {
  orden: number;
  tipo: "gancho" | "encuesta" | "enlace";
  texto: string;
  opciones?: string[];
};

export function paqueteInstagram() {
  // «anunciado» no implica confirmado por el local: el carrusel solo lo menciona.
  const anunciados = LLOCALES_2027.filter((local) => local.estado !== "a-confirmar");
  const pendientes = LLOCALES_2027.filter((local) => local.estado === "a-confirmar");

  // Dos viñetas antes del directorio explican el contexto y el uso de la guía.
  const contexto: SlideCarrusel[] = [
    {
      numero: 2,
      titulo: "Qué hay",
      texto:
        "Antes de la gala, tapas y menús especiales\n29 locales adheridos · medio centenar de propuestas\nLo cuenta la Asociación de Hostelería",
      pie: "Dato de Cadena SER · 20/11/2026",
    },
    {
      numero: 3,
      titulo: "Cómo usar esta guía",
      texto: "1 · Elige un local de la lista\n2 · Escríbele para reservar\n3 · Guarda la guía para el día",
      pie: "Platos, precios y horarios: cada local",
    },
  ];

  const porPagina = 5;
  const totalGrupos = Math.ceil(anunciados.length / porPagina);
  const grupos: SlideCarrusel[] = [];
  for (let i = 0; i < totalGrupos; i++) {
    const parte = anunciados.slice(i * porPagina, i * porPagina + porPagina);
    grupos.push({
      numero: contexto.length + 2 + i,
      titulo: `Mesas (${i + 1})`,
      texto: parte.map((local) => local.nombre).join("\n"),
      pie: "Anunciados en el carrusel original",
    });
  }

  const cierre = contexto.length + 2 + totalGrupos;
  return {
    carrusel: [
      {
        numero: 1,
        titulo: "Huesca se viste de estrella",
        texto: "26 nov · 1 dic\nJornadas gastronómicas",
        pie: "Guía para guardar",
      },
      ...contexto,
      ...grupos,
      {
        numero: cierre,
        titulo: "A confirmar",
        texto: pendientes.map((local) => local.nombre).join("\n"),
        pie: "Comprueba con cada local antes de ir",
      },
      {
        numero: cierre + 1,
        titulo: "Elige mesa",
        texto: "Gala MICHELIN 2027 · 1 diciembre\nAuditorio Carlos Saura",
        pie: "Guarda, comparte y etiqueta a tu plan",
      },
    ] satisfies SlideCarrusel[],
    historias: [
      {
        orden: 1,
        tipo: "gancho" as const,
        texto: "Del 26 al 1 de diciembre, Huesca sabe a estrella. ¿Te vienes?",
      },
      {
        orden: 2,
        tipo: "encuesta" as const,
        texto: "¿Tapas o menú degustación?",
        opciones: ["Tapas", "Menú"],
      },
      {
        orden: 3,
        tipo: "enlace" as const,
        texto: "Todos los locales de la guía en el enlace de la bio.",
      },
    ] satisfies HistoriaInstagram[],
    copy:
      "Del 26 de noviembre al 1 de diciembre Huesca celebra la Gala MICHELIN 2027 con jornadas gastronómicas en bares y restaurantes de la ciudad. La Asociación de Hostelería ya cuenta con 29 establecimientos adheridos. Guarda esta guía para elegir mesa: platos, precios y horarios los publica cada local.",
    hashtags: ["#Huesca", "#GalaMichelin2027", "#JornadasGastronomicas", "#PlanesHuesca", "#Somontano"],
    enlaceBio: `/${SLUG_GUIA}`,
    credito:
      "Fuentes: Cadena SER, Heraldo de Aragón, Excelencias Gourmet. Locales: carrusel de @parejadedisfrutones con @do_somontano.",
  };
}

export type PreguntaFrecuente = { pregunta: string; respuesta: string };

/** Única fuente de la FAQ: la page visible y el JSON-LD salen del mismo sitio. */
export function faqGuia(): PreguntaFrecuente[] {
  return [
    {
      pregunta: "¿Cuándo son las jornadas?",
      respuesta:
        "Del 26 de noviembre al 1 de diciembre de 2026. La gala es el 1 de diciembre en el Auditorio Carlos Saura del Palacio de Congresos de Huesca; antes se celebran también actos paralelos para profesionales del sector.",
    },
    {
      pregunta: "¿Hace falta reservar?",
      respuesta:
        "Cada establecimiento gestiona sus reservas. Conviene escribirle antes, sobre todo el fin de semana y el 1 de diciembre.",
    },
    {
      pregunta: "¿Hay opciones sin gluten?",
      respuesta:
        "No hay una relación oficial publicada. Pregúntalo al local: en el carrusel original también lo preguntaban antes de reservar.",
    },
    {
      pregunta: "¿La oferta es la misma todos los días?",
      respuesta:
        "No necesariamente. Algunos locales cambian carta según el día o el turno y la Asociación de Hostelería espera ampliar el número de propuestas. Consulta siempre el perfil del establecimiento antes de salir.",
    },
  ];
}

export function jsonLdGuia(): Record<string, unknown> {
  const url = `${site.url}/${SLUG_GUIA}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: "Jornadas Gastronómicas de la Gala MICHELIN 2027 en Huesca",
        description:
          "Guía de los bares y restaurantes que participan en las jornadas gastronómicas del 26 de noviembre al 1 de diciembre en Huesca.",
        image: `${site.url}/og/gastro-michelin-2027.png`,
        datePublished: FECHA_INICIO,
        dateModified: FECHA_INICIO,
        author: { "@type": "Organization", name: site.name, url: site.url },
        publisher: { "@type": "Organization", name: site.name, url: site.url },
        mainEntityOfPage: url,
        citation: FUENTES.map((fuente) => fuente.url),
      },
      {
        "@type": "FAQPage",
        mainEntity: faqGuia().map(({ pregunta, respuesta }) => ({
          "@type": "Question",
          name: pregunta,
          acceptedAnswer: { "@type": "Answer", text: respuesta },
        })),
      },
    ],
  };
}
