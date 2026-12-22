"use client";

import { useState } from "react";
import Image from "next/image";
import { Carousel } from "@/components/ui/Carousel";
import { Lightbox } from "@/components/ui/Lightbox";
import type { ICasaPhoto } from "@/types";

interface Props {
  fotos: ICasaPhoto[];
}

export default function GaleriaEspacios({ fotos }: Props) {
  const [indice, setIndice] = useState<number | null>(null);

  return (
    <>
      <Carousel
        label="Galería de espacios Casa SEMTA"
        autoPlay
        intervalMs={4000}
        showDots
        showArrows
        slideClassName="w-full flex-shrink-0 snap-start"
      >
        {fotos.map((f, i) => (
          <button
            key={f.imagen}
            type="button"
            onClick={() => setIndice(i)}
            aria-label={`Ver imagen ampliada: ${f.alt}`}
            className="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl"
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl">
              <Image
                src={f.imagen}
                alt={f.alt}
                fill
                sizes="(min-width:768px) 80vw, 100vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              {/* Caption sobre la imagen */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-6 py-5">
                <p className="text-sm font-semibold text-white drop-shadow">{f.caption}</p>
              </div>
            </div>
          </button>
        ))}
      </Carousel>

      {indice !== null && (
        <Lightbox fotos={fotos} indiceInicial={indice} onClose={() => setIndice(null)} />
      )}
    </>
  );
}
