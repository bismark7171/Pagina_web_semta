import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import SectionHero from "@/components/ui/SectionHero";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Compartir } from "@/components/ui/Compartir";
import { Button } from "@/components/ui/Button";
import DocumentoCard from "@/components/biblioteca/DocumentoCard";
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";
import { adaptLibro } from "@/lib/firebase/bibliotecaAdapter";
import { getSiteConfig } from "@/lib/siteConfig";
import {
  esEnlaceViejo,
  idDeRuta,
  librosRelacionados,
  resumenCorto,
  urlLibro,
} from "@/lib/contenidoUrl";
import { siteDetails } from "@/data/siteDetails";
import type { ILibro } from "@/types";

// Igual que el catálogo: lo que SEMTA publica aparece en un minuto.
export const revalidate = 60;

// Lista vacía a propósito: cada documento se arma en su primera visita y queda
// guardado 60 s (sin leer Firebase al compilar). Sin esta función la ruta
// sería dinámica y leería Firebase en cada visita.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function buscarLibro(slug: string) {
  const libros = (await getLibrosPublicos()).map(adaptLibro);
  const id = idDeRuta(slug);
  return { libros, libro: libros.find((l) => l.id === id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let libro: ILibro | undefined;
  try {
    libro = (await buscarLibro(slug)).libro;
  } catch {
    return { title: "Biblioteca" };
  }
  // Con la pantalla de carga de la raíz la respuesta ya salió con 200: Next
  // marca el "no encontrado" con <meta robots noindex> y la dirección vieja con
  // un meta refresh inmediato; Google los toma como 404 y redirección.
  if (!libro) notFound();
  const ruta = urlLibro(libro);
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const descripcion = resumenCorto(libro.descripcion || `${libro.titulo}. ${libro.autor}`);
  return {
    title: libro.titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      title: libro.titulo,
      description: descripcion,
      url: ruta,
      siteName: siteDetails.siteName,
      locale: "es_BO",
      type: "article",
      images: [
        libro.portada
          ? { url: libro.portada, alt: `Portada de ${libro.titulo}` }
          : { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "SEMTA" },
      ],
    },
  };
}

/** Solo los datos que SEMTA registró: nada se inventa ni se rellena. */
function datosLibro(libro: ILibro) {
  return [
    { icono: "person", etiqueta: "Autor", valor: libro.autor },
    { icono: "category", etiqueta: "Categoría", valor: libro.categoria },
    {
      icono: "calendar_today",
      etiqueta: "Año",
      valor: libro.gestion !== "—" ? libro.gestion : "",
    },
    {
      icono: "description",
      etiqueta: "Páginas",
      valor: libro.paginas > 0 ? String(libro.paginas) : "",
    },
    { icono: "language", etiqueta: "Idioma", valor: libro.idioma },
  ].filter((dato) => dato.valor);
}

export default async function LibroPage({ params }: Props) {
  const { slug } = await params;
  const [{ libros, libro }, { contacto }] = await Promise.all([buscarLibro(slug), getSiteConfig()]);
  if (!libro) notFound();

  const ruta = urlLibro(libro);
  // Un enlace viejo (título corregido o solo el id) lleva a la dirección actual.
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const datos = datosLibro(libro);
  const parecidos = librosRelacionados(libro, libros);
  const etiquetas = libro.etiquetas.filter((e) => e.toLowerCase() !== "destacado");
  const acceso = libro.urlPdf
    ? { href: libro.urlPdf, icono: "open_in_new", texto: "Ver documento", nueva: true }
    : {
        href: `mailto:${contacto.email}?subject=${encodeURIComponent(
          `Solicitud de documento: ${libro.titulo}`,
        )}`,
        icono: "mail",
        texto: "Solicitar documento",
        nueva: false,
      };

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[
          { etiqueta: "Biblioteca Digital", href: "/biblioteca" },
          { etiqueta: libro.titulo },
        ]}
        ruta={ruta}
        icono={libro.icono}
        etiqueta={libro.categoria || "Biblioteca SEMTA"}
        titulo={libro.titulo}
        descripcion={libro.autor || "Publicación de SEMTA"}
      />

      <article className="mx-auto grid max-w-container-semta gap-10 px-gutter-desktop py-12 lg:grid-cols-[minmax(0,1fr)_1.5fr]">
        <div className="min-w-0 space-y-5">
          {libro.portada ? (
            <ZoomableImage
              src={libro.portada}
              alt={`Portada de ${libro.titulo}`}
              aspectRatioClass="h-80 sm:h-96"
              imageClassName="!object-contain p-4"
              className="rounded-2xl border border-outline-variant bg-surface-container-low"
              sizes="(min-width: 1024px) 420px, 100vw"
              priority
            />
          ) : (
            <div className="grid h-60 place-items-center rounded-2xl border border-outline-variant bg-surface-container-low">
              <MaterialIcon name={libro.icono} className="text-[64px] text-primary/60" />
            </div>
          )}
          <a
            href={acceso.href}
            target={acceso.nueva ? "_blank" : undefined}
            rel={acceso.nueva ? "noopener noreferrer" : undefined}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-label-lg font-semibold text-on-primary shadow-sm transition-colors hover:bg-primary/90"
          >
            <MaterialIcon name={acceso.icono} className="text-[1.2em]" />
            {acceso.texto}
          </a>
          <Compartir ruta={ruta} titulo={libro.titulo} />
        </div>

        <div className="min-w-0 space-y-8">
          {libro.descripcion && (
            <section>
              <h2 className="font-headline-md text-on-surface">Acerca de este documento</h2>
              <p className="mt-3 whitespace-pre-line break-words text-body-md leading-relaxed text-on-surface-variant">
                {libro.descripcion}
              </p>
            </section>
          )}

          {datos.length > 0 && (
            <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
              <h2 className="font-headline-sm text-on-surface">Ficha del documento</h2>
              <dl className="mt-4 grid gap-4 text-body-sm sm:grid-cols-2">
                {datos.map((dato) => (
                  <div key={dato.etiqueta} className="flex min-w-0 items-start gap-3">
                    <MaterialIcon
                      name={dato.icono}
                      className="mt-0.5 shrink-0 text-[18px] text-primary"
                    />
                    <div className="min-w-0">
                      <dt className="font-semibold text-on-surface">{dato.etiqueta}</dt>
                      <dd className="break-words text-on-surface-variant">{dato.valor}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {etiquetas.length > 0 && (
            <section>
              <h2 className="font-headline-sm text-on-surface">Temas</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {etiquetas.map((tag) => (
                  <li
                    key={tag}
                    className="max-w-full break-words rounded-lg bg-surface-container px-3 py-1 text-label-md text-on-surface-variant"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <Button href="/biblioteca" variant="outline" icono="chevron_left">
            Ver toda la biblioteca
          </Button>
        </div>
      </article>

      {parecidos.length > 0 && (
        <section
          aria-labelledby="documentos-parecidos"
          className="border-t border-outline-variant bg-surface-container-low/40 py-12"
        >
          <div className="mx-auto max-w-container-semta px-gutter-desktop">
            <h2 id="documentos-parecidos" className="font-headline-lg text-on-surface">
              Documentos parecidos
            </h2>
            <p className="mt-2 text-body-md text-on-surface-variant">
              De la misma categoría o sobre los mismos temas.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {parecidos.map((p) => (
                <DocumentoCard key={p.id} libro={p} email={contacto.email} href={urlLibro(p)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
