"use client";

import { useEffect, useRef } from "react";

/**
 * Montaje de la portada en bucle (vertical en móvil, horizontal desde sm).
 * `muted` se fuerza por ref porque React no siempre lo pone como atributo en el HTML del servidor,
 * y sin él iOS no reproduce automáticamente.
 */
export function VideoCabecera({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {
      // Si el navegador bloquea la reproducción (ahorro de datos, etc.), se queda el póster.
    });
  }, []);

  return (
    <video
      ref={ref}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-label="Montaje de tatuajes a color de Fede Gas: espaldas, mangas y proceso en el estudio"
      className={className}
    >
      <source media="(min-width: 640px)" src="/cabecera/montaje-horizontal.mp4" type="video/mp4" />
      <source src="/cabecera/montaje-vertical.mp4" type="video/mp4" />
    </video>
  );
}
