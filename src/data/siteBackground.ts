/**
 * src/data/siteBackground.ts
 * Configuración del fondo global del sitio.
 *
 * Para cambiar la imagen en todo el sitio: solo edita `image` aquí.
 * - Usa una URL externa o copia tu imagen a /public y pon "/tu-imagen.webp"
 * - overlayOpacity: 0 = imagen pura · 1 = fondo del tema puro (sin imagen)
 * - enabled: false desactiva el fondo sin borrar la config
 */
export const siteBackground = {
  enabled: false,
  image: "",
  position: "center",
  overlayOpacity: 0.92,
  blur: 0,
};
