/**
 * Componentes de la web que no tenían pruebas propias: carrusel, portada, visor de fotos,
 * tema, cursos, espacios, mapa, estado de proyectos, noticias externas y WhatsApp.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";

const mocks = vi.hoisted(() => ({ noticias: vi.fn(), config: vi.fn() }));
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T,>(fn: T) => fn,
}));
vi.mock("@/lib/services/newsService", () => ({ getExternalNews: mocks.noticias }));
vi.mock("@/lib/siteConfig", async (original) => ({
  ...(await original<typeof import("@/lib/siteConfig")>()),
  getSiteConfig: mocks.config,
}));
vi.mock("@/components/layout/AyudaRapida", () => ({
  default: ({ numero, email }: { numero: string; email: string }) => (
    <p>
      Ayuda con WhatsApp “{numero}” y correo “{email}”
    </p>
  ),
}));

import { useCarousel } from "@/hooks/useCarousel";
import HeroCarrusel, { type PortadaSlide } from "@/components/ui/HeroCarrusel";
import { ImageViewerProvider, useImageViewer } from "@/components/ui/ImageViewerContext";
import { ThemeProvider, ThemeScript, useTheme } from "@/components/layout/ThemeProvider";
import EstadoBar from "@/components/transparencia/EstadoBar";
import EspacioCard from "@/components/casa-semta/EspacioCard";
import MapaUbicacion from "@/components/ui/MapaUbicacion";
import EstadoProyecto from "@/components/projects/EstadoProyecto";
import CursoCard from "@/components/cursos/CursoCard";
import CursosCarousel from "@/components/cursos/CursosCarousel";
import { GoogleNewsSection } from "@/components/noticias/GoogleNewsSection";
import AyudaFlotante from "@/components/layout/AyudaFlotante";
import type { ICurso } from "@/types";

describe("useCarousel", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("avanza solo, da la vuelta y se pausa", () => {
    const { result } = renderHook(() => useCarousel({ length: 3, intervalMs: 1000 }));
    expect(result.current.index).toBe(0);
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.index).toBe(1);
    act(() => void vi.advanceTimersByTime(2000));
    expect(result.current.index).toBe(0);
    act(() => result.current.pause());
    act(() => void vi.advanceTimersByTime(5000));
    expect(result.current.index).toBe(0);
    act(() => result.current.resume());
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.index).toBe(1);
  });

  it("anterior/siguiente con vuelta e índice inicial fuera de rango", () => {
    const { result } = renderHook(() =>
      useCarousel({ length: 3, initialIndex: 7, autoPlay: false }),
    );
    expect(result.current.index).toBe(1);
    act(() => result.current.prev());
    act(() => result.current.prev());
    expect(result.current.index).toBe(2);
    act(() => result.current.next());
    expect(result.current.index).toBe(0);
    act(() => result.current.goTo(-1));
    expect(result.current.index).toBe(2);
  });

  it("sin vuelta se detiene en los bordes", () => {
    const { result } = renderHook(() => useCarousel({ length: 2, loop: false, autoPlay: false }));
    expect(result.current.canPrev).toBe(false);
    act(() => result.current.prev());
    expect(result.current.index).toBe(0);
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.index).toBe(1);
    expect(result.current.canNext).toBe(false);
    act(() => result.current.goTo(9));
    expect(result.current.index).toBe(1);
  });

  it("respeta movimiento reducido y el botón reproducir", () => {
    const { result, rerender } = renderHook(
      (p: { reduced: boolean }) =>
        useCarousel({ length: 3, intervalMs: 100, reducedMotion: p.reduced }),
      { initialProps: { reduced: true } },
    );
    act(() => void vi.advanceTimersByTime(500));
    expect(result.current.index).toBe(0);
    rerender({ reduced: false });
    act(() => result.current.togglePlaying());
    expect(result.current.playing).toBe(false);
    act(() => void vi.advanceTimersByTime(500));
    expect(result.current.index).toBe(0);
    act(() => result.current.setPlaying(true));
    act(() => void vi.advanceTimersByTime(100));
    expect(result.current.index).toBe(1);
  });

  it("si la lista se acorta mantiene un índice válido", () => {
    const { result, rerender } = renderHook(
      (p: { n: number }) => useCarousel({ length: p.n, initialIndex: 4, autoPlay: false }),
      { initialProps: { n: 5 } },
    );
    expect(result.current.index).toBe(4);
    rerender({ n: 2 });
    expect(result.current.index).toBe(0);
    rerender({ n: 0 });
    expect(result.current.index).toBe(0);
  });
});

describe("HeroCarrusel (portada de Inicio y Casa SEMTA)", () => {
  const slides: PortadaSlide[] = [
    {
      imagen: "/a.jpg",
      alt: "Campo",
      chip: "Agroecología",
      titulo: "Primera portada",
      descripcion: "Uno",
      botones: [
        { text: "Ver proyectos", path: "/proyectos" },
        { text: "Contacto", path: "/contacto" },
      ],
      captionTitulo: "Dato",
      captionTexto: "Achocalla",
      captionIcono: "place",
    },
    {
      imagen: "/b.jpg",
      alt: "Agua",
      chip: "Riego",
      titulo: "Segunda",
      descripcion: "Dos",
      botones: [],
    },
  ];
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("muestra la primera portada con sus botones y avanza sola", () => {
    render(<HeroCarrusel slides={slides} nota={<p>Sopocachi</p>} />);
    expect(screen.getByRole("heading", { name: "Primera portada" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ver proyectos/ })).toHaveAttribute(
      "href",
      "/proyectos",
    );
    expect(screen.getByText("Sopocachi")).toBeInTheDocument();
    act(() => void vi.advanceTimersByTime(6000));
    expect(screen.getByAltText("Agua")).toBeInTheDocument();
  });

  it("los indicadores llevan a cada portada", () => {
    render(<HeroCarrusel slides={slides} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Ir al slide 2" })[0]!);
    expect(screen.getAllByRole("button", { name: "Ir al slide 2" })[0]).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  it("deslizar con el dedo cambia de foto solo con gesto horizontal claro", () => {
    const { container } = render(<HeroCarrusel slides={slides} />);
    const seccion = container.querySelector("section")!;
    const deslizar = (x0: number, y0: number, x1: number, y1: number) => {
      fireEvent.touchStart(seccion, { touches: [{ clientX: x0, clientY: y0 }] });
      fireEvent.touchEnd(seccion, { changedTouches: [{ clientX: x1, clientY: y1 }] });
    };
    deslizar(200, 100, 190, 300); // vertical: no cambia
    expect(screen.getByAltText("Campo")).toBeInTheDocument();
    deslizar(300, 100, 100, 110); // izquierda: siguiente
    act(() => void vi.advanceTimersByTime(1));
    expect(screen.getByAltText("Agua")).toBeInTheDocument();
  });

  it("'Ver imagen' abre el visor con todas las fotos", () => {
    render(
      <ImageViewerProvider>
        <HeroCarrusel slides={slides} />
      </ImageViewerProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver imagen ampliada" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});

describe("ImageViewerContext", () => {
  function Abrir({ fotos }: { fotos: { imagen: string; alt: string }[] }) {
    const { openViewer, isOpen } = useImageViewer();
    return (
      <button onClick={() => openViewer({ fotos, indiceInicial: 10 })}>
        {isOpen ? "abierto" : "cerrado"}
      </button>
    );
  }

  it("abre y cierra el visor; sin fotos no abre", () => {
    const { rerender } = render(
      <ImageViewerProvider>
        <Abrir fotos={[]} />
      </ImageViewerProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "cerrado" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    rerender(
      <ImageViewerProvider>
        <Abrir fotos={[{ imagen: "/x.jpg", alt: "Foto X" }]} />
      </ImageViewerProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "cerrado" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("fuera del proveedor no rompe la página", () => {
    render(<Abrir fotos={[{ imagen: "/x.jpg", alt: "X" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "cerrado" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ThemeProvider (modo claro/oscuro)", () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark");
  });
  function Boton() {
    const { theme, toggleTheme } = useTheme();
    return <button onClick={toggleTheme}>{theme}</button>;
  }
  const preferirOscuro = (oscuro: boolean) =>
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: oscuro, media: q }));

  it("recuerda la elección del visitante", () => {
    preferirOscuro(false);
    localStorage.setItem("semta-theme", "dark");
    render(
      <ThemeProvider>
        <Boton />
      </ThemeProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("dark");
    expect(document.documentElement).toHaveClass("dark");
    fireEvent.click(screen.getByRole("button"));
    expect(localStorage.getItem("semta-theme")).toBe("light");
    expect(document.documentElement).not.toHaveClass("dark");
    vi.unstubAllGlobals();
  });

  it("sin elección abre en claro aunque el equipo esté en modo oscuro", () => {
    preferirOscuro(true);
    render(
      <ThemeProvider>
        <Boton />
      </ThemeProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("light");
    expect(document.documentElement).not.toHaveClass("dark");
    vi.unstubAllGlobals();
  });

  it("el script inicial borra cachés viejas y aplica el tema", () => {
    const { container } = render(<ThemeScript />);
    const codigo = container.querySelector("script")!.innerHTML;
    expect(codigo).toContain("semta-theme");
    expect(codigo).not.toContain("prefers-color-scheme");
    expect(codigo).toContain("unregister");
  });
});

describe("piezas pequeñas", () => {
  it("EstadoBar reparte porcentajes y no se muestra sin total", () => {
    const { container, rerender } = render(
      <EstadoBar distribucion={{ Concluido: 3, "En Ejecución": 1, Otro: 0 }} total={4} />,
    );
    expect(screen.getByText("3 (75%)")).toBeInTheDocument();
    expect(screen.getByText("1 (25%)")).toBeInTheDocument();
    expect(container.querySelector('[title="Concluido: 3 (75%)"]')).toHaveStyle({ width: "75%" });
    rerender(<EstadoBar distribucion={{}} total={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("EspacioCard muestra precios solo si SEMTA los configuró", () => {
    const base = {
      icono: "groups",
      nombre: "Auditorio",
      capacidad: "80 personas",
      detalle: "Proyector",
    };
    const { rerender } = render(
      <EspacioCard espacio={{ ...base, precios: ["Bs 500/día", "Bs 9000/mes"] }} />,
    );
    expect(screen.getByText("Bs 500/día · Bs 9000/mes")).toBeInTheDocument();
    rerender(<EspacioCard espacio={base} />);
    expect(screen.queryByText(/Bs/)).toBeNull();
    expect(screen.getByRole("heading", { name: "Auditorio" })).toBeInTheDocument();
  });

  it("MapaUbicacion usa la dirección configurada o el enlace propio", () => {
    const { rerender } = render(<MapaUbicacion direccion="Av. 6 de Agosto, La Paz" />);
    expect(screen.getByTitle(/Mapa de ubicación/)).toHaveAttribute(
      "src",
      expect.stringContaining("q=Av.%206%20de%20Agosto%2C%20La%20Paz"),
    );
    expect(screen.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "href",
      expect.stringContaining("maps/search"),
    );
    rerender(<MapaUbicacion direccion="X" enlace="https://maps.app.goo.gl/semta" />);
    expect(screen.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "href",
      "https://maps.app.goo.gl/semta",
    );
  });

  it("EstadoProyecto usa un color por estado", () => {
    const { rerender } = render(<EstadoProyecto estado="Concluido" />);
    expect(screen.getByText("Concluido")).toHaveClass("bg-primary-container");
    rerender(<EstadoProyecto estado="Planificado" />);
    expect(screen.getByText("Planificado")).toHaveClass("bg-tertiary-container");
  });
});

describe("cursos", () => {
  const curso = (activo: boolean, id = "c1"): ICurso => ({
    id,
    nombre: `Curso ${id}`,
    descripcion: "",
    estaActivo: activo,
    fechaInicio: "01/02/2027",
    fechaFin: "01/04/2027",
    cargaHoraria: 40,
    duracionTexto: "8 semanas",
    modalidad: "Virtual",
    plataforma: "Zoom",
    ctaTexto: "",
    modulos: ["Suelos", { titulo: "Agua" } as never],
  });

  it("curso activo: inscripción al correo de SEMTA", () => {
    render(<CursoCard curso={curso(true)} email="cursos@semta.org.bo" />);
    expect(screen.getByText("Activo")).toBeInTheDocument();
    expect(screen.getByText("Agua")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Inscribirme/ })).toHaveAttribute(
      "href",
      "mailto:cursos@semta.org.bo?subject=Inscripci%C3%B3n%3A%20Curso%20c1",
    );
  });

  it("curso finalizado: consultar próxima edición", () => {
    render(<CursoCard curso={{ ...curso(false), cargaHoraria: 0, modulos: [] }} />);
    expect(screen.getByText("Finalizado")).toBeInTheDocument();
    expect(screen.queryByText("Módulos del curso")).toBeNull();
    expect(screen.getByRole("link", { name: /próxima edición/ }).getAttribute("href")).toContain(
      "Pr%C3%B3xima%20edici%C3%B3n",
    );
  });

  it("el carrusel no se muestra sin cursos y lista cada curso", () => {
    const { container, rerender } = render(<CursosCarousel cursos={[]} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<CursosCarousel cursos={[curso(true, "a"), curso(true, "b")]} email="x@y.bo" />);
    expect(screen.getAllByRole("heading", { name: "Curso a" }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole("heading", { name: "Curso b" }).length).toBeGreaterThan(0);
  });
});

describe("componentes de servidor", () => {
  it("noticias externas: muestra las de Google o un aviso", async () => {
    mocks.noticias.mockResolvedValue([
      {
        title: "Agua en Bolivia",
        link: "https://diario.bo/a",
        snippet: "Resumen",
        pagemap: { cse_image: [{ src: "https://diario.bo/a.jpg" }] },
      },
      { title: "Interna", link: "/noticias", snippet: "" },
    ]);
    render(await GoogleNewsSection({ compact: true }));
    expect(screen.getByRole("link", { name: /Agua en Bolivia/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(screen.getByRole("link", { name: /Interna/ })).not.toHaveAttribute("target");

    mocks.noticias.mockResolvedValue([]);
    render(await GoogleNewsSection());
    expect(screen.getByText(/No hay noticias externas/)).toBeInTheDocument();
  });

  it("Ayuda flotante siempre aparece; el WhatsApp solo si el número es real", async () => {
    mocks.config.mockResolvedValue({ contacto: { whatsapp: "+591 7000-0000", email: "a@b.bo" } });
    const { rerender } = render(await AyudaFlotante());
    expect(
      screen.getByText("Ayuda con WhatsApp “59170000000” y correo “a@b.bo”"),
    ).toBeInTheDocument();
    mocks.config.mockResolvedValue({ contacto: { whatsapp: "123", email: "a@b.bo" } });
    rerender(await AyudaFlotante());
    expect(screen.getByText("Ayuda con WhatsApp “” y correo “a@b.bo”")).toBeInTheDocument();
  });
});
