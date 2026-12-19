/**
 * Única fuente de contacto y redes del sitio. Se administran en SEMTA
 * (Configuración web) y se guardan en Firestore `configuracion_sitio`.
 *
 * Lee con Admin SDK; si el servidor no tiene credenciales o falla, usa la
 * lectura pública. Los datos estáticos solo cubren campos vacíos.
 */
import { adminGetConfigSitio, getConfigSitio } from "@/lib/firebase";
import { footerContact } from "@/data/footer";
import type { ConfigContacto, ConfigRedesSociales } from "@/lib/firebase/configWebService";

export interface SiteSocial {
  name: string;
  href: string;
  icon: string;
}

export interface SiteConfig {
  contacto: ConfigContacto;
  redes: SiteSocial[];
  /**
   * true cuando SEMTA ya guardó la configuración de redes. Entonces `redes` es la
   * verdad (aunque esté vacía); solo si es false el sitio puede usar un respaldo.
   */
  redesDefinidas: boolean;
}

const REDES = [
  ["facebook", "Facebook", "facebook"],
  ["twitter", "Twitter / X", "x"],
  ["youtube", "YouTube", "youtube"],
  ["instagram", "Instagram", "instagram"],
  ["linkedin", "LinkedIn", "linkedin"],
  ["tiktok", "TikTok", "tiktok"],
] as const;

const CONTACTO_BASE: ConfigContacto = {
  telefono: "",
  whatsapp: "",
  email: "",
  direccion: "",
  ciudad: "",
  horario: "",
  mapaUrl: "",
  ...footerContact,
};

/** Solo redes activas y con enlace real: nunca se publica un "#". */
function redesActivas(redes: ConfigRedesSociales | null): SiteSocial[] {
  if (!redes) return [];
  return REDES.flatMap(([key, name, icon]) => {
    const red = redes[key];
    const href = red?.url?.trim() ?? "";
    return red?.activo && /^https?:\/\//i.test(href) ? [{ name, href, icon }] : [];
  });
}

export async function getSiteConfig(): Promise<SiteConfig> {
  let { contacto, redes } = await adminGetConfigSitio();
  if (!contacto || !redes) {
    const publica = await getConfigSitio();
    contacto = contacto ?? publica.contacto;
    redes = redes ?? publica.redes;
  }

  const conValor = Object.fromEntries(Object.entries(contacto ?? {}).filter(([, v]) => v));
  return {
    contacto: { ...CONTACTO_BASE, ...conValor },
    redes: redesActivas(redes),
    redesDefinidas: redes !== null,
  };
}

/** Número para enlaces wa.me (solo dígitos). */
export function numeroWhatsApp(contacto: ConfigContacto): string {
  const digitos = (contacto.whatsapp || contacto.telefono).replace(/\D/g, "");
  // Celular boliviano de 8 dígitos guardado sin código de país: wa.me lo necesita.
  return digitos.length === 8 && /^[67]/.test(digitos) ? `591${digitos}` : digitos;
}
