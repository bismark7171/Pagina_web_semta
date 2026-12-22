/**
 * Consulta por voz del navegador (/llamar). El micrófono, la voz y el agente se simulan.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import VoiceCallInterface from "@/components/voice/VoiceCallInterface";

class ReconocimientoFalso {
  static ultimo: ReconocimientoFalso;
  continuous = false;
  interimResults = false;
  lang = "";
  onstart?: () => void;
  onresult?: (e: unknown) => void;
  onerror?: (e: { error: string }) => void;
  onend?: () => void;
  start = vi.fn();
  stop = vi.fn();
  abort = vi.fn();
  constructor() {
    ReconocimientoFalso.ultimo = this;
  }
}

const voz = { speak: vi.fn(), cancel: vi.fn() };
let ultimaFrase: { text: string; onend?: () => void; onerror?: () => void };

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();
  voz.speak.mockReset();
  voz.cancel.mockReset();
  vi.stubGlobal("SpeechRecognition", ReconocimientoFalso);
  vi.stubGlobal("speechSynthesis", voz);
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      lang = "";
      rate = 1;
      pitch = 1;
      volume = 1;
      onend?: () => void;
      onerror?: () => void;
      constructor(public text: string) {
        // eslint-disable-next-line @typescript-eslint/no-this-alias -- guardar la frase para la prueba
        ultimaFrase = this;
      }
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

const decir = (texto: string, final = true) =>
  act(async () => {
    ReconocimientoFalso.ultimo.onresult!({
      resultIndex: 0,
      results: [Object.assign([{ transcript: texto }], { isFinal: final })],
    });
  });

describe("VoiceCallInterface", () => {
  it("navegador sin voz: ofrece el chat de texto", () => {
    vi.stubGlobal("SpeechRecognition", undefined);
    render(<VoiceCallInterface />);
    expect(screen.getByText("Navegador no compatible")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "chat de texto" })).toHaveAttribute(
      "href",
      "/reservas",
    );
  });

  it("saluda, escucha y envía lo dicho al asistente; lee la respuesta en voz alta", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: "El auditorio está libre." }),
    });
    vi.stubGlobal("fetch", fetchMock);
    render(<VoiceCallInterface />);
    expect(screen.getByText(/bienvenido a las llamadas de voz/)).toBeInTheDocument();
    expect(ReconocimientoFalso.ultimo.lang).toBe("es-ES");

    fireEvent.click(screen.getByRole("button", { name: "Iniciar grabación" }));
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalled();
    expect(screen.getByText(/Escuchando/)).toBeInTheDocument();

    await decir("quiero el audi", false);
    expect(screen.getByText("quiero el audi")).toBeInTheDocument();
    await decir("quiero el auditorio");

    expect(await screen.findByText("El auditorio está libre.")).toBeInTheDocument();
    const cuerpo = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(cuerpo).toMatchObject({ message: "quiero el auditorio", type: "text" });
    expect(cuerpo.sessionId).toMatch(/^voice_/);
    expect(voz.speak).toHaveBeenCalled();
    expect(screen.getByText(/Reproduciendo respuesta/)).toBeInTheDocument();

    // al terminar de hablar vuelve a escuchar sola
    act(() => ultimaFrase.onend!());
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(2);
  });

  it("si el asistente falla lo dice en pantalla y en voz", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    render(<VoiceCallInterface />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar grabación" }));
    await decir("hola");
    expect((await screen.findAllByText(/error al comunicarme/)).length).toBeGreaterThan(0);
    expect(ultimaFrase.text).toMatch(/error al comunicarme/);
    act(() => ultimaFrase.onerror!());
  });

  it.each([
    ["no-speech", /No detecté ninguna voz/],
    ["network", /Verifica tu internet/],
    ["not-allowed", /permisos de micrófono/],
    ["aborted", /Error al reconocer voz/],
  ])("error de micrófono %s se explica", (codigo, texto) => {
    render(<VoiceCallInterface />);
    act(() => ReconocimientoFalso.ultimo.onerror!({ error: codigo }));
    expect(screen.getByText(texto)).toBeInTheDocument();
  });

  it("detener grabación y audio", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) }));
    render(<VoiceCallInterface />);
    fireEvent.click(screen.getByRole("button", { name: "Iniciar grabación" }));
    act(() => ReconocimientoFalso.ultimo.onend!()); // pausa larga: reinicia
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(2);
    fireEvent.click(screen.getByRole("button", { name: "Detener grabación" }));
    expect(ReconocimientoFalso.ultimo.stop).toHaveBeenCalled();
    act(() => ReconocimientoFalso.ultimo.onend!());
    expect(screen.getByText("Presiona el micrófono y habla claramente")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Iniciar grabación" }));
    await decir("hola");
    expect(await screen.findByText(/no pude procesar tu solicitud/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Detener audio" }));
    expect(screen.queryByText(/Reproduciendo respuesta/)).toBeNull();
  });

  it("si el micrófono no arranca avisa", () => {
    render(<VoiceCallInterface />);
    ReconocimientoFalso.ultimo.start.mockImplementation(() => {
      throw new Error("ocupado");
    });
    fireEvent.click(screen.getByRole("button", { name: "Iniciar grabación" }));
    expect(screen.getByText(/Error al iniciar el micrófono/)).toBeInTheDocument();
  });
});
