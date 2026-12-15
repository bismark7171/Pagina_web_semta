import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { DisclosureSection } from "@/components/ui/DisclosureSection";
import ContactoForm from "@/components/forms/ContactoForm";
import ReservasChatInterface from "@/components/reservas/ReservasChatInterface";
import EspacioCard from "@/components/casa-semta/EspacioCard";
import { getEspacios } from "@/lib/tarifas";
export const metadata: Metadata = {
  title: "Reservar un espacio · Casa SEMTA",
  description:
    "Consulta disponibilidad de auditorio, salas y hospedaje. SEMTA revisará tu solicitud antes de confirmar la reserva.",
};
export default async function ReservasPage() {
  const espacios = await getEspacios();
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Casa SEMTA", href: "/casa-semta" },
          { label: "Reservas", href: "/reservas" },
        ]}
        badge={{ icono: "chat", text: "Casa SEMTA" }}
        titulo={
          <>
            Reserva tu <span className="text-primary-fixed">espacio</span>
          </>
        }
        descripcion="Escribe al asistente para solicitar disponibilidad. El equipo de SEMTA revisará tu solicitud antes de confirmarla."
      />
      <section className="bg-background py-8 sm:py-12">
        <div className="mx-auto w-full max-w-container-semta space-y-5 px-gutter-mobile sm:px-gutter-desktop">
          <div id="asistente" className="mx-auto max-w-3xl scroll-mt-24">
            <ReservasChatInterface espacios={espacios} />
          </div>
          <div className="mx-auto max-w-3xl space-y-4">
            <DisclosureSection id="espacios" title="Ver espacios disponibles">
              <div className="grid gap-4 lg:grid-cols-3">
                {espacios.map((espacio) => (
                  <EspacioCard key={espacio.nombre} espacio={espacio} />
                ))}
              </div>
            </DisclosureSection>
            <DisclosureSection id="como-reservar" title="¿Qué necesito para solicitar una reserva?">
              <ol className="list-decimal space-y-3 pl-5 text-on-surface-variant">
                <li>Indica el espacio, las fechas y el número de personas.</li>
                <li>
                  El asistente te guiará para completar la solicitud y adjuntar el comprobante
                  cuando corresponda.
                </li>
                <li>
                  Espera la revisión del equipo de SEMTA. Enviar la solicitud no confirma la
                  reserva.
                </li>
              </ol>
              <p className="mt-4 text-body-sm text-on-surface-variant">
                Comparte solo los datos necesarios para tu solicitud. No envíes contraseñas ni datos
                de tarjetas.
              </p>
            </DisclosureSection>
            <DisclosureSection id="consulta" title="Prefiero consultar por formulario">
              <p className="mb-5 text-body-md text-on-surface-variant">
                Indica el espacio, la fecha, el horario y el número de personas. Para patio
                ecológico u otros usos, consulta con el equipo. Este mensaje no confirma una
                reserva.
              </p>
              <ContactoForm
                asuntoInicial="Reserva de espacios"
                titulo="Enviar una consulta"
                submitText="Enviar consulta"
                successText="Consulta recibida. El equipo te contactará para coordinar disponibilidad; la reserva todavía no está confirmada."
              />
            </DisclosureSection>
            <p className="pt-2 text-body-sm text-on-surface-variant">
              ¿Prefieres hablar?{" "}
              <Button href="/llamar" variant="ghost" size="sm">
                Consultar mediante llamada
              </Button>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
