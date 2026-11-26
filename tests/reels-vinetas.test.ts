import { describe, expect, it } from "vitest";
import {
  esFechaIso,
  guionDe,
  guionDeLaSemana,
  serieDe,
  semanaDe,
  type SerieReel,
} from "@/lib/reels-vinetas";

describe("esFechaIso", () => {
  it("acepta fechas reales en formato ISO corto", () => {
    for (const fecha of ["2026-11-23", "2024-02-29", "2026-01-01"]) {
      expect(esFechaIso(fecha)).toBe(true);
    }
  });

  it("rechaza formatos raros y fechas que JavaScript normalizaría sin avisar", () => {
    for (const fecha of ["pepe", "23/11/2026", "2026-11-23T00:00:00Z", "2026-13-45", "2026-02-30", "2025-02-29"]) {
      expect(esFechaIso(fecha)).toBe(false);
    }
  });
});

describe("serieDe", () => {
  it("alterna la serie A y la B en semanas consecutivas", () => {
    const lunesUno = "2026-11-23";
    const lunesDos = "2026-11-30";
    expect(semanaDe(lunesUno)).not.toBe(semanaDe(lunesDos));
    expect(serieDe(lunesUno)).not.toBe(serieDe(lunesDos));
  });

  it("da la misma serie a cualquier día de la misma semana", () => {
    expect(serieDe("2026-11-23")).toBe(serieDe("2026-11-27"));
    expect(serieDe("2026-11-23")).toBe(serieDe("2026-11-29"));
  });

  it("devuelve solo A o B", () => {
    expect(["A", "B"]).toContain(serieDe("2026-11-23"));
    expect(["A", "B"]).toContain(serieDe("2026-11-30"));
  });
});

describe("guionDe", () => {
  const series: SerieReel[] = ["A", "B"];

  for (const serie of series) {
    it(`el guion ${serie} lleva datos contrastados, crédito honesto y subtítulos`, () => {
      const guion = guionDe(serie);

      expect(guion.serie).toBe(serie);
      expect(guion.imagen).toMatch(/^\/reels\/vineta-[ab]\.svg$/);
      expect(guion.gancho.length).toBeGreaterThan(20);
      expect(guion.gancho.length).toBeLessThanOrEqual(90);
      expect(guion.cuerpo.length).toBeGreaterThan(0);
      expect(guion.remate.length).toBeGreaterThan(20);

      expect(guion.fuentes.length).toBeGreaterThanOrEqual(2);
      for (const fuente of guion.fuentes) {
        expect(fuente.nombre.length).toBeGreaterThan(3);
        expect(fuente.url).toMatch(/^https:\/\//);
      }
      expect(guion.notasContraste.length).toBeGreaterThan(0);
      for (const nota of guion.notasContraste) {
        expect(nota.length).toBeGreaterThan(20);
      }

      // El asset que hay ahora es un SVG dibujado con código. El crédito no puede decir
      // «generada con IA» cuando no lo es: eso es exactamente lo que el revisor debe ver.
      expect(guion.estadoIlustracion).toBe("placeholder");
      expect(guion.credito).toContain("hecha con código");
      expect(guion.credito).toContain("pendiente de regenerar con IA");
      expect(guion.credito).toContain("línea clara");

      expect(guion.subtitulos.length).toBeGreaterThanOrEqual(3);
      expect(guion.subtitulos[0].desde).toBe(0);
      const ultimo = guion.subtitulos[guion.subtitulos.length - 1];
      expect(ultimo.hasta).toBeLessThanOrEqual(guion.duracionSegundos);
      for (const sub of guion.subtitulos) {
        expect(sub.hasta).toBeGreaterThan(sub.desde);
        expect(sub.texto.length).toBeGreaterThan(5);
      }
    });
  }

  it("la serie A es la de ¿Sabías que…? y la B el relato histórico", () => {
    expect(guionDe("A").tituloSerie).toContain("¿Sabías que");
    expect(guionDe("B").tituloSerie).toContain("historia");
  });

  it("no afirma un día discutido para Alcoraz", () => {
    const guion = guionDe("B");
    expect(guion.gancho).not.toMatch(/\d{1,2} de noviembre/);
    expect(guion.subtitulos.map((s) => s.texto).join(" ")).not.toMatch(/\d{1,2} de noviembre/);
  });
});

describe("guionDeLaSemana", () => {
  it("entrega el guion que corresponde a la serie de esa semana", () => {
    for (const fecha of ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"]) {
      expect(guionDeLaSemana(fecha).serie).toBe(serieDe(fecha));
    }
  });
});
