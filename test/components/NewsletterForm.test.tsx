import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import NewsletterForm from "@/components/layout/NewsletterForm";
import { subscribeToNewsletter } from "@/app/actions/newsletterActions";

vi.mock("@/app/actions/newsletterActions", () => ({ subscribeToNewsletter: vi.fn() }));
beforeEach(() => {
  vi.mocked(subscribeToNewsletter).mockReset();
});

it("conserva el correo y permite reintentar cuando no se pudo guardar", async () => {
  vi.mocked(subscribeToNewsletter).mockResolvedValueOnce({
    success: false,
    error: "Servicio no disponible",
  });
  render(<NewsletterForm />);
  const input = screen.getByRole("textbox", { name: "Correo electrónico para el boletín" });
  fireEvent.change(input, { target: { value: "qa@example.test" } });
  fireEvent.submit(input.closest("form")!);
  expect(await screen.findByRole("alert")).toHaveTextContent("Servicio no disponible");
  expect(input).toHaveValue("qa@example.test");
  expect(screen.getByRole("button", { name: "Suscribirse" })).toBeEnabled();
});

it("recupera el formulario ante un rechazo de red sin mostrar éxito", async () => {
  vi.mocked(subscribeToNewsletter).mockRejectedValueOnce(new Error("Red interrumpida"));
  render(<NewsletterForm />);
  const input = screen.getByRole("textbox", { name: "Correo electrónico para el boletín" });
  fireEvent.change(input, { target: { value: "qa@example.test" } });
  fireEvent.submit(input.closest("form")!);
  await waitFor(() => expect(screen.getByRole("button", { name: "Suscribirse" })).toBeEnabled());
  expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo completar");
  expect(input).toHaveValue("qa@example.test");
});
