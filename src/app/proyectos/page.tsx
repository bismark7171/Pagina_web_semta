import type { Metadata } from "next";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import type { IProject } from "@/types";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Proyectos de Impacto Territorial",
  description:
    "Catálogo de iniciativas ejecutadas y activas de SEMTA en seguridad hídrica, agroecología y energías renovables en Bolivia.",
};

export const revalidate = 60;

export default async function ProyectosPage() {
  // Solo proyectos publicados en SEMTA; nunca proyectos de ejemplo.
  let projects: IProject[] = [];

  try {
    const proyectosFirebase = await getPublicProjectCatalog();
    projects = [...proyectosFirebase]
      // Primero los que ya tienen fotografía propia.
      .sort((a, b) => Number(b.hasImagen) - Number(a.hasImagen))
      .map((entry) => entry.project);
  } catch (error) {
    console.error("Error cargando proyectos de Firebase:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Proyectos" }]}
        ruta="/proyectos"
        icono="map"
        etiqueta="Iniciativas SEMTA"
        titulo="Proyectos de Impacto Territorial"
        descripcion="Catálogo de iniciativas ejecutadas y activas en seguridad hídrica, agroecología, tecnologías solares y gobernanza comunitaria en Bolivia."
      />
      <div className="mx-auto max-w-container-semta px-gutter-desktop py-12">
        <ProjectsExplorer projects={projects} />
      </div>
    </div>
  );
}
