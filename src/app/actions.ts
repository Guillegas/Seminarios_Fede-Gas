"use server";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { db } from "@/db";
import { ESTADOS_CON_PLAZA, finesSemana, solicitudes } from "@/db/schema";
import { enviarConfirmacion } from "@/lib/email";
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
  let asignado: { fechas: string } | null = null;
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

      await tx.insert(solicitudes).values({
        ...datos,
        aceptaPrivacidad: true,
        finSemanaId: finde?.id ?? null,
        estado: finde ? "pendiente" : "espera",
      });
      return finde ? { fechas: fechasLargas(finde) } : null;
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

  // Si falla el email la solicitud ya está guardada, así que no bloqueamos al usuario
  await enviarConfirmacion({
    nombre: datos.nombre,
    email: datos.email,
    fechas: asignado?.fechas ?? null,
  }).catch((error) => console.error("Error enviando confirmación", error));

  return { ok: true, enEspera: !asignado, fechas: asignado?.fechas };
}
