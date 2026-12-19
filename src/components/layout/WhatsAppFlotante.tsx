import FloatingChat from "@/components/layout/FloatingChat";
import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";

/**
 * Botón flotante de WhatsApp. El número sale de Configuración web de SEMTA (el
 * mismo que el pie de página); si no hay un número usable, no se muestra.
 */
export default async function WhatsAppFlotante() {
  const { contacto } = await getSiteConfig();
  const numero = numeroWhatsApp(contacto);
  if (numero.length < 8) return null;
  return <FloatingChat numero={numero} />;
}
