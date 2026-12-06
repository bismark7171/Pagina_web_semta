# Servicio Público Genérico - Documentación

## 🎯 Problema Resuelto

Antes teníamos **código duplicado** para cada colección pública de Firestore:
- `adminBibliotecaService.ts` (Admin SDK - requiere secretos)
- `adminProjectService.ts` (Admin SDK - requiere secretos)
- Cada uno con su propia lógica de consulta, caché, error handling

**Ahora tenemos UNA solución global** que:
✅ Funciona para **cualquier colección** pública
✅ Usa **Firebase Client SDK** (no requiere secretos en Vercel)
✅ Tiene **caché automático** con React `cache()`
✅ **Manejo robusto de errores** con fallback
✅ **Consistente** en toda la aplicación

---

## 📁 Arquitectura

```
src/lib/firebase/
├── config.ts                      (Firebase Client SDK - ya existía)
├── publicDataService.ts           (✨ NUEVO - servicio genérico)
├── bibliotecaService.ts           (✨ NUEVO - usa publicDataService)
└── projectService.ts              (ya existía - podría migrar a publicDataService)
```

---

## 🔧 Cómo Usar

### 1. Para obtener libros públicos (ya implementado)

```typescript
import { getLibrosPublicos } from "@/lib/firebase/bibliotecaService";

const libros = await getLibrosPublicos();
```

### 2. Para crear un nuevo servicio (ej: certificados)

**Paso 1:** Crear el tipo y parser

```typescript
// src/lib/firebase/certificacionesService.ts
import { getPublicDocuments } from "./publicDataService";

export interface FirestoreCertificado {
  id: string;
  nombre: string;
  descripcion: string;
  // ... más campos
}

function fromCertificadoDoc(doc: { id: string; data: () => Record<string, unknown> }): FirestoreCertificado {
  const d = doc.data();
  return {
    id: doc.id,
    nombre: (d.nombre as string) ?? "",
    descripcion: (d.descripcion as string) ?? "",
    // ... parsear más campos
  };
}
```

**Paso 2:** Usar el servicio genérico

```typescript
export async function getCertificadosPublicos(): Promise<FirestoreCertificado[]> {
  return getPublicDocuments<FirestoreCertificado>(
    "certificados",           // nombre de la colección
    fromCertificadoDoc,       // función parser
    {
      orderByField: "fecha",  // opcional: campo para ordenar
      orderDirection: "desc", // opcional: dirección (desc/asc)
      maxItems: 50,           // opcional: límite de resultados
    }
  );
}
```

**¡LISTO!** Solo 3 líneas de código y ya tienes:
- Consulta a Firestore
- Filtro `esPublico === true`
- Ordenamiento automático
- Caché con React `cache()`
- Manejo de errores con fallback
- Logs consistentes

---

## 🎨 Ejemplo Completo: Cursos

```typescript
// src/lib/firebase/cursosService.ts
import { getPublicDocuments, getPublicDocumentById } from "./publicDataService";

export interface FirestoreCurso {
  id: string;
  titulo: string;
  descripcion: string;
  duracion: number;
  instructor: string;
  fechaInicio: string;
  esPublico: boolean;
}

function fromCursoDoc(doc: { id: string; data: () => Record<string, unknown> }): FirestoreCurso {
  const d = doc.data();
  return {
    id: doc.id,
    titulo: (d.titulo as string) ?? "",
    descripcion: (d.descripcion as string) ?? "",
    duracion: typeof d.duracion === "number" ? d.duracion : 0,
    instructor: (d.instructor as string) ?? "",
    fechaInicio: (d.fechaInicio as string) ?? "",
    esPublico: d.esPublico === true,
  };
}

// Obtener todos los cursos públicos
export async function getCursosPublicos(): Promise<FirestoreCurso[]> {
  return getPublicDocuments<FirestoreCurso>("cursos", fromCursoDoc, {
    orderByField: "fechaInicio",
    orderDirection: "desc",
  });
}

// Obtener un curso específico
export async function getCursoById(id: string): Promise<FirestoreCurso | null> {
  return getPublicDocumentById<FirestoreCurso>("cursos", id, fromCursoDoc);
}
```

---

## ⚙️ Funciones del Servicio Genérico

### `getPublicDocuments<T>()`

Obtiene todos los documentos públicos de una colección.

**Parámetros:**
- `collectionName`: Nombre de la colección en Firestore
- `parser`: Función que convierte el documento a tu tipo
- `options` (opcional):
  - `orderByField`: Campo por el que ordenar
  - `orderDirection`: `"asc"` o `"desc"`
  - `maxItems`: Número máximo de documentos

**Retorna:** `Promise<T[]>`

**Características:**
- Filtra automáticamente por `esPublico === true`
- Si falta índice en Firestore, ordena en memoria (fallback automático)
- Caché con React `cache()` - una consulta por request
- Logs informativos en consola

### `getPublicDocumentById<T>()`

Obtiene UN solo documento público por su ID.

**Parámetros:**
- `collectionName`: Nombre de la colección
- `docId`: ID del documento
- `parser`: Función parser

**Retorna:** `Promise<T | null>`

**Verifica que:** `esPublico === true`

---

## 🚀 Ventajas

| Antes | Ahora |
|-------|-------|
| Código duplicado por colección | UN servicio genérico |
| Admin SDK (requiere secretos) | Client SDK (públicas en `.env.local`) |
| Sin caché | Caché automático con React `cache()` |
| Manejo de errores inconsistente | Fallback robusto unificado |
| ~100 líneas por colección | ~30 líneas por colección |
| Cold start de Admin SDK | Respuesta inmediata |

---

## 📋 Checklist para Nueva Colección

Cuando necesites agregar una nueva colección pública:

1. ✅ Crear el archivo `src/lib/firebase/[nombre]Service.ts`
2. ✅ Definir la interfaz del tipo
3. ✅ Crear función parser `from[Nombre]Doc()`
4. ✅ Llamar `getPublicDocuments()` con tu parser
5. ✅ Exportar en `src/lib/firebase/index.ts`
6. ✅ Usar en tu página con ISR (`export const revalidate = 60`)

**Total:** 5-10 minutos por colección nueva ⚡

---

## 🔍 Testing

El servicio maneja automáticamente:
- ❌ Colección vacía → retorna `[]`
- ❌ Falta de índice → fallback a ordenamiento en memoria
- ❌ Error de red → retorna `[]`
- ❌ Documento no existe → retorna `null`
- ❌ Documento no es público → retorna `null`

---

## 🎓 Regla de Oro

> **Para cualquier colección pública que necesite aparecer en la web:**
> 
> 1. ¿Es lectura pública? → Usar `publicDataService`
> 2. ¿Necesita autenticación? → Crear endpoint API con Admin SDK
> 3. ¿Es configuración? → Ya existe en `configWebService`

---

## 📝 Notas Importantes

- **NO requiere variables de entorno secretas** en Vercel
- Solo usa variables `NEXT_PUBLIC_*` que ya están configuradas
- Compatible con ISR (Incremental Static Regeneration)
- Compatible con Server Components de Next.js 14
- Respeta las reglas de seguridad de Firestore

---

## 🔄 Migración Futura (Opcional)

Podemos migrar `projectService.ts` para usar `publicDataService`:

```typescript
// ANTES
export async function getProyectosPublicos(): Promise<FirestoreProject[]> {
  const snap = await getDocs(query(collection(db, "proyectos"), where("esPublico", "==", true)));
  return snap.docs.map(fromDoc);
}

// DESPUÉS
export async function getProyectosPublicos(): Promise<FirestoreProject[]> {
  return getPublicDocuments<FirestoreProject>("proyectos", fromDoc);
}
```

Ahorra ~20 líneas de código y agrega caché automático.

---

## ✅ Estado Actual

| Colección | Servicio | Estado |
|-----------|----------|--------|
| `libros` | `bibliotecaService.ts` | ✅ Implementado |
| `proyectos` | `projectService.ts` | ⚠️ Funciona (podría migrar) |
| `certificados` | - | 📝 Pendiente (fácil de agregar) |
| `cursos` | - | 📝 Pendiente (fácil de agregar) |

---

**Creado por:** Kiro  
**Fecha:** 2024  
**Versión:** 1.0
