import { describe, expect, it } from "vitest";
import jornadas from "../data/jornadas.json";
import { validarJornadas } from "../scripts/validate-jornadas.mjs";

type Propuesta = { nombre: string; precio?: string };
type Item = { local: string; direccion: string; precio?: string; propuestas: Propuesta[] };
type Categoria = { id: string; items: Item[] };
type Apertura = { local: string; direccion?: string; fechas: string };
type Datos = {
  meta: { locales: number; propuestas: number; dias: number; credito: string; web: string };
  general: Record<string, string>;
  categorias: Categoria[];
  noche: { locales: Item[]; aperturas: Apertura[] };
  itinerario: {
    esSugerencia: boolean;
    pasos: Array<{ local: string; direccion: string; propuesta?: string }>;
  };
  reel: { pasos: Array<{ momento: string; texto: string }> };
};

const datos = jornadas as unknown as Datos;

const CREDITO =
  "Fuente: jornadas.hosteleriahuesca.com · Organiza: Asociación Provincial de Hostelería y Turismo de Huesca · Patrocina: DOP Somontano";

const preciosDe = (item: Item) =>
  [item.precio, ...item.propuestas.map((p) => p.precio)].filter(
    (precio): precio is string => Boolean(precio),
  );

const itemPorLocal = (nombre: string) =>
  datos.categorias.flatMap((categoria) => categoria.items).find((item) => item.local === nombre);

describe("data/jornadas.json — fuente de verdad del pack editorial", () => {
  it("usa literalmente las cifras y el crédito oficiales", () => {
    expect(datos.meta.locales).toBe(29);
    expect(datos.meta.propuestas).toBe(38);
    expect(datos.meta.dias).toBe(6);
    expect(datos.meta.credito).toBe(CREDITO);
  });

  it("tiene las cuatro categorías con las longitudes oficiales", () => {
    expect(datos.categorias.map((categoria) => categoria.id)).toEqual([
      "tapas",
      "especialidades",
      "menus",
      "gala",
    ]);
    expect(datos.categorias.map((categoria) => categoria.items.length)).toEqual([11, 9, 5, 5]);
  });

  it("conserva los precios literales de La Vermouterie, Corralaza y Lillas Pastia", () => {
    expect(preciosDe(itemPorLocal("La Vermouterie")!)).toContain("2,70 €");
    expect(preciosDe(itemPorLocal("Corralaza")!)).toContain("por confirmar");
    expect(preciosDe(itemPorLocal("Lillas Pastia")!)).toContain("85 €");
  });

  it("incluye a Casa Juan entre las aperturas nocturnas", () => {
    expect(datos.noche.aperturas.map((apertura) => apertura.local)).toContain("Casa Juan");
  });

  it("marca el itinerario como sugerencia y solo usa direcciones del brief", () => {
    const direcciones = new Set([
      ...datos.categorias.flatMap((categoria) => categoria.items.map((item) => item.direccion)),
      ...datos.noche.locales.map((item) => item.direccion),
      ...datos.noche.aperturas.map((apertura) => apertura.direccion).filter(Boolean),
    ]);

    expect(datos.itinerario.esSugerencia).toBe(true);
    expect(datos.itinerario.pasos.length).toBeGreaterThan(0);
    for (const paso of datos.itinerario.pasos) {
      expect(direcciones.has(paso.direccion)).toBe(true);
    }
  });

  it("valida las cadenas obligatorias y señala la primera que falta", () => {
    expect(validarJornadas(datos)).toBe(true);

    const incompleto = structuredClone(datos);
    incompleto.categorias[0].items[0].direccion = "";
    expect(() => validarJornadas(incompleto)).toThrowError(/categorias\[0\]\.items\[0\]\.direccion/);
  });
});
