"use client";
import type { IProject } from "@/types";
import { Modal } from "@/components/ui/Modal";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { Button } from "@/components/ui/Button";
export default function ProjectModal({
  project,
  onClose,
}: {
  project: IProject | null;
  onClose: () => void;
}) {
  return (
    <Modal open={Boolean(project)} onClose={onClose} titulo={project?.titulo}>
      {project && (
        <div className="space-y-5 text-on-surface">
          {/* Foto del proyecto en modal con ZoomableImage */}
          <div className="overflow-hidden rounded-2xl">
            <ZoomableImage
              src={project.imagen}
              alt={project.alt || project.titulo}
              caption={project.titulo}
              aspectRatioClass="aspect-[16/9]"
            />
          </div>

          <div>
            <span
              className={`inline-block rounded-full px-3 py-1 text-label-xs font-semibold uppercase tracking-wider ${
                project.estado === "Concluido"
                  ? "bg-primary-container text-on-primary-container"
                  : project.estado === "En Ejecución"
                    ? "bg-secondary-container text-on-secondary-container"
                    : "bg-tertiary-container text-on-tertiary-container"
              }`}
            >
              {project.estado}
            </span>
            <h3 className="mt-2 font-headline-lg text-on-surface">{project.titulo}</h3>
            <p className="mt-3 text-body-sm leading-relaxed text-on-surface-variant">
              {project.descripcion}
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl bg-surface-container p-4 sm:grid-cols-2 text-body-xs">
            <div>
              <p className="font-semibold text-on-surface">Municipio y Territorio</p>
              <p className="text-on-surface-variant">{project.ubicacion || project.municipio}</p>
            </div>

            <div>
              <p className="font-semibold text-on-surface">Línea de Intervención</p>
              <p className="text-on-surface-variant">{project.tipo || "General"}</p>
            </div>

            <div>
              <p className="font-semibold text-on-surface">Cooperante / Financiador</p>
              <p className="text-on-surface-variant">
                {project.cooperante || project.financiador || "Fondos SEMTA"}
              </p>
            </div>

            <div>
              <p className="font-semibold text-on-surface">Impacto Comunitario</p>
              <p className="text-on-surface-variant">
                {project.beneficiarios || "Comunidades originarias"}
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" onClick={onClose}>
              Cerrar Ficha
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
