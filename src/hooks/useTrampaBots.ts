"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Protección sin claves para formularios públicos (contacto y ayuda):
 * - un campo oculto que solo llena un programa (las personas no lo ven);
 * - el tiempo desde que se abrió el formulario: nadie escribe nombre, correo y
 *   mensaje en menos de 3 segundos.
 * El servidor (`enviarMensajeContacto`) decide con estos dos datos.
 */
export function useTrampaBots() {
  const [sitioWeb, setSitioWeb] = useState("");
  const abierto = useRef(0);
  useEffect(() => {
    abierto.current = Date.now();
  }, []);

  return {
    /** Propiedades del campo oculto (`<CampoTrampa {...campo} />`). */
    campo: { value: sitioWeb, onChange: setSitioWeb },
    /** Datos que acompañan el envío. */
    datos: () => ({
      sitioWeb,
      tiempoMs: abierto.current ? Date.now() - abierto.current : 0,
    }),
  };
}
