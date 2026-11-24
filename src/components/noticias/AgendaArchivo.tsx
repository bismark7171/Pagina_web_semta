import { actividadesArchivo } from "@/data/agenda";
import { Card } from "@/components/ui/Card";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Button } from "@/components/ui/Button";

export default function AgendaArchivo({
  anchorId = "agenda",
  compact = false,
}: {
  anchorId?: string | null;
  compact?: boolean;
}) {
  const hoy = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  return (
    <section
      id={anchorId ?? undefined}
      className={compact ? "bg-background" : "scroll-mt-24 py-16 bg-background"}
    >
      <div
        className={compact ? "w-full" : "mx-auto w-full max-w-container-semta px-gutter-desktop"}
      >
        <div className="text-center max-w-2xl mx-auto mb-6">
          <SectionLabel icono="calendar_month">Calendario Institucional</SectionLabel>
          <h2 className="mt-3 font-headline-xl text-3xl sm:text-4xl text-on-surface font-extrabold">
            Archivo de Talleres y <span className="text-primary">Actividades</span>
          </h2>
          <p className="mt-3 text-body-md text-on-surface-variant">
            Consulta nuestros espacios de formación, intercambio de semillas y jornadas prácticas en
            comunidad.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-6">
          {actividadesArchivo.every((item) => item.fechaISO < hoy) && (
            <p className="text-body-md text-on-surface-variant">
              No hay próximas actividades publicadas en esta agenda. Puedes consultar las nuevas
              convocatorias en Contacto. Las actividades siguientes corresponden al archivo.
            </p>
          )}
          {actividadesArchivo.map((item, idx) => {
            const pasada = item.fechaISO < hoy;
            return (
              <Card
                key={idx}
                className="p-6 sm:p-8 shadow-sm  hover:shadow-card-semta flex flex-col sm:flex-row sm:items-center justify-between gap-6"
              >
                <div className="min-w-0 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-label-xs font-bold text-primary uppercase">
                      {item.tipo}
                    </span>
                    <span className="rounded-full bg-secondary/10 px-3 py-1 text-label-xs font-semibold text-secondary">
                      {pasada ? "Actividad pasada" : item.estado}
                    </span>
                  </div>

                  <h3 className="break-words font-bold text-xl text-on-surface">{item.titulo}</h3>

                  <div className="flex flex-wrap gap-4 text-body-sm text-on-surface-variant">
                    <span className="flex items-center gap-1.5">
                      <MaterialIcon name="calendar_today" className="text-[16px] text-primary" />
                      {item.fecha}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MaterialIcon name="schedule" className="text-[16px] text-primary" />
                      {item.hora}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MaterialIcon name="location_on" className="text-[16px] text-primary" />
                      {item.lugar}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  <Button href="/contacto" variant="primary" size="md">
                    {pasada ? "Consultar próximas actividades" : "Registrarme"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
