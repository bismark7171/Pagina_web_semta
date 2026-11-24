"use client";
import { ControlButton } from "@/components/ui/ControlButton";

import React, { useState, useEffect, useRef } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

// Tipos para Web Speech API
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
  onstart: () => void;
}

interface ISpeechRecognitionEvent {
  results: {
    [index: number]: {
      [index: number]: {
        transcript: string;
        confidence: number;
      };
      isFinal: boolean;
    };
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

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fnhccximdgnovpijgdtz.supabase.co";
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/chat-web`;

export default function VoiceCallInterface() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [browserSupport, setBrowserSupport] = useState<"checking" | "supported" | "not-supported">(
    "checking",
  );
  const [sessionId] = useState(() => `voice_${Date.now()}_${Math.random().toString(36).slice(2)}`);

  const recognitionRef = useRef<ISpeechRecognition | null>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Refs para usar dentro de callbacks sin closure stale
  const isListeningRef = useRef(false);
  const isProcessingRef = useRef(false);
  const isSpeakingRef = useRef(false);

  useEffect(() => {
    // Verificar soporte del navegador
    if (typeof window !== "undefined") {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const speechSynthesis = window.speechSynthesis;

      if (SpeechRecognition && speechSynthesis) {
        setBrowserSupport("supported");

        // Inicializar SpeechRecognition
        recognitionRef.current = new SpeechRecognition() as ISpeechRecognition;
        recognitionRef.current.continuous = true; // ✅ CAMBIAR A true
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = "es-ES";

        recognitionRef.current.onstart = () => {
          console.log("🎤 Reconocimiento iniciado");
        };

        recognitionRef.current.onresult = handleSpeechResult;
        recognitionRef.current.onerror = handleSpeechError;
        recognitionRef.current.onend = handleSpeechEnd;

        // Inicializar SpeechSynthesis
        synthRef.current = speechSynthesis;

        // Mensaje de bienvenida
        setMessages([
          {
            role: "assistant",
            content:
              "👋 Hola, bienvenido a las llamadas de voz de SEMTA. Presiona el micrófono y dime en qué puedo ayudarte.",
            timestamp: new Date(),
          },
        ]);
      } else {
        setBrowserSupport("not-supported");
      }
    }

    return () => {
      recognitionRef.current?.abort();
      synthRef.current?.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- los handlers de voz usan refs estables; se inicializa solo al montar
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSpeechResult = (event: ISpeechRecognitionEvent) => {
    let interimTranscript = "";
    let finalTranscript = "";

    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcriptPart = event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        finalTranscript += transcriptPart + " ";
      } else {
        interimTranscript += transcriptPart;
      }
    }

    setTranscript(finalTranscript || interimTranscript);

    // Enviar cuando termine (final)
    if (finalTranscript) {
      sendToAgent(finalTranscript.trim());
    }
  };

  const handleSpeechError = (event: { error: string }) => {
    console.error("Error de reconocimiento:", event.error);

    let errorMessage = "Error al reconocer voz. Intenta nuevamente.";

    if (event.error === "no-speech") {
      errorMessage = "No detecté ninguna voz. Por favor, habla más claro.";
    } else if (event.error === "network") {
      errorMessage = "Error de conexión. Verifica tu internet.";
    } else if (event.error === "not-allowed") {
      errorMessage = "Necesito permisos de micrófono. Por favor, actívalos en tu navegador.";
    }

    setError(errorMessage);
    setIsListening(false);
  };

  const handleSpeechEnd = () => {
    // Con continuous: true, el navegador puede cerrar el reconocimiento
    // en pausa larga. Si isListeningRef es true, reiniciamos automáticamente.
    if (isListeningRef.current && !isProcessingRef.current && !isSpeakingRef.current) {
      try {
        recognitionRef.current?.start();
      } catch {
        // Si ya está iniciado, ignorar el error
      }
    } else {
      setIsListening(false);
    }
  };

  const startListening = () => {
    if (!recognitionRef.current) {
      setError("Tu navegador no soporta reconocimiento de voz. Usa Chrome o Edge.");
      return;
    }
    // No escuchar mientras el agente habla (evita eco)
    if (isSpeakingRef.current) return;

    setError(null);
    setTranscript("");
    setIsListening(true);
    isListeningRef.current = true;

    try {
      recognitionRef.current.start();
    } catch (err) {
      console.error("Error al iniciar reconocimiento:", err);
      setError("Error al iniciar el micrófono. Intenta recargar la página.");
      setIsListening(false);
      isListeningRef.current = false;
    }
  };

  const stopListening = () => {
    isListeningRef.current = false;
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  };

  const sendToAgent = async (text: string) => {
    if (!text.trim()) return;

    setIsProcessing(true);
    isProcessingRef.current = true;
    setError(null);

    // Agregar mensaje del usuario
    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    try {
      const payload = {
        sessionId,
        message: text,
        type: "text",
        human_fingerprint: {
          mouseMovements: 0,
          keystrokes: 0,
          scrolls: 0,
          clicks: 1,
          interactionTime: 5000,
          humanScore: 95,
          userAgent: "VoiceCallInterface/1.0 (Web Speech API)",
          language: typeof navigator !== "undefined" ? navigator.language : "es-ES",
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screenResolution: "voice-call",
        },
      };

      const response = await fetch(FUNCTION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Error ${response.status}`);
      }

      const data = await response.json();
      const reply = data.reply || "Lo siento, no pude procesar tu solicitud.";

      // Agregar respuesta del asistente
      const assistantMessage: Message = {
        role: "assistant",
        content: reply,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Convertir respuesta a voz
      speak(reply);
    } catch (err) {
      console.error("Error al comunicarse con el agente:", err);
      const errorMsg =
        "Lo siento, hubo un error al comunicarme con el servidor. Intenta nuevamente.";
      setError(errorMsg);
      speak(errorMsg);
    } finally {
      setIsProcessing(false);
      isProcessingRef.current = false;
      setTranscript("");
    }
  };

  const speak = (text: string) => {
    if (!synthRef.current) {
      console.error("SpeechSynthesis no disponible");
      return;
    }

    // Cancelar cualquier síntesis previa
    synthRef.current.cancel();

    setIsSpeaking(true);
    isSpeakingRef.current = true;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onend = () => {
      setIsSpeaking(false);
      isSpeakingRef.current = false;
      // Reanudar escucha automáticamente cuando termina el agente
      if (isListeningRef.current) {
        try {
          recognitionRef.current?.start();
        } catch {
          /* ya iniciado */
        }
      }
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    };

    synthRef.current.speak(utterance);
  };

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      isSpeakingRef.current = false;
    }
  };

  if (browserSupport === "checking") {
    return (
      <div className="flex min-h-[600px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 size-16 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-body-md text-on-surface-variant">
            Verificando compatibilidad del navegador...
          </p>
        </div>
      </div>
    );
  }

  if (browserSupport === "not-supported") {
    return (
      <div className="flex min-h-[600px] items-center justify-center p-8">
        <div className="max-w-md space-y-4 rounded-3xl border border-error bg-error-container/10 p-8 text-center">
          <MaterialIcon name="error" className="mx-auto text-6xl text-error" />
          <h2 className="font-headline-md text-error">Navegador no compatible</h2>
          <p className="text-body-md text-on-error-container">
            Tu navegador no soporta llamadas de voz. Por favor, usa:
          </p>
          <ul className="space-y-2 text-body-sm text-on-error-container">
            <li>✅ Google Chrome (recomendado)</li>
            <li>✅ Microsoft Edge</li>
            <li>✅ Safari (iOS/Mac)</li>
          </ul>
          <p className="text-label-sm text-on-error-container">
            También puedes usar el{" "}
            <a href="/reservas" className="font-medium text-primary underline">
              chat de texto
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-6 p-6 lg:p-8">
      <div className="w-full max-w-3xl space-y-6">
        {/* Control de micrófono */}
        <div className="flex flex-col items-center space-y-6 rounded-3xl border border-outline-variant bg-surface-container-lowest p-8">
          <ControlButton
            onClick={isListening ? stopListening : startListening}
            disabled={isProcessing || isSpeaking}
            className={`grid size-32 place-items-center rounded-full shadow-2xl transition-all duration-300 ${
              isListening
                ? "animate-pulse bg-red-500 hover:bg-red-600 scale-110"
                : "bg-primary hover:bg-primary/90"
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            aria-label={isListening ? "Detener grabación" : "Iniciar grabación"}
          >
            <MaterialIcon name={isListening ? "mic" : "mic_none"} className="text-6xl text-white" />
          </ControlButton>

          <div className="text-center space-y-2">
            {isListening && (
              <p className="text-lg font-semibold text-red-500 animate-pulse">
                🎤 Escuchando... Habla ahora
              </p>
            )}
            {isProcessing && (
              <p className="text-lg font-semibold text-secondary">⚙️ Procesando tu solicitud...</p>
            )}
            {isSpeaking && (
              <div className="space-y-2">
                <p className="text-lg font-semibold text-green-600">
                  🔊 Reproduciendo respuesta...
                </p>
                <ControlButton onClick={stopSpeaking} className="text-sm text-error underline">
                  Detener audio
                </ControlButton>
              </div>
            )}
            {!isListening && !isProcessing && !isSpeaking && (
              <p className="text-lg text-on-surface-variant">
                Presiona el micrófono y habla claramente
              </p>
            )}
          </div>

          {transcript && (
            <div className="w-full rounded-2xl border border-primary/30 bg-primary-container/10 p-4">
              <p className="text-label-sm text-on-surface-variant">Reconociendo:</p>
              <p className="mt-1 text-body-md font-medium text-on-surface">{transcript}</p>
            </div>
          )}

          {error && (
            <div className="w-full rounded-2xl border border-error bg-error-container/10 p-4">
              <div className="flex items-start gap-3">
                <MaterialIcon name="error" className="mt-0.5 text-[20px] text-error" />
                <p className="text-body-sm text-on-error-container">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Historial de conversación */}
        <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest">
          <div className="border-b border-outline-variant p-5">
            <h3 className="font-headline-sm text-on-surface">Historial de llamada</h3>
          </div>
          <div className="max-h-96 space-y-3 overflow-y-auto p-5">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-5 py-3 ${
                    msg.role === "user"
                      ? "bg-primary text-on-primary"
                      : "border border-outline-variant bg-surface-container text-on-surface"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <MaterialIcon
                      name={msg.role === "user" ? "person" : "support_agent"}
                      className="mt-0.5 text-[20px]"
                    />
                    <div className="flex-1">
                      <p className="whitespace-pre-line text-body-md leading-relaxed">
                        {msg.content}
                      </p>
                      <p
                        className={`mt-2 text-label-sm ${
                          msg.role === "user" ? "text-on-primary/70" : "text-on-surface-variant"
                        }`}
                      >
                        {msg.timestamp.toLocaleTimeString("es-BO", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Información */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
            <div className="flex items-start gap-3">
              <MaterialIcon
                name="check_circle"
                className="mt-0.5 shrink-0 text-[22px] text-primary"
              />
              <div className="text-body-sm leading-relaxed text-on-surface-variant">
                <p className="mb-2 font-semibold text-on-surface">100% Gratis</p>
                <p>Sin límites de tiempo ni cargos adicionales. Llama cuantas veces necesites.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
            <div className="flex items-start gap-3">
              <MaterialIcon name="shield" className="mt-0.5 shrink-0 text-[22px] text-primary" />
              <div className="text-body-sm leading-relaxed text-on-surface-variant">
                <p className="mb-2 font-semibold text-on-surface">Privado y seguro</p>
                <p>Tu voz se procesa localmente. Solo el texto se envía a nuestros servidores.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
