/**
 * test/components/GlobalBackground.test.tsx
 * Fondo global encapsulado: una sola configuración para todo el sitio.
 */

import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";

const config = vi.hoisted(() => ({
  enabled: true,
  image: "/fondo-global.webp",
  position: "center",
  overlayOpacity: 0.88,
  blur: 0,
}));

vi.mock("@/data/siteBackground", () => ({
  siteBackground: config,
}));

import GlobalBackground from "@/components/layout/GlobalBackground";

describe("GlobalBackground", () => {
  it("renderiza la capa decorativa con la imagen configurada", () => {
    const { container } = render(<GlobalBackground />);
    const layer = container.firstElementChild as HTMLElement;
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer.style.getPropertyValue("--site-bg-image")).toBe('url("/fondo-global.webp")');
  });

  it("no renderiza nada si el fondo global está desactivado", () => {
    config.enabled = false;
    const { container } = render(<GlobalBackground />);
    expect(container).toBeEmptyDOMElement();
    config.enabled = true;
  });
});
