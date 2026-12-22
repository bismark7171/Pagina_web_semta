"use client";
import type { IProject } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import EstadoProyecto from "./EstadoProyecto";

/** Ficha del proyecto: foto y datos en una sola ventana. */
export default function ProjectModal({
  project,
  onClose,
}: {
  project: IProject | null;
  onClose: () => void;
}) {
  // Solo se listan los datos que SEMTA tiene registrados.
  const datos = project
    ? [
        { icono: "place", etiqueta: "Municipio", valor: project.municipio },
        { icono: "category", etiqueta: "Línea de trabajo", valor: project.tipo },
        {
          icono: "handshake",
          etiqueta: "Cooperante",
          valor: project.cooperante || project.financiador,
        },
        { icono: "groups", etiqueta: "Beneficiarios", valor: project.beneficiarios },
        { icono: "calendar_today", etiqueta: "Gestión", valor: project.gestion },
      ].filter((dato) => dato.valor)
    : [];

  return (
    <Modal open={Boolean(project)} onClose={onClose} titulo={project?.titulo}>
      {project && (
        <div className="space-y-5 text-on-surface">
          <ZoomableImage
            src={project.imagen}
            alt={project.alt || project.titulo}
            aspectRatioClass="h-48 sm:h-64"
            className="rounded-2xl"
            sizes="(min-width: 768px) 700px, 90vw"
            clickToOpen={false}
            showHoverButton={false}
            badge={<EstadoProyecto estado={project.estado} />}
          />

          {project.descripcion && project.descripcion !== project.titulo && (
            <p className="whitespace-pre-line break-words text-body-md leading-relaxed text-on-surface-variant">
              {project.descripcion}
            </p>
          )}

          <dl className="grid gap-4 rounded-2xl bg-surface-container p-4 text-body-sm sm:grid-cols-2">
            {datos.map((dato) => (
              <div key={dato.etiqueta} className="flex min-w-0 items-start gap-2">
                <MaterialIcon
                  name={dato.icono}
                  className="mt-0.5 shrink-0 text-[18px] text-primary"
                />
                <div className="min-w-0">
                  <dt className="font-semibold">{dato.etiqueta}</dt>
                  <dd className="break-words text-on-surface-variant">{dato.valor}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      )}
    </Modal>
  );
}
