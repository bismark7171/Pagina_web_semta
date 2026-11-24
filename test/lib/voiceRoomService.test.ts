import { describe, it, expect, vi, afterEach } from "vitest";
import { createVoiceRoom } from "@/lib/services/voiceRoomService";
import { allowRequest } from "@/lib/services/requestLimit";
const json = (value: unknown, status = 200) => new Response(JSON.stringify(value), { status });
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
describe("llamadas sin conexiones reales", () => {
  const configure = () => {
    vi.stubEnv("DAILY_API_KEY", "test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://agent.test");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "test");
  };
  it("no usa servicios sin configuración completa", async () => {
    vi.stubEnv("DAILY_API_KEY", "");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    await expect(createVoiceRoom()).rejects.toThrow();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("devuelve acceso únicamente tras aceptar el agente", async () => {
    configure();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(json({ name: "room", url: "https://room.test" }))
      .mockResolvedValueOnce(json({ token: "token" }))
      .mockResolvedValueOnce(json({ success: true }));
    vi.stubGlobal("fetch", fetch);
    await expect(createVoiceRoom()).resolves.toEqual({
      roomName: "room",
      roomUrl: "https://room.test",
      token: "token",
    });
    expect(fetch).toHaveBeenCalledTimes(3);
  });
  it.each([json({ error: "unavailable" }, 500), json({ success: false })])(
    "limpia la sala si falla el agente",
    async (agent) => {
      configure();
      const fetch = vi
        .fn()
        .mockResolvedValueOnce(json({ name: "room", url: "https://room.test" }))
        .mockResolvedValueOnce(json({ token: "token" }))
        .mockResolvedValueOnce(agent)
        .mockResolvedValueOnce(json({}));
      vi.stubGlobal("fetch", fetch);
      await expect(createVoiceRoom()).rejects.toThrow();
      expect(fetch).toHaveBeenLastCalledWith(
        "https://api.daily.co/v1/rooms/room",
        expect.objectContaining({ method: "DELETE" }),
      );
    },
  );
  it("no notifica al agente si falla el token", async () => {
    configure();
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(json({ name: "room", url: "https://room.test" }))
      .mockResolvedValueOnce(json({}, 500))
      .mockResolvedValueOnce(json({}));
    vi.stubGlobal("fetch", fetch);
    await expect(createVoiceRoom()).rejects.toThrow();
    expect(fetch).toHaveBeenCalledTimes(3);
  });
});
it("limita por clave y permite reintentar al expirar la ventana", () => {
  expect(allowRequest("test-rate", 1, 1000, 100)).toBe(true);
  expect(allowRequest("test-rate", 1, 1000, 200)).toBe(false);
  expect(allowRequest("test-rate-other", 1, 1000, 200)).toBe(true);
  expect(allowRequest("test-rate", 1, 1000, 1100)).toBe(true);
});
