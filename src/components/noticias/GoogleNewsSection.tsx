import { MaterialIcon } from "@/components/ui/MaterialIcon";

import { getExternalNews } from "@/lib/services/newsService";

export async function GoogleNewsSection({ compact = false }: { compact?: boolean } = {}) {
  const news = await getExternalNews();

  return (
    <section
      className={
        compact
          ? "bg-surface-container-lowest"
          : "bg-surface-container-lowest py-16 border-t border-outline-variant/30"
      }
    >
      <div
        className={compact ? "w-full" : "mx-auto w-full max-w-container-semta px-gutter-desktop"}
      >
        <div className="flex items-center gap-3 mb-8">
          <MaterialIcon name="language" className="text-3xl text-primary" />
          <h2 className="font-headline-lg text-on-surface">
            Actualidad Agroecológica en Territorio
          </h2>
        </div>

        {news.length === 0 && (
          <p className="text-body-sm text-on-surface-variant">
            No hay noticias externas disponibles en este momento.
          </p>
        )}
        <div className="grid gap-6 md:grid-cols-3">
          {news.map((item, index) => {
            const imageSrc = item.pagemap?.cse_image?.[0]?.src;

            return (
              <a
                key={index}
                href={item.link}
                target={item.link.startsWith("http") ? "_blank" : undefined}
                rel={item.link.startsWith("http") ? "noopener noreferrer" : undefined}
                className="group flex flex-col overflow-hidden rounded-3xl border border-outline-variant bg-surface-container transition-all duration-300 hover:-translate-y-1 hover:shadow-card-semta"
              >
                {imageSrc ? (
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-container-highest">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={imageSrc}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/10] w-full items-center justify-center bg-surface-container-highest text-on-surface-variant/50">
                    <MaterialIcon name="article" className="text-5xl" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-6">
                  <span className="mb-2 flex items-center gap-1 text-label-xs uppercase tracking-wider text-primary">
                    <MaterialIcon name="newspaper" className="text-[14px]" />
                    SEMTA Actualidad
                  </span>
                  <h3 className="font-headline-sm leading-snug text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-body-sm text-on-surface-variant line-clamp-3">
                    {item.snippet}
                  </p>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default GoogleNewsSection;
