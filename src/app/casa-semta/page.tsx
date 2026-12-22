import type { Metadata } from "next";
import CasaHero from "@/components/casa-semta/CasaHero";
import ServicioCard from "@/components/casa-semta/ServicioCard";
import CasaFaq from "@/components/casa-semta/CasaFaq";
import {
  casaSemtaServicios,
  casaSemtaOpiniones,
  casaSemtaTarifas,
  casaSemtaHistoria,
} from "@/data/casaSemta";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { Card, CardIcon } from "@/components/ui/Card";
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
          </div>

          {/* Móvil: se deslizan de lado; desde md, cuadrícula. */}
          <div className="-mx-gutter-mobile flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter-mobile pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-3">
            {casaSemtaServicios.map((servicio) => (
              <div key={servicio.titulo} className="w-[86%] shrink-0 snap-center md:w-auto">
                <ServicioCard servicio={servicio} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Precios y reserva: un solo lugar */}
      <section className="py-16 bg-surface-container-lowest" aria-labelledby="precios-casa">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <h2 id="precios-casa" className="font-headline-xl text-on-surface">
            Precios de referencia
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {casaSemtaTarifas.map((t) => (
              <li key={t.concepto}>
                <Card hoverable className="h-full p-6">
                  <CardIcon name={t.icono} />
                  <p className="mt-4 text-label-md font-semibold text-primary">{t.concepto}</p>
                  <p className="mt-1 text-4xl font-extrabold text-on-surface">{t.precio}</p>
                  <p className="text-body-sm text-on-surface-variant">{t.unidad}</p>
                </Card>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-body-sm text-on-surface-variant">
            Hay descuentos por cantidad. La reserva se confirma con el 50% de la cotización.
          </p>
          <Button href="/reservas" variant="primary" size="lg" className="mt-6">
            <MaterialIcon name="calendar_month" className="text-[20px]" />
            Consultar disponibilidad
          </Button>
        </div>
      </section>

      {/* Historia y opinión */}
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-gutter-desktop text-center">
          <h2 className="font-headline-xl text-on-surface">Nuestra historia</h2>
          <p className="mt-4 text-body-md leading-relaxed text-on-surface-variant">
            {casaSemtaHistoria}
          </p>
          {casaSemtaOpiniones.map((o) => (
            <figure key={o.texto} className="mt-8">
              <blockquote className="font-headline-lg text-on-surface">“{o.texto}”</blockquote>
              <figcaption className="mt-2 text-body-sm text-on-surface-variant">
                {o.autor}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Preguntas Frecuentes */}
      <section className="py-20">
        <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
          <h2 className="mb-10 text-center font-headline-xl text-on-surface">
            Preguntas frecuentes
          </h2>
          <CasaFaq />
        </div>
      </section>
    </div>
  );
}
