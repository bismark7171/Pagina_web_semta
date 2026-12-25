import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import ReservasChatInterface from "@/components/reservas/ReservasChatInterface";

vi.mock("@/hooks/useHumanActivity", () => ({
  useHumanActivity: () => ({ mouseMovements: 20, keystrokes: 20, timeOnPage: 10000 }),
}));
const json = (data: unknown) => new Response(JSON.stringify(data), { status: 200 });
const tocar = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const escribir = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

function completar() {
  tocar("Sala de Reuniones");
  tocar("Por día");
  escribir("Desde", "2099-02-15");
  escribir("Hasta", "2099-02-17");
  tocar("Continuar");
  tocar("10");
  escribir("Nombre completo", "Juan Pérez");
  tocar("Continuar");
}

describe("chat de reservas: botones", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const espacios = [{ nombre: "Sala de Reuniones" }, { nombre: "Auditorio" }];

  it("envía los datos elegidos y oculta las opciones al registrar", async () => {
    vi.mocked(fetch).mockResolvedValue(
      json({ reply: "Solicitud registrada", reserva_id: "r1", receipt_token: "a".repeat(72) }),
    );
    render(<ReservasChatInterface espacios={espacios} />);
    completar();
    expect(fetch).not.toHaveBeenCalled();
    tocar("Confirmar reserva");
    await screen.findByText("Solicitud registrada");
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string);
    expect(body.message).toBe("Confirmar reserva");
    expect(body.datos_previos).toEqual({
      nombre: "Juan Pérez",
      espacio: "Sala de Reuniones",
      tipo_alquiler: "dia",
      fecha_inicio: "2099-02-15",
      fecha_fin: "2099-02-17",
      personas: 10,
    });
    expect(screen.queryByRole("group", { name: "Reserva guiada" })).toBeNull();
  });

  it("lo elegido con opciones no se pierde si después escribe", async () => {
    vi.mocked(fetch).mockResolvedValue(
      json({ reply: "¿Qué fechas?", datos: { espacio: "Auditorio" } }),
    );
    render(<ReservasChatInterface espacios={espacios} />);
    tocar("Auditorio");
    tocar("Por mes");
    const caja = screen.getByPlaceholderText("Escriba su mensaje…");
    fireEvent.change(caja, { target: { value: "es para un taller" } });
    fireEvent.keyDown(caja, { key: "Enter" });
    await screen.findByText("¿Qué fechas?");
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string);
    expect(body.message).toBe("es para un taller");
    expect(body.datos_previos).toEqual({ espacio: "Auditorio", tipo_alquiler: "mes" });
  });

  it("sin usar las opciones no inventa datos previos", async () => {
    vi.mocked(fetch).mockResolvedValue(json({ reply: "Hola" }));
    render(<ReservasChatInterface espacios={espacios} />);
    const caja = screen.getByPlaceholderText("Escriba su mensaje…");
    fireEvent.change(caja, { target: { value: "hola" } });
    fireEvent.keyDown(caja, { key: "Enter" });
    await screen.findByText("Hola");
    const body = JSON.parse(vi.mocked(fetch).mock.calls[0][1]!.body as string);
    expect(body.datos_previos).toBeUndefined();
  });

  it("permite corregir, reintentar si falla y no acepta fechas pasadas", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("Sin conexión"));
    render(<ReservasChatInterface espacios={espacios} />);
    tocar("Auditorio");
    tocar("Por mes");
    escribir("Desde", "2000-01-01");
    escribir("Hasta", "2000-01-02");
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    tocar("Atrás");
    tocar("Atrás");
    completar();
    tocar("Confirmar reserva");
    await screen.findByText("Sin conexión");
    expect(screen.getByRole("button", { name: "Confirmar reserva" })).toBeEnabled();
    tocar("Cambiar");
    expect(screen.getByLabelText("Nombre completo")).toHaveValue("Juan Pérez");
  });
});
