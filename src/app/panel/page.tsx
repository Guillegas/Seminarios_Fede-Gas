import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { type Estado, consultas, solicitudes } from "@/db/schema";
import { fechasCortas, fechasLargas, findesConPlazas } from "@/lib/plazas";
import { EDICION } from "@/lib/site";
import { requerirSesion } from "@/lib/session";
import { BotonEnvio } from "./boton-envio";
import { crearFinde, enviarConfirmacionATodos, logout } from "./actions";
import { BarraPlazas, ESTADOS, EstadoBadge, FormFinde, enlacePortfolio, formatearFecha } from "./ui";

export const metadata: Metadata = {
  title: "Panel de solicitudes",
  robots: { index: false, follow: false },
};

export default function Panel({ searchParams }: PageProps<"/panel">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-8">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Panel</h1>
        <form action={logout}>
          <button className="text-sm text-bone-dim underline underline-offset-4">Salir</button>
        </form>
      </header>
      <Suspense fallback={<p className="mt-8 text-bone-dim">Cargando…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/panel">, "searchParams">) {
  await requerirSesion();
  const params = await searchParams;
  const estado = ESTADOS.some((e) => e.valor === params.estado) ? (params.estado as Estado) : undefined;
  const findeFiltro = params.finde === "sin" ? "sin" : Number(params.finde) || undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  const enviadas = typeof params.enviadas === "string" ? Number(params.enviadas) : undefined;
  const fallidas = typeof params.fallidas === "string" ? params.fallidas : undefined;

  const [findes, todas, dudas] = await Promise.all([
    findesConPlazas(),
    db.select().from(solicitudes).orderBy(desc(solicitudes.createdAt)),
    db.select().from(consultas).orderBy(desc(consultas.createdAt)),
  ]);
  const dudasPendientes = dudas.filter((d) => !d.respondidaAt);
  const sinConfirmacion = todas.filter(
    (s) => (s.estado === "pendiente" || s.estado === "contactado") && !s.confirmacionEnviadaAt,
  );
  const findeWeb = findes.find((f) => f.actual);
  const fechasWeb = findeWeb ? fechasLargas(findeWeb) : EDICION.texto;

  const filas = todas.filter(
    (s) =>
      (!estado || s.estado === estado) &&
      (findeFiltro === undefined || (findeFiltro === "sin" ? s.finSemanaId === null : s.finSemanaId === findeFiltro)),
  );
  const nombreFinde = new Map(findes.map((f) => [f.id, fechasCortas(f)]));

  const recuento = (valor: Estado) => todas.filter((s) => s.estado === valor).length;
  const href = (cambios: Record<string, string | undefined>) => {
    const q = new URLSearchParams();
    const base = { estado, finde: findeFiltro === undefined ? undefined : String(findeFiltro), ...cambios };
    for (const [k, v] of Object.entries(base)) if (v) q.set(k, v);
    const s = q.toString();
    return s ? `/panel?${s}` : "/panel";
  };
  const chip = (activo: boolean) =>
    `shrink-0 border px-3 py-1.5 text-sm ${activo ? "border-bone bg-bone/5 text-bone" : "border-line text-bone-dim"}`;

  return (
    <>
      {error && <p role="alert" className="mt-6 border-l-2 border-blood pl-4 text-sm">{error}</p>}

      {enviadas !== undefined && (
        <p role="status" className="mt-6 border-l-2 border-[#9fbf8f] pl-4 text-sm">
          Confirmación enviada a {enviadas} {enviadas === 1 ? "persona" : "personas"}. Han quedado como Contactado.
        </p>
      )}
      {fallidas && (
        <p role="alert" className="mt-3 border-l-2 border-blood pl-4 text-sm">
          No se pudo enviar a: {fallidas}. Vuelve a pulsar el botón en unos minutos para reintentarlo.
        </p>
      )}

      {/* ENVÍO DE CONFIRMACIONES */}
      {sinConfirmacion.length > 0 && (
        <section className="mt-8 border border-gold/40 p-4">
          <h2 className="label">Confirmación por email</h2>
          <p className="mt-3 text-sm text-bone-dim">
            <strong className="text-bone">{sinConfirmacion.length}</strong>{" "}
            {sinConfirmacion.length === 1 ? "solicitud" : "solicitudes"} (Por revisar o Contactado) aún no{" "}
            {sinConfirmacion.length === 1 ? "tiene" : "tienen"} la confirmación de plaza. Se envía el email con el PDF
            (Bizum y dirección) con las fechas del {fechasWeb}, o las de su finde si ya tiene uno, y quedan como
            Contactado. No ocupan plaza hasta que les asignes finde y los marques como Confirmado.
          </p>
          <details className="mt-3">
            <summary className="flex h-12 cursor-pointer list-none items-center justify-center bg-gold text-[15px] font-medium text-ink">
              Enviar confirmación a todos ({sinConfirmacion.length})
            </summary>
            <p className="mt-3 text-sm">
              Se enviará a: {sinConfirmacion.map((s) => s.nombre.trim().split(/\s+/)[0]).join(", ")}.
            </p>
            <form action={enviarConfirmacionATodos} className="mt-3">
              <BotonEnvio enviando="Enviando… no cierres esta página" className="h-12 w-full border border-gold text-[15px] text-gold">
                Sí, enviar ahora (tarda alrededor de un minuto)
              </BotonEnvio>
            </form>
          </details>
        </section>
      )}

      {/* FINES DE SEMANA */}
      <section className="mt-8">
        <h2 className="label">Fines de semana</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {findes.map((f) => (
            <li key={f.id}>
              <Link href={`/panel/findes/${f.id}`} className="block border border-line p-4 hover:border-bone">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-2xl leading-tight">{fechasCortas(f)}</p>
                    <p className="text-sm text-bone-dim">
                      {f.nombre}
                      {f.actual && <span className="ml-2 text-gold">· Actual en la web</span>}
                    </p>
                  </div>
                  <span
                    className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] ${
                      !f.abierto
                        ? "border-line text-bone-dim"
                        : f.libres === 0
                          ? "border-blood/60 text-blood"
                          : "border-[#9fbf8f]/50 text-[#9fbf8f]"
                    }`}
                  >
                    {!f.abierto ? "Cerrado" : f.libres === 0 ? "Completo" : "Abierto"}
                  </span>
                </div>
                <div className="mt-4">
                  <BarraPlazas ocupadas={f.ocupadas} plazas={f.plazas} />
                  <p className="mt-2 text-sm">
                    {f.ocupadas} / {f.plazas} confirmadas · <span className="text-bone-dim">{f.libres} libres</span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
          <li>
            <details className="border border-dashed border-line p-4">
              <summary className="cursor-pointer text-sm text-bone-dim">+ Abrir un nuevo fin de semana</summary>
              <FormFinde accion={crearFinde} />
            </details>
          </li>
        </ul>
      </section>

      {/* DUDAS */}
      <section className="mt-8 border border-line p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="label">Dudas</h2>
          <span className={`text-sm ${dudasPendientes.length ? "text-gold" : "text-bone-dim"}`}>
            {dudasPendientes.length} sin responder · {dudas.length} en total
          </span>
        </div>
        {dudas.length === 0 ? (
          <p className="mt-3 text-sm text-bone-dim">Todavía no ha llegado ninguna duda.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {[...dudasPendientes, ...dudas.filter((d) => d.respondidaAt)].slice(0, 8).map((d) => (
              <li key={d.id} className="relative py-3">
                <div className="flex items-start justify-between gap-3">
                  <Link href={`/panel/dudas/${d.id}`} className="min-w-0 after:absolute after:inset-0">
                    <span className="font-semibold">{d.nombre}</span>
                    <span className="mt-0.5 block truncate text-sm text-bone-dim">{d.mensaje}</span>
                  </Link>
                  <span
                    className={`shrink-0 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] ${
                      d.respondidaAt ? "border-line text-bone-dim" : "border-gold/60 text-gold"
                    }`}
                  >
                    {d.respondidaAt ? "Respondida" : "Pendiente"}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* SOLICITUDES */}
      <section className="mt-10">
        <h2 className="label">Solicitudes</h2>
        <nav className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <Link href={href({ estado: undefined })} className={chip(!estado)}>
            Todas · {todas.length}
          </Link>
          {ESTADOS.map((e) => (
            <Link key={e.valor} href={href({ estado: e.valor })} className={chip(estado === e.valor)}>
              {e.etiqueta} · {recuento(e.valor)}
            </Link>
          ))}
        </nav>
        <nav className="-mx-4 mt-1 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
          <Link href={href({ finde: undefined })} className={chip(findeFiltro === undefined)}>
            Cualquier finde
          </Link>
          {findes.map((f) => (
            <Link key={f.id} href={href({ finde: String(f.id) })} className={chip(findeFiltro === f.id)}>
              {fechasCortas(f)}
            </Link>
          ))}
          <Link href={href({ finde: "sin" })} className={chip(findeFiltro === "sin")}>
            Sin finde
          </Link>
        </nav>

        {filas.length === 0 ? (
          <p className="mt-12 text-center text-bone-dim">No hay solicitudes con este filtro.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {filas.map((s) => (
              <li key={s.id} className="relative py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/panel/${s.id}`} className="font-semibold after:absolute after:inset-0">
                      {s.nombre}
                    </Link>
                    <p className="mt-0.5 truncate text-sm text-bone-dim">
                      {s.finSemanaId ? `${nombreFinde.get(s.finSemanaId)} · ` : ""}
                      {s.ciudad} · {formatearFecha(s.createdAt)}
                    </p>
                  </div>
                  <EstadoBadge estado={s.estado} />
                </div>
                <a
                  href={enlacePortfolio(s.portfolio)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative z-10 mt-2 inline-block max-w-full truncate text-sm text-teal underline underline-offset-4"
                >
                  {s.portfolio}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
