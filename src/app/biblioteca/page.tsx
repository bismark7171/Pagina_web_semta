import type { Metadata } from "next";
import BibliotecaCatalog from "@/components/biblioteca/BibliotecaCatalog";
import { bibliotecaFallback } from "@/data/biblioteca";
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";
import { adaptLibro } from "@/lib/firebase/bibliotecaAdapter";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Biblioteca Agroecológica Digital",
  description:
    "Descarga gratuita de manuales técnicos, cartillas de tecnologías apropiadas, memorias e investigaciones de SEMTA.",
};

export const revalidate = 60;

export default async function BibliotecaPage() {
  let libros = bibliotecaFallback;

  try {
    const librosFirebase = await getLibrosPublicos();
    if (librosFirebase.length > 0) {
      libros = librosFirebase.map(adaptLibro);
    }
  } catch (error) {
    console.error("Error cargando libros de Firebase, usando fallback:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        icono="menu_book"
        etiqueta="Recursos de SEMTA"
        titulo="Biblioteca Agroecológica Digital"
        descripcion="Manuales técnicos, cartillas de tecnologías apropiadas, memorias e investigaciones de libre descarga para comunidades y técnicos."
      />
      <BibliotecaCatalog libros={libros} />
    </div>
  );
}
