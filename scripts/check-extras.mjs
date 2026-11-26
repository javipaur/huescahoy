/**
 * Comprobaciones de aceptación de las historias y la guía imprimible.
 * Uso: node scripts/check-extras.mjs
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";
import { TAMANO_HISTORIA } from "./jornadas-render-lib.mjs";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const NBSP = String.fromCharCode(160);
const conNbsp = (texto) => String(texto).replace(/\s+€/g, `${NBSP}€`);

const historias = [1, 2, 3].map((n) => {
  const base = join(raiz, "output", "stories", `story-0${n}`);
  return { png: `${base}.png`, html: `${base}.html` };
});
const guiaPdf = join(raiz, "output", "guia.pdf");
const guiaHtml = join(raiz, "output", "guia.html");
const datos = JSON.parse(readFileSync(join(raiz, "data", "jornadas.json"), "utf8"));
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

console.log("Comprobando 3 historias 1080×1920 y output/guia.pdf ...");

for (const { png } of historias) {
  comprobar(`${basename(png)} existe`, () => {
    assert.ok(existsSync(png), `no existe ${png}`);
  });
}

for (const { png } of historias) {
  if (!existsSync(png)) continue;
  await comprobarAsync(`${basename(png)} mide 1080×1920`, async () => {
    const imagen = await sharp(png).metadata();
    assert.equal(imagen.width, TAMANO_HISTORIA.width, `ancho ${imagen.width}`);
    assert.equal(imagen.height, TAMANO_HISTORIA.height, `alto ${imagen.height}`);
  });
}

comprobar("guia.pdf existe", () => {
  assert.ok(existsSync(guiaPdf), `no existe ${guiaPdf}`);
});
if (existsSync(guiaPdf)) {
  comprobar("guia.pdf pesa más de 20 KB", () => {
    const bytes = statSync(guiaPdf).size;
    assert.ok(bytes > 20 * 1024, `${bytes} bytes no superan 20 KB`);
  });
}

for (const { html } of historias) {
  comprobar(`${basename(html)} con base y fuentes locales`, () => {
    assert.ok(existsSync(html), `no existe ${html}`);
    const texto = readFileSync(html, "utf8");
    assert.match(texto, /<div class="[^"]*\bslide\b[^"]*"/, "falta .slide");
    assert.ok(texto.includes("<base href="), "falta <base> de fuentes");
    assert.ok(texto.includes("assets/fonts/DM-Sans-Variable.woff2"), "falta DM Sans local");
    assert.ok(texto.includes("assets/fonts/DM-Serif-Display-Regular.woff2"), "falta DM Serif local");
  });
}

comprobar("guia.html con base y fuentes locales", () => {
  assert.ok(existsSync(guiaHtml), `no existe ${guiaHtml}`);
  const texto = readFileSync(guiaHtml, "utf8");
  assert.ok(texto.includes("<base href="), "falta <base> de fuentes");
  assert.ok(texto.includes("assets/fonts/DM-Sans-Variable.woff2"), "falta DM Sans local");
  assert.ok(texto.includes("assets/fonts/DM-Serif-Display-Regular.woff2"), "falta DM Serif local");
});

const [historia01, historia02, historia03] = historias;
if (existsSync(historia01.html)) {
  comprobar("historia 01: fechas y 38 propuestas", () => {
    const texto = readFileSync(historia01.html, "utf8");
    assert.ok(texto.includes(datos.general.fechas), "faltan las fechas literales");
    assert.ok(texto.includes("38 propuestas"), "falta la cifra literal");
  });
}
if (existsSync(historia02.html)) {
  comprobar("historia 02: precio de tapas con € pegado", () => {
    const texto = readFileSync(historia02.html, "utf8");
    assert.ok(texto.includes(conNbsp(datos.categorias[0].items[0].precio)), "falta 2,70 € con NBSP");
    assert.ok(!texto.includes(" €"), "hay un espacio normal antes de €");
  });
}
if (existsSync(historia03.html)) {
  comprobar("historia 03: CTA y crédito exacto", () => {
    const texto = readFileSync(historia03.html, "utf8");
    assert.ok(texto.includes("Guarda esta guía"), "falta el CTA");
    assert.ok(texto.includes(datos.meta.credito), "falta el crédito exacto");
  });
}

if (existsSync(guiaHtml)) {
  comprobar("guia.html: crédito, cifras y categorías", () => {
    const texto = readFileSync(guiaHtml, "utf8");
    assert.ok(texto.includes(datos.meta.credito), "falta el crédito exacto");
    assert.ok(texto.includes("38 propuestas"), "falta la cifra literal");
    assert.ok(texto.includes("por confirmar"), "falta Corralaza por confirmar");
    for (const categoria of datos.categorias) {
      assert.ok(texto.includes(conNbsp(categoria.titulo)), `falta ${categoria.titulo}`);
    }
  });

  comprobar("guia.html: todos los precios del JSON", () => {
    const texto = readFileSync(guiaHtml, "utf8");
    const precios = new Set();
    for (const categoria of datos.categorias) {
      for (const item of categoria.items) {
        if (item.precio) precios.add(item.precio);
        for (const propuesta of item.propuestas) {
          if (propuesta.precio) precios.add(propuesta.precio);
        }
      }
    }
    for (const item of datos.noche.locales) {
      if (item.precio) precios.add(item.precio);
      for (const propuesta of item.propuestas) {
        if (propuesta.precio) precios.add(propuesta.precio);
      }
    }
    for (const precio of precios) {
      assert.ok(texto.includes(conNbsp(precio)), `falta el precio ${precio}`);
    }
    assert.ok(!texto.includes(" €"), "hay un espacio normal antes de €");
  });
}

/** Texto recortado o fuera de la zona segura en las historias. */
function medirDesbordes() {
  const slide = document.querySelector(".slide");
  if (!slide) return { sinSlide: true, recortados: [], fuera: [] };
  const recortados = [];
  const fuera = [];
  const margen = 40;
  const tolerancia = 1;

  for (const el of slide.querySelectorAll("*")) {
    if (el.scrollWidth > el.clientWidth + tolerancia && el.clientWidth > 0) {
      recortados.push(`${el.tagName.toLowerCase()}.${el.className || "(sin clase)"}`);
    }
    const propio = Array.from(el.childNodes).some(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0,
    );
    if (!propio) continue;
    const rect = el.getBoundingClientRect();
    if (
      rect.left < margen - tolerancia ||
      rect.right > window.innerWidth - margen + tolerancia ||
      rect.top < margen - tolerancia ||
      rect.bottom > window.innerHeight - margen + tolerancia
    ) {
      fuera.push(`${el.tagName.toLowerCase()}.${el.className || "(sin clase)"}`);
    }
  }
  return { sinSlide: false, recortados, fuera };
}

const presentes = historias.filter(({ html }) => existsSync(html));
if (presentes.length > 0) {
  const executablePath = process.env.JORNADAS_CHROMIUM_PATH || undefined;
  let navegador;
  try {
    navegador = await chromium.launch({
      headless: true,
      ...(executablePath ? { executablePath } : {}),
      args: ["--no-sandbox"],
    });
    for (const { html } of presentes) {
      await comprobarAsync(`${basename(html)} sin desbordes`, async () => {
        const pagina = await navegador.newPage({
          viewport: TAMANO_HISTORIA,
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
          assert.deepEqual(resultado.fuera, [], "texto fuera de la zona segura");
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
}

if (fallos.length > 0) {
  console.error(`\n${fallos.length} comprobación(es) fallida(s).`);
  console.error(
    `PNG presentes: ${historias.filter(({ png }) => existsSync(png)).length}/3 · ` +
      `guia.pdf: ${existsSync(guiaPdf) ? "presente" : "ausente"}.`,
  );
  process.exit(1);
}

console.log("\n3/3 historias 1080×1920 y guia.pdf >20 KB correctos.");
