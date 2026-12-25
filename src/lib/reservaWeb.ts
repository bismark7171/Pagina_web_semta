/**
 * QR de pago de la última reserva del chat, guardado solo en esta pestaña
 * (sessionStorage), para volver a mostrarlo si la persona recarga la página
 * antes de enviar el comprobante.
 */

export const CLAVE_QR = "semta.web.reservation.qr";

/** QR de pago de la última reserva de esta pestaña, si lo hay. */
export function qrReservaWeb(): string | null {
  try {
    return sessionStorage.getItem(CLAVE_QR);
  } catch {
    return null;
  }
}
