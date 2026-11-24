# Controles compartidos

- `Button`: acciones normales y enlaces con apariencia de botón; elegir una variante existente.
- `IconButton`: acciones de solo icono; requiere `aria-label` y no envía formularios por defecto.
- `ControlButton`: base de controles especializados (carrusel, mapa, llamadas); conserva clases, atributos, referencias y semántica nativa. Indicar `type` en formularios.
- `SearchInput`: búsqueda controlada mediante `value` y `onValueChange`; requiere nombre accesible e incorpora limpieza con retorno de foco.
- `TextInput`, `SelectField` y `TextArea`: estilos compartidos y atributos/eventos HTML nativos. Los campos deben tener un label asociado o un nombre accesible. `TextInput` admite `tone="inverse"` sobre fondos oscuros.
- `AppIcon`: único registro de iconos. `MaterialIcon` es un alias compatible.

Los valores, consultas, filtros y acciones de servidor siguen dentro de cada módulo. Los selectores de archivo y el rango de zoom del recortador conservan su implementación específica. Evitar botones nativos o estilos de campos repetidos en las pantallas; utilizar estos componentes.
## Responsabilidades

- `Card` resuelve el contenedor visual; las tarjetas de libros, proyectos, cursos y espacios componen su contenido y acciones específicas.
- Los componentes de `ui` no consultan Firebase ni llaman a servicios de reservas o acciones de servidor.
- Los módulos conservan sus filtros y estados; los servicios y adaptadores transforman los datos fuera de los controles visuales.
- `ILibro` se define en `src/types.ts`; `src/types/index.ts` reexporta ese modelo para evitar definiciones diferentes.
- El recortador visual delega la carga, exportación y limpieza de recursos en `src/lib/canvasCropper.ts`.
## Navegación pública

- `/reservas` concentra el asistente y la consulta alternativa por formulario; la llamada permanece en `/llamar` como alternativa enlazada.
- `/reservar` redirige a `/reservas#consulta` para conservar enlaces anteriores.
- `/noticias` reúne el archivo institucional completo y las actividades (`#agenda`). `/agenda` redirige a esa sección.
- Inicio muestra tres noticias resumidas; NoticiasInstitucionales comparte su presentación con el archivo completo, sin enlaces a la propia página.
- `DisclosureSection` agrupa información secundaria con `details/summary` nativos. Su `id` permite abrirla mediante enlaces con hash (por ejemplo `#consulta` y `#agenda`), conservando montados los formularios.
- `src/data/espaciosReserva.ts` comparte los espacios descritos en la página y en el saludo del asistente. Otros usos se presentan como consultas al equipo.