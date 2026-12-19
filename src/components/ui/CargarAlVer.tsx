"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Carga diferida por visibilidad: muestra `placeholder` hasta que el contenedor
 * esté cerca de la pantalla y recién entonces monta `children`.
 *
 * Sirve para bloques pesados que están lejos del inicio (mapas, gráficos): su
 * JavaScript no compite con la primera pantalla y la página responde antes.
 * Sin IntersectionObserver (navegadores muy viejos) monta de inmediato, así que
 * nunca se pierde contenido.
 */
export function CargarAlVer({
  children,
  placeholder,
  margen = "400px",
  className,
}: {
  children: ReactNode;
  placeholder: ReactNode;
  /** Distancia antes de entrar en pantalla a la que empieza a cargar. */
  margen?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: margen },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [margen]);

  return (
    <div ref={ref} className={className}>
      {visible ? children : placeholder}
    </div>
  );
}
