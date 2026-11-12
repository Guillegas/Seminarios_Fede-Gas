import "server-only";

type Confirmacion = {
  nombre: string;
  email: string;
  /** Fechas del fin de semana con plaza pre-reservada; null si va a lista de espera */
  fechas: string | null;
};

// Pendiente: conectar con Resend cuando tengamos dominio verificado.
// Dos plantillas: plaza pre-reservada (con fechas) y lista de espera (le avisaremos al abrir nuevas fechas).
export async function enviarConfirmacion(datos: Confirmacion) {
  const tipo = datos.fechas ? `plaza pre-reservada (${datos.fechas})` : "lista de espera";
  console.info(`[email] Confirmación pendiente de configurar para ${datos.email}: ${tipo}`);
}
