/**
 * src/lib/firebase/adminProjectService.ts
 * Lee proyectos, municipios, financiadores y tipos desde Firestore usando Firebase Admin (servidor).
 */

import { getAdminDb } from "./admin";
import type { FirestoreProject } from "@/types";

const COL_PROYECTOS = "proyectos";
const COL_MUNICIPIOS = "municipios";
const COL_FINANCIADORES = "financiadores";
const COL_TIPOS = "tipos_proyecto";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromAdminProjectDoc(doc: any): FirestoreProject {
  const d = doc.data() as Record<string, unknown>;
  return {
    _docId: doc.id,
    id: (d.id as string) ?? doc.id,
    titulo: (d.titulo as string) ?? (d.nombre as string) ?? "",
    descripcion: (d.descripcion as string) ?? "",
    estado: (d.estado as "Concluido" | "En Ejecución" | "Planificado") ?? "En Ejecución",
    tipoId: (d.tipoId as string) ?? (d.tipo as string) ?? "",
    municipioIds: Array.isArray(d.municipioIds)
      ? (d.municipioIds as string[])
      : d.municipio
        ? [String(d.municipio)]
        : [],
    financiadorId: (d.financiadorId as string) ?? (d.financiador as string) ?? "",
    beneficiarios: (d.beneficiarios as string) ?? "",
    gestion: (d.gestion as string) ?? (d.anio as string) ?? new Date().getFullYear().toString(),
    ubicacion: (d.ubicacion as string) ?? "",
    imagenUrl: (d.imagenUrl as string) ?? (d.imagen as string) ?? "",
    codigo: (d.codigo as string) ?? `ID: ${doc.id}`,
    esPublico: typeof d.esPublico === "boolean" ? d.esPublico : true,
  };
}

export async function adminGetAllProjects(): Promise<FirestoreProject[]> {
  const db = getAdminDb();
  let snap;
  try {
    snap = await db.collection(COL_PROYECTOS).where("esPublico", "==", true).get();
  } catch (err) {
    console.warn("[adminProjectService] Fallback general:", err);
    snap = await db.collection(COL_PROYECTOS).get();
  }
  if (snap.empty) {
    snap = await db.collection(COL_PROYECTOS).get();
  }
  return snap.docs.map(fromAdminProjectDoc);
}

export async function adminGetMunicipios(): Promise<Record<string, string>> {
  try {
    const db = getAdminDb();
    const snap = await db.collection(COL_MUNICIPIOS).get();
    const map: Record<string, string> = {};
    snap.docs.forEach((doc) => {
      const d = doc.data();
      map[doc.id] = (d.nombre as string) ?? doc.id;
    });
    return map;
  } catch {
    return {};
  }
}

export async function adminGetFinanciadores(): Promise<Record<string, string>> {
  try {
    const db = getAdminDb();
    const snap = await db.collection(COL_FINANCIADORES).get();
    const map: Record<string, string> = {};
    snap.docs.forEach((doc) => {
      const d = doc.data();
      map[doc.id] = (d.nombre as string) ?? doc.id;
    });
    return map;
  } catch {
    return {};
  }
}

/**
 * Devuelve totales para las métricas de impacto de la home.
 * Usa aggregation queries (count) — eficiente, no descarga documentos.
 */
export async function adminGetHomeStats(): Promise<{
  totalProyectos: number;
  totalMunicipios: number;
  totalComunidades: number;
}> {
  try {
    const db = getAdminDb();
    const [proySnap, munSnap, comSnap] = await Promise.all([
      db.collection(COL_PROYECTOS).where("esPublico", "==", true).count().get(),
      db.collection(COL_MUNICIPIOS).count().get(),
      db.collection("comunidades").count().get(),
    ]);
    return {
      totalProyectos:   proySnap.data().count ?? 0,
      totalMunicipios:  munSnap.data().count  ?? 0,
      totalComunidades: comSnap.data().count  ?? 0,
    };
  } catch {
    // Si count() falla (índice inexistente u otro error), fallback a conteo manual
    try {
      const db = getAdminDb();
      const [proy, mun, com] = await Promise.all([
        db.collection(COL_PROYECTOS).where("esPublico", "==", true).get(),
        db.collection(COL_MUNICIPIOS).get(),
        db.collection("comunidades").get(),
      ]);
      return {
        totalProyectos:   proy.size,
        totalMunicipios:  mun.size,
        totalComunidades: com.size,
      };
    } catch {
      return { totalProyectos: 0, totalMunicipios: 0, totalComunidades: 0 };
    }
  }
}

/**
 * Devuelve los municipios que tienen proyectos públicos, con su cantidad.
 * Usado por el mapa de cobertura territorial en la home del sitio web.
 * Formato: [{ id, nombre, cantidadProyectos, ubicacion? }]
 */
export async function adminGetMunicipiosConProyectos(): Promise<
  Array<{ id: string; nombre: string; cantidadProyectos: number; ubicacion?: { lat?: number; lng?: number } }>
> {
  const db = getAdminDb();

  // Traer proyectos públicos y municipios en paralelo
  const [proySnap, munSnap] = await Promise.all([
    db.collection(COL_PROYECTOS).where("esPublico", "==", true).get().catch(() =>
      db.collection(COL_PROYECTOS).get()
    ),
    db.collection(COL_MUNICIPIOS).get(),
  ]);

  // Mapa id → datos del municipio (nombre + ubicación)
  const municipioData: Record<string, { nombre: string; ubicacion?: { lat?: number; lng?: number } }> = {};
  for (const doc of munSnap.docs) {
    const d = doc.data() as Record<string, unknown>;
    const ub = (d.ubicacion ?? {}) as Record<string, number>;
    municipioData[doc.id] = {
      nombre: (d.nombre as string) ?? doc.id,
      ubicacion: {
        lat: typeof ub.lat === "number" ? ub.lat : undefined,
        lng: typeof ub.lng === "number" ? ub.lng : undefined,
      },
    };
  }

  // Contar proyectos por municipio
  const conteo: Record<string, number> = {};
  for (const doc of proySnap.docs) {
    const d = doc.data() as Record<string, unknown>;
    const ids = Array.isArray(d.municipioIds) ? (d.municipioIds as string[]) : [];
    for (const id of ids) {
      conteo[id] = (conteo[id] ?? 0) + 1;
    }
  }

  // Construir resultado solo para municipios con al menos 1 proyecto
  return Object.entries(conteo)
    .filter(([, count]) => count > 0)
    .map(([id, count]) => ({
      id,
      nombre: municipioData[id]?.nombre ?? id,
      cantidadProyectos: count,
      ubicacion: municipioData[id]?.ubicacion,
    }))
    .sort((a, b) => b.cantidadProyectos - a.cantidadProyectos);
}

export async function adminGetTiposProyecto(): Promise<Record<string, string>> {
  try {
    const db = getAdminDb();
    const snap = await db.collection(COL_TIPOS).get();
    const map: Record<string, string> = {};
    snap.docs.forEach((doc) => {
      const d = doc.data();
      map[doc.id] = (d.nombre as string) ?? doc.id;
    });
    return map;
  } catch {
    return {};
  }
}
