# Memoria del Proyecto (IA)

> Léeme al iniciar tareas complejas. Mantenme breve (máx. ~40 líneas). Actualiza solo decisiones, comandos y bugs confirmados.

## Arquitectura
- Next.js 14 App Router + TypeScript + React + Tailwind (sitio institucional SEMTA).
- `src/app`: rutas, páginas y acciones de servidor. `src/app/api`: endpoints propios.
- `src/lib/firebase`: acceso a datos; `src/lib/services`: integración con el agente.
- `src/components`, `src/hooks`, `src/data`: UI compartida, hooks y contenido estático.
- Firebase Admin y credenciales privadas solo en servidor; nunca con prefijo `NEXT_PUBLIC_`.

## Decisiones clave
- Catálogo con revalidación de 60s; catálogos auxiliares con caché de 1h en servidor.
- Contacto y boletín confirman solo si la persistencia termina; sin Firebase Admin devuelven error recuperable.
- `/reservas` es el chat del agente; `/reservar` envía solicitud de contacto y no confirma reserva.

## Comandos
- Dev: `npm run dev`
- Build: `npm run build`
- Tests: `npm test -- --maxWorkers=1`
- Validación: `npm run validate` (typecheck + lint + test)

## Bugs resueltos / aprendizajes
- (Agregar aquí solo bugs confirmados con su causa/fix. Una línea por entrada.)
