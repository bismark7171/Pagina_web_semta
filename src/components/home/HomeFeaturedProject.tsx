import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import ProjectSpotlight from "./ProjectSpotlight";
export default async function HomeFeaturedProject() {
  try {
    const catalog = (await getPublicProjectCatalog())
      .filter((entry) => entry.hasImagen)
      .sort(
        (a, b) => (parseInt(b.project.gestion, 10) || 0) - (parseInt(a.project.gestion, 10) || 0),
      );
    const featured =
      catalog.find((entry) => entry.objetivo.trim() && entry.resultados.trim()) ?? catalog[0];
    return featured ? <ProjectSpotlight {...featured} /> : null;
  } catch {
    return null;
  }
}
