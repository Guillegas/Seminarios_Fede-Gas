"use server";

import { updateTag } from "next/cache";
import { after } from "next/server";
import { db } from "@/db";
import { solicitudes } from "@/db/schema";
import { avisarInterno, enviarConfirmacion } from "@/lib/email";
import { EDICION, SITE_URL } from "@/lib/site";
import { TAG_PLAZAS, disponibilidadPublica, fechasLargas } from "@/lib/plazas";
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
  let id: number;
  let completo = false;
  let fechas: string = EDICION.texto;
  try {
    // La solicitud entra "Por revisar" y sin fin de semana: las plazas se asignan a mano desde el panel
    // cuando la persona confirma por WhatsApp, no por orden de llegada.
    const [nueva] = await db
      .insert(solicitudes)
      .values({ ...datos, aceptaPrivacidad: true, estado: "pendiente", finSemanaId: null })
      .returning({ id: solicitudes.id });
    id = nueva.id;
    updateTag(TAG_PLAZAS);
    // Fechas del finde que se anuncia en la web (para el email y la pantalla final)
    const dispo = await disponibilidadPublica().catch(() => null);
    if (dispo?.finde) fechas = fechasLargas(dispo.finde);
    completo = !!dispo?.completo;
  } catch (error) {
    console.error("Error guardando solicitud", error);
    return {
      ok: false,
      mensaje: "No hemos podido enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
      valores,
    };
  }

  // Los emails se envían después de responder: la solicitud ya está guardada y no bloqueamos al usuario
  after(async () => {
    await enviarConfirmacion({ solicitudId: id, nombre: datos.nombre, email: datos.email, fechas }).catch((error) =>
      console.error("Error enviando confirmación", error),
    );
    await avisarInterno(
      `Nueva solicitud: ${datos.nombre}`,
      { Nombre: datos.nombre, Email: datos.email, Portfolio: datos.portfolio, Ciudad: datos.ciudad },
      `${SITE_URL}/panel/${id}`,
    ).catch((error) => console.error("Error enviando aviso interno", error));
  });

  return { ok: true, enEspera: completo, fechas };
}
