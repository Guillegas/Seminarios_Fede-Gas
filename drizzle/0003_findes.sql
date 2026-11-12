ALTER TYPE "public"."estado" ADD VALUE 'espera';--> statement-breakpoint
CREATE TABLE "fines_semana" (
	"id" serial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"nombre" text NOT NULL,
	"fecha_inicio" date NOT NULL,
	"fecha_fin" date NOT NULL,
	"plazas" integer DEFAULT 5 NOT NULL,
	"abierto" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "solicitudes" ADD COLUMN "fin_semana_id" integer;--> statement-breakpoint
ALTER TABLE "solicitudes" ADD CONSTRAINT "solicitudes_fin_semana_id_fines_semana_id_fk" FOREIGN KEY ("fin_semana_id") REFERENCES "public"."fines_semana"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
INSERT INTO "fines_semana" ("nombre", "fecha_inicio", "fecha_fin", "plazas", "abierto") VALUES ('1er fin de semana de abril', '2027-04-03', '2027-04-04', 5, true);
