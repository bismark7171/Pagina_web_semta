import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { Button } from "@/components/ui/Button";
import { DisclosureSection } from "@/components/ui/DisclosureSection";
import VoiceCallInterface from "@/components/voice/VoiceCallInterface";
export const metadata: Metadata = {
  title: "Consultar por voz · Casa SEMTA",
  description:
    "Habla con el asistente de SEMTA desde tu navegador, sujeto a disponibilidad del servicio.",
};
export default function LlamarPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Reservas", href: "/reservas" },
          { label: "Consultar por voz", href: "/llamar" },
        ]}
        badge={{ icono: "call", text: "Consulta por voz" }}
        titulo={
          <>
            Habla con el <span className="text-primary-fixed">asistente SEMTA</span>
          </>
        }
        descripcion="Necesitarás permitir el acceso al micrófono. La conexión depende de la disponibilidad del servicio."
      />
      <section className="bg-background py-8 sm:py-12">
        <div className="mx-auto max-w-3xl space-y-5 px-gutter-mobile sm:px-gutter-desktop">
          <VoiceCallInterface />
          <DisclosureSection
            id="ayuda-llamada"
            title="Cómo usar la llamada y qué datos se comparten"
          >
            <ol className="list-decimal space-y-2 pl-5 text-on-surface-variant">
              <li>Inicia la llamada y permite usar el micrófono.</li>
              <li>Espera la conexión del asistente y explica tu consulta.</li>
              <li>Finaliza la llamada cuando hayas terminado.</li>
            </ol>
            <p className="mt-4 text-body-sm text-on-surface-variant">
              El audio se transmite al servicio de llamada para mantener la conversación. Comparte
              solo los datos necesarios para tu consulta.
            </p>
          </DisclosureSection>
          <Button href="/reservas#asistente" variant="outline">
            Prefiero escribir al asistente
          </Button>
        </div>
      </section>
    </>
  );
}
