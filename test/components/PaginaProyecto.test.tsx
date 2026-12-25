/**
 * Página propia de cada proyecto, migas de pan y botones de compartir.
 * Nada sale a internet: el catálogo de SEMTA está simulado.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { IProject } from "@/types";
import { projects } from "../fixtures/proyectos";
import { idDeRuta, proyectosRelacionados, slugTitulo, urlProyecto } from "@/lib/proyectoUrl";
import { Compartir, enlacesCompartir } from "@/components/ui/Compartir";
import { Migas, migasParaGoogle } from "@/components/ui/Migas";
import { PageHero } from "@/components/ui/SectionHero";
import { siteDetails } from "@/data/siteDetails";

const mock = vi.hoisted(() => ({
  catalogo: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  redirect: vi.fn((ruta: string) => {
    throw new Error(`REDIRECT ${ruta}`);
  }),
}));
vi.mock("@/lib/firebase/publicProjectCatalog", () => ({ getPublicProjectCatalog: mock.catalogo }));
vi.mock("next/navigation", () => ({
  notFound: mock.notFound,
  permanentRedirect: mock.redirect,
  usePathname: () => "/proyectos",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import ProyectoPage, { generateMetadata } from "@/app/proyectos/[slug]/page";

const base = projects[0]!;
const hacer = (id: string, cambios: Partial<IProject> = {}): IProject =>
  ({ ...base, id, ...cambios }) as IProject;

const actual = hacer("A1", {
  titulo: "Riego en Quime",
  tipo: "Agua y Riego" as IProject["tipo"],
  municipio: "Quime",
  descripcion: "Sistema de riego por goteo para 40 familias.",
  cooperante: "",
  financiador: "",
});
const mismaLinea = hacer("B2", {
  titulo: "Riego en Licoma",
  tipo: actual.tipo,
  municipio: "Licoma",
});
const mismoMunicipio = hacer("C3", {
  titulo: "Huertos en Quime",
  tipo: "Agroecología" as IProject["tipo"],
  municipio: "Quime",
});
const ajeno = hacer("D4", {
  titulo: "Escuela en Corocoro",
  tipo: "Educativo" as IProject["tipo"],
  municipio: "Corocoro",
});
const catalogo = [actual, mismaLinea, mismoMunicipio, ajeno].map((project) => ({
  project,
  hasImagen: true,
  objetivo: project.id === "A1" ? "LLEVAR AGUA A LAS PARCELAS" : "",
  resultados: "",
}));

beforeEach(() => {
  vi.clearAllMocks();
  mock.catalogo.mockResolvedValue(catalogo);
});

describe("enlace propio de cada proyecto", () => {
  it("arma un nombre legible sin tildes ni signos", () => {
    expect(slugTitulo("Riego en Quime (Fase II): ¡Año 2020!")).toBe(
      "riego-en-quime-fase-ii-ano-2020",
    );
  });

  it("corta los títulos largos sin dejar palabras a medias", () => {
    const largo = slugTitulo(
      "Mejoramiento del servicio educativo del docente mediante la construccion de viviendas para maestros",
    );
    expect(largo.length).toBeLessThanOrEqual(70);
    expect(largo.endsWith("-")).toBe(false);
    expect(
      "mejoramiento-del-servicio-educativo-del-docente-mediante-la-construccion-de".startsWith(
        largo,
      ),
    ).toBe(true);
  });

  it("el id se recupera del enlace, aunque cambie el título", () => {
    expect(urlProyecto(actual)).toBe("/proyectos/riego-en-quime--A1");
    expect(idDeRuta("riego-en-quime--A1")).toBe("A1");
    expect(idDeRuta("titulo-viejo--A1")).toBe("A1");
    expect(idDeRuta("A1")).toBe("A1");
  });

  it("los parecidos van primero por línea de trabajo, luego por municipio, y nunca el mismo", () => {
    const parecidos = proyectosRelacionados(actual, catalogo).map((p) => p.id);
    expect(parecidos).toEqual(["B2", "C3"]);
  });
});

describe("página del proyecto", () => {
  it("muestra título, migas, ficha, compartir y proyectos parecidos", async () => {
    render(await ProyectoPage({ params: Promise.resolve({ slug: "riego-en-quime--A1" }) }));
    expect(screen.getByRole("heading", { level: 1, name: "Riego en Quime" })).toBeInTheDocument();

    const ruta = screen.getByRole("navigation", { name: "Ruta de navegación" });
    expect(within(ruta).getByRole("link", { name: "Proyectos" })).toHaveAttribute(
      "href",
      "/proyectos",
    );
    expect(within(ruta).getByText("Riego en Quime")).toHaveAttribute("aria-current", "page");

    expect(screen.getByText("Sistema de riego por goteo para 40 familias.")).toBeInTheDocument();
    expect(screen.getByText("Llevar agua a las parcelas")).toBeInTheDocument();
    // Sin cooperante registrado, no se inventa.
    expect(screen.queryByText("Cooperante")).not.toBeInTheDocument();

    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("/proyectos/riego-en-quime--A1")),
    );

    const parecidos = screen.getByRole("region", { name: "Proyectos parecidos" });
    expect(within(parecidos).getByText("Riego en Licoma")).toBeInTheDocument();
    expect(within(parecidos).queryByText("Escuela en Corocoro")).not.toBeInTheDocument();
  });

  it("un proyecto que no existe muestra la página de no encontrado", async () => {
    await expect(ProyectoPage({ params: Promise.resolve({ slug: "otro--ZZ" }) })).rejects.toThrow(
      "NOT_FOUND",
    );
  });

  it("un enlace viejo lleva a la dirección actual", async () => {
    await expect(
      ProyectoPage({ params: Promise.resolve({ slug: "titulo-viejo--A1" }) }),
    ).rejects.toThrow("REDIRECT /proyectos/riego-en-quime--A1");
  });

  it("le da a Google su título, descripción, dirección única y foto", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "riego-en-quime--A1" }),
    });
    expect(meta.title).toBe("Riego en Quime");
    expect(meta.description).toBe("Sistema de riego por goteo para 40 familias.");
    expect(meta.alternates?.canonical).toBe("/proyectos/riego-en-quime--A1");
    expect(JSON.stringify(meta.openGraph?.images)).toContain(actual.imagen);
  });

  it("el título tampoco se arma para un proyecto inexistente o un enlace viejo", async () => {
    await expect(
      generateMetadata({ params: Promise.resolve({ slug: "otro--ZZ" }) }),
    ).rejects.toThrow("NOT_FOUND");
    await expect(generateMetadata({ params: Promise.resolve({ slug: "A1" }) })).rejects.toThrow(
      "REDIRECT /proyectos/riego-en-quime--A1",
    );
  });

  it("si Firebase falla, el título no rompe la página", async () => {
    mock.catalogo.mockRejectedValue(new Error("sin conexión"));
    expect(
      await generateMetadata({ params: Promise.resolve({ slug: "riego-en-quime--A1" }) }),
    ).toEqual({
      title: "Proyecto",
    });
  });
});

describe("encabezado verde", () => {
  const icono = (c: HTMLElement) => c.querySelector("h1")!.parentElement!.previousElementSibling!;

  it("el cuadro del ícono nunca se angosta, aunque el título sea largo", () => {
    const { container } = render(
      <PageHero
        icono="map"
        etiqueta="Agua"
        titulo={"Proyecto muy largo ".repeat(8)}
        descripcion=""
      />,
    );
    expect(icono(container)).toHaveClass("size-14", "shrink-0");
    // Con título largo el ícono va arriba, junto a la primera línea.
    expect(icono(container).parentElement).toHaveClass("items-start");
  });

  it("con título corto se ve como siempre", () => {
    const { container } = render(
      <PageHero icono="map" etiqueta="Iniciativas" titulo="Proyectos" descripcion="" />,
    );
    expect(icono(container).parentElement).toHaveClass("items-center");
    expect(container.querySelector("h1")).toHaveClass("text-3xl", "sm:text-4xl");
  });
});

describe("migas de pan", () => {
  it("empiezan en Inicio, marcan la página actual y avisan la ruta a Google", () => {
    const { container } = render(<Migas migas={[{ etiqueta: "Noticias" }]} ruta="/noticias" />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("href", "/");
    expect(screen.getByText("Noticias")).toHaveAttribute("aria-current", "page");
    const datos = JSON.parse(container.querySelector("script")!.textContent!);
    expect(datos).toEqual(migasParaGoogle([{ etiqueta: "Noticias" }], "/noticias"));
    expect(datos.itemListElement[1]).toMatchObject({
      name: "Noticias",
      item: `${siteDetails.siteUrl}/noticias`,
    });
  });
});

describe("compartir", () => {
  it("arma los enlaces de WhatsApp y Facebook con la dirección completa", () => {
    const { whatsapp, facebook } = enlacesCompartir("https://semta.test/x", "Hola");
    expect(whatsapp).toBe(`https://wa.me/?text=${encodeURIComponent("Hola https://semta.test/x")}`);
    expect(facebook).toContain(encodeURIComponent("https://semta.test/x"));
  });

  it("copia el enlace y lo confirma", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    render(<Compartir ruta="/noticias#n1" titulo="Una noticia" />);
    fireEvent.click(screen.getByRole("button", { name: "Copiar enlace" }));
    await waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/noticias#n1`),
    );
    expect(await screen.findByRole("button", { name: "Enlace copiado" })).toBeInTheDocument();
  });

  it("en tarjetas muestra solo íconos pero conserva los nombres", () => {
    render(<Compartir ruta="/cursos" titulo="Curso" compacto />);
    expect(screen.getByRole("link", { name: "WhatsApp" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copiar enlace" })).toBeInTheDocument();
  });
});
