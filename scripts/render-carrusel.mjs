/**
 * Renderiza el carrusel editorial de las Jornadas Gastronómicas de Huesca.
 * Fuente de verdad: data/jornadas.json. Salida: output/carrusel/slide-01…11.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PALETA,
  TAMANO_CAROUSEL,
  cssBase,
  escapeHtml,
  estrellaSvg,
  htmlAPng,
  precioDe,
} from "./jornadas-render-lib.mjs";
import { validarJornadas } from "./validate-jornadas.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const datos = JSON.parse(readFileSync(join(raiz, "data", "jornadas.json"), "utf8"));
validarJornadas(datos);

const { meta, general, categorias, noche, itinerario } = datos;
const porCategoria = Object.fromEntries(categorias.map((c) => [c.id, c]));
const NBSP = String.fromCharCode(160);

/** El JSON se conserva literal; en pantalla el € va pegado con NBSP. */
function txt(valor) {
  return escapeHtml(valor).replace(/\s+€/g, `${NBSP}€`);
}

function cifras() {
  return `${meta.locales} locales · ${meta.propuestas} propuestas`;
}

const estilosExtra = `
.contenido {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.sobre-oscuro .direccion,
.sobre-oscuro .eyebrow,
.sobre-oscuro .precio,
.sobre-oscuro .local-indice,
.sobre-oscuro .subtitulo,
.sobre-oscuro .pie { color: var(--color-gold); }
.sobre-oscuro .linea-puntos { color: var(--color-white); }
.cabecera { flex: none; }
.cabecera h2 { margin-top: 8px; }
.subtitulo { margin-top: 14px; font-size: 28px; color: var(--color-muted); }
.bloque-lista {
  flex: 1 1 auto;
  min-height: 0;
  margin-top: 26px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.fila-local {
  flex: none;
  padding: 11px 16px 12px;
  border-radius: 16px;
  border-left: 6px solid var(--color-green);
  background: rgba(255, 255, 255, 0.62);
}
.sobre-oscuro .fila-local {
  border-left-color: var(--color-gold);
  background: rgba(167, 232, 196, 0.09);
}
.local-cabecera {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.local-nombre { font-size: 34px; font-weight: 700; line-height: 1.12; }
.local-indice { font-size: 28px; font-weight: 700; color: var(--color-muted); }
.direccion { margin-top: 2px; font-size: 28px; line-height: 1.08; }
.propuestas {
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.fila { gap: 12px; align-items: baseline; }
.linea-puntos { min-width: 24px; }
.nombre { flex: 0 1 auto; min-width: 0; font-size: 29px; line-height: 1.14; }
.precio { flex: none; font-size: 32px; line-height: 1.14; }
.pie {
  flex: none;
  margin-top: auto;
  padding-top: 14px;
  border-top: 2px solid rgba(93, 114, 102, 0.28);
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 20px;
  font-size: 28px;
  color: var(--color-muted);
}
.sobre-oscuro .pie { border-top-color: rgba(167, 232, 196, 0.3); }
.pie strong { color: inherit; font-weight: 700; }
.hero { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
.hero h1 { font-size: 96px; }
.hero .fechas { font-size: 46px; font-weight: 700; color: var(--color-gold); }
.hero .cifras { font-size: 40px; font-weight: 700; }
.hero .coincidencia { font-size: 30px; }
.hero .estrella-grande { line-height: 0; }
.tarjetas { flex: 1 1 auto; display: flex; flex-direction: column; gap: 20px; margin-top: 34px; }
.tarjeta {
  padding: 26px 30px;
  border-radius: 18px;
  border-left: 6px solid var(--color-green);
  background: rgba(255, 255, 255, 0.62);
}
.sobre-oscuro .tarjeta {
  border-left-color: var(--color-gold);
  background: rgba(167, 232, 196, 0.09);
}
.tarjeta h3 { font-size: 34px; font-family: var(--fuente-cuerpo); font-weight: 700; }
.tarjeta p { margin-top: 8px; font-size: 29px; }
.dato-destacado { font-size: 44px; font-weight: 700; line-height: 1.1; }
.noche-card { padding: 18px 22px; border-radius: 16px; background: rgba(255,255,255,0.62); }
.sobre-oscuro .noche-card { background: rgba(167,232,196,0.09); }
.noche-card .direccion { margin-top: 0; }
.apertura {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 12px 22px;
  border-radius: 14px;
  background: var(--color-gold);
  color: var(--color-ink);
}
.apertura .local { font-size: 30px; font-weight: 700; }
.apertura .direccion { color: var(--color-ink); }
.apertura .fechas { font-size: 28px; font-weight: 700; }
.cierre { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: center; gap: 26px; }
.cierre h2 { font-size: 88px; }
.credito { line-height: 1.3; font-size: 28px; overflow-wrap: anywhere; }
.pasos { list-style: none; margin: 26px 0 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.paso {
  display: flex;
  align-items: flex-start;
  gap: 18px;
  padding: 10px 18px;
  border-radius: 14px;
  background: rgba(167, 232, 196, 0.09);
}
.num {
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--color-gold);
  color: var(--color-ink);
  font-size: 28px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}
.paso .local-nombre { font-size: 30px; }
.paso .propuesta { font-size: 28px; color: var(--color-gold); }
.nota { margin-top: 14px; font-size: 28px; color: var(--color-gold); }
`;

function documento(numero, titulo, contenido, oscuro = false) {
  const estilo = oscuro
    ? ` style="background-color: ${PALETA.bosque}; color: ${PALETA.blanco}; --color-grid: rgba(167, 232, 196, 0.08)"`
    : "";
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${TAMANO_CAROUSEL.width}, initial-scale=1">
<title>${txt(titulo)} — ${String(numero).padStart(2, "0")}/11</title>
<style>${cssBase()}${estilosExtra}</style>
</head>
<body>
<div class="slide"${estilo}>
<div class="contenido${oscuro ? " sobre-oscuro" : ""}">
${contenido}
<div class="pie"><strong>@huesca.hoy</strong><span>${String(numero).padStart(2, "0")} / 11</span></div>
</div>
</div>
</body>
</html>
`;
}

function cabecera(eyebrow, titulo, subtitulo = "") {
  return `<header class="cabecera">
<div class="eyebrow">${txt(eyebrow)}</div>
<h2>${txt(titulo)}</h2>
${subtitulo ? `<p class="subtitulo">${txt(subtitulo)}</p>` : ""}
</header>`;
}

function filaLocal(item, indice) {
  const propuestas = item.propuestas
    .map(
      (p) => `<div class="fila"><span class="nombre">${txt(p.nombre)}</span>` +
        `<span class="linea-puntos"></span>` +
        `<span class="precio">${txt(precioDe(item, p))}</span></div>`,
    )
    .join("\n");
  return `<article class="fila-local">
<div class="local-cabecera"><span class="local-nombre">${txt(item.local)}</span><span class="local-indice">${String(indice).padStart(2, "0")}</span></div>
<div class="direccion">${txt(item.direccion)}</div>
<div class="propuestas">${propuestas}</div>
</article>`;
}

function diapositivaListado(numero, categoria, items, oscuro) {
  return documento(
    numero,
    categoria.titulo,
    `${cabecera("Locales", categoria.titulo, cifras())}
<div class="bloque-lista">${items.map(filaLocal).join("\n")}</div>`,
    oscuro,
  );
}

function portada() {
  return documento(
    1,
    "Jornadas Gastronómicas",
    `<div class="hero">
<div class="eyebrow">${txt(general.ciudad)} · 2026</div>
<div class="estrella-grande">${estrellaSvg(PALETA.dorado, 72)}</div>
<h1>Jornadas<br>Gastronómicas</h1>
<div class="fechas">${txt(general.fechas)}</div>
<div class="cifras">${txt(cifras())} · ${meta.dias} días</div>
<div class="coincidencia">${txt(general.coincidencia)}</div>
</div>`,
    true,
  );
}

function comoFunciona() {
  return documento(
    2,
    "Cómo funciona",
    `${cabecera("Locales", "Cómo funciona", cifras())}
<div class="tarjetas">
<section class="tarjeta"><h3>Una estrella en la puerta</h3><p>${txt(general.estrella)}</p></section>
<section class="tarjeta"><h3>Reservas y alergias</h3><p>${txt(general.reservasAlergias)}</p></section>
<section class="tarjeta"><h3>Web oficial</h3><p class="dato-destacado">${txt(general.webOficial)}</p></section>
</div>`,
    false,
  );
}

function diapositivaNoche() {
  const locales = noche.locales
    .map(
      (item) => `<article class="noche-card">
<div class="local-cabecera"><span class="local-nombre">${txt(item.local)}</span></div>
<div class="direccion">${txt(item.direccion)}</div>
<div class="propuestas">${item.propuestas
        .map(
          (p) => `<div class="fila"><span class="nombre">${txt(p.nombre)}</span>` +
            `<span class="linea-puntos"></span>` +
            `<span class="precio">${txt(precioDe(item, p))}</span></div>`,
        )
        .join("\n")}</div>
</article>`,
    )
    .join("\n");
  const aperturas = noche.aperturas
    .map(
      (a) => `<div class="apertura"><span class="local">${txt(a.local)}</span>` +
        `${a.direccion ? `<span class="direccion">${txt(a.direccion)}</span>` : ""}` +
        `<span class="fechas">${txt(a.fechas)}</span></div>`,
    )
    .join("\n");
  return documento(
    9,
    "La noche",
    `${cabecera("Locales", "La noche", "Después de cenar, y aperturas especiales")}
<div class="bloque-lista">${locales}${aperturas}</div>`,
    true,
  );
}

function cierre() {
  return documento(
    10,
    "Guarda esta guía",
    `<div class="cierre">
<div class="eyebrow">Jornadas Gastronómicas · Huesca capital</div>
<h2>Guarda<br>esta guía</h2>
<div class="cifras">${txt(cifras())} · ${meta.dias} días</div>
<p class="subtitulo">${txt(general.fechas)} · ${txt(general.webOficial)}</p>
<p class="credito">${txt(meta.credito)}</p>
</div>`,
    false,
  );
}

function itinerarioSlide() {
  const pasos = itinerario.pasos
    .map(
      (paso, i) => `<li class="paso"><span class="num">${i + 1}</span><div>
<div class="local-nombre">${txt(paso.local)}</div>
<div class="direccion">${txt(paso.direccion)}</div>
<div class="propuesta">${txt(paso.propuesta)}</div>
</div></li>`,
    )
    .join("\n");
  return documento(
    11,
    "Itinerario sugerido",
    `${cabecera("Sugerencia editorial · no es una ruta oficial", "Itinerario sugerido", itinerario.etiqueta)}
<ol class="pasos">${pasos}</ol>
<p class="nota">${txt(itinerario.nota)}</p>`,
    true,
  );
}

const tapas = porCategoria.tapas.items;
const especialidades = porCategoria.especialidades.items;
const slides = [
  portada(),
  comoFunciona(),
  diapositivaListado(3, porCategoria.tapas, tapas.slice(0, 6), true),
  diapositivaListado(4, porCategoria.tapas, tapas.slice(6), false),
  diapositivaListado(5, porCategoria.especialidades, especialidades.slice(0, 5), true),
  diapositivaListado(6, porCategoria.especialidades, especialidades.slice(5), false),
  diapositivaListado(7, porCategoria.menus, porCategoria.menus.items, true),
  diapositivaListado(8, porCategoria.gala, porCategoria.gala.items, false),
  diapositivaNoche(),
  cierre(),
  itinerarioSlide(),
];

if (slides.length !== 11) {
  throw new Error(`El carrusel debe tener 11 diapositivas, tiene ${slides.length}`);
}

const totalTapas = tapas.slice(0, 6).length + tapas.slice(6).length;
const totalEspecialidades =
  especialidades.slice(0, 5).length + especialidades.slice(5).length;
if (totalTapas !== tapas.length || totalEspecialidades !== especialidades.length) {
  throw new Error("El reparto entre diapositivas duplica o pierde locales");
}

console.log(`Renderizando ${slides.length} diapositivas en output/carrusel ...`);
for (let i = 0; i < slides.length; i += 1) {
  const numero = String(i + 1).padStart(2, "0");
  const ruta = join(raiz, "output", "carrusel", `slide-${numero}.png`);
  await htmlAPng(slides[i], ruta, TAMANO_CAROUSEL);
  console.log(`  OK  slide-${numero}.png`);
}
console.log("Carrusel completo: 11 HTML + 11 PNG.");
