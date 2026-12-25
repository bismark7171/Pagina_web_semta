import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/firebase/config", () => ({
  firebaseConfig: { apiKey: "clave-publica", projectId: "semta-prueba" },
}));

import {
  cuerpoVisita,
  diaBolivia,
  registrarVisitaWeb,
  seccionDeRuta,
} from "@/lib/firebase/visitasWeb";

const SITIO = "http://localhost:3000"; // jsdom corre en "localhost"
const fetchMock = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();

const camposEnviados = (llamada: number) => {
  const body = JSON.parse(String(fetchMock.mock.calls[llamada][1]?.body));
  return body.writes[0].updateTransforms
    .filter((t: { increment?: unknown }) => t.increment)
    .map((t: { fieldPath: string }) => t.fieldPath);
};

beforeEach(() => {
  sessionStorage.clear();
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

describe("contador de visitas del sitio web", () => {
  it("cada página suma a su sección del panel", () => {
    expect(seccionDeRuta("/")).toBe("landing");
    expect(seccionDeRuta("/biblioteca")).toBe("biblioteca");
    expect(seccionDeRuta("/biblioteca-digital")).toBe("biblioteca");
    expect(seccionDeRuta("/proyectos")).toBe("proyectos");
    expect(seccionDeRuta("/proyectos/abc123")).toBe("proyectos");
    expect(seccionDeRuta("/contacto")).toBeNull();
    expect(seccionDeRuta("/proyectos-viejos")).toBeNull();
  });

  it("el día se toma en hora de Bolivia", () => {
    // 02:00 UTC del 23 todavía es el 22 en La Paz (UTC-4).
    expect(diaBolivia(new Date("2026-12-23T02:00:00Z"))).toBe("2026-12-22");
    expect(diaBolivia(new Date("2026-12-23T05:00:00Z"))).toBe("2026-12-23");
  });

  it("arma una escritura que solo suma de uno en uno en resumen y en el día", () => {
    const cuerpo = cuerpoVisita(["total", "web", "landing"], "2026-12-22");
    const [resumen, dia] = cuerpo.writes;
    expect(resumen.update.name).toBe(
      "projects/semta-prueba/databases/(default)/documents/visitas/resumen",
    );
    expect(resumen.updateMask.fieldPaths).toEqual([]);
    expect(resumen.updateTransforms).toEqual([
      { fieldPath: "total", increment: { integerValue: "1" } },
      { fieldPath: "web", increment: { integerValue: "1" } },
      { fieldPath: "landing", increment: { integerValue: "1" } },
      { fieldPath: "ultima_visita", setToServerValue: "REQUEST_TIME" },
    ]);
    expect(dia.update.name).toMatch(/visitas\/por_dia\/dias\/2026-12-22$/);
    expect(dia.update.fields).toEqual({ fecha: { stringValue: "2026-12-22" } });
    expect(dia.updateTransforms).toHaveLength(3);
  });

  it("cuenta una vez por visita: total y web al entrar, cada sección la primera vez", async () => {
    await registrarVisitaWeb("/", SITIO);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://firestore.googleapis.com/v1/projects/semta-prueba/databases/(default)/documents:commit?key=clave-publica",
    );
    expect(camposEnviados(0)).toEqual(["total", "web", "landing"]);

    await registrarVisitaWeb("/", SITIO); // recarga: no suma
    await registrarVisitaWeb("/contacto", SITIO); // sin sección propia: no suma
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await registrarVisitaWeb("/proyectos/abc", SITIO);
    expect(camposEnviados(1)).toEqual(["proyectos"]);
    await registrarVisitaWeb("/proyectos", SITIO);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("una visita que entra por otra página igual suma al total", async () => {
    await registrarVisitaWeb("/casa-semta", SITIO);
    expect(camposEnviados(0)).toEqual(["total", "web"]);
  });

  it("no cuenta fuera del sitio publicado (pruebas locales o vistas previas)", async () => {
    await registrarVisitaWeb("/", "https://pagina-web-semta.vercel.app");
    await registrarVisitaWeb("/", "no es una dirección");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("no cuenta robots automatizados", async () => {
    vi.stubGlobal("navigator", { ...navigator, webdriver: true });
    await registrarVisitaWeb("/", SITIO);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("si Firebase rechaza o no hay internet, no rompe la página y reintenta después", async () => {
    fetchMock.mockResolvedValueOnce(new Response("{}", { status: 403 }));
    await expect(registrarVisitaWeb("/", SITIO)).resolves.toBeUndefined();
    fetchMock.mockRejectedValueOnce(new TypeError("sin conexión"));
    await expect(registrarVisitaWeb("/", SITIO)).resolves.toBeUndefined();
    await registrarVisitaWeb("/", SITIO);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(camposEnviados(2)).toEqual(["total", "web", "landing"]);
    await registrarVisitaWeb("/", SITIO);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
