import React from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { siteDetails } from "@/data/siteDetails";
import { cn } from "@/lib/utils";

export interface Miga {
  etiqueta: string;
  /** Sin href es la página actual (la última). */
  href?: string;
}

/** Datos para que Google muestre la ruta (Inicio › Proyectos › …) en sus resultados. */
export function migasParaGoogle(migas: Miga[], ruta = "") {
  const todas = [{ etiqueta: "Inicio", href: "/" }, ...migas];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: todas.map((m, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: m.etiqueta,
      item: `${siteDetails.siteUrl}${m.href ?? ruta}`,
    })),
  };
}

/**
 * Migas de pan: dicen dónde está la persona y permiten volver un nivel con un
 * clic. "Inicio" siempre va primero. `ruta` es la dirección de la página actual.
 */
export function Migas({
  migas,
  ruta,
  className,
}: {
  migas: Miga[];
  ruta?: string;
  className?: string;
}) {
  const todas: Miga[] = [{ etiqueta: "Inicio", href: "/" }, ...migas];
  return (
    <nav aria-label="Ruta de navegación" className={cn("text-label-sm", className)}>
      <ol className="flex flex-wrap items-center gap-1">
        {todas.map((m, i) => {
          const ultima = i === todas.length - 1;
          return (
            <li key={`${m.etiqueta}-${i}`} className="flex min-w-0 items-center gap-1">
              {i > 0 && (
                <MaterialIcon name="chevron_right" className="shrink-0 text-[14px] opacity-70" />
              )}
              {ultima || !m.href ? (
                <span aria-current="page" className="line-clamp-1 font-semibold">
                  {m.etiqueta}
                </span>
              ) : (
                <Link
                  href={m.href}
                  className="rounded-sm opacity-80 underline-offset-4 transition hover:underline hover:opacity-100 focus-visible:outline focus-visible:outline-2"
                >
                  {m.etiqueta}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(migasParaGoogle(migas, ruta)) }}
      />
    </nav>
  );
}

export default Migas;
