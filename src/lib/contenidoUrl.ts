/**
 * Enlace propio de cada libro y cada noticia, con la misma regla que los
 * proyectos (`proyectoUrl.ts`): el nombre ayuda a leerlo y a Google, y el id
 * (después de "--") es el que manda, así el enlace sigue sirviendo aunque SEMTA
 * corrija el título.
 */
import type { ILibro } from "@/types";
import type { NoticiaItem } from "@/data/noticias";
import { idDeRuta, slugTitulo } from "./proyectoUrl";

export { idDeRuta };

function rutaConNombre(seccion: string, titulo: string, id: string) {
  const nombre = slugTitulo(titulo);
  return `/${seccion}/${nombre ? `${nombre}--` : ""}${encodeURIComponent(id)}`;
}

/** El enlace pedido no es la dirección actual (título cambiado o solo el id). */
export function esEnlaceViejo(slug: string, ruta: string): boolean {
  const actual = ruta.slice(ruta.indexOf("/", 1) + 1);
  return decodeURIComponent(slug) !== decodeURIComponent(actual);
}

/** Resumen para Google y la vista previa al compartir (≈160 letras, sin cortar palabras). */
export function resumenCorto(texto: string, max = 160): string {
  const limpio = texto.replace(/\s+/g, " ").trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, limpio.lastIndexOf(" ", max - 1))}…`;
}

// ─── Libros ──────────────────────────────────────────────────────────────────

export function urlLibro(libro: Pick<ILibro, "id" | "titulo">): string {
  return rutaConNombre("biblioteca", libro.titulo, libro.id);
}

/** "Español", "español", "ES"… → no hace falta avisarlo en un sitio en español. */
export function esEspanol(idioma: string): boolean {
  const i = idioma
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return i === "espanol" || i === "es" || i === "castellano";
}

/**
 * Documentos parecidos: primero la misma categoría, después los que comparten
 * etiquetas; a igual parecido, el orden del catálogo (los más nuevos primero).
 */
export function librosRelacionados(actual: ILibro, todos: ILibro[], cuantos = 3): ILibro[] {
  const etiquetas = new Set(
    actual.etiquetas.map((e) => e.toLowerCase()).filter((e) => e !== "destacado"),
  );
  const puntaje = (l: ILibro) =>
    (l.categoria && l.categoria === actual.categoria ? 2 : 0) +
    (l.etiquetas.some((e) => etiquetas.has(e.toLowerCase())) ? 1 : 0);
  return todos
    .map((libro, orden) => ({ libro, orden, p: puntaje(libro) }))
    .filter((x) => x.libro.id !== actual.id && x.p > 0)
    .sort((a, b) => b.p - a.p || a.orden - b.orden)
    .slice(0, cuantos)
    .map((x) => x.libro);
}

// ─── Noticias ────────────────────────────────────────────────────────────────

/** Un id que ya se lee bien ("noticia-mujeres-escazu-2026") se usa tal cual. */
const ID_LEGIBLE = /^[a-z0-9]+(?:-[a-z0-9]+)+$/;

export function urlNoticia(noticia: Pick<NoticiaItem, "id" | "titulo">): string {
  return ID_LEGIBLE.test(noticia.id)
    ? `/noticias/${noticia.id}`
    : rutaConNombre("noticias", noticia.titulo, noticia.id);
}

const MESES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

/** "2026-02-20" → "20 de febrero de 2026" (sin zona horaria: no cambia de día). */
export function fechaLarga(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} de ${MESES[m - 1]} de ${y}`;
}
