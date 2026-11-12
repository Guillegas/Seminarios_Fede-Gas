import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/db";
import { solicitudes } from "@/db/schema";
import { fechasCortas, findesConPlazas } from "@/lib/plazas";
import { requerirSesion } from "@/lib/session";
import { actualizarSolicitud, eliminarSolicitud } from "../actions";
import { ESTADOS, EstadoBadge, enlacePortfolio, formatearFecha } from "../ui";

export const metadata: Metadata = {
  title: "Solicitud",
  robots: { index: false, follow: false },
};

export default function SolicitudPage({ params, searchParams }: PageProps<"/panel/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:px-8">
      <Link href="/panel" className="text-sm text-bone-dim underline underline-offset-4">
        ← Todas las solicitudes
      </Link>
      <Suspense fallback={<p className="mt-8 text-bone-dim">Cargando…</p>}>
        <Detalle params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Detalle({ params, searchParams }: Pick<PageProps<"/panel/[id]">, "params" | "searchParams">) {
  await requerirSesion();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();

  const [s, findes, { error, ok }] = await Promise.all([
    db.query.solicitudes.findFirst({ where: eq(solicitudes.id, id) }),
    findesConPlazas(),
    searchParams,
  ]);
  if (!s) notFound();
  const findeActual = findes.find((f) => f.id === s.finSemanaId);

  const telefonoWa = s.telefono.replace(/[^\d+]/g, "").replace(/^\+/, "");

  return (
    <>
      <div className="mt-6 flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl leading-none">{s.nombre}</h1>
          <p className="mt-2 text-sm text-bone-dim">Recibida el {formatearFecha(s.createdAt)}</p>
          <p className="mt-1 text-sm">
            {findeActual ? (
              <Link href={`/panel/findes/${findeActual.id}`} className="text-gold underline underline-offset-4">
                Finde {fechasCortas(findeActual)}
              </Link>
            ) : (
              <span className="text-bone-dim">Sin fin de semana asignado</span>
            )}
          </p>
        </div>
        <EstadoBadge estado={s.estado} />
      </div>

      <a
        href={enlacePortfolio(s.portfolio)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex h-12 items-center justify-between border border-bone px-4 text-[15px]"
      >
        Ver portfolio / Instagram <span aria-hidden>↗</span>
      </a>

      <dl className="mt-6 divide-y divide-line border-y border-line">
        {[
          ["Email", <a key="e" href={`mailto:${s.email}`} className="underline underline-offset-4">{s.email}</a>],
          [
            "Teléfono",
            <span key="t" className="flex flex-wrap gap-x-4">
              <a href={`tel:${s.telefono}`} className="underline underline-offset-4">{s.telefono}</a>
              <a href={`https://wa.me/${telefonoWa}`} target="_blank" rel="noopener noreferrer" className="text-teal underline underline-offset-4">
                WhatsApp
              </a>
            </span>,
          ],
          ["Ciudad", s.ciudad],
          ["Portfolio", s.portfolio],
          ["Estilo", s.estilo],
          ["Quiere aprender", s.objetivos],
        ].map(([etiqueta, valor]) => (
          <div key={String(etiqueta)} className="py-3">
            <dt className="label">{etiqueta}</dt>
            <dd className="mt-1 whitespace-pre-wrap break-words">{valor}</dd>
          </div>
        ))}
      </dl>

      {error === "lleno" && (
        <p role="alert" className="mt-8 border-l-2 border-blood pl-4 text-sm">
          Ese fin de semana ya está completo. Libera una plaza o amplía las plazas del fin de semana.
        </p>
      )}
      {ok && <p role="status" className="mt-8 border-l-2 border-[#9fbf8f] pl-4 text-sm">Cambios guardados.</p>}

      <form action={actualizarSolicitud.bind(null, s.id)} className="mt-8 space-y-5">
        <div>
          <label htmlFor="finSemanaId" className="label">Fin de semana</label>
          <select
            id="finSemanaId"
            name="finSemanaId"
            defaultValue={s.finSemanaId ?? ""}
            className="field [color-scheme:dark]"
          >
            <option value="">Sin asignar</option>
            {findes.map((f) => (
              <option key={f.id} value={f.id}>
                {fechasCortas(f)} · {f.ocupadas}/{f.plazas} ocupadas{f.abierto ? "" : " · cerrado"}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-bone-dim">
            Ocupan plaza: Por revisar, Contactado y Confirmado. Lista de espera y Descartado la liberan.
          </p>
        </div>
        <fieldset>
          <legend className="label mb-2">Estado</legend>
          <div className="grid grid-cols-2 gap-2">
            {ESTADOS.map((e) => (
              <label key={e.valor} className="cursor-pointer">
                <input type="radio" name="estado" value={e.valor} defaultChecked={s.estado === e.valor} className="peer sr-only" />
                <span className="block border border-line px-3 py-2 text-center text-sm text-bone-dim peer-checked:border-bone peer-checked:bg-bone/5 peer-checked:text-bone">
                  {e.etiqueta}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="notas" className="label">
            Notas internas
          </label>
          <textarea id="notas" name="notas" rows={5} defaultValue={s.notas ?? ""} className="field resize-y" />
        </div>
        <button className="h-12 w-full bg-bone text-[15px] font-medium text-ink">Guardar</button>
      </form>

      <details className="mt-10 border-t border-line pt-6">
        <summary className="cursor-pointer text-sm text-bone-dim">Eliminar solicitud</summary>
        <form action={eliminarSolicitud.bind(null, s.id)} className="mt-4">
          <p className="text-sm text-bone-dim">Se borrará definitivamente (p. ej. si lo pide el interesado).</p>
          <button className="mt-3 h-10 border border-blood px-4 text-sm text-blood">Sí, eliminar definitivamente</button>
        </form>
      </details>
    </>
  );
}
