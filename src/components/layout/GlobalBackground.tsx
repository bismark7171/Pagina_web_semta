"use client";
/**
 * src/components/layout/GlobalBackground.tsx
 * Capa de fondo global — montada una sola vez en layout.tsx.
 * aria-hidden: no interactiva, invisible para lectores de pantalla.
 * Las cards y paneles conservan sus fondos propios (legibilidad garantizada).
 */
import { siteBackground } from "@/data/siteBackground";

export function GlobalBackground() {
  if (!siteBackground.enabled || !siteBackground.image) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10"
      style={{
        backgroundImage: `url('${siteBackground.image}')`,
        backgroundSize: "cover",
        backgroundPosition: siteBackground.position,
        backgroundAttachment: "fixed",
        filter: siteBackground.blur > 0 ? `blur(${siteBackground.blur}px)` : undefined,
      }}
    >
      {/* Overlay del tema — adapta automáticamente en claro/oscuro */}
      <div
        className="absolute inset-0 bg-background"
        style={{ opacity: siteBackground.overlayOpacity }}
      />
    </div>
  );
}

export default GlobalBackground;
