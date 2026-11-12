import { boolean, date, integer, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const estadoEnum = pgEnum("estado", [
  "pendiente",
  "contactado",
  "aceptado",
  "descartado",
  "espera",
]);

/** Fines de semana (convocatorias) del seminario */
export const finesSemana = pgTable("fines_semana", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  nombre: text("nombre").notNull(),
  fechaInicio: date("fecha_inicio").notNull(),
  fechaFin: date("fecha_fin").notNull(),
  plazas: integer("plazas").default(5).notNull(),
  // Si está abierto, las nuevas solicitudes se asignan aquí mientras queden plazas
  abierto: boolean("abierto").default(true).notNull(),
});

export const solicitudes = pgTable("solicitudes", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  nombre: text("nombre").notNull(),
  email: text("email").notNull(),
  telefono: text("telefono").notNull(),
  ciudad: text("ciudad").notNull(),
  portfolio: text("portfolio").notNull(),
  estilo: text("estilo").notNull(),
  objetivos: text("objetivos").notNull(),
  aceptaPrivacidad: boolean("acepta_privacidad").notNull(),
  // Gestión interna desde el panel
  estado: estadoEnum("estado").default("pendiente").notNull(),
  finSemanaId: integer("fin_semana_id").references(() => finesSemana.id, { onDelete: "set null" }),
  notas: text("notas"),
});

export type Solicitud = typeof solicitudes.$inferSelect;
export type Estado = (typeof estadoEnum.enumValues)[number];
export type FinSemana = typeof finesSemana.$inferSelect;

/** Estados que ocupan plaza en un fin de semana */
export const ESTADOS_CON_PLAZA: Estado[] = ["pendiente", "contactado", "aceptado"];
