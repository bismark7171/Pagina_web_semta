import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getActiveBackend,
  getWebSocketUrl,
  getHttpUrl,
  forceRecheckBackends,
  checkAllBackends,
} from "./backendService";

describe("backendService: transporte simulado, sin red", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn());
    forceRecheckBackends();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
    forceRecheckBackends();
  });

  it("elige Render y reutiliza la caché para HTTP y WebSocket", async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true } as Response);
    expect((await getActiveBackend()).name).toBe("Render");
    expect(await getHttpUrl()).toBe("https://agent-semta-backend.onrender.com");
    expect(await getWebSocketUrl()).toBe("wss://agent-semta-backend.onrender.com/ws");
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("prueba Supabase si Render falla, sin confundirlo con un servidor WebSocket", async () => {
    vi.mocked(fetch)
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ ok: true } as Response);
    expect((await getActiveBackend()).name).toBe("Supabase");
    await expect(getWebSocketUrl()).rejects.toThrow("no está disponible");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("informa indisponibilidad si fallan ambos y limpia los temporizadores", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("offline"));
    await expect(getActiveBackend()).rejects.toThrow("Servicio temporalmente no disponible");
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("renueva la caché al expirar o al forzar una comprobación", async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: true } as Response);
    await getActiveBackend();
    vi.advanceTimersByTime(5 * 60 * 1000 + 1);
    await getActiveBackend();
    expect(fetch).toHaveBeenCalledTimes(2);
    forceRecheckBackends();
    await getActiveBackend();
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it("expone el estado individual de ambos backends sin falsear errores", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({ ok: true } as Response)
      .mockRejectedValueOnce(new Error("fallo simulado"));
    const states = await checkAllBackends();
    expect(states.get("primary")).toMatchObject({ name: "Render", isOnline: true });
    expect(states.get("secondary")).toMatchObject({
      name: "Supabase",
      isOnline: false,
      error: "fallo simulado",
    });
    expect(vi.getTimerCount()).toBe(0);
  });
});
