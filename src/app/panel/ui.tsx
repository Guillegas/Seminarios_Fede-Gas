import type { Estado } from "@/db/schema";

export const ESTADOS: { valor: Estado; etiqueta: string; clase: string }[] = [
  { valor: "pendiente", etiqueta: "Pendiente", clase: "text-bone border-bone/50" },
  { valor: "contactado", etiqueta: "Contactado", clase: "text-teal border-teal/50" },
  { valor: "aceptado", etiqueta: "Aceptado", clase: "text-[#9fbf8f] border-[#9fbf8f]/50" },
  { valor: "descartado", etiqueta: "Descartado", clase: "text-bone-dim/70 border-line" },
];

export function EstadoBadge({ estado }: { estado: Estado }) {
  const info = ESTADOS.find((e) => e.valor === estado)!;
  return (
    <span className={`inline-block border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.15em] ${info.clase}`}>
      {info.etiqueta}
    </span>
  );
}

/** Convierte "@usuario", "usuario" o una URL en un enlace abrible */
export function enlacePortfolio(portfolio: string) {
  const limpio = portfolio.trim();
  if (/^https?:\/\//i.test(limpio)) return limpio;
  if (/^(www\.|instagram\.com)/i.test(limpio)) return `https://${limpio}`;
  if (limpio.includes(".") && !limpio.startsWith("@")) return `https://${limpio}`;
  return `https://instagram.com/${limpio.replace(/^@/, "")}`;
}

export function formatearFecha(fecha: Date) {
  return fecha.toLocaleString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  });
}
