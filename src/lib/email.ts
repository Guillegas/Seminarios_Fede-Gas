import "server-only";

type Confirmacion = {
  nombre: string;
  email: string;
};

// Pendiente: conectar con Resend cuando tengamos dominio verificado
export async function enviarConfirmacion(datos: Confirmacion) {
  console.info(`[email] Confirmación pendiente de configurar para ${datos.email}`);
}
