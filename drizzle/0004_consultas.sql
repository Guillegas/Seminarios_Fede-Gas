CREATE TABLE "consultas" (
	"id" serial PRIMARY KEY NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"solicitud_id" integer,
	"nombre" text NOT NULL,
	"email" text NOT NULL,
	"mensaje" text NOT NULL,
	"respuesta" text,
	"respondida_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "consultas" ADD CONSTRAINT "consultas_solicitud_id_solicitudes_id_fk" FOREIGN KEY ("solicitud_id") REFERENCES "public"."solicitudes"("id") ON DELETE set null ON UPDATE no action;