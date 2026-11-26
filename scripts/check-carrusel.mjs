/**
 * Comprobaciones del carrusel editorial de las Jornadas.
 * Se ejecuta con: node scripts/check-carrusel.mjs
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";
import { TAMANO_CAROUSEL } from "./jornadas-render-lib.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const carpeta = join(raiz, "output", "carrusel");
const total = 11;
const fallos = [];

function comprobar(nombre, fn) {
  try {
    fn();
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    fallos.push(`${nombre}: ${error.message}`);
    console.log(`  FAIL ${nombre}: ${error.message}`);
  }
}

async function comprobarAsync(nombre, fn) {
  try {
    await fn();
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    fallos.push(`${nombre}: ${error.message}`);
    console.log(`  FAIL ${nombre}: ${error.message}`);
  }
}

const nombreDoc = (n) => `slide-${String(n).padStart(2, "0")}`;
const rutas = Array.from({ length: total }, (_, i) => {
  const base = join(carpeta, nombreDoc(i + 1));
  return { html: `${base}.html`, png: `${base}.png` };
});

console.log(`Comprobando ${total} diapositivas en output/carrusel ...`);

for (let i = 0; i < total; i += 1) {
  const { html, png } = rutas[i];
  comprobar(`${nombreDoc(i + 1)}.html existe`, () => {
    assert.ok(existsSync(html), `no existe ${html}`);
  });
  comprobar(`${nombreDoc(i + 1)}.png existe`, () => {
    assert.ok(existsSync(png), `no existe ${png}`);
  });
}

for (let i = 0; i < total; i += 1) {
  const { html } = rutas[i];
  if (!existsSync(html)) continue;
  comprobar(`${nombreDoc(i + 1)}.html contiene <div class="slide"`, () => {
    const texto = readFileSync(html, "utf8");
    assert.ok(
      texto.includes('<div class="slide"'),
      'no contiene <div class="slide"',
    );
  });
}

const metadatos = new Map();
for (let i = 0; i < total; i += 1) {
  const { png } = rutas[i];
  if (!existsSync(png)) continue;
  await comprobarAsync(`${nombreDoc(i + 1)}.png mide 1080×1350`, async () => {
    const imagen = await sharp(png).metadata();
    metadatos.set(png, imagen);
    assert.equal(imagen.width, TAMANO_CAROUSEL.width, `ancho ${imagen.width}`);
    assert.equal(imagen.height, TAMANO_CAROUSEL.height, `alto ${imagen.height}`);
  });
}

/** Texto que quede fuera del área segura o recortado por un contenedor. */
function medirDesbordes() {
  const slide = document.querySelector(".slide");
  if (!slide) return { sinSlide: true, recortados: [], fuera: [] };
  const recortados = [];
  const fuera = [];
  const tolerancia = 1;

  for (const el of slide.querySelectorAll("*")) {
    if (el.scrollWidth > el.clientWidth + tolerancia && el.clientWidth > 0) {
      recortados.push(
        `${el.tagName.toLowerCase()}.${el.className || "(sin clase)"}: ` +
          `scrollWidth=${el.scrollWidth} clientWidth=${el.clientWidth}`,
      );
    }
    const tieneTextoPropio = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0,
    );
    if (!tieneTextoPropio) continue;
    const rect = el.getBoundingClientRect();
    const margen = 40;
    if (
      rect.left < margen - tolerancia ||
      rect.right > window.innerWidth - margen + tolerancia ||
      rect.top < margen - tolerancia ||
      rect.bottom > window.innerHeight - margen + tolerancia
    ) {
      fuera.push(
        `${el.tagName.toLowerCase()}.${el.className || "(sin clase)"}: ` +
          `(${Math.round(rect.left)}, ${Math.round(rect.top)})–` +
          `(${Math.round(rect.right)}, ${Math.round(rect.bottom)})`,
      );
    }
  }
  return { sinSlide: false, recortados, fuera };
}

const executablePath = process.env.JORNADAS_CHROMIUM_PATH || undefined;
let navegador;
try {
  navegador = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ["--no-sandbox"],
  });

  for (let i = 0; i < total; i += 1) {
    const { html } = rutas[i];
    if (!existsSync(html)) continue;
    await comprobarAsync(`${nombreDoc(i + 1)}.html sin desbordes`, async () => {
      const pagina = await navegador.newPage({
        viewport: TAMANO_CAROUSEL,
        deviceScaleFactor: 1,
      });
      try {
        await pagina.goto(pathToFileURL(html).href, { waitUntil: "load" });
        await pagina.evaluate(async () => {
          await document.fonts.ready;
        });
        const resultado = await pagina.evaluate(medirDesbordes);
        assert.ok(!resultado.sinSlide, "no hay .slide en el DOM");
        assert.deepEqual(resultado.recortados, [], "texto recortado");
        assert.deepEqual(resultado.fuera, [], "texto fuera del área segura");
      } finally {
        await pagina.close();
      }
    });
  }
} catch (error) {
  fallos.push(`Chromium: ${error.message}`);
  console.log(`  FAIL Chromium: ${error.message}`);
} finally {
  await navegador?.close();
}

if (fallos.length > 0) {
  const paresPresentes = rutas.filter(
    ({ html, png }) => existsSync(html) && existsSync(png),
  ).length;
  console.error(`\n${fallos.length} comprobación(es) fallida(s).`);
  console.error(`Pares HTML/PNG presentes: ${paresPresentes}/${total}.`);
  process.exit(1);
}

console.log("\n11/11 diapositivas correctas (HTML + PNG 1080×1350 sin desbordes).");
