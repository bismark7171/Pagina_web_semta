import type { Metadata } from "next";
import ContactoForm from "@/components/forms/ContactoForm";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";
import SectionHero from "@/components/ui/SectionHero";
import MapaUbicacion from "@/components/ui/MapaUbicacion";

export const metadata: Metadata = {
  title: "Contacto y Ubicación",
  description:
    "Comunícate con el equipo de SEMTA en Sopocachi, La Paz. Consultas sobre proyectos, biblioteca, cursos o reserva de espacios.",
};

export const revalidate = 60;

export default async function ContactoPage() {
  const { contacto } = await getSiteConfig();
  const whatsapp = numeroWhatsApp(contacto);
  const direccionMapa =
    contacto.ciudad && !contacto.direccion.toLowerCase().includes(contacto.ciudad.toLowerCase())
      ? `${contacto.direccion}, ${contacto.ciudad}`
      : contacto.direccion;
  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Contacto" }]}
        ruta="/contacto"
        icono="mail"
        etiqueta="Canales de Contacto"
        titulo="Ponte en Contacto con Nosotros"
        descripcion="Estamos atentos a tus consultas sobre investigación aplicada, asistencia técnica comunitaria, biblioteca o visita a Casa SEMTA Achocalla."
      />

      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        {/* Información directa */}
        <div className="space-y-8">
          <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-8 shadow-sm space-y-6">
            <h2 className="font-headline-md text-xl font-bold text-on-surface">Oficina Central</h2>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MaterialIcon name="place" className="text-xl" />
                </span>
                <div>
                  <p className="font-bold text-label-md text-on-surface">Dirección</p>
                  <p className="text-body-sm text-on-surface-variant">{contacto.direccion}</p>
                  {direccionMapa !== contacto.direccion && (
                    <p className="text-body-xs text-on-surface-variant/70">{contacto.ciudad}</p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MaterialIcon name="phone" className="text-xl" />
                </span>
                <div>
                  <p className="font-bold text-label-md text-on-surface">Teléfono / WhatsApp</p>
                  {contacto.telefono && (
                    <a
                      href={`tel:${contacto.telefono.replace(/[^\d+]/g, "")}`}
                      className="block text-body-sm text-on-surface-variant hover:text-primary"
                    >
                      {contacto.telefono}
                    </a>
                  )}
                  {contacto.whatsapp && contacto.whatsapp !== contacto.telefono && (
                    <p className="text-body-sm text-on-surface-variant">
                      WhatsApp: {contacto.whatsapp}
                    </p>
                  )}
                  <p className="text-body-xs text-on-surface-variant/70">
                    {contacto.horario || "Lun - Vie: 08:30 a 17:30"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MaterialIcon name="mail" className="text-xl" />
                </span>
                <div>
                  <p className="font-bold text-label-md text-on-surface">Correo Electrónico</p>
                  <a
                    href={`mailto:${contacto.email}`}
                    className="block text-body-sm text-on-surface-variant hover:text-primary"
                  >
                    {contacto.email}
                  </a>
                  <p className="text-body-xs text-on-surface-variant/70">
                    Respuesta promedio en 24h hábiles
                  </p>
                </div>
              </div>
            </div>

            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=Hola%20SEMTA,%20tengo%20una%20consulta`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-label-md font-bold text-on-primary transition-colors hover:bg-primary/90"
              >
                <MaterialIcon name="chat" className="text-[18px]" />
                Abrir WhatsApp
              </a>
            )}
          </div>
        </div>

        {/* Formulario */}
        <ContactoForm />
      </div>

      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop pb-16">
        <MapaUbicacion direccion={direccionMapa} enlace={contacto.mapaUrl} />
      </div>
    </div>
  );
}
