/**
 * Pago de reserva (subir comprobante) y reserva guiada por opciones.
 * El agente, Cloudinary y Firestore se simulan: nada sale a producción.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import SubirComprobanteForm from "@/components/reservas/SubirComprobanteForm";
import { GuiaReserva, resumenReserva } from "@/components/reservas/GuiaReserva";
import { SUBIDA_RECHAZADA, SUBIDA_SIN_INTERNET } from "@/lib/services/imageUploadService";

const ID = "abcdef1234567890";
const json = (ok: boolean, cuerpo: unknown, status = ok ? 200 : 500) =>
  Promise.resolve({ ok, status, json: async () => cuerpo });

function simularServicios({
  estado = "esperando_comprobante",
  qr = "https://res.cloudinary.com/qtgzf0y4/qr.png" as string | null,
  subida = true,
  registro = true as boolean | { error: string },
} = {}) {
  const fetchMock = vi.fn((url: string, _init?: RequestInit) => {
    if (url.endsWith("/obtener-reserva"))
      return json(true, {
        reserva: {
          nombre: "Ana Quispe",
          espacio: "auditorio",
          fecha_inicio: "2027-01-10",
          fecha_fin: "2027-01-11",
          personas: 20,
          total_referencial: 500,
          estado,
        },
      });
    if (url.endsWith("/obtener-qr-pago")) return json(true, { url: qr });
    if (url.includes("api.cloudinary.com"))
      return json(subida, { secure_url: "https://res.cloudinary.com/qtgzf0y4/pago.jpg" });
    if (url.endsWith("/registrar-comprobante"))
      return registro === true ? json(true, { ok: true }) : json(false, registro);
    return json(false, {});
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const elegirFoto = (archivo: File) => {
  const input = document.querySelector('input[type="file"]') as HTMLInputElement;
  fireEvent.change(input, { target: { files: [archivo] } });
};
const foto = () => new File(["png"], "pago.png", { type: "image/png" });

describe("SubirComprobanteForm (/reservas/pagar/[id])", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("muestra el resumen de la reserva, el monto y el QR de pago", async () => {
    simularServicios();
    render(<SubirComprobanteForm reservaId={ID} />);
    expect(screen.getByText(/Cargando información/)).toBeInTheDocument();
    expect(await screen.findByText("Ana Quispe")).toBeInTheDocument();
    expect(screen.getByText("Bs. 500.00")).toBeInTheDocument();
    expect(screen.getByText("ID: ABCDEF12")).toBeInTheDocument();
    expect(screen.getByAltText("QR de pago SEMTA")).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/qtgzf0y4/qr.png",
    );
    expect(screen.getByRole("button", { name: /Enviar comprobante/ })).toBeDisabled();
  });

  it("sin QR configurado explica qué hacer", async () => {
    simularServicios({ qr: null });
    render(<SubirComprobanteForm reservaId={ID} />);
    expect(await screen.findByText(/QR de pago está siendo generado/)).toBeInTheDocument();
  });

  it.each([
    ["aprobada", /ya fue aprobada/],
    ["rechazada", /fue rechazada/],
    ["verificacion_pendiente", /ya fue procesada/],
  ])("una reserva %s no acepta comprobantes", async (estado, mensaje) => {
    simularServicios({ estado });
    render(<SubirComprobanteForm reservaId={ID} />);
    expect(await screen.findByText(mensaje)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Enviar comprobante/ })).toBeNull();
  });

  it("si no hay conexión muestra un error claro", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<SubirComprobanteForm reservaId={ID} />);
    expect(await screen.findByText(/No se pudo cargar la información/)).toBeInTheDocument();
  });

  it("rechaza archivos que no son imagen o pesan más de 10 MB", async () => {
    simularServicios();
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(new File(["%PDF"], "pago.pdf", { type: "application/pdf" }));
    expect(screen.getByText(/Solo se aceptan imágenes/)).toBeInTheDocument();
    const grande = foto();
    Object.defineProperty(grande, "size", { value: 11 * 1024 * 1024 });
    elegirFoto(grande);
    expect(screen.getByText(/no debe superar 10 MB/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Enviar comprobante/ })).toBeDisabled();
  });

  it("sube la foto a Cloudinary, la registra en SEMTA y confirma", async () => {
    const fetchMock = simularServicios();
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(foto());
    expect(await screen.findByAltText("Vista previa")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Enviar comprobante/ }));
    expect(await screen.findByText("¡Comprobante enviado!")).toBeInTheDocument();

    const registro = fetchMock.mock.calls.find(([u]) =>
      String(u).endsWith("/registrar-comprobante"),
    );
    expect(JSON.parse((registro![1] as RequestInit).body as string)).toEqual({
      id: ID,
      comprobante_url: "https://res.cloudinary.com/qtgzf0y4/pago.jpg",
    });
  });

  it("puede quitar la foto elegida antes de enviar", async () => {
    simularServicios();
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(foto());
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar imagen" }));
    expect(screen.queryByAltText("Vista previa")).toBeNull();
    expect(screen.getByRole("button", { name: /Enviar comprobante/ })).toBeDisabled();
  });

  it("si Cloudinary falla no registra nada y avisa", async () => {
    const fetchMock = simularServicios({ subida: false });
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(foto());
    await screen.findByAltText("Vista previa");
    fireEvent.click(screen.getByRole("button", { name: /Enviar comprobante/ }));
    expect(await screen.findByText(SUBIDA_RECHAZADA)).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([u]) => String(u).endsWith("/registrar-comprobante"))).toBe(
      false,
    );
  });

  it("sin internet al enviar lo dice en español, no 'Failed to fetch'", async () => {
    const fetchMock = simularServicios();
    const normal = fetchMock.getMockImplementation()!;
    fetchMock.mockImplementation((url: string, init?: RequestInit) =>
      url.includes("api.cloudinary.com")
        ? Promise.reject(new TypeError("Failed to fetch"))
        : normal(url, init),
    );
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(foto());
    await screen.findByAltText("Vista previa");
    fireEvent.click(screen.getByRole("button", { name: /Enviar comprobante/ }));
    expect(await screen.findByText(SUBIDA_SIN_INTERNET)).toBeInTheDocument();
    expect(screen.queryByText(/Failed to fetch/)).toBeNull();
  });

  it("si SEMTA rechaza el registro muestra el motivo", async () => {
    simularServicios({ registro: { error: "Esta reserva ya no admite comprobantes" } });
    render(<SubirComprobanteForm reservaId={ID} />);
    await screen.findByText("Ana Quispe");
    elegirFoto(foto());
    await screen.findByAltText("Vista previa");
    fireEvent.click(screen.getByRole("button", { name: /Enviar comprobante/ }));
    expect(await screen.findByText("Esta reserva ya no admite comprobantes")).toBeInTheDocument();
    expect(screen.queryByText("¡Comprobante enviado!")).toBeNull();
  });
});

describe("GuiaReserva (reserva por opciones)", () => {
  const espacios = [{ nombre: "Auditorio" }, { nombre: "Hospedaje" }];
  let onConfirmar: ReturnType<typeof vi.fn<(datos: unknown) => void>>;
  let onAvance: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    onConfirmar = vi.fn();
    onAvance = vi.fn();
  });

  const montar = (ocupado = false) =>
    render(
      <GuiaReserva
        espacios={espacios}
        ocupado={ocupado}
        onConfirmar={onConfirmar}
        onAvance={onAvance}
      />,
    );
  const clic = (nombre: string | RegExp) =>
    act(() => {
      fireEvent.click(screen.getByRole("button", { name: nombre }));
    });

  it("recorre todos los pasos y envía los datos completos", () => {
    montar();
    expect(screen.getByText("¿Qué espacio necesita?")).toBeInTheDocument();
    clic("Auditorio");
    expect(onAvance).toHaveBeenCalled();
    clic("Por mes");

    const [desde, hasta] = screen.getAllByDisplayValue("") as HTMLInputElement[];
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    fireEvent.change(desde!, { target: { value: "2099-03-01" } });
    fireEvent.change(hasta!, { target: { value: "2099-02-01" } });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled(); // fin antes de inicio
    fireEvent.change(hasta!, { target: { value: "2099-03-05" } });
    clic("Continuar");

    clic("20");
    fireEvent.change(screen.getByLabelText("Nombre completo"), {
      target: { value: "  Ana Quispe  " },
    });
    clic("Continuar");

    expect(screen.getByText("Revise su solicitud")).toBeInTheDocument();
    expect(screen.getByText(/Fechas: 01\/03\/2099 al 05\/03\/2099/)).toBeInTheDocument();
    clic("Confirmar reserva");
    expect(onConfirmar).toHaveBeenCalledWith({
      espacio: "Auditorio",
      tipo_alquiler: "mes",
      fecha_inicio: "2099-03-01",
      fecha_fin: "2099-03-05",
      personas: 20,
      nombre: "Ana Quispe",
    });
  });

  it("no acepta fechas pasadas", () => {
    montar();
    clic("Hospedaje");
    clic("Por día");
    const [desde, hasta] = screen.getAllByDisplayValue("") as HTMLInputElement[];
    fireEvent.change(desde!, { target: { value: "2000-01-01" } });
    fireEvent.change(hasta!, { target: { value: "2000-01-02" } });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
  });

  it("otra cantidad de personas: solo enteros entre 1 y 10000", () => {
    montar();
    clic("Auditorio");
    clic("Por día");
    const [desde, hasta] = screen.getAllByDisplayValue("") as HTMLInputElement[];
    fireEvent.change(desde!, { target: { value: "2099-01-01" } });
    fireEvent.change(hasta!, { target: { value: "2099-01-01" } });
    clic("Continuar");
    clic("Otra cantidad");
    const campo = screen.getByLabelText("Cantidad de personas");
    for (const malo of ["0", "2.5", "20000"]) {
      fireEvent.change(campo, { target: { value: malo } });
      expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    }
    fireEvent.change(campo, { target: { value: "45" } });
    clic("Continuar");
    expect(screen.getByText("Escriba su nombre completo")).toBeInTheDocument();
  });

  it("el nombre vacío no avanza y 'Atrás' vuelve un paso", () => {
    montar();
    clic("Auditorio");
    clic("Atrás");
    expect(screen.getByText("¿Qué espacio necesita?")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Atrás" })).toBeNull();
  });

  it("mientras se envía no se puede confirmar ni retroceder", () => {
    const { rerender } = montar();
    clic("Auditorio");
    clic("Por día");
    const [desde, hasta] = screen.getAllByDisplayValue("") as HTMLInputElement[];
    fireEvent.change(desde!, { target: { value: "2099-01-01" } });
    fireEvent.change(hasta!, { target: { value: "2099-01-02" } });
    clic("Continuar");
    clic("5");
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "   " } });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeDisabled();
    fireEvent.change(screen.getByLabelText("Nombre completo"), { target: { value: "Luis" } });
    clic("Continuar");
    rerender(
      <GuiaReserva espacios={espacios} ocupado onConfirmar={onConfirmar} onAvance={onAvance} />,
    );
    expect(screen.getByRole("button", { name: "Confirmar reserva" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cambiar" })).toBeDisabled();
  });

  it("el resumen describe la solicitud en palabras simples", () => {
    expect(
      resumenReserva({
        nombre: "Ana",
        espacio: "Sala",
        tipo_alquiler: "dia",
        fecha_inicio: "2027-01-02",
        fecha_fin: "2027-01-03",
        personas: 3,
      }),
    ).toBe(
      "Espacio: Sala\nAlquiler: por día\nFechas: 02/01/2027 al 03/01/2027\nPersonas: 3\nNombre: Ana",
    );
  });
});
