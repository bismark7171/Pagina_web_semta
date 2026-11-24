import { useState } from "react";
import type { ILibro } from "@/types";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SearchInput } from "@/components/ui/SearchInput";
import { SelectField, TextInput } from "@/components/ui/FormFields";
import BibliotecaCatalog from "@/components/biblioteca/BibliotecaCatalog";
vi.mock("@/components/biblioteca/DocumentoCard", () => ({
  default: ({ libro }: { libro: { titulo: string } }) => <article>{libro.titulo}</article>,
}));

function SearchExample({ onSubmit }: { onSubmit: () => void }) {
  const [value, setValue] = useState("agua");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <SearchInput aria-label="Buscar" value={value} onValueChange={setValue} />
    </form>
  );
}
describe("Controles compartidos", () => {
  it("limpia la búsqueda, devuelve el foco y no envía el formulario", () => {
    const submit = vi.fn();
    render(<SearchExample onSubmit={submit} />);
    fireEvent.click(screen.getByRole("button", { name: "Limpiar búsqueda" }));
    expect(screen.getByRole("textbox", { name: "Buscar" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Buscar" })).toHaveFocus();
    expect(submit).not.toHaveBeenCalled();
  });
  it("respeta disabled en búsqueda y limpieza", () => {
    render(<SearchInput aria-label="Buscar" value="agua" onValueChange={vi.fn()} disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("button")).toBeDisabled();
  });
  it("mantiene validación y datos nativos del formulario", () => {
    const { container } = render(
      <form>
        <TextInput
          aria-label="Correo"
          name="email"
          type="email"
          required
          defaultValue="qa@example.test"
        />
        <SelectField aria-label="Tipo" name="tipo" defaultValue="agua">
          <option value="agua">Agua</option>
        </SelectField>
      </form>,
    );
    expect(screen.getByLabelText("Correo")).toBeRequired();
    const data = new FormData(container.querySelector("form")!);
    expect(data.get("email")).toBe("qa@example.test");
    expect(data.get("tipo")).toBe("agua");
  });
});
const libros: ILibro[] = [
  {
    id: "1",
    titulo: "Agua comunitaria",
    autor: "Ana",

    gestion: "2024",
    categoria: "Agua",
    paginas: 20,
    descripcion: "Riego",
    etiquetas: [],
    idioma: "Español",
    portada: null,
    urlPdf: "",
    esDestacado: false,
    icono: "menu_book",
    search: "agua",
  },
  {
    id: "2",
    titulo: "Semillas nativas",
    autor: "Luis",

    gestion: "2023",
    categoria: "Cultivos",
    paginas: 30,
    descripcion: "Producción",
    etiquetas: [],
    idioma: "Español",
    portada: null,
    urlPdf: "",
    esDestacado: false,
    icono: "menu_book",
    search: "semillas",
  },
];
describe("Biblioteca con filtros compartidos", () => {
  it("busca y limpia sin perder el catálogo", () => {
    render(<BibliotecaCatalog libros={libros} />);
    fireEvent.change(screen.getByLabelText("Buscar libros"), { target: { value: "comunitaria" } });
    expect(screen.getByText("Agua comunitaria")).toBeInTheDocument();
    expect(screen.queryByText("Semillas nativas")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Borrar búsqueda" }));
    expect(screen.getByText("Semillas nativas")).toBeInTheDocument();
  });
  it("combina categoría y año, y reinicia ambos", () => {
    render(<BibliotecaCatalog libros={libros} />);
    fireEvent.change(screen.getByLabelText("Filtrar por categoría"), { target: { value: "Agua" } });
    fireEvent.change(screen.getByLabelText("Filtrar por año"), { target: { value: "2023" } });
    expect(screen.getByText("No se encontraron resultados")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(screen.getByLabelText("Filtrar por categoría")).toHaveValue("");
    expect(screen.getByLabelText("Filtrar por año")).toHaveValue("");
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });
});
