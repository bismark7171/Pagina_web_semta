import Image from "next/image";
import { Card } from "@/components/ui/Card";
import { organigramaSemta } from "@/data/organigrama";

/** Presentación accesible de la jerarquía; el contenido se mantiene en data. */
export default function Organigrama() {
  return (
    <div className="min-w-0">
      <figure>
        <Image
          src="/images/organigrama-semta-v1.png"
          alt="Organigrama institucional de SEMTA: Asamblea de Socios, Consejo Directivo, Dirección Ejecutiva y sus tres áreas."
          width={1752}
          height={897}
          sizes="(min-width: 1280px) 1200px, 100vw"
          className="h-auto w-full rounded-xl"
        />
      </figure>
      <div className="sr-only">
        <ol
          aria-label="Órganos de gobierno en orden jerárquico"
          className="mx-auto flex max-w-sm flex-col items-center"
        >
          {organigramaSemta.gobierno.map((nombre, index) => (
            <li key={nombre} className="flex w-full flex-col items-center">
              {index > 0 && (
                <span aria-hidden="true" className="h-6 border-l-2 border-outline-variant" />
              )}
              <Card className="w-full overflow-hidden">
                <p
                  className={
                    index === organigramaSemta.gobierno.length - 1
                      ? "bg-primary px-4 py-4 text-center font-semibold text-on-primary"
                      : "bg-secondary-container px-4 py-4 text-center font-semibold text-on-secondary-container"
                  }
                >
                  {nombre}
                </p>
              </Card>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="mx-auto h-6 w-px bg-outline-variant" />
        <p className="mb-5 text-center text-body-sm text-on-surface-variant">
          De la Dirección Ejecutiva dependen las siguientes áreas:
        </p>
        <ul
          aria-label="Áreas dependientes de la Dirección Ejecutiva"
          className="grid gap-5 lg:grid-cols-3"
        >
          {organigramaSemta.areas.map((area) => (
            <li key={area.id} className="min-w-0">
              <Card className="h-full min-w-0 p-4 sm:p-5">
                <h3 className="break-words text-lg font-bold text-primary">{area.nombre}</h3>
                <p className="mt-3 text-label-sm text-on-surface-variant">Departamentos</p>
                <ul
                  aria-label={"Departamentos de " + area.nombre}
                  className="mt-2 space-y-3 border-l-2 border-outline-variant pl-3"
                >
                  {area.departamentos.map((nombre) => (
                    <li
                      key={nombre}
                      className="break-words rounded-xl bg-surface-container-low px-3 py-3 text-body-md text-on-surface"
                    >
                      {nombre}
                    </li>
                  ))}
                </ul>
                {area.equipoCompartido && (
                  <div className="mt-5 rounded-xl bg-primary/10 p-4">
                    <p className="font-semibold text-primary">{area.equipoCompartido}</p>
                    <p className="mt-2 text-body-sm text-on-surface-variant">
                      Vinculados a los cuatro departamentos del Área Técnica.
                    </p>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
