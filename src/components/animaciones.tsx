"use client";

import { useEffect, useRef, useState } from "react";

/** Activa la aparición al hacer scroll de todos los elementos con [data-revelar] */
export function Revelar() {
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("visto");
            obs.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    document.querySelectorAll("[data-revelar]").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);
  return null;
}

/** Número que cuenta hacia arriba cuando entra en pantalla */
export function Contador({ hasta, prefijo = "", duracion = 1400 }: { hasta: number; prefijo?: string; duracion?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [valor, setValor] = useState(hasta);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setValor(0);
    let frame = 0;
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      obs.disconnect();
      const inicio = performance.now();
      const paso = (t: number) => {
        const p = Math.min(1, (t - inicio) / duracion);
        setValor(Math.round(hasta * (1 - Math.pow(1 - p, 3))));
        if (p < 1) frame = requestAnimationFrame(paso);
      };
      frame = requestAnimationFrame(paso);
    });
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [hasta, duracion]);

  return (
    <span ref={ref}>
      {prefijo}
      {valor}
    </span>
  );
}
