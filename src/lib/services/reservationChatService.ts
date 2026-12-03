export async function sendReservationMessage(url: string, payload: Record<string, unknown>) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || `Error ${response.status}`);
  }
  return response.json();
}

export interface ReservationStatus {
  estado: string;
  /** true cuando el administrador ya aprobó o rechazó la reserva. */
  final: boolean;
  /** Mensaje listo para mostrar al cliente (solo cuando `final`). */
  mensaje: string | null;
}

/**
 * Consulta si el administrador ya decidió sobre la reserva del chat web.
 * Las reservas web no tienen WhatsApp, así que es la única forma de avisar.
 * Solo funciona con el `receipt_token` guardado en este navegador.
 */
export async function getReservationStatus(
  url: string,
  reservation: { reserva_id: string; receipt_token: string },
): Promise<ReservationStatus> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reservation),
  });
  if (!response.ok) throw new Error(`Error ${response.status}`);
  const data = await response.json();
  return {
    estado: typeof data.estado === "string" ? data.estado : "",
    final: data.final === true && typeof data.mensaje === "string",
    mensaje: typeof data.mensaje === "string" ? data.mensaje : null,
  };
}
