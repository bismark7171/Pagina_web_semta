# Arquitectura del Proyecto

- Stack: Next.js 14 (App Router) + TypeScript + React + Tailwind CSS. Datos: Firebase (servidor/admin) y Supabase (agente y reservas). Credenciales privadas en servidor; sin prefijo `NEXT_PUBLIC_` en secretos.
- Estructura:
  - `/src/app`: rutas, páginas y metadatos del App Router.
  - `/src/app/actions`: acciones de servidor (validación y persistencia).
  - `/src/app/api`: endpoints propios.
  - `/src/components`: componentes compartidos y por funcionalidad.
  - `/src/lib`: acceso a datos (`firebase`), servicios y transporte con el agente.
  - `/src/hooks`: hooks reutilizables.
  - `/src/data`: contenido editorial y datos estáticos.

# Comandos

- Dev: `npm run dev`
- Build: `npm run build`
- Test: `npm test -- --maxWorkers=1`
- Validación completa: `npm run validate` (typecheck + lint + test)

# Protocolo Obligatorio de Ahorro de Tokens

1. Usa SIEMPRE primero las herramientas MCP de `codegraph` (`codegraph_explore`, búsqueda de símbolos, callers/callees e impacto) antes de abrir archivos completos.
2. Nunca escanees carpetas completas con grep o lectura masiva si puedes resolver la ubicación por el grafo.
3. Lee un archivo completo únicamente cuando ya identificaste el archivo y método exacto que vas a modificar.

# Contexto de Dominio

- El catálogo mantiene revalidación de 60s; nombres de municipios/cooperantes/tipos se consultan en servidor con caché de 1h.
- Contacto y boletín solo confirman éxito si finaliza la persistencia; si Firebase Admin no está configurado, devuelven error recuperable.
- `/reservas` ofrece el chat del agente; `/reservar` envía solicitud de contacto sin confirmar reserva.

# Flujo de Trabajo en 4 Fases (Orquestación)

Para tareas que toquen más de un archivo o código desconocido, usa este orden y delega:
1. **Explorador** (`explorer`): mapea con `codegraph_codegraph_explore` y devuelve solo un resumen con rutas/líneas.
2. **Arquitecto** (agente principal u `orchestrator`): define plan, riesgos y archivos exactos; pide confirmación antes de cambios grandes.
3. **Implementador** (`implementer`): ejecuta el plan aprobado sin salirse del alcance.
4. **Revisor** (`reviewer`): valida `git diff`, typecheck, lint y tests antes de cerrar.

- Atajos: `/orquestar <tarea>`, `/explorar <tema>`, `/revisar`.
- Memoria persistente: lee `docs/MEMORIA_PROYECTO.md` al iniciar tareas complejas y actualízala con decisiones/bugs confirmados.
- Prohibido: lecturas masivas sin objetivo, repetir comandos fallidos a ciegas o cargar reglas que no apliquen.
