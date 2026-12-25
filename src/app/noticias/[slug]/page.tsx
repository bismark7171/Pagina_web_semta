import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import SectionHero from "@/components/ui/SectionHero";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Compartir } from "@/components/ui/Compartir";
import { Button } from "@/components/ui/Button";
import { getNoticiasPublicas } from "@/lib/firebase/noticiasService";
import { noticias as noticiasFallback } from "@/data/noticias";
import type { NoticiaItem } from "@/data/noticias";
import { esEnlaceViejo, fechaLarga, idDeRuta, resumenCorto, urlNoticia } from "@/lib/contenidoUrl";
import { siteDetails } from "@/data/siteDetails";

// Igual que la lista de noticias: lo que SEMTA publica aparece en un minuto.
export const revalidate = 60;

// Lista vacía a propósito: cada noticia se arma en su primera visita y queda
// guardada 60 s. Sin esta función la ruta leería Firebase en cada visita.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

/** Las mismas noticias que muestra /noticias (si Firebase no tiene, las de respaldo). */
async function noticiasPublicadas(): Promise<NoticiaItem[]> {
  try {
    const desdeFirebase = await getNoticiasPublicas();
    return desdeFirebase.length > 0 ? desdeFirebase : noticiasFallback;
  } catch {
    return noticiasFallback;
  }
}

async function buscarNoticia(slug: string) {
  const todas = [...(await noticiasPublicadas())].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const id = idDeRuta(slug);
  return { todas, noticia: todas.find((n) => n.id === id) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { noticia } = await buscarNoticia(slug);
  // Con la pantalla de carga de la raíz la respuesta ya salió con 200: Next
  // marca el "no encontrado" con <meta robots noindex> y la dirección vieja con
  // un meta refresh inmediato; Google los toma como 404 y redirección.
  if (!noticia) notFound();
  const ruta = urlNoticia(noticia);
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const descripcion = resumenCorto(noticia.resumen || noticia.titulo);
  return {
    title: noticia.titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    // Al compartir por WhatsApp o Facebook sale la foto y el título de la noticia.
    openGraph: {
      title: noticia.titulo,
      description: descripcion,
      url: ruta,
      siteName: siteDetails.siteName,
      locale: "es_BO",
      type: "article",
      publishedTime: noticia.fecha,
      images: noticia.imagen
        ? [{ url: noticia.imagen, alt: noticia.alt || noticia.titulo }]
        : [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "SEMTA" }],
    },
  };
}

export default async function NoticiaPage({ params }: Props) {
  const { slug } = await params;
  const { todas, noticia } = await buscarNoticia(slug);
  if (!noticia) notFound();

  const ruta = urlNoticia(noticia);
  // Un enlace viejo (título corregido o solo el id) lleva a la dirección actual.
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const parrafos = noticia.contenido?.length ? noticia.contenido : [noticia.resumen];
  const otras = todas.filter((n) => n.id !== noticia.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Noticias", href: "/noticias" }, { etiqueta: noticia.titulo }]}
        ruta={ruta}
        icono="newspaper"
        etiqueta={noticia.categoria || "Noticias SEMTA"}
        titulo={noticia.titulo}
        descripcion={[fechaLarga(noticia.fecha), noticia.fuente].filter(Boolean).join(" · ")}
      />

      <article className="mx-auto max-w-3xl px-gutter-desktop py-12">
        {noticia.imagen && (
          <ZoomableImage
            src={noticia.imagen}
            alt={noticia.alt || noticia.titulo}
            aspectRatioClass="aspect-[16/9]"
            className="rounded-2xl shadow-sm"
            sizes="(min-width: 768px) 720px, 100vw"
            priority
          />
        )}

        <div className="mt-8 space-y-4">
          {parrafos.map((parrafo, i) => (
            <p key={i} className="text-body-lg leading-relaxed text-on-surface-variant">
              {parrafo}
            </p>
          ))}
        </div>

        {noticia.fuente && (
          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-outline-variant pt-5">
            <p className="flex items-center gap-2 text-body-sm text-on-surface-variant">
              <MaterialIcon name="article" className="shrink-0 text-[16px]" />
              Publicado originalmente en <strong>{noticia.fuente}</strong>
            </p>
            {noticia.urlExterna && (
              <a
                href={noticia.urlExterna}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-4 py-1.5 text-label-sm font-semibold text-primary transition-colors hover:bg-primary/10"
              >
                Ver artículo original
                <MaterialIcon name="open_in_new" className="text-[14px]" />
              </a>
            )}
          </div>
        )}

        <Compartir ruta={ruta} titulo={noticia.titulo} className="mt-8" />

        <div className="mt-8">
          <Button href="/noticias" variant="outline" icono="chevron_left">
            Ver todas las noticias
          </Button>
        </div>
      </article>

      {otras.length > 0 && (
        <section
          aria-labelledby="otras-noticias"
          className="border-t border-outline-variant bg-surface-container-low/40 py-12"
        >
          <div className="mx-auto max-w-container-semta px-gutter-desktop">
            <h2 id="otras-noticias" className="font-headline-lg text-on-surface">
              Otras noticias
            </h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {otras.map((n) => (
                <li key={n.id}>
                  <Link
                    href={urlNoticia(n)}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                  >
                    {n.imagen && (
                      <ZoomableImage
                        src={n.imagen}
                        alt={n.alt || n.titulo}
                        aspectRatioClass="aspect-[16/9]"
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        clickToOpen={false}
                        showHoverButton={false}
                      />
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-body-sm text-on-surface-variant">
                        {n.categoria} · {fechaLarga(n.fecha)}
                      </p>
                      <h3 className="mt-2 line-clamp-3 font-headline-sm text-on-surface group-hover:text-primary">
                        {n.titulo}
                      </h3>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
