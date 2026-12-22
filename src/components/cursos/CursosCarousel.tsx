"use client";

/**
 * CursosCarousel.tsx
 * Muestra los cursos en un carrusel en móvil/tablet
 * y en grid de 3 columnas en pantallas grandes (lg+).
 */

import type { ICurso } from "@/types";
import CursoCard from "./CursoCard";
import { Carousel } from "@/components/ui/Carousel";

interface Props {
  cursos: ICurso[];
  email?: string;
}

export default function CursosCarousel({ cursos, email }: Props) {
  if (cursos.length === 0) return null;

  return (
    <>
      {/* Mobile / tablet: carrusel */}
      <div className="lg:hidden">
        <Carousel
          label="Cursos y certificaciones"
          autoPlay
          intervalMs={4000}
          showDots
          showArrows={cursos.length > 1}
          slideClassName="w-[85vw] max-w-sm flex-shrink-0 snap-start px-2"
        >
          {cursos.map((curso) => (
            <div key={curso.id} className="pb-2">
              <CursoCard curso={curso} email={email} />
            </div>
          ))}
        </Carousel>
      </div>

      {/* Desktop: grid estático */}
      <div className="hidden flex-wrap justify-center gap-8 lg:flex">
        {cursos.map((curso) => (
          <div key={curso.id} className="w-[calc((100%-4rem)/3)]">
            <CursoCard curso={curso} email={email} />
          </div>
        ))}
      </div>
    </>
  );
}
