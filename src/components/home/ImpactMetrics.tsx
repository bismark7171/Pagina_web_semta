import { impactMetrics } from "@/data/impactMetrics";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { FadeIn } from "@/components/ui/FadeIn";
import { CountUp } from "@/components/ui/CountUp";
import { TiltCard } from "@/components/ui/TiltCard";

export default function ImpactMetrics({
  totalProyectos,
  totalMunicipios,
}: {
  totalProyectos?: number;
  totalMunicipios?: number;
}) {
  const metrics = impactMetrics.map((m) => {
    if (m.titulo === "Proyectos ejecutados" && totalProyectos !== undefined) {
      return {
        ...m,
        titulo: "Proyectos públicos",
        valor: String(totalProyectos),
        footer: "Catálogo público de SEMTA central",
      };
    }
    if (m.footer.startsWith("Cobertura acumulada") && totalMunicipios !== undefined) {
      return { ...m, footer: `Cobertura en ${totalMunicipios} municipios` };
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
              <TiltCard maxDeg={3} className="h-full rounded-2xl">
                <article className="group h-full rounded-2xl border border-outline-variant bg-surface-container-lowest p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-semta">
                  <div className="flex items-center justify-between">
                    <span className="relative grid size-14 place-items-center rounded-2xl bg-primary-container/15 text-primary transition-all duration-300 group-hover:bg-primary-container group-hover:text-on-primary-container group-hover:scale-110 group-hover:rotate-3 shadow-sm">
                      <span className="absolute inset-0 rounded-2xl bg-primary/10 animate-ping opacity-20 pointer-events-none" />
                      <MaterialIcon
                        name={m.icono}
                        className="text-[28px] transition-transform duration-300 group-hover:scale-105"
                      />
                    </span>
                    <span className="text-4xl font-extrabold tracking-tight text-primary opacity-10 transition-opacity duration-300 group-hover:opacity-30">
                      +
                    </span>
                  </div>

                  <p className="mt-8 font-display-lg text-5xl font-extrabold tracking-tight text-bosque">
                    <CountUp value={m.valor} />
                  </p>
                  <h3 className="mt-2 font-headline-md text-on-surface">{m.titulo}</h3>
                  <p className="mt-2 text-body-md leading-relaxed text-on-surface-variant">
                    {m.descripcion}
                  </p>

                  <div className="mt-6 flex items-center gap-2 border-t border-outline-variant pt-4 text-label-md font-semibold text-primary">
                    <MaterialIcon
                      name="trending_up"
                      className="text-[1.1em] transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                    {m.footer}
                  </div>
                </article>
              </TiltCard>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
