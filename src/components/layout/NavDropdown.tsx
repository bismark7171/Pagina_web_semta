"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";
import type { INavItem } from "@/types";

/** Tiempo de gracia antes de cerrar al sacar el mouse (evita cierres por roces). */
export const NAV_DROPDOWN_CLOSE_DELAY_MS = 180;

interface NavDropdownProps {
  item: INavItem;
  isOpen: boolean;
  /** El padre decide cuál menú está abierto: solo hay uno a la vez. */
  onOpenChange: (open: boolean) => void;
  isCurrentActive: boolean;
  isMatch: (href: string) => boolean;
  onNavigate: (event: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

/**
 * Menú desplegable de la barra de navegación. Es el único componente que
 * abre/cierra submenús, así que cualquier ítem con `children` se comporta igual.
 *
 * - Sin huecos: el panel va pegado al botón (el espacio visual es relleno del
 *   propio panel, no margen), así el mouse nunca "sale" al bajar.
 * - Cierre con tiempo de gracia: un roce fuera del menú no lo cierra.
 * - Teclado: ArrowDown/Espacio abre y enfoca, Escape cierra y devuelve el foco.
 */
export function NavDropdown({
  item,
  isOpen,
  onOpenChange,
  isCurrentActive,
  isMatch,
  onNavigate,
}: NavDropdownProps) {
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => onOpenChange(false), NAV_DROPDOWN_CLOSE_DELAY_MS);
  }, [cancelClose, onOpenChange]);

  useEffect(() => cancelClose, [cancelClose]);

  // Si otro menú se abre, este deja de tener cierre pendiente.
  useEffect(() => {
    if (!isOpen) cancelClose();
  }, [isOpen, cancelClose]);

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        onOpenChange(true);
      }}
      onMouseLeave={(event) => {
        // Con foco de teclado dentro se mantiene abierto.
        if (event.currentTarget.contains(document.activeElement)) return;
        scheduleClose();
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          onOpenChange(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          onOpenChange(false);
          event.currentTarget.querySelector<HTMLAnchorElement>("a")?.focus();
        }
      }}
    >
      <Link
        href={item.href}
        onClick={(e) => onNavigate(e, item.href)}
        className={cn(
          "flex items-center gap-1 px-2 py-2 text-label-md font-semibold rounded-xl transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary",
          isCurrentActive
            ? "bg-primary text-on-primary font-bold shadow-sm hover:bg-primary/90"
            : "text-on-surface hover:text-primary hover:bg-surface-container",
        )}
        aria-expanded={isOpen}
        aria-current={isMatch(item.href) ? "page" : undefined}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === " ") {
            event.preventDefault();
            const group = event.currentTarget.parentElement;
            onOpenChange(true);
            requestAnimationFrame(() =>
              group?.querySelector<HTMLAnchorElement>("[data-submenu] a")?.focus(),
            );
          }
        }}
      >
        <span>{item.label}</span>
        <MaterialIcon
          name="keyboard_arrow_down"
          className={cn("text-[18px] transition-transform duration-200", isOpen && "rotate-180")}
        />
      </Link>

      {isOpen && (
        // pt-2 (relleno) y no mt-2 (margen): el relleno cuenta como parte del panel
        // y une visualmente el botón con las opciones sin dejar un hueco.
        <div data-submenu className="absolute left-0 top-full z-50 pt-2">
          <div className="w-64 rounded-2xl border border-outline-variant bg-surface-container-lowest p-2 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-150">
            {item.children!.map((sub) => {
              const isSubActive = isMatch(sub.href);
              return (
                <Link
                  key={sub.label}
                  href={sub.href}
                  onClick={(e) => onNavigate(e, sub.href)}
                  aria-current={isSubActive ? "page" : undefined}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-body-sm font-medium transition-colors",
                    isSubActive
                      ? "bg-primary text-on-primary font-semibold shadow-sm"
                      : "text-on-surface hover:bg-surface-container hover:text-primary",
                  )}
                >
                  <span>{sub.label}</span>
                  {isSubActive && (
                    <MaterialIcon name="chevron_right" className="text-[18px] opacity-80" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
