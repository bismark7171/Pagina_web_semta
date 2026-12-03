import { afterEach, describe, expect, it, vi } from "vitest";
import { getReservationStatus } from "./reservationChatService";

const reservation = { reserva_id: "abc12345", receipt_token: "t".repeat(72) };

describe("getReservationStatus", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("envía el id y el token y devuelve la decisión final", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        estado: "aprobada",
        final: true,
        mensaje: "✅ ¡Tu reserva fue CONFIRMADA!",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const status = await getReservationStatus("https://x/estado-reserva", reservation);

    expect(status).toEqual({
      estado: "aprobada",
      final: true,
      mensaje: "✅ ¡Tu reserva fue CONFIRMADA!",
    });
    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toEqual(reservation);
  });

  it("mientras está en verificación no hay mensaje final", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ estado: "verificacion_pendiente", final: false, mensaje: null }),
      }),
    );
    expect(await getReservationStatus("https://x", reservation)).toEqual({
      estado: "verificacion_pendiente",
      final: false,
      mensaje: null,
    });
  });

  it("no considera final una respuesta sin mensaje", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue({ ok: true, json: async () => ({ estado: "aprobada", final: true }) }),
    );
    expect((await getReservationStatus("https://x", reservation)).final).toBe(false);
  });

  it("lanza error si el servidor responde mal (el chat lo ignora y reintenta)", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({}) }),
    );
    await expect(getReservationStatus("https://x", reservation)).rejects.toThrow("Error 403");
  });
});
