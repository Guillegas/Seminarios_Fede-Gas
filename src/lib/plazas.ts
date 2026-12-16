import "server-only";
import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { ESTADOS_CON_PLAZA, finesSemana, solicitudes } from "@/db/schema";
import { EDICION } from "@/lib/site";

/** Etiqueta de caché: se invalida cada vez que cambian solicitudes o fines de semana */
export const TAG_PLAZAS = "plazas";

export type FindeConPlazas = {
  id: number;
  nombre: string;
  fechaInicio: string;
  fechaFin: string;
  plazas: number;
  abierto: boolean;
  actual: boolean;
  ocupadas: number;
  libres: number;
};

export type Disponibilidad = {
  /** Fin de semana que se anuncia: el marcado como actual en el panel */
  finde: FindeConPlazas | null;
  /** Todas sus plazas están confirmadas */
  completo: boolean;
};

async function leerFindes(): Promise<FindeConPlazas[]> {
  const filas = await db
    .select({
      id: finesSemana.id,
      nombre: finesSemana.nombre,
      fechaInicio: finesSemana.fechaInicio,
      fechaFin: finesSemana.fechaFin,
      plazas: finesSemana.plazas,
      abierto: finesSemana.abierto,
      actual: finesSemana.actual,
      ocupadas: sql<number>`count(${solicitudes.id})::int`,
    })
    .from(finesSemana)
    .leftJoin(
      solicitudes,
      and(eq(solicitudes.finSemanaId, finesSemana.id), inArray(solicitudes.estado, ESTADOS_CON_PLAZA)),
    )
    .groupBy(finesSemana.id)
    .orderBy(asc(finesSemana.fechaInicio));

  return filas.map((f) => ({ ...f, libres: Math.max(0, f.plazas - f.ocupadas) }));
}

/** Para el panel: siempre datos al momento */
export async function findesConPlazas() {
  return leerFindes();
}

/** Para la web pública: cacheado y regenerado al instante cuando entra una solicitud */
export async function disponibilidadPublica(): Promise<Disponibilidad> {
  "use cache";
  cacheTag(TAG_PLAZAS);
  cacheLife("hours");

  const todos = await leerFindes();
  const abiertos = todos.filter((f) => f.abierto);
  // El marcado como actual; si no hay ninguno, el primero abierto con hueco (o el último abierto)
  const finde = todos.find((f) => f.actual) ?? abiertos.find((f) => f.libres > 0) ?? abiertos.at(-1) ?? null;
  // La web nunca anuncia el finde como completo: Fede asigna plazas a mano y abre más fechas si hace falta
  return { finde, completo: !finde };
}

export type Edicion = { texto: string; corto: string; inicio: string; fin: string };

/** Fechas del finde actual para textos, SEO e imagen para compartir (con EDICION si no hay ninguno) */
export async function edicionActual(): Promise<Edicion> {
  const { finde } = await disponibilidadPublica();
  if (!finde) return EDICION;
  return { texto: fechasTexto(finde), corto: fechasCortas(finde), inicio: finde.fechaInicio, fin: finde.fechaFin };
}

const FECHA = (iso: string, opciones: Intl.DateTimeFormatOptions) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("es-ES", { timeZone: "UTC", ...opciones });

/** "sábado 3 y domingo 4 de abril de 2027" */
export function fechasLargas(f: Pick<FindeConPlazas, "fechaInicio" | "fechaFin">) {
  const ini = FECHA(f.fechaInicio, { weekday: "long", day: "numeric" });
  const fin = FECHA(f.fechaFin, { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
  return `${ini} y ${fin}`;
}

/** "3 y 4 de abril de 2027" */
export function fechasTexto(f: Pick<FindeConPlazas, "fechaInicio" | "fechaFin">) {
  const ini = FECHA(f.fechaInicio, { day: "numeric" });
  const fin = FECHA(f.fechaFin, { day: "numeric", month: "long", year: "numeric" });
  return `${ini} y ${fin}`;
}

/** "3–4 abril" */
export function fechasCortas(f: Pick<FindeConPlazas, "fechaInicio" | "fechaFin">) {
  const ini = FECHA(f.fechaInicio, { day: "numeric" });
  const fin = FECHA(f.fechaFin, { day: "numeric", month: "long" });
  return `${ini}–${fin}`;
}

/** Para la portada: { dias: "Sáb 3 y dom 4", mes: "abril 2027" } */
export function fechasDestacadas(f: Pick<FindeConPlazas, "fechaInicio" | "fechaFin">) {
  const dia = (iso: string) => {
    const t = FECHA(iso, { weekday: "short", day: "numeric" }).replace(",", "").replace(".", "");
    return t;
  };
  const ini = dia(f.fechaInicio);
  return {
    dias: `${ini.charAt(0).toUpperCase()}${ini.slice(1)} y ${dia(f.fechaFin)}`,
    mes: FECHA(f.fechaFin, { month: "long", year: "numeric" }).replace(" de ", " "),
  };
}
