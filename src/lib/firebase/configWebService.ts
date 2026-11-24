/**
 * src/lib/firebase/configWebService.ts
 * Lee configuración del sitio web desde Firestore (contacto y redes sociales).
 * Usa Client SDK - lectura pública sin autenticación.
 */

import { db } from "./config";
import { doc, getDoc } from "firebase/firestore";

const COL_CONFIG_SITIO = "configuracion_sitio";

/** Modelo de contacto - coincide con ConfigContacto en Flutter */
export interface ConfigContacto {
  telefono: string;
  whatsapp: string;
  email: string;
  direccion: string;
  ciudad: string;
  horario: string;
  mapaUrl: string;
  updatedAt?: string;
}

/** Modelo de red social individual */
export interface RedSocial {
  activo: boolean;
  url: string;
  icono: string;
}

/** Modelo de redes sociales - coincide con ConfigRedesSociales en Flutter */
export interface ConfigRedesSociales {
  facebook: RedSocial;
  youtube: RedSocial;
  instagram: RedSocial;
  linkedin: RedSocial;
  twitter: RedSocial;
  tiktok: RedSocial;
  updatedAt?: string;
}

/**
 * Obtiene la configuración de contacto.
 * @returns ConfigContacto o null si no existe
 */
export async function getConfigContacto(): Promise<ConfigContacto | null> {
  try {
    const docRef = doc(db, COL_CONFIG_SITIO, "contacto");
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.warn("[configWebService] Documento contacto no existe");
      return null;
    }

    const data = docSnap.data();
    return {
      telefono: data.telefono || "",
      whatsapp: data.whatsapp || "",
      email: data.email || "",
      direccion: data.direccion || "",
      ciudad: data.ciudad || "",
      horario: data.horario || "",
      mapaUrl: data.mapaUrl || "",
      updatedAt: data.updatedAt || "",
    };
  } catch (err) {
    console.error("[configWebService] Error al obtener contacto:", err);
    return null;
  }
}

/**
 * Obtiene la configuración de redes sociales.
 * @returns ConfigRedesSociales o null si no existe
 */
export async function getConfigRedesSociales(): Promise<ConfigRedesSociales | null> {
  try {
    const docRef = doc(db, COL_CONFIG_SITIO, "redes_sociales");
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      console.warn("[configWebService] Documento redes_sociales no existe");
      return null;
    }

    const data = docSnap.data();

    // Helper para crear RedSocial con valores por defecto
    const crearRedSocial = (red: Partial<RedSocial> | null | undefined): RedSocial => ({
      activo: red?.activo ?? false,
      url: red?.url || "",
      icono: red?.icono || "",
    });

    return {
      facebook: crearRedSocial(data.facebook),
      youtube: crearRedSocial(data.youtube),
      instagram: crearRedSocial(data.instagram),
      linkedin: crearRedSocial(data.linkedin),
      twitter: crearRedSocial(data.twitter),
      tiktok: crearRedSocial(data.tiktok),
      updatedAt: data.updatedAt || "",
    };
  } catch (err) {
    console.error("[configWebService] Error al obtener redes sociales:", err);
    return null;
  }
}

/**
 * Obtiene ambas configuraciones de una sola vez.
 * Útil para cargar todo el footer de una sola llamada.
 */
export async function getConfigSitio(): Promise<{
  contacto: ConfigContacto | null;
  redes: ConfigRedesSociales | null;
}> {
  const [contacto, redes] = await Promise.all([getConfigContacto(), getConfigRedesSociales()]);

  return { contacto, redes };
}

// ─── Versión Admin SDK (server-side, compatible con ISR en TODAS las páginas) ──
// Usar en Server Components (Footer, layout) para que la revalidación sea
// consistente independientemente de qué página sirve el componente.

import { getAdminDb } from "./admin";

const COL = "configuracion_sitio";

export async function adminGetConfigSitio(): Promise<{
  contacto: ConfigContacto | null;
  redes: ConfigRedesSociales | null;
}> {
  try {
    const db = getAdminDb();
    const [contactoSnap, redesSnap] = await Promise.all([
      db.collection(COL).doc("contacto").get(),
      db.collection(COL).doc("redes_sociales").get(),
    ]);

    const contacto: ConfigContacto | null = contactoSnap.exists
      ? {
          telefono: (contactoSnap.data()?.telefono as string) ?? "",
          whatsapp: (contactoSnap.data()?.whatsapp as string) ?? "",
          email: (contactoSnap.data()?.email as string) ?? "",
          direccion: (contactoSnap.data()?.direccion as string) ?? "",
          ciudad: (contactoSnap.data()?.ciudad as string) ?? "",
          horario: (contactoSnap.data()?.horario as string) ?? "",
          mapaUrl: (contactoSnap.data()?.mapaUrl as string) ?? "",
        }
      : null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const crearRedSocial = (red: Partial<RedSocial> | null | undefined): RedSocial => ({
      activo: red?.activo ?? false,
      url: red?.url ?? "",
      icono: red?.icono ?? "",
    });

    const redes: ConfigRedesSociales | null = redesSnap.exists
      ? {
          facebook: crearRedSocial(redesSnap.data()?.facebook),
          youtube: crearRedSocial(redesSnap.data()?.youtube),
          instagram: crearRedSocial(redesSnap.data()?.instagram),
          linkedin: crearRedSocial(redesSnap.data()?.linkedin),
          twitter: crearRedSocial(redesSnap.data()?.twitter),
          tiktok: crearRedSocial(redesSnap.data()?.tiktok),
        }
      : null;

    return { contacto, redes };
  } catch {
    return { contacto: null, redes: null };
  }
}
