/**
 * Los guiones de «Huesca en viñetas», la línea semanal de Reels.
 *
 * **Dos series, una por semana, alternas.** La A (`¿Sabías que…?`) engancha con el dato
 * curioso y el humor; la B cuenta un hecho histórico con respeto. Alternarlas evita que la
 * cuenta se convierta en un monólogo de efemérides y da al lector un ritmo reconocible: una
 * semana te sorprende, la siguiente te sitúa.
 *
 * **El texto nunca vive en la ilustración.** `imagen` apunta a un dibujo sin una sola letra;
 * el gancho, los subtítulos y el crédito se componen después como capas. Los modelos de
 * imagen estropean las palabras, y un texto mal escrito en un Reel no se puede corregir sin
 * regenerar toda la viñeta.
 *
 * **Los datos van con fuente y con sus dudas.** Cada guion lleva sus fuentes verificadas y
 * `notasContraste` recoge lo que no está cerrado (fechas discordantes, tradiciones que no son
 * historia). El crédito describe la ilustración que existe realmente: mientras las viñetas sean
 * los SVG de línea clara dibujados con código, dice eso y no que son de IA. Cuando se sustituyan
 * por imágenes generadas, hay que cambiar `estadoIlustracion` a `"ia"` **y** el crédito.
 */

export type SerieReel = "A" | "B";

export type EstadoIlustracion = "placeholder" | "ia";

export type FuenteVineta = {
  nombre: string;
  url: string;
};

export type SubtituloVineta = {
  desde: number;
  hasta: number;
  texto: string;
};

export type GuionVineta = {
  serie: SerieReel;
  tituloSerie: string;
  titulo: string;
  /** La primera línea del Reel: tiene que leerse entera sin cortar en 9:16. */
  gancho: string;
  cuerpo: string[];
  remate: string;
  subtitulos: SubtituloVineta[];
  fuentes: FuenteVineta[];
  /** Lo que las fuentes no ponen de acuerdo o conviene matizar antes de publicar. */
  notasContraste: string[];
  credito: string;
  imagen: string;
  estadoIlustracion: EstadoIlustracion;
  duracionSegundos: number;
};

/**
 * Si una cadena es una fecha real en formato `YYYY-MM-DD`.
 *
 * **Valida la fecha, no solo el formato.** `new Date("2026-02-30")` no falla: JavaScript la
 * normaliza al 2 de marzo. Sin la comprobación de ida y vuelta, un día mal tecleado en el
 * workflow no da error, pide el guion de otra semana y publica el tema equivocado. Un 400 en
 * el endpoint se ve; un Reel del Grial en la semana de Alcoraz, no.
 */
export function esFechaIso(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha;
}

/**
 * El número de semana ISO de una fecha `YYYY-MM-DD`.
 *
 * **Se cuenta el jueves, no el lunes.** Es la definición ISO: la semana pertenece al año que
 * contenga su jueves. Contar el lunes parte las semanas de fin de año en dos y rompe la
 * alternancia justo cuando menos se espera, en la última semana de diciembre.
 */
export function semanaDe(fecha: string): number {
  const d = new Date(`${fecha}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return 0;

  const dia = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  dia.setUTCDate(dia.getUTCDate() + 4 - (dia.getUTCDay() || 7));
  const anio = dia.getUTCFullYear();
  const comienzo = new Date(Date.UTC(anio, 0, 1));
  return Math.ceil(((dia.getTime() - comienzo.getTime()) / 86_400_000 + 1) / 7);
}

/** La serie que toca esa semana: pares a «¿Sabías que…?», impares a historia. */
export function serieDe(fecha: string): SerieReel {
  return semanaDe(fecha) % 2 === 0 ? "A" : "B";
}

const GUIONES: Record<SerieReel, GuionVineta> = {
  A: {
    serie: "A",
    tituloSerie: "¿Sabías que…?",
    titulo: "El Grial estuvo en Huesca",
    gancho: "¿Sabías que el Santo Grial estuvo siglos en Huesca antes de ir a Valencia?",
    cuerpo: [
      "Cuenta la tradición que San Lorenzo lo envió desde Roma en el siglo III.",
      "Pasó por San Pedro el Viejo, por Jaca y por San Juan de la Peña.",
      "En 1399 lo llevaron a Zaragoza y en 1437 a la Catedral de Valencia.",
    ],
    remate: "Huesca fue su primer hogar en España. La leyenda cambia de sitio; la huella, no.",
    subtitulos: [
      { desde: 0, hasta: 4, texto: "¿Sabías que el Grial estuvo siglos en Huesca?" },
      {
        desde: 4,
        hasta: 11,
        texto: "Cuenta la tradición que San Lorenzo lo envió desde Roma en el siglo III.",
      },
      { desde: 11, hasta: 20, texto: "Pasó por San Pedro el Viejo, Jaca y San Juan de la Peña." },
      { desde: 20, hasta: 27, texto: "En 1399 a Zaragoza y en 1437 a la Catedral de Valencia." },
      { desde: 27, hasta: 30, texto: "Huesca fue su primer hogar en España." },
    ],
    fuentes: [
      {
        nombre: "Huesca La Magia (Diputación de Huesca) · Ruta del Santo Grial",
        url: "https://web.huescalamagia.es/historicas/c/0/i/11321040/ruta-del-santo-grial-en-la-provincia-de-huesca",
      },
      {
        nombre: "Catedral de Valencia · Historia del Santo Cáliz",
        url: "https://catedraldevalencia.es/el-santo-caliz/la-historia-del-santo-caliz",
      },
    ],
    notasContraste: [
      "El itinerario del siglo III al XI es tradición, no una cronología documentada; se cuenta como leyenda, no como hecho probado.",
      "La Catedral de Valencia data la entrega en 1437 (18 de marzo); el paso previo por Zaragoza entre 1399 y 1410 está documentado en el Archivo de la Corona de Aragón.",
    ],
    credito:
      "Ilustración vectorial de línea clara hecha con código · pendiente de regenerar con IA · datos: Huesca La Magia y Catedral de Valencia",
    imagen: "/reels/vineta-a.svg",
    estadoIlustracion: "placeholder",
    duracionSegundos: 30,
  },
  B: {
    serie: "B",
    tituloSerie: "Huesca en la historia",
    titulo: "Alcoraz, 1096",
    gancho: "Noviembre de 1096: Alcoraz decidió el futuro de Huesca.",
    cuerpo: [
      "Pedro I sitiaba la ciudad. Ese mes venció al ejército de la taifa de Zaragoza.",
      "Una semana después, Huesca se rendía y se convertía en la primera gran ciudad del reino de Aragón.",
    ],
    remate: "La tradición liga aquella victoria a la Cruz de Alcoraz, hoy en el escudo de Aragón.",
    subtitulos: [
      { desde: 0, hasta: 4, texto: "Noviembre de 1096. Campos de Alcoraz." },
      {
        desde: 4,
        hasta: 12,
        texto: "Pedro I sitiaba Wasqa y venció al ejército de la taifa de Zaragoza.",
      },
      {
        desde: 12,
        hasta: 21,
        texto: "Una semana después la ciudad se rendía: nacía la Huesca cristiana.",
      },
      {
        desde: 21,
        hasta: 30,
        texto: "La tradición liga la victoria a la Cruz de Alcoraz, hoy en el escudo de Aragón.",
      },
    ],
    fuentes: [
      {
        nombre: "DARA · Gobierno de Aragón · Pedro I (1094-1104)",
        url: "https://dara.aragon.es/opac/doma/rey03-PedroI.jsp",
      },
      {
        nombre: "Ayuntamiento de Huesca · Edad Media",
        url: "https://www.huesca.es/la-ciudad/historia-y-patrimonio/historia/edad-media",
      },
      {
        nombre: "DARA · Gobierno de Aragón · San Jorge y el escudo de Aragón",
        url: "https://dara.aragon.es/dara/blog/festividades-turolenses-en-torno-a-san-jorge",
      },
    ],
    notasContraste: [
      "Las fuentes no coinciden en el día: DARA dice 15 de noviembre, el Ayuntamiento de Huesca 19 y otras crónicas 18. Por eso el guion dice solo «noviembre de 1096».",
      "El origen de la Cruz de Alcoraz en esta batalla es una tradición recogida por cronistas tardíos; la historiografía actual la discute. Se cuenta como leyenda, no como hecho probado.",
    ],
    credito:
      "Ilustración vectorial de línea clara hecha con código · pendiente de regenerar con IA · datos: DARA y Ayuntamiento de Huesca",
    imagen: "/reels/vineta-b.svg",
    estadoIlustracion: "placeholder",
    duracionSegundos: 30,
  },
};

/** El guion completo de una serie. */
export function guionDe(serie: SerieReel): GuionVineta {
  return GUIONES[serie];
}

/** El guion que corresponde a la semana de una fecha. */
export function guionDeLaSemana(fecha: string): GuionVineta {
  return guionDe(serieDe(fecha));
}
