import pg from "pg";

const { Pool } = pg;

/**
 * Alta en agenda de las Jornadas Gastronómicas de la Gala MICHELIN 2027.
 *
 * **Idempotente:** se puede ejecutar varias veces sin duplicar el evento. Si ya existe,
 * actualiza los campos editoriales (fechas, enlace a la guía y fuente), que es lo que cambia
 * cuando se corrige una fecha de la gala.
 */
const SLUG = "jornadas-gastronomicas-michelin-2027";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://huescahoy.javierpalacio.es";
const FUENTE =
  "https://cadenaser.com/aragon/2026/11/20/jornadas-gastronomicas-y-una-cena-dedicada-al-sector-en-el-casino-de-cara-a-la-gran-gala-michelin-en-huesca-radio-huesca";

const DESCRIPCION = [
  "Del 26 de noviembre al 1 de diciembre de 2026, bares y restaurantes de Huesca ofrecen tapas y menús especiales con motivo de la Gala de la Guía MICHELIN España 2027, que se celebrará el 1 de diciembre en el Auditorio Carlos Saura.",
  "La Asociación Provincial de Hostelería y Turismo ya cuenta con 29 establecimientos adheridos y espera medio centenar de propuestas. Consulta la guía con los locales anunciados, y comprueba en cada perfil su plato, precio y horario.",
  `Guía completa: ${SITE_URL}/jornadas-gastronomicas-michelin-2027`,
].join("\n\n");

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 2 });

async function run() {
  const client = await pool.connect();
  try {
    // El seed base no crea «gastronomía»; la categoría tiene que existir antes del evento.
    await client.query(
      `INSERT INTO categories (slug, name, icon, color, sort_order)
       VALUES ('gastronomia', 'Gastronomía', 'utensils', '#e6785a', 10)
       ON CONFLICT (slug) DO NOTHING`
    );
    const res = await client.query(
      `INSERT INTO events
         (slug, title, category_id, start_date, end_date, location, price, description,
          external_url, source, source_url, featured, status)
       VALUES
         ($1, $2, (SELECT id FROM categories WHERE slug = 'gastronomia' LIMIT 1),
          $3, $4, $5, NULL, $6, $7, 'manual', $8, 1, 'published')
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         start_date = EXCLUDED.start_date,
         end_date = EXCLUDED.end_date,
         location = EXCLUDED.location,
         description = EXCLUDED.description,
         external_url = EXCLUDED.external_url,
         source_url = EXCLUDED.source_url,
         featured = 1,
         status = 'published',
         updated_at = to_char(now(), 'YYYY-MM-DD HH24:MI:SS')
       RETURNING id, title, start_date, end_date`,
      [
        SLUG,
        "Jornadas Gastronómicas · Gala MICHELIN 2027",
        "2026-11-26",
        "2026-12-01",
        "Huesca capital",
        DESCRIPCION,
        `${SITE_URL}/jornadas-gastronomicas-michelin-2027`,
        FUENTE,
      ]
    );
    console.log(`Evento listo: ${res.rows[0].title} (${res.rows[0].start_date} → ${res.rows[0].end_date}).`);
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error("Error al dar de alta las jornadas:", err.message);
  process.exit(1);
});
