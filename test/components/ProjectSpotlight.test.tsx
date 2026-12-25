import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ProjectSpotlight from "@/components/home/ProjectSpotlight";
import { projects } from "../fixtures/proyectos";
import HomeFeaturedProject from "@/components/home/HomeFeaturedProject";
import { urlProyecto } from "@/lib/proyectoUrl";
const mock = vi.hoisted(() => ({ catalog: vi.fn() }));
vi.mock("@/lib/firebase/publicProjectCatalog", () => ({ getPublicProjectCatalog: mock.catalog }));
afterEach(() => vi.clearAllMocks());
it("el destacado muestra objetivo y resultados y lleva a la página del proyecto", () => {
  render(
    <ProjectSpotlight
      project={projects[0]}
      objetivo="Objetivo publicado"
      resultados="Resultado publicado"
    />,
  );
  expect(screen.getByText("Objetivo publicado")).toBeInTheDocument();
  expect(screen.getByText("Resultado publicado")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Ficha Técnica" })).toHaveAttribute(
    "href",
    urlProyecto(projects[0]),
  );
});
describe("destacado sin datos inventados", () => {
  it("no muestra proyectos cuando el catálogo público está vacío", async () => {
    mock.catalog.mockResolvedValue([]);
    expect(await HomeFeaturedProject()).toBeNull();
  });
  it("no rompe Inicio si falla la consulta", async () => {
    mock.catalog.mockRejectedValue(new Error("No disponible"));
    expect(await HomeFeaturedProject()).toBeNull();
  });
  it("elige un registro con objetivo y resultados cuando existe", async () => {
    mock.catalog.mockResolvedValue([
      { project: projects[0], hasImagen: true, objetivo: "", resultados: "" },
      {
        project: projects[1],
        hasImagen: true,
        objetivo: "Objetivo real",
        resultados: "Resultado real",
      },
    ]);
    expect((await HomeFeaturedProject())?.props.project.id).toBe(projects[1].id);
  });
});

it("no destaca fotografías de referencia cuando no hay imágenes publicadas", async () => {
  mock.catalog.mockResolvedValue([
    { project: projects[0], hasImagen: false, objetivo: "Objetivo", resultados: "Resultado" },
  ]);
  expect(await HomeFeaturedProject()).toBeNull();
});
