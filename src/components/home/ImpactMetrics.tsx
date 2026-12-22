import { impactMetrics } from "@/data/impactMetrics";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FadeIn } from "@/components/ui/FadeIn";
import { CountUp } from "@/components/ui/CountUp";
import { Card, CardIcon } from "@/components/ui/Card";

export default function ImpactMetrics({ totalProyectos }: { totalProyectos?: number }) {
  const metrics = impactMetrics.map((m) => {
    if (m.titulo === "Proyectos ejecutados" && totalProyectos !== undefined) {
      return {
        ...m,
        titulo: "Proyectos públicos",
        valor: String(totalProyectos),
        footer: "Catálogo público de SEMTA central",
      };
    }
    return m;
  });

  return (
    <section className="bg-surface-container-lowest py-20">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <FadeIn>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <SectionLabel icono="monitoring">Impacto Verificable</SectionLabel>
              <h2 className="mt-4 font-headline-xl text-on-surface">
                Resultados que se miden en territorio
              </h2>
              <p className="mt-3 text-body-lg text-on-surface-variant">
                Información institucional y datos del catálogo público de SEMTA. Consulta los
                detalles y el estado de las iniciativas.
              </p>
            </div>
          </div>
        </FadeIn>

        <div className="-mx-gutter-mobile mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-gutter-mobile pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {metrics.map((m, i) => (
            <FadeIn
              key={m.titulo}
              delay={i * 0.12}
              className="w-[84%] shrink-0 snap-center md:w-auto md:shrink"
            >
              <Card hoverable className="h-full p-8">
                <CardIcon name={m.icono} size="lg" />

                <p className="mt-8 font-display-lg text-5xl font-extrabold tracking-tight text-bosque">
                  <CountUp value={m.valor} />
                </p>
                <h3 className="mt-2 font-headline-md text-on-surface">{m.titulo}</h3>
                <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">
                  {m.descripcion}
                </p>

                <div className="mt-6 flex items-center gap-2 border-t border-outline-variant pt-4 text-label-md font-semibold text-primary">
                  <MaterialIcon name="trending_up" className="text-[1.1em]" />
                  {m.footer}
                </div>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
