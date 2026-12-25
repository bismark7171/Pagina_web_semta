"use server";

import { allowPublicSubmission } from "@/lib/services/publicSubmissionLimit";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { guardarMensajePublico, puedeGuardarSinClaves } from "@/lib/firebase/mensajesPublicos";

/** Nadie escribe nombre, correo y mensaje en menos de 3 segundos: eso lo hace un programa. */
// (Sin "export": un archivo "use server" solo puede exportar funciones async.)
const TIEMPO_MINIMO_MS = 3000;

export async function enviarMensajeContacto(formData: {
  nombre: string;
  email: string;
  telefono: string;
  asunto: string;
  mensaje: string;
  /** Campo trampa oculto (useTrampaBots): una persona lo deja vacío. */
  sitioWeb?: string;
  /** Milisegundos desde que se abrió el formulario. */
  tiempoMs?: number;
}) {
  try {
    const limits = { nombre: 150, email: 254, telefono: 50, asunto: 200, mensaje: 5000 };
    if (
      !formData ||
      Object.entries(limits).some(([key, max]) => {
        const value = formData[key as keyof typeof limits];
        return typeof value !== "string" || value.length > max;
      })
    )
      return { success: false, error: "Revisa los campos y la longitud del mensaje." };

    // Trampa anti-bots: se responde "enviado" sin guardar, para que el programa no aprenda a evitarla.
    if (typeof formData.sitioWeb === "string" && formData.sitioWeb.trim()) return { success: true };
    if (typeof formData.tiempoMs !== "number" || !(formData.tiempoMs >= TIEMPO_MINIMO_MS)) {
      return { success: false, error: "Espera unos segundos y vuelve a enviar." };
    }

    const clean = {
      nombre: formData.nombre.trim(),
      email: formData.email.trim().toLowerCase(),
      telefono: formData.telefono.trim(),
      asunto: formData.asunto.trim(),
      mensaje: formData.mensaje.trim(),
    };
    if (!clean.nombre || !clean.mensaje || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) {
      return { success: false, error: "Por favor, completa los campos requeridos." };
    }

    const conClaves = isFirebaseAdminConfigured();
    if (!conClaves && !puedeGuardarSinClaves()) {
      return {
        success: false,
        error:
          "No podemos recibir el mensaje en este momento. Conserva tus datos e inténtalo más tarde.",
      };
    }

    if (!(await allowPublicSubmission("contact")))
      return { success: false, error: "Espera un minuto antes de volver a enviar." };

    // Guardar en la colección 'mensajes_contacto'
    const nuevo = { ...clean, fechaEnvio: new Date().toISOString(), leido: false as const };
    if (conClaves) {
      await getAdminDb().collection("mensajes_contacto").add(nuevo);
    } else {
      await guardarMensajePublico(nuevo);
    }

    return { success: true };
  } catch (error) {
    console.error("Error al guardar el mensaje de contacto:", error);
    return { success: false, error: "Ocurrió un error al enviar el mensaje. Inténtalo de nuevo." };
  }
}
