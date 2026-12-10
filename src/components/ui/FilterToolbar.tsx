"use client";
import type { ReactNode } from "react";
import { SearchInput } from "@/components/ui/SearchInput";

interface FilterToolbarProps {
  /** Texto accesible del buscador (obligatorio). */
  searchLabel: string;
  searchPlaceholder: string;
  clearLabel?: string;
  query: string;
  onQueryChange: (value: string) => void;
  /** Selects u otros controles a la derecha del buscador. */
  filters?: ReactNode;
  /** Controles de la fila inferior, a la izquierda (p. ej. chips de estado). */
  footer?: ReactNode;
  /** Texto del contador de resultados, a la derecha de la fila inferior. */
  count: string;
  className?: string;
}

/**
 * Barra global de búsqueda y filtros: buscador + filtros + contador.
 * Es la única fuente del diseño; Proyectos y Biblioteca solo aportan sus filtros.
 */
export function FilterToolbar({
  searchLabel,
  searchPlaceholder,
  clearLabel,
  query,
  onQueryChange,
  filters,
  footer,
  count,
  className = "",
}: FilterToolbarProps) {
  return (
    <div
      role="search"
      className={`flex flex-col gap-6 rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm ${className}`}
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          containerClassName="flex-1"
          aria-label={searchLabel}
          value={query}
          onValueChange={onQueryChange}
          placeholder={searchPlaceholder}
          clearLabel={clearLabel}
        />
        {filters && <div className="flex flex-wrap items-center gap-3">{filters}</div>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant/60 pt-4">
        <div className="flex flex-wrap items-center gap-2">{footer}</div>
        <div aria-live="polite" className="text-label-md font-semibold text-primary">
          {count}
        </div>
      </div>
    </div>
  );
}
