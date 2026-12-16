import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { db } from "@/db";
import { solicitudes } from "@/db/schema";
import { fechasCortas, fechasLargas, findesConPlazas } from "@/lib/plazas";
import { EDICION } from "@/lib/site";
import { requerirSesion } from "@/lib/session";
import { actualizarSolicitud, eliminarSolicitud, enviarConfirmacionPlaza } from "../actions";
import { ESTADOS, EstadoBadge, enlacePortfolio, enlaceWhatsApp, formatearFecha, telefonoWhatsApp } from "../ui";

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

  const [s, findes, { error, ok, enviada }] = await Promise.all([
    db.query.solicitudes.findFirst({ where: eq(solicitudes.id, id) }),
    findesConPlazas(),
    searchParams,
  ]);
  if (!s) notFound();
  const findeActual = findes.find((f) => f.id === s.finSemanaId);

  const telefonoWa = telefonoWhatsApp(s.telefono);
  const pila = s.nombre.trim().split(/\s+/)[0];
  const findeWeb = findes.find((f) => f.actual);
  const fechas = findeActual ? fechasLargas(findeActual) : findeWeb ? fechasLargas(findeWeb) : EDICION.texto;
  // Mensajes de WhatsApp que manda Fede desde su móvil (se pueden retocar antes de enviar)
  const waAceptado = `¡Hola, ${pila}! Soy Fede Gas. He revisado tu trabajo y tienes plaza en el seminario del ${fechas} 🔥\n\nTe acabo de enviar un email con la confirmación y los pasos para reservar tu plaza: échale un vistazo a tu bandeja de entrada (y a la carpeta de spam, por si acaso).\n\n¡Nos vemos pronto!`;
  const waNoAceptado = `¡Hola, ${pila}! Soy Fede Gas. Gracias por tu interés en el seminario y por enseñarme tu trabajo. Lo he revisado con calma y esta vez no encaja con el grupo que estamos formando, pero te tengo en cuenta para próximas fechas. ¡Un abrazo y a seguir dándole!`;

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

      <section className="mt-8 border border-line p-4">
        <h2 className="label">Comunicar la decisión</h2>

        <p className="mt-3 text-sm text-bone-dim">
          <strong className="text-bone">Si entra:</strong> 1) envía la confirmación (email + PDF con el Bizum y la
          dirección) y 2) avísale por WhatsApp para que mire su correo.
        </p>
        {s.confirmacionEnviadaAt && (
          <p className="mt-3 text-sm text-[#9fbf8f]">
            Confirmación enviada el {formatearFecha(s.confirmacionEnviadaAt)}.
          </p>
        )}
        <form action={enviarConfirmacionPlaza.bind(null, s.id)} className="mt-3">
          <button className="h-12 w-full bg-gold text-[15px] font-medium text-ink">
            {s.confirmacionEnviadaAt ? "Reenviar confirmación de plaza" : "1 · Enviar confirmación de plaza"}
          </button>
          <p className="mt-2 text-xs text-bone-dim">
            {findeActual
              ? "Tiene finde asignado: quedará como Confirmado y ocupará plaza."
              : `Sin finde asignado: se le envía con las fechas del ${fechas} y queda como Contactado (no ocupa plaza).`}
          </p>
        </form>
        <a
          href={enlaceWhatsApp(s.telefono, waAceptado)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex h-12 items-center justify-center border border-[#9fbf8f] text-[15px] text-[#9fbf8f]"
        >
          2 · WhatsApp: ha entrado
        </a>

        <p className="mt-5 text-sm text-bone-dim">
          <strong className="text-bone">Si no entra:</strong> mándale este WhatsApp y márcala como Descartado.
        </p>
        <a
          href={enlaceWhatsApp(s.telefono, waNoAceptado)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 flex h-12 items-center justify-center border border-line text-[15px] text-bone-dim"
        >
          WhatsApp: no ha entrado
        </a>
      </section>

      {enviada && (
        <p role="status" className="mt-8 border-l-2 border-[#9fbf8f] pl-4 text-sm">
          Confirmación enviada a {s.email}. Ahora avísale por WhatsApp.
        </p>
      )}
      {error === "envio" && (
        <p role="alert" className="mt-8 border-l-2 border-blood pl-4 text-sm">
          No se ha podido enviar el email. Inténtalo de nuevo en unos minutos.
        </p>
      )}
      {error === "sinfinde" && (
        <p role="alert" className="mt-8 border-l-2 border-blood pl-4 text-sm">
          Asígnale un fin de semana antes de enviar la confirmación.
        </p>
      )}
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
                {fechasCortas(f)} · {f.ocupadas}/{f.plazas} confirmadas{f.abierto ? "" : " · cerrado"}
              </option>
            ))}
          </select>
          <p className="mt-2 text-xs text-bone-dim">
            Solo ocupa plaza quien está Confirmado. Puedes asignar o cambiar el fin de semana cuando quieras.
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
