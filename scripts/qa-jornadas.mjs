#!/usr/bin/env node
/**
 * QA final del pack editorial de las Jornadas Gastronómicas de Huesca.
 * Uso: node scripts/qa-jornadas.mjs
 *
 * Contrasta los artefactos con los literales transcritos del brief en
 * .superpowers/sdd/2026-11-26-pack-editorial-jornadas/task-1-data.md,
 * no sólo con data/jornadas.json (que es el fichero bajo prueba).
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { chromium } from "playwright";

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ruta = (...partes) => join(raiz, ...partes);
/**
 * U+00A0 -> espacio (ruling «€ pegado») y entidades HTML -> caracteres,
 * porque el carrusel escapea las & de «El Punto & Vidocq» y «Rugaca & Usuella».
 */
const norm = (valor) =>
  String(valor)
    .replace(/\u00a0/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

const CREDITO =
  "Fuente: jornadas.hosteleriahuesca.com · Organiza: Asociación Provincial de Hostelería y Turismo de Huesca · Patrocina: DOP Somontano";

/** Literales del brief (task-1-data.md), transcritos a mano a propósito. */
const LITERALES = [
  ["La Vermouterie", "Duquesa Villahermosa, 8", [["Cucurucho de foie", "2,70 €"]]],
  ["Café Bar Roma", "C/ Caspe, 3", [["Gamba con bechamel", "2,80 €"]]],
  ["BRRRUTAL · Qué barbaridad", "C/ San José de Calasanz, 3", [
    ["Niguiri pasiego", "3,50 € cada una"],
    ["Foie trufado", "3,50 € cada una"],
    ["Guardia Civil", "3,50 € cada una"],
  ]],
  ["Tabula Rasa Gastrobar", "Pza. Unidad Nacional, 11", [
    ["Un Ruso por Mallorca", "5 € cada una"],
    ["Canelón crujiente de bacalao", "5 € cada una"],
  ]],
  ["Duquesa", "C/ Villahermosa, 6", [["Duquesa se viste de gala (con cóctel)", "6 €"]]],
  ["Restaurante Antillón", "C/ Canal de Berdún, 3", [["Ravioli de gambas", "7 €"]]],
  ["Bar Restaurante La Catedral", "Pza. de la Catedral", [["Flor de Graus", "4 €"]]],
  ["Café Oscense", "Coso Bajo, 3", [["Tapa Oscense", "4,50 €"]]],
  ["El Punto & Vidocq", "C/ Teruel, 37", [
    ["Ternasco nipón by Punto (sin bebida)", "5 € cada una"],
    ["Ratatouille by Vidocq (sin bebida)", "5 € cada una"],
  ]],
  ["Revolution Track", "Pza. Luis López Allué, 6", [["Pan Bao que pasó por Huesca (con cava)", "7,50 €"]]],
  ["Hotel Pedro I de Aragón", "C/ del Parque, 34", [["Carpaccio de gamba roja alistada", "9 €"]]],
  ["BARRRBARO · Sacia tu hambre", "C/ Pedro I de Aragón, 2", [["Chiretas con soja y miel", "9 €"]]],
  ["Rugaca & Usuella", "Porches de Galicia, 1", [
    ["Cazuela de oreja kimchee (con vino)", "11 €"],
    ["Cazuela de ciervo (con vino)", "16 €"],
  ]],
  ["Café del Arte", "C/ del Parque, 3", [["Coca de longaniza de Graus", "15 €"]]],
  ["Bar La Fábrica", "Av. Menéndez Pidal, 4", [["Hamburguesa de chuletón Pirineo", "16 €"]]],
  ["Corralaza", "Pza. Alfonso el Batallador, 1", [["Blue Stilton · Quinta das Carvalhas", "por confirmar"]]],
  ["La Goyosa", "C/ San Lorenzo, 4", [
    ["Cremoso de romero y miel", "7,50 €"],
    ["Caracoles a la antigua", "19 €"],
    ["Royal de cuello de cordero con chilindrón", "24 €"],
  ]],
  ["La Granja Anita", "Pza. de Navarra, 5", [["Chocolate con churros", "5,40 €"]]],
  ["La Vicaría", "C/ San Orencio, 9", [["Huevos rotos trufados con ibérico y foie", "19 €"]]],
  ["Tomate Jamón", "C/ Padre Huesca, 20", [["Nuestros platos (a elegir)", "menú 27 €"]]],
  ["Restaurante Mérida", "Pza. de Lérida, 2", [["Menú Autumnus", "19 € (lun–vie), 25 € (sáb–dom)"]]],
  ["La Abadía de los Templarios", "C/ Espinosa de los Monteros, 1", [["Menú aragonés (con bebida)", "24,90 €"]]],
  ["Bar Restaurante La Catedral", "Pza. de la Catedral", [["Menú de La Catedral (por persona)", "25 €"]]],
  ["Tomate Jamón", "C/ Padre Huesca, 20", [["Menú con sus platos", "27 €"]]],
  ["El Origen", "Pza. de la Justicia, 4", [["Producto aragonés (con bebida, sin café)", "34 €"]]],
  ["Restaurante Martín Viejo", "Av. de los Pirineos, 15", [["Menú Gala Estrellas (con bebida)", "50 €"]]],
  ["Taberna Fosko", "Coso Alto, 19", [["Fosko y las estrellas (sin bebida)", "60 €"]]],
  ["Fendo", "C/ Heredia, 14", [["Descubrir Huesca, degustación", "65 €"]]],
  ["Gastro Perú Fusión", "C/ Artiga, 9", [["Menú Olluko, para dos (sin bebida)", "67 €"]]],
  ["Lillas Pastia", "C/ del Parque, 3", [["Menú Carmen, 8 pases (sin bebida)", "85 €"]]],
  ["Calabria Club", "C/ Espinosa de los Monteros, 3", [
    ["Macaronesian Gin", "8 €"],
    ["Moscow Mule", "9 €"],
  ]],
  ["Revolution Track", "Pza. Luis López Allué, 6", [["Mojito Estrella", "10 €"]]],
];

const REEL_LITERAL = [
  "«29 sitios. 38 platos. Tapas desde 2,70 €.»",
  "tapas, menús desde 19 €, gala hasta 85 € y fechas.",
  "«GUARDA ESTA GUÍA 📌 y etiqueta con quién vas»",
];
const sinComillas = (texto) => texto.replace(/^«/, "").replace(/»$/, "");

const GENERALES_BRIEF = [
  "Huesca capital",
  "jue 26 nov – mar 1 dic 2026",
  "Coincide con la gala de la Guía Michelin",
  "29 locales",
  "38 propuestas",
  "Estrella LED en la puerta de cada local participante.",
  "Reservas las gestiona cada local; alergias: preguntar allí antes de pedir.",
  CREDITO,
  "https://jornadas.hosteleriahuesca.com",
  "del jue 26 al mar 1 (excepto dom 29)",
  "Travesía Mozárabes, 6",
  "sáb 28 y lun 30",
  ...REEL_LITERAL,
];

const GENERALES_CARRUSEL = [
  ...GENERALES_BRIEF.filter((texto) => {
    const plano = sinComillas(texto);
    return !plano.startsWith("29 sitios.") &&
      !plano.startsWith("tapas, menús") &&
      !plano.startsWith("GUARDA ESTA") &&
      !plano.startsWith("https://") &&
      !plano.startsWith("del jue 26 al") &&
      !plano.startsWith("Travesía") &&
      !plano.startsWith("sáb 28");
  }),
  "6 días",
  "por confirmar",
];

const nombreSlide = (n) => `slide-${String(n).padStart(2, "0")}`;
const carrusel = Array.from({ length: 11 }, (_, i) => {
  const base = ruta("output", "carrusel", nombreSlide(i + 1));
  return { html: `${base}.html`, png: `${base}.png` };
});
const historias = [1, 2, 3].map((n) => {
  const base = ruta("output", "stories", `story-0${n}`);
  return { html: `${base}.html`, png: `${base}.png` };
});
const escenas = [1, 2, 3, 4, 5, 6].map((n) =>
  ruta("output", "reel", "escenas", `escena-0${n}.html`),
);
const guiaHtml = ruta("output", "guia.html");
const guiaPdf = ruta("output", "guia.pdf");
const reelMp4 = ruta("output", "reel", "reel.mp4");
const caption = ruta("output", "caption.md");
const readme = ruta("output", "README.md");
const guion = ruta("output", "reel", "guion.md");
const informe = ruta("output", "qa-report.md");
const brief = ruta(
  ".superpowers", "sdd", "2026-11-26-pack-editorial-jornadas", "task-1-data.md",
);

const textoBrief = norm(existsSync(brief) ? readFileSync(brief, "utf8") : "");
const datos = JSON.parse(readFileSync(ruta("data", "jornadas.json"), "utf8"));
const textoCarrusel = carrusel
  .filter(({ html }) => existsSync(html))
  .map(({ html }) => norm(readFileSync(html, "utf8")))
  .join("\n");
const textoReel = [guion, caption]
  .filter((archivo) => existsSync(archivo))
  .map((archivo) => norm(readFileSync(archivo, "utf8")))
  .join("\n");

const publicables = [
  ...carrusel.map(({ html }) => html),
  ...historias.map(({ html }) => html),
  ...escenas,
  guiaHtml,
  caption,
  readme,
  guion,
].filter((archivo) => existsSync(archivo));
const textoPublicable = publicables
  .map((archivo) => norm(readFileSync(archivo, "utf8")))
  .join("\n");

const chequeos = [];
const fallos = [];

function comprobar(nombre, fn) {
  chequeos.push(nombre);
  try {
    fn();
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    fallos.push(`${nombre}: ${error.message}`);
    console.log(`  FAIL ${nombre}: ${error.message}`);
  }
}

async function comprobarAsync(nombre, fn) {
  chequeos.push(nombre);
  try {
    await fn();
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    fallos.push(`${nombre}: ${error.message}`);
    console.log(`  FAIL ${nombre}: ${error.message}`);
  }
}

function firmasLiterales() {
  const firmas = new Set();
  for (const [local, direccion, propuestas] of LITERALES) {
    for (const [nombre, precio] of propuestas) {
      firmas.add([local, direccion, nombre, precio].join("\u0000"));
    }
  }
  return firmas;
}

function firmasJson() {
  const firmas = new Set();
  const anadir = (item) => {
    for (const propuesta of item.propuestas ?? []) {
      firmas.add([
        item.local,
        item.direccion,
        propuesta.nombre,
        propuesta.precio ?? item.precio,
      ].join("\u0000"));
    }
  };
  for (const categoria of datos.categorias) {
    for (const item of categoria.items) anadir(item);
  }
  for (const item of datos.noche.locales) anadir(item);
  return firmas;
}

function itemsJson() {
  return [
    ...datos.categorias.flatMap((categoria) => categoria.items),
    ...datos.noche.locales,
  ];
}

console.log("QA final del pack editorial de las Jornadas ...\n");

comprobar("task-1-data.md contiene los literales del brief", () => {
  assert.ok(textoBrief.length > 0, "no se pudo leer la transcripción del brief");
  const cadenas = [
    ...GENERALES_BRIEF,
    ...LITERALES.flatMap(([local, direccion, propuestas]) => [
      local, direccion, ...propuestas.flat(),
    ]),
  ];
  const ausentes = [...new Set(cadenas.map(norm))].filter(
    (cadena) => !textoBrief.includes(cadena),
  );
  assert.deepEqual(ausentes, [], `literales ausentes del brief: ${ausentes.join(" | ")}`);
});

comprobar("data/jornadas.json coincide con los literales del brief", () => {
  const esperadas = firmasLiterales();
  const obtenidas = firmasJson();
  const ausentes = [...esperadas].filter((firma) => !obtenidas.has(firma));
  const sobrantes = [...obtenidas].filter((firma) => !esperadas.has(firma));
  assert.deepEqual(ausentes, [], `faltan en el JSON: ${ausentes.join(" | ")}`);
  assert.deepEqual(sobrantes, [], `sobran en el JSON: ${sobrantes.join(" | ")}`);
});

for (const [local, direccion, propuestas] of LITERALES) {
  comprobar(`literal «${local}» completo en el carrusel`, () => {
    const cadenas = [local, direccion, ...propuestas.flat()];
    const ausentes = cadenas.filter((cadena) => !textoCarrusel.includes(norm(cadena)));
    assert.deepEqual(ausentes, [], `ausentes: ${ausentes.join(" | ")}`);
  });
}

for (const item of itemsJson()) {
  comprobar(`JSON «${item.local}» completo en el carrusel`, () => {
    const cadenas = [
      item.local,
      item.direccion,
      ...(item.precio ? [item.precio] : []),
      ...(item.propuestas ?? []).flatMap((propuesta) => [
        propuesta.nombre,
        propuesta.precio,
      ]),
    ].filter(Boolean);
    const ausentes = cadenas.filter((cadena) => !textoCarrusel.includes(norm(cadena)));
    assert.deepEqual(ausentes, [], `ausentes: ${ausentes.join(" | ")}`);
  });
}

comprobar("cifras, crédito, Michelin permitido y «por confirmar» en el carrusel", () => {
  const ausentes = GENERALES_CARRUSEL.filter(
    (cadena) => !textoCarrusel.includes(norm(cadena)),
  );
  assert.deepEqual(ausentes, [], `ausentes: ${ausentes.join(" | ")}`);
});

comprobar("los tres textos literales del reel están en guion/caption", () => {
  const ausentes = REEL_LITERAL.filter((cadena) => {
    const variantes = [cadena, sinComillas(cadena)].map(norm);
    return !variantes.some((variante) => textoReel.includes(variante));
  });
  assert.deepEqual(ausentes, [], `ausentes: ${ausentes.join(" | ")}`);
});

comprobar("textos del reel del JSON coinciden con el brief", () => {
  const obtenidos = datos.reel.pasos.map((paso) => norm(paso.texto));
  assert.deepEqual(obtenidos, REEL_LITERAL.map(norm), "los textos del JSON no son literales");
});

for (let i = 1; i <= 11; i += 1) {
  const { html, png } = carrusel[i - 1];
  comprobar(`${nombreSlide(i)}.html y ${nombreSlide(i)}.png existen`, () => {
    assert.ok(existsSync(html), `no existe ${html}`);
    assert.ok(existsSync(png), `no existe ${png}`);
  });
  await comprobarAsync(`${nombreSlide(i)}.png mide 1080×1350`, async () => {
    assert.ok(existsSync(png), `no existe ${png}`);
    const meta = await sharp(png).metadata();
    assert.equal(meta.width, 1080, `ancho ${meta.width}`);
    assert.equal(meta.height, 1350, `alto ${meta.height}`);
  });
}

for (let i = 1; i <= 3; i += 1) {
  const { html, png } = historias[i - 1];
  comprobar(`story-0${i}.html y story-0${i}.png existen`, () => {
    assert.ok(existsSync(html), `no existe ${html}`);
    assert.ok(existsSync(png), `no existe ${png}`);
  });
  await comprobarAsync(`story-0${i}.png mide 1080×1920`, async () => {
    assert.ok(existsSync(png), `no existe ${png}`);
    const meta = await sharp(png).metadata();
    assert.equal(meta.width, 1080, `ancho ${meta.width}`);
    assert.equal(meta.height, 1920, `alto ${meta.height}`);
  });
}

comprobar("output/guia.pdf existe y supera 20 KB", () => {
  assert.ok(existsSync(guiaPdf), "no existe guia.pdf");
  assert.ok(statSync(guiaPdf).size > 20 * 1024, "guia.pdf es demasiado pequeño");
});

comprobar("output/reel/reel.mp4 existe y no está vacío", () => {
  assert.ok(existsSync(reelMp4), "no existe reel.mp4");
  assert.ok(statSync(reelMp4).size > 0, "reel.mp4 está vacío");
});

for (const [archivo, etiqueta] of [[caption, "caption.md"], [readme, "README.md"]]) {
  comprobar(`output/${etiqueta} existe y no está vacío`, () => {
    assert.ok(existsSync(archivo), `no existe ${archivo}`);
    assert.ok(readFileSync(archivo, "utf8").trim().length > 0, "está vacío");
  });
}

comprobar("output/qa-report.md existe con «Comprobado», «Dudas» y las dudas obligatorias", () => {
  assert.ok(existsSync(informe), "no existe output/qa-report.md");
  const texto = norm(readFileSync(informe, "utf8"));
  for (const seccion of ["## Comprobado", "## Dudas"]) {
    assert.ok(texto.includes(seccion), `falta la sección ${seccion}`);
  }
  for (const duda of [
    "38 propuestas",
    "37–40",
    "música",
    "por confirmar",
    "no oficial",
    "índice de local empieza en 00",
    "eyebrow de slide 11",
    "revisión visual humana",
  ]) {
    assert.ok(texto.includes(duda), `falta la duda «${duda}»`);
  }
});

comprobar("«elegir mesa» no aparece en el texto publicable", () => {
  assert.ok(
    !textoPublicable.toLocaleLowerCase("es").includes("elegir mesa"),
    "aparece la frase prohibida",
  );
});

comprobar("«burdeos» no aparece en el texto publicable (los prompts son instrucciones negativas)", () => {
  assert.ok(
    !textoPublicable.toLocaleLowerCase("es").includes("burdeos"),
    "aparece el color prohibido en texto publicable",
  );
});

comprobar("Michelin aparece sólo como coincidencia factual, nunca como endorsement", () => {
  const respaldo = [
    /(?:recomendad[oa]s?|recomienda|respaldad[oa]s?|respalda|certificad[oa]s?|certifica|premiad[oa]s?|premia|galardonad[oa]s?|galardona|avalad[oa]s?|avala|seleccionad[oa]s?|selecciona|distinguid[oa]s?|distingue|oficial|sello|premio|ganador)[^\n]{0,80}Michelin/i,
    /Michelin[^\n]{0,80}(?:recomienda|respalda|certifica|premia|galardona|avala|selecciona|distingue|oficial|sello|premio|ganador|recomendad[oa]|respaldad[oa]|certificad[oa]|premiad[oa]|galardonad[oa])/i,
  ];
  const textos = publicables.map((archivo) => ({
    archivo,
    texto: norm(readFileSync(archivo, "utf8")),
  }));
  for (const { archivo, texto } of textos) {
    for (const patron of respaldo) {
      assert.ok(!patron.test(texto), `afirmación de respaldo Michelin en ${archivo}`);
    }
  }
  assert.ok(
    textoPublicable.includes("Coincide con la gala de la Guía Michelin") ||
      textoCarrusel.includes("Coincide con la gala de la Guía Michelin"),
    "falta la frase factual permitida del brief",
  );
});

const htmls = [
  ...carrusel.map(({ html }) => html),
  ...historias.map(({ html }) => html),
  ...escenas,
  guiaHtml,
].filter((archivo) => existsSync(archivo));

const ejecutable = process.env.JORNADAS_CHROMIUM_PATH || undefined;
let navegador;
try {
  navegador = await chromium.launch({
    headless: true,
    ...(ejecutable ? { executablePath: ejecutable } : {}),
    args: ["--no-sandbox"],
  });
  for (const archivo of htmls) {
    await comprobarAsync(`${archivo.replace(raiz + "\\", "")} sin scrollWidth > clientWidth`, async () => {
      const esVertical = archivo.includes("stories") || archivo.includes("reel");
      const pagina = await navegador.newPage({
        viewport: esVertical ? { width: 1080, height: 1920 } : { width: 1080, height: 1350 },
        deviceScaleFactor: 1,
      });
      try {
        await pagina.goto(pathToFileURL(archivo).href, { waitUntil: "load" });
        await pagina.evaluate(async () => {
          await document.fonts.ready;
        });
        const desbordes = await pagina.evaluate(() => {
          const encontrados = [];
          const raizDoc = document.documentElement;
          if (raizDoc.scrollWidth > raizDoc.clientWidth) {
            encontrados.push(`html: ${raizDoc.scrollWidth}>${raizDoc.clientWidth}`);
          }
          for (const el of document.querySelectorAll("*")) {
            if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1) {
              encontrados.push(
                `${el.tagName.toLowerCase()}.${el.className || "(sin clase)"}: ` +
                  `${el.scrollWidth}>${el.clientWidth}`,
              );
            }
          }
          return encontrados;
        });
        assert.deepEqual(desbordes, [], `desbordes: ${desbordes.slice(0, 5).join(" | ")}`);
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

console.log(`\n${chequeos.length} comprobaciones, ${fallos.length} fallo(s).`);
if (fallos.length > 0) {
  for (const fallo of fallos) console.error(`- ${fallo}`);
  process.exit(1);
}
console.log("PASS: QA final correcto.");
