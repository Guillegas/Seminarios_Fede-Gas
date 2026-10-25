"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { estadoEnum, solicitudes } from "@/db/schema";
import { cerrarSesion, iniciarSesion, passwordCorrecta, requerirSesion } from "@/lib/session";

export async function login(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const password = String(formData.get("password") ?? "");
  if (!passwordCorrecta(password)) return { error: "Contraseña incorrecta" };
  await iniciarSesion();
  redirect("/panel");
}

export async function logout() {
  await cerrarSesion();
  redirect("/panel/login");
}

const actualizacionSchema = z.object({
  estado: z.enum(estadoEnum.enumValues),
  notas: z.string().max(5000),
});

export async function actualizarSolicitud(id: number, formData: FormData) {
  await requerirSesion();
  const datos = actualizacionSchema.parse({
    estado: formData.get("estado"),
    notas: formData.get("notas") ?? "",
  });
  await db
    .update(solicitudes)
    .set({ estado: datos.estado, notas: datos.notas || null })
    .where(eq(solicitudes.id, id));
  refresh();
}

export async function eliminarSolicitud(id: number) {
  await requerirSesion();
  await db.delete(solicitudes).where(eq(solicitudes.id, id));
  redirect("/panel");
}
