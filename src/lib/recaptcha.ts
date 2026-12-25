/**
 * reCAPTCHA v3 (invisible): el navegador pide a Google un token que el agente
 * SEMTA verifica en Supabase con la clave secreta. Aquí solo va la clave PÚBLICA
 * del sitio, que es visible por diseño: no es una clave secreta de Vercel.
 *
 * El agente rechaza los mensajes del chat y de la llamada de voz sin token válido.
 */

/** Clave pública del sitio (la misma registrada para el agente). */
const CLAVE_PUBLICA = "6Lf_9AsuAAAAAN7FENyjgOmhKc_15gCYaIRRnrDB";
export const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || CLAVE_PUBLICA;

/** Acciones que el agente acepta. */
export type AccionRecaptcha = "chat" | "voz";

interface Grecaptcha {
  ready(listo: () => void): void;
  execute(clave: string, opciones: { action: string }): Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha;
  }
}

const LIMITE_MS = 8000;
let carga: Promise<Grecaptcha> | null = null;

function conLimite<T>(promesa: Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const reloj = setTimeout(() => reject(new Error("reCAPTCHA tardó demasiado")), LIMITE_MS);
    promesa.then(
      (valor) => {
        clearTimeout(reloj);
        resolve(valor);
      },
      (error) => {
        clearTimeout(reloj);
        reject(error);
      },
    );
  });
}

/** Carga el script de Google una sola vez (se puede llamar antes, para ganar tiempo). */
export function cargarRecaptcha(): Promise<Grecaptcha> {
  if (typeof window === "undefined") return Promise.reject(new Error("Sin navegador"));
  if (carga) return carga;
  carga = conLimite(
    new Promise<Grecaptcha>((resolve, reject) => {
      const listo = () => window.grecaptcha!.ready(() => resolve(window.grecaptcha!));
      if (window.grecaptcha?.ready) return listo();
      const script = document.createElement("script");
      script.src = `https://www.google.com/recaptcha/api.js?render=${encodeURIComponent(RECAPTCHA_SITE_KEY)}`;
      script.async = true;
      script.onload = () =>
        window.grecaptcha?.ready ? listo() : reject(new Error("reCAPTCHA no cargó"));
      script.onerror = () => reject(new Error("reCAPTCHA no cargó"));
      document.head.appendChild(script);
    }),
  ).catch((error) => {
    // Se quita el script fallido y se reintenta en el próximo mensaje.
    document.head.querySelectorAll('script[src*="recaptcha/api.js"]').forEach((s) => s.remove());
    carga = null;
    throw error;
  });
  return carga;
}

/** Token para un mensaje; null si Google no está disponible (el agente lo rechazará). */
export async function tokenRecaptcha(accion: AccionRecaptcha): Promise<string | null> {
  try {
    const grecaptcha = await cargarRecaptcha();
    return await conLimite(grecaptcha.execute(RECAPTCHA_SITE_KEY, { action: accion }));
  } catch {
    return null;
  }
}
