import { site } from "@/lib/site";

export const dynamic = "force-static";

/** El vídeo está en /planes, pero Google lo indexa mejor con su propio sitemap. */
function xml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const VIDEO = {
  url: `${site.url}/planes`,
  title: "Jornadas Gastronómicas de la Gala MICHELIN 2027 en Huesca",
  description:
    "Del 26 de noviembre al 1 de diciembre de 2026, Huesca se viste de estrella: tapas y menús especiales antes de la Gala MICHELIN 2027.",
  thumbnail: `${site.url}/reels/gastro-michelin-2027-portada.jpg`,
  content: `${site.url}/reels/gastro-michelin-2027.mp4`,
};

export async function GET() {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
  <url>
    <loc>${xml(VIDEO.url)}</loc>
    <video:video>
      <video:thumbnail_loc>${xml(VIDEO.thumbnail)}</video:thumbnail_loc>
      <video:title>${xml(VIDEO.title)}</video:title>
      <video:description>${xml(VIDEO.description)}</video:description>
      <video:content_loc>${xml(VIDEO.content)}</video:content_loc>
      <video:publication_date>2026-11-26</video:publication_date>
      <video:duration>19</video:duration>
      <video:family_friendly>yes</video:family_friendly>
    </video:video>
  </url>
</urlset>`;

  return new Response(sitemap, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
