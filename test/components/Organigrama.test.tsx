import { expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
vi.mock("@/components/ui/ZoomableImage", () => ({
  ZoomableImage: () => <div data-testid="imagen-organigrama" />,
}));
import Organigrama from "@/components/nosotros/Organigrama";

it("respeta el orden de los órganos de gobierno del organigrama institucional", () => {
  render(<Organigrama />);
  const gobierno = screen.getByRole("list", { name: "Órganos de gobierno en orden jerárquico" });
  expect(
    within(gobierno)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["Asamblea de Socios", "Consejo Directivo", "Dirección Ejecutiva"]);
});

it("mantiene cada departamento en su área y los equipos de campo compartidos en Técnica", () => {
  render(<Organigrama />);
  const areas = screen.getByRole("list", { name: "Áreas dependientes de la Dirección Ejecutiva" });
  const ramas = within(areas).getAllByRole("heading", { level: 3 });
  expect(ramas.map((item) => item.textContent)).toEqual([
    "Área Técnica",
    "Área Administrativa-Financiera",
    "Área de Monitoreo y Evaluación",
  ]);
  const expected = [
    ["Innovación Tecnológica", "Conservación de Ecosistemas", "Equidad Social", "Gobernanza"],
    ["Contabilidad", "Recursos Humanos", "Logística"],
    ["Sistema de Seguimiento", "Evaluación de Impacto"],
  ];
  ramas.forEach((heading, index) => {
    const area = heading.closest("li")!;
    expect(
      within(area)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(expected[index]);
    expect(within(area).queryByText("Equipos de Campo") !== null).toBe(index === 0);
  });
  expect(
    screen.getByText("Vinculados a los cuatro departamentos del Área Técnica."),
  ).toBeInTheDocument();
});
