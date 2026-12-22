/**
 * Servicios que leen de SEMTA central con la configuración pública de Firebase.
 * Firestore se simula: ninguna prueba sale a internet ni escribe en producción.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

type Datos = Record<string, unknown>;
const fs = vi.hoisted(() => ({
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  consultas: [] as unknown[][],
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
vi.mock("@/lib/firebase/config", () => ({
  db: {},
  firebaseConfig: { projectId: "semta-demo", apiKey: "clave-publica" },
}));
vi.mock("firebase/firestore", () => ({
  collection: (_db: unknown, nombre: string) => ({ nombre }),
  doc: (_db: unknown, nombre: string, id: string) => ({ nombre, id }),
  where: (campo: string, op: string, valor: unknown) => ["where", campo, op, valor],
  orderBy: (campo: string, dir = "asc") => ["orderBy", campo, dir],
  limit: (n: number) => ["limit", n],
  query: (col: unknown, ...restricciones: unknown[]) => {
    fs.consultas.push(restricciones);
    return { col, restricciones };
  },
  getDocs: fs.getDocs,
  getDoc: fs.getDoc,
}));

const snap = (filas: Array<[string, Datos]>) => ({
  size: filas.length,
  empty: filas.length === 0,
  docs: filas.map(([id, datos]) => ({ id, data: () => datos })),
});
const unDoc = (id: string, datos: Datos | null) => ({
  id,
  exists: () => datos !== null,
  data: () => datos ?? {},
});

import { getAdminDb } from "@/lib/firebase/admin";
import * as proyectos from "@/lib/firebase/projectService";
import * as catalogo from "@/lib/firebase/catalogService";
import * as configWeb from "@/lib/firebase/configWebService";
import { formatearMetrica, getMetricasImpacto } from "@/lib/firebase/metricsService";
import { getPublicDocumentById, getPublicDocuments } from "@/lib/firebase/publicDataService";
import * as biblioteca from "@/lib/firebase/bibliotecaService";
import { guardarMensajePublico, puedeGuardarSinClaves } from "@/lib/firebase/mensajesPublicos";

beforeEach(() => {
  fs.getDocs.mockReset();
  fs.getDoc.mockReset();
  fs.consultas.length = 0;
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("projectService", () => {
  it("convierte un proyecto con datos incompletos sin romperse", async () => {
    fs.getDocs.mockResolvedValue(
      snap([["doc1", { nombre: "Riego", anio: "2021", presupuesto: "1500", esPublico: true }]]),
    );
    const [p] = await proyectos.getProyectosPublicos({ maxItems: 5 });
    expect(p).toMatchObject({
      proyectoId: "doc1",
      nombre: "Riego",
      anio: 2021,
      presupuesto: 1500,
      moneda: "Bs",
      estado: "PLANIFICADO",
      municipioIds: [],
      imageUrls: [],
      esPublico: true,
      _docId: "doc1",
    });
    expect(fs.consultas[0]).toEqual([
      ["where", "esPublico", "==", true],
      ["limit", 5],
    ]);
  });

  it("cada filtro consulta el campo correcto", async () => {
    fs.getDocs.mockResolvedValue(snap([]));
    await proyectos.getAllProjects();
    await proyectos.getProjectsByMunicipality("m1");
    await proyectos.getProjectsByType("t1");
    await proyectos.getProjectsByEstado("CONCLUIDO");
    await proyectos.getProjectsByYear(2020);
    expect(fs.consultas).toEqual([
      [],
      [["where", "municipioIds", "array-contains", "m1"]],
      [["where", "tipoProyectoId", "==", "t1"]],
      [["where", "estado", "==", "CONCLUIDO"]],
      [["where", "anio", "==", 2020]],
    ]);
  });

  it("busca por id de documento y luego por código del proyecto", async () => {
    fs.getDoc.mockResolvedValueOnce(unDoc("abc", { nombre: "Directo" }));
    expect((await proyectos.getProjectById("abc"))?.nombre).toBe("Directo");

    fs.getDoc.mockResolvedValueOnce(unDoc("CAJ-001", null));
    fs.getDocs.mockResolvedValueOnce(
      snap([["x9", { proyectoId: "CAJ-001", nombre: "Por código" }]]),
    );
    expect((await proyectos.getProjectById("CAJ-001"))?.nombre).toBe("Por código");

    fs.getDoc.mockResolvedValueOnce(unDoc("nada", null));
    fs.getDocs.mockResolvedValueOnce(snap([]));
    expect(await proyectos.getProjectById("nada")).toBeNull();
  });
});

describe("catalogService", () => {
  it("lee municipios, comunidades, tipos y financiadores con valores por defecto", async () => {
    fs.getDocs.mockResolvedValue(
      snap([["d1", { nombre: "Achocalla", ubicacion: { lat: -16.5 } }]]),
    );
    const [m] = await catalogo.getMunicipios();
    expect(m).toMatchObject({ id: "d1", nombre: "Achocalla", departamento: "La Paz" });
    expect(m!.ubicacion).toEqual({ lat: -16.5, lng: undefined });
    expect((await catalogo.getComunidades())[0]).toMatchObject({ id: "d1", municipioId: "" });
    expect((await catalogo.getComunidadesByMunicipio("d1"))[0]!.nombre).toBe("Achocalla");
    expect((await catalogo.getTiposProyecto())[0]).toMatchObject({ id: "d1", descripcion: "" });
    expect((await catalogo.getFinanciadores())[0]).toMatchObject({ id: "d1", pais: "" });
  });

  it("devuelve null cuando el documento no existe", async () => {
    fs.getDoc.mockResolvedValue(unDoc("x", null));
    expect(await catalogo.getMunicipioById("x")).toBeNull();
    expect(await catalogo.getTipoProyectoById("x")).toBeNull();
    expect(await catalogo.getFinanciadorById("x")).toBeNull();
    fs.getDoc.mockResolvedValue(unDoc("f1", { nombre: "UE", financiadorId: "UE-1" }));
    expect((await catalogo.getFinanciadorById("f1"))?.id).toBe("UE-1");
    fs.getDoc.mockResolvedValue(unDoc("t1", { nombre: "Riego" }));
    expect((await catalogo.getTipoProyectoById("t1"))?.nombre).toBe("Riego");
    fs.getDoc.mockResolvedValue(unDoc("m1", { nombre: "Calacoto" }));
    expect((await catalogo.getMunicipioById("m1"))?.nombre).toBe("Calacoto");
  });

  it("configuraciones: usa sus valores y, si falla la lectura, valores seguros", async () => {
    fs.getDocs.mockResolvedValue(
      snap([
        ["a", { nombre: "USD", anio: 2024 }],
        ["b", {}],
      ]),
    );
    expect(await catalogo.getMonedas()).toEqual(["USD"]);
    expect(await catalogo.getEstadosProyecto()).toEqual(["USD"]);
    expect(await catalogo.getAnios()).toEqual([2024]);
    fs.getDocs.mockRejectedValue(new Error("sin permiso"));
    expect(await catalogo.getMonedas()).toEqual(["Bs", "USD"]);
    expect(await catalogo.getEstadosProyecto()).toContain("CONCLUIDO");
    expect(await catalogo.getAnios()).toEqual([]);
  });
});

describe("configWebService (Configuración web de SEMTA)", () => {
  it("lee contacto y redes con la lectura pública", async () => {
    fs.getDoc.mockImplementation(async ({ id }: { id: string }) =>
      id === "contacto"
        ? unDoc(id, { email: "info@semta.org.bo", whatsapp: "+591 70000000" })
        : unDoc(id, { facebook: { activo: true, url: "https://facebook.com/semta" } }),
    );
    const { contacto, redes } = await configWeb.getConfigSitio();
    expect(contacto).toMatchObject({ email: "info@semta.org.bo", telefono: "", horario: "" });
    expect(redes?.facebook).toEqual({ activo: true, url: "https://facebook.com/semta", icono: "" });
    expect(redes?.tiktok).toEqual({ activo: false, url: "", icono: "" });
  });

  it("si no existe o falla, devuelve null sin romper la página", async () => {
    fs.getDoc.mockResolvedValue(unDoc("x", null));
    expect(await configWeb.getConfigContacto()).toBeNull();
    expect(await configWeb.getConfigRedesSociales()).toBeNull();
    fs.getDoc.mockRejectedValue(new Error("red"));
    expect(await configWeb.getConfigSitio()).toEqual({ contacto: null, redes: null });
  });

  it("versión de servidor: lee con la clave de administrador y cae a null si no hay", async () => {
    const leer = (datos: Datos | null) => ({
      get: async () => ({ exists: datos !== null, data: () => datos ?? undefined }),
    });
    vi.mocked(getAdminDb).mockReturnValue({
      collection: () => ({
        doc: (id: string) =>
          id === "contacto"
            ? leer({ direccion: "Sopocachi" })
            : leer({ youtube: { activo: true } }),
      }),
    } as never);
    const r = await configWeb.adminGetConfigSitio();
    expect(r.contacto?.direccion).toBe("Sopocachi");
    expect(r.redes?.youtube.activo).toBe(true);

    vi.mocked(getAdminDb).mockImplementation(() => {
      throw new Error("sin claves");
    });
    expect(await configWeb.adminGetConfigSitio()).toEqual({ contacto: null, redes: null });
  });
});

describe("metricsService", () => {
  it("cuenta municipios, comunidades y familias solo de proyectos públicos", async () => {
    fs.getDocs.mockResolvedValue(
      snap([
        ["p1", { municipioIds: ["m1", "m2"], comunidadIds: ["c1"], familiasBeneficiadas: 120 }],
        ["p2", { municipio: "m2", comunidad: "c2", familias: "30" }],
        ["p3", { municipioIds: ["m3"], numeroFamilias: "no sé" }],
      ]),
    );
    expect(await getMetricasImpacto()).toEqual({
      totalProyectos: 3,
      totalMunicipios: 3,
      totalComunidades: 2,
      totalFamiliasBeneficiadas: 150,
    });
    expect(fs.consultas[0]).toEqual([["where", "esPublico", "==", true]]);
  });

  it("sin datos de familias devuelve null; si falla devuelve ceros", async () => {
    fs.getDocs.mockResolvedValue(snap([["p1", {}]]));
    expect((await getMetricasImpacto()).totalFamiliasBeneficiadas).toBeNull();
    fs.getDocs.mockRejectedValue(new Error("red"));
    expect(await getMetricasImpacto()).toEqual({
      totalProyectos: 0,
      totalMunicipios: 0,
      totalComunidades: 0,
      totalFamiliasBeneficiadas: null,
    });
  });

  it("formatea cifras", () => {
    expect(formatearMetrica(0)).toBe("0");
    expect(formatearMetrica(35)).toBe("35+");
    expect(formatearMetrica(12000, true)).toMatch(/^12[.,\s ]?000\+$/);
    expect(formatearMetrica(999, true)).toBe("999+");
  });
});

describe("publicDataService y bibliotecaService", () => {
  const parser = (d: { id: string; data: () => Datos }) =>
    ({ id: d.id, ...d.data() }) as { id: string; t?: string };

  it("solo pide documentos públicos, ordena y limita", async () => {
    fs.getDocs.mockResolvedValue(
      snap([
        ["a", {}],
        ["b", {}],
        ["c", {}],
      ]),
    );
    const docs = await getPublicDocuments("libros", parser, {
      orderByField: "fecha",
      maxItems: 2,
    });
    expect(docs.map((d) => d.id)).toEqual(["a", "b"]);
    expect(fs.consultas[0]).toEqual([
      ["where", "esPublico", "==", true],
      ["orderBy", "fecha", "desc"],
    ]);
  });

  it("si falta el índice, reintenta sin ordenar y ordena en memoria", async () => {
    fs.getDocs
      .mockRejectedValueOnce(new Error("The query requires an index"))
      .mockResolvedValueOnce(
        snap([
          ["1", { t: "a" }],
          ["2", { t: "c" }],
          ["3", { t: "b" }],
        ]),
      );
    const docs = await getPublicDocuments("libros", parser, {
      orderByField: "t",
      orderDirection: "asc",
      maxItems: 2,
    });
    expect(docs.map((d) => d.t)).toEqual(["a", "b"]);
  });

  it("otros errores devuelven lista vacía", async () => {
    fs.getDocs.mockRejectedValue(new Error("permission-denied"));
    expect(await getPublicDocuments("libros", parser)).toEqual([]);
    fs.getDocs.mockRejectedValueOnce(new Error("index")).mockRejectedValueOnce(new Error("x"));
    expect(await getPublicDocuments("libros", parser)).toEqual([]);
  });

  it("un documento privado o inexistente no se entrega", async () => {
    fs.getDoc.mockResolvedValueOnce(unDoc("p", { esPublico: false }));
    expect(await getPublicDocumentById("libros", "p", parser)).toBeNull();
    fs.getDoc.mockResolvedValueOnce(unDoc("n", null));
    expect(await getPublicDocumentById("libros", "n", parser)).toBeNull();
    fs.getDoc.mockRejectedValueOnce(new Error("red"));
    expect(await getPublicDocumentById("libros", "e", parser)).toBeNull();
  });

  it("biblioteca: adapta libros, busca por id y filtra por categoría", async () => {
    fs.getDocs.mockResolvedValue(
      snap([
        ["l1", { titulo: "Suelos", categoria: "Manual", numeroPaginas: "40", esPublico: true }],
        ["l2", { titulo: "Agua", fechaCreacion: { toDate: () => new Date("2024-01-02") } }],
      ]),
    );
    const libros = await biblioteca.getLibrosPublicos();
    expect(libros[0]).toMatchObject({ id: "l1", numeroPaginas: 40, idioma: "Español" });
    expect(libros[1]).toMatchObject({ categoria: "Otro", esPublico: false });
    expect(libros[1]!.fechaCreacion).toBe("2024-01-02T00:00:00.000Z");
    expect((await biblioteca.getLibrosPorCategoria("Manual")).map((l) => l.titulo)).toEqual([
      "Suelos",
    ]);
    fs.getDoc.mockResolvedValue(unDoc("l1", { titulo: "Suelos", esPublico: true }));
    expect((await biblioteca.getLibroById("l1"))?.titulo).toBe("Suelos");
  });
});

describe("mensajesPublicos (Contáctanos sin claves secretas)", () => {
  const mensaje = {
    nombre: "Ana",
    email: "ana@correo.bo",
    telefono: "",
    asunto: "Consulta",
    mensaje: "Hola",
    fechaEnvio: "2026-12-22T10:00:00.000Z",
    leido: false as const,
  };

  it("guarda el mensaje en mensajes_contacto con tipos de Firestore", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);
    await guardarMensajePublico(mensaje);
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toContain("/projects/semta-demo/databases/(default)/documents/mensajes_contacto");
    const cuerpo = JSON.parse(init.body);
    expect(cuerpo.fields.nombre).toEqual({ stringValue: "Ana" });
    expect(cuerpo.fields.leido).toEqual({ booleanValue: false });
    vi.unstubAllGlobals();
  });

  it("si Firestore lo rechaza, avisa con error (no confirma éxito falso)", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 403 }));
    await expect(guardarMensajePublico(mensaje)).rejects.toThrow("403");
    vi.unstubAllGlobals();
  });

  it("solo se puede guardar sin claves si existe la clave pública", () => {
    const antes = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "x";
    expect(puedeGuardarSinClaves()).toBe(true);
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "";
    expect(puedeGuardarSinClaves()).toBe(false);
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = antes;
  });
});
