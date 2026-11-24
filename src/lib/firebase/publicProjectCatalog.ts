import { cache } from "react";
import { getProyectosPublicos } from "./projectService";
import { getProjectLabels } from "./projectLabels";
import { adaptProject } from "./projectAdapter";
import { FALLBACK_IMAGE } from "@/lib/images";

/** Solo proyectos públicos; las fotografías de respaldo no se presentan como casos reales. */
export const getPublicProjectCatalog = cache(async () => {
  const rows = await getProyectosPublicos({ maxItems: 100 });
  if (!rows.length) return [];
  const labels = await getProjectLabels();
  return rows.map((row) => {
    const project = adaptProject(row, labels.municipios, labels.financiadores, labels.tipos);
    return {
      project,
      hasImagen: project.imagen !== FALLBACK_IMAGE,
      objetivo: row.objetivo || "",
      resultados: row.resultados || "",
    };
  });
});
