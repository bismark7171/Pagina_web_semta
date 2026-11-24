"use client";

import { useState } from "react";
import Image from "next/image";
import { aliados } from "@/data/cooperantes";
import { Button } from "@/components/ui/Button";

function Logos({ copia = false }: { copia?: boolean }) {
  return (
    <ul
      aria-hidden={copia || undefined}
      className={`flex shrink-0 gap-4 ${copia ? "aliados-copia" : ""}`}
    >
      {aliados.map((aliado) => (
        <li
          key={aliado.logo}
          title={copia ? undefined : aliado.nombre}
          className="flex h-32 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-4 sm:w-52 sm:p-5"
        >
          <Image
            src={aliado.logo}
            alt={copia ? "" : aliado.nombre}
            width={200}
            height={96}
            sizes="200px"
            className={`h-20 w-full object-contain ${aliado.logo.endsWith("cosude.png") ? "scale-[1.6]" : ""}`}
          />
        </li>
      ))}
    </ul>
  );
}

export default function CooperantesCarousel() {
  const [pausado, setPausado] = useState(false);
  return (
    <section className="bg-bosque py-16" aria-label="Instituciones cooperantes">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-label-caps font-bold uppercase tracking-wider text-primary-fixed">
            Cooperantes y Aliados Internacionales
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="aliados-pausa !text-white hover:!bg-white/10"
            aria-pressed={pausado}
            onClick={() => setPausado(!pausado)}
          >
            {pausado ? "Reanudar logos" : "Pausar logos"}
          </Button>
        </div>
        <div
          className="aliados-ventana overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-fixed"
          tabIndex={0}
          role="group"
          aria-label="Logos de los aliados"
        >
          <div className="aliados-pista flex w-max gap-4" data-pausado={pausado}>
            <Logos />
            <Logos copia />
          </div>
        </div>
      </div>
    </section>
  );
}
