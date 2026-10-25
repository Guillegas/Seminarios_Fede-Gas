import { boolean, pgEnum, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const estadoEnum = pgEnum("estado", [
  "pendiente",
  "contactado",
  "aceptado",
  "descartado",
]);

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
  notas: text("notas"),
});

export type Solicitud = typeof solicitudes.$inferSelect;
export type Estado = (typeof estadoEnum.enumValues)[number];
