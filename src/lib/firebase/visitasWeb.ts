/**
 * Contador de visitas del sitio web, en los mismos documentos que lee el panel
 * "Estadísticas de Visitas" del sistema SEMTA:
 *   - visitas/resumen            → totales acumulados
 *   - visitas/por_dia/dias/{día} → gráfico de los últimos 7 días
 *
 * Se escribe con la configuración pública de Firebase (sin claves secretas) y solo
 * se suman números de uno en uno: `firestore.rules` rechaza cualquier otra cosa.
 * No guarda datos de la persona: ni cookies, ni IP, ni identificadores.
 *
 * Una visita = una persona en una sesión del navegador. Suma al total y a "web" una
 * sola vez, y a cada sección (Inicio, Biblioteca, Proyectos) la primera vez que entra.
 */
import { firebaseConfig } from "./config";

export type SeccionVisita = "landing" | "biblioteca" | "proyectos";

const MARCA = "semta.visita.";

/** Sección del panel a la que suma cada página; null si no tiene una propia. */
export function seccionDeRuta(ruta: string): SeccionVisita | null {
  if (ruta === "/") return "landing";
  if (ruta === "/biblioteca" || ruta.startsWith("/biblioteca/") || ruta === "/biblioteca-digital")
    return "biblioteca";
  if (ruta === "/proyectos" || ruta.startsWith("/proyectos/")) return "proyectos";
  return null;
}

/** Día de la visita en hora de Bolivia (yyyy-MM-dd), igual que el panel del sistema. */
export function diaBolivia(fecha = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/La_Paz",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(fecha);
}

/** Escritura atómica (REST `documents:commit`) que suma 1 a cada campo indicado. */
export function cuerpoVisita(campos: string[], dia: string, proyecto = firebaseConfig.projectId) {
  const base = `projects/${proyecto}/databases/(default)/documents`;
  const sumar = campos.map((fieldPath) => ({ fieldPath, increment: { integerValue: "1" } }));
  return {
    writes: [
      {
        update: { name: `${base}/visitas/resumen`, fields: {} },
        updateMask: { fieldPaths: [] },
        updateTransforms: [
          ...sumar,
          { fieldPath: "ultima_visita", setToServerValue: "REQUEST_TIME" },
        ],
      },
      {
        update: {
          name: `${base}/visitas/por_dia/dias/${dia}`,
          fields: { fecha: { stringValue: dia } },
        },
        updateMask: { fieldPaths: ["fecha"] },
        updateTransforms: sumar,
      },
    ],
  };
}

function marcado(clave: string): boolean {
  try {
    return sessionStorage.getItem(MARCA + clave) === "1";
  } catch {
    return true; // Sin almacenamiento no se puede contar una sola vez: mejor no contar.
  }
}

function marcar(claves: string[], valor: boolean) {
  try {
    for (const c of claves) {
      if (valor) sessionStorage.setItem(MARCA + c, "1");
      else sessionStorage.removeItem(MARCA + c);
    }
  } catch {
    // Ignorado: ver `marcado`.
  }
}

/**
 * Registra la visita a `ruta`. Solo cuenta en el sitio publicado (`sitioPublico`),
 * nunca en pruebas locales ni versiones de vista previa, y nunca rompe la página.
 */
export async function registrarVisitaWeb(ruta: string, sitioPublico: string): Promise<void> {
  if (typeof window === "undefined" || !firebaseConfig.apiKey || !firebaseConfig.projectId) return;
  try {
    if (window.location.hostname !== new URL(sitioPublico).hostname) return;
  } catch {
    return;
  }
  if (navigator.webdriver) return; // Robots automatizados.

  const seccion = seccionDeRuta(ruta);
  const nuevas = [
    ...(marcado("total") ? [] : ["total"]),
    ...(seccion && !marcado(seccion) ? [seccion] : []),
  ];
  if (nuevas.length === 0) return;

  const campos = nuevas.flatMap((c) => (c === "total" ? ["total", "web"] : [c]));
  marcar(nuevas, true); // Antes de enviar: dos aperturas seguidas no suman doble.
  try {
    const respuesta = await fetch(
      `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}` +
        `/databases/(default)/documents:commit?key=${firebaseConfig.apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cuerpoVisita(campos, diaBolivia())),
        keepalive: true,
      },
    );
    if (!respuesta.ok) marcar(nuevas, false);
  } catch {
    marcar(nuevas, false); // Sin conexión: se intentará en la próxima página.
  }
}
