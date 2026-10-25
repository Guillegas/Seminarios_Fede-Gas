import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { db } from "@/db";
import { type Estado, solicitudes } from "@/db/schema";
import { requerirSesion } from "@/lib/session";
import { logout } from "./actions";
import { ESTADOS, EstadoBadge, enlacePortfolio, formatearFecha } from "./ui";

export const metadata: Metadata = {
  title: "Panel de solicitudes",
  robots: { index: false, follow: false },
};

export default function Panel({ searchParams }: PageProps<"/panel">) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-8">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Solicitudes</h1>
        <form action={logout}>
          <button className="text-sm text-bone-dim underline underline-offset-4">Salir</button>
        </form>
      </header>
      <Suspense fallback={<p className="mt-8 text-bone-dim">Cargando…</p>}>
        <Listado searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Listado({ searchParams }: Pick<PageProps<"/panel">, "searchParams">) {
  await requerirSesion();
  const params = await searchParams;
  const estado = ESTADOS.some((e) => e.valor === params.estado) ? (params.estado as Estado) : undefined;

  const [filas, todas] = await Promise.all([
    db
      .select()
      .from(solicitudes)
      .where(estado ? eq(solicitudes.estado, estado) : undefined)
      .orderBy(desc(solicitudes.createdAt)),
    db.select({ estado: solicitudes.estado }).from(solicitudes),
  ]);

  const recuento = (valor: Estado) => todas.filter((s) => s.estado === valor).length;
  const href = (valor?: Estado) => (valor ? `/panel?estado=${valor}` : "/panel");

  const chip = (activo: boolean) =>
    `shrink-0 border px-3 py-1.5 text-sm ${activo ? "border-bone bg-bone/5 text-bone" : "border-line text-bone-dim"}`;

  return (
    <>
      <nav className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <Link href={href()} className={chip(!estado)}>
          Todas · {todas.length}
        </Link>
        {ESTADOS.map((e) => (
          <Link key={e.valor} href={href(e.valor)} className={chip(estado === e.valor)}>
            {e.etiqueta} · {recuento(e.valor)}
          </Link>
        ))}
      </nav>

      {filas.length === 0 ? (
        <p className="mt-12 text-center text-bone-dim">No hay solicitudes en este estado.</p>
      ) : (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {filas.map((s) => (
            <li key={s.id} className="relative py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link href={`/panel/${s.id}`} className="font-semibold after:absolute after:inset-0">
                    {s.nombre}
                  </Link>
                  <p className="mt-0.5 truncate text-sm text-bone-dim">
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
    </>
  );
}
