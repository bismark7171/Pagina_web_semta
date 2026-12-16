/**
 * src/components/ui/PageHero.tsx
 * Hero banner verde reutilizable para todas las páginas interiores.
 * Mismo gradiente verde que el landing del sistema central SEMTA Flutter.
 */

import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface PageHeroProps {
  icono: string;
  etiqueta: string;
  titulo: string;
  descripcion: string;
}

export function PageHero({ icono, etiqueta, titulo, descripcion }: PageHeroProps) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #0D3B0D 0%, #1B5E20 30%, #2E7D32 70%, #388E3C 100%)",
      }}
    >
      {/* Imagen de campo agrícola al 8% — igual que SEMTA central */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-[0.08]"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80')",
        }}
      />
      {/* Círculos decorativos */}
      <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-white/5" />
      <div className="absolute -bottom-10 -left-10 h-48 w-48 rounded-full bg-white/5" />

      <div className="relative z-10 mx-auto max-w-container-semta px-gutter-desktop py-14">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-white/15 backdrop-blur">
            <MaterialIcon name={icono} className="text-[32px] text-white" />
          </span>
          <div>
            <p className="text-label-caps uppercase tracking-widest text-white/70">{etiqueta}</p>
            <h1 className="mt-1 font-headline-xl text-3xl font-extrabold text-white sm:text-4xl">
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
