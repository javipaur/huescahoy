import { describe, expect, it } from "vitest";
import { renderToString } from "react-dom/server";
import robots from "@/app/robots";
import { GET as videoSitemap } from "@/app/video-sitemap.xml/route";
import { JornadasGastronomicasSection } from "@/components/jornadas-gastronomicas-section";
import { site } from "@/lib/site";

describe("bloque de jornadas en /planes", () => {
  const html = renderToString(<JornadasGastronomicasSection />);

  it("sirve el reel con carga diferida y una portada", () => {
    expect(html).toContain('src="/reels/gastro-michelin-2027.mp4"');
    expect(html).toContain('poster="/reels/gastro-michelin-2027-portada.jpg"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('preload="none"');
    expect(html).toContain("Jornadas gastronómicas de la Gala MICHELIN 2027");
  });

  it("expone VideoObject y migas de pan para Google", () => {
    expect(html).toContain('"@type":"VideoObject"');
    expect(html).toContain(`${site.url}/reels/gastro-michelin-2027.mp4`);
    expect(html).toContain(`${site.url}/reels/gastro-michelin-2027-portada.jpg`);
    expect(html).toContain('"duration":"PT18.5S"');
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  it("enlaza con la guía completa", () => {
    expect(html).toContain('href="/jornadas-gastronomicas-michelin-2027"');
  });
});

describe("sitemap de vídeo", () => {
  it("describe el reel y lo declara en robots.txt", async () => {
    const respuesta = await videoSitemap();
    const cuerpo = await respuesta.text();

    expect(respuesta.headers.get("content-type")).toContain("application/xml");
    expect(cuerpo).toContain('<video:content_loc>');
    expect(cuerpo).toContain(`${site.url}/reels/gastro-michelin-2027.mp4`);
    expect(cuerpo).toContain(`${site.url}/reels/gastro-michelin-2027-portada.jpg`);
    expect(cuerpo).toContain("<video:duration>19</video:duration>");
    expect(robots().sitemap).toContain(`${site.url}/video-sitemap.xml`);
  });
});
