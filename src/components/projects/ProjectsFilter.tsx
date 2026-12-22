"use client";
import { FilterToolbar } from "@/components/ui/FilterToolbar";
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
  /** Estados que sí tienen proyectos; los vacíos no se ofrecen. */
  estados?: string[];
  allValue?: string;
}
export default function ProjectsFilter({
  filtros,
  onChange,
  total,
  municipios = municipiosProyecto,
  tipos = tiposProyecto,
  estados,
  allValue = "Todos",
}: Props) {
  const countText = `${total} proyecto${total !== 1 ? "s" : ""} encontrado${total !== 1 ? "s" : ""}`;
  return (
    <FilterToolbar
      searchLabel="Buscar proyectos"
      searchPlaceholder="Buscar proyecto por nombre, cooperante o palabra clave..."
      clearLabel="Limpiar búsqueda"
      query={filtros.busqueda}
      onQueryChange={(busqueda) => onChange({ ...filtros, busqueda })}
      count={countText}
      filters={
        <>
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
        </>
      }
      footer={
        <>
          <span className="text-label-sm font-medium text-on-surface-variant mr-1">Estado:</span>
          {ESTADOS.filter((e) => !estados || e === "Todos" || estados.includes(e)).map((est) => {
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
        </>
      }
    />
  );
}
