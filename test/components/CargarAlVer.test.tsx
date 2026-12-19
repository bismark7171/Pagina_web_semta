import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CargarAlVer } from "@/components/ui/CargarAlVer";

type Callback = (entradas: Array<{ isIntersecting: boolean }>) => void;

afterEach(() => vi.unstubAllGlobals());

function observadorFalso() {
  let cb: Callback = () => {};
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(c: Callback) {
        cb = c;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  return { avisar: (v: boolean) => cb([{ isIntersecting: v }]), disconnect };
}

describe("CargarAlVer", () => {
  it("muestra el marcador y no monta el contenido pesado hasta ser visible", () => {
    observadorFalso();
    render(
      <CargarAlVer placeholder={<p>cargando</p>}>
        <p>mapa pesado</p>
      </CargarAlVer>,
    );
    expect(screen.getByText("cargando")).toBeInTheDocument();
    expect(screen.queryByText("mapa pesado")).not.toBeInTheDocument();
  });

  it("monta el contenido al acercarse y deja de observar", () => {
    const o = observadorFalso();
    render(
      <CargarAlVer placeholder={<p>cargando</p>}>
        <p>mapa pesado</p>
      </CargarAlVer>,
    );
    act(() => o.avisar(false));
    expect(screen.queryByText("mapa pesado")).not.toBeInTheDocument();
    act(() => o.avisar(true));
    expect(screen.getByText("mapa pesado")).toBeInTheDocument();
    expect(o.disconnect).toHaveBeenCalled();
  });

  it("sin IntersectionObserver monta de inmediato: nunca se pierde contenido", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(
      <CargarAlVer placeholder={<p>cargando</p>}>
        <p>mapa pesado</p>
      </CargarAlVer>,
    );
    expect(screen.getByText("mapa pesado")).toBeInTheDocument();
  });
});
