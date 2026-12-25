"use client";
import { ControlButton } from "@/components/ui/ControlButton";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Logo } from "@/components/ui/Logo";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/components/layout/ThemeProvider";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import { NavDropdown } from "@/components/layout/NavDropdown";
import { menuItems, headerLogin } from "@/data/menuItems";
import { cn } from "@/lib/utils";

export default function Header() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const { theme, toggleTheme } = useTheme();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isMatch = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Cerrar al cambiar de ruta
  useEffect(() => {
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [pathname]);

  // Manejo de scroll suave para enlaces con ancla (/#...)
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/#")) {
      if (pathname === "/") {
        e.preventDefault();
        const targetId = href.replace("/#", "");
        const elem = document.getElementById(targetId);
        if (elem) {
          elem.scrollIntoView({ behavior: "smooth" });
          window.history.pushState(null, "", href);
        }
      }
    }
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  };

  // Escuchar si se cargó la página con hash o cambio de hash
  useEffect(() => {
    if (typeof window !== "undefined" && window.location.hash) {
      const targetId = window.location.hash.replace("#", "");
      const elem = document.getElementById(targetId);
      if (elem) {
        setTimeout(() => {
          elem.scrollIntoView({ behavior: "smooth" });
        }, 120);
      }
    }
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant bg-surface-container-lowest/90 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-container-semta items-center justify-between px-gutter-desktop py-3">
        {/* Logo */}
        <Logo className="h-10 w-auto sm:h-12" />

        {/* Menú Desktop con opciones múltiples. Desde 1220px y no 1280 (xl): una
            laptop de 1920px con escala 150% mide ~1270px y el menú cabe (~1140px). */}
        <nav
          className="hidden min-[1220px]:flex items-center gap-2"
          ref={dropdownRef}
          aria-label="Principal"
        >
          {menuItems.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isCurrentActive =
              isMatch(item.href) || item.children?.some((c) => isMatch(c.href));
            const isDropdownOpen = activeDropdown === item.label;

            if (hasChildren) {
              return (
                <NavDropdown
                  key={item.label}
                  item={item}
                  isOpen={isDropdownOpen}
                  onOpenChange={(open) =>
                    setActiveDropdown((current) =>
                      open ? item.label : current === item.label ? null : current,
                    )
                  }
                  isCurrentActive={Boolean(isCurrentActive)}
                  isMatch={isMatch}
                  onNavigate={handleNavClick}
                />
              );
            }

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={isCurrentActive ? "page" : undefined}
                className={cn(
                  "px-2 py-2 text-label-md font-semibold rounded-xl transition-all outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  // Verde fuerte, igual que en el menú del celular: se ve dónde está la persona.
                  isCurrentActive
                    ? "bg-primary text-on-primary font-bold shadow-sm hover:bg-primary/90"
                    : "text-on-surface hover:text-primary hover:bg-surface-container",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Acciones */}
        <div className="flex shrink-0 items-center gap-2">
          {/* Theme Toggle */}
          <ControlButton
            onClick={toggleTheme}
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary"
            aria-label="Alternar tema claro/oscuro"
          >
            <MaterialIcon name={theme === "light" ? "dark_mode" : "light_mode"} />
          </ControlButton>

          <Button
            href={headerLogin.href}
            target={headerLogin.target}
            variant="outline"
            size="sm"
            icono="login"
            className="hidden sm:inline-flex"
          >
            {headerLogin.label}
          </Button>

          <Button
            href="/contacto"
            variant="suave"
            size="sm"
            icono="mail"
            className="hidden sm:inline-flex"
          >
            Contáctanos
          </Button>

          {/* Hamburger (Mobile) */}
          <ControlButton
            className="flex h-10 w-10 items-center justify-center rounded-full text-on-surface min-[1220px]:hidden hover:bg-surface-container transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            <MaterialIcon name={mobileMenuOpen ? "close" : "menu"} className="text-[26px]" />
          </ControlButton>
        </div>
      </div>

      <MobileDrawer open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </header>
  );
}
