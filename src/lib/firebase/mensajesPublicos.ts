/**
 * Guarda un mensaje de "Contáctanos" con la configuración pública de Firebase
 * (la misma que usan proyectos y biblioteca), sin claves secretas en Vercel.
 *
 * Quién puede crear y con qué campos lo decide `firestore.rules` del sistema
 * SEMTA: el visitante solo crea; leer y borrar es del administrador.
 */
import { firebaseConfig } from "./config";

export interface MensajeContactoNuevo {
  nombre: string;
  email: string;
  telefono: string;
  asunto: string;
  mensaje: string;
  fechaEnvio: string;
  leido: false;
}

export function puedeGuardarSinClaves(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY);
}

export async function guardarMensajePublico(mensaje: MensajeContactoNuevo): Promise<void> {
  const fields = Object.fromEntries(
    Object.entries(mensaje).map(([campo, valor]) => [
      campo,
      typeof valor === "boolean" ? { booleanValue: valor } : { stringValue: valor },
    ]),
  );
  const url =
    `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}` +
    `/databases/(default)/documents/mensajes_contacto?key=${firebaseConfig.apiKey}`;

  const respuesta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ fields }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!respuesta.ok) {
    throw new Error(`Firestore rechazó el mensaje (${respuesta.status})`);
  }
}
