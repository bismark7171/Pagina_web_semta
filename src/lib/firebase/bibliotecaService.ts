/**
 * bibliotecaService.ts
 * Servicio para obtener libros públicos desde Firestore usando Client SDK.
 * Espejo de adminBibliotecaService.ts pero usando el servicio genérico público.
 */

import { getPublicDocuments, getPublicDocumentById } from "./publicDataService";

// ─── Tipos ────────────────────────────────────────────────────────────────────

export interface FirestoreLibro {
  _docId: string;
  id: string;
  titulo: string;
  autor: string;
  descripcion: string;
  urlPdf: string;
  urlPortada: string | null;
  categoria: string;
  fechaPublicacion: string; // ISO string
  fechaCreacion: string; // ISO string
  numeroPaginas: number;
  idioma: string;
  etiquetas: string[];
  esPublico: boolean;
  creadoPor: string;
}

// ─── Parser ───────────────────────────────────────────────────────────────────

function parseDate(raw: unknown): string {
  if (!raw) return new Date().toISOString();
  if (typeof raw === "string") return raw;
  if (typeof (raw as { toDate?: () => Date }).toDate === "function") {
    return (raw as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function fromLibroDoc(doc: { id: string; data: () => Record<string, unknown> }): FirestoreLibro {
  const d = doc.data();

  return {
    _docId: doc.id,
    id: (d.id as string) ?? doc.id,
    titulo: (d.titulo as string) ?? "",
    autor: (d.autor as string) ?? "",
    descripcion: (d.descripcion as string) ?? "",
    urlPdf: (d.urlPdf as string) ?? "",
    urlPortada: (d.urlPortada as string | null) ?? null,
    categoria: (d.categoria as string) ?? "Otro",
    fechaPublicacion: parseDate(d.fechaPublicacion),
    fechaCreacion: parseDate(d.fechaCreacion),
    numeroPaginas:
      typeof d.numeroPaginas === "number" ? d.numeroPaginas : Number(d.numeroPaginas) || 0,
    idioma: (d.idioma as string) ?? "Español",
    etiquetas: Array.isArray(d.etiquetas) ? (d.etiquetas as string[]) : [],
    esPublico: d.esPublico === true,
    creadoPor: (d.creadoPor as string) ?? "",
  };
}

// ─── Servicios públicos ───────────────────────────────────────────────────────

/**
 * Obtiene todos los libros públicos ordenados por fecha de creación (más recientes primero).
 * Usa el servicio genérico con caché automático.
 */
export async function getLibrosPublicos(): Promise<FirestoreLibro[]> {
  return getPublicDocuments<FirestoreLibro>("libros", fromLibroDoc, {
    orderByField: "fechaCreacion",
    orderDirection: "desc",
  });
}

/**
 * Obtiene un libro público por su ID.
 */
export async function getLibroById(id: string): Promise<FirestoreLibro | null> {
  return getPublicDocumentById<FirestoreLibro>("libros", id, fromLibroDoc);
}

/**
 * Obtiene libros filtrados por categoría.
 * Nota: Por ahora trae todos y filtra en memoria.
 * Si crece mucho, agregar query específico en publicDataService.
 */
export async function getLibrosPorCategoria(categoria: string): Promise<FirestoreLibro[]> {
  const todos = await getLibrosPublicos();
  return todos.filter((libro) => libro.categoria === categoria);
}
