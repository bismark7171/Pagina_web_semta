---
description: "Ejecuta una tarea con el protocolo de 4 fases (explorar → plan → implementar → revisar)"
agent: orchestrator
---

Tarea: $ARGUMENTS

Ejecuta el protocolo de 4 fases del proyecto: explora con `explorer` (CodeGraph primero), presenta el plan y pide confirmación si el cambio es grande, implementa con `implementer` y valida con `reviewer`. Actualiza `docs/MEMORIA_PROYECTO.md` al terminar.
