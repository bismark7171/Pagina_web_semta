import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { AppIcon } from "@/components/ui/AppIcon";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

describe("Registro global de iconos", () => {
  it("mantiene compatible el componente existente", () => {
    expect(MaterialIcon).toBe(AppIcon);
  });
  it("mantiene el nombre accesible del botón sin anunciar decoración", () => {
    render(
      <button aria-label="Cerrar">
        <AppIcon name="close" />
      </button>,
    );
    const button = screen.getByRole("button", { name: "Cerrar" });
    expect(button.querySelector("svg")).toBeTruthy();
    expect(button.querySelector("span")).toHaveAttribute("aria-hidden", "true");
  });
  it.each(["facebook", "instagram", "x", "tiktok", "youtube", "linkedin"])(
    "renderiza la marca %s",
    (name) => {
      const { container } = render(<AppIcon name={name} />);
      expect(container.querySelector("svg")).toBeTruthy();
      expect(container.querySelector(".lucide-circle-help")).toBeNull();
    },
  );
  it.each(["icono_desconocido", "__proto__", "constructor"])(
    "tolera nombres externos: %s",
    (name) => {
      const { container } = render(<AppIcon name={name} />);
      expect(container.querySelector(".lucide-circle-help")).toBeTruthy();
      expect(container.textContent).toBe("");
    },
  );
});
