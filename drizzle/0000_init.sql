CREATE TYPE "public"."estado" AS ENUM('pendiente', 'contactado', 'aceptado', 'descartado');--> statement-breakpoint
CREATE TYPE "public"."modalidad" AS ENUM('individual', 'equipo');--> statement-breakpoint
CREATE TABLE "solicitudes" (
	"id" serial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"nombre" text NOT NULL,
	"email" text NOT NULL,
	"telefono" text NOT NULL,
	"ciudad" text NOT NULL,
	"portfolio" text NOT NULL,
	"estilo" text NOT NULL,
	"objetivos" text NOT NULL,
	"modalidad" "modalidad" NOT NULL,
	"disponibilidad" text,
	"acepta_privacidad" boolean NOT NULL,
	"estado" "estado" DEFAULT 'pendiente' NOT NULL,
	"notas" text
);
