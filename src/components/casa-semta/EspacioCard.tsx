import { Card, CardIcon } from "@/components/ui/Card";
export interface EspacioResumen {
  icono: string;
  nombre: string;
  capacidad: string;
  detalle: string;
  /** Configurados en SEMTA; vacío si aún no hay precio. */
  precios?: string[];
}
export default function EspacioCard({ espacio }: { espacio: EspacioResumen }) {
  return (
    <Card hoverable className="min-w-0 p-6">
      <CardIcon name={espacio.icono} />
      <h3 className="mt-4 font-headline-md text-on-surface">{espacio.nombre}</h3>
      <p className="mt-1 text-label-lg font-semibold text-primary">{espacio.capacidad}</p>
      <p className="mt-2 text-body-sm text-on-surface-variant">{espacio.detalle}</p>
      {Boolean(espacio.precios?.length) && (
        <p className="mt-3 text-label-md font-bold text-on-surface">
          {espacio.precios!.join(" · ")}
        </p>
      )}
    </Card>
  );
}
