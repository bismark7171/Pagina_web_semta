/**
 * Formato de textos que llegan del sistema central.
 */

const LUGARES = ["La Paz", "Bolivia", "Achocalla", "Inquisivi", "Pacajes"];

const SIGLAS = /\b(semta|ong|fao|gad|gam|pdm|poa|senasag|onu|pnud)\b/gi;

/**
 * Los objetivos y resultados se registran a veces todo en MAYÚSCULAS, lo que
 * cuesta leer. Si el texto está (casi) todo en mayúsculas lo pasa a minúsculas con
 * la primera letra de cada oración en mayúscula y conserva las siglas conocidas.
 * Un texto normal se devuelve igual. `nombresPropios` recupera su mayúscula.
 */
export function normalizarMayusculas(texto: string, nombresPropios: string[] = []): string {
  const letras = texto.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, "");
  if (letras.length < 12) return texto;
  const mayusculas = letras.replace(/[^A-ZÁÉÍÓÚÜÑ]/g, "").length;
  if (mayusculas / letras.length < 0.7) return texto;

  const oracion = texto
    .toLowerCase()
    .replace(
      /(^\s*|[.!?¿¡:]\s+|\n\s*)([a-záéíóúüñ])/g,
      (_, previo: string, letra: string) => previo + letra.toUpperCase(),
    )
    .replace(SIGLAS, (sigla) => sigla.toUpperCase());

  return [...LUGARES, ...nombresPropios].reduce(
    (resultado, nombre) =>
      resultado.replace(
        new RegExp(
          `(?<![\\p{L}])${nombre.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`,
          "giu",
        ),
        nombre,
      ),
    oracion,
  );
}
