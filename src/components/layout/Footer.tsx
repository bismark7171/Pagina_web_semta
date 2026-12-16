import React from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Logo } from "@/components/ui/Logo";
import { footerColumns } from "@/data/footer";
import { siteDetails } from "@/data/siteDetails";
import NewsletterForm from "./NewsletterForm";
import { getSiteConfig } from "@/lib/siteConfig";

// Redes de respaldo — se muestran si Firebase no tiene URLs configuradas
const REDES_FALLBACK = [
  { name: "Facebook", href: "https://facebook.com/semtabolivia", icon: "facebook" },
  { name: "YouTube", href: "https://youtube.com/@semtabolivia", icon: "youtube" },
  { name: "Instagram", href: "https://instagram.com/semtabolivia", icon: "instagram" },
  { name: "LinkedIn", href: "https://linkedin.com/company/semtabolivia", icon: "linkedin" },
  {
    name: "Facebook Achocalla",
    href: "https://www.facebook.com/CasadeCampoSemtaAchocalla",
    icon: "cottage",
  },
];

export default async function Footer() {
  const currentYear = new Date().getFullYear();
  const { contacto, redes } = await getSiteConfig();
  // Usar redes de Firebase si tienen URLs válidas, si no usar el fallback completo
  const redesMostrar = redes.length > 0 ? redes : REDES_FALLBACK;

  // Coordenadas de SEMTA Achocalla (zona Mullacani) para OpenStreetMap
  const mapSrc =
    "https://www.openstreetmap.org/export/embed.html?bbox=-68.1800,-16.6200,-68.1500,-16.6000&layer=mapnik&marker=-16.6100,-68.1650";
  const mapLink =
    contacto.mapaUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contacto.direccion || "Achocalla La Paz Bolivia")}`;

  return (
    <footer className="border-t border-bosque bg-bosque text-white transition-colors">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.25fr]">
          {/* Columna Institucional */}
          <div className="space-y-5">
            <Logo variant="light" />
            <p className="max-w-sm text-body-sm leading-relaxed text-white/80">
              {siteDetails.siteDescription}
            </p>

            {/* Mapa embebido OpenStreetMap — gratis, sin API key */}
            <div className="overflow-hidden rounded-xl border border-white/10">
              <iframe
                src={mapSrc}
                width="100%"
                height="140"
                loading="lazy"
                title="Ubicación SEMTA en el mapa"
                className="block w-full"
                style={{ border: 0 }}
              />
            </div>

            <div className="space-y-2 text-body-xs text-white/80">
              <p className="flex items-start gap-2">
                <MaterialIcon
                  name="place"
                  className="mt-0.5 shrink-0 text-[16px] text-primary-fixed"
                />
                <span>
                  {contacto.direccion}
                  {contacto.ciudad ? `, ${contacto.ciudad}` : ""}
                </span>
              </p>
              <Link
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-6 inline-flex items-center gap-1 text-primary-fixed underline underline-offset-2 hover:text-white transition-colors"
              >
                <MaterialIcon name="open_in_new" className="text-[13px]" />
                Ver en Google Maps
              </Link>
              <p className="flex items-center gap-2">
                <MaterialIcon name="phone" className="shrink-0 text-[16px] text-primary-fixed" />
                <span>{contacto.telefono}</span>
              </p>
              <p className="flex items-center gap-2">
                <MaterialIcon name="mail" className="shrink-0 text-[16px] text-primary-fixed" />
                <span>{contacto.email}</span>
              </p>
            </div>

            {/* Redes sociales */}
            <div className="flex flex-wrap gap-3 pt-1">
              {redesMostrar.map((social) => (
                <Link
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-primary-fixed hover:text-bosque"
                  aria-label={`Visitar ${social.name}`}
                >
                  <MaterialIcon name={social.icon} className="text-[18px]" />
                </Link>
              ))}
            </div>
          </div>

          {/* Columnas de navegación */}
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h4 className="font-headline-sm text-label-caps uppercase tracking-wider text-primary-fixed">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-body-sm text-white/80 transition-colors hover:text-white hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Columna Newsletter */}
          <NewsletterForm />
        </div>

        {/* Barra inferior */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/20 pt-8 text-body-xs text-white/60 sm:flex-row">
          <p>
            &copy; {currentYear} SEMTA - Servicios Múltiples de Tecnologías Apropiadas. Personería
            Jurídica reconocida. Bolivia.
          </p>

          <div className="flex items-center gap-4">
            <Link href="/transparencia" className="hover:text-white">
              Rendición de Cuentas
            </Link>
            <span>&middot;</span>
            <Link href="/verificar-certificado" className="hover:text-white">
              Verificador QR
            </Link>
            <span>&middot;</span>
            <Link href="/privacidad" className="hover:text-white">
              Privacidad
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
