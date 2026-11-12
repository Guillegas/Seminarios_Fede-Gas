// Datos únicos del sitio: se usan en metadatos, JSON-LD, sitemap, robots y textos de la página.

/** URL pública. En Vercel se toma del dominio de producción; define NEXT_PUBLIC_SITE_URL al tener dominio propio. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const INSTAGRAM_URL = "https://www.instagram.com/fede_gas_tattoo/";

/** Primera fecha (textos estáticos y SEO). Las fechas y plazas en vivo salen de la tabla fines_semana (panel). */
export const EDICION = {
  texto: "3 y 4 de abril de 2027",
  corto: "3–4 abril",
  inicio: "2027-04-03",
  fin: "2027-04-04",
};

export const TITULO = "Seminario de tatuaje a color en Sevilla con Fede Gas";

export const DESCRIPCION =
  "Seminario presencial de tatuaje a color para tatuadores profesionales: realismo y neotradicional con Fede Gas en Dos Hermanas, Sevilla. Fin de semana intensivo, grupos de 5 por nivel y contenido preparado a partir de tu portfolio.";

/**
 * Vídeo de presentación (vertical 9:16, 30–90 s). Mientras sea null, la sección no se muestra.
 * Para activarlo: deja el vídeo en public/video/ y pon aquí, por ejemplo,
 * { src: "/video/presentacion.mp4", poster: "/video/presentacion.jpg" }
 */
export const VIDEO_PRESENTACION: { src: string; poster?: string } | null = null;
