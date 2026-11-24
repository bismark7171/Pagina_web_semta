import { unstable_cache } from "next/cache";
import {
  adminGetFinanciadores,
  adminGetMunicipios,
  adminGetTiposProyecto,
} from "./adminProjectService";

/** Los catálogos de nombres se comparten en servidor; no se envían completos al cliente. */
export const getProjectLabels = unstable_cache(
  async () => {
    const [municipios, financiadores, tipos] = await Promise.all([
      adminGetMunicipios(),
      adminGetFinanciadores(),
      adminGetTiposProyecto(),
    ]);
    return { municipios, financiadores, tipos };
  },
  ["semta-public-project-labels"],
  { revalidate: 3600 },
);
