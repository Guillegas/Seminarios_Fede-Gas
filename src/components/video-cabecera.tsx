"use client";

import { useEffect, useRef } from "react";
import { EVENTO_FORMULARIO } from "@/components/solicitud-wizard";

const FUENTES = { horizontal: "/cabecera/montaje-horizontal.mp4", vertical: "/cabecera/montaje-vertical.mp4" };

/**
 * Montaje de la portada en bucle (vertical en móvil, horizontal desde sm).
 * - El vídeo empieza a descargarse cuando la página ya es interactiva, para no competir con el JavaScript
 *   (hasta entonces se ve el póster que hay detrás).
 * - Se pausa mientras el formulario de solicitud está abierto o la portada no se ve, para que el móvil vaya fluido.
 * - `muted` se fuerza por ref: sin él iOS no reproduce automáticamente.
 */
export function VideoCabecera({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let formularioAbierto = false;
    let enPantalla = true;
    const reproducir = () => {
      if (!v.src) return;
      if (formularioAbierto || !enPantalla) v.pause();
      else v.play().catch(() => {}); // ahorro de datos, etc.: se queda el póster
    };

    const cargar = () => {
      v.muted = true;
      v.src = window.matchMedia("(min-width: 640px)").matches ? FUENTES.horizontal : FUENTES.vertical;
      reproducir();
    };
    const idle = window.requestIdleCallback ?? ((fn: () => void) => window.setTimeout(fn, 200));
    const cancelarIdle = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(cargar);

    const alFormulario = (e: Event) => {
      formularioAbierto = (e as CustomEvent<boolean>).detail;
      reproducir();
    };
    const obs = new IntersectionObserver(([e]) => {
      enPantalla = e.isIntersecting;
      reproducir();
    });
    obs.observe(v);
    window.addEventListener(EVENTO_FORMULARIO, alFormulario);
    return () => {
      cancelarIdle(id);
      obs.disconnect();
      window.removeEventListener(EVENTO_FORMULARIO, alFormulario);
    };
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      aria-label="Montaje de tatuajes a color de Fede Gas: espaldas, mangas y proceso en el estudio"
      className={className}
    />
  );
}
