"use client";
import { ControlButton } from "@/components/ui/ControlButton";

import React, { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const RADIO = 20;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

/** Porcentaje de la página ya recorrido (0 a 100). Una página sin scroll cuenta como 100. */
export function avancePagina(scrollY: number, altoPagina: number, altoVentana: number): number {
  const recorrido = altoPagina - altoVentana;
  if (recorrido <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round((scrollY / recorrido) * 100)));
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [avance, setAvance] = useState(0);

  useEffect(() => {
    const medir = () => {
      setVisible(window.scrollY > 400);
      setAvance(
        avancePagina(window.scrollY, document.documentElement.scrollHeight, window.innerHeight),
      );
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!visible) return null;

  return (
    <ControlButton
      type="button"
      onClick={scrollToTop}
      aria-label="Volver al inicio de la página"
      className="group fixed bottom-6 left-6 z-30 grid size-11 place-items-center rounded-full bg-surface/90 text-on-surface shadow-lg backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-primary hover:text-on-primary focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Anillo de avance: se llena a medida que se baja por la página. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 44 44"
        className="pointer-events-none absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx="22"
          cy="22"
          r={RADIO}
          fill="none"
          strokeWidth="3"
          className="stroke-outline-variant"
        />
        <circle
          data-avance={avance}
          cx="22"
          cy="22"
          r={RADIO}
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={CIRCUNFERENCIA * (1 - avance / 100)}
          className="stroke-primary transition-[stroke-dashoffset] duration-150 group-hover:stroke-on-primary motion-reduce:transition-none"
        />
      </svg>
      <MaterialIcon name="arrow_upward" className="relative text-[20px]" />
      {/* Aviso al pasar el mouse o llegar con el teclado. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-full ml-3 whitespace-nowrap rounded-lg bg-inverse-surface px-2.5 py-1 text-body-xs font-semibold text-inverse-on-surface opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        Volver arriba · {avance}%
      </span>
    </ControlButton>
  );
}

export default BackToTop;
