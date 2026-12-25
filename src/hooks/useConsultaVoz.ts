"use client";
/**
 * Conversación por voz dentro del chat de reservas (gratis: dictado y voz del
 * propio navegador). Escucha seguido, manda cada frase al chat, lee la respuesta
 * y vuelve a escuchar. Mientras el asistente piensa o habla, el micrófono queda
 * en pausa para que no se escuche a sí mismo.
 */
import { useEffect, useRef, useState } from "react";
import { elegirVoz, partesParaVoz, textoParaVoz } from "@/lib/voz";

interface ISpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: ISpeechRecognitionEvent) => void;
  onerror: (event: { error: string }) => void;
  onend: () => void;
}

interface ISpeechRecognitionEvent {
  results: {
    [index: number]: { [index: number]: { transcript: string }; isFinal: boolean };
    length: number;
  };
  resultIndex: number;
}

declare global {
  interface Window {
    SpeechRecognition?: new () => ISpeechRecognition;
    webkitSpeechRecognition?: new () => ISpeechRecognition;
  }
}

/** Qué hacer con la respuesta del chat: qué decir y si la conversación termina. */
export interface RespuestaVoz {
  decir?: string;
  terminar?: boolean;
}

/** Silencios seguidos (≈8 s cada uno) antes de terminar sola. */
const SILENCIOS_MAX = 2;
/**
 * Cada frase enviada gasta una verificación de reCAPTCHA (10.000 gratis al mes).
 * Tras tantas frases seguidas sin tocar nada se apaga el micrófono, por si quedó
 * encendido con ruido de fondo (una tele, gente conversando).
 */
export const FRASES_MAX = 20;
export const AVISO_MUCHAS_FRASES =
  "Apagué el micrófono después de muchas frases seguidas, por si quedó encendido sin querer. Tócalo para seguir hablando.";
export const AVISO_SALIO =
  "Apagué el micrófono porque saliste de la página. Tócalo para seguir hablando.";

export const AVISO_BRAVE =
  "Estás en Brave: ahí el dictado por voz normalmente no funciona. Si no te escucha, usa Chrome o Edge, o escribe aquí.";

/** ¿El navegador permite dictado y lectura en voz alta? */
export function navegadorConVoz(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition) &&
    Boolean(window.speechSynthesis)
  );
}

export function useConsultaVoz(onFrase: (texto: string) => Promise<RespuestaVoz>) {
  const [soportado, setSoportado] = useState(false);
  const [activa, setActiva] = useState(false);
  const [pensando, setPensando] = useState(false);
  const [hablando, setHablando] = useState(false);
  const [parcial, setParcial] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const reconocimientoRef = useRef<ISpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const onFraseRef = useRef(onFrase);
  const activaRef = useRef(false);
  const pensandoRef = useRef(false);
  const hablandoRef = useRef(false);
  const silenciosRef = useRef(0);
  const frasesRef = useRef(0);
  // Cada lectura tiene su número: los avisos de una lectura cortada no afectan a la siguiente.
  const lecturaRef = useRef(0);
  const vozDesbloqueadaRef = useRef(false);

  useEffect(() => {
    onFraseRef.current = onFrase;
  });

  /** Vuelve a escuchar si la conversación sigue abierta y nadie está hablando. */
  const reanudar = () => {
    if (!activaRef.current || pensandoRef.current || hablandoRef.current) return;
    try {
      reconocimientoRef.current?.start();
    } catch {
      /* ya estaba escuchando */
    }
  };

  const cortar = (mensaje: string) => {
    activaRef.current = false;
    setActiva(false);
    setParcial("");
    setError(mensaje);
  };

  const callar = () => {
    lecturaRef.current += 1;
    synthRef.current?.cancel();
    hablandoRef.current = false;
    setHablando(false);
  };

  /** Apaga todo (escuchar y hablar) y explica por qué. */
  const apagar = (mensaje: string) => {
    cortar(mensaje);
    reconocimientoRef.current?.abort();
    callar();
  };

  /** Lee en voz alta en frases cortas (Chrome corta las lecturas largas) y luego reanuda. */
  const decir = (texto: string) => {
    const synth = synthRef.current;
    const partes = partesParaVoz(textoParaVoz(texto));
    if (!synth || partes.length === 0) {
      reanudar();
      return;
    }
    synth.cancel();
    const lectura = ++lecturaRef.current;
    hablandoRef.current = true;
    setHablando(true);
    const voz = elegirVoz(synth.getVoices?.() ?? []);
    const termino = () => {
      if (lectura !== lecturaRef.current || !hablandoRef.current) return;
      hablandoRef.current = false;
      setHablando(false);
      reanudar();
    };
    partes.forEach((parte, i) => {
      const frase = new SpeechSynthesisUtterance(parte);
      if (voz) frase.voice = voz;
      frase.lang = voz?.lang ?? "es-ES";
      if (i === partes.length - 1) frase.onend = termino;
      frase.onerror = termino;
      synth.speak(frase);
    });
  };

  const procesar = async (texto: string) => {
    if (pensandoRef.current) return;
    pensandoRef.current = true;
    setPensando(true);
    reconocimientoRef.current?.abort();
    setParcial("");
    let respuesta: RespuestaVoz = {};
    try {
      respuesta = await onFraseRef.current(texto);
    } catch {
      /* el chat ya muestra el error */
    } finally {
      pensandoRef.current = false;
      setPensando(false);
    }
    if (respuesta?.terminar) {
      activaRef.current = false;
      setActiva(false);
    }
    if (respuesta?.decir) decir(respuesta.decir);
    else reanudar();
  };

  useEffect(() => {
    if (!navegadorConVoz()) return;
    const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition!;
    const reconocimiento = new Reconocimiento();
    reconocimiento.continuous = true;
    reconocimiento.interimResults = true;
    reconocimiento.lang = "es-ES";

    reconocimiento.onresult = (event) => {
      if (pensandoRef.current || hablandoRef.current) return;
      silenciosRef.current = 0;
      let final = "";
      let provisional = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const parte = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += parte + " ";
        else provisional += parte;
      }
      setParcial(final || provisional);
      const frase = final.trim();
      if (!frase) return;
      // Ruido suelto ("a", "m"): no se envía, no gasta verificación.
      if (frase.replace(/[^\p{L}\p{N}]/gu, "").length < 2) {
        setParcial("");
        return;
      }
      frasesRef.current += 1;
      if (frasesRef.current > FRASES_MAX) {
        apagar(AVISO_MUCHAS_FRASES);
        return;
      }
      void procesar(frase);
    };

    reconocimiento.onerror = ({ error: codigo }) => {
      switch (codigo) {
        case "aborted":
          return; // lo pausamos nosotros mientras el asistente piensa o habla
        case "no-speech":
          silenciosRef.current += 1;
          if (silenciosRef.current >= SILENCIOS_MAX) {
            silenciosRef.current = 0;
            cortar(
              "No te escuché por un rato y apagué el micrófono. Tócalo de nuevo cuando quieras hablar.",
            );
          }
          return;
        case "network":
          cortar(
            "No se pudo usar el dictado por voz. Revisa tu internet. Si usas Brave, abre esta página en Chrome o Edge, o escribe tu mensaje.",
          );
          return;
        case "not-allowed":
        case "service-not-allowed":
          cortar(
            "Necesito permiso para usar el micrófono. Actívalo en tu navegador (ícono junto a la dirección de la página) y vuelve a intentar.",
          );
          return;
        case "audio-capture":
          cortar("No encontré un micrófono. Conecta uno o revisa que otra aplicación no lo use.");
          return;
        default:
          cortar("No pude reconocer tu voz. Toca el micrófono para intentar de nuevo.");
      }
    };

    reconocimiento.onend = () => {
      if (!activaRef.current) return;
      if (pensandoRef.current || hablandoRef.current) return; // pausa a propósito
      reanudar(); // el navegador cierra el dictado en pausas largas
    };

    // Si la persona cambia de pestaña o minimiza, nadie está usando el chat.
    const alSalir = () => {
      if (document.hidden && activaRef.current) apagar(AVISO_SALIO);
    };
    document.addEventListener("visibilitychange", alSalir);

    reconocimientoRef.current = reconocimiento;
    synthRef.current = window.speechSynthesis;
    // Chrome carga las voces recién al pedirlas: sin esto, la primera respuesta
    // sonaría con la voz por defecto en lugar de la elegida.
    window.speechSynthesis?.getVoices?.();
    setSoportado(true);

    return () => {
      document.removeEventListener("visibilitychange", alSalir);
      activaRef.current = false;
      reconocimiento.abort();
      window.speechSynthesis?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- usa refs estables; se prepara solo al montar
  }, []);

  /** Abre la conversación por voz (lo inicia la persona con un toque). */
  const iniciar = () => {
    const reconocimiento = reconocimientoRef.current;
    if (!reconocimiento) return;
    setError(null);
    setAviso(typeof (navigator as { brave?: unknown }).brave !== "undefined" ? AVISO_BRAVE : null);
    silenciosRef.current = 0;
    frasesRef.current = 0;
    activaRef.current = true;
    setActiva(true);
    // iPhone/Safari solo deja hablar si el primer sonido sale en el mismo toque:
    // una lectura vacía y muda "desbloquea" la voz para las respuestas.
    if (!vozDesbloqueadaRef.current && synthRef.current) {
      vozDesbloqueadaRef.current = true;
      try {
        const desbloqueo = new SpeechSynthesisUtterance(" ");
        desbloqueo.volume = 0;
        synthRef.current.speak(desbloqueo);
      } catch {
        /* sin voz: el chat igual muestra las respuestas */
      }
    }
    try {
      reconocimiento.start();
    } catch {
      cortar("No pude abrir el micrófono. Recarga la página e intenta de nuevo.");
    }
  };

  /** Termina la conversación por voz: deja de escuchar y de hablar. */
  const terminar = () => {
    activaRef.current = false;
    setActiva(false);
    setParcial("");
    reconocimientoRef.current?.stop();
    callar();
  };

  /** Corta la respuesta hablada y vuelve a escuchar. */
  const saltar = () => {
    callar();
    reanudar();
  };

  return {
    soportado,
    activa,
    pensando,
    hablando,
    parcial,
    error,
    aviso,
    iniciar,
    terminar,
    saltar,
  };
}
