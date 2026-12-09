import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/db";
import { consultas } from "@/db/schema";
import { requerirSesion } from "@/lib/session";
import { eliminarDuda, responderDuda } from "../../actions";
import { formatearFecha } from "../../ui";

export const metadata: Metadata = {
  title: "Duda",
  robots: { index: false, follow: false },
};

export default function DudaPage({ params, searchParams }: PageProps<"/panel/dudas/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
      <Link href="/panel" className="text-sm text-bone-dim underline underline-offset-4">
        ← Panel
      </Link>
      <Suspense fallback={<p className="mt-8 text-bone-dim">Cargando…</p>}>
        <Detalle params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

const ERRORES: Record<string, string> = {
  vacia: "Escribe una respuesta antes de enviarla.",
  envio: "No se ha podido enviar el email. Inténtalo de nuevo en unos minutos.",
};

async function Detalle({ params, searchParams }: Pick<PageProps<"/panel/dudas/[id]">, "params" | "searchParams">) {
  await requerirSesion();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [d, { error, ok }] = await Promise.all([
    db.query.consultas.findFirst({ where: eq(consultas.id, id) }),
    searchParams,
  ]);
  if (!d) notFound();

  return (
    <>
      <div className="mt-6">
        <h1 className="font-display text-4xl leading-none">{d.nombre}</h1>
        <p className="mt-2 text-sm text-bone-dim">
          {d.email} · {formatearFecha(d.createdAt)}
        </p>
        {d.solicitudId && (
          <Link href={`/panel/${d.solicitudId}`} className="mt-1 inline-block text-sm text-gold underline underline-offset-4">
            Ver su solicitud
          </Link>
        )}
      </div>

      <section className="mt-6 border border-line p-4">
        <h2 className="label">Duda</h2>
        <p className="mt-2 whitespace-pre-wrap">{d.mensaje}</p>
      </section>

      {ok && <p className="mt-6 border-l-2 border-[#9fbf8f] pl-4 text-sm">Respuesta enviada por email.</p>}
      {typeof error === "string" && ERRORES[error] && (
        <p role="alert" className="mt-6 border-l-2 border-blood pl-4 text-sm">
          {ERRORES[error]}
        </p>
      )}

      {d.respondidaAt ? (
        <section className="mt-6 border border-line p-4">
          <h2 className="label">Respondida el {formatearFecha(d.respondidaAt)}</h2>
          <p className="mt-2 whitespace-pre-wrap text-bone-dim">{d.respuesta}</p>
        </section>
      ) : (
        <form action={responderDuda.bind(null, d.id)} className="mt-6">
          <label className="block">
            <span className="label">Respuesta (se envía por email a {d.email})</span>
            <textarea name="respuesta" rows={8} required className="field mt-2 resize-y" placeholder="Hola…" />
          </label>
          <button className="mt-4 h-12 w-full bg-gold px-4 text-[15px] font-medium text-ink sm:w-64">
            Enviar respuesta
          </button>
        </form>
      )}

      <details className="mt-10 border-t border-line pt-6">
        <summary className="cursor-pointer text-sm text-bone-dim">Eliminar duda</summary>
        <form action={eliminarDuda.bind(null, d.id)} className="mt-4">
          <button className="h-10 border border-blood px-4 text-sm text-blood">Sí, eliminar definitivamente</button>
        </form>
      </details>
    </>
  );
}
