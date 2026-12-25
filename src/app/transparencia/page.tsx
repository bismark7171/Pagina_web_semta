import { Card } from "@/components/ui/Card";
import type { Metadata } from "next";
import { transparenciaDocs } from "@/data/transparencia";
import EstadoBar from "@/components/transparencia/EstadoBar";
import { getProyectosPublicos } from "@/lib/firebase/projectService";
import { Button } from "@/components/ui/Button";
import { getSiteConfig } from "@/lib/siteConfig";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Transparencia y Rendición Pública de Cuentas",
  description:
    "Auditorías externas, balances anuales, personería jurídica y rendición transparente ante comunidades y cooperantes.",
};

export const revalidate = 60;
export default async function TransparenciaPage() {
  let projects: Awaited<ReturnType<typeof getProyectosPublicos>> = [];
  let disponible = true;
  const { contacto } = await getSiteConfig();
  try {
    projects = await getProyectosPublicos();
  } catch {
    disponible = false;
  }
  const distribucion: Record<string, number> = {};
  projects.forEach((p) => {
    const estado = p.estado || "Sin estado";
    distribucion[estado] = (distribucion[estado] || 0) + 1;
  });

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Transparencia" }]}
        ruta="/transparencia"
        icono="verified_user"
        etiqueta="Rendición Institucional"
        titulo="Transparencia y Rendición de Cuentas"
        descripcion="Nuestra labor se fundamenta en la honestidad y la probidad técnica. Estados financieros auditados, memorias institucionales y mecanismos de control social."
      />
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16 space-y-16">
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
                  href={`mailto:${contacto.email}?subject=${encodeURIComponent("Solicitud de documento: " + doc.titulo)}`}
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
