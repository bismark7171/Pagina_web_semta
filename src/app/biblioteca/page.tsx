import type { Metadata } from "next";
import BibliotecaCatalog from "@/components/biblioteca/BibliotecaCatalog";
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";
import { getSiteConfig } from "@/lib/siteConfig";
import type { ILibro } from "@/types";
import { adaptLibro } from "@/lib/firebase/bibliotecaAdapter";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Biblioteca Agroecológica Digital",
  description:
    "Descarga gratuita de manuales técnicos, cartillas de tecnologías apropiadas, memorias e investigaciones de SEMTA.",
};

export const revalidate = 60;

export default async function BibliotecaPage() {
  // Solo se publica lo que está en el sistema central; nunca documentos de ejemplo.
  let libros: ILibro[] = [];
  const { contacto } = await getSiteConfig();

  try {
    const librosFirebase = await getLibrosPublicos();
    if (librosFirebase.length > 0) {
      libros = librosFirebase.map(adaptLibro);
    }
  } catch (error) {
    console.error("Error cargando libros de Firebase:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Biblioteca Digital" }]}
        ruta="/biblioteca"
        icono="menu_book"
        etiqueta="Recursos de SEMTA"
        titulo="Biblioteca Agroecológica Digital"
        descripcion="Manuales técnicos, cartillas de tecnologías apropiadas, memorias e investigaciones de libre descarga para comunidades y técnicos."
      />
      {libros.length > 0 ? (
        <BibliotecaCatalog libros={libros} email={contacto.email} />
      ) : (
        <section className="mx-auto max-w-container-semta px-gutter-desktop py-24 text-center">
          <h2 className="font-headline-lg text-on-surface">Catálogo en actualización</h2>
          <p className="mx-auto mt-3 max-w-xl text-body-md text-on-surface-variant">
            Estamos incorporando los documentos disponibles. Para solicitar un manual o una
            publicación de SEMTA, escríbanos desde la página de contacto.
          </p>
        </section>
      )}
    </div>
  );
}
