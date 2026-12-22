/**
 * Lectura de colecciones públicas de SEMTA desde el servidor.
 *
 * Con claves de administrador usa el Admin SDK; sin ellas (así corre el sitio
 * publicado) usa la lectura pública que permite `firestore.rules`. Si falla,
 * lanza el error: quien llama decide qué mostrar.
 */
import { getAdminDb, isFirebaseAdminConfigured } from "./admin";
import { db } from "./config";

export interface DocumentoPublico {
  id: string;
  data: () => Record<string, unknown>;
}

export async function leerColeccionPublica(
  nombre: string,
  filtros: Record<string, boolean> = {},
): Promise<DocumentoPublico[]> {
  if (isFirebaseAdminConfigured()) {
    let consulta: FirebaseFirestore.Query = getAdminDb().collection(nombre);
    for (const [campo, valor] of Object.entries(filtros)) {
      consulta = consulta.where(campo, "==", valor);
    }
    return (await consulta.get()).docs;
  }

  const { collection, getDocs, query, where } = await import("firebase/firestore");
  const condiciones = Object.entries(filtros).map(([campo, valor]) => where(campo, "==", valor));
  return (await getDocs(query(collection(db, nombre), ...condiciones))).docs;
}
