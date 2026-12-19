"use client";
import { useState } from "react";
import type { IProject } from "@/types";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectModal from "@/components/projects/ProjectModal";
import { FadeIn } from "@/components/ui/FadeIn";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { normalizarMayusculas } from "@/lib/textFormat";

export default function ProjectSpotlight({
  project,
  objetivo,
  resultados,
}: {
  project: IProject;
  objetivo: string;
  resultados: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <section className="bg-background py-16" aria-label="Proyecto en detalle">
      <div className="mx-auto grid max-w-container-semta items-start gap-8 px-gutter-desktop lg:grid-cols-[1.2fr_1fr]">
        <FadeIn>
          <SectionLabel icono="eco">Del territorio a la acción</SectionLabel>
          <h2 className="mt-4 font-headline-xl text-on-surface">Conoce un proyecto de SEMTA</h2>
          <p className="mt-3 text-body-lg text-on-surface-variant">
            Información publicada desde el sistema central: su propósito, su estado y el trabajo
            registrado.
          </p>
          {objetivo && (
            <div className="mt-6">
              <h3 className="font-semibold text-primary">Objetivo registrado</h3>
              <p className="mt-2 whitespace-pre-line break-words text-body-md text-on-surface-variant">
                {normalizarMayusculas(objetivo)}
              </p>
            </div>
          )}
          {resultados && (
            <div className="mt-6">
              <h3 className="font-semibold text-primary">Resultados registrados</h3>
              <p className="mt-2 whitespace-pre-line break-words text-body-md text-on-surface-variant">
                {normalizarMayusculas(resultados)}
              </p>
            </div>
          )}
          <Button href="/proyectos" variant="outline" className="mt-6">
            Explorar todos los proyectos
          </Button>
        </FadeIn>
        <FadeIn delay={0.1}>
          <ProjectCard project={project} onOpen={() => setOpen(true)} />
        </FadeIn>
      </div>
      <ProjectModal project={open ? project : null} onClose={() => setOpen(false)} />
    </section>
  );
}
