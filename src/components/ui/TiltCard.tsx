"use client";

import React, { useRef, useState, useCallback, useEffect, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TiltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  maxDeg?: number;
  glow?: boolean;
}

/**
 * Tarjeta con perspectiva suave para puntero de ratón.
 * Respeta el movimiento reducido y mantiene estable la interacción táctil.
 * No requiere Three.js ni WebGL, 100% CSS 3D transforms nativas.
 */
export function TiltCard({
  children,
  className,
  maxDeg = 4,
  glow = true,
  ...props
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, active: false });

  const [reducedMotion, setReducedMotion] = useState(true);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(media.matches);
      setTilt({ rx: 0, ry: 0 });
      setGlare((previous) => ({ ...previous, active: false }));
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || e.pointerType !== "mouse") {
        setTilt({ rx: 0, ry: 0 });
        setGlare((previous) => ({ ...previous, active: false }));
        return;
      }
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const px = (x / rect.width) * 100;
      const py = (y / rect.height) * 100;

      // Ángulo de inclinación
      const rx = ((y - rect.height / 2) / (rect.height / 2)) * -maxDeg;
      const ry = ((x - rect.width / 2) / (rect.width / 2)) * maxDeg;

      setTilt({ rx, ry });
      setGlare({ x: px, y: py, active: true });
    },
    [maxDeg, reducedMotion],
  );

  const handlePointerLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 });
    setGlare((prev) => ({ ...prev, active: false }));
  }, []);

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reducedMotion
          ? "none"
          : `perspective(1000px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: reducedMotion ? "none" : "transform 0.15s cubic-bezier(0.2, 0.8, 0.2, 1)",
      }}
      className={cn("relative overflow-hidden transition-all duration-300", className)}
      {...props}
    >
      {glow && !reducedMotion && (
        <div
          className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 mix-blend-soft-light"
          style={{
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.3) 0%, transparent 60%)`,
            opacity: glare.active ? 1 : 0,
          }}
        />
      )}
      {children}
    </div>
  );
}
