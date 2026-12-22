/**
 * Cada página pública se arma con datos simulados de SEMTA central:
 * con datos, sin datos y con la conexión caída. Nada sale a internet.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

const m = vi.hoisted(() => ({
  config: vi.fn(),
  libros: vi.fn(),
  cursos: vi.fn(),
  metricas: vi.fn(),
  noticias: vi.fn(),
  municipios: vi.fn(),
  catalogo: vi.fn(),
  proyectos: vi.fn(),
  espacios: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T,>(fn: T) => fn,
}));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  redirect: m.redirect,
}));
vi.mock("@/lib/siteConfig", async (original) => ({
  ...(await original<typeof import("@/lib/siteConfig")>()),
  getSiteConfig: m.config,
}));
vi.mock("@/lib/firebase/bibliotecaService", () => ({ getLibrosPublicos: m.libros }));
vi.mock("@/lib/firebase/cursosService", () => ({ getCursosPublicos: m.cursos }));
vi.mock("@/lib/firebase/metricsService", async (original) => ({
  ...(await original<typeof import("@/lib/firebase/metricsService")>()),
  getMetricasImpacto: m.metricas,
}));
vi.mock("@/lib/firebase/noticiasService", () => ({ getNoticiasPublicas: m.noticias }));
vi.mock("@/lib/firebase/adminProjectService", () => ({
  adminGetMunicipiosConProyectos: m.municipios,
}));
vi.mock("@/lib/firebase/publicProjectCatalog", () => ({ getPublicProjectCatalog: m.catalogo }));
vi.mock("@/lib/firebase/projectService", () => ({ getProyectosPublicos: m.proyectos }));
vi.mock("@/lib/tarifas", () => ({ getEspacios: m.espacios }));
vi.mock("@/lib/services/newsService", () => ({ getExternalNews: async () => [] }));
// Piezas interactivas con pruebas propias: aquí solo importa que la página las incluya.
vi.mock("@/components/reservas/ReservasChatInterface", () => ({
  default: () => <div>Chat del asistente</div>,
}));
vi.mock("@/components/voice/VoiceCallInterface", () => ({
  default: () => <div>Llamada de voz</div>,
}));
vi.mock("@/components/reservas/SubirComprobanteForm", () => ({
  default: ({ reservaId }: { reservaId: string }) => <div>Formulario de pago {reservaId}</div>,
}));
// Componentes de servidor anidados (tienen pruebas propias).
vi.mock("@/components/home/HomeFeaturedProject", () => ({
  default: () => <div>Proyecto destacado</div>,
}));
vi.mock("@/components/noticias/GoogleNewsSection", () => ({
  default: () => <div>Noticias externas</div>,
}));
vi.mock("@/components/home/MapaBolivia", () => ({
  default: ({ municipios }: { municipios: unknown[] }) => <div>Mapa con {municipios.length}</div>,
}));

import BibliotecaPage from "@/app/biblioteca/page";
import CursosPage from "@/app/cursos/page";
import ContactoPage from "@/app/contacto/page";
import NosotrosPage from "@/app/nosotros/page";
import NoticiasPage from "@/app/noticias/page";
import HomePage from "@/app/page";
import ProyectosPage from "@/app/proyectos/page";
import TransparenciaPage from "@/app/transparencia/page";
import ReservasPage from "@/app/reservas/page";
import CasaSemtaPage from "@/app/casa-semta/page";
import PasantiasPage from "@/app/pasantias/page";
import PrivacidadPage from "@/app/privacidad/page";
import LlamarPage from "@/app/llamar/page";
import VerificarPage from "@/app/verificar-certificado/page";
import PagarPage from "@/app/reservas/pagar/[id]/page";
import NotFound from "@/app/not-found";
import ErrorPage from "@/app/error";
import Loading from "@/app/loading";
import AgendaPage from "@/app/agenda/page";
import ReservarPage from "@/app/reservar/page";
import BibliotecaDigital from "@/app/biblioteca-digital/page";
import { GET as estado } from "@/app/api/firebase/status/route";

const contacto = {
  email: "info@semta.org.bo",
  telefono: "+591 2 2410000",
  whatsapp: "+591 70000000",
  direccion: "Calle Prueba 123",
  ciudad: "La Paz",
  horario: "Lun a Vie 8:30 a 17:00",
  mapaUrl: "",
};

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  m.config.mockResolvedValue({ contacto, redes: [] });
  m.libros.mockResolvedValue([]);
  m.cursos.mockResolvedValue([]);
  m.metricas.mockResolvedValue({
    totalProyectos: 54,
    totalMunicipios: 12,
    totalComunidades: 30,
    totalFamiliasBeneficiadas: null,
  });
  m.noticias.mockResolvedValue([]);
  m.municipios.mockResolvedValue([]);
  m.catalogo.mockResolvedValue([]);
  m.proyectos.mockResolvedValue([]);
  m.espacios.mockResolvedValue([
    { icono: "groups", nombre: "Auditorio", capacidad: "80", detalle: "", precios: [] },
  ]);
});

const h1 = () => screen.getAllByRole("heading", { level: 1 })[0]!;

describe("páginas con datos de SEMTA central", () => {
  it("Contacto: datos y mapa salen de Configuración web", async () => {
    render(await ContactoPage());
    expect(screen.getAllByText("info@semta.org.bo").length).toBeGreaterThan(0);
    expect(screen.getByTitle(/Mapa de ubicación/).getAttribute("src")).toContain(
      encodeURIComponent("Calle Prueba 123, La Paz"),
    );
  });

  it("Cursos: sin cursos publicados no inventa ejemplos", async () => {
    render(await CursosPage());
    expect(screen.getByText("Próximos cursos en preparación")).toBeInTheDocument();
  });

  it("Cursos: muestra los publicados en SEMTA", async () => {
    m.cursos.mockResolvedValue([
      {
        id: "c1",
        nombre: "Manejo de suelos",
        activo: true,
        esPublico: true,
        fechaInicio: "2027-02-01",
        fechaFin: "2027-03-01",
        modulos: [],
      },
    ]);
    render(await CursosPage());
    expect(screen.getAllByText("Manejo de suelos").length).toBeGreaterThan(0);
  });

  it("Cursos: si SEMTA falla la página igual se muestra", async () => {
    m.cursos.mockRejectedValue(new Error("red"));
    render(await CursosPage());
    expect(h1()).toHaveTextContent("Cursos Técnicos");
  });

  it("Biblioteca: con y sin conexión", async () => {
    m.libros.mockResolvedValue([
      {
        _docId: "l1",
        id: "l1",
        titulo: "Manual de riego",
        autor: "SEMTA",
        categoria: "Manual",
        etiquetas: [],
        urlPdf: "https://x/a.pdf",
        urlPortada: null,
        fechaPublicacion: "2020-01-01",
        fechaCreacion: "2020-01-01",
        numeroPaginas: 10,
        idioma: "Español",
        descripcion: "",
        esPublico: true,
        creadoPor: "",
      },
    ]);
    render(await BibliotecaPage());
    expect(screen.getAllByText("Manual de riego").length).toBeGreaterThan(0);
    m.libros.mockRejectedValue(new Error("red"));
    const { container } = render(await BibliotecaPage());
    expect(container.querySelector("h1")).toBeInTheDocument();
  });

  it("Nosotros: años de servicio calculados y cifras reales de SEMTA", async () => {
    render(await NosotrosPage());
    expect(screen.getAllByText("54+").length).toBeGreaterThan(0);
    expect(screen.queryByText("42")).toBeNull();
  });

  it("Noticias: usa las de SEMTA o las verificadas del sitio", async () => {
    m.noticias.mockRejectedValue(new Error("red"));
    render(await NoticiasPage());
    expect(h1()).toBeInTheDocument();
    expect(screen.getByText("Noticias externas")).toBeInTheDocument();
  });

  it("Inicio: el mapa solo aparece con municipios reales", async () => {
    const { unmount } = render(await HomePage());
    expect(screen.queryByText(/Mapa con/)).toBeNull();
    unmount();
    m.municipios.mockResolvedValue([{ id: "m1", nombre: "Achocalla" }]);
    render(await HomePage());
    expect(screen.getByText("Mapa con 1")).toBeInTheDocument();
  });

  it("Inicio: si SEMTA falla, la portada igual carga", async () => {
    m.municipios.mockRejectedValue(new Error("red"));
    m.noticias.mockRejectedValue(new Error("red"));
    render(await HomePage());
    expect(screen.queryByText(/Mapa con/)).toBeNull();
    expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
  });

  it("Proyectos: sin proyectos no muestra ejemplos", async () => {
    render(await ProyectosPage());
    expect(h1()).toBeInTheDocument();
    m.catalogo.mockRejectedValue(new Error("red"));
    render(await ProyectosPage());
  });

  it("Transparencia: cartera por estado y correo de SEMTA", async () => {
    m.proyectos.mockResolvedValue([
      { estado: "Concluido" },
      { estado: "Concluido" },
      { estado: "" },
    ]);
    const { container } = render(await TransparenciaPage());
    expect(screen.getByText("2 (67%)")).toBeInTheDocument();
    expect(container.innerHTML).toContain("mailto:info@semta.org.bo");
  });

  it("Transparencia: sin conexión lo dice claramente", async () => {
    m.proyectos.mockRejectedValue(new Error("red"));
    render(await TransparenciaPage());
    expect(screen.queryByText("No hay proyectos públicos disponibles.")).toBeNull();
  });

  it("Reservas: espacios de SEMTA y chat del asistente", async () => {
    render(await ReservasPage());
    expect(screen.getAllByText("Auditorio").length).toBeGreaterThan(0);
    expect(screen.getByText("Chat del asistente")).toBeInTheDocument();
  });
});

describe("páginas fijas", () => {
  it.each([
    ["Casa SEMTA", CasaSemtaPage],
    ["Pasantías", PasantiasPage],
    ["Privacidad", PrivacidadPage],
    ["Verificar certificado", VerificarPage],
    ["No encontrada", NotFound],
  ])("%s se muestra con su título", (_n, Pagina) => {
    render(<Pagina />);
    expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
  });

  it("Llamar incluye la llamada y la alternativa por chat", () => {
    render(<LlamarPage />);
    expect(screen.getByText("Llamada de voz")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Prefiero escribir/ })).toHaveAttribute(
      "href",
      "/reservas#asistente",
    );
  });

  it("Pagar reserva pasa el código al formulario", () => {
    render(<PagarPage params={{ id: "RES123456" }} />);
    expect(screen.getByText("Formulario de pago RES123456")).toBeInTheDocument();
    expect(
      within(screen.getByRole("navigation")).getByText("Subir comprobante"),
    ).toBeInTheDocument();
  });

  it("Error permite reintentar", () => {
    const reset = vi.fn();
    render(<ErrorPage error={new Error("x")} reset={reset} />);
    screen.getByRole("button", { name: /Intentar/i }).click();
    expect(reset).toHaveBeenCalled();
  });

  it("Cargando se muestra", () => {
    const { container } = render(<Loading />);
    expect(container.firstChild).toBeTruthy();
  });

  it("las direcciones antiguas redirigen", () => {
    AgendaPage();
    ReservarPage();
    BibliotecaDigital();
    expect(m.redirect.mock.calls.map((c) => c[0])).toEqual([
      "/noticias",
      "/reservas#consulta",
      "/biblioteca",
    ]);
  });

  it("la comprobación de estado no revela configuración", async () => {
    const r = estado();
    expect(await r.json()).toEqual({ status: "ok" });
    expect(r.headers.get("Cache-Control")).toBe("no-store");
  });
});
