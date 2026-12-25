import { cn } from "@/lib/utils";

/**
 * Aviso que Google exige cuando se oculta el sello flotante de reCAPTCHA
 * (`.grecaptcha-badge` en globals.css): así no tapa el botón de Ayuda.
 */
export function AvisoRecaptcha({ className }: { className?: string }) {
  return (
    <p className={cn("text-[11px] leading-snug text-on-surface-variant", className)}>
      Protegido por reCAPTCHA. Se aplican la{" "}
      <a
        href="https://policies.google.com/privacy"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-primary"
      >
        Política de privacidad
      </a>{" "}
      y las{" "}
      <a
        href="https://policies.google.com/terms"
        target="_blank"
        rel="noopener noreferrer"
        className="underline hover:text-primary"
      >
        Condiciones del servicio
      </a>{" "}
      de Google.
    </p>
  );
}

export default AvisoRecaptcha;
