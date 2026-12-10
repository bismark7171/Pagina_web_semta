import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Header from "@/components/layout/Header";
import { NAV_DROPDOWN_CLOSE_DELAY_MS } from "@/components/layout/NavDropdown";
import { menuItems, headerLogin } from "@/data/menuItems";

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

describe("submenús de escritorio (todos los ítems con hijos)", () => {
  afterEach(() => vi.useRealTimers());

  const conHijos = menuItems.filter((item) => item.children && item.children.length > 0);

  it("hay menús desplegables que probar", () => {
    expect(conHijos.length).toBeGreaterThan(0);
  });

  it.each(conHijos.map((item) => [item.label, item] as const))(
    "%s: el mouse puede bajar al menú sin que se cierre",
    (label, item) => {
      vi.useFakeTimers();
      render(<Header />);
      const nav = screen.getByRole("navigation", { name: "Principal" });
      const parent = within(nav).getByRole("link", { name: label });
      const group = parent.parentElement as HTMLElement;

      fireEvent.mouseEnter(group);
      expect(parent).toHaveAttribute("aria-expanded", "true");

      const first = within(nav).getByRole("link", { name: item.children![0].label });
      const submenu = first.closest("[data-submenu]") as HTMLElement;
      // Un margen superior deja una franja sin elemento: al cruzarla se cerraba.
      expect(submenu.className).not.toMatch(/(^|\s)m[ty]?-\d/);
      expect(submenu.className).toMatch(/pt-\d/);

      // El mouse sale del botón (cruza el espacio hacia el menú)...
      fireEvent.mouseLeave(group);
      act(() => {
        vi.advanceTimersByTime(NAV_DROPDOWN_CLOSE_DELAY_MS - 20);
      });
      // ...y entra al menú antes de que venza el tiempo de gracia: sigue abierto.
      fireEvent.mouseEnter(group);
      act(() => {
        vi.advanceTimersByTime(NAV_DROPDOWN_CLOSE_DELAY_MS * 3);
      });
      expect(parent).toHaveAttribute("aria-expanded", "true");
    },
  );

  it.each(conHijos.map((item) => [item.label] as const))(
    "%s: se cierra al sacar el mouse pasado el tiempo de gracia",
    (label) => {
      vi.useFakeTimers();
      render(<Header />);
      const nav = screen.getByRole("navigation", { name: "Principal" });
      const parent = within(nav).getByRole("link", { name: label });
      const group = parent.parentElement as HTMLElement;

      fireEvent.mouseEnter(group);
      fireEvent.mouseLeave(group);
      act(() => {
        vi.advanceTimersByTime(NAV_DROPDOWN_CLOSE_DELAY_MS + 20);
      });
      expect(parent).toHaveAttribute("aria-expanded", "false");
    },
  );

  it("solo hay un menú abierto a la vez", () => {
    render(<Header />);
    const nav = screen.getByRole("navigation", { name: "Principal" });
    const [a, b] = conHijos;
    const linkA = within(nav).getByRole("link", { name: a.label });
    const linkB = within(nav).getByRole("link", { name: b.label });
    fireEvent.mouseEnter(linkA.parentElement as HTMLElement);
    fireEvent.mouseEnter(linkB.parentElement as HTMLElement);
    expect(linkB).toHaveAttribute("aria-expanded", "true");
    expect(linkA).toHaveAttribute("aria-expanded", "false");
  });
});

describe("acceso al sistema central", () => {
  it("la barra tiene un botón Ingresar que apunta al login del sistema", () => {
    render(<Header />);
    const login = screen.getByRole("link", { name: headerLogin.label });
    expect(login).toHaveAttribute("href", headerLogin.href);
    expect(login).toHaveAttribute("target", "_blank");
    expect(login).toHaveAttribute("rel", expect.stringContaining("noopener"));
    expect(headerLogin.href).toMatch(/^https:\/\/.+\/login$/);
  });
});
