/**
 * test/components/Layout.test.tsx
 * Smoke tests de los componentes de layout:
 * Header, MobileDrawer, Footer, FloatingChat.
 */

import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Header from "@/components/layout/Header";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import Footer from "@/components/layout/Footer";
import FloatingChat from "@/components/layout/FloatingChat";
import { BackToTop } from "@/components/layout/BackToTop";
import { headerCta } from "@/data/menuItems";

vi.mock("@/lib/firebase", () => ({
  adminGetConfigSitio: vi.fn().mockResolvedValue({ contacto: null, redes: null }),
  getConfigSitio: vi.fn().mockResolvedValue({ contacto: null, redes: null }),
}));

describe("Header", () => {
  it("renderiza sin errores", () => {
    const { container } = render(<Header />);
    expect(container).toBeTruthy();
  });

  it("muestra la navegación principal", () => {
    render(<Header />);
    expect(screen.getByLabelText("Principal")).toBeInTheDocument();
  });

  it("muestra el botón de abrir menú en móvil", () => {
    render(<Header />);
    expect(screen.getByLabelText("Abrir menú")).toBeInTheDocument();
  });

  it("el CTA del header mantiene el enlace de headerCta", () => {
    render(<Header />);
    const ctaLinks = screen.getAllByText(headerCta.label);
    expect(ctaLinks.length).toBeGreaterThan(0);
    expect(ctaLinks[0].closest("a")).toHaveAttribute("href", headerCta.href);
  });
});

describe("MobileDrawer", () => {
  it("cerrado no muestra la navegación móvil", () => {
    render(<MobileDrawer open={false} onClose={vi.fn()} />);
    expect(screen.queryByLabelText("Principal móvil")).toBeNull();
  });

  it("abierto muestra la navegación móvil", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByLabelText("Principal móvil")).toBeTruthy();
  });

  it("abierto muestra el botón de cerrar", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByLabelText("Cerrar menú").length).toBeGreaterThan(0);
  });

  it("abierto mantiene el CTA", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByText(headerCta.label).length).toBeGreaterThan(0);
  });

  it("llama onClose al presionar cerrar", () => {
    const onClose = vi.fn();
    render(<MobileDrawer open={true} onClose={onClose} />);
    fireEvent.click(screen.getAllByLabelText("Cerrar menú")[0]);
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Footer", () => {
  it("renderiza sin errores", async () => {
    const { container } = render(await Footer());
    expect(container).toBeTruthy();
  });

  it("muestra el logo SEMTA", async () => {
    render(await Footer());
    expect(screen.getByAltText("Logo SEMTA")).toBeInTheDocument();
    expect(screen.getByText(/SEMTA - Servicios Múltiples/i)).toBeInTheDocument();
  });

  it("muestra el subheading", async () => {
    render(await Footer());
    expect(screen.getByText(/fortaleciendo la resiliencia agroecológica/)).toBeInTheDocument();
  });

  it("tiene enlace a privacidad", async () => {
    render(await Footer());
    const link = screen.getAllByRole("link").find((l) => l.getAttribute("href") === "/privacidad");
    expect(link).toBeTruthy();
  });

  it("tiene enlace a transparencia", async () => {
    render(await Footer());
    const link = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/transparencia");
    expect(link).toBeTruthy();
  });
});

describe("FloatingChat", () => {
  it("renderiza sin errores", () => {
    const { container } = render(<FloatingChat numero="59179199735" />);
    expect(container).toBeTruthy();
  });

  it("muestra el botón flotante", () => {
    render(<FloatingChat numero="59179199735" />);
    expect(screen.getByLabelText("Atención directa por WhatsApp")).toBeInTheDocument();
  });

  it("abre el panel al hacer click", () => {
    render(<FloatingChat numero="59179199735" />);
    const btn = screen.getByLabelText("Atención directa por WhatsApp");
    fireEvent.click(btn);
    expect(screen.getByText("Atención SEMTA")).toBeInTheDocument();
    expect(screen.getByText("Chatear por WhatsApp")).toBeInTheDocument();
  });

  it("el enlace de WhatsApp usa el número configurado en SEMTA", () => {
    render(<FloatingChat numero="59179199735" />);
    fireEvent.click(screen.getByLabelText("Atención directa por WhatsApp"));
    const enlace = screen.getByText("Chatear por WhatsApp").closest("a");
    expect(enlace?.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/59179199735\?text=/);
  });

  it("cierra el panel con el botón de cerrar", async () => {
    render(<FloatingChat numero="59179199735" />);
    fireEvent.click(screen.getByLabelText("Atención directa por WhatsApp"));
    const btn = screen.getByLabelText("Cerrar chat");
    fireEvent.click(btn);
    // El panel desaparece tras cerrar.
    await waitFor(() => {
      expect(screen.queryByText("Atención SEMTA")).not.toBeInTheDocument();
    });
  });
});

describe("BackToTop", () => {
  it("no aparece sin scroll", () => {
    render(<BackToTop />);
    expect(screen.queryByLabelText("Volver al inicio de la página")).not.toBeInTheDocument();
  });

  it("aparece al hacer scroll", () => {
    Object.defineProperty(window, "scrollY", { value: 500, configurable: true });
    render(<BackToTop />);
    fireEvent.scroll(window);
    expect(screen.getByLabelText("Volver al inicio de la página")).toBeInTheDocument();
  });
});
