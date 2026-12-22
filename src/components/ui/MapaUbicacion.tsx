/**
 * MapaUbicacion.tsx
 * Mapa de Google sin clave ni costo. Se ubica por la dirección configurada en SEMTA,
 * así que al cambiarla en Configuración web el mapa cambia solo.
 */

import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function MapaUbicacion({
  direccion,
  enlace,
}: {
  direccion: string;
  /** Enlace propio de Google Maps; si falta se busca la dirección. */
  enlace?: string;
}) {
  const consulta = encodeURIComponent(direccion);
  return (
    <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest">
      <iframe
        src={`https://www.google.com/maps?q=${consulta}&z=16&hl=es&output=embed`}
        title={`Mapa de ubicación: ${direccion}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-80 w-full border-0 sm:h-96"
        allowFullScreen
      />
      <a
        href={enlace || `https://www.google.com/maps/search/?api=1&query=${consulta}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-12 items-center justify-center gap-2 text-label-md font-semibold text-primary transition-colors hover:bg-primary/10"
      >
        <MaterialIcon name="open_in_new" className="text-[18px]" />
        Cómo llegar con Google Maps
      </a>
    </div>
  );
}
