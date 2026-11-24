import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import VerificarCertificado from "@/components/verificar/VerificarCertificado";

const verifierUrl = "https://semta-f5c29.web.app/verificar";

describe("verificación pública: SEMTA central es la autoridad", () => {
  it("envía el código por GET a la misma ruta pública usada por los QR", () => {
    const { container } = render(<VerificarCertificado />);
    const form = container.querySelector("form")!;
    expect(form).toHaveAttribute("action", verifierUrl);
    expect(form).toHaveAttribute("method", "get");
    expect(screen.getByLabelText("Código del certificado")).toHaveAttribute("name", "codigo");
  });

  it("impide enviar un código vacío", () => {
    render(<VerificarCertificado />);
    expect(screen.getByRole("button", { name: "Verificar" })).toBeDisabled();
    expect(screen.getByLabelText("Código del certificado")).toBeRequired();
  });

  it("normaliza el código pegado sin cambiar el destino público", () => {
    const { container } = render(<VerificarCertificado />);
    fireEvent.change(screen.getByLabelText("Código del certificado"), {
      target: { value: "  semta-test-0001  " },
    });
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("codigo")).toBe("SEMTA-TEST-0001");
    expect(screen.getByRole("button", { name: "Verificar" })).toBeEnabled();
  });

  it("no declara válido un código inventado aunque tenga el prefijo SEMTA", () => {
    render(<VerificarCertificado />);
    fireEvent.change(screen.getByLabelText("Código del certificado"), {
      target: { value: "SEMTA-INVENTADO-9999" },
    });
    expect(screen.queryByText(/Certificado válido/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Documento autenticado/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Descargar Credencial/i })).not.toBeInTheDocument();
  });

  it("no sustituye la consulta real con reglas de prefijo o longitud", () => {
    const { container } = render(<VerificarCertificado />);
    fireEvent.change(screen.getByLabelText("Código del certificado"), {
      target: { value: "otro-codigo" },
    });
    expect(new FormData(container.querySelector("form")!).get("codigo")).toBe("OTRO-CODIGO");
    expect(screen.getByRole("button", { name: "Verificar" })).toBeEnabled();
    expect(screen.queryByText(/Código no encontrado/i)).not.toBeInTheDocument();
  });

  it("permite abrir el verificador sin autenticación", () => {
    render(<VerificarCertificado />);
    expect(screen.getByRole("link", { name: "verificador oficial de SEMTA" })).toHaveAttribute(
      "href",
      verifierUrl,
    );
    expect(screen.getByText(/No necesitas iniciar sesión/)).toBeInTheDocument();
  });

  it("un campo de espacios sigue sin poder enviarse", () => {
    render(<VerificarCertificado />);
    fireEvent.change(screen.getByLabelText("Código del certificado"), { target: { value: "   " } });
    expect(screen.getByRole("button", { name: "Verificar" })).toBeDisabled();
  });
});
