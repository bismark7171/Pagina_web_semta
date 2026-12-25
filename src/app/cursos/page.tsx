import type { Metadata } from "next";
import CursosCarousel from "@/components/cursos/CursosCarousel";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getCursosPublicos } from "@/lib/firebase/cursosService";
import { adaptCurso } from "@/lib/firebase/cursosAdapter";
import { getSiteConfig } from "@/lib/siteConfig";
import type { ICurso } from "@/types";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Cursos y Certificaciones",
  description:
    "Formación técnica especializada en agroecología andina, cosecha de agua, tecnologías apropiadas y liderazgo comunitario con certificación SEMTA.",
};

export const revalidate = 60;

export default async function CursosPage() {
  // Solo cursos publicados en SEMTA; nunca cursos de ejemplo.
  let cursos: ICurso[] = [];
  const { contacto } = await getSiteConfig();

  try {
    const cursosFirebase = await getCursosPublicos();
    cursos = cursosFirebase.map(adaptCurso);
  } catch (error) {
    console.error("Error cargando cursos de Firebase:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Cursos y Certificaciones" }]}
        ruta="/cursos"
        icono="school"
        etiqueta="Formación Continua"
        titulo="Cursos Técnicos y Certificaciones"
        descripcion="Programas teórico-prácticos impartidos por especialistas de campo con más de 40 años de trayectoria en saberes andinos y tecnologías ecológicas."
      />
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16">
        <div className="mb-10 flex flex-wrap justify-center gap-4">
          <Button href="/verificar-certificado" variant="secondary" size="md">
            <MaterialIcon name="verified" className="text-[18px]" />
            Verificar Certificado Oficial
          </Button>
          <Button href="/pasantias" variant="outline" size="md">
            <MaterialIcon name="badge" className="text-[18px]" />
            Programa de Pasantías (340h)
          </Button>
        </div>
        {cursos.length > 0 ? (
          <CursosCarousel cursos={cursos} email={contacto.email} />
        ) : (
          <div className="py-12 text-center">
            <h2 className="font-headline-lg text-on-surface">Próximos cursos en preparación</h2>
            <p className="mx-auto mt-3 max-w-xl text-body-md text-on-surface-variant">
              Todavía no hay cursos publicados. Escríbanos para conocer las próximas fechas.
            </p>
            <Button href="/contacto" className="mt-6">
              Escríbenos
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
