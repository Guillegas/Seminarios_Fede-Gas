"use client";

import { useEffect, useState } from "react";

/**
 * Barra de llamada a la acción fija abajo en el móvil.
 * Aparece cuando el botón de la portada sale de pantalla y se oculta al llegar a la sección de solicitud.
 */
export function CtaFija({ texto, detalle }: { texto: string; detalle: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const portada = document.getElementById("cta-portada");
    const final = document.getElementById("solicitud");
    if (!portada || !final) return;

    const fuera = { portada: false, final: false };
    const actualizar = () => setVisible(fuera.portada && !fuera.final);

    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.target === portada) fuera.portada = !e.isIntersecting && e.boundingClientRect.top < 0;
        if (e.target === final) fuera.final = e.isIntersecting;
      }
      actualizar();
    });
    obs.observe(portada);
    obs.observe(final);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={`fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 transition-all duration-500 sm:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-[150%] opacity-0"
      }`}
    >
      <div className="flex items-center gap-3 rounded-full border border-white/10 bg-ink/80 py-2 pr-2 pl-5 shadow-2xl backdrop-blur-xl">
        <p className="min-w-0 flex-1 font-mono text-[10px] leading-snug tracking-[0.1em] whitespace-nowrap text-bone uppercase">
          {texto}
          <span className="flex items-center gap-1.5 text-gold">
            <span className="live-dot !size-1.5" /> {detalle}
          </span>
        </p>
        <a
          href="#solicitar"
          tabIndex={visible ? 0 : -1}
          className="brillo flex h-11 shrink-0 items-center gap-2 rounded-full bg-gold px-4 text-[14px] font-semibold text-ink active:scale-[0.98]"
        >
          Solicitar información <span aria-hidden>→</span>
        </a>
      </div>
    </div>
  );
}
