"use client";
import { ControlButton } from "@/components/ui/ControlButton";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { IProject } from "@/types";
import { Card, CardTitle, CardDescription } from "@/components/ui/Card";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import EstadoProyecto from "./EstadoProyecto";

interface Props {
  project: IProject;
  /** Página propia del proyecto: la foto y el botón llevan ahí. */
  href?: string;
  /** Sin `href`: la foto y el botón llaman a esta función. */
  onOpen?: () => void;
}

const BOTON_FICHA =
  "inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary/10 py-2.5 text-label-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary";

export default function ProjectCard({ project, href, onOpen }: Props) {
  const router = useRouter();
  const abrir = href ? () => router.push(href) : onOpen;
  return (
    <Card hoverable className="flex min-w-0 flex-col overflow-hidden">
      {/* La foto y el botón abren la misma ficha */}
      <ZoomableImage
        src={project.imagen}
        alt={project.alt || project.titulo}
        aspectRatioClass="aspect-[16/10]"
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        onOpen={abrir}
        badge={<EstadoProyecto estado={project.estado} />}
      />

      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 break-words text-label-caps uppercase tracking-wider text-primary">
          <MaterialIcon name="place" className="text-[14px]" />
          <span>{project.municipio}</span>
          {project.tipo && (
            <>
              <span>&middot;</span>
              <span>{project.tipo}</span>
            </>
          )}
        </div>

        <CardTitle title={project.titulo}>{project.titulo}</CardTitle>

        <CardDescription>{project.descripcion}</CardDescription>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-outline-variant/60 pt-3 text-body-xs text-on-surface-variant">
          {project.cooperante && (
            <span className="flex items-center gap-1">
              <MaterialIcon name="handshake" className="text-[14px] text-primary" />
              {project.cooperante}
            </span>
          )}
          {project.beneficiarios && (
            <span className="flex items-center gap-1">
              <MaterialIcon name="groups" className="text-[14px] text-primary" />
              {project.beneficiarios}
            </span>
          )}
          {project.gestion && (
            <span className="flex items-center gap-1">
              <MaterialIcon name="calendar_today" className="text-[14px] text-primary" />
              {project.gestion}
            </span>
          )}
        </div>

        <div className="mt-auto pt-5">
          {href ? (
            <Link href={href} className={BOTON_FICHA}>
              <MaterialIcon name="description" className="text-[16px]" />
              <span>Ficha Técnica</span>
            </Link>
          ) : (
            <ControlButton type="button" onClick={onOpen} className={BOTON_FICHA}>
              <MaterialIcon name="description" className="text-[16px]" />
              <span>Ficha Técnica</span>
            </ControlButton>
          )}
        </div>
      </div>
    </Card>
  );
}
