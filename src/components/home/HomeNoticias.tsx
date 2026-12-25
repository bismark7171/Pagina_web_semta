"use client";

/**
 * HomeNoticias.tsx
 * Recibe noticias como prop (cargadas en server por page.tsx).
 * Móvil: carrusel horizontal de tarjetas compactas.
 * Tablet / Desktop: layout original de artículos completos.
 */

import type { NoticiaItem } from "@/data/noticias";
import { noticias as noticiasFallback } from "@/data/noticias";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { urlNoticia } from "@/lib/contenidoUrl";
import { Carousel } from "@/components/ui/Carousel";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { FadeIn } from "@/components/ui/FadeIn";
import NoticiasInstitucionales from "@/components/noticias/NoticiasInstitucionales";

interface Props {
  /** Noticias desde Firebase. Si no se pasa usa el fallback estático. */
  noticias?: NoticiaItem[];
}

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

function NoticiaCardCompacta({ noticia }: { noticia: NoticiaItem }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-outline-variant bg-surface-container-lowest overflow-hidden shadow-sm">
      <ZoomableImage
        src={noticia.imagen}
        alt={noticia.alt}
        aspectRatioClass="aspect-[16/9]"
        sizes="85vw"
        showHoverButton={false}
      />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-label-caps uppercase tracking-wider text-primary text-xs">
            {noticia.categoria}
          </span>
          <span className="text-xs text-on-surface-variant">{fechaLarga(noticia.fecha)}</span>
        </div>
        <h3 className="font-headline-md text-on-surface leading-snug line-clamp-3">
          <Link href={urlNoticia(noticia)} className="hover:text-primary hover:underline">
            {noticia.titulo}
          </Link>
        </h3>
        <p className="mt-2 text-body-sm text-on-surface-variant line-clamp-3 flex-1">
          {noticia.resumen}
        </p>
        {noticia.fuente && (
          <p className="mt-3 flex items-center gap-1 text-xs text-on-surface-variant/70">
            <MaterialIcon name="article" className="text-[14px]" />
            {noticia.fuente}
          </p>
        )}
      </div>
    </article>
  );
}

export default function HomeNoticias({ noticias }: Props) {
  const fuente = noticias && noticias.length > 0 ? noticias : noticiasFallback;
  const ordenadas = [...fuente].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const visibles = ordenadas.slice(0, 4);
  const noticiasParaDesktop = fuente;

  return (
    <section className="bg-background py-16">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <FadeIn>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end mb-10">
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

        {/* Móvil: carrusel de tarjetas compactas */}
        <div className="md:hidden">
          <Carousel
            label="Noticias recientes"
            autoPlay
            intervalMs={4500}
            showDots
            showArrows={visibles.length > 1}
            slideClassName="w-[85vw] flex-shrink-0 snap-start px-2"
          >
            {visibles.map((n) => (
              <NoticiaCardCompacta key={n.id} noticia={n} />
            ))}
          </Carousel>
        </div>

        {/* Tablet / Desktop: artículos completos */}
        <div className="hidden md:block">
          <NoticiasInstitucionales embedded noticias={noticiasParaDesktop} />
        </div>
      </div>
    </section>
  );
}
