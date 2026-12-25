"use client";

/**
 * Carousel.tsx
 * Carrusel genérico accesible con scroll-snap nativo y auto-play opcional.
 * - autoPlay: true  → avanza automáticamente cada `intervalMs` ms
 * - Pausa cuando el usuario pasa el ratón, toca la pantalla o da foco al carrusel
 * - Respeta prefers-reduced-motion: desactiva el auto-play si el usuario lo pidió
 */

import React, { useRef, useState, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const PAUSA_TACTIL_MS = 10000;

export interface CarouselProps {
  children: React.ReactNode[];
  className?: string;
  slideClassName?: string;
  showDots?: boolean;
  showArrows?: boolean;
  label?: string;
  /** Avance automático */
  autoPlay?: boolean;
  /** Milisegundos entre slides (default 3500) */
  intervalMs?: number;
}

export function Carousel({
  children,
  className,
  slideClassName,
  showDots = true,
  showArrows = true,
  label = "Carrusel",
  autoPlay = false,
  intervalMs = 3500,
}: CarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = children.length;

  // Respeta prefers-reduced-motion
  const reducedMotion =
    typeof window !== "undefined"
      ? !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      : false;

  // Mueve solo la pista: scrollIntoView también arrastraba la página entera.
  const moverPista = useCallback((index: number) => {
    const track = trackRef.current;
    const slide = track?.querySelectorAll<HTMLDivElement>("[data-slide]")[index];
    if (track && slide) {
      track.scrollTo?.({ left: slide.offsetLeft - track.offsetLeft, behavior: "smooth" });
    }
  }, []);

  const scrollTo = useCallback(
    (index: number) => {
      moverPista(index);
      setCurrent(index);
    },
    [moverPista],
  );

  const prev = useCallback(
    () => scrollTo((current - 1 + total) % total),
    [current, total, scrollTo],
  );
  const next = useCallback(() => scrollTo((current + 1) % total), [current, total, scrollTo]);

  // Auto-play
  useEffect(() => {
    if (!autoPlay || reducedMotion || total <= 1 || paused) return;
    const id = setInterval(() => {
      setCurrent((c) => {
        const nextIdx = (c + 1) % total;
        moverPista(nextIdx);
        return nextIdx;
      });
    }, intervalMs);
    return () => clearInterval(id);
  }, [autoPlay, reducedMotion, total, paused, intervalMs, moverPista]);

  // Sincronizar índice al hacer scroll manual
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting && e.intersectionRatio > 0.5);
        if (visible) {
          const slides = Array.from(track.querySelectorAll<HTMLDivElement>("[data-slide]"));
          const idx = slides.indexOf(visible.target as HTMLDivElement);
          if (idx !== -1) setCurrent(idx);
        }
      },
      { root: track, threshold: 0.5 },
    );
    const slides = track.querySelectorAll<HTMLDivElement>("[data-slide]");
    slides.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [children.length]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  // Con mouse pausa mientras está encima; con el dedo pausa un rato y se reanuda solo.
  const esMouse = (e: React.PointerEvent) => e.pointerType === "mouse";
  const tactil = useRef(false);
  const reanudar = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pausarPorToque = (e: React.PointerEvent) => {
    tactil.current = !esMouse(e);
    if (!tactil.current) return;
    setPaused(true);
    clearTimeout(reanudar.current);
    reanudar.current = setTimeout(() => setPaused(false), PAUSA_TACTIL_MS);
  };
  useEffect(() => () => clearTimeout(reanudar.current), []);

  return (
    <div
      className={cn("relative", className)}
      role="region"
      aria-label={label}
      aria-roledescription="carrusel"
      onPointerEnter={(e) => esMouse(e) && setPaused(true)}
      onPointerLeave={(e) => esMouse(e) && setPaused(false)}
      onPointerDown={pausarPorToque}
      // El foco que deja un toque no debe dejar el carrusel detenido para siempre.
      onFocus={() => !tactil.current && setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* Pista */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        onKeyDown={onKeyDown}
        tabIndex={0}
        aria-live={autoPlay ? "off" : "polite"}
      >
        {children.map((child, i) => (
          <div
            key={i}
            data-slide
            aria-label={`Elemento ${i + 1} de ${total}`}
            aria-roledescription="diapositiva"
            className={cn("flex-shrink-0 snap-start", slideClassName ?? "w-full")}
          >
            {child}
          </div>
        ))}
      </div>

      {/* Botones prev / next */}
      {showArrows && total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Anterior"
            className="absolute left-2 top-1/2 z-10 -translate-y-1/2 hidden md:grid size-10 place-items-center rounded-full bg-surface-container-lowest/90 shadow-md backdrop-blur-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <MaterialIcon name="chevron_left" className="text-[22px] text-on-surface" />
          </button>
          <button
            onClick={next}
            aria-label="Siguiente"
            className="absolute right-2 top-1/2 z-10 -translate-y-1/2 hidden md:grid size-10 place-items-center rounded-full bg-surface-container-lowest/90 shadow-md backdrop-blur-sm transition-colors hover:bg-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
          >
            <MaterialIcon name="chevron_right" className="text-[22px] text-on-surface" />
          </button>
        </>
      )}

      {/* Puntos */}
      {showDots && total > 1 && (
        <div className="mt-1 flex justify-center" role="tablist" aria-label="Diapositivas">
          {Array.from({ length: total }).map((_, i) => (
            <button
              key={i}
              role="tab"
              aria-selected={i === current}
              aria-label={`Ir a elemento ${i + 1}`}
              onClick={() => scrollTo(i)}
              // Área táctil de 44px; el punto visible sigue siendo pequeño.
              className="group grid h-11 min-w-8 place-items-center px-1"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === current
                    ? "w-5 bg-primary"
                    : "w-2 bg-on-surface/20 group-hover:bg-on-surface/40",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Carousel;
