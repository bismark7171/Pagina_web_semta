"use client";

import React, { useId } from "react";
import { ControlButton } from "@/components/ui/ControlButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useCarousel } from "@/hooks/useCarousel";
import { cn } from "@/lib/utils";

export interface CarouselRenderContext<T> {
  item: T;
  index: number;
  active: boolean;
}

export interface CarouselProps<T> {
  /** Elementos a mostrar. */
  items: T[];
  /** Render de cada slide. */
  renderItem: (item: T, context: CarouselRenderContext<T>) => React.ReactNode;
  /** Clave estable por item (índice por defecto). */
  getKey?: (item: T, index: number) => React.Key;
  /** Autoavance en ms (0/undefined desactiva). */
  intervalMs?: number;
  autoPlay?: boolean;
  loop?: boolean;
  /** Pausa al pasar el mouse / enfocar (por defecto true). */
  pauseOnHover?: boolean;
  /** Muestra flechas anterior/siguiente. */
  showArrows?: boolean;
  /** Muestra puntos indicadores. */
  showDots?: boolean;
  /** Etiqueta accesible del carrusel. */
  ariaLabel?: string;
  className?: string;
  viewportClassName?: string;
  /** Contenido superpuesto (ej. texto del hero) renderizado sobre el slide activo. */
  overlay?: (context: { index: number; item: T; count: number }) => React.ReactNode;
}

/**
 * Carrusel global reutilizable (UI + lógica). Úsalo en cualquier módulo.
 * Para layouts muy custom (hero con Ken Burns, marquee de logos) usa `useCarousel`.
 */
export function Carousel<T>({
  items,
  renderItem,
  getKey,
  intervalMs = 6000,
  autoPlay = true,
  loop = true,
  pauseOnHover = true,
  showArrows = true,
  showDots = true,
  ariaLabel = "Carrusel",
  className,
  viewportClassName,
  overlay,
}: CarouselProps<T>) {
  const id = useId();
  const [reducedMotion, setReducedMotion] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(m.matches);
    onChange();
    m.addEventListener?.("change", onChange);
    return () => m.removeEventListener?.("change", onChange);
  }, []);

  const { index, goTo, next, prev, pause, resume } = useCarousel({
    length: items.length,
    intervalMs,
    autoPlay,
    loop,
    reducedMotion,
  });

  if (items.length === 0) return null;
  const current = items[index]!;

  return (
    <section
      aria-label={ariaLabel}
      aria-roledescription="carrusel"
      className={cn("relative", className)}
      onMouseEnter={pauseOnHover ? pause : undefined}
      onMouseLeave={pauseOnHover ? resume : undefined}
      onFocusCapture={pauseOnHover ? pause : undefined}
      onBlurCapture={
        pauseOnHover
          ? (e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resume();
            }
          : undefined
      }
    >
      <div className={cn("overflow-hidden", viewportClassName)}>
        {renderItem(current, { item: current, index, active: true })}
      </div>

      {overlay ? overlay({ index, item: current, count: items.length }) : null}

      {showArrows && items.length > 1 ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 flex -translate-y-1/2 items-center justify-between px-3">
          <ControlButton
            type="button"
            onClick={prev}
            aria-label="Anterior"
            className="pointer-events-auto grid size-11 place-items-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur hover:bg-black/40"
          >
            <MaterialIcon name="chevron_left" className="text-[24px]" />
          </ControlButton>
          <ControlButton
            type="button"
            onClick={next}
            aria-label="Siguiente"
            className="pointer-events-auto grid size-11 place-items-center rounded-full border border-white/30 bg-black/25 text-white backdrop-blur hover:bg-black/40"
          >
            <MaterialIcon name="chevron_right" className="text-[24px]" />
          </ControlButton>
        </div>
      ) : null}

      {showDots && items.length > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5">
            {items.map((item, i) => (
              <ControlButton
                key={getKey ? getKey(item, i) : `${id}-${i}`}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir al slide ${i + 1}`}
                className={cn(
                  "size-2.5 rounded-full transition-all",
                  i === index ? "scale-125 bg-primary" : "bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
          <span className="ml-2 text-label-md text-white/70" aria-hidden="true">
            {(index + 1).toString().padStart(2, "0")} / {items.length.toString().padStart(2, "0")}
          </span>
        </div>
      ) : null}
    </section>
  );
}

export default Carousel;
