import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ReservasChatInterface from "@/components/reservas/ReservasChatInterface";

vi.mock("@/hooks/useHumanActivity", () => ({
  useHumanActivity: () => ({ mouseMovements: 20, keystrokes: 20, timeOnPage: 10000 }),
}));
const credentials = { reserva_id: "reservaA", receipt_token: "a".repeat(72) };
const imageUrl = "https://res.cloudinary.com/qtgzf0y4/image/upload/test.png";
const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
const selectImage = (container: HTMLElement) =>
  fireEvent.change(container.querySelector('input[type="file"]')!, {
    target: { files: [new File(["image"], "comprobante.png", { type: "image/png" })] },
  });
const send = () =>
  fireEvent.keyDown(screen.getByPlaceholderText(/Escriba su mensaje|Mensaje opcional/), {
    key: "Enter",
  });

describe("chat de reservas: contrato del comprobante", () => {
  beforeEach(() => {
    sessionStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal("fetch", vi.fn());
    vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:preview") }));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("envía ID y clave recibidos al adjuntar el comprobante", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(json({ reply: "Registrada", ...credentials }))
      .mockResolvedValueOnce(json({ secure_url: imageUrl }))
      .mockResolvedValueOnce(json({ reply: "Comprobante recibido" }));
    const { container } = render(<ReservasChatInterface />);
    fireEvent.change(screen.getByPlaceholderText("Escriba su mensaje…"), {
      target: { value: "Reserva para Ana" },
    });
    send();
    await screen.findByText("Registrada");
    selectImage(container);
    send();
    await screen.findByText("Comprobante recibido");
    expect(fetch).toHaveBeenCalledTimes(3);
    const payload = JSON.parse(vi.mocked(fetch).mock.calls[2][1]!.body as string);
    expect(payload).toMatchObject({ type: "image", imageUrl, ...credentials });
    expect(JSON.parse(sessionStorage.getItem("semta.web.reservation")!)).toEqual(credentials);
  });

  it("devuelve en el siguiente mensaje los datos ya dichos", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(json({ reply: "Faltan datos", datos: { nombre: "Ana" } }))
      .mockResolvedValueOnce(json({ reply: "Faltan fechas", datos: { nombre: "Ana" } }));
    render(<ReservasChatInterface />);
    const escribir = (value: string) => {
      fireEvent.change(screen.getByPlaceholderText("Escriba su mensaje…"), { target: { value } });
      send();
    };
    escribir("Soy Ana");
    await screen.findByText("Faltan datos");
    escribir("10 personas");
    await screen.findByText("Faltan fechas");
    const body = (i: number) => JSON.parse(vi.mocked(fetch).mock.calls[i][1]!.body as string);
    expect(body(0).datos_previos).toBeUndefined();
    expect(body(1).datos_previos).toEqual({ nombre: "Ana" });
    // Cada mensaje lleva su token de reCAPTCHA (el agente rechaza los que no lo traen).
    expect(body(0).recaptcha_token).toBe("token-recaptcha-prueba");
    expect(body(1).recaptcha_token).toBe("token-recaptcha-prueba");
  });

  it("si el agente no confirma que es una persona, lo explica en español", async () => {
    // El agente publicado responde en inglés: el visitante no debe ver eso.
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "reCAPTCHA verification failed" }), {
        status: 403,
      }),
    );
    render(<ReservasChatInterface />);
    expect(screen.getByText(/Protegido por reCAPTCHA/)).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Escriba su mensaje…"), {
      target: { value: "Hola" },
    });
    send();
    expect(
      await screen.findByText(/No pudimos confirmar que eres una persona/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/reCAPTCHA verification failed/)).toBeNull();
  });

  it("impide subir imágenes sin haber identificado una reserva", async () => {
    const { container } = render(<ReservasChatInterface />);
    selectImage(container);
    send();
    expect(await screen.findByText(/Primero haga su solicitud de reserva/)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("recupera la reserva al recargar la pestaña", async () => {
    sessionStorage.setItem("semta.web.reservation", JSON.stringify(credentials));
    // Al recargar, el chat también consulta el estado de la reserva guardada:
    // se responde según la URL, sin depender del orden de las llamadas.
    vi.mocked(fetch).mockImplementation(async (url) => {
      const destino = String(url);
      if (destino.includes("estado-reserva")) {
        return json({ estado: "verificacion_pendiente", final: false, mensaje: null });
      }
      if (destino.includes("chat-web")) return json({ reply: "Recibido" });
      return json({ secure_url: imageUrl });
    });
    const { container } = render(<ReservasChatInterface />);
    selectImage(container);
    send();
    await screen.findByText("Recibido");
    const envio = vi.mocked(fetch).mock.calls.find(([url]) => String(url).includes("chat-web"))!;
    expect(JSON.parse(envio[1]!.body as string)).toMatchObject(credentials);
  });

  it("evita solicitudes duplicadas mientras espera al servidor", async () => {
    let resolve!: (value: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((done) => {
        resolve = done;
      }),
    );
    render(<ReservasChatInterface />);
    fireEvent.change(screen.getByPlaceholderText("Escriba su mensaje…"), {
      target: { value: "Quiero reservar" },
    });
    send();
    send();
    // El envío espera el token de reCAPTCHA; el segundo Enter ya quedó bloqueado.
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    send();
    expect(fetch).toHaveBeenCalledTimes(1);
    resolve(json({ reply: "Indica tus datos" }));
    await waitFor(() => expect(screen.getByText("Indica tus datos")).toBeInTheDocument());
  });
});
