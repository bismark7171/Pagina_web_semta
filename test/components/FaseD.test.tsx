/**
 * test/components/FaseD.test.tsx
 * Fase D: MapaBolivia con Leaflet.
 */

import type { ReactNode } from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import MapaBolivia, { type MunicipioMapa } from "@/components/home/MapaBolivia";
import MapaBoliviaInner from "@/components/home/MapaBoliviaInner";

// ─── Mocks: Leaflet no corre en jsdom ─────────────────────────────────────────
// react-leaflet se reemplaza por componentes que solo pasan children;
// leaflet por un stub con divIcon e Icon.Default de mentira.
vi.mock("react-leaflet", () => ({
  MapContainer: ({ children }: { children?: ReactNode }) => children,
  TileLayer: () => null,
  Marker: ({ children }: { children?: ReactNode }) => children,
  Tooltip: ({ children }: { children?: ReactNode }) => children,
  Popup: ({ children }: { children?: ReactNode }) => children,
  ZoomControl: () => null,
}));

vi.mock("leaflet", () => ({
  default: {
    divIcon: () => ({}),
    Icon: { Default: { prototype: {}, mergeOptions: () => {} } },
  },
}));

// El wrapper carga el mapa con next/dynamic ssr:false — en tests lo anulamos.
vi.mock("next/dynamic", () => ({
  __esModule: true,
  default: () => () => null,
}));

describe("MapaBolivia — wrapper Leaflet", () => {
  const municipiosPrueba: MunicipioMapa[] = [
    { id: "batallas", nombre: "Batallas", cantidadProyectos: 2 },
    { id: "colomi", nombre: "Colomi", cantidadProyectos: 1 },
  ];

  it("renderiza el encabezado con el conteo de municipios", () => {
    render(<MapaBolivia municipios={municipiosPrueba} />);
    expect(
      screen.getByRole("heading", { name: /Presencia SEMTA en Bolivia/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2 municipios con proyectos/)).toBeInTheDocument();
  });

  it("muestra la leyenda de presencia SEMTA", () => {
    render(<MapaBolivia municipios={[]} />);
    expect(screen.getByText(/Municipios con presencia SEMTA/)).toBeInTheDocument();
  });
});

describe("MapaBoliviaInner — mapa Leaflet", () => {
  const municipiosPrueba: MunicipioMapa[] = [
    {
      id: "batallas",
      nombre: "Batallas",
      cantidadProyectos: 2,
      ubicacion: { lat: -16.3, lng: -68.3 },
    },
    { id: "colomi", nombre: "Colomi", cantidadProyectos: 1 },
    { id: "sin-coords", nombre: "Desconocido", cantidadProyectos: 4 },
  ];

  it("crea marcadores para todos los municipios (con fallback de coords)", () => {
    render(<MapaBoliviaInner municipios={municipiosPrueba} />);
    expect(screen.getByText("Batallas")).toBeInTheDocument();
    expect(screen.getByText("Colomi")).toBeInTheDocument();
    // Sin coords conocidas se dispersa sobre el altiplano en vez de ocultarse
    expect(screen.getByText("Desconocido")).toBeInTheDocument();
  });

  it("usa plural según la cantidad de proyectos", () => {
    render(<MapaBoliviaInner municipios={municipiosPrueba} />);
    expect(screen.getByText(/2 proyectos SEMTA/)).toBeInTheDocument();
    expect(screen.getByText(/1 proyecto SEMTA/)).toBeInTheDocument();
  });

  it("renderiza el mapa vacío sin marcadores", () => {
    render(<MapaBoliviaInner municipios={[]} />);
    expect(screen.queryByText("Batallas")).not.toBeInTheDocument();
  });
});
