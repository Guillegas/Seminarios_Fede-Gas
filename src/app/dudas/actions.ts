"use server";

import { eq } from "drizzle-orm";
import { after } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { consultas, solicitudes } from "@/db/schema";
import { avisarInterno } from "@/lib/email";
import { leerToken } from "@/lib/enlace-personal";
import { SITE_URL } from "@/lib/site";

export type EstadoDuda = {
  ok: boolean;
  errores?: Partial<Record<"nombre" | "email" | "mensaje", string>>;
  mensaje?: string;
  valores?: { nombre?: string; email?: string; mensaje?: string };
};

const dudaSchema = z.object({
  nombre: z.string().trim().min(2, "Dinos tu nombre").max(120),
  email: z.email("Revisa el email").trim().max(200),
  mensaje: z.string().trim().min(5, "Escribe tu duda").max(4000, "Máximo 4000 caracteres"),
});

export async function enviarDuda(_prev: EstadoDuda, formData: FormData): Promise<EstadoDuda> {
  // Campo trampa para bots
  if (formData.get("web")) return { ok: true };

  const valores = {
    nombre: String(formData.get("nombre") ?? ""),
    email: String(formData.get("email") ?? ""),
    mensaje: String(formData.get("mensaje") ?? ""),
  };
  const r = dudaSchema.safeParse(valores);
  if (!r.success) {
    const errores: EstadoDuda["errores"] = {};
    for (const i of r.error.issues) errores[i.path[0] as "nombre"] ??= i.message;
    return { ok: false, errores, valores };
  }

  let solicitudId = leerToken(String(formData.get("t") ?? ""));
  if (solicitudId) {
    const existe = await db.query.solicitudes.findFirst({ where: eq(solicitudes.id, solicitudId), columns: { id: true } });
    if (!existe) solicitudId = null;
  }

  try {
    const [c] = await db
      .insert(consultas)
      .values({ ...r.data, solicitudId })
      .returning({ id: consultas.id });
    after(() =>
      avisarInterno(
        `Nueva duda de ${r.data.nombre}`,
        { Nombre: r.data.nombre, Email: r.data.email, Duda: r.data.mensaje },
        `${SITE_URL}/panel/dudas/${c.id}`,
      ).catch((e) => console.error("Error enviando aviso interno", e)),
    );
  } catch (e) {
    console.error("Error guardando duda", e);
    return { ok: false, mensaje: "No hemos podido enviar tu mensaje. Inténtalo de nuevo en unos minutos.", valores };
  }
  return { ok: true };
}
