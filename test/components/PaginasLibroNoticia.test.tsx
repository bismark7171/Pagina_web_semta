/**
 * Página propia de cada libro y cada noticia, tarjetas que llevan a ellas y
 * la etiqueta de idioma. Nada sale a internet: los datos de SEMTA están simulados.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import type { ILibro } from "@/types";
import type { FirestoreLibro } from "@/lib/firebase/bibliotecaService";
import type { NoticiaItem } from "@/data/noticias";
import {
  esEnlaceViejo,
  esEspanol,
  fechaLarga,
  librosRelacionados,
  urlLibro,
  urlNoticia,
} from "@/lib/contenidoUrl";
import DocumentoCard from "@/components/biblioteca/DocumentoCard";
import NoticiasInstitucionales from "@/components/noticias/NoticiasInstitucionales";

const mock = vi.hoisted(() => ({
  libros: vi.fn(),
  noticias: vi.fn(),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
  redirect: vi.fn((ruta: string) => {
    throw new Error(`REDIRECT ${ruta}`);
  }),
}));
vi.mock("@/lib/firebase/bibliotecaService", () => ({ getLibrosPublicos: mock.libros }));
vi.mock("@/lib/firebase/noticiasService", () => ({ getNoticiasPublicas: mock.noticias }));
vi.mock("@/lib/siteConfig", () => ({
  getSiteConfig: async () => ({ contacto: { email: "biblioteca@semta.test" }, redes: {} }),
}));
vi.mock("next/navigation", () => ({
  notFound: mock.notFound,
  permanentRedirect: mock.redirect,
  usePathname: () => "/biblioteca",
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

import LibroPage, { generateMetadata as metaLibro } from "@/app/biblioteca/[slug]/page";
import NoticiaPage, { generateMetadata as metaNoticia } from "@/app/noticias/[slug]/page";

const libroFirestore = (id: string, cambios: Partial<FirestoreLibro> = {}): FirestoreLibro => ({
  _docId: id,
  id,
  titulo: "Cosecha de Agua de Lluvia",
  autor: "SEMTA",
  descripcion: "Guía técnica para captar agua de lluvia en el altiplano.",
  urlPdf: "https://drive.google.com/file/d/ABC/view",
  urlPortada: null,
  categoria: "Tecnologías Apropiadas",
  fechaPublicacion: "2012-03-01T00:00:00.000Z",
  fechaCreacion: "2024-01-01T00:00:00.000Z",
  numeroPaginas: 40,
  idioma: "Español",
  etiquetas: ["agua"],
  esPublico: true,
  creadoPor: "admin",
  ...cambios,
});

const catalogo = [
  libroFirestore("L1"),
  libroFirestore("L2", {
    titulo: "Bombas de Ariete",
    descripcion: "Bombeo sin energía.",
    etiquetas: [],
  }),
  libroFirestore("L3", {
    titulo: "Huertos Familiares",
    descripcion: "Huertos en casa.",
    categoria: "Agroecología",
    etiquetas: ["agua"],
  }),
  libroFirestore("L4", {
    titulo: "Memoria 1990",
    descripcion: "Memoria del año.",
    categoria: "Memoria Histórica",
    etiquetas: [],
  }),
];

const noticia = (id: string, cambios: Partial<NoticiaItem> = {}): NoticiaItem => ({
  id,
  titulo: "Feria agroecológica en Achocalla",
  resumen: "SEMTA participó en la feria con verduras de sus carpas solares.",
  categoria: "Agroecología",
  fecha: "2026-01-05",
  imagen: "https://res.cloudinary.com/qtgzf0y4/image/upload/feria.jpg",
  alt: "Puesto de SEMTA en la feria",
  contenido: ["Primer párrafo de la noticia.", "Segundo párrafo."],
  fuente: "Sumando Voces",
  urlExterna: "https://sumandovoces.com.bo/feria",
  ...cambios,
});

beforeEach(() => {
  vi.clearAllMocks();
  mock.libros.mockResolvedValue(catalogo);
  mock.noticias.mockResolvedValue([
    noticia("feria-achocalla-2026"),
    noticia("Xy12AbC", { titulo: "Taller de riego en Quime", fecha: "2025-12-01" }),
  ]);
});

describe("enlaces de libros y noticias", () => {
  it("cada libro tiene un enlace legible con su id al final", () => {
    expect(urlLibro({ id: "L1", titulo: "Cosecha de Agua de Lluvia" })).toBe(
      "/biblioteca/cosecha-de-agua-de-lluvia--L1",
    );
  });

  it("una noticia con id legible lo usa tal cual; si no, nombre e id", () => {
    expect(urlNoticia({ id: "feria-achocalla-2026", titulo: "X" })).toBe(
      "/noticias/feria-achocalla-2026",
    );
    expect(urlNoticia({ id: "Xy12AbC", titulo: "Taller de riego" })).toBe(
      "/noticias/taller-de-riego--Xy12AbC",
    );
  });

  it("reconoce un enlace viejo de cualquier sección", () => {
    expect(esEnlaceViejo("titulo-viejo--L1", "/biblioteca/cosecha--L1")).toBe(true);
    expect(esEnlaceViejo("cosecha--L1", "/biblioteca/cosecha--L1")).toBe(false);
  });

  it("solo avisa el idioma cuando no es español", () => {
    expect(["Español", "español", "ES", "Castellano"].every(esEspanol)).toBe(true);
    expect(esEspanol("Aymara")).toBe(false);
  });

  it("escribe la fecha en palabras sin correrse de día", () => {
    expect(fechaLarga("2026-02-20")).toBe("20 de febrero de 2026");
  });

  it("los documentos parecidos van por categoría, luego por tema, y nunca el mismo", () => {
    const libros = catalogo.map((l) => ({
      ...({} as ILibro),
      id: l.id,
      categoria: l.categoria,
      etiquetas: l.etiquetas,
    }));
    expect(librosRelacionados(libros[0]!, libros).map((l) => l.id)).toEqual(["L2", "L3"]);
  });
});

describe("página de un libro", () => {
  it("muestra portada o ícono, ficha, botón del documento, compartir y parecidos", async () => {
    render(await LibroPage({ params: Promise.resolve({ slug: "cosecha-de-agua-de-lluvia--L1" }) }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Cosecha de Agua de Lluvia" }),
    ).toBeInTheDocument();
    const ruta = screen.getByRole("navigation", { name: "Ruta de navegación" });
    expect(within(ruta).getByRole("link", { name: "Biblioteca Digital" })).toHaveAttribute(
      "href",
      "/biblioteca",
    );
    expect(
      screen.getByText("Guía técnica para captar agua de lluvia en el altiplano."),
    ).toBeInTheDocument();
    expect(screen.getByText("2012")).toBeInTheDocument();
    // El primero es el botón grande de la página; los demás son de los parecidos.
    expect(screen.getAllByRole("link", { name: /Ver documento/ })[0]).toHaveAttribute(
      "href",
      "https://drive.google.com/file/d/ABC/preview",
    );
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("/biblioteca/cosecha-de-agua-de-lluvia--L1")),
    );
    const parecidos = screen.getByRole("region", { name: "Documentos parecidos" });
    expect(within(parecidos).getByText("Bombas de Ariete")).toBeInTheDocument();
    expect(within(parecidos).queryByText("Memoria 1990")).not.toBeInTheDocument();
  });

  it("sin PDF ofrece pedirlo por correo a SEMTA", async () => {
    mock.libros.mockResolvedValue([libroFirestore("L1", { urlPdf: "" })]);
    render(await LibroPage({ params: Promise.resolve({ slug: "cosecha-de-agua-de-lluvia--L1" }) }));
    expect(screen.getByRole("link", { name: /Solicitar documento/ })).toHaveAttribute(
      "href",
      expect.stringMatching(/^mailto:biblioteca@semta\.test\?subject=/),
    );
  });

  it("un libro que no existe da no encontrado y un enlace viejo lleva al actual", async () => {
    await expect(LibroPage({ params: Promise.resolve({ slug: "otro--ZZ" }) })).rejects.toThrow(
      "NOT_FOUND",
    );
    await expect(LibroPage({ params: Promise.resolve({ slug: "L1" }) })).rejects.toThrow(
      "REDIRECT /biblioteca/cosecha-de-agua-de-lluvia--L1",
    );
  });

  it("le da a Google título, resumen y dirección única", async () => {
    const meta = await metaLibro({
      params: Promise.resolve({ slug: "cosecha-de-agua-de-lluvia--L1" }),
    });
    expect(meta.title).toBe("Cosecha de Agua de Lluvia");
    expect(meta.description).toBe("Guía técnica para captar agua de lluvia en el altiplano.");
    expect(meta.alternates?.canonical).toBe("/biblioteca/cosecha-de-agua-de-lluvia--L1");
  });

  it("si Firebase falla, el título no rompe la página", async () => {
    mock.libros.mockRejectedValue(new Error("sin conexión"));
    expect(await metaLibro({ params: Promise.resolve({ slug: "x--L1" }) })).toEqual({
      title: "Biblioteca",
    });
  });
});

describe("página de una noticia", () => {
  it("muestra la noticia completa, su fuente, compartir y otras noticias", async () => {
    render(await NoticiaPage({ params: Promise.resolve({ slug: "feria-achocalla-2026" }) }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Feria agroecológica en Achocalla" }),
    ).toBeInTheDocument();
    expect(screen.getByText("5 de enero de 2026 · Sumando Voces")).toBeInTheDocument();
    expect(screen.getByText("Segundo párrafo.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver artículo original/ })).toHaveAttribute(
      "href",
      "https://sumandovoces.com.bo/feria",
    );
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("/noticias/feria-achocalla-2026")),
    );
    const otras = screen.getByRole("region", { name: "Otras noticias" });
    expect(within(otras).getByRole("link", { name: /Taller de riego en Quime/ })).toHaveAttribute(
      "href",
      "/noticias/taller-de-riego-en-quime--Xy12AbC",
    );
  });

  it("al compartirla sale su foto y su título", async () => {
    const meta = await metaNoticia({ params: Promise.resolve({ slug: "feria-achocalla-2026" }) });
    expect(meta.title).toBe("Feria agroecológica en Achocalla");
    expect(meta.alternates?.canonical).toBe("/noticias/feria-achocalla-2026");
    expect(JSON.stringify(meta.openGraph?.images)).toContain("feria.jpg");
  });

  it("sin noticias en Firebase usa las mismas de respaldo que /noticias", async () => {
    mock.noticias.mockResolvedValue([]);
    render(await NoticiaPage({ params: Promise.resolve({ slug: "noticia-mujeres-escazu-2026" }) }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Acuerdo de Escazú/);
  });

  it("una noticia que no existe da no encontrado", async () => {
    await expect(
      NoticiaPage({ params: Promise.resolve({ slug: "no-existe-2020" }) }),
    ).rejects.toThrow("NOT_FOUND");
  });
});

describe("tarjetas que llevan a la página propia", () => {
  const libro: ILibro = {
    id: "L1",
    titulo: "Cosecha de Agua de Lluvia",
    autor: "SEMTA",
    descripcion: "Guía técnica.",
    categoria: "Tecnologías Apropiadas",
    etiquetas: [],
    gestion: "2012",
    paginas: 40,
    idioma: "Español",
    portada: null,
    urlPdf: "https://drive.google.com/file/d/ABC/preview",
    esDestacado: false,
    icono: "solar_power",
    search: "",
  };

  it("en la tarjeta del libro, 'Más información' es un enlace a su página", () => {
    render(<DocumentoCard libro={libro} href="/biblioteca/cosecha-de-agua-de-lluvia--L1" />);
    expect(screen.getByRole("link", { name: "Más información" })).toHaveAttribute(
      "href",
      "/biblioteca/cosecha-de-agua-de-lluvia--L1",
    );
    expect(screen.queryByRole("button", { name: "Más información" })).not.toBeInTheDocument();
  });

  it("no repite 'Español' en cada tarjeta, pero sí avisa otro idioma", () => {
    const { rerender } = render(<DocumentoCard libro={libro} />);
    expect(screen.queryByText("Español")).not.toBeInTheDocument();
    rerender(<DocumentoCard libro={{ ...libro, idioma: "Aymara" }} />);
    expect(screen.getByText("Aymara")).toBeInTheDocument();
  });

  it("en la lista de noticias el título y compartir usan la página de la noticia", () => {
    render(<NoticiasInstitucionales completo noticias={[noticia("feria-achocalla-2026")]} />);
    expect(screen.getByRole("link", { name: "Feria agroecológica en Achocalla" })).toHaveAttribute(
      "href",
      "/noticias/feria-achocalla-2026",
    );
    expect(screen.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
      "href",
      expect.stringContaining(encodeURIComponent("/noticias/feria-achocalla-2026")),
    );
  });
});
