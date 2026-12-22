import type { IProject } from "@/types";

const TONOS: Record<string, string> = {
  Concluido: "bg-primary-container text-on-primary-container",
  "En Ejecución": "bg-secondary-container text-on-secondary-container",
};

/** Etiqueta de estado, igual en la tarjeta y en la ficha. */
export default function EstadoProyecto({ estado }: { estado: IProject["estado"] }) {
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-label-xs font-semibold uppercase tracking-wider ${
        TONOS[estado] ?? "bg-tertiary-container text-on-tertiary-container"
      }`}
    >
      {estado}
    </span>
  );
}
