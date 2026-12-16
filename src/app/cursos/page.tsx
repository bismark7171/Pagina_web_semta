import type { Metadata } from "next";
import CursoCard from "@/components/cursos/CursoCard";
import { cursosFallback } from "@/data/cursos";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { getCursosPublicos } from "@/lib/firebase/cursosService";
import { adaptCurso } from "@/lib/firebase/cursosAdapter";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Cursos y Certificaciones",
  description:
    "Formación técnica especializada en agroecología andina, cosecha de agua, tecnologías apropiadas y liderazgo comunitario con certificación SEMTA.",
};

export const revalidate = 60;

export default async function CursosPage() {
  let cursos = cursosFallback;

  try {
    const cursosFirebase = await getCursosPublicos();
    if (cursosFirebase.length > 0) {
      cursos = cursosFirebase.map(adaptCurso);
    }
  } catch (error) {
    console.error("Error cargando cursos de Firebase, usando fallback:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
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
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {cursos.map((curso) => (
            <CursoCard key={curso.id} curso={curso} />
          ))}
        </div>
      </div>
    </div>
  );
}
