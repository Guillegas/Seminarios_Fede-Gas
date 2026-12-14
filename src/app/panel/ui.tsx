import type { Estado } from "@/db/schema";

export const ESTADOS: { valor: Estado; etiqueta: string; clase: string }[] = [
  { valor: "pendiente", etiqueta: "Por revisar", clase: "text-bone border-bone/50" },
  { valor: "contactado", etiqueta: "Contactado", clase: "text-teal border-teal/50" },
  { valor: "aceptado", etiqueta: "Confirmado", clase: "text-[#9fbf8f] border-[#9fbf8f]/50" },
  { valor: "descartado", etiqueta: "Descartado", clase: "text-bone-dim/70 border-line" },
];

export function EstadoBadge({ estado }: { estado: Estado }) {
  const info = ESTADOS.find((e) => e.valor === estado) ?? ESTADOS[0];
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

/** Teléfono para wa.me: solo dígitos y con prefijo de país (si son 9 cifras españolas, se añade 34) */
export function telefonoWhatsApp(telefono: string) {
  let t = telefono.replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "");
  if (/^[6789]\d{8}$/.test(t)) t = `34${t}`;
  return t;
}

/** Enlace de WhatsApp con un mensaje ya escrito */
export function enlaceWhatsApp(telefono: string, mensaje: string) {
  return `https://wa.me/${telefonoWhatsApp(telefono)}?text=${encodeURIComponent(mensaje)}`;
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

/** Barra de ocupación de un fin de semana */
export function BarraPlazas({ ocupadas, plazas }: { ocupadas: number; plazas: number }) {
  return (
    <span aria-label={`${ocupadas} de ${plazas} plazas confirmadas`} className="flex gap-1">
      {Array.from({ length: Math.max(plazas, ocupadas) }, (_, i) => (
        <span
          key={i}
          className={`h-2 flex-1 ${i < ocupadas ? (i < plazas ? "bg-gold" : "bg-blood") : "bg-line"}`}
        />
      ))}
    </span>
  );
}

/** Formulario de crear/editar fin de semana (se reutiliza en la ficha del finde) */
export function FormFinde({
  accion,
  valores,
}: {
  accion: (fd: FormData) => Promise<void>;
  valores?: { nombre: string; fechaInicio: string; fechaFin: string; plazas: number; abierto: boolean };
}) {
  return (
    <form action={accion} className="mt-4 space-y-4">
      <div>
        <label htmlFor="nombre" className="label">Nombre</label>
        <input id="nombre" name="nombre" required defaultValue={valores?.nombre ?? ""} placeholder="2º fin de semana de abril" className="field" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="fechaInicio" className="label">Sábado</label>
          <input id="fechaInicio" name="fechaInicio" type="date" required defaultValue={valores?.fechaInicio} className="field [color-scheme:dark]" />
        </div>
        <div>
          <label htmlFor="fechaFin" className="label">Domingo</label>
          <input id="fechaFin" name="fechaFin" type="date" required defaultValue={valores?.fechaFin} className="field [color-scheme:dark]" />
        </div>
      </div>
      <div className="grid grid-cols-2 items-end gap-4">
        <div>
          <label htmlFor="plazas" className="label">Plazas</label>
          <input id="plazas" name="plazas" type="number" min={1} max={50} required defaultValue={valores?.plazas ?? 5} className="field" />
        </div>
        <label className="flex cursor-pointer items-center gap-3 pb-3 text-sm">
          <input type="checkbox" name="abierto" defaultChecked={valores?.abierto ?? true} className="size-5 accent-gold" />
          Abierto a solicitudes
        </label>
      </div>
      {!valores && (
        <label className="flex cursor-pointer items-start gap-3 text-sm">
          <input type="checkbox" name="actual" className="mt-0.5 size-5 shrink-0 accent-gold" />
          <span>
            Marcar como finde actual
            <span className="mt-0.5 block text-xs text-bone-dim">
              Sus fechas sustituyen a las de ahora en la web, la imagen para compartir y el PDF que reciben los nuevos
              solicitantes.
            </span>
          </span>
        </label>
      )}
      <button className="h-11 w-full bg-bone text-[15px] font-medium text-ink">
        {valores ? "Guardar cambios" : "Crear fin de semana"}
      </button>
    </form>
  );
}
