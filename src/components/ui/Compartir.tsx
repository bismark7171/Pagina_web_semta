"use client";

import React, { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ControlButton } from "@/components/ui/ControlButton";
import { siteDetails } from "@/data/siteDetails";
import { cn } from "@/lib/utils";

/** Enlaces para compartir en WhatsApp y Facebook (la dirección debe ser completa). */
export function enlacesCompartir(url: string, titulo: string) {
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${titulo} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  };
}

const BOTON =
  "inline-flex min-h-10 items-center gap-2 rounded-full border border-outline-variant px-4 text-label-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/**
 * Compartir una página por WhatsApp, Facebook o copiando el enlace. En el
 * celular aparece además el menú de compartir del propio teléfono.
 * `ruta` es la dirección dentro del sitio, p. ej. /proyectos/riego--abc.
 */
export function Compartir({
  ruta,
  titulo,
  className,
  compacto = false,
}: {
  ruta: string;
  titulo: string;
  className?: string;
  /** Solo íconos, para tarjetas angostas (el nombre queda para lectores de pantalla). */
  compacto?: boolean;
}) {
  // En el servidor se usa el dominio publicado; en el navegador, el real.
  const [base, setBase] = useState(siteDetails.siteUrl);
  const [nativo, setNativo] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    setBase(window.location.origin);
    setNativo(typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    if (!copiado) return;
    const t = setTimeout(() => setCopiado(false), 2500);
    return () => clearTimeout(t);
  }, [copiado]);

  const url = `${base}${ruta}`;
  const { whatsapp, facebook } = enlacesCompartir(url, titulo);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiado(true);
    } catch {
      // Sin permiso para copiar: se muestra el enlace para copiarlo a mano.
      window.prompt("Copia este enlace:", url);
    }
  };

  const compartirNativo = () => {
    navigator.share({ title: titulo, url }).catch(() => {
      // La persona cerró el menú: no es un error.
    });
  };

  const boton = cn(BOTON, compacto && "w-10 justify-center px-0");
  const texto = (t: string) => (compacto ? <span className="sr-only">{t}</span> : t);
  const etiquetaCopiar = copiado ? "Enlace copiado" : "Copiar enlace";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="mr-1 text-label-md font-semibold text-on-surface-variant">Compartir:</span>
      {nativo && (
        <ControlButton type="button" onClick={compartirNativo} className={boton} title="Compartir">
          <MaterialIcon name="send" className="text-[16px]" />
          {texto("Compartir")}
        </ControlButton>
      )}
      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className={boton}
        title="Compartir por WhatsApp"
      >
        <MaterialIcon name="whatsapp" className="text-[16px]" />
        {texto("WhatsApp")}
      </a>
      <a
        href={facebook}
        target="_blank"
        rel="noopener noreferrer"
        className={boton}
        title="Compartir en Facebook"
      >
        <MaterialIcon name="facebook" className="text-[16px]" />
        {texto("Facebook")}
      </a>
      <ControlButton type="button" onClick={copiar} className={boton} title={etiquetaCopiar}>
        <MaterialIcon name={copiado ? "check" : "link"} className="text-[16px]" />
        {texto(etiquetaCopiar)}
      </ControlButton>
      <span role="status" className="sr-only">
        {copiado ? "Enlace copiado" : ""}
      </span>
    </div>
  );
}

export default Compartir;
