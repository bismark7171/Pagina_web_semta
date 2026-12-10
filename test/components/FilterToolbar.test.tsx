import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { FilterToolbar } from "@/components/ui/FilterToolbar";

describe("FilterToolbar (barra global de búsqueda y filtros)", () => {
  it("muestra buscador, filtros, pie y contador, y notifica el texto", () => {
    const onQueryChange = vi.fn();
    render(
      <FilterToolbar
        searchLabel="Buscar algo"
        searchPlaceholder="Buscar..."
        query=""
        onQueryChange={onQueryChange}
        filters={<button>Filtro</button>}
        footer={<span>Pie</span>}
        count="3 resultados"
      />,
    );
    expect(screen.getByRole("search")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Filtro" })).toBeInTheDocument();
    expect(screen.getByText("Pie")).toBeInTheDocument();
    expect(screen.getByText("3 resultados")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Buscar algo"), { target: { value: "agua" } });
    expect(onQueryChange).toHaveBeenCalledWith("agua");
  });
});
