import { unstable_cache } from "next/cache";
import {
  adminGetFinanciadores,
  adminGetMunicipios,
  adminGetTiposProyecto,
} from "./adminProjectService";

const leerNombres = unstable_cache(
  async () => {
    const [municipios, financiadores, tipos] = await Promise.all([
      adminGetMunicipios(),
      adminGetFinanciadores(),
      adminGetTiposProyecto(),
    ]);
    // Una lectura fallida no se guarda en caché: se reintenta en la próxima visita.
    if (![municipios, financiadores, tipos].every((mapa) => Object.keys(mapa).length > 0)) {
      throw new Error("Catálogos de SEMTA no disponibles");
    }
    return { municipios, financiadores, tipos };
  },
  ["semta-public-project-labels-v2"],
  { revalidate: 3600 },
);

/** Los catálogos de nombres se comparten en servidor; no se envían completos al cliente. */
export async function getProjectLabels() {
  try {
    return await leerNombres();
  } catch (error) {
    console.warn("[projectLabels]", error);
    return { municipios: {}, financiadores: {}, tipos: {} };
  }
}
