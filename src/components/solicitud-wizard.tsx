"use client";

import Link from "next/link";
import { useActionState, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { enviarSolicitud } from "@/app/actions";
import type { DispoCliente } from "@/components/plazas";
import { type CampoSolicitud, type EstadoFormulario, solicitudSchema } from "@/lib/solicitud-schema";

const HASH = "#solicitar";

/** Evento que avisa al resto de la página (p. ej. el vídeo de portada) de que el formulario se abre o se cierra */
export const EVENTO_FORMULARIO = "solicitud:formulario";

// La disponibilidad llega en streaming (consulta a la base de datos) por <PublicarDisponibilidad />.
// Se guarda aquí para que el formulario sea una sola instancia que nunca se desmonta ni pierde lo escrito.
let dispoActual: DispoCliente | null = null;
const oyentesDispo = new Set<() => void>();
const suscribirDispo = (fn: () => void) => {
  oyentesDispo.add(fn);
  return () => oyentesDispo.delete(fn);
};

export function PublicarDisponibilidad({ d }: { d: DispoCliente | null }) {
  useEffect(() => {
    dispoActual = d;
    oyentesDispo.forEach((fn) => fn());
  }, [d]);
  return null;
}

type Valores = Partial<Record<CampoSolicitud, string>>;

type Paso = {
  campos: CampoSolicitud[];
  pregunta: (v: Valores) => React.ReactNode;
  ayuda?: string;
  /** Pasos informativos: no piden datos, solo confirmar */
  info?: (d: DispoCliente | null) => React.ReactNode;
  confirmar?: (d: DispoCliente | null) => string;
};

const nombrePila = (v: Valores) => v.nombre?.trim().split(/\s+/)[0] ?? "";

const PASOS: Paso[] = [
  {
    campos: ["nombre"],
    pregunta: () => "Empecemos por lo básico. ¿Cómo te llamas?",
  },
  {
    campos: ["portfolio"],
    pregunta: (v) => (
      <>
        Un placer, <em className="text-gold">{nombrePila(v)}</em>. Enséñanos tu trabajo.
      </>
    ),
    ayuda: "Tu @ de Instagram o el enlace a tu portfolio. Es lo que usamos para conocer tu nivel.",
  },
  {
    campos: ["estilo"],
    pregunta: () => "¿Qué estilo trabajas o te gustaría trabajar?",
  },
  {
    campos: ["objetivos"],
    pregunta: () => "¿Qué te gustaría aprender o mejorar?",
    ayuda: "Dificultades que tienes, técnicas que quieres dominar… Cuanto más concreto, mejor podremos prepararlo.",
  },
  {
    campos: ["ciudad"],
    pregunta: () => "¿Desde dónde vendrías?",
  },
  {
    campos: ["email", "telefono"],
    pregunta: () => "¿Cómo podemos contactarte?",
    ayuda: "Al email te llegará un PDF con todos los detalles, y por WhatsApp te diremos si has entrado.",
  },
  {
    campos: [],
    pregunta: () => (
      <>
        Una cosa importante: <em className="text-gold">la fecha.</em>
      </>
    ),
    info: (d) =>
      !d ? (
        <p className="text-[17px] leading-relaxed text-bone/85">
          Te contaremos las próximas fechas disponibles cuando revisemos tu solicitud.
        </p>
      ) : d.completo ? (
        <div className="space-y-4 text-[17px] leading-relaxed text-bone/85">
          <p>
            Las <strong className="font-medium text-bone">{d.plazas} plazas</strong> del {d.fechas} ya están
            cubiertas.
          </p>
          <p>
            Envía tu solicitud igualmente: Fede la revisa y te escribimos por{" "}
            <strong className="font-medium text-bone">WhatsApp</strong> si se libera una plaza o abrimos un nuevo fin
            de semana.
          </p>
        </div>
      ) : (
        <div className="space-y-4 text-[17px] leading-relaxed text-bone/85">
          <p>
            El seminario es el <strong className="font-medium text-bone">{d.fechas}</strong>, en Dos Hermanas
            (Sevilla).
          </p>
          <p className="border-y border-line py-4 font-medium text-bone">
            Solo {d.plazas} plazas disponibles.
          </p>
          <p>
            Al enviar la solicitud te <strong className="font-medium text-bone">reservamos una plaza</strong> mientras
            Fede revisa tu portfolio.
          </p>
        </div>
      ),
    confirmar: (d) =>
      !d ? "Entendido" : d.completo ? "Enviar solicitud igualmente" : "Me viene bien, reservar plaza",
  },
];

const RESUMEN = PASOS.length; // índice del paso final (revisión y envío)
const TOTAL = PASOS.length + 1;

const ETIQUETAS: Record<CampoSolicitud, string> = {
  nombre: "Nombre",
  portfolio: "Portfolio",
  estilo: "Estilo",
  objetivos: "Quiere mejorar",
  ciudad: "Ciudad",
  email: "Email",
  telefono: "Teléfono",
  aceptaPrivacidad: "Privacidad",
};

function validarCampo(campo: CampoSolicitud, valor: string | undefined) {
  const r = solicitudSchema.shape[campo].safeParse(valor ?? "");
  return r.success ? undefined : r.error.issues[0]?.message;
}

export function SolicitudWizard() {
  const disponibilidad = useSyncExternalStore(suscribirDispo, () => dispoActual, () => null);
  const [abierto, setAbierto] = useState(false);
  const [paso, setPaso] = useState(0);
  const [valores, setValores] = useState<Valores>({});
  const [errores, setErrores] = useState<Valores>({});
  const [estado, accion, enviando] = useActionState(async (prev: EstadoFormulario, formData: FormData) => {
    const resultado = await enviarSolicitud(prev, formData);
    // Si el servidor rechaza algo, volvemos al primer paso con error
    if (resultado.errores) {
      setErrores(resultado.errores);
      const idx = PASOS.findIndex((p) => p.campos.some((c) => resultado.errores?.[c]));
      if (idx >= 0) setPaso(idx);
    }
    return resultado;
  }, { ok: false });

  // Cualquier enlace a #solicitar abre el formulario al instante (sin esperar al cambio de hash).
  // El hash se añade al historial para que el gesto de "atrás" del móvil lo cierre.
  useEffect(() => {
    const sync = () => setAbierto(window.location.hash === HASH);
    const alPulsar = (e: MouseEvent) => {
      const enlace = (e.target as Element | null)?.closest?.(`a[href="${HASH}"]`);
      if (!enlace || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      if (window.location.hash !== HASH) history.pushState(null, "", HASH);
      setAbierto(true);
    };
    sync(); // por si llegan con el enlace directo o pulsaron antes de que cargara la página
    document.addEventListener("click", alPulsar);
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      document.removeEventListener("click", alPulsar);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_FORMULARIO, { detail: abierto }));
    if (!abierto) return;
    // Bloqueo del scroll de la página de fondo. `overflow: hidden` no basta en iOS (Safari y el navegador
    // de Instagram): la página seguía desplazándose por detrás. Se fija el body en su posición y al cerrar
    // se devuelve al punto exacto donde estaba.
    const y = window.scrollY;
    const html = document.documentElement.style;
    const body = document.body.style;
    const previo = { htmlOverflow: html.overflow, position: body.position, top: body.top, left: body.left, right: body.right, width: body.width };
    html.overflow = "hidden";
    Object.assign(body, { position: "fixed", top: `-${y}px`, left: "0", right: "0", width: "100%" });
    // Todo lo que no es el formulario queda inerte: no se puede tocar, enfocar ni leer con lector de pantalla.
    const fondo = [...document.body.children].filter(
      (el): el is HTMLElement => el instanceof HTMLElement && el.id !== "formulario-solicitud" && !el.inert,
    );
    fondo.forEach((el) => (el.inert = true));
    return () => {
      fondo.forEach((el) => (el.inert = false));
      html.overflow = previo.htmlOverflow;
      Object.assign(body, { position: previo.position, top: previo.top, left: previo.left, right: previo.right, width: previo.width });
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }, [abierto]);

  // En iOS, al abrir el teclado o la barra de autorrelleno (p. ej. la de Instagram) el área visible encoge y
  // se desplaza. El formulario se ajusta a esa área para que la barra superior y el botón no se vayan de pantalla.
  const [area, setArea] = useState<{ top: number; height: number } | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!abierto || !vv) return;
    const ajustar = () => setArea({ top: vv.offsetTop, height: vv.height });
    ajustar();
    vv.addEventListener("resize", ajustar);
    vv.addEventListener("scroll", ajustar);
    return () => {
      vv.removeEventListener("resize", ajustar);
      vv.removeEventListener("scroll", ajustar);
      setArea(null);
    };
  }, [abierto]);

  const cerrar = useCallback(() => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    setAbierto(false);
  }, []);

  const set = (campo: CampoSolicitud, valor: string) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const siguiente = (extra?: Valores) => {
    const actuales = { ...valores, ...extra };
    const nuevos: Valores = {};
    for (const campo of PASOS[paso].campos) {
      const err = validarCampo(campo, actuales[campo]);
      if (err) nuevos[campo] = err;
    }
    if (Object.keys(nuevos).length) {
      setErrores((e) => ({ ...e, ...nuevos }));
      return;
    }
    setPaso((p) => Math.min(p + 1, RESUMEN));
  };

  const atras = () => (paso === 0 ? cerrar() : setPaso((p) => p - 1));

  if (!abierto) return null;

  // Portal al <body>: dentro de la sección de solicitud (que crea su propio contexto de apilado con `isolate`)
  // el z-index no servía y la cinta naranja y otros elementos de la página se pintaban por encima del formulario.
  return createPortal(
    <div
      id="formulario-solicitud"
      role="dialog"
      aria-modal="true"
      aria-label="Solicitud de información"
      className="fixed inset-x-0 top-0 z-[100] flex h-[100dvh] flex-col overscroll-none bg-ink"
      style={area ? { top: area.top, height: area.height } : undefined}
      onKeyDown={(e) => e.key === "Escape" && cerrar()}
    >
      {/* Barra superior: atrás, progreso, cerrar */}
      <div className="px-5 pt-4 sm:px-10">
        <div className="mx-auto flex max-w-xl items-center justify-between">
          {estado.ok ? (
            <span />
          ) : (
            <button onClick={atras} className="label -ml-2 p-2 hover:text-bone" aria-label="Paso anterior">
              ← {paso === 0 ? "Salir" : "Atrás"}
            </button>
          )}
          {!estado.ok && (
            <span className="label">
              {Math.min(paso + 1, TOTAL)} / {TOTAL}
            </span>
          )}
          <button onClick={cerrar} className="label -mr-2 p-2 hover:text-bone" aria-label="Cerrar">
            Cerrar ✕
          </button>
        </div>
        <div className="mx-auto mt-3 h-px max-w-xl bg-line">
          <div
            className="h-px bg-gold transition-[width] duration-500 ease-out"
            style={{ width: `${estado.ok ? 100 : ((paso + 1) / TOTAL) * 100}%` }}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-10">
        <div key={estado.ok ? "fin" : paso} className="paso-entrada mx-auto flex min-h-full max-w-xl flex-col py-10 sm:justify-center">
          {estado.ok ? (
            <Fin
              nombre={nombrePila(valores)}
              email={valores.email ?? ""}
              enEspera={!!estado.enEspera}
              fechas={estado.fechas}
              onCerrar={cerrar}
            />
          ) : paso === RESUMEN ? (
            <Resumen
              valores={valores}
              accion={accion}
              enviando={enviando}
              mensaje={estado.mensaje}
              error={errores.aceptaPrivacidad}
              irA={setPaso}
            />
          ) : (
            <PasoActual
              paso={PASOS[paso]}
              valores={valores}
              errores={errores}
              set={set}
              siguiente={siguiente}
              disponibilidad={disponibilidad}
            />
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function PasoActual({
  paso,
  valores,
  errores,
  set,
  siguiente,
  disponibilidad,
}: {
  disponibilidad: DispoCliente | null;
  paso: Paso;
  valores: Valores;
  errores: Valores;
  set: (c: CampoSolicitud, v: string) => void;
  siguiente: (extra?: Valores) => void;
}) {
  const primero = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  useEffect(() => {
    primero.current?.focus({ preventScroll: true });
  }, []);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        siguiente();
      }}
    >
      <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">{paso.pregunta(valores)}</h2>
      {paso.ayuda && <p className="mt-4 text-bone-dim">{paso.ayuda}</p>}
      {paso.info && <div className="mt-8">{paso.info(disponibilidad)}</div>}

      <div className="mt-10 space-y-8">
        {paso.campos.map((c, i) => (
            <Entrada
              key={c}
              campo={c}
              etiqueta={paso.campos.length > 1 ? ETIQUETAS[c] : undefined}
              valor={valores[c] ?? ""}
              error={errores[c]}
              onChange={(v) => set(c, v)}
              onEnviar={() => siguiente()}
              inputRef={i === 0 ? primero : undefined}
            />
          ))}
      </div>

      <div className="mt-10 flex items-center gap-4">
          <button
            type="submit"
            className="flex min-h-14 flex-1 items-center justify-between gap-4 rounded-full bg-gold px-6 py-3 text-left text-[15px] font-medium text-ink transition-colors hover:bg-bone sm:flex-none sm:min-w-64"
          >
            {paso.confirmar?.(disponibilidad) ?? "Continuar"}
            <span aria-hidden>→</span>
          </button>
          <span className="label hidden sm:inline">o pulsa Enter ↵</span>
      </div>
    </form>
  );
}

const CONFIG_ENTRADA: Partial<Record<CampoSolicitud, React.InputHTMLAttributes<HTMLInputElement>>> = {
  nombre: { autoComplete: "name", placeholder: "Nombre y apellidos" },
  portfolio: { placeholder: "@tuusuario o https://…", autoCapitalize: "none", autoCorrect: "off" },
  estilo: { placeholder: "Realismo, neotradi, tradicional…" },
  ciudad: { autoComplete: "address-level2", placeholder: "Ciudad, país" },
  email: { type: "email", inputMode: "email", autoComplete: "email", placeholder: "tu@email.com" },
  telefono: { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "+34 600 000 000" },
};

function Entrada({
  campo,
  etiqueta,
  valor,
  error,
  onChange,
  onEnviar,
  inputRef,
}: {
  campo: CampoSolicitud;
  etiqueta?: string;
  valor: string;
  error?: string;
  onChange: (v: string) => void;
  onEnviar: () => void;
  inputRef?: React.Ref<HTMLInputElement & HTMLTextAreaElement>;
}) {
  const clase = "field text-xl sm:text-2xl";
  return (
    <div>
      {etiqueta && (
        <label htmlFor={campo} className="label block">
          {etiqueta}
        </label>
      )}
      {campo === "objetivos" ? (
        <textarea
          id={campo}
          ref={inputRef}
          rows={4}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            // Enter envía; Shift+Enter hace salto de línea
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onEnviar();
            }
          }}
          placeholder="Escribe aquí…"
          className={`${clase} resize-none`}
        />
      ) : (
        <input
          id={campo}
          ref={inputRef}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          enterKeyHint="next"
          aria-label={etiqueta ?? ETIQUETAS[campo]}
          className={clase}
          {...CONFIG_ENTRADA[campo]}
        />
      )}
      {error && <p className="mt-2 text-sm text-blood">{error}</p>}
    </div>
  );
}

function Resumen({
  valores,
  accion,
  enviando,
  mensaje,
  error,
  irA,
}: {
  valores: Valores;
  accion: (fd: FormData) => void;
  enviando: boolean;
  mensaje?: string;
  error?: string;
  irA: (paso: number) => void;
}) {
  const filas = PASOS.flatMap((p, i) =>
    p.campos.map((c) => ({
      campo: c,
      paso: i,
      valor: valores[c],
    })),
  );

  return (
    <form action={accion}>
      {Object.entries(valores).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v ?? ""} />
      ))}
      {/* Campo trampa anti-spam */}
      <input type="text" name="web" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />

      <h2 className="font-display text-[2.1rem] font-extrabold leading-[1.05] tracking-tight sm:text-5xl">
        Revisa tu solicitud, <em className="text-gold">{nombrePila(valores)}</em>.
      </h2>
      <p className="mt-4 text-bone-dim">Toca cualquier dato para cambiarlo.</p>

      <dl className="mt-8 divide-y divide-line border-y border-line">
        {filas.map((f) => (
          <button
            key={f.campo}
            type="button"
            onClick={() => irA(f.paso)}
            className="grid w-full grid-cols-[110px_1fr] gap-3 py-3 text-left hover:bg-ink-2"
          >
            <dt className="label pt-0.5">{ETIQUETAS[f.campo]}</dt>
            <dd className="line-clamp-3 break-words text-[15px]">{f.valor || <span className="text-bone-dim">—</span>}</dd>
          </button>
        ))}
      </dl>

      <label className="mt-8 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-bone-dim">
        <input type="checkbox" name="aceptaPrivacidad" required className="mt-0.5 size-5 shrink-0 accent-gold" />
        <span>
          He leído y acepto la{" "}
          <Link href="/privacidad" target="_blank" className="text-bone underline underline-offset-4">
            política de privacidad
          </Link>
          .
        </span>
      </label>
      {error && <p className="mt-2 text-sm text-blood">{error}</p>}
      {mensaje && <p role="alert" className="mt-6 border-l-2 border-blood pl-4 text-sm">{mensaje}</p>}

      <button
        type="submit"
        disabled={enviando}
        className="mt-8 flex h-14 w-full items-center justify-between rounded-full bg-gold px-6 text-[15px] font-medium text-ink transition-colors hover:bg-bone disabled:opacity-50"
      >
        {enviando ? "Enviando…" : "Enviar solicitud"}
        <span aria-hidden>→</span>
      </button>
    </form>
  );
}

function Fin({
  nombre,
  email,
  enEspera,
  fechas,
  onCerrar,
}: {
  nombre: string;
  email: string;
  enEspera: boolean;
  fechas?: string;
  onCerrar: () => void;
}) {
  const siguientes = enEspera
    ? [
        "Fede revisa tu trabajo igualmente.",
        "Si se libera una plaza o abrimos un nuevo fin de semana, te escribimos por WhatsApp.",
      ]
    : [
        "Fede revisa tu trabajo personalmente.",
        "En un máximo de 24 horas te escribimos por WhatsApp para decirte si has entrado.",
        `Si entras, te enviamos por email cómo reservar tu plaza para el ${fechas ?? "fin de semana del seminario"}.`,
      ];

  return (
    <div role="status">
      <p className="label text-gold">{enEspera ? "Solicitud recibida" : "Plaza pre-reservada"}</p>
      <h2 className="mt-4 font-display text-[2.4rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
        Gracias, <em className="text-gold">{nombre}</em>.
      </h2>
      <p className="mt-6 text-[17px] leading-relaxed text-bone-dim">
        {enEspera
          ? "Las plazas de este fin de semana ya están cubiertas, pero tu solicitud está guardada. Te hemos enviado un email de confirmación."
          : "Te hemos guardado una plaza mientras Fede revisa tu trabajo."}
      </p>
      <div className="mt-6 rounded-2xl border border-gold/50 bg-gold/10 p-5">
        <p className="label text-gold">Revisa tu correo</p>
        <p className="mt-2 text-[17px] leading-snug text-bone">
          Te hemos enviado un email{email && <> a <strong className="font-semibold break-all">{email}</strong></>} con un
          PDF con todos los detalles.
        </p>
        <p className="mt-2 text-[15px] leading-relaxed text-bone-dim">
          Si no lo ves en unos minutos, mira en <strong className="font-medium text-bone">Spam, Correo no deseado</strong>{" "}
          o <strong className="font-medium text-bone">Promociones</strong> y márcalo como «No es spam» para que te lleguen
          bien los siguientes.
        </p>
      </div>
      <ol className="mt-6 divide-y divide-line border-y border-line">
        {siguientes.map((t, i) => (
          <li key={t} className="flex gap-4 py-4 text-[17px] leading-snug">
            <span className="font-display text-2xl leading-none text-gold">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
      <button
        onClick={onCerrar}
        className="mt-10 flex h-14 w-full items-center justify-center rounded-full border border-bone text-[15px] sm:w-64"
      >
        Volver a la página
      </button>
    </div>
  );
}
