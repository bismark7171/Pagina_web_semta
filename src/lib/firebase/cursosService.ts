/**
 * src/lib/firebase/cursosService.ts
 * Lee cursos desde Firestore usando Firebase Admin (servidor).
 */

import { getAdminDb } from "./admin";

const COL_CURSOS = "cursos";

/** Curso crudo de Firestore — los derivados (duración, estado, fechas) los calcula el adapter. */
export interface FirestoreCurso {
  _docId?: string;
  id: string;
  nombre: string;
  descripcion?: string;
  modulos?: Array<string | { titulo: string; detalle?: string }>;
  fechaInicio?: string; // ISO
  fechaFin?: string; // ISO
  cargaHoraria?: number;
  plataforma?: string;
  activo?: boolean;
  esPublico?: boolean; // Si aparece en la web pública
  plantillaUrl?: string; // URL Cloudinary para fondo del certificado
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function fromAdminCursoDoc(doc: any): FirestoreCurso {
  const d = doc.data() as Record<string, unknown>;

  // Flutter escribe modulos como List<String> — normalizar al formato esperado
  const modulosRaw = Array.isArray(d.modulos) ? d.modulos : [];
  const modulos = modulosRaw.map((m: unknown) =>
    typeof m === "string" ? m : ((m as { titulo?: string }).titulo ?? String(m)),
  ) as string[];

  return {
    _docId: doc.id,
    id: (d.id as string) ?? doc.id,
    nombre: (d.nombre as string) ?? (d.titulo as string) ?? "",
    descripcion: (d.descripcion as string) ?? "",
    modulos,
    fechaInicio: (d.fechaInicio as string) ?? "",
    fechaFin: (d.fechaFin as string) ?? "",
    cargaHoraria: typeof d.cargaHoraria === "number" ? d.cargaHoraria : 40,
    plataforma: (d.plataforma as string) ?? "",
    activo:
      typeof d.activo === "boolean"
        ? d.activo
        : typeof d.estaActivo === "boolean"
          ? d.estaActivo
          : true,
    esPublico: typeof d.esPublico === "boolean" ? d.esPublico : false,
    plantillaUrl: (d.plantillaUrl as string) ?? undefined,
  };
}

export async function adminGetCursosActivos(): Promise<FirestoreCurso[]> {
  const db = getAdminDb();
  let snap;
  try {
    snap = await db.collection(COL_CURSOS).get();
  } catch (err) {
    console.warn("[cursosService] Error al consultar cursos:", err);
    return [];
  }
  return snap.docs.map(fromAdminCursoDoc);
}

/**
 * Obtiene cursos públicos (activo=true y esPublico=true).
 * Uso exclusivo desde páginas y servicios del servidor.
 * Usa Firebase Admin; no importar desde componentes cliente.
 */
export async function getCursosPublicos(): Promise<FirestoreCurso[]> {
  const db = getAdminDb();
  let snap;
  try {
    snap = await db
      .collection(COL_CURSOS)
      .where("activo", "==", true)
      .where("esPublico", "==", true)
      .get();
  } catch (err) {
    console.warn("[cursosService] Error al consultar cursos públicos:", err);
    return [];
  }
  return snap.docs.map(fromAdminCursoDoc);
}
