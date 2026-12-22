"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import ProjectQueryFilter from "./ProjectQueryFilter";
import type { IProject } from "@/types";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

import ProjectModal from "./ProjectModal";
import { Button } from "@/components/ui/Button";
import ProjectCard from "./ProjectCard";
import ProjectsFilter from "./ProjectsFilter";

interface Props {
  projects?: IProject[];
  proyectos?: IProject[];
  municipios?: string[];
  initialTipo?: string;
}

/** Un proyecto puede abarcar varios municipios: "Corocoro, Calacoto". */
const municipiosDe = (p: IProject) => p.municipio.split(", ").filter(Boolean);

export default function ProjectsExplorer({
  projects,
  proyectos,
  municipios: municipiosProp,
  initialTipo = "",
}: Props) {
  const allProjects = useMemo(() => projects ?? proyectos ?? [], [projects, proyectos]);

  const [search, setSearch] = useState("");
  const [estadoFilter, setEstadoFilter] = useState<string>("Todos");
  const [tipoFilter, setTipoFilter] = useState<string>("");
  const [requestedTipo, setRequestedTipo] = useState(initialTipo);
  const [requestedMunicipio, setRequestedMunicipio] = useState("");
  const [municipioFilter, setMunicipioFilter] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<IProject | null>(null);
  // Cuántos proyectos mostrar cuando no hay filtros activos
  const INICIAL = 3;
  const [visibles, setVisibles] = useState(INICIAL);

  // Tipos únicos
  const tipos = useMemo(() => {
    const set = new Set<string>();
    allProjects.forEach((p) => {
      if (p.tipo) set.add(p.tipo);
    });
    return Array.from(set).sort();
  }, [allProjects]);

  useEffect(() => {
    const requested = requestedTipo === "agua" ? "Agua y Riego" : requestedTipo;
    const match = tipos.find(
      (tipo) => tipo.toLocaleLowerCase("es") === requested.toLocaleLowerCase("es"),
    );
    setTipoFilter(match ?? "");
    if (requestedTipo === "agua" && !match) setSearch("agua");
    else if (requestedTipo !== "agua") setSearch((current) => (current === "agua" ? "" : current));
  }, [requestedTipo, tipos]);

  // Municipios únicos
  const municipios = useMemo(() => {
    if (municipiosProp && municipiosProp.length > 0) {
      return municipiosProp;
    }
    const set = new Set<string>();
    allProjects.forEach((p) => {
      municipiosDe(p).forEach((municipio) => set.add(municipio));
    });
    return Array.from(set).sort();
  }, [allProjects, municipiosProp]);

  // Enlace del mapa: /proyectos?municipio=Calacoto
  useEffect(() => {
    const buscado = requestedMunicipio.toLocaleLowerCase("es");
    setMunicipioFilter(municipios.find((m) => m.toLocaleLowerCase("es") === buscado) ?? "");
  }, [requestedMunicipio, municipios]);

  // Solo se ofrecen los estados que tienen algún proyecto.
  const estados = useMemo(() => allProjects.map((p) => String(p.estado)), [allProjects]);

  // Filtrado
  const filtered = useMemo(() => {
    return allProjects.filter((p) => {
      if (estadoFilter !== "Todos" && p.estado !== estadoFilter) return false;
      if (tipoFilter && p.tipo !== tipoFilter) return false;
      if (municipioFilter && !municipiosDe(p).includes(municipioFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const haystack = [
          p.titulo,
          p.descripcion,
          p.municipio,
          p.financiador,
          p.cooperante,
          p.tipo,
          p.estado,
          p.search,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [allProjects, estadoFilter, tipoFilter, municipioFilter, search]);

  // ¿Hay algún filtro activo? → mostrar todos los resultados sin límite
  const hayFiltros =
    search.trim() !== "" || estadoFilter !== "Todos" || tipoFilter !== "" || municipioFilter !== "";

  // Reset visibles cuando cambian los filtros
  useEffect(() => {
    setVisibles(INICIAL);
  }, [search, estadoFilter, tipoFilter, municipioFilter]);

  const proyectosVisibles = hayFiltros ? filtered : filtered.slice(0, visibles);
  const hayMas = !hayFiltros && filtered.length > visibles;

  const handleResetFilters = () => {
    setSearch("");
    setEstadoFilter("Todos");
    setTipoFilter("");
    setMunicipioFilter("");
    setVisibles(INICIAL);
  };

  return (
    <div className="space-y-8">
      <Suspense fallback={null}>
        <ProjectQueryFilter
          initialTipo={initialTipo}
          onChange={setRequestedTipo}
          onMunicipio={setRequestedMunicipio}
        />
      </Suspense>
      {/* Barra de Filtros y Búsqueda */}
      <ProjectsFilter
        filtros={{
          busqueda: search,
          estado: estadoFilter,
          tipo: tipoFilter,
          municipio: municipioFilter,
        }}
        onChange={(filtros) => {
          setSearch(filtros.busqueda);
          setEstadoFilter(filtros.estado);
          setTipoFilter(filtros.tipo);
          setMunicipioFilter(filtros.municipio);
        }}
        total={filtered.length}
        tipos={tipos}
        municipios={municipios}
        estados={estados}
        allValue=""
      />
      {/* Grilla de Resultados */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-outline-variant bg-surface-container-lowest p-12 text-center">
          <MaterialIcon name="search_off" className="text-[48px] text-on-surface-variant/40" />
          <h3 className="mt-4 font-headline-md text-on-surface">Sin resultados</h3>
          <p className="mt-2 text-body-sm text-on-surface-variant">
            No se encontraron proyectos con los criterios de búsqueda actuales.
          </p>
          <div className="mt-6">
            <Button variant="outline" size="sm" icono="restart_alt" onClick={handleResetFilters}>
              Limpiar filtros
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {proyectosVisibles.map((proj) => (
              <ProjectCard key={proj.id} project={proj} onOpen={() => setSelectedProject(proj)} />
            ))}
          </div>

          {/* Botón "Ver más" — solo cuando no hay filtros y quedan proyectos ocultos */}
          {hayMas && (
            <div className="flex justify-center pt-4">
              <Button
                variant="outline"
                size="md"
                icono="expand_more"
                onClick={() => setVisibles(filtered.length)}
              >
                Ver todos los proyectos ({filtered.length})
              </Button>
            </div>
          )}
        </>
      )}

      {/* Modal de Detalle / Ficha Técnica */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
