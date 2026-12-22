"use client";

/**
 * HeroCarrusel.tsx
 * Portada con fotos que avanzan solas. La usan Inicio y Casa SEMTA.
 */

import { useEffect, useRef, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { ControlButton } from "@/components/ui/ControlButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useImageViewer } from "@/components/ui/ImageViewerContext";
import { useCarousel } from "@/hooks/useCarousel";
import { cn } from "@/lib/utils";

const DURATION = 6000;

export interface PortadaSlide {
  imagen: string;
  alt: string;
  chip: string;
  titulo: ReactNode;
  descripcion: string;
  botones: { text: string; path: string; icono?: string }[];
  /** Recuadro flotante opcional en escritorio. */
  captionIcono?: string;
  captionTitulo?: string;
  captionTexto?: string;
}

// Variants para el reveal escalonado del texto (línea por línea)
const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
  exit: {},
};

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  exit: { opacity: 0, y: -14, transition: { duration: 0.3 } },
};

export default function HeroCarrusel({
  slides,
  nota,
  children,
}: {
  slides: PortadaSlide[];
  /** Dato fijo bajo los botones (por ejemplo, la dirección). */
  nota?: ReactNode;
  /** Franja fija al pie de la portada. */
  children?: ReactNode;
}) {
  const reducedMotion = useReducedMotion() ?? false;
  const { openViewer } = useImageViewer();
  const {
    index: current,
    goTo,
    next,
    prev,
    paused,
    pause,
    resume,
  } = useCarousel({ length: slides.length, autoPlay: false });

  // El tiempo se reinicia en cada cambio, así la barra y el avance van a la par.
  useEffect(() => {
    if (paused || reducedMotion || slides.length <= 1) return;
    const id = window.setTimeout(next, DURATION);
    return () => window.clearTimeout(id);
  }, [current, paused, reducedMotion, slides.length, next]);

  const handleOpenViewer = () => {
    openViewer({
      fotos: slides.map((s) => ({ imagen: s.imagen, alt: s.alt, caption: s.chip })),
      indiceInicial: current,
    });
  };

  const slide = slides[current]!;

  // Deslizar con el dedo (móvil): solo gestos claramente horizontales, para no
  // interferir con el desplazamiento vertical de la página.
  const toque = useRef<{ x: number; y: number } | null>(null);
  const alTocar = (e: React.TouchEvent) => {
    const t = e.touches[0];
    toque.current = t ? { x: t.clientX, y: t.clientY } : null;
  };
  const alSoltar = (e: React.TouchEvent) => {
    const inicio = toque.current;
    const t = e.changedTouches[0];
    toque.current = null;
    if (!inicio || !t) return;
    const dx = t.clientX - inicio.x;
    const dy = t.clientY - inicio.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx < 0) next();
      else prev();
    }
  };

  return (
    <section
      className="relative overflow-hidden bg-bosque"
      style={{ position: "relative" }}
      aria-roledescription="carrusel"
      onTouchStart={alTocar}
      onTouchEnd={alSoltar}
      // Solo el teclado detiene el avance; ni el mouse ni un clic lo frenan.
      onFocusCapture={(event) => {
        if (event.target.matches(":focus-visible")) pause();
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) resume();
      }}
    >
      <div className="relative flex min-h-[88vh] flex-col justify-end">
        {/* ── Imagen con efecto Ken Burns ─────────────────────────────────── */}
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={current}
            className="absolute inset-0 h-full w-full overflow-hidden"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              height: "100%",
            }}
            initial={{ opacity: 0, scale: reducedMotion ? 1 : 1.08 }}
            animate={{ opacity: 1, scale: reducedMotion ? 1 : 1.03 }} // zoom lento continuo
            exit={{ opacity: 0, scale: 1 }}
            transition={{
              opacity: { duration: 0.9, ease: "easeOut" },
              scale: { duration: DURATION / 1000 + 1, ease: "linear" },
            }}
          >
            <div
              className="relative h-full w-full"
              style={{ position: "relative", width: "100%", height: "100%" }}
            >
              <Image
                src={slide.imagen}
                alt={slide.alt}
                fill
                priority={current === 0}
                fetchPriority={current === 0 ? "high" : "auto"}
                sizes="100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/15" />
              <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-bosque/90 to-transparent" />
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 mx-auto w-full max-w-container-semta px-gutter-mobile pb-6 pt-20 sm:px-gutter-desktop sm:pb-10 sm:pt-36">
          <AnimatePresence mode="wait" initial={false}>
            {/* Reveal escalonado: chip → título → descripción → botones */}
            <motion.div
              key={current}
              className="max-w-3xl"
              variants={containerVariants}
              initial={false}
              animate="show"
              exit="exit"
            >
              {/* Chip */}
              <motion.span
                variants={itemVariants}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-label-md font-semibold text-white backdrop-blur"
              >
                <span className="size-2 rounded-full bg-primary-fixed" />
                {slide.chip}
              </motion.span>

              {/* Título */}
              <motion.h1
                variants={itemVariants}
                className="mt-6 font-display break-words text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-[56px]"
              >
                {slide.titulo}
              </motion.h1>

              {/* Descripción */}
              <motion.p
                variants={itemVariants}
                className="mt-5 max-w-2xl text-body-lg leading-relaxed text-white/85"
              >
                {slide.descripcion}
              </motion.p>

              {/* Botones */}
              <motion.div
                variants={itemVariants}
                className="mt-8 flex flex-wrap items-center gap-4"
              >
                {slide.botones.map((btn, i) => (
                  <Button
                    key={btn.text}
                    href={btn.path}
                    variant={i === 0 ? "accent" : "inverse"}
                    icono={btn.icono}
                    className={i === 0 ? "shadow-lg" : undefined}
                  >
                    {btn.text}
                  </Button>
                ))}
              </motion.div>
              {nota}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Indicadores: barras en escritorio, puntos en móvil */}
        <div className="relative z-10 mx-auto w-full max-w-container-semta px-gutter-desktop pb-6">
          <div className="hidden h-6 max-w-xs items-center gap-1 md:flex">
            {slides.map((s, i) => (
              <ControlButton
                key={s.imagen}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir al slide ${i + 1}`}
                aria-current={i === current}
                className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/30"
              >
                {i === current && (
                  <motion.span
                    key={`${current}-${paused ? "p" : "r"}`}
                    className="absolute inset-0 origin-left rounded-full bg-primary-fixed"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: paused || reducedMotion ? 1 : [0, 1] }}
                    transition={{
                      duration: paused || reducedMotion ? 0 : DURATION / 1000,
                      ease: "linear",
                    }}
                  />
                )}
              </ControlButton>
            ))}
          </div>
          <div className="flex items-center md:hidden">
            {slides.map((s, i) => (
              <ControlButton
                key={s.imagen}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir al slide ${i + 1}`}
                aria-current={i === current}
                className="group -mx-1 grid size-11 place-items-center"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2.5 rounded-full transition-all",
                    i === current
                      ? "scale-125 bg-primary-fixed"
                      : "bg-white/40 group-hover:bg-white/70",
                  )}
                />
              </ControlButton>
            ))}
          </div>
        </div>

        {/* ── Caption flotante — desktop ───────────────────────────────────── */}
        {slide.captionTexto && (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current}
              className="absolute bottom-24 right-8 z-10 hidden max-w-xs rounded-2xl border border-white/15 bg-white/10 p-5 text-white backdrop-blur-md xl:block"
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.35, delay: 0.2 }}
            >
              <div className="flex items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary-fixed text-bosque">
                  <MaterialIcon name={slide.captionIcono} className="text-[22px]" />
                </span>
                <div>
                  <p className="font-label-caps text-white/60">{slide.captionTitulo}</p>
                  <p className="mt-1 text-body-md font-medium leading-snug">{slide.captionTexto}</p>
                  <ControlButton
                    type="button"
                    onClick={handleOpenViewer}
                    aria-label="Ver imagen ampliada"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-label-xs font-semibold text-white/90 transition-colors hover:bg-white/25"
                  >
                    <MaterialIcon name="zoom_in" className="text-[16px] text-primary-fixed" />
                    <span>Ver imagen</span>
                  </ControlButton>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      {children}
    </section>
  );
}
