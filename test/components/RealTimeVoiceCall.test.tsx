import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import RealTimeVoiceCall from "@/components/voice/RealTimeVoiceCall";
const mock = vi.hoisted(() => ({
  handlers: {} as Record<string, (event: unknown) => void>,
  destroy: vi.fn(),
}));
vi.mock("@daily-co/daily-js", () => ({
  default: {
    createCallObject: () => {
      const call = {
        on: (name: string, callback: (event: unknown) => void) => {
          mock.handlers[name] = callback;
          return call;
        },
        join: async () => {},
        participants: () => ({ local: { local: true } }),
        destroy: mock.destroy,
      };
      return call;
    },
  },
}));
beforeEach(() => {
  mock.handlers = {};
  mock.destroy.mockClear();
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ roomUrl: "https://room.test", token: "token" })),
      ),
  );
});
afterEach(() => vi.unstubAllGlobals());
it("espera al agente y termina la conexión si este sale", async () => {
  render(<RealTimeVoiceCall />);
  fireEvent.click(screen.getByRole("button", { name: "Iniciar Llamada" }));
  await waitFor(() => expect(mock.handlers["participant-joined"]).toBeDefined());
  expect(screen.getByText("Conectando...")).toBeInTheDocument();
  expect(screen.queryByText("Llamada activa")).not.toBeInTheDocument();
  act(() => mock.handlers["participant-joined"]({ participant: { local: false } }));
  expect(screen.getByText("Llamada activa")).toBeInTheDocument();
  act(() => mock.handlers["participant-left"]({ participant: { local: false } }));
  expect(screen.getByText("El agente se ha desconectado.")).toBeInTheDocument();
  expect(mock.destroy).toHaveBeenCalled();
});
