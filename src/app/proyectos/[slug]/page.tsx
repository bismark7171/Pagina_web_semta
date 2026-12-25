import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import SectionHero from "@/components/ui/SectionHero";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Compartir } from "@/components/ui/Compartir";
import { Button } from "@/components/ui/Button";
import ProjectCard from "@/components/projects/ProjectCard";
import EstadoProyecto from "@/components/projects/EstadoProyecto";
import { getPublicProjectCatalog } from "@/lib/firebase/publicProjectCatalog";
import { datosProyecto, idDeRuta, proyectosRelacionados, urlProyecto } from "@/lib/proyectoUrl";
import { normalizarMayusculas } from "@/lib/textFormat";
import { siteDetails } from "@/data/siteDetails";

// Igual que el catálogo: lo que SEMTA publica aparece en un minuto.
export const revalidate = 60;

// Lista vacía a propósito: cada proyecto se arma en su primera visita y queda
// guardado 60 s (sin leer Firebase 54 veces al compilar). Sin esta función la
// ruta sería dinámica y leería Firebase en cada visita.
export async function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

async function buscarProyecto(slug: string) {
  const catalogo = await getPublicProjectCatalog();
  const id = idDeRuta(slug);
  return { catalogo, entrada: catalogo.find((e) => e.project.id === id) };
}

/** Resumen para Google y para la vista previa al compartir (≈160 letras). */
function resumen(texto: string, max = 160) {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, limpio.lastIndexOf(" ", max - 1))}…`;
}

/** El enlace pedido no es la dirección actual del proyecto (título cambiado o solo el id). */
function esEnlaceViejo(slug: string, ruta: string) {
  return decodeURIComponent(slug) !== decodeURIComponent(ruta.slice("/proyectos/".length));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  let entrada: Awaited<ReturnType<typeof buscarProyecto>>["entrada"];
  try {
    entrada = (await buscarProyecto(slug)).entrada;
  } catch {
    return { title: "Proyecto" };
  }
  // Con la pantalla de carga de la raíz (loading.tsx) la respuesta ya salió con
  // 200: Next marca el "no encontrado" con <meta robots noindex> y la dirección
  // vieja con un meta refresh inmediato. Google los toma como 404 y redirección.
  if (!entrada) notFound();
  const p = entrada.project;
  const ruta = urlProyecto(p);
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const descripcion = resumen(normalizarMayusculas(p.descripcion || p.titulo));
  return {
    title: p.titulo,
    description: descripcion,
    alternates: { canonical: ruta },
    openGraph: {
      title: p.titulo,
      description: descripcion,
      url: ruta,
      siteName: siteDetails.siteName,
      locale: "es_BO",
      type: "article",
      images: [
        entrada.hasImagen
          ? { url: p.imagen, alt: p.alt || p.titulo }
          : { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "SEMTA" },
      ],
    },
  };
}

export default async function ProyectoPage({ params }: Props) {
  const { slug } = await params;
  const { catalogo, entrada } = await buscarProyecto(slug);
  if (!entrada) notFound();

  const p = entrada.project;
  const ruta = urlProyecto(p);
  // Un enlace viejo (título corregido o solo el id) lleva a la dirección actual.
  if (esEnlaceViejo(slug, ruta)) permanentRedirect(ruta);

  const datos = datosProyecto(p);
  const relacionados = proyectosRelacionados(p, catalogo);
  const objetivo = entrada.objetivo ? normalizarMayusculas(entrada.objetivo) : "";
  const resultados = entrada.resultados ? normalizarMayusculas(entrada.resultados) : "";
  const descripcion = p.descripcion && p.descripcion !== p.titulo ? p.descripcion : "";
  const lugar = [p.municipio, p.gestion && `Gestión ${p.gestion}`].filter(Boolean).join(" · ");

  const bloques = [
    { titulo: "Descripción", texto: descripcion },
    { titulo: "Objetivo", texto: objetivo },
    { titulo: "Resultados", texto: resultados },
  ].filter((b) => b.texto);

  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Proyectos", href: "/proyectos" }, { etiqueta: p.titulo }]}
        ruta={ruta}
        icono="map"
        etiqueta={p.tipo || "Proyecto SEMTA"}
        titulo={p.titulo}
        descripcion={lugar || "Proyecto de SEMTA en Bolivia"}
      />

      <article className="mx-auto grid max-w-container-semta gap-10 px-gutter-desktop py-12 lg:grid-cols-[1.5fr_1fr]">
        <div className="min-w-0 space-y-8">
          <ZoomableImage
            src={p.imagen}
            alt={p.alt || p.titulo}
            aspectRatioClass="aspect-[16/10]"
            className="rounded-2xl shadow-sm"
            sizes="(min-width: 1024px) 720px, 100vw"
            priority
            badge={<EstadoProyecto estado={p.estado} />}
          />
          {bloques.map((b) => (
            <section key={b.titulo}>
              <h2 className="font-headline-md text-on-surface">{b.titulo}</h2>
              <p className="mt-3 whitespace-pre-line break-words text-body-md leading-relaxed text-on-surface-variant">
                {b.texto}
              </p>
            </section>
          ))}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          {datos.length > 0 && (
            <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6">
              <h2 className="font-headline-sm text-on-surface">Ficha técnica</h2>
              <dl className="mt-4 space-y-4 text-body-sm">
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
          <Compartir ruta={ruta} titulo={p.titulo} />
          <Button href="/proyectos" variant="outline" icono="chevron_left">
            Ver todos los proyectos
          </Button>
        </aside>
      </article>

      {relacionados.length > 0 && (
        <section
          aria-labelledby="proyectos-parecidos"
          className="border-t border-outline-variant bg-surface-container-low/40 py-12"
        >
          <div className="mx-auto max-w-container-semta px-gutter-desktop">
            <h2 id="proyectos-parecidos" className="font-headline-lg text-on-surface">
              Proyectos parecidos
            </h2>
            <p className="mt-2 text-body-md text-on-surface-variant">
              De la misma línea de trabajo o del mismo municipio.
            </p>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relacionados.map((r) => (
                <ProjectCard key={r.id} project={r} href={urlProyecto(r)} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
