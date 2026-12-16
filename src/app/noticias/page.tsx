import { DisclosureSection } from "@/components/ui/DisclosureSection";
import type { Metadata } from "next";
import GoogleNewsSection from "@/components/noticias/GoogleNewsSection";
import NoticiasInstitucionales from "@/components/noticias/NoticiasInstitucionales";
import AgendaArchivo from "@/components/noticias/AgendaArchivo";
import PhotoEssay from "@/components/home/PhotoEssay";
import SectionHero from "@/components/ui/SectionHero";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Noticias y Novedades",
  description:
    "Actualidad sobre agroecología, cambio climático, seguridad hídrica y actividades comunitarias de SEMTA en Bolivia.",
};

export default function NoticiasPage() {
  return (
    <div className="bg-background min-h-screen">
      <SectionHero
        icono="newspaper"
        etiqueta="Archivo Institucional"
        titulo="Noticias y Actividades"
        descripcion="Actualidad sobre agroecología, cambio climático, seguridad hídrica y actividades comunitarias de SEMTA en Bolivia."
      />
      <NoticiasInstitucionales completo />
      <div className="mx-auto max-w-container-semta space-y-4 px-gutter-mobile pb-12 sm:px-gutter-desktop">
        <DisclosureSection id="agenda" title="Ver actividades anteriores">
          <AgendaArchivo anchorId={null} compact />
        </DisclosureSection>
        <DisclosureSection id="otras-fuentes" title="Noticias de otras fuentes">
          <GoogleNewsSection compact />
        </DisclosureSection>
        <DisclosureSection id="galeria" title="Ver galería temática">
          <PhotoEssay showLink={false} compact />
        </DisclosureSection>
      </div>
    </div>
  );
}
