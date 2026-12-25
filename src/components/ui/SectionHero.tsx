/**
 * src/components/ui/PageHero.tsx
 * Hero banner verde reutilizable para todas las páginas interiores.
 * Mismo gradiente verde que el landing del sistema central SEMTA Flutter.
 */

import Image from "next/image";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Migas, type Miga } from "@/components/ui/Migas";

const FONDO_CAMPO =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80";

interface PageHeroProps {
  icono: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
  /** Ruta desde Inicio, p. ej. [{ etiqueta: "Proyectos" }]. */
  migas?: Miga[];
  /** Dirección de esta página, para la ruta que lee Google. */
  ruta?: string;
}

export function PageHero({ icono, etiqueta, titulo, descripcion, migas, ruta }: PageHeroProps) {
  // Títulos largos (nombres oficiales de proyectos): letra un paso más chica y el
  // ícono arriba, junto a la primera línea, en vez de flotar a media altura.
  const largo = titulo.length > 80;
  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0D3B0D 0%, #1B5E20 30%, #2E7D32 70%, #388E3C 100%)",
      }}
    >
      {/* Imagen de campo agrícola al 8% — igual que SEMTA central. Pasa por el
          optimizador de Next: el navegador la pide a este mismo sitio (WebP liviano,
          guardado en caché) y no a Unsplash. Al 8% no hace falta más resolución. */}
      <Image
        src={FONDO_CAMPO}
        alt=""
        aria-hidden
        fill
        sizes="800px"
        quality={40}
        className="object-cover opacity-[0.08]"
      />
      {/* Círculos decorativos */}
      <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/5" />
      <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-white/5" />

      <div className="relative z-10 mx-auto max-w-container-semta px-gutter-desktop py-14">
        {migas && migas.length > 0 && (
          <Migas migas={migas} ruta={ruta} className="-mt-6 mb-6 text-white" />
        )}
        <div className={`flex gap-4 ${largo ? "items-start" : "items-center"}`}>
          {/* shrink-0: con títulos largos el cuadro no se angosta (no se estira). */}
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <MaterialIcon name={icono} className="text-[32px] text-white" />
          </span>
          <div>
            <p className="text-label-sm text-white/70">{etiqueta}</p>
            <h1
              className={`mt-1 font-headline-xl font-extrabold text-white ${
                largo ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"
              }`}
            >
              {titulo}
            </h1>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-body-lg leading-relaxed text-white/80">{descripcion}</p>
      </div>
    </div>
  );
}

export default PageHero;
