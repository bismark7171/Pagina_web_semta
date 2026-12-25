/**
 * Direcciones de las funciones del agente SEMTA (Supabase Edge Functions).
 * Un solo lugar para el chat, el estado de la reserva y la página de pago.
 * La URL del proyecto es pública (no es un secreto); las claves viven en el agente.
 */

export const URL_SUPABASE =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fnhccximdgnovpijgdtz.supabase.co";

export type FuncionAgente =
  "chat-web" | "estado-reserva" | "obtener-reserva" | "obtener-qr-pago" | "registrar-comprobante";

export function urlFuncion(nombre: FuncionAgente): string {
  return `${URL_SUPABASE}/functions/v1/${nombre}`;
}
