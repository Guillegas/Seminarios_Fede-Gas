"use server";

import { and, asc, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { ESTADOS_CON_PLAZA, consultas, estadoEnum, finesSemana, solicitudes } from "@/db/schema";
import { enviarPlazaConfirmada, enviarRespuestaDuda } from "@/lib/email";
import { TAG_PLAZAS, fechasLargas } from "@/lib/plazas";
import { EDICION, SEMINARIO } from "@/lib/site";
import { cerrarSesion, iniciarSesion, passwordCorrecta, requerirSesion } from "@/lib/session";

export async function login(_prev: { error?: string; ok?: boolean }, formData: FormData): Promise<{ error?: string; ok?: boolean }> {
  const password = String(formData.get("password") ?? "");
  if (!passwordCorrecta(password)) return { error: "Contraseña incorrecta" };
  await iniciarSesion();
  // La navegación al panel la hace el cliente con una carga completa: si redirigimos aquí,
  // el router puede reutilizar el /panel cacheado de antes del login (que manda otra vez al login)
  return { ok: true };
}

export async function logout() {
  await cerrarSesion();
  redirect("/panel/login");
}

const actualizacionSchema = z.object({
  estado: z.enum(estadoEnum.enumValues),
  finSemanaId: z.coerce.number().int().positive().nullable(),
  notas: z.string().max(5000),
});

export async function actualizarSolicitud(id: number, formData: FormData) {
  await requerirSesion();
  const datos = actualizacionSchema.parse({
    estado: formData.get("estado"),
    finSemanaId: formData.get("finSemanaId") || null,
    notas: formData.get("notas") ?? "",
  });

  // No dejamos asignar a alguien a un fin de semana lleno (salvo que ya estuviera en él)
  if (datos.finSemanaId && ESTADOS_CON_PLAZA.includes(datos.estado)) {
    const finde = await db.query.finesSemana.findFirst({ where: eq(finesSemana.id, datos.finSemanaId) });
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(solicitudes)
      .where(
        and(
          eq(solicitudes.finSemanaId, datos.finSemanaId),
          inArray(solicitudes.estado, ESTADOS_CON_PLAZA),
          ne(solicitudes.id, id),
        ),
      );
    if (finde && n >= finde.plazas) {
      redirect(`/panel/${id}?error=lleno`);
    }
  }

  await db
    .update(solicitudes)
    .set({ estado: datos.estado, finSemanaId: datos.finSemanaId, notas: datos.notas || null })
    .where(eq(solicitudes.id, id));
  updateTag(TAG_PLAZAS);
  redirect(`/panel/${id}?ok=1`);
}

/** Último día para pagar la reserva, p. ej. "sábado 19 de diciembre" */
function limiteReserva(desde: Date) {
  const limite = new Date(desde.getTime() + SEMINARIO.diasReserva * 24 * 60 * 60 * 1000);
  return limite.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Madrid" });
}

type Solicitud = typeof solicitudes.$inferSelect;

/** Fechas para el email: las del finde asignado o, si no tiene, las del finde actual de la web */
async function fechasPara(s: Solicitud) {
  const asignado = s.finSemanaId
    ? await db.query.finesSemana.findFirst({ where: eq(finesSemana.id, s.finSemanaId) })
    : undefined;
  const finde = asignado ?? (await db.query.finesSemana.findFirst({ where: eq(finesSemana.actual, true) }));
  return { asignado, fechas: finde ? fechasLargas(finde) : EDICION.texto };
}

async function mandarPlazaConfirmada(s: Solicitud, fechas: string, ahora: Date) {
  await enviarPlazaConfirmada({
    solicitudId: s.id,
    nombre: s.nombre,
    email: s.email,
    fechas,
    limiteReserva: limiteReserva(ahora),
  });
}

/**
 * Envía el email de plaza confirmada (PDF 2).
 * Con finde asignado la marca como Confirmado (ocupa plaza); sin finde, como Contactado
 * (usa las fechas del finde actual y no ocupa plaza hasta que se le asigne a mano).
 */
export async function enviarConfirmacionPlaza(id: number) {
  await requerirSesion();
  const s = await db.query.solicitudes.findFirst({ where: eq(solicitudes.id, id) });
  if (!s) redirect("/panel");
  const { asignado, fechas } = await fechasPara(s);

  // Si tiene finde y aún no estaba confirmada, comprobamos que quede hueco
  if (asignado && !ESTADOS_CON_PLAZA.includes(s.estado)) {
    const [{ n }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(solicitudes)
      .where(and(eq(solicitudes.finSemanaId, asignado.id), inArray(solicitudes.estado, ESTADOS_CON_PLAZA)));
    if (n >= asignado.plazas) redirect(`/panel/${id}?error=lleno`);
  }

  const ahora = new Date();
  try {
    await mandarPlazaConfirmada(s, fechas, ahora);
  } catch (e) {
    console.error("Error enviando plaza confirmada", e);
    redirect(`/panel/${id}?error=envio`);
  }
  const estado = asignado ? "aceptado" : s.estado === "aceptado" ? "aceptado" : "contactado";
  await db.update(solicitudes).set({ estado, confirmacionEnviadaAt: ahora }).where(eq(solicitudes.id, id));
  updateTag(TAG_PLAZAS);
  redirect(`/panel/${id}?enviada=1`);
}

/**
 * Envía la confirmación a todas las solicitudes Por revisar o Contactado que aún no la tienen
 * y las deja como Contactado (no ocupan plaza ni se les toca el finde).
 */
export async function enviarConfirmacionATodos() {
  await requerirSesion();
  const destinatarios = await db
    .select()
    .from(solicitudes)
    .where(and(inArray(solicitudes.estado, ["pendiente", "contactado"]), isNull(solicitudes.confirmacionEnviadaAt)))
    .orderBy(asc(solicitudes.createdAt));

  let enviadas = 0;
  const fallidas: string[] = [];
  for (const s of destinatarios) {
    const ahora = new Date();
    try {
      const { fechas } = await fechasPara(s);
      await mandarPlazaConfirmada(s, fechas, ahora);
      await db
        .update(solicitudes)
        .set({ estado: "contactado", confirmacionEnviadaAt: ahora })
        .where(eq(solicitudes.id, s.id));
      enviadas++;
    } catch (e) {
      console.error(`Error enviando plaza confirmada a la solicitud ${s.id}`, e);
      fallidas.push(s.nombre);
    }
    // Resend limita los envíos por segundo
    await new Promise((r) => setTimeout(r, 700));
  }
  updateTag(TAG_PLAZAS);
  const q = new URLSearchParams({ enviadas: String(enviadas) });
  if (fallidas.length) q.set("fallidas", fallidas.join(", "));
  redirect(`/panel?${q}`);
}

export async function eliminarSolicitud(id: number) {
  await requerirSesion();
  await db.delete(solicitudes).where(eq(solicitudes.id, id));
  updateTag(TAG_PLAZAS);
  redirect("/panel");
}

const findeSchema = z
  .object({
    nombre: z.string().trim().min(1, "Ponle un nombre").max(120),
    fechaInicio: z.iso.date("Fecha de inicio no válida"),
    fechaFin: z.iso.date("Fecha de fin no válida"),
    plazas: z.coerce.number().int().min(1).max(50),
    abierto: z.boolean(),
  })
  .refine((f) => f.fechaFin >= f.fechaInicio, "La fecha de fin no puede ser anterior a la de inicio");

function leerFinde(formData: FormData) {
  return findeSchema.safeParse({
    nombre: formData.get("nombre"),
    fechaInicio: formData.get("fechaInicio"),
    fechaFin: formData.get("fechaFin"),
    plazas: formData.get("plazas"),
    abierto: formData.get("abierto") === "on",
  });
}

export async function crearFinde(formData: FormData) {
  await requerirSesion();
  const r = leerFinde(formData);
  if (!r.success) redirect(`/panel?error=${encodeURIComponent(r.error.issues[0].message)}`);
  const [nuevo] = await db.insert(finesSemana).values(r.data).returning({ id: finesSemana.id });
  if (formData.get("actual") === "on") await ponerActual(nuevo.id);
  updateTag(TAG_PLAZAS);
  redirect(`/panel/findes/${nuevo.id}`);
}

export async function actualizarFinde(id: number, formData: FormData) {
  await requerirSesion();
  const r = leerFinde(formData);
  if (!r.success) redirect(`/panel/findes/${id}?error=${encodeURIComponent(r.error.issues[0].message)}`);
  await db.update(finesSemana).set(r.data).where(eq(finesSemana.id, id));
  updateTag(TAG_PLAZAS);
  redirect(`/panel/findes/${id}?ok=1`);
}

/** Deja un único finde como actual */
async function ponerActual(id: number) {
  await db.transaction(async (tx) => {
    await tx.update(finesSemana).set({ actual: false }).where(ne(finesSemana.id, id));
    await tx.update(finesSemana).set({ actual: true, abierto: true }).where(eq(finesSemana.id, id));
  });
}

/** Marca el finde como actual: sus fechas pasan a la web, la imagen para compartir y el PDF de solicitud */
export async function marcarActual(id: number) {
  await requerirSesion();
  await ponerActual(id);
  updateTag(TAG_PLAZAS);
  redirect(`/panel/findes/${id}?actual=1`);
}

export async function eliminarFinde(id: number) {
  await requerirSesion();
  // Las solicitudes asignadas quedan sin fin de semana (no se borran)
  await db.delete(finesSemana).where(eq(finesSemana.id, id));
  updateTag(TAG_PLAZAS);
  redirect("/panel");
}

export async function responderDuda(id: number, formData: FormData) {
  await requerirSesion();
  const respuesta = z.string().trim().min(2).max(8000).safeParse(formData.get("respuesta"));
  if (!respuesta.success) redirect(`/panel/dudas/${id}?error=vacia`);

  const d = await db.query.consultas.findFirst({ where: eq(consultas.id, id) });
  if (!d) redirect("/panel");

  try {
    await enviarRespuestaDuda({ ...d, respuesta: respuesta.data });
  } catch (e) {
    console.error("Error enviando respuesta", e);
    redirect(`/panel/dudas/${id}?error=envio`);
  }
  await db.update(consultas).set({ respuesta: respuesta.data, respondidaAt: new Date() }).where(eq(consultas.id, id));
  redirect(`/panel/dudas/${id}?ok=1`);
}

export async function eliminarDuda(id: number) {
  await requerirSesion();
  await db.delete(consultas).where(eq(consultas.id, id));
  redirect("/panel");
}
