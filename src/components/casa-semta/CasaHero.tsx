import HeroCarrusel, { type PortadaSlide } from "@/components/ui/HeroCarrusel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { casaSemtaHero, casaSemtaMetrics, casaSemtaServicios } from "@/data/casaSemta";

const botones = [{ text: "Reservar Espacio", path: "/reservas", icono: "event" }];

/** Portada de la Casa y, después, un cuadro por cada servicio. */
const slides: PortadaSlide[] = [
  {
    imagen: casaSemtaHero.imagen,
    alt: casaSemtaHero.alt,
    chip: "Casa de Campo SEMTA · Achocalla",
    titulo: (
      <>
        Naturaleza, aprendizaje y <span className="text-primary-fixed">encuentro colectivo</span>
      </>
    ),
    descripcion:
      "Central agroecológica de SEMTA desde 1986 en el Valle de Achocalla, con vista al Illimani.",
    botones,
  },
  ...casaSemtaServicios.map((s) => ({
    imagen: s.imagen.replace("w=1200", "w=2000"),
    alt: s.alt,
    chip: s.badgeTexto,
    titulo: s.titulo,
    descripcion: s.descripcion,
    botones,
  })),
];

export default function CasaHero() {
  return (
    <HeroCarrusel
      slides={slides}
      nota={
        <p className="mt-6 flex w-fit items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-label-md text-white/85 backdrop-blur">
          <MaterialIcon name="location_on" className="shrink-0 text-primary-fixed" />
          {casaSemtaHero.direccion}
        </p>
      }
    >
      <div className="relative z-10 border-t border-white/10 bg-bosque/60 backdrop-blur">
        <div className="mx-auto grid w-full max-w-container-semta grid-cols-1 gap-x-6 sm:grid-cols-2 gap-y-8 px-gutter-desktop py-8 lg:grid-cols-4">
          {casaSemtaMetrics.map((m) => (
            <div key={m.titulo} className="flex items-start gap-3">
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl bg-white/10 ${m.color}`}
              >
                <MaterialIcon name={m.icono} className="text-[24px]" />
              </span>
              <div>
                <p className="font-display text-[28px] font-extrabold tracking-tight text-white">
                  {m.valor}
                </p>
                <p className="text-label-lg font-semibold text-white/85">{m.titulo}</p>
                <p className="text-body-sm text-white/60">{m.descripcion}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </HeroCarrusel>
  );
}
