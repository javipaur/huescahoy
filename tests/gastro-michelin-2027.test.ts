import { describe, expect, it } from "vitest";
import {
  LOCALIDADES_CARRUSEL,
  LLOCALES_2027,
  deduplicarLocales,
  faqGuia,
  guionReelGastro,
  jsonLdGuia,
  paqueteInstagram,
  srtDeGuion,
} from "@/lib/gastro-michelin-2027";

describe("deduplicarLocales", () => {
  it("quita handles repetidos y fusiona las dos cuentas de La Corralaza", () => {
    const limpios = deduplicarLocales(LOCALIDADES_CARRUSEL);
    const handles = limpios.map((local) => local.handle);
    expect(new Set(handles).size).toBe(handles.length);
    expect(handles.filter((handle) => handle.includes("rugaca"))).toHaveLength(1);
    expect(handles.filter((handle) => handle.includes("corralaza"))).toHaveLength(1);
    expect(limpios.find((local) => local.handle.includes("corralaza"))?.handle).toBe(
      "@lacorralaza.huesca"
    );
  });

  it("conserva el orden del carrusel y marca los perfiles dudosos como a confirmar", () => {
    const limpios = deduplicarLocales(LOCALIDADES_CARRUSEL);
    expect(limpios[0].handle).toBe("@brutal_quebarbaridad");
    expect(limpios.filter((local) => local.estado === "a-confirmar").length).toBeGreaterThan(0);
    // 26 perfiles en el carrusel menos el Rugaca repetido y la cuenta antigua de La Corralaza.
    expect(LLOCALES_2027).toHaveLength(LOCALIDADES_CARRUSEL.length - 2);
  });
});

describe("guionReelGastro", () => {
  it("cabe en 9:16, cita fuentes reales y no promete datos sin contrastar", () => {
    const guion = guionReelGastro();
    expect(guion.gancho.length).toBeLessThanOrEqual(75);
    expect(guion.duracionSegundos).toBe(26);
    expect(guion.fuentes.length).toBeGreaterThanOrEqual(2);
    for (const fuente of guion.fuentes) expect(fuente.url).toMatch(/^https:\/\//);
    expect(guion.notasContraste.join(" ")).toMatch(/confirm|horario|precio|camb/i);
  });

  it("genera un SRT ordenado con marcas válidas y el mismo número de subtítulos", () => {
    const guion = guionReelGastro();
    const srt = srtDeGuion(guion.subtitulos);
    const bloques = srt.trim().split(/\n\n+/);
    expect(bloques).toHaveLength(guion.subtitulos.length);
    expect(srt).toMatch(/00:00:00,000 --> 00:00:04,000/);
    expect(srt).toMatch(/00:00:22,000 --> 00:00:26,000/);
    for (let i = 1; i < guion.subtitulos.length; i++) {
      expect(guion.subtitulos[i].desde).toBeGreaterThanOrEqual(guion.subtitulos[i - 1].hasta);
    }
  });
});

describe("paqueteInstagram", () => {
  it("incluye carrusel guardable, historias y un copy propio", () => {
    const paquete = paqueteInstagram();
    expect(paquete.carrusel).toHaveLength(9);
    expect(paquete.carrusel.every((slide) => slide.texto.trim().length > 0)).toBe(true);
    expect(paquete.carrusel.map((slide) => slide.numero)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(paquete.carrusel.find((slide) => slide.numero === 2)?.titulo).toBe("Qué hay");
    expect(paquete.carrusel.find((slide) => slide.numero === 3)?.titulo).toBe("Cómo usar esta guía");
    expect(paquete.carrusel.find((slide) => slide.numero === 8)?.titulo).toBe("A confirmar");
    expect(paquete.historias).toHaveLength(3);
    expect(paquete.hashtags).toHaveLength(5);
    expect(paquete.copy).not.toContain("¡Huesca se llena de planazos gastronómicos!");
    expect(paquete.copy).toContain("26");
    expect(paquete.copy).toContain("1 de diciembre");
    expect(paquete.enlaceBio).toBe("/jornadas-gastronomicas-michelin-2027");
  });
});

describe("jsonLdGuia", () => {
  it("publica Article y FAQPage con fechas y fuentes verificables", () => {
    const ld = jsonLdGuia();
    expect(ld["@graph"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ "@type": "Article" }),
        expect.objectContaining({ "@type": "FAQPage" }),
      ])
    );
    const article = (ld["@graph"] as Record<string, unknown>[]).find(
      (nodo) => nodo["@type"] === "Article"
    )!;
    expect(article.datePublished).toBe("2026-11-26");
    expect(article.dateModified).toBe("2026-11-26");
    expect(article["mainEntityOfPage"]).toMatch(/\/jornadas-gastronomicas-michelin-2027$/);
    expect(article.image).toMatch(/\/og\/gastro-michelin-2027\.png$/);
  });

  it("publica en el JSON-LD exactamente la FAQ que se ve en la página", () => {
    const faq = (jsonLdGuia()["@graph"] as Record<string, unknown>[]).find(
      (nodo) => nodo["@type"] === "FAQPage"
    )!;
    const preguntas = (faq.mainEntity as { name: string; acceptedAnswer: { text: string } }[]).map(
      (entrada) => ({ pregunta: entrada.name, respuesta: entrada.acceptedAnswer.text })
    );
    expect(preguntas).toEqual(faqGuia());
    expect(preguntas.map((p) => p.pregunta)).toContain("¿La oferta es la misma todos los días?");
  });
});
