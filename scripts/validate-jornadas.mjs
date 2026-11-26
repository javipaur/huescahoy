/**
 * Valida la fuente de verdad del pack editorial de las Jornadas.
 * Lanza con el primer campo obligatorio ausente; devuelve true si todo está presente.
 */

function cadenaObligatoria(valor, ruta) {
  if (typeof valor !== "string" || valor.trim() === "") {
    throw new Error(`Campo obligatorio ausente: ${ruta}`);
  }
}

function listaObligatoria(valor, ruta) {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error(`Campo obligatorio ausente: ${ruta}`);
  }
}

function validarItems(items, ruta) {
  listaObligatoria(items, ruta);
  items.forEach((item, indiceItem) => {
    const base = `${ruta}[${indiceItem}]`;
    cadenaObligatoria(item?.local, `${base}.local`);
    cadenaObligatoria(item?.direccion, `${base}.direccion`);
    listaObligatoria(item?.propuestas, `${base}.propuestas`);
    item.propuestas.forEach((propuesta, indicePropuesta) => {
      cadenaObligatoria(
        propuesta?.nombre,
        `${base}.propuestas[${indicePropuesta}].nombre`,
      );
    });
  });
}

export function validarJornadas(datos) {
  if (!datos || typeof datos !== "object") {
    throw new Error("Campo obligatorio ausente: datos");
  }

  for (const seccion of ["meta", "general", "categorias", "noche", "itinerario", "reel"]) {
    if (datos[seccion] === undefined || datos[seccion] === null) {
      throw new Error(`Campo obligatorio ausente: ${seccion}`);
    }
  }

  cadenaObligatoria(datos.meta.credito, "meta.credito");
  cadenaObligatoria(datos.meta.web, "meta.web");
  cadenaObligatoria(datos.general.texto, "general.texto");
  cadenaObligatoria(datos.general.ciudad, "general.ciudad");
  cadenaObligatoria(datos.general.fechas, "general.fechas");
  cadenaObligatoria(datos.general.coincidencia, "general.coincidencia");
  cadenaObligatoria(datos.general.estrella, "general.estrella");
  cadenaObligatoria(datos.general.reservasAlergias, "general.reservasAlergias");
  cadenaObligatoria(datos.general.webOficial, "general.webOficial");

  listaObligatoria(datos.categorias, "categorias");
  datos.categorias.forEach((categoria, indiceCategoria) => {
    const base = `categorias[${indiceCategoria}]`;
    cadenaObligatoria(categoria?.id, `${base}.id`);
    cadenaObligatoria(categoria?.titulo, `${base}.titulo`);
    validarItems(categoria?.items, `${base}.items`);
  });

  validarItems(datos.noche.locales, "noche.locales");
  listaObligatoria(datos.noche.aperturas, "noche.aperturas");
  datos.noche.aperturas.forEach((apertura, indiceApertura) => {
    const base = `noche.aperturas[${indiceApertura}]`;
    cadenaObligatoria(apertura?.local, `${base}.local`);
    cadenaObligatoria(apertura?.fechas, `${base}.fechas`);
  });

  cadenaObligatoria(datos.itinerario.etiqueta, "itinerario.etiqueta");
  if (datos.itinerario.esSugerencia !== true) {
    throw new Error("Campo obligatorio ausente: itinerario.esSugerencia");
  }
  cadenaObligatoria(datos.itinerario.nota, "itinerario.nota");
  listaObligatoria(datos.itinerario.pasos, "itinerario.pasos");
  datos.itinerario.pasos.forEach((paso, indicePaso) => {
    const base = `itinerario.pasos[${indicePaso}]`;
    cadenaObligatoria(paso?.local, `${base}.local`);
    cadenaObligatoria(paso?.direccion, `${base}.direccion`);
    cadenaObligatoria(paso?.propuesta, `${base}.propuesta`);
  });

  listaObligatoria(datos.reel.pasos, "reel.pasos");
  datos.reel.pasos.forEach((paso, indicePaso) => {
    const base = `reel.pasos[${indicePaso}]`;
    cadenaObligatoria(paso?.momento, `${base}.momento`);
    cadenaObligatoria(paso?.texto, `${base}.texto`);
  });

  return true;
}

export default validarJornadas;
