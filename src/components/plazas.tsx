import { CtaFija } from "@/components/cta-fija";
import { PublicarDisponibilidad } from "@/components/solicitud-wizard";
import { disponibilidadPublica, fechasCortas, fechasDestacadas, fechasLargas } from "@/lib/plazas";

/** Datos de plazas que se pasan a componentes de cliente */
export type DispoCliente = {
  fechas: string;
  fechasCortas: string;
  plazas: number;
  completo: boolean;
};

async function dispoCliente(): Promise<DispoCliente | null> {
  const { finde, completo } = await disponibilidadPublica();
  if (!finde) return null;
  return {
    fechas: fechasLargas(finde),
    fechasCortas: fechasCortas(finde),
    plazas: finde.plazas,
    completo,
  };
}

// No mostramos cuántas están ocupadas: solo el total disponible (o agotado)
function textoPlazas(d: DispoCliente) {
  return d.completo ? "Plazas agotadas" : `${d.plazas} plazas disponibles`;
}

/** Chip de portada: plazas disponibles, con punto que late */
export async function PlazasPortada() {
  const d = await dispoCliente();
  if (!d) return null;
  return (
    <span className="chip-glass">
      <span className={d.completo ? "size-2 rounded-full bg-blood" : "live-dot"} />
      {d.completo ? "Plazas agotadas · lista de espera" : textoPlazas(d)}
    </span>
  );
}

/** Fechas del próximo seminario, bien visibles en la portada */
export async function FechasPortada() {
  const { finde } = await disponibilidadPublica();
  if (!finde) return null;
  const { dias, mes } = fechasDestacadas(finde);
  return (
    <div className="mt-6 inline-flex items-center gap-4 rounded-2xl border border-gold/40 bg-black/60 py-3 pr-5 pl-3">
      <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold text-ink">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="display block text-[clamp(1.15rem,5.2vw,1.75rem)]">
          {dias} <span className="text-gold">{mes}</span>
        </span>
        <span className="mt-1 block text-[13px] text-bone/75">Dos Hermanas, Sevilla · Presencial</span>
      </span>
    </div>
  );
}

/** Tarjeta en la sección de solicitud */
export async function PlazasBloque() {
  const d = await dispoCliente();
  if (!d) return null;
  return (
    <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5 sm:p-6">
      <p className="label text-gold">Próximo seminario</p>
      <p className="display mt-3 text-2xl leading-tight sm:text-3xl">{d.fechas}</p>
      <span className="chip-glass mt-4">
        <span className={d.completo ? "size-2 rounded-full bg-blood" : "live-dot"} />
        {textoPlazas(d)}
      </span>
      <p className="mt-4 text-sm leading-relaxed text-bone-dim">
        {d.completo
          ? "Este fin de semana está completo. Envía tu solicitud y entrarás en la lista de espera: te escribiremos por email en cuanto abramos nuevas fechas."
          : "Las plazas se reservan por orden de solicitud y se confirman tras revisar tu portfolio. Cuando se completen, las nuevas solicitudes pasarán a lista de espera."}
      </p>
    </div>
  );
}

export async function CtaFijaConPlazas() {
  const d = await dispoCliente();
  return (
    <CtaFija
      texto={d?.fechasCortas ?? "Abril 2027"}
      detalle={d ? (d.completo ? "Lista de espera" : `${d.plazas} plazas`) : "Grupos de 5"}
    />
  );
}

/** Pasa las plazas al formulario (que vive fuera de Suspense para no desmontarse) */
export async function DisponibilidadFormulario() {
  return <PublicarDisponibilidad d={await dispoCliente()} />;
}
