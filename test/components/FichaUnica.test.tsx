import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import { projects } from "../fixtures/proyectos";
import { adaptNoticia } from "@/lib/firebase/noticiasService";
import { FALLBACK_IMAGE } from "@/lib/images";
import { adaptProject } from "@/lib/firebase/projectAdapter";
import { getCursosPublicos } from "@/lib/firebase/cursosService";
import { adminGetMunicipios } from "@/lib/firebase/adminProjectService";
import { datosProyecto, urlProyecto } from "@/lib/proyectoUrl";

const mock = vi.hoisted(() => ({ params: "", getDocs: vi.fn(), where: vi.fn(), push: vi.fn() }));
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(mock.params),
  useRouter: () => ({ push: mock.push }),
}));
// `cache` solo existe en el React del servidor.
vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T,>(fn: T) => fn,
}));
vi.mock("firebase/firestore", () => ({
  collection: (_db: unknown, nombre: string) => nombre,
  query: (nombre: string) => nombre,
  where: mock.where,
  getDocs: mock.getDocs,
}));

beforeEach(() => {
  mock.params = "";
  vi.clearAllMocks();
});

describe("una sola ficha por proyecto: su página propia", () => {
  it("tocar la foto lleva a la página del proyecto y no a un visor aparte", () => {
    const { container } = render(<ProjectsExplorer projects={[projects[0]]} />);
    expect(screen.queryByLabelText(/Ver imagen/)).not.toBeInTheDocument();
    fireEvent.click(container.querySelector('button[aria-hidden="true"]')!);
    expect(mock.push).toHaveBeenCalledWith(urlProyecto(projects[0]));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("el botón Ficha Técnica es un enlace a la página del proyecto", () => {
    render(<ProjectsExplorer projects={[projects[0]]} />);
    expect(screen.getByRole("link", { name: "Ficha Técnica" })).toHaveAttribute(
      "href",
      urlProyecto(projects[0]),
    );
  });

  it("no inventa datos que SEMTA no registró", () => {
    const project = { ...projects[0], beneficiarios: "", cooperante: "", financiador: "" };
    const etiquetas = datosProyecto(project).map((d) => d.etiqueta);
    expect(etiquetas).not.toContain("Cooperante");
    expect(etiquetas).not.toContain("Beneficiarios");
  });
});

it("el enlace del mapa filtra también proyectos de varios municipios", async () => {
  mock.params = "municipio=Calacoto";
  const lista = [
    { ...projects[0], id: "a", titulo: "Proyecto A", municipio: "Corocoro, Calacoto" },
    { ...projects[0], id: "b", titulo: "Proyecto B", municipio: "Quime" },
  ];
  render(<ProjectsExplorer projects={lista} />);
  await waitFor(() => expect(screen.queryByText("Proyecto B")).not.toBeInTheDocument());
  expect(screen.getByText("Proyecto A")).toBeInTheDocument();
});

it("los textos en mayúsculas se leen normal y conservan los municipios", () => {
  const p = adaptProject(
    { nombre: "CONSTRUCCIÓN DE RIEGO EN CALACOTO", municipioIds: ["calacoto"] } as never,
    { calacoto: "Calacoto" },
  );
  expect(p.titulo).toBe("Construcción de riego en Calacoto");
});

describe("lectura pública sin claves en el servidor", () => {
  beforeEach(() => {
    vi.stubEnv("FIREBASE_PRIVATE_KEY", "");
  });
  it("trae los cursos publicados de SEMTA pidiendo solo los públicos", async () => {
    mock.getDocs.mockResolvedValue({
      docs: [{ id: "c1", data: () => ({ nombre: "Curso real" }) }],
    });
    expect((await getCursosPublicos())[0].nombre).toBe("Curso real");
    expect(mock.where).toHaveBeenCalledWith("esPublico", "==", true);
  });
  it("trae los nombres de municipios", async () => {
    mock.getDocs.mockResolvedValue({ docs: [{ id: "quime", data: () => ({ nombre: "Quime" }) }] });
    expect(await adminGetMunicipios()).toEqual({ quime: "Quime" });
  });
});

it("acepta las fotos que sube el sistema SEMTA a Cloudinary", () => {
  const url = "https://res.cloudinary.com/qtgzf0y4/image/upload/foto.png";
  expect(adaptProject({ nombre: "X", imageUrls: [url] } as never).imagen).toBe(url);
});

it("una noticia con foto de un sitio no permitido no rompe la página", () => {
  const imagen = (url: string) => adaptNoticia({ imagen: url } as never).imagen;
  expect(imagen("https://otro-sitio.com/foto.jpg")).toBe(FALLBACK_IMAGE);
  expect(imagen("https://drive.google.com/file/d/abc/view")).toBe(
    "https://lh3.googleusercontent.com/d/abc",
  );
});
