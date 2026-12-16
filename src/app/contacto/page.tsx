import type { Metadata } from "next";
import ContactoForm from "@/components/forms/ContactoForm";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Contacto y Ubicación",
  description:
    "Comunícate con el equipo de SEMTA en Sopocachi, La Paz. Consultas sobre proyectos, biblioteca, cursos o reserva de espacios.",
};

export const revalidate = 60;

export default async function ContactoPage() {
  const { contacto } = await getSiteConfig();
  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        icono="mail"
        etiqueta="Canales de Contacto"
        titulo="Ponte en Contacto con Nosotros"
        descripcion="Estamos atentos a tus consultas sobre investigación aplicada, asistencia técnica comunitaria, biblioteca o visita a Casa SEMTA Achocalla."
      />

      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16 grid gap-12 lg:grid-cols-[1fr_1.3fr]">
        {/* Información directa */}
        <div className="space-y-8">
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 shadow-sm space-y-6">
            <h2 className="font-headline-md text-xl font-bold text-on-surface">
              Oficina Central y Casa SEMTA
            </h2>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MaterialIcon name="place" className="text-xl" />
                </span>
                <div>
                  <p className="font-bold text-label-md text-on-surface">Dirección</p>
                  <p className="text-body-sm text-on-surface-variant">{contacto.direccion}</p>
                  <p className="text-body-xs text-on-surface-variant/70">
                    {contacto.ciudad || "Sopocachi, La Paz - Bolivia"}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <MaterialIcon name="phone" className="text-xl" />
                </span>
                <div>
                  <p className="font-bold text-label-md text-on-surface">Teléfono / WhatsApp</p>
                  <p className="text-body-sm text-on-surface-variant">{contacto.telefono}</p>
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
                  <p className="text-body-sm text-on-surface-variant">{contacto.email}</p>
                  <p className="text-body-xs text-on-surface-variant/70">
                    Respuesta promedio en 24h hábiles
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6">
            <div className="flex items-center gap-3">
              <MaterialIcon name="support_agent" className="text-3xl text-primary" />
              <div>
                <h3 className="font-bold text-label-lg text-on-surface">
                  Atención Rápida por WhatsApp
                </h3>
                <p className="text-body-xs text-on-surface-variant">
                  Consulta directa con el equipo de recepción
                </p>
              </div>
            </div>
            <a
              href={`https://wa.me/${numeroWhatsApp(contacto)}?text=Hola%20SEMTA,%20tengo%20una%20consulta`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-label-md font-bold text-white hover:bg-primary/90 transition-colors"
            >
              <MaterialIcon name="chat" className="text-[18px]" />
              Abrir WhatsApp
            </a>
          </div>
        </div>

        {/* Formulario */}
        <ContactoForm />
      </div>
    </div>
  );
}
