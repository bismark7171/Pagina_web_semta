/** Si el asistente no responde en este tiempo, se avisa en lugar de esperar para siempre. */
export const LIMITE_RESPUESTA_MS = 45_000;
export const SIN_CONEXION =
  "No pudimos conectar con el asistente. Revise su internet e intente de nuevo.";
export const DEMORA = "El asistente está tardando demasiado. Intente de nuevo en un momento.";
export const VERIFICACION_FALLIDA =
  "No pudimos confirmar que eres una persona. Recarga la página e inténtalo de nuevo. " +
  "Si sigue igual, escríbenos desde la página de Contacto.";
export const MUCHAS_CONSULTAS =
  "Hay muchas consultas en este momento. Espere un minuto e intente de nuevo.";
export const PROBLEMA_ASISTENTE =
  "El asistente tuvo un problema y no pudo responder. Intente de nuevo en un momento. " +
  "Si sigue igual, escríbanos desde la página de Contacto.";

/**
 * Lo que ve el visitante cuando el agente rechaza el mensaje. Nunca un texto
 * técnico en inglés ("Internal server error", "reCAPTCHA verification failed").
 */
export function mensajeDeRechazo(
  status: number,
  data: { error?: unknown; reply?: unknown; codigo?: unknown },
): string {
  const tecnico = typeof data.error === "string" ? data.error : "";
  if (
    status === 403 &&
    (data.codigo === "verificacion_humana" || /recaptcha|suspicious/i.test(tecnico))
  )
    return VERIFICACION_FALLIDA;
  if (status === 429) return MUCHAS_CONSULTAS;
  // El agente explica en español en `reply` (por ejemplo, un comprobante que no corresponde).
  if (status < 500 && typeof data.reply === "string" && data.reply.trim()) return data.reply.trim();
  return PROBLEMA_ASISTENTE;
}

export async function sendReservationMessage(url: string, payload: Record<string, unknown>) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), LIMITE_RESPUESTA_MS);
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: control.signal,
    });
  } catch (error) {
    // El navegador da textos técnicos en inglés ("Failed to fetch"): se explican en español.
    if (control.signal.aborted) throw new Error(DEMORA);
    if (error instanceof TypeError) throw new Error(SIN_CONEXION);
    throw error;
  } finally {
    clearTimeout(reloj);
  }
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(mensajeDeRechazo(response.status, data));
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
