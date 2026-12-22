"use client";
import { ControlButton } from "@/components/ui/ControlButton";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Dialog } from "@headlessui/react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useCarousel } from "@/hooks/useCarousel";

export interface LightboxFoto {
  imagen: string;
  alt: string;
  caption?: string;
}

export interface LightboxProps {
  fotos: LightboxFoto[];
  indiceInicial: number;
  onClose: () => void;
}

export function Lightbox({ fotos, indiceInicial, onClose }: LightboxProps) {
  const {
    index: indice,
    next,
    prev,
  } = useCarousel({
    length: fotos.length,
    initialIndex: indiceInicial,
    autoPlay: false,
    loop: true,
  });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0, panX: 0, panY: 0 });
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const foto = fotos[indice];

  // Restablecer zoom al cambiar de foto
  const resetZoom = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    resetZoom();
  }, [indice, resetZoom]);

  const handleZoomIn = () => setZoom((z) => Math.min(z + 0.5, 4));
  const handleZoomOut = () => {
    setZoom((z) => {
      const nextZ = Math.max(z - 0.5, 1);
      if (nextZ === 1) setPan({ x: 0, y: 0 });
      return nextZ;
    });
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
      {
        if (e.key === "+" || e.key === "=") handleZoomIn();
        if (e.key === "-") handleZoomOut();
        if (e.key === "0") resetZoom();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, prev, next, zoom, resetZoom]);

  // Pan con puntero (mouse/touch/stylus)
  const inicioDeslizar = useRef<number | null>(null);
  const handlePointerDown = (e: React.PointerEvent) => {
    if (zoom <= 1) {
      inicioDeslizar.current = e.pointerType === "touch" ? e.clientX : null;
      return;
    }
    e.preventDefault();
    setIsPanning(true);
    setDragStart({ x: e.clientX, y: e.clientY, panX: pan.x, panY: pan.y });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPanning || zoom <= 1) return;
    setPan({
      x: dragStart.panX + (e.clientX - dragStart.x),
      y: dragStart.panY + (e.clientY - dragStart.y),
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const inicio = inicioDeslizar.current;
    inicioDeslizar.current = null;
    if (inicio !== null && fotos.length > 1 && Math.abs(e.clientX - inicio) > 50) {
      if (e.clientX < inicio) next();
      else prev();
    }
    setIsPanning(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  // Zoom con rueda del ratón
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (e.deltaY < 0) handleZoomIn();
    else handleZoomOut();
  };

  if (!foto) return null;

  return (
    <Dialog open onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/90 backdrop-blur-sm" aria-hidden="true" />

      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="relative w-full max-w-6xl">
          {/* Barra superior */}
          <div className="mb-4 flex items-center justify-between gap-4 text-white">
            <Dialog.Title className="font-headline-md line-clamp-2 text-lg md:text-xl font-semibold pr-4">
              {foto.caption || foto.alt}
            </Dialog.Title>

            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center rounded-full border border-white/20 bg-white/10 p-1">
                <ControlButton
                  type="button"
                  onClick={handleZoomOut}
                  className="grid size-9 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-40"
                  aria-label="Alejar"
                  title="Alejar (-)"
                  disabled={zoom <= 1}
                >
                  <MaterialIcon name="remove" className="text-[20px]" />
                </ControlButton>
                <ControlButton
                  type="button"
                  onClick={resetZoom}
                  className="min-w-[52px] px-2 text-label-sm font-semibold text-white/90 hover:bg-white/10 rounded-full"
                  aria-label="Restablecer zoom"
                  title="Restablecer zoom (0)"
                >
                  {Math.round(zoom * 100)}%
                </ControlButton>
                <ControlButton
                  type="button"
                  onClick={handleZoomIn}
                  className="grid size-9 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-40"
                  aria-label="Acercar"
                  title="Acercar (+)"
                  disabled={zoom >= 4}
                >
                  <MaterialIcon name="add" className="text-[20px]" />
                </ControlButton>
              </div>

              <ControlButton
                type="button"
                onClick={() => {
                  onClose();
                }}
                className="grid size-10 place-items-center rounded-full border border-white/20 bg-black/30 text-white hover:bg-white/10 transition-colors"
                aria-label="Cerrar visor de imagen"
                title="Cerrar (Esc)"
              >
                <MaterialIcon name="close" className="text-[24px]" />
              </ControlButton>
            </div>
          </div>

          {/* Imagen con zoom y desplazamiento */}
          <div
            ref={imageContainerRef}
            className={cn(
              "relative flex aspect-[16/10] max-h-[70vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-black/50 shadow-2xl",
              zoom > 1 ? "cursor-grab touch-none" : "cursor-default touch-pan-y",
              isPanning && "cursor-grabbing",
            )}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onDoubleClick={() => (zoom > 1 ? resetZoom() : handleZoomIn())}
            onWheel={handleWheel}
          >
            <div
              className="relative h-full w-full transition-transform duration-150 ease-out"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
            >
              <Image
                src={foto.imagen}
                alt={foto.alt}
                fill
                sizes="90vw"
                className="object-contain select-none pointer-events-none"
                priority
                draggable={false}
              />
            </div>
            {zoom > 1 && (
              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/50 px-2.5 py-1 text-label-sm text-white/90 backdrop-blur">
                {Math.round(zoom * 100)}%
              </div>
            )}
          </div>

          {/* Barra inferior */}
          <div className="mt-4 flex items-center justify-between gap-4">
            <p className="text-label-sm text-white/60">
              {zoom > 1
                ? "Arrastra para explorar · doble clic para restablecer"
                : "Toca dos veces para ampliar"}
            </p>

            {fotos.length > 1 && (
              <div className="flex items-center gap-4">
                <p className="text-label-sm text-white/60">
                  {indice + 1} / {fotos.length}
                </p>
                <div className="flex items-center gap-2">
                  <ControlButton
                    type="button"
                    onClick={prev}
                    className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                    aria-label="Foto anterior"
                  >
                    <MaterialIcon name="chevron_left" className="text-[24px]" />
                  </ControlButton>
                  <ControlButton
                    type="button"
                    onClick={next}
                    className="grid size-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
                    aria-label="Foto siguiente"
                  >
                    <MaterialIcon name="chevron_right" className="text-[24px]" />
                  </ControlButton>
                </div>
              </div>
            )}
          </div>
        </Dialog.Panel>
      </div>
    </Dialog>
  );
}

function cn(...classes: Array<string | false | undefined>) {
  return classes.filter(Boolean).join(" ");
}
