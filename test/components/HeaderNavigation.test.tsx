import { expect, it } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Header from "@/components/layout/Header";

it("abre el menú móvil real y lo cierra con Escape", async () => {
  render(<Header />);
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "Abrir menú" }));
  expect(screen.getByRole("dialog")).toBeInTheDocument();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(screen.getByRole("button", { name: "Abrir menú" })).toHaveFocus();
});

it("permite entrar y salir de un submenú de escritorio con teclado", async () => {
  render(<Header />);
  const nav = screen.getByRole("navigation", { name: "Principal" });
  const parent = within(nav).getByRole("link", { name: "Formación" });
  parent.focus();
  fireEvent.keyDown(parent, { key: "ArrowDown" });
  const child = within(nav).getByRole("link", { name: "Cursos y Certificaciones" });
  await waitFor(() => expect(child).toHaveFocus());
  expect(parent).toHaveAttribute("aria-expanded", "true");
  fireEvent.keyDown(child, { key: "Escape" });
  expect(parent).toHaveAttribute("aria-expanded", "false");
  expect(parent).toHaveFocus();
});
