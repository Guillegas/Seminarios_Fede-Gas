import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/db";
import { ESTADOS_CON_PLAZA, type Estado, solicitudes } from "@/db/schema";
import { fechasLargas, findesConPlazas } from "@/lib/plazas";
import { requerirSesion } from "@/lib/session";
import { actualizarFinde, eliminarFinde, marcarActual } from "../../actions";
import { BarraPlazas, EstadoBadge, FormFinde, enlacePortfolio } from "../../ui";

export const metadata: Metadata = {
  title: "Fin de semana",
  robots: { index: false, follow: false },
};

export default function FindePage({ params, searchParams }: PageProps<"/panel/findes/[id]">) {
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

const ORDEN: Estado[] = ["contactado", "pendiente", "descartado"];

async function Detalle({ params, searchParams }: Pick<PageProps<"/panel/findes/[id]">, "params" | "searchParams">) {
  await requerirSesion();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const { error, ok, actual } = await searchParams;

  const [findes, asignadas] = await Promise.all([
    findesConPlazas(),
    db.select().from(solicitudes).where(eq(solicitudes.finSemanaId, id)).orderBy(asc(solicitudes.createdAt)),
  ]);
  const f = findes.find((x) => x.id === id);
  if (!f) notFound();

  // Solo los confirmados ocupan plaza; el resto está asignado a este finde pero aún sin confirmar
  const confirmados = asignadas.filter((s) => ESTADOS_CON_PLAZA.includes(s.estado));
  const otras = asignadas
    .filter((s) => !ESTADOS_CON_PLAZA.includes(s.estado))
    .sort((a, b) => ORDEN.indexOf(a.estado) - ORDEN.indexOf(b.estado));

  return (
    <>
      {typeof error === "string" && <p role="alert" className="mt-6 border-l-2 border-blood pl-4 text-sm">{error}</p>}
      {ok && <p role="status" className="mt-6 border-l-2 border-[#9fbf8f] pl-4 text-sm">Cambios guardados.</p>}
      {actual && (
        <p role="status" className="mt-6 border-l-2 border-[#9fbf8f] pl-4 text-sm">
          Hecho: la web y los PDF ya muestran estas fechas.
        </p>
      )}

      <div className="mt-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl leading-none first-letter:uppercase">{fechasLargas(f)}</h1>
          <p className="mt-2 text-sm text-bone-dim">
            {f.nombre} · {f.abierto ? "Abierto a solicitudes" : "Cerrado a solicitudes"}
          </p>
        </div>
      </div>

      {f.actual ? (
        <p className="mt-6 border border-gold/50 bg-gold/10 p-4 text-sm">
          <span className="font-medium text-gold">Finde actual.</span> Sus fechas son las que salen en la web, la imagen
          para compartir y el PDF que reciben los nuevos solicitantes.
        </p>
      ) : (
        <form action={marcarActual.bind(null, f.id)} className="mt-6 border border-line p-4">
          <p className="text-sm text-bone-dim">
            Al marcarlo como actual, sus fechas sustituyen a las de ahora en la web, la imagen para compartir y el PDF
            de los nuevos solicitantes. Las solicitudes ya recibidas no cambian.
          </p>
          <button className="mt-3 h-11 w-full bg-gold text-[15px] font-medium text-ink">Marcar como finde actual</button>
        </form>
      )}

      <div className="mt-6 border border-line p-4">
        <BarraPlazas ocupadas={f.ocupadas} plazas={f.plazas} />
        <p className="mt-3 font-display text-2xl">
          {f.ocupadas} / {f.plazas} plazas confirmadas
        </p>
        <p className="mt-1 text-sm text-bone-dim">
          {f.libres} {f.libres === 1 ? "libre" : "libres"} · Las plazas se cubren al marcar a alguien como Confirmado
        </p>
      </div>

      <h2 className="label mt-10">Quién viene</h2>
      {confirmados.length === 0 ? (
        <p className="mt-4 text-bone-dim">Todavía no hay nadie confirmado en este fin de semana.</p>
      ) : (
        <ol className="mt-3 divide-y divide-line border-y border-line">
          {confirmados.map((s, i) => (
            <li key={s.id} className="relative flex items-start gap-4 py-4">
              <span className="font-display text-2xl leading-none text-gold">{i + 1}</span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/panel/${s.id}`} className="font-semibold after:absolute after:inset-0">
                    {s.nombre}
                  </Link>
                  <EstadoBadge estado={s.estado} />
                </div>
                <p className="mt-0.5 truncate text-sm text-bone-dim">
                  {s.ciudad} · {s.telefono}
                </p>
                <a
                  href={enlacePortfolio(s.portfolio)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 mt-1 inline-block max-w-full truncate text-sm text-teal underline underline-offset-4"
                >
                  {s.portfolio}
                </a>
              </div>
            </li>
          ))}
        </ol>
      )}

      {confirmados.length > 0 && (
        <a
          href={`mailto:?bcc=${confirmados.map((s) => encodeURIComponent(s.email)).join(",")}&subject=${encodeURIComponent(`Seminario Fede Gas · ${fechasLargas(f)}`)}`}
          className="mt-4 flex h-12 items-center justify-between border border-bone px-4 text-[15px]"
        >
          Escribir a los confirmados ({confirmados.length}) <span aria-hidden>→</span>
        </a>
      )}

      {otras.length > 0 && (
        <>
          <h2 className="label mt-10">Asignados sin confirmar</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {otras.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/panel/${s.id}`} className="text-bone-dim underline underline-offset-4">
                  {s.nombre}
                </Link>
                <EstadoBadge estado={s.estado} />
              </li>
            ))}
          </ul>
        </>
      )}

      <details className="mt-10 border-t border-line pt-6">
        <summary className="cursor-pointer text-sm text-bone-dim">Editar fin de semana (fechas, plazas, abrir/cerrar)</summary>
        <FormFinde accion={actualizarFinde.bind(null, f.id)} valores={f} />
      </details>

      <details className="mt-6 border-t border-line pt-6">
        <summary className="cursor-pointer text-sm text-bone-dim">Eliminar fin de semana</summary>
        <form action={eliminarFinde.bind(null, f.id)} className="mt-4">
          <p className="text-sm text-bone-dim">
            Las solicitudes asignadas no se borran: quedarán sin fin de semana.
          </p>
          <button className="mt-3 h-10 border border-blood px-4 text-sm text-blood">Sí, eliminar fin de semana</button>
        </form>
      </details>
    </>
  );
}
