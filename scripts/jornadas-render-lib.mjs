/**
 * Librería compartida del pack editorial de las Jornadas Gastronómicas.
 *
 * Fuentes 100 % locales, paleta cerrada y exportación HTML → PNG/PDF con
 * Playwright. Ninguna función consulta servicios externos durante el render.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RAIZ_OUTPUT = resolve(RAIZ, "output");

/** Paleta exacta aprobada por el usuario (sin burdeos). */
export const PALETA = Object.freeze({
  bosque: "#12281b",
  verde: "#16a34a",
  verdeProfundo: "#128341",
  dorado: "#a7e8c4",
  claro: "#ecf3ef",
  blanco: "#ffffff",
  gris: "#5d7266",
});

export const TAMANO_CAROUSEL = Object.freeze({ width: 1080, height: 1350 });
export const TAMANO_HISTORIA = Object.freeze({ width: 1080, height: 1920 });
export const TAMANO_REEL = Object.freeze({ width: 1080, height: 1920 });

/** Grano SVG en data-URI: textura sutil sin imágenes externas. */
const GRANO_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)' opacity='0.06'/%3E%3C/svg%3E";

/**
 * CSS embebido: dos @font-face locales, tokens de color, grano, cuadrícula
 * fina, estrella genérica y un mínimo de 28 px para todo texto de diapositiva.
 * Las rutas de fuente son relativas a la raíz de `output/`; las funciones de
 * exportación inyectan un <base> para que resuelvan desde cualquier carpeta.
 */
export function cssBase() {
  return `
@font-face {
  font-family: "DM Sans";
  src: url("assets/fonts/DM-Sans-Variable.woff2") format("woff2");
  font-weight: 400 700;
  font-style: normal;
  font-display: block;
}
@font-face {
  font-family: "DM Serif Display";
  src: url("assets/fonts/DM-Serif-Display-Regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: block;
}
:root {
  --color-ink: ${PALETA.bosque};
  --color-green: ${PALETA.verde};
  --color-green-deep: ${PALETA.verdeProfundo};
  --color-gold: ${PALETA.dorado};
  --color-pale: ${PALETA.claro};
  --color-white: ${PALETA.blanco};
  --color-muted: ${PALETA.gris};
  --color-grid: rgba(18, 40, 27, 0.06);
  --fuente-cuerpo: "DM Sans", Arial, sans-serif;
  --fuente-titulo: "DM Serif Display", Georgia, serif;
  --min-texto: 28px;
}
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body {
  font-family: var(--fuente-cuerpo);
  font-size: 32px;
  line-height: 1.32;
  color: var(--color-ink);
  background: var(--color-pale);
  -webkit-font-smoothing: antialiased;
}
.slide {
  position: relative;
  width: 100vw;
  height: 100vh;
  padding: 72px;
  overflow: hidden;
  background-color: var(--color-pale);
  background-image:
    linear-gradient(var(--color-grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--color-grid) 1px, transparent 1px),
    url("${GRANO_SVG}");
  background-size: 72px 72px, 72px 72px, 180px 180px;
  display: flex;
  flex-direction: column;
}
.slide--dark {
  color: var(--color-white);
  background-color: var(--color-ink);
  background-image:
    linear-gradient(rgba(167, 232, 196, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(167, 232, 196, 0.08) 1px, transparent 1px),
    url("${GRANO_SVG}");
}
.slide--green {
  color: var(--color-white);
  background-color: var(--color-green-deep);
}
h1, h2, h3, .display {
  font-family: var(--fuente-titulo);
  font-weight: 400;
  margin: 0;
}
h1, .display { font-size: 104px; line-height: 1.03; }
h2 { font-size: 68px; line-height: 1.08; }
h3 { font-size: 44px; line-height: 1.14; }
p, li, .cuerpo { font-size: 32px; margin: 0; }
.small, .direccion, .credito { font-size: 28px; }
.direccion { color: var(--color-muted); }
.slide--dark .direccion,
.slide--green .direccion { color: var(--color-gold); }
.eyebrow {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-green-deep);
}
.slide--dark .eyebrow,
.slide--green .eyebrow { color: var(--color-gold); }
.precio {
  font-size: 34px;
  font-weight: 700;
  white-space: nowrap;
  color: var(--color-green-deep);
}
.slide--dark .precio,
.slide--green .precio { color: var(--color-gold); }
.estrella { display: inline-block; vertical-align: middle; flex: none; }
.fila {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 24px;
}
.linea-puntos {
  flex: 1 1 auto;
  border-bottom: 2px dotted currentColor;
  opacity: 0.35;
}
`;
}

/** Escapa texto que se vaya a interpolar dentro de HTML. */
export function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Estrella propia y genérica: nunca el logotipo de ninguna guía. */
export function estrellaSvg(color = PALETA.dorado, tamano = 40) {
  const tamanoSeguro = Number(tamano) > 0 ? Number(tamano) : 40;
  const colorSeguro = escapeHtml(color || PALETA.dorado);
  return `<svg class="estrella" xmlns="http://www.w3.org/2000/svg" width="${tamanoSeguro}" height="${tamanoSeguro}" viewBox="0 0 24 24" role="img" aria-label="estrella"><path fill="${colorSeguro}" d="M12 1.6l2.94 6.6 7.16.62-5.42 4.76 1.62 7.02L12 16.9l-6.3 3.7 1.62-7.02L2 8.82l7.16-.62z"/></svg>`;
}

/**
 * Precio efectivo: el de la propuesta manda; si no lo tiene, el del local.
 * Los items Rugaca & Usuella, La Goyosa y Restaurante Mérida solo tienen
 * precio dentro de `propuestas`.
 */
export function precioDe(item, propuesta) {
  const valor = propuesta?.precio ?? item?.precio;
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error(
      `Falta precio para "${propuesta?.nombre || item?.local || "ítem"}"`,
    );
  }
  return valor;
}

function lanzarChromium() {
  const executablePath = process.env.JORNADAS_CHROMIUM_PATH || undefined;
  return chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ["--no-sandbox"],
  });
}

/** Ejecuta `fn` con un Chromium compartido y lo cierra siempre. */
export async function conNavegador(fn) {
  const navegador = await lanzarChromium();
  try {
    return await fn(navegador);
  } finally {
    await navegador.close();
  }
}

function normalizarTamano(tamano) {
  const width = Number(tamano?.width ?? tamano?.ancho ?? TAMANO_CAROUSEL.width);
  const height = Number(tamano?.height ?? tamano?.alto ?? TAMANO_CAROUSEL.height);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error(`Tamaño de imagen inválido: ${width}×${height}`);
  }
  return { width, height };
}

/**
 * Guarda el HTML fuente al lado del artefacto e inyecta <base> apuntando a la
 * raíz de output/ para que las URL relativas de las fuentes locales resuelvan.
 */
function escribirHtmlSidecar(html, ruta) {
  const destino = resolve(ruta);
  const htmlPath = destino.replace(/\.[^.\\/]+$/, "") + ".html";
  const relativo = relative(dirname(htmlPath), RAIZ_OUTPUT).split(sep).join("/");
  const baseHref = relativo ? `${relativo}/` : "./";
  const texto = String(html ?? "");
  const etiquetaBase = `<base href="${escapeHtml(baseHref)}">`;

  let conBase;
  if (/<base\b/i.test(texto)) {
    conBase = texto;
  } else {
    const cabeza = texto.match(/<head\b[^>]*>/i);
    if (cabeza) {
      conBase = texto.replace(cabeza[0], `${cabeza[0]}${etiquetaBase}`);
    } else if (/<html\b/i.test(texto)) {
      conBase = texto.replace(/(<html\b[^>]*>)/i, `$1<head>${etiquetaBase}</head>`);
    } else {
      conBase = `${etiquetaBase}\n${texto}`;
    }
  }

  mkdirSync(dirname(htmlPath), { recursive: true });
  writeFileSync(htmlPath, conBase, "utf8");
  return htmlPath;
}

async function abrirPagina(navegador, htmlPath, contexto) {
  const pagina = await navegador.newPage({ ...contexto });
  await pagina.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
  await pagina.evaluate(async () => {
    await document.fonts.ready;
  });
  return pagina;
}

/**
 * Exporta HTML a PNG exacto. deviceScaleFactor: 1 clava las dimensiones.
 * Devuelve la ruta absoluta del PNG generado.
 */
export async function htmlAPng(html, ruta, tamano = TAMANO_CAROUSEL) {
  const { width, height } = normalizarTamano(tamano);
  const htmlPath = escribirHtmlSidecar(html, ruta);
  const destino = resolve(ruta);

  return conNavegador(async (navegador) => {
    const pagina = await abrirPagina(navegador, htmlPath, {
      viewport: { width, height },
      deviceScaleFactor: 1,
    });
    await pagina.screenshot({ path: destino, type: "png" });
    return destino;
  });
}

/** Exporta un HTML de impresión A4 a PDF con fondos y fuentes locales. */
export async function htmlAPdf(html, ruta) {
  const htmlPath = escribirHtmlSidecar(html, ruta);
  const destino = resolve(ruta);

  return conNavegador(async (navegador) => {
    const pagina = await abrirPagina(navegador, htmlPath, {
      viewport: { width: 1240, height: 1754 },
      deviceScaleFactor: 1,
    });
    await pagina.pdf({
      path: destino,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: false,
      margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
    });
    return destino;
  });
}
