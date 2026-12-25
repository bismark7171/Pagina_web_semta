/**
 * Ayudas para hablar con el asistente en el chat de reservas: qué se lee en voz alta y con qué voz.
 */

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\uFE0F\u200D]/gu;

/** Quita lo que no se debe leer en voz alta (emojis, enlaces, viñetas, símbolos). */
export function textoParaVoz(texto: string): string {
  return texto
    .replace(/https?:\/\/\S+/g, "")
    .replace(EMOJI, "")
    .replace(/[*_#`>~]/g, "")
    .split(/\n+/)
    .map((linea) => linea.replace(/^\s*[•·\-–]\s*/, "").trim())
    .filter(Boolean)
    .map((linea) => (/[.,;:!?]$/.test(linea) ? linea : `${linea}.`))
    .join(" ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Parte el texto en frases cortas: Chrome corta las lecturas largas a los
 * ~15 segundos, y en partes se lee completo.
 */
export function partesParaVoz(texto: string, maximo = 180): string[] {
  const frases = texto.match(/[^.!?]+[.!?]*/g) ?? [texto];
  const partes: string[] = [];
  let actual = "";
  for (const frase of frases.map((f) => f.trim()).filter(Boolean)) {
    if (actual && (actual + " " + frase).length > maximo) {
      partes.push(actual);
      actual = frase;
    } else {
      actual = actual ? `${actual} ${frase}` : frase;
    }
  }
  if (actual) partes.push(actual);
  return partes;
}

/** Lo que se dice en voz alta cuando la reserva quedó registrada hablando. */
export function vozReservaRegistrada(total: unknown, conQr: boolean): string {
  const monto =
    typeof total === "number" && total > 0
      ? ` El total a pagar es de ${Math.round(total)} bolivianos.`
      : "";
  const paso = conQr
    ? " Para terminar, pague con el código QR que aparece en el chat y envíe la foto del comprobante con el botón del clip."
    : " El equipo de SEMTA le enviará los datos de pago. Aquí mismo le avisaremos cuando revisen su solicitud.";
  return `Listo, registré su solicitud de reserva.${monto}${paso}`;
}

/** Acentos preferidos (más puntos = mejor); otro latino 1; España 0. */
const ACENTO: Record<string, number> = { "es-bo": 5, "es-419": 4, "es-us": 3, "es-mx": 2 };
/** Voces neuronales o en línea (Edge "Natural", Google, Siri mejorada): suenan humanas. */
const NATURAL = /natural|online|neural|google|premium|enhanced|mejorada/i;
/** Voces básicas que suenan a robot. */
const BASICA = /espeak|compact/i;

/**
 * La voz en español que suena más natural; entre iguales, la de acento latino.
 * Una voz natural de España gana a una robótica latina: se entiende mejor.
 */
export function elegirVoz(voces: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  let mejor: SpeechSynthesisVoice | undefined;
  let puntos = -Infinity;
  for (const voz of voces) {
    const lang = voz.lang.replace("_", "-").toLowerCase();
    if (!lang.startsWith("es")) continue;
    const acento = ACENTO[lang] ?? (lang === "es-es" || lang === "es" ? 0 : 1);
    const calidad = NATURAL.test(voz.name) ? 10 : BASICA.test(voz.name) ? -10 : 0;
    if (calidad + acento > puntos) {
      mejor = voz;
      puntos = calidad + acento;
    }
  }
  return mejor;
}
