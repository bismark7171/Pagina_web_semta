/**
 * publicDataService.ts
 * Servicio GENÉRICO para obtener documentos públicos de cualquier colección Firestore.
 * Usa Firebase Client SDK - no requiere secretos en Vercel.
 *
 * USO:
 *   const libros = await getPublicDocuments<FirestoreLibro>("libros", fromLibroDoc);
 *   const proyectos = await getPublicDocuments<FirestoreProject>("proyectos", fromProjectDoc);
 */

import { cache } from "react";
import { db } from "./config";
import { collection, query, where, getDocs, orderBy, QueryConstraint } from "firebase/firestore";

/**
 * Obtiene todos los documentos con esPublico === true de una colección.
 *
 * @param collectionName - Nombre de la colección en Firestore
 * @param parser - Función que convierte un documento de Firestore al tipo T
 * @param options - Opciones de consulta (orderBy, limit, etc.)
 * @returns Array de documentos parseados del tipo T
 */
export const getPublicDocuments = cache(
  async <T>(
    collectionName: string,
    parser: (doc: { id: string; data: () => Record<string, unknown> }) => T,
    options?: {
      orderByField?: string;
      orderDirection?: "asc" | "desc";
      maxItems?: number;
    },
  ): Promise<T[]> => {
    try {
      // Construir query base: solo documentos públicos
      const constraints: QueryConstraint[] = [where("esPublico", "==", true)];

      // Agregar ordenamiento si se especifica
      if (options?.orderByField) {
        constraints.push(orderBy(options.orderByField, options.orderDirection ?? "desc"));
      }

      const q = query(collection(db, collectionName), ...constraints);
      const snap = await getDocs(q);

      let docs = snap.docs.map(parser);

      // Limitar cantidad si se especifica
      if (options?.maxItems && options.maxItems > 0) {
        docs = docs.slice(0, options.maxItems);
      }

      console.log(
        `✅ [publicDataService] Cargados ${docs.length} documentos de "${collectionName}"`,
      );
      return docs;
    } catch (error) {
      // Si falla orderBy por falta de índice, intentar sin ordenar
      if (error instanceof Error && error.message.includes("index")) {
        console.warn(
          `⚠️ [publicDataService] Falta índice en "${collectionName}", reintentando sin orderBy...`,
        );
        try {
          const q = query(collection(db, collectionName), where("esPublico", "==", true));
          const snap = await getDocs(q);
          const docs = snap.docs.map(parser);

          // Ordenar en memoria si se especificó un campo
          if (options?.orderByField) {
            docs.sort((a, b) => {
              const aVal = (a as Record<string, unknown>)[options.orderByField!];
              const bVal = (b as Record<string, unknown>)[options.orderByField!];

              if (typeof aVal === "string" && typeof bVal === "string") {
                return options.orderDirection === "asc"
                  ? aVal.localeCompare(bVal)
                  : bVal.localeCompare(aVal);
              }

              if (aVal instanceof Date && bVal instanceof Date) {
                return options.orderDirection === "asc"
                  ? aVal.getTime() - bVal.getTime()
                  : bVal.getTime() - aVal.getTime();
              }

              return 0;
            });
          }

          if (options?.maxItems && options.maxItems > 0) {
            return docs.slice(0, options.maxItems);
          }

          console.log(
            `✅ [publicDataService] Cargados ${docs.length} documentos de "${collectionName}" (sin índice)`,
          );
          return docs;
        } catch (fallbackError) {
          console.error(
            `❌ [publicDataService] Error en fallback de "${collectionName}":`,
            fallbackError,
          );
          return [];
        }
      }

      console.error(`❌ [publicDataService] Error cargando "${collectionName}":`, error);
      return [];
    }
  },
);

/**
 * Obtiene UN SOLO documento por ID de una colección.
 *
 * @param collectionName - Nombre de la colección en Firestore
 * @param docId - ID del documento
 * @param parser - Función que convierte un documento de Firestore al tipo T
 * @returns Documento parseado o null si no existe
 */
export async function getPublicDocumentById<T>(
  collectionName: string,
  docId: string,
  parser: (doc: { id: string; data: () => Record<string, unknown> }) => T,
): Promise<T | null> {
  try {
    const { doc: firestoreDoc, getDoc } = await import("firebase/firestore");
    const docRef = firestoreDoc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.warn(`⚠️ [publicDataService] Documento "${docId}" no existe en "${collectionName}"`);
      return null;
    }

    const data = docSnap.data();

    // Verificar que sea público
    if (data.esPublico !== true) {
      console.warn(
        `⚠️ [publicDataService] Documento "${docId}" en "${collectionName}" no es público`,
      );
      return null;
    }

    return parser(docSnap as { id: string; data: () => Record<string, unknown> });
  } catch (error) {
    console.error(
      `❌ [publicDataService] Error obteniendo documento "${docId}" de "${collectionName}":`,
      error,
    );
    return null;
  }
}
