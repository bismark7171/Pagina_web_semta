/**
 * metricsService.ts
 * Calcula métricas de impacto en tiempo real desde Firestore.
 * Usa Firebase Client SDK - no requiere secretos en Vercel.
 */

import { db } from "./config";
import { collection, getDocs, query, where } from "firebase/firestore";

export interface MetricasImpacto {
  totalProyectos: number;
  totalMunicipios: number;
  totalComunidades: number;
  totalFamiliasBeneficiadas: number | null; // null si no hay datos
}

/**
 * Calcula las métricas de impacto desde Firestore.
 * Solo cuenta proyectos públicos (esPublico === true).
 */
export async function getMetricasImpacto(): Promise<MetricasImpacto> {
  try {
    console.log("📊 [metricsService] Calculando métricas de impacto...");

    // Consultar proyectos públicos
    const proyectosQuery = query(collection(db, "proyectos"), where("esPublico", "==", true));
    const proyectosSnap = await getDocs(proyectosQuery);
    const totalProyectos = proyectosSnap.size;

    // Extraer municipios únicos de los proyectos
    const municipiosSet = new Set<string>();
    const comunidadesSet = new Set<string>();
    let totalFamilias = 0;
    let hayDatosFamilias = false;

    proyectosSnap.docs.forEach((doc) => {
      const data = doc.data();

      // Municipios
      if (Array.isArray(data.municipioIds)) {
        data.municipioIds.forEach((id: string) => municipiosSet.add(id));
      } else if (data.municipio && typeof data.municipio === "string") {
        municipiosSet.add(data.municipio);
      }

      // Comunidades
      if (Array.isArray(data.comunidadIds)) {
        data.comunidadIds.forEach((id: string) => comunidadesSet.add(id));
      } else if (data.comunidad && typeof data.comunidad === "string") {
        comunidadesSet.add(data.comunidad);
      }

      // Familias beneficiadas
      // Buscar en diferentes campos posibles
      const familias =
        data.familiasBeneficiadas ||
        data.familias ||
        data.beneficiarios_familias ||
        data.numeroFamilias ||
        0;

      if (typeof familias === "number" && familias > 0) {
        totalFamilias += familias;
        hayDatosFamilias = true;
      } else if (typeof familias === "string") {
        const parsed = parseInt(familias, 10);
        if (!isNaN(parsed) && parsed > 0) {
          totalFamilias += parsed;
          hayDatosFamilias = true;
        }
      }
    });

    const metricas: MetricasImpacto = {
      totalProyectos,
      totalMunicipios: municipiosSet.size,
      totalComunidades: comunidadesSet.size,
      totalFamiliasBeneficiadas: hayDatosFamilias ? totalFamilias : null,
    };

    console.log(
      `✅ [metricsService] Métricas calculadas:`,
      `${metricas.totalProyectos} proyectos,`,
      `${metricas.totalMunicipios} municipios,`,
      `${metricas.totalComunidades} comunidades,`,
      `${metricas.totalFamiliasBeneficiadas ?? "N/A"} familias`,
    );

    return metricas;
  } catch (error) {
    console.error("❌ [metricsService] Error calculando métricas:", error);
    // Retornar valores por defecto en caso de error
    return {
      totalProyectos: 0,
      totalMunicipios: 0,
      totalComunidades: 0,
      totalFamiliasBeneficiadas: null,
    };
  }
}

/**
 * Formatea un número para mostrarlo como "35+" o "12.000+" en español.
 */
export function formatearMetrica(valor: number, usarMiles = false): string {
  if (valor === 0) return "0";

  if (usarMiles && valor >= 1000) {
    // Formato con punto de miles: 12.000+
    return `${valor.toLocaleString("es-BO")}+`;
  }

  // Formato simple: 35+
  return `${valor}+`;
}
