import type { MetadataRoute } from "next";
import { siteDetails } from "@/data/siteDetails";
import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import { urlProyecto } from "@/lib/proyectoUrl";
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";
import { adaptLibro } from "@/lib/firebase/bibliotecaAdapter";
import { getNoticiasPublicas } from "@/lib/firebase/noticiasService";
import { noticias as noticiasFallback } from "@/data/noticias";
import { urlLibro, urlNoticia } from "@/lib/contenidoUrl";

const rutas = [
  "",
  "proyectos",
  "casa-semta",
  "reservas",
  "nosotros",
  "cursos",
  "biblioteca",
  "verificar-certificado",
  "contacto",
  "privacidad",
  "transparencia",
  "pasantias",
  "noticias",
];

// Se rehace cada hora: incluye los proyectos, libros y noticias nuevos de SEMTA.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paginas: MetadataRoute.Sitemap = rutas.map((ruta) => ({
    url: `${siteDetails.siteUrl}/${ruta}`,
    lastModified: new Date(),
    changeFrequency: ruta === "" || ruta === "noticias" ? "weekly" : "monthly",
    priority: ruta === "" ? 1 : 0.7,
  }));

  // Cada proyecto, libro y noticia tiene su página. Se consultan a la vez y, si
  // alguna fuente de Firebase no responde, igual sale el resto del mapa.
  const [proyectos, libros, noticias] = await Promise.all([
    entradas("proyectos", async () =>
      (await getPublicProjectCatalog()).map(({ project }) => urlProyecto(project)),
    ),
    entradas("libros", async () => (await getLibrosPublicos()).map((l) => urlLibro(adaptLibro(l)))),
    entradas("noticias", async () => {
      const desdeFirebase = await getNoticiasPublicas();
      const lista = desdeFirebase.length > 0 ? desdeFirebase : noticiasFallback;
      return lista.map(urlNoticia);
    }),
  ]);

  return [...paginas, ...proyectos, ...libros, ...noticias];
}

async function entradas(
  nombre: string,
  rutasDe: () => Promise<string[]>,
): Promise<MetadataRoute.Sitemap> {
  try {
    return (await rutasDe()).map((ruta) => ({
      url: `${siteDetails.siteUrl}${ruta}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));
  } catch (error) {
    console.error(`Mapa del sitio sin ${nombre}:`, error);
    return [];
  }
}
