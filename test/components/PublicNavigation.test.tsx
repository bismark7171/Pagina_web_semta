import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import NoticiasInstitucionales from "@/components/noticias/NoticiasInstitucionales";
import AgendaArchivo from "@/components/noticias/AgendaArchivo";
import { noticias } from "@/data/noticias";
import { menuItems } from "@/data/menuItems";
import { footerColumns } from "@/data/footer";

describe("Organización de los recorridos públicos", () => {
  it("muestra el archivo completo y sus resúmenes sin enlazar a sí mismo", () => {
    render(<NoticiasInstitucionales completo />);
    for (const noticia of noticias) {
      expect(screen.getByRole("heading", { name: noticia.titulo })).toBeInTheDocument();
      if (noticia.contenido?.length) {
        // El artículo completo reemplaza al resumen en la vista pública.
        expect(screen.getByText(noticia.contenido[0])).toBeInTheDocument();
      } else {
        expect(screen.getByText(noticia.resumen)).toBeInTheDocument();
      }
    }
    expect(screen.queryByRole("link", { name: "Explorar noticias" })).toBeNull();
  });
  it("mantiene las actividades en una sección identificable sin otro título principal", () => {
    const { container } = render(<AgendaArchivo />);
    expect(container.querySelector("#agenda")).toBeTruthy();
    expect(container.querySelector("h1")).toBeNull();
    expect(screen.getAllByText("Actividad pasada")).toHaveLength(4);
    expect(screen.queryByRole("link", { name: "Registrarme" })).toBeNull();
  });
  it("ofrece una entrada de reservas en Casa y mantiene visibles las funciones de Formación", () => {
    const casa = menuItems.find((item) => item.label === "Casa SEMTA")!;
    expect(casa.children?.map((item) => item.href)).toEqual(["/casa-semta", "/reservas"]);
    const links = menuItems.flatMap((item) => [
      item.href,
      ...(item.children ?? []).map((child) => child.href),
    ]);
    expect(links).not.toContain("/reservar");
    expect(links).not.toContain("/llamar");
    expect(links).not.toContain("/agenda");
    // Agenda desactivada: ni el menú ni el pie deben llevar a ella.
    const enlacesPie = footerColumns.flatMap((column) => column.links).map((l) => l.href);
    expect([...links, ...enlacesPie].some((href) => href.includes("agenda"))).toBe(false);
    expect(links).toContain("/verificar-certificado");
    expect(links).toContain("/pasantias");
    expect(
      footerColumns
        .flatMap((column) => column.links)
        .find((link) => link.label === "Reservar Espacios")?.href,
    ).toBe("/reservas");
  });
});
