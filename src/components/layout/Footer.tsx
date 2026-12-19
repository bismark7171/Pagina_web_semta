import React from "react";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Logo } from "@/components/ui/Logo";
import { footerColumns } from "@/data/footer";
import { siteDetails } from "@/data/siteDetails";
import NewsletterForm from "./NewsletterForm";
import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";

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
  const { contacto, redes, redesDefinidas } = await getSiteConfig();
  // SEMTA manda: si ya guardó sus redes se muestran solo las activas (aunque sea ninguna).
  // El respaldo solo aplica mientras nunca se haya configurado nada.
  const redesMostrar = redesDefinidas ? redes : REDES_FALLBACK;
  const whatsapp = numeroWhatsApp(contacto);
  const ciudad =
    contacto.ciudad && !contacto.direccion.toLowerCase().includes(contacto.ciudad.toLowerCase())
      ? contacto.ciudad
      : "";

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

            {/* Mapa — clic abre Google Maps, sin textos técnicos */}
            <a
              href={mapLink}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-xl border border-white/10 transition-opacity hover:opacity-90"
              aria-label="Ver en Google Maps: ubicación de SEMTA"
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d951.5!2d-68.165!3d-16.610!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTbCsDM2JzM2LjAiUyA2OMKwMDknNTQuMCJX!5e0!3m2!1ses!2sbo!4v1234567890"
                width="100%"
                height="140"
                loading="lazy"
                title="Ubicación SEMTA"
                className="block w-full pointer-events-none"
                style={{ border: 0 }}
                allowFullScreen={false}
              />
              {/* Overlay para bloquear interacción con el iframe y mostrar solo el mapa */}
              <div className="absolute inset-0 flex items-end justify-end p-2">
                <span className="rounded-full bg-black/60 px-2.5 py-1 text-label-xs text-white backdrop-blur-sm">
                  Ver en Google Maps ↗
                </span>
              </div>
            </a>

            <div className="space-y-2 text-body-xs text-white/80">
              <p className="flex items-start gap-2">
                <MaterialIcon
                  name="place"
                  className="mt-0.5 shrink-0 text-[16px] text-primary-fixed"
                />
                <span>
                  {contacto.direccion}
                  {ciudad ? `, ${ciudad}` : ""}
                </span>
              </p>
              {contacto.telefono && (
                <p className="flex items-center gap-2">
                  <MaterialIcon name="phone" className="shrink-0 text-[16px] text-primary-fixed" />
                  <a
                    href={`tel:${contacto.telefono.replace(/[^\d+]/g, "")}`}
                    className="hover:underline"
                  >
                    {contacto.telefono}
                  </a>
                </p>
              )}
              {whatsapp && (
                <p className="flex items-center gap-2">
                  <MaterialIcon name="chat" className="shrink-0 text-[16px] text-primary-fixed" />
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    WhatsApp {contacto.whatsapp || contacto.telefono}
                  </a>
                </p>
              )}
              {contacto.email && (
                <p className="flex items-center gap-2">
                  <MaterialIcon name="mail" className="shrink-0 text-[16px] text-primary-fixed" />
                  <a href={`mailto:${contacto.email}`} className="hover:underline">
                    {contacto.email}
                  </a>
                </p>
              )}
              {contacto.horario && (
                <p className="flex items-center gap-2">
                  <MaterialIcon
                    name="schedule"
                    className="shrink-0 text-[16px] text-primary-fixed"
                  />
                  <span>{contacto.horario}</span>
                </p>
              )}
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
              <h3 className="font-headline-sm text-label-caps uppercase tracking-wider text-primary-fixed">
                {col.title}
              </h3>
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
