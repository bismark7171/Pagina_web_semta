import AyudaRapida from "@/components/layout/AyudaRapida";
import { respuestasAyuda } from "@/data/ayudaRapida";
import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";

/**
 * Botón flotante "Ayuda rápida": respuestas fijas a las dudas comunes y, al final,
 * contacto con una persona. Dirección, horario, WhatsApp y correo salen de
 * Configuración web de SEMTA; el WhatsApp solo se ofrece si el número es usable.
 */
export default async function AyudaFlotante() {
  const { contacto } = await getSiteConfig();
  const numero = numeroWhatsApp(contacto);
  return (
    <AyudaRapida
      respuestas={respuestasAyuda(contacto)}
      numero={numero.length >= 8 ? numero : ""}
      email={contacto.email}
    />
  );
}
