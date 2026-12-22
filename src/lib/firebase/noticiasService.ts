/**
 * noticiasService.ts
 * Lee noticias institucionales públicas desde Firestore.
 * Mismo patrón que bibliotecaService.ts — colección "noticias", campo esPublico.
 *
 * Campos esperados en Firestore (colección: noticias):
 *   titulo, resumen, categoria, fecha (ISO YYYY-MM-DD o Timestamp),
 *   imagen (URL), alt, urlExterna?, fuente?, contenido? (array de strings), esPublico
 */

import { getPublicDocuments } from "./publicDataService";
import { normalizeImageUrl } from "@/lib/images";
import type { NoticiaItem } from "@/data/noticias";

// ─── Tipo Firestore ───────────────────────────────────────────────────────────

export interface FirestoreNoticia {
  _docId: string;
  id: string;
  titulo: string;
  resumen: string;
  categoria: string;
  fecha: string; // ISO YYYY-MM-DD
  imagen: string;
  alt: string;
  urlExterna?: string;
  fuente?: string;
  contenido?: string[];
  esPublico: boolean;
}

// ─── Parser ───────────────────────────────────────────────────────────────────

function parseDate(raw: unknown): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  if (typeof raw === "string") return raw.slice(0, 10);
  if (typeof (raw as { toDate?: () => Date }).toDate === "function") {
    return (raw as { toDate: () => Date }).toDate().toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

function fromNoticiaDoc(doc: {
  id: string;
  data: () => Record<string, unknown>;
}): FirestoreNoticia {
  const d = doc.data();
  return {
    _docId: doc.id,
    id: (d.id as string) ?? doc.id,
    titulo: (d.titulo as string) ?? "",
    resumen: (d.resumen as string) ?? "",
    categoria: (d.categoria as string) ?? "Institucional",
    fecha: parseDate(d.fecha),
    imagen: (d.imagen as string) ?? "",
    alt: (d.alt as string) ?? (d.titulo as string) ?? "",
    urlExterna: (d.urlExterna as string) ?? undefined,
    fuente: (d.fuente as string) ?? undefined,
    contenido: Array.isArray(d.contenido) ? (d.contenido as string[]) : undefined,
    esPublico: d.esPublico === true,
  };
}

// ─── Adaptador al formato UI (NoticiaItem) ─────────────────────────────────

export function adaptNoticia(n: FirestoreNoticia): NoticiaItem {
  return {
    id: n.id || n._docId,
    titulo: n.titulo,
    resumen: n.resumen,
    categoria: n.categoria,
    fecha: n.fecha,
    // Enlaces de Drive o sitios no permitidos romperían la página sin esto.
    imagen: normalizeImageUrl(n.imagen),
    alt: n.alt,
    urlExterna: n.urlExterna,
    fuente: n.fuente,
    contenido: n.contenido,
  };
}

// ─── Servicio público ─────────────────────────────────────────────────────────

/**
 * Obtiene noticias públicas ordenadas por fecha (más recientes primero).
 * Si Firebase no está disponible devuelve [] — la página usa el fallback estático.
 */
export async function getNoticiasPublicas(): Promise<NoticiaItem[]> {
  const docs = await getPublicDocuments<FirestoreNoticia>("noticias", fromNoticiaDoc, {
    orderByField: "fecha",
    orderDirection: "desc",
  });
  return docs.map(adaptNoticia);
}
