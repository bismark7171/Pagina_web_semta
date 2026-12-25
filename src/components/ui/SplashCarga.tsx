"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { cn } from "@/lib/utils";
import estilos from "./SplashCarga.module.css";

/**
 * Pantalla de carga entre páginas con el mismo diseño que el splash del sistema
 * SEMTA (`semta/lib/features/splash_screen.dart`): logo con brillo verde, hojas
 * cayendo, lema, barra con porcentaje y los mismos mensajes.
 */

/** Las 12 hojas, con las mismas posiciones, tamaños y tiempos del sistema. */
export const HOJAS_CARGA = Array.from({ length: 12 }, (_, i) => ({
  izquierda: 5 + ((i * 8 + (i % 3) * 3) % 90),
  tamano: 16 + ((i * 7) % 24),
  duracion: 4 + ((i * 3) % 4),
  retraso: (i * 1.5) % 3,
}));

export const MENSAJES_CARGA = [
  "Iniciando plataforma...",
  "Cargando proyectos e indicadores...",
  "Bienvenido a SEMTA",
] as const;

/** La barra sube sola sin llegar al final: no se sabe cuánto falta. */
export function avanceCarga(ms: number): number {
  return 0.9 * (1 - Math.exp(-Math.max(0, ms) / 2500));
}

export function mensajeCarga(ms: number): string {
  if (ms >= 1500) return MENSAJES_CARGA[2];
  if (ms >= 600) return MENSAJES_CARGA[1];
  return MENSAJES_CARGA[0];
}

const CAIDA: Record<number, string> = {
  4: estilos.caida4,
  5: estilos.caida5,
  6: estilos.caida6,
  7: estilos.caida7,
};

export function SplashCarga() {
  const [ms, setMs] = useState(0);

  useEffect(() => {
    const inicio = Date.now();
    const id = window.setInterval(() => setMs(Date.now() - inicio), 100);
    return () => window.clearInterval(id);
  }, []);

  const avance = avanceCarga(ms);

  return (
    <div className={estilos.raiz} role="status" aria-label="Cargando página">
      <div className={estilos.escena}>
        {HOJAS_CARGA.map((hoja, i) => (
          <span
            key={i}
            data-hoja=""
            aria-hidden="true"
            className={cn(estilos.hoja, CAIDA[hoja.duracion])}
            style={{
              left: `${hoja.izquierda}%`,
              fontSize: hoja.tamano,
              animationDelay: `${hoja.retraso}s`,
            }}
          >
            <MaterialIcon name="eco" />
          </span>
        ))}

        <div className={estilos.brillo}>
          <div className={estilos.logo}>
            <Image
              src="/logos/semta_logo.png"
              alt="SEMTA"
              fill
              sizes="(max-width: 768px) 150px, 176px"
              className="object-contain dark:brightness-0 dark:invert"
            />
          </div>
        </div>

        <p className={estilos.lema}>TECNOLOGÍAS APROPIADAS · 40+ AÑOS</p>
        <p className={estilos.sub}>
          Soberanía alimentaria y resiliencia en el territorio boliviano
        </p>

        <div className={estilos.progreso}>
          <div className={estilos.pista}>
            <div
              className={estilos.valor}
              data-avance={avance.toFixed(3)}
              style={{ transform: `scaleX(${avance})` }}
            />
          </div>
          <div className={estilos.estado}>
            <span className={estilos.punto} aria-hidden="true" />
            <span className={estilos.mensaje}>{mensajeCarga(ms)}</span>
            <span className={estilos.porcentaje}>{Math.round(avance * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SplashCarga;
