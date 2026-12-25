/**
 * Pantalla de carga entre páginas: el mismo splash del sistema SEMTA.
 */
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Loading from "@/app/loading";
import {
  HOJAS_CARGA,
  MENSAJES_CARGA,
  SplashCarga,
  avanceCarga,
  mensajeCarga,
} from "@/components/ui/SplashCarga";

describe("SplashCarga", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("la carga entre páginas usa el splash del sistema", () => {
    render(<Loading />);
    expect(screen.getByRole("status", { name: "Cargando página" })).toBeInTheDocument();
    expect(screen.getByText("TECNOLOGÍAS APROPIADAS · 40+ AÑOS")).toBeInTheDocument();
    expect(
      screen.getByText("Soberanía alimentaria y resiliencia en el territorio boliviano"),
    ).toBeInTheDocument();
    expect(screen.getByAltText("SEMTA")).toBeInTheDocument();
  });

  it("solo caen hojas: las 12 del sistema, sin rayos ni íconos desconocidos", () => {
    const { container } = render(<SplashCarga />);
    expect(container.querySelectorAll("[data-hoja]")).toHaveLength(12);
    expect(container.querySelectorAll(".lucide-leaf")).toHaveLength(12);
    expect(container.querySelector(".lucide-zap")).toBeNull();
    expect(container.querySelector(".lucide-circle-help, .lucide-circle-question-mark")).toBeNull();
    // Mismos valores que _FloatingLeavesBackground en el sistema.
    expect(HOJAS_CARGA[1]).toEqual({
      izquierda: 16,
      tamano: 23,
      duracion: 7,
      retraso: 1.5,
    });
  });

  it("la barra avanza con los mensajes del sistema y no llega al 100 %", () => {
    render(<SplashCarga />);
    expect(screen.getByText(MENSAJES_CARGA[0])).toBeInTheDocument();
    expect(screen.getByText("0%")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByText(MENSAJES_CARGA[1])).toBeInTheDocument();
    expect(screen.queryByText("0%")).toBeNull();

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(screen.getByText(MENSAJES_CARGA[2])).toBeInTheDocument();

    expect(avanceCarga(60_000)).toBeLessThan(0.91);
    expect(mensajeCarga(0)).toBe("Iniciando plataforma...");
  });
});
