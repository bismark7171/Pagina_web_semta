import Image from "next/image";
import { aliados } from "@/data/cooperantes";

function Logos({ copia = false }: { copia?: boolean }) {
  return (
    <ul
      aria-hidden={copia || undefined}
      className={`flex shrink-0 gap-4 ${copia ? "aliados-copia" : ""}`}
    >
      {aliados.map((aliado) => (
        <li
          key={aliado.logo}
          title={copia ? undefined : aliado.nombre}
          className="flex h-32 w-44 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white p-4 sm:w-52 sm:p-5"
        >
          <Image
            src={aliado.logo}
            alt={copia ? "" : aliado.nombre}
            width={200}
            height={96}
            sizes="200px"
            className={`h-20 w-full object-contain ${aliado.logo.endsWith("cosude.png") ? "scale-[1.6]" : ""}`}
          />
        </li>
      ))}
    </ul>
  );
}

export default function CooperantesCarousel() {
  return (
    <section className="bg-bosque py-16" aria-label="Instituciones cooperantes">
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop">
        <p className="mb-8 text-label-caps font-bold uppercase tracking-wider text-primary-fixed">
          Cooperantes y Aliados Internacionales
        </p>
        <div
          className="aliados-ventana overflow-hidden rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-fixed"
          tabIndex={0}
          role="group"
          aria-label="Logos de los aliados"
        >
          <div className="aliados-pista flex w-max gap-4">
            <Logos />
            <Logos copia />
          </div>
        </div>
      </div>
    </section>
  );
}
