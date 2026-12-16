"use client";

import { useFormStatus } from "react-dom";

/** Botón que se desactiva mientras se envía, para no mandar dos veces el mismo email */
export function BotonEnvio({ children, enviando, className }: { children: React.ReactNode; enviando: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={`${className ?? ""} disabled:opacity-50`}>
      {pending ? enviando : children}
    </button>
  );
}
