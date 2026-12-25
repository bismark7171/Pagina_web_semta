import React from "react";
import Image from "next/image";
import Link from "next/link";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Logo } from "@/components/ui/Logo";
import { footerColumns, footerDesarrollador, footerLegal } from "@/data/footer";
import { siteDetails } from "@/data/siteDetails";
import NewsletterForm from "./NewsletterForm";
import { EnlacePie } from "./EnlacePie";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";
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

  // Un solo estilo para todos los enlaces: cambian de color y avanzan, sin subrayado.
  const enlace =
    "inline-block rounded-sm transition duration-200 hover:text-primary-fixed motion-safe:hover:translate-x-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-fixed";
  const titulo = "font-headline-sm text-label-caps uppercase tracking-wider text-primary-fixed";
  const icono = "mt-0.5 shrink-0 text-[16px] text-primary-fixed";

  return (
    <footer className="border-t border-bosque bg-bosque text-white transition-colors">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          {/* Institución y redes */}
          <div className="space-y-5">
            <Logo variant="light" />
            <p className="max-w-sm text-body-sm leading-relaxed text-white/80">
              {siteDetails.siteDescription}
            </p>
            <div className="flex flex-wrap gap-3">
              {redesMostrar.map((social) => (
                <Link
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition duration-200 hover:bg-primary-fixed hover:text-bosque motion-safe:hover:-translate-y-1"
                  aria-label={`Visitar ${social.name}`}
                >
                  <MaterialIcon name={social.icon} className="text-[18px]" />
                </Link>
              ))}
            </div>
          </div>

          {/* Columnas de navegación */}
          {footerColumns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className={titulo}>{col.title}</h3>
              <ul className="mt-4 space-y-3 text-body-sm text-white/80">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <EnlacePie href={link.href} className={enlace}>
                      {link.label}
                    </EnlacePie>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Contacto */}
          <div>
            <h3 className={titulo}>Contacto</h3>
            <ul className="mt-4 space-y-3 text-body-sm text-white/80">
              <li className="flex items-start gap-2">
                <MaterialIcon name="place" className={icono} />
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={enlace}
                  aria-label="Ver en Google Maps: ubicación de SEMTA"
                >
                  {contacto.direccion}
                  {ciudad ? `, ${ciudad}` : ""}
                </a>
              </li>
              {contacto.telefono && (
                <li className="flex items-start gap-2">
                  <MaterialIcon name="phone" className={icono} />
                  <a href={`tel:${contacto.telefono.replace(/[^\d+]/g, "")}`} className={enlace}>
                    {contacto.telefono}
                  </a>
                </li>
              )}
              {whatsapp && (
                <li className="flex items-start gap-2">
                  <MaterialIcon name="chat" className={icono} />
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={enlace}
                  >
                    WhatsApp {contacto.whatsapp || contacto.telefono}
                  </a>
                </li>
              )}
              {contacto.email && (
                <li className="flex items-start gap-2">
                  <MaterialIcon name="mail" className={icono} />
                  <a href={`mailto:${contacto.email}`} className={enlace}>
                    {contacto.email}
                  </a>
                </li>
              )}
              {contacto.horario && (
                <li className="flex items-start gap-2">
                  <MaterialIcon name="schedule" className={icono} />
                  <span>{contacto.horario}</span>
                </li>
              )}
              <li>
                <Link href="/contacto" className={`${enlace} font-semibold text-white`}>
                  Escríbenos
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Boletín: solo se ofrece donde el servidor puede guardar la suscripción */}
        {isFirebaseAdminConfigured() && (
          <div className="mt-12 rounded-2xl border border-white/15 bg-white/5 p-6">
            <NewsletterForm />
          </div>
        )}

        {/* Barra inferior */}
        <div className="mt-8 flex flex-col items-center gap-4 border-t border-white/20 pt-8 text-center text-body-xs text-white/60 lg:flex-row lg:justify-between lg:pr-20 lg:text-left">
          <p>
            &copy; {currentYear} SEMTA - Servicios Múltiples de Tecnologías Apropiadas. Personería
            Jurídica reconocida. Bolivia.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            {footerLegal.map((link) => (
              <EnlacePie key={link.href} href={link.href} className={enlace}>
                {link.label}
              </EnlacePie>
            ))}
            <a
              href={footerDesarrollador.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Desarrollado por ${footerDesarrollador.nombre} (abre su sitio web)`}
              className="group inline-flex items-center gap-2 rounded-md text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-fixed"
            >
              <span>Desarrollado por</span>
              <Image
                src={footerDesarrollador.logo}
                alt=""
                width={footerDesarrollador.ancho}
                height={footerDesarrollador.alto}
                className="h-10 w-auto opacity-90 transition-opacity group-hover:opacity-100"
              />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
