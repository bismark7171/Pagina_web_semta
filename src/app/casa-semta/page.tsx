import type { Metadata } from "next";
import CasaHero from "@/components/casa-semta/CasaHero";
import ServicioCard from "@/components/casa-semta/ServicioCard";
import GaleriaEspacios from "@/components/casa-semta/GaleriaEspacios";
import CasaFaq from "@/components/casa-semta/CasaFaq";
import { casaSemtaServicios, casaSemtaPhotogrid, casaSemtaOpiniones } from "@/data/casaSemta";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export const metadata: Metadata = {
  title: "Casa de Campo SEMTA Achocalla",
  description:
    "Infraestructura demostrativa agroecológica fundada en 1986 en el Valle de Achocalla (3600 msnm), a 30 km de La Paz. Salas para 160 personas, hospedaje para 110, comedor y 3 hectáreas naturales.",
};

export default function CasaSemtaPage() {
  return (
    <div className="flex flex-col bg-background">
      <CasaHero />

      {/* Servicios */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <SectionLabel icono="room_service">Nuestros Servicios</SectionLabel>
            <h2 className="mt-3 font-headline-xl text-on-surface">
              Espacios pensados para el encuentro y aprendizaje
            </h2>
            <p className="mt-3 text-body-md text-on-surface-variant">
              Instalaciones adaptadas para organizaciones sociales, instituciones educativas,
              eventos y visitantes.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {casaSemtaServicios.map((servicio) => (
              <ServicioCard key={servicio.titulo} servicio={servicio} />
            ))}
          </div>
        </div>
      </section>

      {/* Galería de Espacios */}
      <section className="py-20 bg-surface-container-lowest">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <div className="mb-12">
            <SectionLabel icono="photo_library">Recorrido Fotográfico</SectionLabel>
            <h2 className="mt-3 font-headline-xl text-on-surface">Conoce nuestros ambientes</h2>
            <p className="mt-3 max-w-2xl text-body-sm text-on-surface-variant">
              Las fotografías de esta galería son referenciales. Estamos incorporando imágenes
              reales de la Casa; para ver los ambientes actuales, consúltenos por WhatsApp.
            </p>
          </div>
          <GaleriaEspacios fotos={casaSemtaPhotogrid} />
        </div>
      </section>

      {/* Opiniones de visitantes */}
      <section className="py-16">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <div className="mx-auto max-w-2xl text-center">
            <SectionLabel icono="format_quote">Quienes nos visitan</SectionLabel>
            {casaSemtaOpiniones.map((o) => (
              <figure key={o.texto} className="mt-6">
                <blockquote className="font-headline-lg text-on-surface">“{o.texto}”</blockquote>
                <figcaption className="mt-3 text-body-sm text-on-surface-variant">
                  {o.autor}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <SectionLabel icono="help">Preguntas Frecuentes</SectionLabel>
            <h2 className="mt-3 font-headline-xl text-on-surface">
              Todo lo que necesitas saber sobre{" "}
              <span className="text-primary">Casa de Campo SEMTA Achocalla</span>
            </h2>
          </div>
          <CasaFaq />

          <div className="mt-14 text-center">
            <Button href="/reservas" variant="primary" size="lg">
              <MaterialIcon name="calendar_month" className="text-[20px]" />
              Consultar Disponibilidad y Reservas
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
