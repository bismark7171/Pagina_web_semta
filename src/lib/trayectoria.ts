/**
 * Única fuente del año de fundación y de los años de trayectoria de SEMTA.
 * Todo texto que diga "N+ años" debe usar `aniosTrayectoria()` para que el sitio
 * nunca muestre cifras distintas (antes: 40+, 44+, 1980 y 1982).
 */
export const ANIO_FUNDACION = 1982;

export function aniosTrayectoria(hoy: Date = new Date()): number {
  return hoy.getFullYear() - ANIO_FUNDACION;
}
