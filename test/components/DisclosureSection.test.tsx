import { afterEach, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DisclosureSection } from "@/components/ui/DisclosureSection";

afterEach(() => {
  window.history.replaceState(null, "", "/");
});
it("deja los detalles secundarios cerrados inicialmente", () => {
  render(
    <DisclosureSection id="consulta" title="Consultar por formulario">
      <input aria-label="Nombre" />
    </DisclosureSection>,
  );
  expect(screen.getByLabelText("Nombre").closest("details")).not.toHaveAttribute("open");
});
it("abre un enlace antiguo dirigido a la consulta sin perder su contenido", () => {
  window.history.replaceState(null, "", "/reservas#consulta");
  render(
    <DisclosureSection id="consulta" title="Consultar por formulario">
      <input aria-label="Nombre" defaultValue="Ana" />
    </DisclosureSection>,
  );
  expect(screen.getByLabelText("Nombre").closest("details")).toHaveAttribute("open");
  expect(screen.getByLabelText("Nombre")).toHaveValue("Ana");
});
it("abre la sección al navegar a su ancla desde la misma página", () => {
  render(
    <DisclosureSection id="agenda" title="Ver actividades">
      <p>Actividad anterior</p>
    </DisclosureSection>,
  );
  const details = screen.getByText("Actividad anterior").closest("details");
  expect(details).not.toHaveAttribute("open");
  window.history.replaceState(null, "", "/noticias#agenda");
  fireEvent(window, new HashChangeEvent("hashchange"));
  expect(details).toHaveAttribute("open");
});
