import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ReservasChatInterface from "@/components/reservas/ReservasChatInterface";

const STORED = { reserva_id: "reservaWeb123456", receipt_token: "t".repeat(72) };

function respuesta(data: unknown) {
  return { ok: true, status: 200, json: async () => data } as Response;
}

describe("Chat de reservas: aviso de la decisión del administrador", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    sessionStorage.setItem("semta.web.reservation", JSON.stringify(STORED));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("muestra la confirmación cuando la reserva fue aprobada y no la repite", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        respuesta({ estado: "aprobada", final: true, mensaje: "✅ ¡Tu reserva fue CONFIRMADA!" }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<ReservasChatInterface />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    expect(screen.getByText(/Tu reserva fue CONFIRMADA/)).toBeTruthy();
    const llamada = fetchMock.mock.calls[0];
    expect(String(llamada[0])).toContain("/functions/v1/estado-reserva");
    expect(JSON.parse(llamada[1].body)).toEqual(STORED);

    // No vuelve a consultar ni a repetir el mensaje.
    const antes = fetchMock.mock.calls.length;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    expect(fetchMock.mock.calls.length).toBe(antes);
    expect(screen.getAllByText(/Tu reserva fue CONFIRMADA/)).toHaveLength(1);
  });

  it("mientras sigue en verificación no muestra nada y sigue consultando", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        respuesta({ estado: "verificacion_pendiente", final: false, mensaje: null }),
      )
      .mockResolvedValue(
        respuesta({
          estado: "rechazada",
          final: true,
          mensaje: "Tu reserva no fue aprobada. Motivo: Fechas ocupadas",
        }),
      );
    vi.stubGlobal("fetch", fetchMock);

    render(<ReservasChatInterface />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(screen.queryByText(/no fue aprobada/)).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    expect(screen.getByText(/Fechas ocupadas/)).toBeTruthy();
  });

  it("un error de red no rompe el chat", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("sin red")));
    render(<ReservasChatInterface />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40_000);
    });
    expect(screen.getByText(/Asistente de Reservas/)).toBeTruthy();
  });

  it("sin reserva en el navegador no consulta nada", async () => {
    sessionStorage.clear();
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ReservasChatInterface />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000);
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("avisa el rechazo de otra reserva aunque ya haya mostrado una aprobación", async () => {
    const otra = { reserva_id: "reservaDos", receipt_token: "u".repeat(72) };
    sessionStorage.setItem("semta.web.reservation.pending", JSON.stringify([STORED, otra]));
    let decidida = false;
    const fetchMock = vi.fn().mockImplementation(async (_url, init) => {
      const { reserva_id } = JSON.parse(init.body);
      if (reserva_id === STORED.reserva_id) {
        return respuesta({ estado: "aprobada", final: true, mensaje: "Reserva CONFIRMADA" });
      }
      return respuesta(
        decidida
          ? { estado: "rechazada", final: true, mensaje: "Su reserva no fue aprobada." }
          : { estado: "verificacion_pendiente", final: false, mensaje: null },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<ReservasChatInterface />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });
    expect(screen.getByText("Reserva CONFIRMADA")).toBeTruthy();

    decidida = true;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_100);
    });
    expect(screen.getByText("Su reserva no fue aprobada.")).toBeTruthy();
    expect(screen.getAllByText("Reserva CONFIRMADA")).toHaveLength(1);
  });
});
