/**
 * Comprobaciones de la librería de render del pack editorial de las Jornadas.
 * Se ejecuta con: node scripts/check-render-lib.mjs
 */
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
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

console.log("Comprobando scripts/jornadas-render-lib.mjs ...");

let lib;
try {
  lib = await import("./jornadas-render-lib.mjs");
  console.log("  OK  la librería se importa");
} catch (error) {
  fallos.push(`importación de la librería: ${error.message}`);
  console.log(`  FAIL importación de la librería: ${error.message}`);
  console.error(`\n${fallos.length} comprobación(es) fallida(s).`);
  process.exit(1);
}

const {
  PALETA,
  TAMANO_CAROUSEL,
  TAMANO_HISTORIA,
  TAMANO_REEL,
  cssBase,
  escapeHtml,
  estrellaSvg,
  precioDe,
  conNavegador,
  htmlAPng,
  htmlAPdf,
} = lib;

for (const nombre of [
  "PALETA",
  "TAMANO_CAROUSEL",
  "TAMANO_HISTORIA",
  "TAMANO_REEL",
  "cssBase",
  "escapeHtml",
  "estrellaSvg",
  "precioDe",
  "conNavegador",
  "htmlAPng",
  "htmlAPdf",
]) {
  comprobar(`exporta ${nombre}`, () => {
    assert.notEqual(lib[nombre], undefined, `falta el export ${nombre}`);
  });
}

for (const [nombre, ruta] of [
  ["DM Sans variable", "output/assets/fonts/DM-Sans-Variable.woff2"],
  ["DM Serif Display", "output/assets/fonts/DM-Serif-Display-Regular.woff2"],
]) {
  comprobar(`WOFF2 de ${nombre} existe y supera 10 KB`, () => {
    const absoluta = join(raiz, ruta);
    assert.ok(existsSync(absoluta), `no existe ${ruta}`);
    assert.ok(statSync(absoluta).size > 10 * 1024, `${ruta} pesa <= 10 KB`);
  });
}

comprobar("cssBase() no referencia Google Fonts", () => {
  const css = cssBase();
  assert.equal(typeof css, "string", "cssBase() debe devolver una cadena");
  assert.ok(!css.includes("fonts.googleapis"), "contiene fonts.googleapis");
  assert.ok(!css.includes("fonts.gstatic"), "contiene fonts.gstatic");
  assert.ok(css.includes("@font-face"), "no declara @font-face local");
  assert.ok(css.includes("DM-Sans-Variable.woff2"), "no usa el WOFF2 local de DM Sans");
  assert.ok(css.includes("DM-Serif-Display-Regular.woff2"), "no usa el WOFF2 local de DM Serif Display");
  assert.ok(css.includes("font-weight: 400 700"), "DM Sans no cubre 400–700");
});

comprobar("cssBase() usa la paleta exacta y texto mínimo de 28 px", () => {
  const css = cssBase();
  for (const hex of [
    "#12281b",
    "#16a34a",
    "#128341",
    "#a7e8c4",
    "#ecf3ef",
    "#ffffff",
    "#5d7266",
  ]) {
    assert.ok(css.toLowerCase().includes(hex), `falta ${hex}`);
  }
  assert.ok(css.includes("28px"), "no fija el mínimo de 28 px");
});

comprobar("PALETA contiene los siete tokens exactos", () => {
  for (const hex of [
    "#12281b",
    "#16a34a",
    "#128341",
    "#a7e8c4",
    "#ecf3ef",
    "#ffffff",
    "#5d7266",
  ]) {
    assert.ok(Object.values(PALETA).includes(hex), `falta ${hex} en PALETA`);
  }
});

for (const [nombre, tamano, alto] of [
  ["TAMANO_CAROUSEL", TAMANO_CAROUSEL, 1350],
  ["TAMANO_HISTORIA", TAMANO_HISTORIA, 1920],
  ["TAMANO_REEL", TAMANO_REEL, 1920],
]) {
  comprobar(`${nombre} es 1080×${alto}`, () => {
    assert.equal(tamano?.width, 1080);
    assert.equal(tamano?.height, alto);
  });
}

comprobar("escapeHtml('<b>&') devuelve &lt;b&gt;&amp;", () => {
  assert.equal(escapeHtml("<b>&"), "&lt;b&gt;&amp;");
});

comprobar("escapeHtml() escapa comillas", () => {
  assert.equal(escapeHtml('a"b\'c'), "a&quot;b&#39;c");
});

comprobar("estrellaSvg() dibuja una estrella genérica en SVG", () => {
  const svg = estrellaSvg("#a7e8c4", 48);
  assert.ok(svg.startsWith("<svg"), "no empieza por <svg");
  assert.ok(svg.includes("#a7e8c4"), "no aplica el color pedido");
  assert.ok(svg.includes("48"), "no aplica el tamaño pedido");
});

comprobar("precioDe() usa item.precio cuando la propuesta no tiene", () => {
  assert.equal(precioDe({ precio: "5 €" }, { nombre: "x" }), "5 €");
});

comprobar("precioDe() prefiere propuesta.precio sobre item.precio", () => {
  assert.equal(
    precioDe({ precio: "5 €" }, { nombre: "x", precio: "11 €" }),
    "11 €",
  );
});

comprobar("precioDe() lee propuesta.precio si el item no tiene precio", () => {
  assert.equal(
    precioDe({ local: "Rugaca & Usuella" }, { nombre: "Cazuela", precio: "16 €" }),
    "16 €",
  );
});

comprobar("precioDe() lanza si no hay precio en ningún nivel", () => {
  assert.throws(() => precioDe({ local: "Corralaza" }, { nombre: "x" }));
});

if (fallos.length > 0) {
  console.error(`\n${fallos.length} comprobación(es) fallida(s).`);
  process.exit(1);
}

console.log("\nTodas las comprobaciones de la librería de render han pasado.");
