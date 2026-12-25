import { DisclosureSection } from "@/components/ui/DisclosureSection";
import type { Metadata } from "next";
import GoogleNewsSection from "@/components/noticias/GoogleNewsSection";
import NoticiasInstitucionales from "@/components/noticias/NoticiasInstitucionales";
import SectionHero from "@/components/ui/SectionHero";
import { getNoticiasPublicas } from "@/lib/firebase/noticiasService";
import { noticias as noticiasFallback } from "@/data/noticias";
import type { NoticiaItem } from "@/data/noticias";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Noticias y Novedades",
  description:
    "Actualidad sobre agroecología, cambio climático, seguridad hídrica y actividades comunitarias de SEMTA en Bolivia.",
};

export default async function NoticiasPage() {
  let noticias: NoticiaItem[] = [];
  try {
    const fromFirebase = await getNoticiasPublicas();
    noticias = fromFirebase.length > 0 ? fromFirebase : noticiasFallback;
  } catch {
    noticias = noticiasFallback;
  }

  return (
    <div className="bg-background min-h-screen">
      <SectionHero
        migas={[{ etiqueta: "Noticias" }]}
        ruta="/noticias"
        icono="newspaper"
        etiqueta="Archivo Institucional"
        titulo="Noticias y Actividades"
        descripcion="Actualidad sobre agroecología, cambio climático, seguridad hídrica y actividades comunitarias de SEMTA en Bolivia."
      />
      <NoticiasInstitucionales completo noticias={noticias} />
      <div className="mx-auto max-w-container-semta space-y-4 px-gutter-mobile pb-12 sm:px-gutter-desktop">
        <DisclosureSection id="otras-fuentes" title="Noticias de otras fuentes">
          <GoogleNewsSection compact />
        </DisclosureSection>
      </div>
    </div>
  );
}
