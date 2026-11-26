/**
 * Comprobaciones de los textos del pack editorial de las Jornadas.
 * Se ejecuta con: node scripts/check-copy.mjs
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const credito =
  "Fuente: jornadas.hosteleriahuesca.com · Organiza: Asociación Provincial de Hostelería y Turismo de Huesca · Patrocina: DOP Somontano";
const ruta = (relativa) => join(raiz, "output", ...relativa.split("/"));
const ficheros = {
  caption: "caption.md",
  fondos: "prompts/image-backgrounds.md",
  clips: "prompts/video-clips.md",
  readme: "README.md",
};

const fallos = [];
const textos = new Map();

function comprobar(nombre, fn) {
  try {
    fn();
    console.log(`  OK  ${nombre}`);
  } catch (error) {
    fallos.push(`${nombre}: ${error.message}`);
    console.log(`  FAIL ${nombre}: ${error.message}`);
  }
}

console.log("Comprobando caption, prompts y README ...");

for (const [clave, relativa] of Object.entries(ficheros)) {
  comprobar(`output/${relativa} existe y no está vacío`, () => {
    const absoluta = ruta(relativa);
    assert.ok(existsSync(absoluta), `no existe ${relativa}`);
    const texto = readFileSync(absoluta, "utf8");
    assert.ok(texto.trim().length > 0, `${relativa} está vacío`);
    textos.set(clave, texto);
  });
}

const caption = textos.get("caption") ?? "";
const readme = textos.get("readme") ?? "";

comprobar("caption contiene el crédito literal", () => {
  assert.ok(caption.includes(credito), "falta el crédito exacto");
});

comprobar("caption enlaza jornadas.hosteleriahuesca.com", () => {
  assert.ok(
    caption.includes("jornadas.hosteleriahuesca.com"),
    "falta el dominio oficial",
  );
});

comprobar("caption pide guardar", () => {
  assert.match(caption, /guarda/i, "falta Guarda/guarda");
});

comprobar("caption pide etiquetar", () => {
  assert.match(caption, /etiqueta/i, "falta etiqueta");
});

for (const [clave, relativa] of Object.entries(ficheros)) {
  comprobar(`output/${relativa} no usa la frase prohibida`, () => {
    const texto = textos.get(clave);
    assert.ok(texto !== undefined, `no se pudo leer ${relativa}`);
    assert.ok(
      !texto.toLocaleLowerCase("es").includes("elegir mesa"),
      "contiene «elegir mesa»; debe decir «elegir local»",
    );
  });
}

comprobar("README documenta npm run jornadas:render", () => {
  assert.ok(readme.includes("npm run jornadas:render"), "falta el comando");
});

comprobar("README avisa de contrastar horarios con la web oficial", () => {
  assert.match(
    readme,
    /contrasta[^\n]*horarios[^\n]*web oficial/i,
    "falta la nota de horarios y web oficial",
  );
});

if (fallos.length > 0) {
  console.error(`\n${fallos.length} comprobación(es) fallida(s).`);
  process.exit(1);
}

console.log("\nCaption, prompts y README correctos.");
