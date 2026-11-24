# SEMTA — Sitio web público

Sitio institucional de SEMTA construido con Next.js App Router, TypeScript, React y Tailwind CSS. Incluye proyectos públicos, biblioteca, cursos, verificación de certificados, agenda, contacto y acceso al agente de reservas de Casa SEMTA.

## Relación con los otros sistemas

- SEMTA central administra los datos y decide qué proyectos y libros son públicos.
- Firestore conserva los datos del sistema central. Los servicios públicos del sitio filtran el contenido que pueden mostrar.
- El proyecto del agente es la fuente de las funciones de Supabase. El sitio consume sus contratos; no debe publicar copias alternativas de esas funciones.
- `/reservas` ofrece el chat del agente. `/reservar` envía una solicitud de contacto: no confirma ni aprueba automáticamente una reserva.
- La verificación de certificados enlaza al verificador público de SEMTA central.

## Organización

- `src/app`: páginas, metadatos, rutas y acciones de servidor.
- `src/components`: componentes visuales compartidos y componentes por funcionalidad.
- `src/lib/firebase`: acceso a datos y adaptación de documentos para el sitio.
- `src/lib/services`: transporte e integración con el agente.
- `src/data`: contenido editorial y datos estáticos.
- `test`: pruebas con persistencia y transporte simulados; no deben escribir datos de producción.

Las lecturas del catálogo mantienen su revalidación de 60 segundos. Los nombres de municipios, cooperantes y tipos se consultan en el servidor con una caché de una hora; solo se envían al cliente los nombres correspondientes a proyectos públicos, no los catálogos completos. El parámetro del filtro de proyectos se interpreta en un componente cliente bajo Suspense para conservar el contenido del catálogo renderizado en servidor.

## Desarrollo y validación

Con las dependencias instaladas:

```sh
npm run dev
npm run typecheck
npm run lint
npm test -- --maxWorkers=1
npm run build
```

La configuración local se prepara a partir de `.env.example` y `.env.local.example`. Las credenciales privadas de Firebase pertenecen al servidor y no deben usar el prefijo `NEXT_PUBLIC_`, incluirse en el repositorio ni copiarse a informes.

Contacto y boletín solo confirman éxito si finaliza la persistencia. Si Firebase Admin no está configurado, devuelven un error recuperable y la interfaz conserva los datos. Las pruebas de interfaz simulan explícitamente sus respuestas; las pruebas de las acciones comprueban también el fallo de configuración y de escritura.

Las tipografías se gestionan con `next/font`; su primera compilación requiere conectividad para obtenerlas. No se incorporan dependencias nuevas para las correcciones de diseño.

## Contenido editorial

Las fechas de la agenda deben corresponder a actividades reales. Las actividades cuya fecha ya pasó se identifican como históricas; no se deben renovar fechas o presentar inscripciones abiertas sin información confirmada.

## Procedencia

El proyecto partió de la plantilla Finwise de Next.js y Tailwind CSS. Se conserva la atribución y la licencia MIT de la plantilla original.