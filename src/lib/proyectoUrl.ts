/**
 * Enlace propio de cada proyecto: /proyectos/riego-en-quime--<id>.
 * El nombre ayuda a leerlo y a Google; el id (después de "--") es el que manda,
 * así el enlace sigue funcionando aunque SEMTA corrija el título.
 */
import type { IProject } from "@/types";

const SEPARADOR = "--";
const MAX_LETRAS = 70;

/** "Riego en Quime (Fase II)" → "riego-en-quime-fase-ii" */
export function slugTitulo(titulo: string): string {
  const limpio = titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (limpio.length <= MAX_LETRAS) return limpio;
  // Se corta en un guion para no dejar palabras a medias.
  const corto = limpio.slice(0, MAX_LETRAS);
  return corto.slice(0, Math.max(corto.lastIndexOf("-"), 1)).replace(/-+$/g, "");
}

export function urlProyecto(project: Pick<IProject, "id" | "titulo">): string {
  const nombre = slugTitulo(project.titulo);
  const id = encodeURIComponent(project.id);
  return `/proyectos/${nombre ? `${nombre}${SEPARADOR}` : ""}${id}`;
}

/** Saca el id del segmento de la ruta; sirve también si solo viene el id. */
export function idDeRuta(segmento: string): string {
  const texto = decodeURIComponent(segmento);
  const corte = texto.lastIndexOf(SEPARADOR);
  return corte === -1 ? texto : texto.slice(corte + SEPARADOR.length);
}

/**
 * Proyectos parecidos para seguir explorando: primero la misma línea de
 * trabajo, después el mismo municipio; con foto propia antes que sin ella.
 */
export function proyectosRelacionados<T extends { project: IProject; hasImagen?: boolean }>(
  actual: IProject,
  catalogo: T[],
  cuantos = 3,
): IProject[] {
  const municipios = new Set(actual.municipio.split(", ").filter(Boolean));
  const puntaje = (p: IProject) =>
    (p.tipo && p.tipo === actual.tipo ? 2 : 0) +
    (p.municipio.split(", ").some((m) => municipios.has(m)) ? 1 : 0);
  return catalogo
    .filter((e) => e.project.id !== actual.id && puntaje(e.project) > 0)
    .sort(
      (a, b) =>
        puntaje(b.project) - puntaje(a.project) || Number(b.hasImagen) - Number(a.hasImagen),
    )
    .slice(0, cuantos)
    .map((e) => e.project);
}

/** Solo los datos que SEMTA registró: nada se inventa ni se rellena. */
export function datosProyecto(project: IProject) {
  return [
    { icono: "place", etiqueta: "Municipio", valor: project.municipio },
    { icono: "category", etiqueta: "Línea de trabajo", valor: project.tipo },
    {
      icono: "handshake",
      etiqueta: "Cooperante",
      valor: project.cooperante || project.financiador,
    },
    { icono: "groups", etiqueta: "Beneficiarios", valor: project.beneficiarios },
    { icono: "calendar_today", etiqueta: "Gestión", valor: project.gestion },
  ].filter((dato) => dato.valor);
}
