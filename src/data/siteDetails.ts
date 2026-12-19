import { aniosTrayectoria } from "@/lib/trayectoria";

/**
 * src/data/siteDetails.ts
 * Información institucional y metadatos globales del sitio SEMTA.
 */

/**
 * Dirección pública del sitio. Orden: NEXT_PUBLIC_SITE_URL (si se define a mano),
 * el dominio de producción que Vercel entrega solo en cada despliegue y, como
 * último respaldo, el dominio institucional. Así sitemap, robots y la vista previa
 * al compartir siempre apuntan al sitio que realmente está publicado.
 */
const dominioVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (dominioVercel ? `https://${dominioVercel}` : "https://semta-bolivia.org");

export const siteDetails = {
  siteName: "SEMTA",
  siteDescription: `${aniosTrayectoria()}+ años fortaleciendo la resiliencia agroecológica comunitaria, la seguridad hídrica y las tecnologías apropiadas en el Altiplano y Valles de Bolivia.`,
  siteUrl,
  metadata: {
    title: "SEMTA · Tecnologías Apropiadas y Agroecología Comunitaria en Bolivia",
    description: `${aniosTrayectoria()}+ años fortaleciendo la resiliencia agroecológica comunitaria, la seguridad hídrica y las tecnologías apropiadas en el Altiplano y Valles de Bolivia.`,
  },
  contacto: {
    email: "contacto@semta-bolivia.org",
    whatsapp: "79199735",
    direccion: "Av. Ecuador 2450, Sopocachi, La Paz - Bolivia",
    horario: "Lunes a Viernes: 08:30 – 17:00",
  },
  redes: [
    { nombre: "Facebook", url: "https://facebook.com/semtabolivia" },
    { nombre: "YouTube", url: "https://youtube.com/@semtabolivia" },
    { nombre: "Instagram", url: "https://instagram.com/semtabolivia" },
    { nombre: "LinkedIn", url: "https://linkedin.com/company/semtabolivia" },
  ],
};

export default siteDetails;
