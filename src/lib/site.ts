// Datos únicos del sitio: se usan en metadatos, JSON-LD, sitemap, robots y textos de la página.

/** URL pública. En Vercel se toma del dominio de producción; define NEXT_PUBLIC_SITE_URL al tener dominio propio. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const INSTAGRAM_URL = "https://www.instagram.com/fede_gas_tattoo/";

/** Solo de reserva por si no hay ningún fin de semana en la BD: las fechas reales salen del finde marcado como actual en el panel. */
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

/** Condiciones del seminario (PDF y emails). Acordadas con Fede el 12/12/2026. */
export const SEMINARIO = {
  horario: "De 10:00 a 18:00, con una hora de descanso para comer",
  horarioCorto: "10:00–18:00",
  tarifa: 1500,
  reserva: 500,
  restoAlLlegar: 1000,
  /** Días para pagar la reserva desde que se envía la confirmación */
  diasReserva: 7,
  /** Lo que se devuelve de la reserva si el alumno cancela (50 %) */
  devolucionCancelacion: 250,
  bizum: "673 677 420",
  conceptoBizum: (nombre: string) => `Reserva Seminario ${nombre}`,
  /**
   * Dirección completa del estudio: solo sale en el PDF de plaza confirmada.
   * TODO: completar. Mientras sea null, el PDF dice que se envía la ubicación por WhatsApp.
   */
  direccion: "Avenida España 57, 2.ª planta, oficina 53 · Dos Hermanas (Sevilla)" as string | null,
};

export const euros = (n: number) => `${n.toLocaleString("es-ES", { useGrouping: true })} €`;

/** Datos legales del titular (privacidad y aviso legal) */
export const TITULAR = {
  nombre: "Federico Andújar Pérez",
  nombreComercial: "Fede Gas",
  nif: "48957416F",
  domicilio: "Avenida España 57, 2.ª planta, oficina 53, Dos Hermanas (Sevilla)",
  email: "gastattooestudio@gmail.com",
};
