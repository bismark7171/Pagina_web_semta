import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { Button } from "@/components/ui/Button";
import { FadeIn } from "@/components/ui/FadeIn";
import { noticias } from "@/data/noticias";
import { Card } from "@/components/ui/Card";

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

export default function NoticiasInstitucionales({ completo = false }: { completo?: boolean }) {
  const ordenadas = [...noticias].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const recientes = completo ? ordenadas : ordenadas.slice(0, 3);

  return (
    <section className="bg-background py-16">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <FadeIn>
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-label-caps uppercase tracking-wider text-primary">
                Archivo institucional
              </span>
              <h2 className="mt-4 font-headline-xl text-on-surface">
                Noticias de <span className="text-primary">territorio</span>
              </h2>
            </div>
            {!completo && (
              <Button href="/noticias" variant="ghost" size="md">
                Explorar noticias
              </Button>
            )}
          </div>
        </FadeIn>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recientes.map((n, i) => (
            <FadeIn key={n.titulo} delay={i * 0.1}>
              <Card hoverable className="group flex h-full min-w-0 flex-col overflow-hidden">
                <ZoomableImage
                  src={n.imagen}
                  alt={n.alt}
                  aspectRatioClass="aspect-[16/10]"
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  gallery={recientes.map((item) => ({
                    imagen: item.imagen,
                    alt: item.alt,
                    caption: item.titulo,
                  }))}
                  galleryIndex={i}
                />
                <div className="flex flex-1 flex-col p-6">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-label-caps uppercase tracking-wider text-primary w-fit">
                    {n.categoria}
                  </span>
                  <h3 className="mt-3 flex-1 font-headline-md leading-snug text-on-surface transition-colors group-hover:text-primary">
                    {n.titulo}
                  </h3>
                  {completo && (
                    <p className="mt-3 text-body-md text-on-surface-variant">{n.resumen}</p>
                  )}
                  <p className="mt-2 text-body-sm text-on-surface-variant">{fechaLarga(n.fecha)}</p>
                </div>
              </Card>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
