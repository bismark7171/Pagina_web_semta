/**
 * MapaBolivia.tsx
 * Wrapper con next/dynamic + ssr: false para el mapa Leaflet.
 *
 * Leaflet accede a `window` y explota en SSR si se importa directo.
 * next/dynamic con ssr:false garantiza que solo se carga en el browser.
 *
 * PATRÓN OBLIGATORIO para cualquier librería que use window/document:
 *   const Componente = dynamic(() => import('./ComponenteInner'), { ssr: false })
 */

"use client";

import dynamic from "next/dynamic";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { CargarAlVer } from "@/components/ui/CargarAlVer";
import { projects } from "@/data/projects";
import type { MunicipioMapa } from "./MapaBoliviaInner";

const defaultMunicipios: MunicipioMapa[] = (() => {
  const counts: Record<string, { count: number; nombre: string }> = {};
  for (const p of projects) {
    if (!p.municipio) continue;
    const key = p.municipio.toLowerCase().trim();
    if (!counts[key]) {
      counts[key] = { count: 0, nombre: p.municipio };
    }
    counts[key].count += 1;
  }
  return Object.entries(counts).map(([id, data]) => ({
    id,
    nombre: data.nombre,
    cantidadProyectos: data.count,
  }));
})();

// Mismo aspecto mientras el mapa espera ser visible y mientras descarga su JS.
function MapaCargando() {
  return (
    <div className="flex h-[420px] items-center justify-center rounded-2xl bg-surface-container animate-pulse">
      <div className="text-center">
        <MaterialIcon name="map" className="text-[40px] text-on-surface-variant/30" />
        <p className="mt-2 text-body-sm text-on-surface-variant/50">Cargando mapa...</p>
      </div>
    </div>
  );
}

// Carga diferida: no afecta el LCP de la página principal
const MapaBoliviaInner = dynamic(() => import("./MapaBoliviaInner"), {
  ssr: false,
  loading: () => <MapaCargando />,
});

interface Props {
  municipios?: MunicipioMapa[];
  className?: string;
}

export default function MapaBolivia({ municipios = defaultMunicipios, className }: Props) {
  return (
    <section className={className}>
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-card-semta sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <SectionLabel icono="map">Cobertura territorial</SectionLabel>
              <h2 className="mt-2 font-headline-xl text-on-surface">Presencia SEMTA en Bolivia</h2>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                {municipios.length} municipio{municipios.length !== 1 ? "s" : ""} con proyectos
                activos o concluidos
              </p>
            </div>
            {/* Leyenda */}
            <div className="hidden shrink-0 items-center gap-2 rounded-full border border-outline-variant bg-surface-container px-4 py-2 sm:flex">
              <MaterialIcon name="location_on" className="text-[18px] text-primary" />
              <span className="text-label-md text-on-surface-variant">
                Municipios con presencia SEMTA
              </span>
            </div>
          </div>

          {/* Mapa */}
          {/* El mapa (Leaflet, ~145 kB) solo se carga al acercarse: no pesa en la primera pantalla. */}
          <CargarAlVer
            className="relative min-h-[420px] w-full overflow-hidden rounded-2xl"
            placeholder={<MapaCargando />}
          >
            <MapaBoliviaInner municipios={municipios} />
          </CargarAlVer>

          {/* Nota mobile */}
          <p className="mt-3 text-label-md text-on-surface-variant/60 sm:hidden">
            Usa dos dedos para mover el mapa
          </p>
          <p className="mt-3 hidden text-label-md text-on-surface-variant/60 sm:block">
            Mantén presionado y arrastra para navegar. Usa los botones +/− para zoom.
          </p>
        </div>
      </div>
    </section>
  );
}

export type { MunicipioMapa };
