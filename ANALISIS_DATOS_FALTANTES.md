# Análisis: Datos Faltantes en la Web de SEMTA

## 📊 Estado Actual - Qué YA está en la web

| Sección | Datos | Fuente | Estado |
|---------|-------|--------|--------|
| **Proyectos** (`/proyectos`) | Proyectos públicos | Firestore `proyectos` con `esPublico: true` | ✅ FUNCIONA |
| **Biblioteca** (`/biblioteca`) | Libros públicos | Firestore `libros` con `esPublico: true` | ✅ FUNCIONA (recién implementado) |
| **Cursos** (`/cursos`) | Cursos y certificaciones | Firestore `cursos` con `esPublico: true` | ✅ FUNCIONA |
| **Verificar Certificado** (`/verificar-certificado`) | Verificación pública | Firestore `certificados` + `cursos` | ✅ FUNCIONA |
| **Nosotros** (`/nosotros`) | Información estática | Contenido hardcodeado | ✅ FUNCIONA |
| **Transparencia** (`/transparencia`) | Proyectos + indicadores | Firestore `proyectos` | ✅ FUNCIONA |
| **Contacto** (`/contacto`) | Formulario de contacto | Server Action + Firebase Admin | ✅ FUNCIONA |
| **Reservas** (`/reservas`) | Chat de reservas | Supabase + Agente IA | ✅ FUNCIONA |

---

## 🔴 Datos que FALTAN en la web (pero SÍ existen en Firestore)

### 1. **Noticias / Blog** ❌

**En la app Flutter:** `lib/features/noticias/` (posible)
**En Firestore:** ¿Existe colección `noticias`?
**En la web:** Ruta existe (`/noticias`) pero probablemente estática o vacía

**Qué mostrar:**
- Noticias de proyectos
- Eventos comunitarios
- Logros e hitos
- Actualizaciones institucionales

**Prioridad:** MEDIA (contenido editorial)

---

### 2. **Agenda de Eventos** ❌

**En la app Flutter:** Posible en `lib/features/agenda/`
**En Firestore:** ¿Existe colección `eventos`?
**En la web:** Ruta existe (`/agenda`) pero probablemente estática

**Qué mostrar:**
- Talleres próximos
- Capacitaciones programadas
- Eventos comunitarios
- Calendario de actividades

**Prioridad:** ALTA (si hay eventos regulares)

---

### 3. **Certificados Públicos (Galería)** ❌

**En la app Flutter:** `lib/features/certificaciones/`
**En Firestore:** `certificados` (ya se usa para verificación individual)
**En la web:** Solo verificación individual, NO galería pública

**Qué mostrar:**
- Galería de certificados emitidos (anónimos o con consentimiento)
- Estadísticas de capacitación
- Cursos más populares
- Testimonios de egresados

**Prioridad:** BAJA (privacidad sensible)

---

### 4. **Equipo / Staff** ❌

**En la app Flutter:** Posible en usuarios con rol visible
**En Firestore:** `users` (pero son datos privados)
**En la web:** Contenido estático en `/nosotros`

**Qué mostrar:**
- Equipo técnico
- Consejo directivo
- Colaboradores clave
- Especialistas

**Prioridad:** BAJA (contenido editorial estático)

---

### 5. **Galería de Imágenes** ❌

**En la app Flutter:** Fotos en proyectos
**En Firestore:** Campo `imageUrls` en `proyectos`
**En la web:** Solo se muestra 1 imagen por proyecto

**Qué mostrar:**
- Galería completa de cada proyecto
- Lightbox para ver imágenes grandes
- Antes/Después de proyectos
- Fotos de comunidades

**Prioridad:** MEDIA (mejora UX)

---

### 6. **Indicadores de Impacto en Tiempo Real** ⚠️

**En la app Flutter:** `lib/features/analytics/` (interno, no público)
**En Firestore:** Métricas en proyectos
**En la web:** Números estáticos en home y `/transparencia`

**Qué mostrar:**
- Familias beneficiadas (actualizado)
- Hectáreas recuperadas
- Litros de agua cosechados
- KW de energía renovable generados

**Prioridad:** ALTA (credibilidad y transparencia)

---

### 7. **Mapa Interactivo de Proyectos** ⚠️

**En la app Flutter:** Mapa con marcadores por municipio
**En Firestore:** Campo `ubicacion` en `municipios` y `proyectos`
**En la web:** Mapa estático en home (SVG de Bolivia)

**Qué mostrar:**
- Mapa interactivo con Google Maps / Mapbox
- Marcadores por proyecto
- Filtros por tipo/estado
- Click en marcador → modal con info del proyecto

**Prioridad:** ALTA (impacto visual)

---

### 8. **Cooperantes/Financiadores Detallados** ❌

**En la app Flutter:** `lib/features/projects/` → `financiadores`
**En Firestore:** Colección `financiadores`
**En la web:** Solo logos en carrusel en home

**Qué mostrar:**
- Página de cooperantes con detalles
- Logo + descripción + país
- Proyectos financiados por cada uno
- Histórico de colaboración

**Prioridad:** MEDIA (relaciones institucionales)

---

### 9. **Pasantías (Detalles Dinámicos)** ❌

**En la app Flutter:** Posible gestión interna
**En Firestore:** ¿Existe colección `pasantias`?
**En la web:** Página estática (`/pasantias`)

**Qué mostrar:**
- Convocatorias abiertas
- Requisitos actualizados
- Formulario de postulación
- Testimonios de pasantes

**Prioridad:** BAJA (contenido editorial)

---

### 10. **Búsqueda Global** ❌

**En la app Flutter:** Búsqueda local en cada módulo
**En Firestore:** Todas las colecciones
**En la web:** No existe

**Qué mostrar:**
- Buscador global en header
- Resultados de proyectos, libros, cursos
- Filtros por tipo
- Sugerencias

**Prioridad:** MEDIA (UX mejorada)

---

## ✅ Recomendaciones Priorizadas

### 🔥 ALTA PRIORIDAD (Implementar AHORA)

1. **Mapa Interactivo de Proyectos**
   - Ya tienes los datos de `ubicacion` en Firestore
   - Gran impacto visual
   - Usa el servicio genérico `publicDataService` que acabamos de crear

2. **Indicadores en Tiempo Real**
   - Reemplazar números estáticos por datos de Firestore
   - Agregar query para sumar beneficiarios, hectáreas, etc.
   - Mostrar en home y `/transparencia`

3. **Agenda de Eventos** (si hay datos)
   - Si tienen eventos regulares, vale la pena
   - Formulario de inscripción
   - Integración con Google Calendar

---

### ⚡ MEDIA PRIORIDAD (Siguiente Sprint)

4. **Galería de Imágenes de Proyectos**
   - Lightbox con todas las fotos de `imageUrls`
   - Mejora la experiencia de `/proyectos`

5. **Noticias/Blog**
   - Solo si tienen contenido editorial regular
   - Podría ser manual (Markdown files) o dinámico (Firestore)

6. **Página de Cooperantes**
   - Detalles de cada financiador
   - Proyectos que han apoyado

---

### 🔵 BAJA PRIORIDAD (Futuro)

7. Búsqueda Global
8. Certificados Públicos (galería anónima)
9. Equipo/Staff dinámico
10. Pasantías dinámicas

---

## 🎯 Siguiente Paso Recomendado

**Implementar MAPA INTERACTIVO** porque:
1. Los datos YA existen (`municipios.ubicacion`)
2. Alto impacto visual
3. Usa el servicio genérico que acabamos de crear
4. 1-2 horas de trabajo

¿Quieres que lo implemente?
