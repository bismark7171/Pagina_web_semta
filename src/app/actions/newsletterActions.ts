"use server";

import { createHash } from "node:crypto";
import { allowPublicSubmission } from "@/lib/services/publicSubmissionLimit";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export async function subscribeToNewsletter(formData: FormData) {
  try {
    const email = formData.get("email")?.toString().trim().toLowerCase();

    if (!email) {
      return { success: false, error: "Por favor, ingresa tu correo electrónico." };
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email.length > 254 || !emailRegex.test(email)) {
      return { success: false, error: "El correo electrónico no es válido." };
    }

    if (!isFirebaseAdminConfigured()) {
      return {
        success: false,
        error: "La suscripción no está disponible en este momento. Inténtalo más tarde.",
      };
    }

    if (!(await allowPublicSubmission("newsletter")))
      return { success: false, error: "Espera un minuto antes de volver a enviar." };
    const db = getAdminDb();
    const collectionRef = db.collection("newsletter_subscribers");

    // Check if the email already exists
    const existing = await collectionRef.where("email", "==", email).get();

    if (!existing.empty) {
      return { success: false, error: "Este correo ya está suscrito." };
    }

    // Save to Firestore
    await collectionRef.doc(createHash("sha256").update(email).digest("hex")).create({
      email,
      fechaSuscripcion: new Date().toISOString(),
      activo: true,
    });

    return { success: true };
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error.code === 6 || error.code === "already-exists")
    ) {
      return { success: false, error: "Este correo ya está suscrito." };
    }
    console.error("Error al suscribirse al boletín:", error);
    return { success: false, error: "Ocurrió un error. Inténtalo de nuevo." };
  }
}
