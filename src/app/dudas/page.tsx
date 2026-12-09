import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { solicitudes } from "@/db/schema";
import { leerToken } from "@/lib/enlace-personal";
import { FormularioDudas } from "./formulario";

export const metadata: Metadata = {
  title: "Dudas",
  description: "Escríbenos cualquier duda sobre el seminario de tatuaje a color con Fede Gas.",
  alternates: { canonical: "/dudas" },
};

export default function Dudas({ searchParams }: PageProps<"/dudas">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16">
      <Link href="/" className="text-sm text-bone-dim underline underline-offset-4">
        ← Volver
      </Link>
      <h1 className="display mt-8 text-4xl sm:text-5xl">¿Tienes dudas?</h1>
      <p className="mt-4 text-bone-dim">
        Escríbenos lo que quieras saber sobre el seminario y te responderemos por email.
      </p>
      <Suspense fallback={<FormularioDudas />}>
        <ConDatos searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// Si llega desde el enlace personal del email, rellenamos nombre y email
async function ConDatos({ searchParams }: Pick<PageProps<"/dudas">, "searchParams">) {
  const { t } = await searchParams;
  const token = typeof t === "string" ? t : undefined;
  const id = leerToken(token);
  const s = id
    ? await db.query.solicitudes.findFirst({
        where: eq(solicitudes.id, id),
        columns: { nombre: true, email: true },
      })
    : undefined;
  return <FormularioDudas token={s ? token : undefined} nombre={s?.nombre} email={s?.email} />;
}
