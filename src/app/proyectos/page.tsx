import type { Metadata } from "next";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import { projects as fallbackProjects } from "@/data/projects";
import { getProyectosPublicos } from "@/lib/firebase/projectService";
import { adaptProject } from "@/lib/firebase/projectAdapter";

export const metadata: Metadata = {
  title: "Proyectos de Impacto Territorial",
  description:
    "Catálogo de iniciativas ejecutadas y activas de SEMTA en seguridad hídrica, agroecología y energías renovables en Bolivia.",
};

// ISR: regenerar cada 60 segundos en segundo plano
// Cualquier cambio en SEMTA aparece en la web en menos de 1 minuto
export const revalidate = 60;

export default async function ProyectosPage() {
  // ✅ Cargar proyectos públicos desde Firebase
  let projects = fallbackProjects;
  
  try {
    const proyectosFirebase = await getProyectosPublicos({ maxItems: 100 });
    if (proyectosFirebase.length > 0) {
      // Adaptar proyectos de Firebase al formato esperado por ProjectsExplorer
      projects = proyectosFirebase.map(adaptProject);
      console.log(`✅ Cargados ${projects.length} proyectos públicos desde Firebase`);
    } else {
      console.log('ℹ️ No hay proyectos públicos, usando datos de fallback');
    }
  } catch (error) {
    console.error('❌ Error cargando proyectos de Firebase, usando fallback:', error);
  }

  return (
    <div className="py-12 bg-background min-h-screen">
      <div className="mx-auto max-w-container-semta px-gutter-desktop">
        <ProjectsExplorer projects={projects} />
      </div>
    </div>
  );
}
