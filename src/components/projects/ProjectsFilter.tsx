"use client";
import { SearchInput } from "@/components/ui/SearchInput";
import { SelectField } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { tiposProyecto, municipiosProyecto } from "@/data/projects";
export type Filtros = { estado: string; tipo: string; municipio: string; busqueda: string };
const ESTADOS = ["Todos", "En Ejecución", "Concluido", "Planificado"] as const;
interface Props {
  filtros: Filtros;
  onChange: (filtros: Filtros) => void;
  total: number;
  municipios?: string[];
  tipos?: string[];
  allValue?: string;
}
export default function ProjectsFilter({
  filtros,
  onChange,
  total,
  municipios = municipiosProyecto,
  tipos = tiposProyecto,
  allValue = "Todos",
}: Props) {
  const countText = `${total} proyecto${total !== 1 ? "s" : ""} encontrado${total !== 1 ? "s" : ""}`;
  return (
    <div className="flex flex-col gap-6 rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Campo de búsqueda */}
        <SearchInput
          containerClassName="flex-1"
          aria-label="Buscar proyectos"
          value={filtros.busqueda}
          onValueChange={(busqueda) => onChange({ ...filtros, busqueda })}
          placeholder="Buscar proyecto por nombre, cooperante o palabra clave..."
        />

        {/* Selects de Tipo y Municipio */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-full sm:w-auto">
            <label htmlFor="select-tipo" className="sr-only">
              Filtrar por tipo
            </label>
            <SelectField
              id="select-tipo"
              aria-label="Filtrar por tipo"
              value={filtros.tipo}
              onChange={(e) => onChange({ ...filtros, tipo: e.target.value })}
            >
              <option value={allValue}>Todos los tipos</option>
              {tipos.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="w-full sm:w-auto">
            <label htmlFor="select-municipio" className="sr-only">
              Filtrar por municipio
            </label>
            <SelectField
              id="select-municipio"
              aria-label="Filtrar por municipio"
              value={filtros.municipio}
              onChange={(e) => onChange({ ...filtros, municipio: e.target.value })}
            >
              <option value={allValue}>Todos los municipios</option>
              {municipios.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </SelectField>
          </div>
        </div>
      </div>

      {/* Botones de filtro por Estado y contador */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/60 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-label-sm font-medium text-on-surface-variant mr-1">Estado:</span>
          {ESTADOS.map((est) => {
            const active = filtros.estado === est;
            return (
              <Button
                key={est}
                size="sm"
                variant={active ? "solid" : "secondary"}
                aria-pressed={active}
                onClick={() => onChange({ ...filtros, estado: est })}
              >
                {est}
              </Button>
            );
          })}
        </div>

        <div className="text-label-md font-semibold text-primary">{countText}</div>
      </div>
    </div>
  );
}
