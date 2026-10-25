"use client";

import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [estado, accion, enviando] = useActionState(login, {});

  return (
    <main className="flex flex-1 items-center justify-center px-5">
      <form action={accion} className="w-full max-w-sm space-y-6">
        <h1 className="font-display text-4xl">Panel</h1>
        <div>
          <label htmlFor="password" className="label block">
            Contraseña
          </label>
          <input id="password" name="password" type="password" autoComplete="current-password" autoFocus className="field" />
          {estado.error && <p className="mt-2 text-sm text-blood">{estado.error}</p>}
        </div>
        <button
          disabled={enviando}
          className="h-12 w-full bg-bone text-[15px] font-medium text-ink disabled:opacity-50"
        >
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </main>
  );
}
