"use client";

import { useCallback, useEffect, useState } from "react";

/** Normaliza un índice al rango válido del carrusel. */
function clampIndex(i: number, length: number, loop: boolean) {
  if (length <= 0) return 0;
  if (loop) return ((i % length) + length) % length;
  return Math.min(Math.max(i, 0), length - 1);
}

export interface UseCarouselOptions {
  /** Cantidad de slides/elementos. */
  length: number;
  /** Índice inicial (útil para abrir un visor en una foto concreta). */
  initialIndex?: number;
  /** Intervalo de autoavance en ms. */
  intervalMs?: number;
  /** Inicia reproduciendo automáticamente. */
  autoPlay?: boolean;
  /** Vuelve al inicio al llegar al final. */
  loop?: boolean;
  /** Desactiva animación/autoavance por preferencia de accesibilidad. */
  reducedMotion?: boolean;
}

export interface UseCarouselResult {
  index: number;
  goTo: (index: number) => void;
  next: () => void;
  prev: () => void;
  paused: boolean;
  pause: () => void;
  resume: () => void;
  playing: boolean;
  setPlaying: (value: boolean) => void;
  togglePlaying: () => void;
  canPrev: boolean;
  canNext: boolean;
}

/**
 * Lógica reutilizable de carrusel (índice, autoavance, pausa, loop).
 * Sin UI: úsalo en cualquier módulo (hero, tarjetas, galerías, testimonios).
 */
export function useCarousel({
  length,
  initialIndex = 0,
  intervalMs = 5000,
  autoPlay = true,
  loop = true,
  reducedMotion = false,
}: UseCarouselOptions): UseCarouselResult {
  const [index, setIndex] = useState(() => clampIndex(initialIndex, length, loop));
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(autoPlay);

  const clamp = useCallback((i: number) => clampIndex(i, length, loop), [length, loop]);

  const goTo = useCallback((i: number) => setIndex(clamp(i)), [clamp]);

  const next = useCallback(() => {
    setIndex((c) =>
      loop ? (c + 1) % Math.max(length, 1) : Math.min(c + 1, Math.max(length - 1, 0)),
    );
  }, [length, loop]);

  const prev = useCallback(() => {
    setIndex((c) => (loop ? (c - 1 + length) % Math.max(length, 1) : Math.max(c - 1, 0)));
  }, [length, loop]);

  useEffect(() => {
    if (paused || !playing || reducedMotion || length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((c) => (loop ? (c + 1) % length : Math.min(c + 1, length - 1)));
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [paused, playing, reducedMotion, length, intervalMs, loop]);

  // Si la longitud cambia, mantener índice válido.
  useEffect(() => {
    setIndex((c) => clamp(c));
  }, [clamp]);

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);
  const togglePlaying = useCallback(() => setPlaying((v) => !v), []);

  return {
    index,
    goTo,
    next,
    prev,
    paused,
    pause,
    resume,
    playing,
    setPlaying,
    togglePlaying,
    canPrev: loop || index > 0,
    canNext: loop || index < length - 1,
  };
}
