import { describe, expect, it } from "vitest";
import { GET, aSrt } from "@/app/api/reels/[fecha]/guion/route";
import { guionDe } from "@/lib/reels-vinetas";

describe("aSrt", () => {
  it("escribe marcas de tiempo SRT con ceros y coma de milésimas", () => {
    const srt = aSrt([{ desde: 0, hasta: 4.5, texto: "Hola" }]);
    expect(srt).toContain("1\n00:00:00,000 --> 00:00:04,500\nHola\n");
  });

  it("numera los subtítulos en orden y respeta la duración del guion", () => {
    for (const serie of ["A", "B"] as const) {
      const guion = guionDe(serie);
      const srt = aSrt(guion.subtitulos);
      const bloques = srt.trim().split(/\n\s*\n/);

      expect(bloques).toHaveLength(guion.subtitulos.length);
      bloques.forEach((bloque, indice) => {
        expect(bloque.startsWith(`${indice + 1}\n`)).toBe(true);
      });
      const ultimo = bloques[bloques.length - 1];
      expect(ultimo).toContain(`00:00:${String(guion.duracionSegundos).padStart(2, "0")},000`);
    }
  });
});

describe("GET /api/reels/[fecha]/guion", () => {
  const ctx = (fecha: string) => ({ params: Promise.resolve({ fecha }) });

  it("rechaza fechas imposibles en lugar de servir la semana 0", async () => {
    for (const fecha of ["pepe", "2026-13-45", "2026-02-30"]) {
      const respuesta = await GET(
        new Request(`http://localhost/api/reels/${fecha}/guion`),
        ctx(fecha)
      );
      expect(respuesta.status).toBe(400);
      expect(await respuesta.json()).toHaveProperty("error");
    }
  });

  it("sirve el guion de una fecha válida con su portada en JPEG", async () => {
    const respuesta = await GET(
      new Request("http://localhost/api/reels/2026-11-23/guion"),
      ctx("2026-11-23")
    );
    expect(respuesta.status).toBe(200);

    const json = await respuesta.json();
    expect(json.serie).toBe("A");
    expect(json.semana).toBe(48);
    expect(json.portada).toBe("/api/reels/2026-11-23?format=jpeg");
    expect(json.srt).toContain("-->");
  });
});
