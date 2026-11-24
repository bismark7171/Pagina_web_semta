import { Card } from "@/components/ui/Card";
import type { Metadata } from "next";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { transparenciaDocs } from "@/data/transparencia";

import EstadoBar from "@/components/transparencia/EstadoBar";
import { getProyectosPublicos } from "@/lib/firebase/projectService";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Transparencia y Rendición Pública de Cuentas",
  description:
    "Auditorías externas, balances anuales, personería jurídica y rendición transparente ante comunidades y cooperantes.",
};

export const revalidate = 60;
export default async function TransparenciaPage() {
  let projects: Awaited<ReturnType<typeof getProyectosPublicos>> = [];
  let disponible = true;
  try {
    projects = await getProyectosPublicos();
  } catch {
    disponible = false;
  }
  // Calcular distribución de estados de proyectos
  const distribucion: Record<string, number> = {};
  projects.forEach((p) => {
    const estado = p.estado || "Sin estado";
    distribucion[estado] = (distribucion[estado] || 0) + 1;
  });

  return (
    <div className="py-16 bg-background min-h-screen">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop space-y-16">
        <div className="text-center max-w-3xl mx-auto">
          <SectionLabel icono="verified_user">Rendición Institucional</SectionLabel>
          <h1 className="mt-3 font-headline-xl text-3xl sm:text-4xl text-on-surface font-extrabold">
            Transparencia y <span className="text-primary">Rendición de Cuentas</span>
          </h1>
          <p className="mt-4 text-body-md text-on-surface-variant leading-relaxed">
            Nuestra labor se fundamenta en la honestidad y la probidad técnica. Ponemos a
            disposición pública nuestros estados financieros auditados, memorias institucionales y
            mecanismos de control social.
          </p>
        </div>

        {/* KPIs */}
        <p className="text-body-sm text-on-surface-variant">
          Los indicadores financieros deben consultarse junto con los documentos institucionales que
          los respaldan.
        </p>

        {/* Estado de Proyectos */}
        <Card className="p-8 shadow-sm">
          <h2 className="font-headline-md text-2xl font-bold text-on-surface mb-2">
            Estado de la Cartera de Proyectos
          </h2>
          <p className="text-body-sm text-on-surface-variant mb-6">
            Distribución de los proyectos marcados como públicos en SEMTA central.
          </p>
          {disponible && projects.length > 0 ? (
            <EstadoBar distribucion={distribucion} total={projects.length} />
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              {disponible
                ? "No hay proyectos públicos disponibles."
                : "No pudimos cargar los proyectos. Inténtalo más tarde."}
            </p>
          )}
        </Card>

        {/* Documentos Públicos */}
        <Card className="p-8 shadow-sm">
          <h2 className="font-headline-md text-2xl font-bold text-on-surface mb-6">
            Documentos y Reportes Públicos
          </h2>

          <div className="divide-y divide-outline-variant">
            {transparenciaDocs.map((doc, i) => (
              <div
                key={i}
                className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-label-xs font-bold text-primary uppercase">
                      {doc.clasificacion}
                    </span>
                    <span className="text-label-sm font-semibold text-on-surface-variant">
                      Gestión {doc.gestion}
                    </span>
                  </div>
                  <h3 className="font-bold text-body-lg text-on-surface">{doc.titulo}</h3>
                  <p className="text-body-sm text-on-surface-variant">{doc.nota}</p>
                </div>
                <Button
                  href={`mailto:info@semta.org.bo?subject=${encodeURIComponent("Solicitud de documento: " + doc.titulo)}`}
                  variant="outline"
                  size="sm"
                >
                  Solicitar documento
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
