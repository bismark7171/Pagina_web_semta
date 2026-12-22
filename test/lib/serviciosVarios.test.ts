/**
 * Servicios pequeños de la web: noticias externas, subida de comprobante, nombres de
 * catálogos, catálogo público, mapa del sitio, robots, años de trayectoria y la ruta de voz.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  municipios: vi.fn(),
  financiadores: vi.fn(),
  tipos: vi.fn(),
  proyectosPublicos: vi.fn(),
  crearSala: vi.fn(),
  permitir: vi.fn(),
}));

vi.mock("react", async (original) => ({
  ...(await original<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
vi.mock("@/lib/firebase/adminProjectService", () => ({
  adminGetMunicipios: mocks.municipios,
  adminGetFinanciadores: mocks.financiadores,
  adminGetTiposProyecto: mocks.tipos,
}));
vi.mock("@/lib/firebase/projectService", () => ({
  getProyectosPublicos: mocks.proyectosPublicos,
}));
vi.mock("@/lib/services/voiceRoomService", () => ({ createVoiceRoom: mocks.crearSala }));
vi.mock("@/lib/services/requestLimit", () => ({ allowRequest: mocks.permitir }));

import { getExternalNews } from "@/lib/services/newsService";
import { uploadReceiptImage } from "@/lib/services/imageUploadService";
import { sendReservationMessage } from "@/lib/services/reservationChatService";
import { getProjectLabels } from "@/lib/firebase/projectLabels";
import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import { ANIO_FUNDACION, aniosTrayectoria } from "@/lib/trayectoria";
import { indicadoresInstitucionales, nosotrosData } from "@/data/nosotros";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { siteDetails } from "@/data/siteDetails";
import { POST as crearSalaVoz } from "@/app/api/voice/create-room/route";

const respuesta = (ok: boolean, cuerpo: unknown, status = ok ? 200 : 500) => ({
  ok,
  status,
  json: async () => cuerpo,
});

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("noticias externas (Google)", () => {
  it("sin claves no consulta nada y no rompe la página", async () => {
    vi.stubEnv("GOOGLE_SEARCH_API_KEY", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect(await getExternalNews()).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("con claves devuelve las noticias; si Google falla devuelve lista vacía", async () => {
    vi.stubEnv("GOOGLE_SEARCH_API_KEY", "k");
    vi.stubEnv("GOOGLE_SEARCH_ENGINE_ID", "cx");
    const item = { title: "Agroecología", link: "https://x.bo", snippet: "..." };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(true, { items: [item] })));
    expect(await getExternalNews()).toEqual([item]);

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(false, {}, 429)));
    expect(await getExternalNews()).toEqual([]);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("timeout")));
    expect(await getExternalNews()).toEqual([]);
  });
});

describe("subida de comprobante y mensajes del chat", () => {
  it("sube la foto a la carpeta de comprobantes y devuelve la URL segura", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(respuesta(true, { secure_url: "https://res.cloudinary.com/a.jpg" }));
    vi.stubGlobal("fetch", fetchMock);
    const url = await uploadReceiptImage(new File(["x"], "pago.jpg", { type: "image/jpeg" }));
    expect(url).toBe("https://res.cloudinary.com/a.jpg");
    const cuerpo = fetchMock.mock.calls[0]![1].body as FormData;
    expect(cuerpo.get("folder")).toBe("semta/reservas/comprobantes");
    expect(cuerpo.get("upload_preset")).toBe("semta_upload");
  });

  it("si la subida falla lo avisa", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(false, {})));
    await expect(uploadReceiptImage(new File(["x"], "a.jpg"))).rejects.toThrow(
      "Error al subir imagen",
    );
  });

  it("envía mensajes al agente y muestra su error si lo rechaza", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(true, { reply: "Hola" })));
    expect(await sendReservationMessage("https://agente", { message: "hola" })).toEqual({
      reply: "Hola",
    });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(false, { error: "Ocupado" })));
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow("Ocupado");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 502,
        json: async () => {
          throw new Error("no json");
        },
      }),
    );
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow("Error 502");
  });
});

describe("nombres de catálogos y catálogo público de proyectos", () => {
  beforeEach(() => {
    mocks.municipios.mockResolvedValue({ m1: "Achocalla" });
    mocks.financiadores.mockResolvedValue({ f1: "Unión Europea" });
    mocks.tipos.mockResolvedValue({ t1: "Agua y Riego" });
  });

  it("devuelve los nombres cuando SEMTA responde", async () => {
    expect(await getProjectLabels()).toEqual({
      municipios: { m1: "Achocalla" },
      financiadores: { f1: "Unión Europea" },
      tipos: { t1: "Agua y Riego" },
    });
  });

  it("si un catálogo llega vacío no inventa nombres", async () => {
    mocks.tipos.mockResolvedValue({});
    expect(await getProjectLabels()).toEqual({ municipios: {}, financiadores: {}, tipos: {} });
  });

  it("arma el catálogo público y marca cuáles tienen foto propia", async () => {
    mocks.proyectosPublicos.mockResolvedValue([
      {
        proyectoId: "P1",
        nombre: "Riego en Achocalla",
        municipioIds: ["m1"],
        financiadorId: "f1",
        tipoProyectoId: "t1",
        estado: "CONCLUIDO",
        imageUrls: ["https://res.cloudinary.com/qtgzf0y4/image/upload/a.jpg"],
        objetivo: "Agua",
        resultados: "",
        anio: 2020,
      },
      {
        proyectoId: "P2",
        nombre: "Sin foto",
        municipioIds: [],
        estado: "PLANIFICADO",
        imageUrls: [],
        anio: 2024,
      },
    ]);
    const catalogo = await getPublicProjectCatalog();
    expect(catalogo).toHaveLength(2);
    expect(catalogo[0]).toMatchObject({ hasImagen: true, objetivo: "Agua", resultados: "" });
    expect(catalogo[0]!.project.municipio).toBe("Achocalla");
    expect(catalogo[1]!.hasImagen).toBe(false);
  });

  it("sin proyectos públicos no consulta los nombres", async () => {
    mocks.proyectosPublicos.mockResolvedValue([]);
    mocks.municipios.mockClear();
    expect(await getPublicProjectCatalog()).toEqual([]);
    expect(mocks.municipios).not.toHaveBeenCalled();
  });
});

describe("datos institucionales y SEO", () => {
  it("los años de trayectoria se calculan solos desde 1982", () => {
    expect(ANIO_FUNDACION).toBe(1982);
    expect(aniosTrayectoria(new Date("2026-06-01"))).toBe(44);
    expect(nosotrosData.fundacion).toBe(1982);
    expect(indicadoresInstitucionales[0]!.valor).toBe(String(aniosTrayectoria()));
    expect(indicadoresInstitucionales[0]!.detalle).toContain("1982");
  });

  it("el mapa del sitio lista las páginas públicas con prioridad en inicio", () => {
    const mapa = sitemap();
    expect(mapa[0]).toMatchObject({ url: `${siteDetails.siteUrl}/`, priority: 1 });
    const noticias = mapa.find((r) => r.url.endsWith("/noticias"));
    expect(noticias?.changeFrequency).toBe("weekly");
    expect(mapa.map((r) => r.url)).toContain(`${siteDetails.siteUrl}/proyectos`);
    expect(mapa.every((r) => r.url.startsWith("https://"))).toBe(true);
  });

  it("robots permite indexar y apunta al mapa del sitio", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${siteDetails.siteUrl}/sitemap.xml`,
    });
  });
});

describe("límite de pedidos (real)", () => {
  it("permite hasta el máximo y se libera al vencer la ventana", async () => {
    const { allowRequest: limiteReal } = await vi.importActual<
      typeof import("@/lib/services/requestLimit")
    >("@/lib/services/requestLimit");
    const t = 1_000_000;
    expect(limiteReal("prueba-limite", 2, 1000, t)).toBe(true);
    expect(limiteReal("prueba-limite", 2, 1000, t)).toBe(true);
    expect(limiteReal("prueba-limite", 2, 1000, t)).toBe(false);
    expect(limiteReal("prueba-limite", 2, 1000, t + 1001)).toBe(true);
  });
});

describe("ruta /api/voice/create-room", () => {
  const pedir = (origen?: string, url = "https://semta.org.bo/api/voice/create-room") =>
    new Request(url, {
      method: "POST",
      headers: { ...(origen ? { origin: origen } : {}), "x-forwarded-for": "1.2.3.4, 5.6.7.8" },
    });

  beforeEach(() => {
    mocks.permitir.mockReset().mockReturnValue(true);
    mocks.crearSala.mockReset().mockResolvedValue({ url: "https://sala", token: "t" });
  });

  it("rechaza pedidos de otros sitios", async () => {
    const r = await crearSalaVoz(pedir("https://malicioso.com"));
    expect(r.status).toBe(403);
    expect(mocks.crearSala).not.toHaveBeenCalled();
  });

  it("crea la sala para el propio sitio y limita por IP", async () => {
    const r = await crearSalaVoz(pedir("https://semta.org.bo"));
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ url: "https://sala", token: "t" });
    expect(mocks.permitir).toHaveBeenCalledWith("voice:1.2.3.4", 3, 60000);
  });

  it("en local acepta cualquier origen", async () => {
    const r = await crearSalaVoz(pedir("http://otro:3000", "http://localhost:3000/api/x"));
    expect(r.status).toBe(200);
  });

  it("demasiados pedidos → 429 con Retry-After", async () => {
    mocks.permitir.mockReturnValue(false);
    const r = await crearSalaVoz(pedir());
    expect(r.status).toBe(429);
    expect(r.headers.get("Retry-After")).toBe("60");
  });

  it("si el servicio de voz falla → 503 con mensaje claro", async () => {
    mocks.crearSala.mockRejectedValue(new Error("sin clave"));
    const r = await crearSalaVoz(pedir());
    expect(r.status).toBe(503);
    expect((await r.json()).error).toMatch(/servicio de voz/);
  });
});
