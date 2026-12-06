/**
 * Punto de entrada único para toda la capa Firebase.
 *
 * CLIENT (browser):  import { getAllProjects } from "@/lib/firebase"
 * SERVER (Next.js):  import { adminGetAllProjects } from "@/lib/firebase/adminProjectService"
 */

export { db } from "./config";
export type { FirestoreProject } from "./projectService";

// Admin (solo servidor — NO importar en Client Components)
export {
  adminGetAllProjects,
  adminGetFinanciadores,
  adminGetMunicipios,
  adminGetTiposProyecto,
  adminGetMunicipiosConProyectos,
  adminGetHomeStats,
} from "./adminProjectService";
export {
  getAllProjects,
  getProjectById,
  getProjectsByMunicipality,
  getProjectsByType,
  getProjectsByEstado,
  getProjectsByYear,
} from "./projectService";

export type {
  FirestoreMunicipio,
  FirestoreComunidad,
  FirestoreTipoProyecto,
  FirestoreFinanciador,
} from "./catalogService";
export {
  getMunicipios,
  getMunicipioById,
  getComunidades,
  getComunidadesByMunicipio,
  getTiposProyecto,
  getTipoProyectoById,
  getFinanciadores,
  getFinanciadorById,
  getEstadosProyecto,
  getMonedas,
  getAnios,
} from "./catalogService";

// Configuración del sitio web (contacto y redes sociales)
export type { ConfigContacto, RedSocial, ConfigRedesSociales } from "./configWebService";
export {
  getConfigContacto,
  getConfigRedesSociales,
  getConfigSitio,
  adminGetConfigSitio,
} from "./configWebService";

// Biblioteca (libros públicos)
export type { FirestoreLibro } from "./bibliotecaService";
export { getLibrosPublicos, getLibroById, getLibrosPorCategoria } from "./bibliotecaService";

// Servicio genérico de datos públicos (para cualquier colección)
export { getPublicDocuments, getPublicDocumentById } from "./publicDataService";

// Métricas de impacto (conteos en tiempo real)
export { getMetricasImpacto, formatearMetrica } from "./metricsService";
export type { MetricasImpacto } from "./metricsService";
