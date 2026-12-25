"use client";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/FadeIn";
import { noticias as noticiasFallback } from "@/data/noticias";
import type { NoticiaItem } from "@/data/noticias";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Compartir } from "@/components/ui/Compartir";
import Link from "next/link";
import { urlNoticia } from "@/lib/contenidoUrl";

function fechaLarga(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  const meses = [
    "enero",
    "febrero",
    "marzo",
    "abril",
    "mayo",
    "junio",
    "julio",
    "agosto",
    "septiembre",
    "octubre",
    "noviembre",
    "diciembre",
  ];
  return `${d} de ${meses[m - 1]} de ${y}`;
}

interface Props {
  completo?: boolean;
  /**
   * Noticias desde Firebase. Si no se pasa usa el fallback estático.
   */
  noticias?: NoticiaItem[];
  /**
   * Cuando es true el componente no envuelve en <section> ni muestra
   * el encabezado propio — útil cuando el padre ya provee el header.
   */
  embedded?: boolean;
}

export default function NoticiasInstitucionales({
  completo = false,
  embedded = false,
  noticias,
}: Props) {
  // Preferir datos de Firebase; si no hay, usar fallback estático
  const fuente = noticias && noticias.length > 0 ? noticias : noticiasFallback;
  const ordenadas = [...fuente].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const visibles = completo ? ordenadas : ordenadas.slice(0, 2);

  const lista = (
    <div className={`flex flex-col gap-16 ${!embedded ? "mt-10" : ""}`}>
      {visibles.map((n, i) => (
        <FadeIn
          key={n.id}
          delay={i * 0.08}
          className={!completo && !embedded && i > 0 ? "hidden md:block" : undefined}
        >
          <article className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
            {/* Imagen */}
            <div className="w-full">
              <ZoomableImage
                src={n.imagen}
                alt={n.alt}
                aspectRatioClass="aspect-[4/3]"
                className="rounded-2xl shadow-sm"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>

            {/* Contenido */}
            <div className="flex flex-col justify-start">
              {/* Categoría y fecha */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-label-caps uppercase tracking-wider text-primary">
                  {n.categoria}
                </span>
                <span className="text-body-sm text-on-surface-variant">{fechaLarga(n.fecha)}</span>
                {n.fuente && (
                  <span className="flex items-center gap-1 text-body-sm text-on-surface-variant">
                    <MaterialIcon name="article" className="text-[16px]" />
                    {n.fuente}
                  </span>
                )}
              </div>

              {/* Título */}
              {/* El título lleva a la página propia de la noticia (para leerla y compartirla). */}
              <h3 className="mt-4 font-headline-lg leading-snug text-on-surface">
                <Link
                  href={urlNoticia(n)}
                  className="rounded underline-offset-4 hover:text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {n.titulo}
                </Link>
              </h3>

              {/* Contenido completo si existe, si no el resumen */}
              {n.contenido && n.contenido.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {n.contenido.map((parrafo, pi) => (
                    <p key={pi} className="text-body-md leading-relaxed text-on-surface-variant">
                      {parrafo}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="mt-4 text-body-md leading-relaxed text-on-surface-variant">
                  {n.resumen}
                </p>
              )}

              {/* Atribución de fuente */}
              {n.fuente && n.urlExterna && (
                <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-outline-variant pt-4">
                  <p className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                    <MaterialIcon name="article" className="text-[16px] shrink-0" />
                    Publicado originalmente en <strong>{n.fuente}</strong>
                  </p>
                  <a
                    href={n.urlExterna}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant px-4 py-1.5 text-label-sm font-semibold text-primary transition-colors hover:bg-primary/10"
                  >
                    Ver artículo original
                    <MaterialIcon name="open_in_new" className="text-[14px]" />
                  </a>
                </div>
              )}
              {n.fuente && !n.urlExterna && (
                <p className="mt-5 flex items-center gap-2 text-body-sm text-on-surface-variant border-t border-outline-variant pt-4">
                  <MaterialIcon name="info" className="text-[16px] shrink-0" />
                  Publicado originalmente en <strong>{n.fuente}</strong>
                </p>
              )}
              {completo && <Compartir ruta={urlNoticia(n)} titulo={n.titulo} className="mt-5" />}
            </div>
          </article>

          {i < visibles.length - 1 && <div className="mt-8 border-t border-outline-variant" />}
        </FadeIn>
      ))}
    </div>
  );

  if (embedded) return lista;

  return (
    <section className="bg-background py-16">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        {/* En /noticias el título de la página ya lo dice. */}
        {!completo && (
          <FadeIn>
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-label-sm text-primary">
                  Archivo institucional
                </span>
                <h2 className="mt-4 font-headline-xl text-on-surface">
                  Noticias de <span className="text-primary">territorio</span>
                </h2>
              </div>
              <Button href="/noticias" variant="ghost" size="md">
                Ver todas las noticias
              </Button>
            </div>
          </FadeIn>
        )}
        {lista}
      </div>
    </section>
  );
}
