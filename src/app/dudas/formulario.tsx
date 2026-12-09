"use client";

import Link from "next/link";
import { useActionState } from "react";
import { type EstadoDuda, enviarDuda } from "./actions";

export function FormularioDudas({
  token,
  nombre,
  email,
}: {
  token?: string;
  nombre?: string;
  email?: string;
}) {
  const [estado, accion, enviando] = useActionState<EstadoDuda, FormData>(enviarDuda, { ok: false });

  if (estado.ok) {
    return (
      <div className="mt-10 rounded-2xl border border-line p-6">
        <p className="display text-2xl">Mensaje recibido</p>
        <p className="mt-3 text-bone-dim">
          Gracias. Te responderemos por email lo antes posible. Revisa también la carpeta de spam o promociones.
        </p>
        <Link href="/" className="mt-6 inline-block text-sm underline underline-offset-4">
          Volver a la web
        </Link>
      </div>
    );
  }

  const v = estado.valores;
  const error = (campo: "nombre" | "email" | "mensaje") =>
    estado.errores?.[campo] && (
      <p className="mt-2 text-sm text-gold" role="alert">
        {estado.errores[campo]}
      </p>
    );

  return (
    <form action={accion} className="mt-10 space-y-8" noValidate>
      {token && <input type="hidden" name="t" value={token} />}
      <input type="text" name="web" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <label className="block">
        <span className="label">Nombre</span>
        <input name="nombre" className="field" autoComplete="name" defaultValue={v?.nombre ?? nombre} required />
        {error("nombre")}
      </label>

      <label className="block">
        <span className="label">Email</span>
        <input
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          className="field"
          placeholder="tu@email.com"
          defaultValue={v?.email ?? email}
          required
        />
        {error("email")}
      </label>

      <label className="block">
        <span className="label">Tu duda</span>
        <textarea
          name="mensaje"
          rows={6}
          className="field resize-y"
          placeholder="Escribe aquí lo que quieras preguntarnos"
          defaultValue={v?.mensaje}
          required
        />
        {error("mensaje")}
      </label>

      {estado.mensaje && (
        <p role="alert" className="border-l-2 border-blood pl-4 text-sm">
          {estado.mensaje}
        </p>
      )}

      <button
        disabled={enviando}
        className="flex h-14 w-full items-center justify-between rounded-full bg-gold px-6 text-[15px] font-medium text-ink transition-colors hover:bg-bone disabled:opacity-50 sm:w-80"
      >
        {enviando ? "Enviando…" : "Enviar duda"} <span aria-hidden>→</span>
      </button>
    </form>
  );
}
