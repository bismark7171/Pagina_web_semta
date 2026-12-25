"use client";

/**
 * ContadorVisitas.tsx
 * Suma la visita al panel "Estadísticas de Visitas" del sistema SEMTA al entrar a
 * cada página. No muestra nada ni guarda datos de la persona.
 */

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { registrarVisitaWeb } from "@/lib/firebase/visitasWeb";

export default function ContadorVisitas({ sitioPublico }: { sitioPublico: string }) {
  const ruta = usePathname();
  useEffect(() => {
    void registrarVisitaWeb(ruta ?? "/", sitioPublico);
  }, [ruta, sitioPublico]);
  return null;
}
