/**
 * Lecturas de servidor: noticias, cursos, catálogos y mapa de municipios, con y sin
 * claves de administrador, y el límite de envíos públicos.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

type Datos = Record<string, unknown>;
const m = vi.hoisted(() => ({
  publica: vi.fn(),
  documentos: vi.fn(),
  ip: "" as string | null,
  permitir: vi.fn(),
}));
vi.mock("@/lib/firebase/lecturaPublica", () => ({ leerColeccionPublica: m.publica }));
vi.mock("@/lib/firebase/publicDataService", () => ({ getPublicDocuments: m.documentos }));
vi.mock("next/headers", () => ({
  headers: async () => ({ get: () => m.ip }),
}));
vi.mock("@/lib/services/requestLimit", () => ({ allowRequest: m.permitir }));

import { getAdminDb } from "@/lib/firebase/admin";
import { adaptNoticia, getNoticiasPublicas } from "@/lib/firebase/noticiasService";
import { adminGetCursosActivos, getCursosPublicos } from "@/lib/firebase/cursosService";
import * as admin from "@/lib/firebase/adminProjectService";
import { allowPublicSubmission } from "@/lib/services/publicSubmissionLimit";

const docs = (filas: Array<[string, Datos]>) =>
  filas.map(([id, datos]) => ({ id, data: () => datos }));

beforeEach(() => {
  m.publica.mockReset();
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("noticiasService", () => {
  it("lee noticias públicas por fecha y arregla imágenes no permitidas", async () => {
    m.documentos.mockImplementation(async (_col, parser) =>
      docs([
        [
          "n1",
          { titulo: "Feria", fecha: "2026-11-30T10:00:00Z", imagen: "https://drive.google.com/x" },
        ],
        [
          "n2",
          { titulo: "Taller", fecha: { toDate: () => new Date("2026-10-01") }, contenido: ["a"] },
        ],
        ["n3", {}],
      ]).map(parser),
    );
    const [a, b, c] = await getNoticiasPublicas();
    expect(m.documentos.mock.calls[0]!.slice(0, 1)).toEqual(["noticias"]);
    expect(m.documentos.mock.calls[0]![2]).toEqual({
      orderByField: "fecha",
      orderDirection: "desc",
    });
    expect(a).toMatchObject({
      id: "n1",
      fecha: "2026-11-30",
      alt: "Feria",
      categoria: "Institucional",
    });
    expect(a!.imagen).not.toContain("drive.google.com");
    expect(b).toMatchObject({ fecha: "2026-10-01", contenido: ["a"] });
    expect(c!.fecha).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("adaptNoticia usa el id del documento si falta el propio", () => {
    expect(
      adaptNoticia({
        _docId: "d1",
        id: "",
        titulo: "T",
        resumen: "",
        categoria: "",
        fecha: "",
        imagen: "",
        alt: "",
        esPublico: true,
      }).id,
    ).toBe("d1");
  });
});

describe("cursosService", () => {
  it("cursos públicos: solo activos y publicados; módulos como texto", async () => {
    m.publica.mockResolvedValue(
      docs([
        [
          "c1",
          {
            titulo: "Suelos",
            modulos: ["Uno", { titulo: "Dos" }],
            estaActivo: false,
            esPublico: true,
          },
        ],
        ["c2", { nombre: "Agua", cargaHoraria: 20 }],
      ]),
    );
    const [a, b] = await getCursosPublicos();
    expect(m.publica).toHaveBeenCalledWith("cursos", { activo: true, esPublico: true });
    expect(a).toMatchObject({
      nombre: "Suelos",
      modulos: ["Uno", "Dos"],
      activo: false,
      cargaHoraria: 40,
    });
    expect(b).toMatchObject({ nombre: "Agua", activo: true, esPublico: false, cargaHoraria: 20 });
  });

  it("si la lectura falla no rompe la página", async () => {
    m.publica.mockRejectedValue(new Error("permiso"));
    expect(await getCursosPublicos()).toEqual([]);
  });

  it("todos los cursos (servidor)", async () => {
    vi.mocked(getAdminDb).mockReturnValue({
      collection: () => ({ get: async () => ({ docs: docs([["c1", { nombre: "X" }]]) }) }),
    } as never);
    expect((await adminGetCursosActivos())[0]!.nombre).toBe("X");
    vi.mocked(getAdminDb).mockReturnValue({
      collection: () => ({ get: async () => Promise.reject(new Error("red")) }),
    } as never);
    expect(await adminGetCursosActivos()).toEqual([]);
  });
});

describe("adminProjectService", () => {
  it("nombres de municipios, cooperantes y tipos (o vacío si falla)", async () => {
    m.publica.mockResolvedValue(
      docs([
        ["a", { nombre: "Achocalla" }],
        ["b", {}],
      ]),
    );
    expect(await admin.adminGetMunicipios()).toEqual({ a: "Achocalla", b: "b" });
    expect(await admin.adminGetFinanciadores()).toEqual({ a: "Achocalla", b: "b" });
    expect(await admin.adminGetTiposProyecto()).toEqual({ a: "Achocalla", b: "b" });
    m.publica.mockRejectedValue(new Error("x"));
    expect(await admin.adminGetMunicipios()).toEqual({});
    expect(await admin.adminGetFinanciadores()).toEqual({});
    expect(await admin.adminGetTiposProyecto()).toEqual({});
  });

  it("mapa: cuenta proyectos por municipio y ordena de más a menos", async () => {
    m.publica.mockImplementation(async (col: string) =>
      col === "proyectos"
        ? docs([
            ["p1", { municipioIds: ["m1", "m2"] }],
            ["p2", { municipioIds: ["m2"] }],
            ["p3", {}],
          ])
        : docs([["m2", { nombre: "Calacoto", ubicacion: { lat: -17, lng: -68 } }]]),
    );
    expect(await admin.adminGetMunicipiosConProyectos()).toEqual([
      { id: "m2", nombre: "Calacoto", cantidadProyectos: 2, ubicacion: { lat: -17, lng: -68 } },
      { id: "m1", nombre: "m1", cantidadProyectos: 1, ubicacion: undefined },
    ]);
    expect(m.publica).toHaveBeenCalledWith("proyectos", { esPublico: true });
  });

  it("totales de inicio: conteo rápido, conteo manual o ceros", async () => {
    const conteo = (n: number) => ({ get: async () => ({ data: () => ({ count: n }) }) });
    const col = (n: number) => ({
      where: () => ({ count: () => conteo(n), get: async () => ({ size: n }) }),
      count: () => conteo(n),
      get: async () => ({ size: n }),
    });
    vi.mocked(getAdminDb).mockReturnValue({ collection: () => col(7) } as never);
    expect(await admin.adminGetHomeStats()).toEqual({
      totalProyectos: 7,
      totalMunicipios: 7,
      totalComunidades: 7,
    });

    const sinCount = {
      where: () => ({
        count: () => {
          throw new Error("índice");
        },
        get: async () => ({ size: 3 }),
      }),
      count: () => {
        throw new Error("índice");
      },
      get: async () => ({ size: 2 }),
    };
    vi.mocked(getAdminDb).mockReturnValue({ collection: () => sinCount } as never);
    expect(await admin.adminGetHomeStats()).toEqual({
      totalProyectos: 3,
      totalMunicipios: 2,
      totalComunidades: 2,
    });

    vi.mocked(getAdminDb).mockImplementation(() => {
      throw new Error("sin claves");
    });
    expect(await admin.adminGetHomeStats()).toEqual({
      totalProyectos: 0,
      totalMunicipios: 0,
      totalComunidades: 0,
    });
  });
});

describe("límite de envíos públicos (formularios)", () => {
  it("limita por IP del visitante, 5 por minuto", async () => {
    m.permitir.mockReturnValue(true);
    m.ip = "9.9.9.9, 10.0.0.1";
    expect(await allowPublicSubmission("contacto")).toBe(true);
    expect(m.permitir).toHaveBeenCalledWith("contacto:9.9.9.9", 5, 60000);
    m.ip = null;
    await allowPublicSubmission("boletin");
    expect(m.permitir).toHaveBeenLastCalledWith("boletin:anonymous", 5, 60000);
  });
});
