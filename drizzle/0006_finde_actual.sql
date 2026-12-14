ALTER TABLE "fines_semana" ADD COLUMN "actual" boolean DEFAULT false NOT NULL;--> statement-breakpoint
-- El primer finde que ya se anunciaba (3–4 abril) pasa a ser el actual
UPDATE "fines_semana" SET "actual" = true WHERE "id" = (SELECT "id" FROM "fines_semana" WHERE "abierto" ORDER BY "fecha_inicio" LIMIT 1);
