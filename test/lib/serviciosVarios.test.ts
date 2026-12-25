/**
 * Servicios pequeños de la web: noticias externas, subida de comprobante, nombres de
 * catálogos, catálogo público, mapa del sitio, robots, años de trayectoria y límite de pedidos.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  municipios: vi.fn(),
  financiadores: vi.fn(),
  tipos: vi.fn(),
  proyectosPublicos: vi.fn(),
  libros: vi.fn(),
  noticiasPublicas: vi.fn(),
}));
vi.mock("@/lib/firebase/bibliotecaService", () => ({ getLibrosPublicos: mocks.libros }));
vi.mock("@/lib/firebase/noticiasService", () => ({ getNoticiasPublicas: mocks.noticiasPublicas }));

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

import { getExternalNews } from "@/lib/services/newsService";
import { uploadReceiptImage } from "@/lib/services/imageUploadService";
import {
  MUCHAS_CONSULTAS,
  PROBLEMA_ASISTENTE,
  VERIFICACION_FALLIDA,
  mensajeDeRechazo,
  sendReservationMessage,
} from "@/lib/services/reservationChatService";
import { getProjectLabels } from "@/lib/firebase/projectLabels";
import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import { ANIO_FUNDACION, aniosTrayectoria } from "@/lib/trayectoria";
import { indicadoresInstitucionales, nosotrosData } from "@/data/nosotros";
import sitemap from "@/app/sitemap";
import robots from "@/app/robots";
import { siteDetails } from "@/data/siteDetails";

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

  it("si la subida falla o no hay internet, lo avisa en español", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(false, {})));
    await expect(uploadReceiptImage(new File(["x"], "a.jpg"))).rejects.toThrow(
      "No pudimos subir la foto",
    );
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(uploadReceiptImage(new File(["x"], "a.jpg"))).rejects.toThrow(
      "No pudimos subir la foto",
    );
  });

  it("envía mensajes al agente; si falla por dentro no muestra textos técnicos", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(true, { reply: "Hola" })));
    expect(await sendReservationMessage("https://agente", { message: "hola" })).toEqual({
      reply: "Hola",
    });
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(respuesta(false, { error: "Internal server error" })),
    );
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow(
      "El asistente tuvo un problema",
    );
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
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow(
      "El asistente tuvo un problema",
    );
  });

  it("mensajeDeRechazo: cada rechazo del agente con un mensaje claro en español", () => {
    expect(mensajeDeRechazo(403, { error: "reCAPTCHA verification failed" })).toBe(
      VERIFICACION_FALLIDA,
    );
    // el agente viejo daba un teléfono que no es de SEMTA: no se muestra
    expect(
      mensajeDeRechazo(403, { error: "Suspicious activity", reply: "llame al +593 98 765 4321" }),
    ).toBe(VERIFICACION_FALLIDA);
    expect(mensajeDeRechazo(403, { codigo: "verificacion_humana", reply: "x" })).toBe(
      VERIFICACION_FALLIDA,
    );
    // comprobante que no corresponde: se muestra la explicación del agente
    expect(mensajeDeRechazo(403, { reply: "No se pudo validar su reserva." })).toBe(
      "No se pudo validar su reserva.",
    );
    expect(mensajeDeRechazo(409, { reply: "Esta reserva ya no admite comprobantes." })).toBe(
      "Esta reserva ya no admite comprobantes.",
    );
    expect(mensajeDeRechazo(429, { error: "Too many requests" })).toBe(MUCHAS_CONSULTAS);
    expect(mensajeDeRechazo(500, { error: "Internal server error", reply: "x" })).toBe(
      PROBLEMA_ASISTENTE,
    );
    expect(mensajeDeRechazo(400, { error: "Bad request" })).toBe(PROBLEMA_ASISTENTE);
  });

  it("chat de reservas: si la verificación anti-robots falla (403), avisa en español", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          respuesta(false, { error: "reCAPTCHA verification failed", reply: "x" }, 403),
        ),
    );
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow(
      "No pudimos confirmar que eres una persona",
    );
  });

  it("chat de reservas: sin internet o si el agente no responde, avisa en español", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    await expect(sendReservationMessage("https://agente", {})).rejects.toThrow(
      "Revise su internet",
    );

    vi.useFakeTimers();
    try {
      vi.stubGlobal(
        "fetch",
        vi.fn(
          (_url: string, init: RequestInit) =>
            new Promise((_ok, falla) =>
              init.signal!.addEventListener("abort", () =>
                falla(new DOMException("aborted", "AbortError")),
              ),
            ),
        ),
      );
      const envio = sendReservationMessage("https://agente", {});
      const comprobacion = expect(envio).rejects.toThrow("está tardando demasiado");
      await vi.advanceTimersByTimeAsync(45_000);
      await comprobacion;
    } finally {
      vi.useRealTimers();
    }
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

  it("el mapa del sitio lista las páginas públicas con prioridad en inicio", async () => {
    mocks.proyectosPublicos.mockResolvedValue([]);
    mocks.libros.mockResolvedValue([]);
    mocks.noticiasPublicas.mockResolvedValue([]);
    const mapa = await sitemap();
    expect(mapa[0]).toMatchObject({ url: `${siteDetails.siteUrl}/`, priority: 1 });
    const noticias = mapa.find((r) => r.url.endsWith("/noticias"));
    expect(noticias?.changeFrequency).toBe("weekly");
    const urls = mapa.map((r) => r.url);
    expect(urls).toContain(`${siteDetails.siteUrl}/proyectos`);
    // Cursos y Reservar espacios también deben estar para que Google las encuentre.
    expect(urls).toContain(`${siteDetails.siteUrl}/cursos`);
    expect(urls).toContain(`${siteDetails.siteUrl}/reservas`);
    // Las direcciones antiguas ya no se listan: redirigen.
    expect(urls.some((u) => /\/(agenda|reservar|biblioteca-digital)$/.test(u))).toBe(false);
    expect(mapa.every((r) => r.url.startsWith("https://"))).toBe(true);
  });

  it("el mapa del sitio incluye la página de cada proyecto publicado", async () => {
    mocks.proyectosPublicos.mockResolvedValue([
      {
        proyectoId: "P1",
        nombre: "Riego en Achocalla",
        municipioIds: ["m1"],
        estado: "CONCLUIDO",
        imageUrls: [],
        anio: 2020,
      },
    ]);
    mocks.libros.mockResolvedValue([]);
    mocks.noticiasPublicas.mockResolvedValue([]);
    const urls = (await sitemap()).map((r) => r.url);
    expect(urls).toContain(`${siteDetails.siteUrl}/proyectos/riego-en-achocalla--P1`);
  });

  it("el mapa del sitio incluye la página de cada libro y cada noticia", async () => {
    mocks.proyectosPublicos.mockResolvedValue([]);
    mocks.libros.mockResolvedValue([
      { _docId: "L1", id: "L1", titulo: "Cosecha de Agua de Lluvia", etiquetas: [] },
    ]);
    mocks.noticiasPublicas.mockResolvedValue([
      { id: "abc123XYZ", titulo: "Feria en Achocalla", fecha: "2026-01-05" },
    ]);
    const urls = (await sitemap()).map((r) => r.url);
    expect(urls).toContain(`${siteDetails.siteUrl}/biblioteca/cosecha-de-agua-de-lluvia--L1`);
    expect(urls).toContain(`${siteDetails.siteUrl}/noticias/feria-en-achocalla--abc123XYZ`);
  });

  it("si Firebase falla, el mapa del sitio igual lista las páginas", async () => {
    mocks.proyectosPublicos.mockRejectedValue(new Error("sin conexión"));
    mocks.libros.mockRejectedValue(new Error("sin conexión"));
    mocks.noticiasPublicas.mockRejectedValue(new Error("sin conexión"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const mapa = await sitemap();
    expect(mapa.map((r) => r.url)).toContain(`${siteDetails.siteUrl}/proyectos`);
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
