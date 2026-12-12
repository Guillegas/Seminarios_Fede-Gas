"use server";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { after } from "next/server";
import { db } from "@/db";
import { ESTADOS_CON_PLAZA, finesSemana, solicitudes } from "@/db/schema";
import { avisarInterno, enviarConfirmacion } from "@/lib/email";
import { EDICION, SITE_URL } from "@/lib/site";
import { TAG_PLAZAS, fechasLargas } from "@/lib/plazas";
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
  let asignado: { id: number; fechas: string | null; fechasEmail: string } | null = null;
  try {
    asignado = await db.transaction(async (tx) => {
      // Bloqueamos los fines de semana abiertos para que dos solicitudes simultáneas no cojan la misma plaza
      const abiertos = await tx
        .select()
        .from(finesSemana)
        .where(eq(finesSemana.abierto, true))
        .orderBy(asc(finesSemana.fechaInicio))
        .for("update");

      let finde: (typeof abiertos)[number] | undefined;
      for (const f of abiertos) {
        const [{ n }] = await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(solicitudes)
          .where(and(eq(solicitudes.finSemanaId, f.id), inArray(solicitudes.estado, ESTADOS_CON_PLAZA)));
        if (n < f.plazas) {
          finde = f;
          break;
        }
      }

      const [nueva] = await tx
        .insert(solicitudes)
        .values({
          ...datos,
          aceptaPrivacidad: true,
          finSemanaId: finde?.id ?? null,
          estado: finde ? "pendiente" : "espera",
        })
        .returning({ id: solicitudes.id });
      // El email es el mismo aunque el finde esté lleno: se usa el primer finde abierto (o la edición por defecto)
      const findeEmail = finde ?? abiertos[0];
      const fechasEmail = findeEmail ? fechasLargas(findeEmail) : EDICION.texto;
      return { id: nueva.id, fechas: finde ? fechasLargas(finde) : null, fechasEmail };
    });
    updateTag(TAG_PLAZAS);
  } catch (error) {
    console.error("Error guardando solicitud", error);
    return {
      ok: false,
      mensaje: "No hemos podido enviar tu solicitud. Inténtalo de nuevo en unos minutos.",
      valores,
    };
  }

  const { id, fechas, fechasEmail } = asignado;
  // Los emails se envían después de responder: la solicitud ya está guardada y no bloqueamos al usuario
  after(async () => {
    await enviarConfirmacion({ solicitudId: id, nombre: datos.nombre, email: datos.email, fechas: fechasEmail }).catch((error) =>
      console.error("Error enviando confirmación", error),
    );
    await avisarInterno(
      `Nueva solicitud: ${datos.nombre}${fechas ? "" : " (lista de espera)"}`,
      { Nombre: datos.nombre, Email: datos.email, Portfolio: datos.portfolio, Ciudad: datos.ciudad, Fechas: fechas ?? "Lista de espera" },
      `${SITE_URL}/panel/${id}`,
    ).catch((error) => console.error("Error enviando aviso interno", error));
  });

  return { ok: true, enEspera: !fechas, fechas: fechas ?? undefined };
}
