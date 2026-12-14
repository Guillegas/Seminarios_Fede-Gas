import { z } from "zod";

const requerido = (mensaje: string) => z.string().trim().min(1, mensaje);

export const solicitudSchema = z.object({
  nombre: requerido("Escribe tu nombre").max(120),
  email: z.string().trim().email("Introduce un email válido").max(200),
  telefono: requerido("Escribe tu teléfono")
    .max(30)
    .regex(/^[+\d\s()-]{6,}$/, "Introduce un teléfono válido"),
  ciudad: requerido("Escribe tu ciudad").max(120),
  portfolio: requerido("Necesitamos tu Instagram o portfolio").max(300),
  estilo: requerido("Cuéntanos tu estilo").max(200),
  objetivos: requerido("Cuéntanos qué quieres mejorar").max(2000),
  aceptaPrivacidad: z.literal("on", {
    message: "Debes aceptar la política de privacidad",
  }),
});

export type CampoSolicitud = keyof z.infer<typeof solicitudSchema>;

export type EstadoFormulario = {
  ok: boolean;
  /** Las plazas del finde anunciado ya estaban todas confirmadas al enviar */
  enEspera?: boolean;
  /** Fechas del fin de semana asignado */
  fechas?: string;
  errores?: Partial<Record<CampoSolicitud, string>>;
  mensaje?: string;
  valores?: Partial<Record<CampoSolicitud, string>>;
};
