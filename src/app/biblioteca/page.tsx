import type { Metadata } from "next";
import BibliotecaCatalog from "@/components/biblioteca/BibliotecaCatalog";
import { bibliotecaFallback } from "@/data/biblioteca";
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";
import { adaptLibro } from "@/lib/firebase/bibliotecaAdapter";

export const metadata: Metadata = {
  title: "Biblioteca Agroecológica Digital",
  description:
    "Descarga gratuita de manuales técnicos, cartillas de tecnologías apropiadas, memorias e investigaciones de SEMTA.",
};

// ISR: regenerar cada 60 segundos
export const revalidate = 60;

export default async function BibliotecaPage() {
  // ✅ Cargar libros públicos desde Firebase (Client SDK - no requiere secretos en Vercel)
  let libros = bibliotecaFallback;

  try {
    const librosFirebase = await getLibrosPublicos();
    if (librosFirebase.length > 0) {
      // Adaptar libros de Firebase al formato esperado
      libros = librosFirebase.map(adaptLibro);
    } else {
      console.log("ℹ️ No hay libros públicos en Firestore, usando datos de fallback");
    }
  } catch (error) {
    console.error("❌ Error cargando libros de Firebase, usando fallback:", error);
  }

  return (
    <div className="py-12 bg-background min-h-screen">
      <div className="mx-auto max-w-container-semta px-gutter-desktop">
        <BibliotecaCatalog libros={libros} />
      </div>
    </div>
  );
}
