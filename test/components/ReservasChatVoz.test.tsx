/**
 * Hablar con el asistente dentro del mismo chat de reservas.
 * El micrófono, la voz del navegador y el agente se simulan: no se envía nada real.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ReservasChatInterface from "@/components/reservas/ReservasChatInterface";
import { AVISO_MUCHAS_FRASES, AVISO_SALIO, FRASES_MAX } from "@/hooks/useConsultaVoz";

vi.mock("@/hooks/useHumanActivity", () => ({
  useHumanActivity: () => ({ mouseMovements: 0, keystrokes: 0, timeOnPage: 1000 }),
}));

class ReconocimientoFalso {
  static ultimo: ReconocimientoFalso;
  continuous = false;
  interimResults = false;
  lang = "";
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
const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
// Lo leído en voz alta (sin la lectura muda que desbloquea la voz en iPhone).
const lecturas = () =>
  voz.speak.mock.calls.map(([f]) => (f as { text: string }).text).filter((t) => t.trim());
const dicho = () => lecturas().join(" ");
const cuerpo = (n: number) => JSON.parse(vi.mocked(fetch).mock.calls[n]![1]!.body as string);
const microfono = () => screen.getByRole("button", { name: "Hablar con el asistente" });
const colgar = () => screen.getByRole("button", { name: "Terminar conversación por voz" });

const decir = (texto: string, final = true) =>
  act(async () => {
    ReconocimientoFalso.ultimo.onresult!({
      resultIndex: 0,
      results: [Object.assign([{ transcript: texto }], { isFinal: final })],
    });
  });

beforeEach(() => {
  sessionStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  voz.speak.mockReset();
  voz.cancel.mockReset();
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.stubGlobal("fetch", vi.fn());
  vi.stubGlobal("SpeechRecognition", ReconocimientoFalso);
  vi.stubGlobal("speechSynthesis", voz);
  vi.stubGlobal(
    "SpeechSynthesisUtterance",
    class {
      lang = "";
      onend?: () => void;
      onerror?: () => void;
      constructor(public text: string) {
        // eslint-disable-next-line @typescript-eslint/no-this-alias -- guardar la frase para la prueba
        ultimaFrase = this;
      }
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("chat de reservas: hablar en la misma conversación", () => {
  it("sin dictado en el navegador no muestra micrófono (solo escribir)", () => {
    vi.stubGlobal("SpeechRecognition", undefined);
    render(<ReservasChatInterface />);
    expect(screen.queryByRole("button", { name: "Hablar con el asistente" })).toBeNull();
    expect(screen.getByText(/también puede escribir\./)).toBeInTheDocument();
  });

  it("lo dicho aparece en el chat, va al agente con los datos previos y la respuesta se lee", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(
        json({
          reply: "👋 Recibí su solicitud. Para continuar necesito:\n• fecha de inicio",
          datos: { espacio: "Salón", nombre: "Ana" },
        }),
      )
      .mockResolvedValueOnce(json({ reply: "¿Para cuántas personas?" }));
    render(<ReservasChatInterface />);
    expect(screen.getByText(/tocar el micrófono para hablar/)).toBeInTheDocument();
    expect(
      screen.getByText("Escribe o habla para consultar y solicitar un espacio"),
    ).toBeInTheDocument();

    fireEvent.click(microfono());
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Escuchando… habla ahora/)).toBeInTheDocument();

    await decir("soy Ana y quiero el sal", false);
    expect(screen.getByText(/soy Ana y quiero el sal/)).toBeInTheDocument();
    await decir("soy Ana y quiero el salón");

    // el mismo chat: burbuja del cliente "por voz" y respuesta del asistente
    expect(await screen.findByText(/Para continuar necesito/)).toBeInTheDocument();
    expect(screen.getByText("soy Ana y quiero el salón")).toBeInTheDocument();
    expect(screen.getByText(/por voz/)).toBeInTheDocument();
    expect(cuerpo(0)).toMatchObject({
      message: "soy Ana y quiero el salón",
      type: "text",
      recaptcha_token: "token-recaptcha-prueba",
    });
    expect(cuerpo(0).datos_previos).toBeUndefined();
    // micrófono en pausa mientras piensa y habla: no se escucha a sí mismo
    expect(ReconocimientoFalso.ultimo.abort).toHaveBeenCalled();
    expect(screen.getByText(/Respondiendo/)).toBeInTheDocument();
    expect(dicho()).toBe("Recibí su solicitud. Para continuar necesito: fecha de inicio.");

    // al terminar de leer vuelve a escuchar, y la siguiente frase recuerda lo anterior
    act(() => ultimaFrase.onend!());
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(2);
    await decir("del cinco al siete de enero");
    await screen.findByText("¿Para cuántas personas?");
    expect(cuerpo(1).datos_previos).toEqual({ espacio: "Salón", nombre: "Ana" });
  });

  it("reserva registrada hablando: el QR queda en el chat, lo explica en voz y apaga el micrófono", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      json({
        reply: "Solicitud registrada\nEnvíe una foto clara del comprobante en este mismo chat.",
        reserva_id: "R-77",
        receipt_token: "t".repeat(72),
        qr_url: "https://pagos.test/qr.png",
        total_referencial: 300,
      }),
    );
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    await decir("soy Ana, salón por día del 5 al 7 de enero para 20 personas");

    expect(await screen.findByText(/Solicitud registrada/)).toBeInTheDocument();
    expect(screen.getByAltText("QR de pago SEMTA")).toHaveAttribute(
      "src",
      "https://pagos.test/qr.png",
    );
    expect(screen.getByPlaceholderText(/adjunte la foto del comprobante/)).toBeInTheDocument();
    expect(JSON.parse(sessionStorage.getItem("semta.web.reservation")!)).toEqual({
      reserva_id: "R-77",
      receipt_token: "t".repeat(72),
    });
    expect(dicho()).toMatch(/300 bolivianos/);
    expect(dicho()).toMatch(/código QR que aparece en el chat/);
    expect(lecturas().length).toBeGreaterThan(1); // lectura larga en partes

    act(() => ultimaFrase.onend!());
    // lo que sigue es pagar y adjuntar la foto: no vuelve a abrir el micrófono
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(1);
    expect(microfono()).toBeInTheDocument();
  });

  it("si el agente falla lo dice en el chat y en voz", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response("{}", { status: 500 }));
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    await decir("hola");
    expect(await screen.findByText(/El asistente tuvo un problema/)).toBeInTheDocument();
    expect(ultimaFrase.text).toMatch(/El asistente tuvo un problema/);
  });

  it("saltar la respuesta vuelve a escuchar; el botón rojo termina", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(json({ reply: "Hola, ¿en qué le ayudo?" }));
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    await decir("hola");
    await screen.findByText("Hola, ¿en qué le ayudo?");
    fireEvent.click(screen.getByRole("button", { name: "Saltar respuesta" }));
    expect(voz.cancel).toHaveBeenCalled();
    expect(screen.queryByText(/Respondiendo/)).toBeNull();
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(2);

    fireEvent.click(colgar());
    expect(ReconocimientoFalso.ultimo.stop).toHaveBeenCalled();
    expect(screen.queryByText(/Escuchando/)).toBeNull();
    expect(microfono()).toBeInTheDocument();
  });

  it.each([
    ["network", /Si usas Brave, abre esta página en Chrome o Edge/],
    ["not-allowed", /permiso para usar el micrófono/],
    ["service-not-allowed", /permiso para usar el micrófono/],
    ["audio-capture", /No encontré un micrófono/],
    ["otro", /No pude reconocer tu voz/],
  ])("error de micrófono %s se explica y apaga el micrófono", (codigo, texto) => {
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    act(() => ReconocimientoFalso.ultimo.onerror!({ error: codigo }));
    expect(screen.getByText(texto)).toBeInTheDocument();
    expect(microfono()).toBeInTheDocument();
  });

  it("la pausa propia no es error; un silencio sigue escuchando y dos seguidos apagan", () => {
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    act(() => ReconocimientoFalso.ultimo.onerror!({ error: "aborted" }));
    act(() => ReconocimientoFalso.ultimo.onerror!({ error: "no-speech" }));
    expect(screen.queryByText(/No te escuché/)).toBeNull();
    act(() => ReconocimientoFalso.ultimo.onend!());
    expect(ReconocimientoFalso.ultimo.start).toHaveBeenCalledTimes(2);
    act(() => ReconocimientoFalso.ultimo.onerror!({ error: "no-speech" }));
    expect(screen.getByText(/No te escuché por un rato/)).toBeInTheDocument();
    expect(microfono()).toBeInTheDocument();
  });

  it("mixto: empieza hablando, sigue escribiendo y vuelve a hablar sin perder lo dicho", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(json({ reply: "Faltan datos", datos: { nombre: "Ana" } }))
      .mockResolvedValueOnce(
        json({ reply: "Faltan fechas", datos: { nombre: "Ana", espacio: "Salón" } }),
      )
      .mockResolvedValueOnce(json({ reply: "¿Cuántas personas?" }));
    render(<ReservasChatInterface />);

    fireEvent.click(microfono());
    await decir("soy Ana");
    await screen.findByText("Faltan datos");
    act(() => ultimaFrase.onend!());
    const leidas = lecturas().length;

    // escribe en el mismo chat: lleva lo que dijo hablando
    const caja = screen.getByPlaceholderText("Escriba su mensaje…");
    fireEvent.change(caja, { target: { value: "quiero el salón" } });
    fireEvent.keyDown(caja, { key: "Enter" });
    await screen.findByText("Faltan fechas");
    expect(cuerpo(1)).toMatchObject({
      message: "quiero el salón",
      datos_previos: { nombre: "Ana" },
    });
    // la respuesta a lo escrito se ve, no se lee en voz alta
    expect(lecturas().length).toBe(leidas);

    // vuelve a hablar: lleva lo dicho y lo escrito
    await decir("del cinco al siete de enero");
    await screen.findByText("¿Cuántas personas?");
    expect(cuerpo(2).datos_previos).toEqual({ nombre: "Ana", espacio: "Salón" });
    // las tres partes quedan en la misma conversación
    expect(screen.getByText("soy Ana")).toBeInTheDocument();
    expect(screen.getByText("quiero el salón")).toBeInTheDocument();
    expect(screen.getByText("del cinco al siete de enero")).toBeInTheDocument();
  });

  it("mixto: empieza escribiendo y sigue hablando con los mismos datos", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(json({ reply: "Faltan datos", datos: { espacio: "Hospedaje" } }))
      .mockResolvedValueOnce(json({ reply: "Anotado" }));
    render(<ReservasChatInterface />);
    const caja = screen.getByPlaceholderText("Escriba su mensaje…");
    fireEvent.change(caja, { target: { value: "necesito hospedaje" } });
    fireEvent.keyDown(caja, { key: "Enter" });
    await screen.findByText("Faltan datos");

    fireEvent.click(microfono());
    await decir("somos diez personas");
    await screen.findByText("Anotado");
    expect(cuerpo(1)).toMatchObject({
      message: "somos diez personas",
      datos_previos: { espacio: "Hospedaje" },
    });
  });

  it("opciones + voz: elige con botones y dice el resto hablando; el agente recibe lo elegido", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(json({ reply: "¿Cuántas personas serán?" }));
    render(<ReservasChatInterface espacios={[{ nombre: "Sala de Reuniones" }]} />);
    fireEvent.click(screen.getByRole("button", { name: "Sala de Reuniones" }));
    fireEvent.click(screen.getByRole("button", { name: "Por día" }));

    fireEvent.click(microfono());
    await decir("del quince al diecisiete de febrero");
    await screen.findByText("¿Cuántas personas serán?");
    expect(cuerpo(0)).toMatchObject({
      message: "del quince al diecisiete de febrero",
      datos_previos: { espacio: "Sala de Reuniones", tipo_alquiler: "dia" },
    });
    expect(dicho()).toBe("¿Cuántas personas serán?");
  });

  it("voz encendida + confirmar con opciones: registra, muestra el QR y apaga el micrófono", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      json({
        reply: "Solicitud registrada",
        reserva_id: "R-9",
        receipt_token: "z".repeat(72),
        qr_url: "https://pagos.test/qr9.png",
      }),
    );
    render(<ReservasChatInterface espacios={[{ nombre: "Sala de Reuniones" }]} />);
    fireEvent.click(microfono());
    expect(colgar()).toBeInTheDocument();

    const tocar = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
    const poner = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    tocar("Sala de Reuniones");
    tocar("Por día");
    poner("Desde", "2099-02-15");
    poner("Hasta", "2099-02-17");
    tocar("Continuar");
    tocar("10");
    poner("Nombre completo", "Juan Pérez");
    tocar("Continuar");
    tocar("Confirmar reserva");

    await screen.findByText("Solicitud registrada");
    expect(cuerpo(0)).toMatchObject({
      message: "Confirmar reserva",
      datos_previos: {
        nombre: "Juan Pérez",
        espacio: "Sala de Reuniones",
        tipo_alquiler: "dia",
        fecha_inicio: "2099-02-15",
        fecha_fin: "2099-02-17",
        personas: 10,
      },
    });
    expect(screen.getByAltText("QR de pago SEMTA")).toHaveAttribute(
      "src",
      "https://pagos.test/qr9.png",
    );
    // lo elegido con botones no se lee en voz alta, y el micrófono se apaga para pagar
    expect(lecturas()).toEqual([]);
    expect(ReconocimientoFalso.ultimo.stop).toHaveBeenCalled();
    expect(microfono()).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/adjunte la foto del comprobante/)).toBeInTheDocument();
  });

  it("después de hablar puede volver a las opciones con el botón", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      json({ reply: "Faltan datos", datos: { nombre: "Ana" } }),
    );
    render(<ReservasChatInterface espacios={[{ nombre: "Sala de Reuniones" }]} />);
    fireEvent.click(microfono());
    await decir("hola, soy Ana");
    await screen.findByText("Faltan datos");
    // al hablar se ocultan las opciones; se pueden volver a abrir
    expect(screen.queryByRole("group", { name: "Reserva guiada" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Reservar con opciones" }));
    expect(screen.getByRole("group", { name: "Reserva guiada" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sala de Reuniones" })).toBeEnabled();
  });

  it("iPhone: al tocar el micrófono desbloquea la voz con una lectura muda, una sola vez", () => {
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    expect(voz.speak).toHaveBeenCalledTimes(1);
    const desbloqueo = voz.speak.mock.calls[0]![0] as { text: string; volume: number };
    expect(desbloqueo.text.trim()).toBe("");
    expect(desbloqueo.volume).toBe(0);
    fireEvent.click(colgar());
    fireEvent.click(microfono());
    expect(voz.speak).toHaveBeenCalledTimes(1);
  });

  it("reCAPTCHA: el ruido suelto no se envía (no gasta verificaciones)", async () => {
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    await decir("a");
    await decir("m.");
    expect(fetch).not.toHaveBeenCalled();
    expect(colgar()).toBeInTheDocument(); // sigue escuchando
  });

  it("reCAPTCHA: tras muchas frases seguidas apaga el micrófono y no envía más", async () => {
    vi.mocked(fetch).mockImplementation(async () => json({ reply: "Anotado" }));
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    for (let i = 1; i <= FRASES_MAX; i++) {
      await decir(`frase número ${i}`);
      await waitFor(() => expect(lecturas()).toHaveLength(i));
      act(() => ultimaFrase.onend!()); // termina de leer y vuelve a escuchar
    }
    await decir("una frase más");
    expect(fetch).toHaveBeenCalledTimes(FRASES_MAX);
    expect(screen.getByText(AVISO_MUCHAS_FRASES)).toBeInTheDocument();
    expect(microfono()).toBeInTheDocument();
    // al tocarlo de nuevo, vuelve a contar desde cero
    fireEvent.click(microfono());
    await decir("sigo aquí");
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(FRASES_MAX + 1));
  });

  it("reCAPTCHA: si sale de la página (otra pestaña) apaga el micrófono", () => {
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    try {
      act(() => {
        document.dispatchEvent(new Event("visibilitychange"));
      });
    } finally {
      delete (document as { hidden?: boolean }).hidden;
    }
    expect(screen.getByText(AVISO_SALIO)).toBeInTheDocument();
    expect(ReconocimientoFalso.ultimo.abort).toHaveBeenCalled();
    expect(microfono()).toBeInTheDocument();
  });

  it("en Brave avisa al tocar el micrófono", () => {
    vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { brave: {} }));
    render(<ReservasChatInterface />);
    fireEvent.click(microfono());
    expect(screen.getByText(/Estás en Brave/)).toBeInTheDocument();
  });
});
