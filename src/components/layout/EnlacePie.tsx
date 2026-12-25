"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

/** La página actual es `href` o una de sus subpáginas (p. ej. /proyectos/riego). */
export function esPaginaActual(ruta: string, href: string): boolean {
  if (!href.startsWith("/") || href.includes("#")) return false;
  if (href === "/") return ruta === "/";
  return ruta === href || ruta.startsWith(`${href}/`);
}

/**
 * Enlace interno del pie de página. Marca dónde está la persona (verde claro y
 * negrita), igual que la barra de navegación. El pie es de servidor; solo este
 * enlace necesita conocer la ruta.
 */
export function EnlacePie({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  const actual = esPaginaActual(usePathname() ?? "", href);
  return (
    <Link
      href={href}
      aria-current={actual ? "page" : undefined}
      className={cn(className, actual && "font-semibold text-primary-fixed")}
    >
      {children}
    </Link>
  );
}
