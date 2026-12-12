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
  // Cuándo se envió el email de plaza confirmada (PDF 2); el plazo de la reserva cuenta desde aquí
  confirmacionEnviadaAt: timestamp("confirmacion_enviada_at", { withTimezone: true }),
});

/** Dudas enviadas desde /dudas (los emails son sin respuesta: las dudas llegan por aquí) */
export const consultas = pgTable("consultas", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  // Si viene del enlace personal del email, sabemos de qué solicitud es
  solicitudId: integer("solicitud_id").references(() => solicitudes.id, { onDelete: "set null" }),
  nombre: text("nombre").notNull(),
  email: text("email").notNull(),
  mensaje: text("mensaje").notNull(),
  respuesta: text("respuesta"),
  respondidaAt: timestamp("respondida_at", { withTimezone: true }),
});

export type Consulta = typeof consultas.$inferSelect;
export type Solicitud = typeof solicitudes.$inferSelect;
export type Estado = (typeof estadoEnum.enumValues)[number];
export type FinSemana = typeof finesSemana.$inferSelect;

/** Estados que ocupan plaza en un fin de semana */
export const ESTADOS_CON_PLAZA: Estado[] = ["pendiente", "contactado", "aceptado"];
