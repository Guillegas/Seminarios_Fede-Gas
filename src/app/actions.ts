"use server";

import { db } from "@/db";
import { solicitudes } from "@/db/schema";
import { enviarConfirmacion } from "@/lib/email";
import {
  type CampoSolicitud,
  type EstadoFormulario,
  solicitudSchema,
} from "@/lib/solicitud-schema";

export async function enviarSolicitud(
  _prev: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  // Campo trampa: los bots lo rellenan, las personas no lo ven
  if (formData.get("web")) return { ok: true };

  const valores = Object.fromEntries(
    Array.from(formData.entries())
      .filter(([k, v]) => !k.startsWith("$") && typeof v === "string")
      .map(([k, v]) => [k, v as string]),
  ) as Partial<Record<CampoSolicitud, string>>;

  const resultado = solicitudSchema.safeParse(valores);
  if (!resultado.success) {
    const errores: EstadoFormulario["errores"] = {};
    for (const issue of resultado.error.issues) {
      const campo = issue.path[0] as CampoSolicitud;
      errores[campo] ??= issue.message;
    }
    return { ok: false, errores, valores };
  }

  const datos = resultado.data;
  try {
    await db.insert(solicitudes).values({
      ...datos,
      aceptaPrivacidad: true,
    });
  } catch (error) {
    console.error("Error guardando solicitud", error);
    return {
      ok: false,
      mensaje: "No hemos podido enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
      valores,
    };
  }

  // Si falla el email la solicitud ya está guardada, así que no bloqueamos al usuario
  await enviarConfirmacion({ nombre: datos.nombre, email: datos.email }).catch(
    (error) => console.error("Error enviando confirmación", error),
  );

  return { ok: true };
}
