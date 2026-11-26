/**
 * Renderiza las 3 historias 9:16 y la guía imprimible A4 de las Jornadas.
 * Fuente de verdad: data/jornadas.json. Sin IA de imagen: solo CSS/SVG.
 * Uso: node scripts/render-extras.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  PALETA,
  TAMANO_HISTORIA,
  cssBase,
  escapeHtml,
  estrellaSvg,
  htmlAPdf,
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

function estrellas(cantidad = 2) {
  return Array.from({ length: cantidad }, (_, i) =>
    estrellaSvg(PALETA.dorado, i === 0 ? 34 : 24),
  ).join("");
}

/* ------------------------------------------------------------------ */

const estilosHistoria = `
.slide--historia { padding: 200px 88px 240px; }
.historia-contenido {
  position: relative;
  z-index: 1;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.historia-cabecera {
  flex: none;
  display: flex;
  align-items: center;
  gap: 16px;
}
.historia-cabecera .etiqueta {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.slide--dark .historia-cabecera .etiqueta,
.slide--green .historia-cabecera .etiqueta { color: var(--color-gold); }
.historia-cuerpo {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 30px;
  padding: 32px 0;
}
.historia-titulo {
  font-family: var(--fuente-titulo);
  font-size: 112px;
  line-height: 1.02;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.historia-fecha {
  font-size: 58px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--color-gold);
}
.historia-fecha-literal { font-size: 34px; line-height: 1.25; }
.historia-cifras { font-size: 38px; font-weight: 700; line-height: 1.2; }
.historia-nota { font-size: 28px; line-height: 1.28; }
.historia-clara .historia-fecha { color: var(--color-green-deep); }
.precio-grande {
  font-family: var(--fuente-titulo);
  font-size: 118px;
  line-height: 1;
  color: var(--color-green-deep);
  white-space: nowrap;
}
.sello {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 22px;
  border-radius: 999px;
  background: var(--color-gold);
  color: var(--color-ink);
  font-size: 28px;
  font-weight: 700;
}
.cta {
  font-family: var(--fuente-titulo);
  font-size: 104px;
  line-height: 1.04;
  max-width: 100%;
  overflow-wrap: anywhere;
}
.tarjetas-tapas { display: flex; flex-direction: column; gap: 16px; }
.tapa {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 22px;
  border-radius: 18px;
  border-left: 6px solid var(--color-green);
  background: rgba(255, 255, 255, 0.75);
}
.tapa .local-nombre { font-size: 32px; font-weight: 700; line-height: 1.12; }
.tapa .direccion { font-size: 28px; line-height: 1.12; }
.tapa .propuesta {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  font-size: 28px;
  line-height: 1.18;
}
.tapa .propuesta .nombre { min-width: 0; overflow-wrap: anywhere; }
.tapa .precio { font-size: 30px; }
.historia-pie {
  flex: none;
  margin-top: auto;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 10px 20px;
  padding-top: 22px;
  border-top: 2px solid rgba(93, 114, 102, 0.3);
  font-size: 28px;
}
.slide--dark .historia-pie,
.slide--green .historia-pie { border-top-color: rgba(167, 232, 196, 0.35); }
.historia-pie .marca,
.historia-pie .paginacion { font-weight: 700; }
.slide--dark .historia-pie,
.slide--green .historia-pie { color: var(--color-gold); }
.historia-pie .credito {
  grid-column: 1 / -1;
  font-size: 28px;
  line-height: 1.26;
  overflow-wrap: anywhere;
}
`;

function documentoHistoria(numero, titulo, cuerpo, variante = "clara") {
  const clase = variante === "clara" ? "historia-clara" : "slide--dark";
  const fondo = variante === "clara" ? PALETA.claro : PALETA.bosque;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${TAMANO_HISTORIA.width}, initial-scale=1">
<title>${txt(titulo)} — historia 0${numero}/03</title>
<style>${cssBase()}${estilosHistoria}</style>
</head>
<body>
<div class="slide slide--historia ${clase}" style="background-color: ${fondo}">
<div class="historia-contenido">
${cuerpo}
<footer class="historia-pie">
<span class="marca">@huesca.hoy</span>
<span class="paginacion">0${numero} / 03</span>
<span class="credito">${txt(meta.credito)}</span>
</footer>
</div>
</div>
</body>
</html>
`;
}

/** Extrae «26 nov» y «1 dic» del literal de general.fechas sin inventar datos. */
function fechasCortas(texto) {
  const coincidencia =
    /(\d{1,2}\s+\p{L}+)\s*–\s*(?:\p{L}+\s+)?(\d{1,2}\s+\p{L}+)\s+(\d{4})/u.exec(
      texto,
    );
  if (!coincidencia) {
    throw new Error(`No se pueden extraer las fechas de: ${texto}`);
  }
  return {
    inicio: coincidencia[1].toUpperCase(),
    fin: coincidencia[2].toUpperCase(),
    anio: coincidencia[3],
  };
}

function historiaCuentaAtras() {
  const { inicio, fin, anio } = fechasCortas(general.fechas);
  return documentoHistoria(
    1,
    "Cuenta atrás",
    `<header class="historia-cabecera">
<span class="estrellas">${estrellas()}</span>
<span class="etiqueta">Jornadas Gastronómicas</span>
</header>
<div class="historia-cuerpo">
<h1 class="historia-titulo">Cuenta atrás</h1>
<div class="historia-fecha">${txt(inicio)} – ${txt(fin)}<br>${anio}</div>
<div class="historia-fecha-literal">${txt(general.fechas)}</div>
<div class="historia-cifras">${txt(cifras())} · ${meta.dias} días</div>
<div class="historia-nota">${txt(general.coincidencia)}. ${txt(general.estrella)}</div>
</div>`,
    "oscura",
  );
}

function tarjetaTapa(item) {
  const propuestas = item.propuestas
    .map(
      (p) => `<div class="propuesta"><span class="nombre">${txt(p.nombre)}</span>` +
        `<span class="precio">${txt(precioDe(item, p))}</span></div>`,
    )
    .join("\n");
  return `<article class="tapa">
<span class="local-nombre">${txt(item.local)}</span>
<span class="direccion">${txt(item.direccion)}</span>
${propuestas}
</article>`;
}

function historiaTapas() {
  const tapas = porCategoria.tapas.items;
  const seleccion = tapas.filter((item) => item.propuestas.length === 1).slice(0, 3);
  if (seleccion.length !== 3) {
    throw new Error("La historia de tapas necesita tres locales con una propuesta");
  }
  const desde = txt(precioDe(tapas[0], tapas[0].propuestas[0]));
  return documentoHistoria(
    2,
    "Tapas desde 2,70 €",
    `<header class="historia-cabecera">
<span class="estrellas">${estrellas()}</span>
<span class="etiqueta">Locales · tapas</span>
</header>
<div class="historia-cuerpo">
<div class="eyebrow">${tapas.length} locales con tapas</div>
<h2 class="historia-titulo">Tapas desde <span class="precio-grande">${desde}</span></h2>
<div class="tarjetas-tapas">${seleccion.map(tarjetaTapa).join("\n")}</div>
<div class="historia-nota">${txt(general.reservasAlergias)}</div>
</div>`,
  );
}

function historiaGuarda() {
  const tapas = porCategoria.tapas.items;
  const menus = porCategoria.menus.items;
  const gala = porCategoria.gala.items;
  const desdeTapas = txt(precioDe(tapas[0], tapas[0].propuestas[0]));
  const desdeMenus = txt(precioDe(menus[0], menus[0].propuestas[0]));
  const hastaGala = txt(
    gala[gala.length - 1].propuestas[gala[gala.length - 1].propuestas.length - 1].precio,
  );
  return documentoHistoria(
    3,
    "Guarda esta guía",
    `<header class="historia-cabecera">
<span class="estrellas">${estrellas()}</span>
<span class="etiqueta">Huesca capital · 2026</span>
</header>
<div class="historia-cuerpo">
<div class="sello">${estrellaSvg(PALETA.dorado, 28)} GUARDA + COMPARTE</div>
<h2 class="cta">Guarda esta guía</h2>
<div class="historia-cifras">${txt(cifras())} · ${meta.dias} días</div>
<div class="historia-nota">Tapas desde ${desdeTapas} · menús desde ${desdeMenus} · gala hasta ${hastaGala}</div>
<div class="historia-nota">${txt(general.fechas)} · ${txt(general.webOficial)}</div>
<div class="historia-nota">${txt(general.reservasAlergias)}</div>
</div>`,
    "oscura",
  );
}

/* ------------------------------------------------------------------ */

const estilosGuia = `
@page { size: A4; }
body {
  background: var(--color-white);
  color: var(--color-ink);
  font-size: 11px;
  line-height: 1.35;
}
p, li, .cuerpo { font-size: 11px; margin: 0; }
.small, .direccion, .credito { font-size: 9px; }
.precio, .precio-local { font-size: 10px; }
h1, .display { font-size: 26px; line-height: 1.08; }
h2 { font-size: 16px; line-height: 1.12; }
h3 { font-size: 12px; line-height: 1.15; }
.eyebrow { font-size: 9px; }
.guia { width: 100%; margin: 0 auto; }
.portada-guia {
  border-bottom: 3px solid var(--color-green-deep);
  padding-bottom: 10px;
  margin-bottom: 12px;
}
.portada-guia .marca {
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-green-deep);
}
.portada-guia h1 { margin: 4px 0 6px; }
.portada-guia .fechas { font-weight: 700; font-size: 12px; }
.portada-guia .cifras { font-weight: 700; }
.portada-guia .credito { margin-top: 6px; overflow-wrap: anywhere; }
.datos-generales {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  padding: 7px 9px;
  border-radius: 4px;
  background: var(--color-pale);
  margin-bottom: 12px;
}
.seccion { margin: 0 0 13px; break-inside: auto; }
.seccion h2 {
  color: var(--color-green-deep);
  border-left: 5px solid var(--color-green);
  padding-left: 8px;
  margin: 0 0 7px;
  break-after: avoid;
}
.local {
  break-inside: avoid;
  margin: 0 0 6px;
  padding: 5px 9px;
  border-radius: 4px;
  background: var(--color-pale);
}
.local-cabecera {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 10px;
}
.local-cabecera h3 { margin: 0; }
.precio-local {
  margin-left: auto;
  font-weight: 700;
  color: var(--color-green-deep);
}
table.propuestas { width: 100%; border-collapse: collapse; table-layout: fixed; }
table.propuestas td { padding: 1px 0; vertical-align: top; overflow-wrap: anywhere; }
table.propuestas td.precio {
  width: 32%;
  text-align: right;
  font-weight: 700;
  color: var(--color-green-deep);
}
.seccion-noche .apertura { font-weight: 700; }
.pasos-guias { margin: 0; padding-left: 18px; }
.pasos-guias li { margin-bottom: 2px; }
.pie-guia {
  border-top: 2px solid var(--color-green);
  margin-top: 12px;
  padding-top: 7px;
  break-inside: avoid;
}
.pie-guia .credito { overflow-wrap: anywhere; }
`;

function seccionCategoria(categoria) {
  const locales = categoria.items
    .map((item) => {
      const propuestas = item.propuestas
        .map(
          (p) => `<tr><td class="nombre">${txt(p.nombre)}</td>` +
            `<td class="precio">${txt(precioDe(item, p))}</td></tr>`,
        )
        .join("\n");
      return `<article class="local">
<div class="local-cabecera">
<h3>${txt(item.local)}</h3>
<span class="direccion">${txt(item.direccion)}</span>
${item.precio ? `<span class="precio-local">${txt(item.precio)}</span>` : ""}
</div>
<table class="propuestas"><tbody>${propuestas}</tbody></table>
</article>`;
    })
    .join("\n");
  return `<section class="seccion">
<h2>${txt(categoria.titulo)}</h2>
${locales}
</section>`;
}

function seccionNoche() {
  const locales = noche.locales
    .map((item) => {
      const propuestas = item.propuestas
        .map(
          (p) => `<tr><td class="nombre">${txt(p.nombre)}</td>` +
            `<td class="precio">${txt(precioDe(item, p))}</td></tr>`,
        )
        .join("\n");
      return `<article class="local">
<div class="local-cabecera">
<h3>${txt(item.local)}</h3>
<span class="direccion">${txt(item.direccion)}</span>
${item.precio ? `<span class="precio-local">${txt(item.precio)}</span>` : ""}
</div>
<table class="propuestas"><tbody>${propuestas}</tbody></table>
</article>`;
    })
    .join("\n");
  const aperturas = noche.aperturas
    .map(
      (a) => `<div class="apertura">${txt(a.local)} · ${txt(a.fechas)}` +
        `${a.direccion ? ` · ${txt(a.direccion)}` : ""}</div>`,
    )
    .join("\n");
  return `<section class="seccion seccion-noche">
<h2>LA NOCHE</h2>
${locales}
${aperturas}
</section>`;
}

function seccionItinerario() {
  const pasos = itinerario.pasos
    .map((paso) => `<li><strong>${txt(paso.local)}</strong> — ${txt(paso.direccion)} — ${txt(paso.propuesta)}</li>`)
    .join("\n");
  return `<section class="seccion">
<h2>${txt(itinerario.etiqueta.toUpperCase())}</h2>
<ol class="pasos-guias">${pasos}</ol>
<p class="credito">${txt(itinerario.nota)}</p>
</section>`;
}

function documentoGuia() {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Guía imprimible — Jornadas Gastronómicas de Huesca</title>
<style>${cssBase()}${estilosGuia}</style>
</head>
<body>
<main class="guia">
<header class="portada-guia">
<div class="marca">@huesca.hoy · guía para guardar</div>
<h1>Jornadas Gastronómicas de Huesca</h1>
<p class="fechas">${txt(general.fechas)}</p>
<p class="cifras">${txt(cifras())} · ${meta.dias} días</p>
<p class="credito">${txt(meta.credito)}</p>
</header>
<div class="datos-generales">
<span>${txt(general.ciudad)}</span>
<span>${txt(general.coincidencia)}</span>
<span>${txt(general.estrella)}</span>
<span>${txt(general.reservasAlergias)}</span>
<span>${txt(general.webOficial)}</span>
</div>
${categorias.map(seccionCategoria).join("\n")}
${seccionNoche()}
${seccionItinerario()}
<footer class="pie-guia">
<p class="credito">${txt(meta.credito)}</p>
<p class="credito">${txt(itinerario.nota)}</p>
</footer>
</main>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */

const historias = [historiaCuentaAtras(), historiaTapas(), historiaGuarda()];
if (historias.length !== 3) {
  throw new Error(`Deben ser 3 historias, hay ${historias.length}`);
}

console.log("Renderizando 3 historias 1080×1920 en output/stories ...");
for (let i = 0; i < historias.length; i += 1) {
  const nombre = `story-0${i + 1}.png`;
  const ruta = join(raiz, "output", "stories", nombre);
  await htmlAPng(historias[i], ruta, TAMANO_HISTORIA);
  console.log(`  OK  ${nombre}`);
}

console.log("Renderizando output/guia.pdf (A4) ...");
await htmlAPdf(documentoGuia(), join(raiz, "output", "guia.pdf"));
console.log("  OK  guia.pdf");
console.log("Extras completos: 3 historias + guía imprimible.");
